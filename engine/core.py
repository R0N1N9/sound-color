"""The engine: keeps the queue full of useful work and runs it within the machine's capacity.

    Off      nothing happens.
    Suggest  it fills the queue (and drafts) but starts nothing by itself.
    Safe     it also runs low-risk, light tasks (checks, rebuilds, read-throughs).
    Nonstop  it runs everything that doesn't need you, the next task as soon as one finishes.

In every mode, a task that publishes, deploys, spends, messages someone or deletes is a draft
until you approve it (gates.py). You can press Run on any task to start it now.
"""
import json
import re
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

from . import critic, gates
from .capacity import Sample, plan
from .gates import Kind
from .models import NoModel

PROPOSE_SYSTEM = (
    'You plan work for a creator\'s app. You only pick from the task kinds listed and only for reasons that are in '
    'the listed facts. Never invent data, numbers, songs or files. If nothing in the facts calls for work, return []. '
    'Answer with JSON only: a list of at most {n} objects {{"kind": ..., "target": ..., "fact": <fact id>, '
    '"why": <one sentence>, "priority": 0-100}}.')


class Ctx:
    """What a task handler gets."""

    def __init__(self, engine, task):
        self.engine, self.task = engine, task
        self.store, self.router, self.state_dir = engine.store, engine.router, engine.state_dir
        self.mode = engine.settings['mode']

    def log(self, action, detail=''):
        self.store.log(action, 'running task', self.task['id'], detail)

    def cancelled(self):
        return self.engine.stopping.is_set()


class Engine:
    def __init__(self, settings, store, apps, router, sampler, notifier, state_dir,
                 clock=time.time, executor=None, today=lambda: date.today().isoformat()):
        self.settings, self.store, self.router, self.sampler, self.notifier = settings, store, router, sampler, notifier
        self.apps = {a.name: a for a in apps}
        self.state_dir = Path(state_dir)
        self.clock, self.today = clock, today
        self.executor = executor or ThreadPoolExecutor(max_workers=8, thread_name_prefix='task')
        self.running = {}               # task id -> future
        self.lock = threading.RLock()
        self.stopping = threading.Event()
        self.wake = threading.Event()
        self.capacity = None
        self.last_sample = None
        self.last_clean_sample_at = 0.0
        self.next_start_at = 0.0
        self.last_rules_at = -1e9
        self.last_ai_at = -1e9
        self.core_kinds = {'request_funds': Kind(
            'request_funds', 'Ask the user for more online-model budget for today', {'spend'}, self._grant_funds)}

    # ---- helpers ---------------------------------------------------------------------------
    def kind(self, task):
        if task['app'] == 'engine':
            return self.core_kinds[task['kind']]
        return self.apps[task['app']].kinds[task['kind']]

    def runnable_waiting(self):
        return [t for t in self.store.tasks(('queued', 'approved'), limit=500) if gates.may_run(t, self.mode_for(t))]

    def mode_for(self, task):
        m = self.settings['mode']
        return 'nonstop' if m == 'suggest' and task['status'] == 'approved' else m

    # ---- adding work -----------------------------------------------------------------------
    def submit(self, t, facts=None):
        """Gate, critique and store one proposed task. Returns the id, or None if dropped."""
        kind = self.kind(t)
        t['needs_approval'] = gates.needs_approval(kind, t.get('effects'), t.get('needs_approval'))
        t['status'] = 'draft' if t['needs_approval'] else 'queued'
        keep, score, why = critic.check_proposal(t, self.store, facts)
        if not keep:
            self.store.log('dropped proposal', why, None, f'{t["kind"]} {t.get("target", "")}: {t["title"]}')
            return None
        if t['status'] == 'draft' and gates.draft_room(self.store, self.settings['max_drafts']) <= 0:
            self.store.log('paused draft', f'{self.settings["max_drafts"]} drafts already wait for you', None, t['title'])
            return None
        tid = self.store.add_task(t)
        self.store.update(tid, score=score)
        self.store.log('proposed' if t['status'] == 'queued' else 'drafted', t['cause'], tid,
                       f'{t.get("source", "rules")}: {t["title"]}')
        if t['status'] == 'draft':
            self.notifier.drafts_waiting(self.store.count('draft'), {**t, 'id': tid})
        return tid

    def refill(self, force=False):
        """Top the queue up from the apps' real state when it runs low."""
        if self.settings['mode'] == 'off':
            return 0
        low = self.store.count('queued', 'approved') < self.settings['queue_low']
        now = self.clock()
        added = 0
        if (low or force) and now - self.last_rules_at >= 60:
            self.last_rules_at = now
            for app in self.apps.values():
                try:
                    proposals = app.propose(self.store)
                except Exception as e:  # noqa: BLE001 - one app's bad file must not stop the engine
                    self.store.log('error', f'{app.name} could not read its state', None, repr(e))
                    continue
                for kind, target, cause, prio in proposals:
                    t = app.make(kind, target, cause, prio)
                    if t and self.submit(t):
                        added += 1
            added += self.retry_failed()
        if low and not added and self.settings.get('ai_proposals') and now - self.last_ai_at >= 900 \
                and (self.capacity is None or self.capacity.fraction > 0):
            self.last_ai_at = now
            added += self.ai_propose()
        return added

    def retry_failed(self):
        added = 0
        for t in self.store.tasks(('failed',), limit=50):
            if t['attempts'] >= self.settings['max_attempts'] or t['needs_approval']:
                continue
            if self.store.find_fingerprint(t['fingerprint'], ('queued', 'running')):
                continue
            self.store.update(t['id'], status='queued')
            self.store.log('retry', f'failed last time: {t["result"][:200]}', t['id'])
            added += 1
        return added

    def user_notes(self):
        f = self.state_dir / 'notes.md'
        if not f.exists():
            return {}
        lines = [l.strip(' -*\t') for l in f.read_text(encoding='utf-8').splitlines() if l.strip(' -*\t')]
        return {f'note:{i}': f'the user wrote: {l}' for i, l in enumerate(lines[:50], 1)}

    def ai_propose(self, n=5):
        """Ask the model for tasks grounded in the apps' facts. Each answer is checked like any proposal."""
        added = 0
        for app in self.apps.values():
            facts = {**app.facts(self.store), **self.user_notes()}
            recent = [f'{t["kind"]} {t["target"]}: {t["status"]}' for t in self.store.tasks(limit=30, order='id DESC')]
            failures = {f'failed:{t["id"]}': f'task "{t["title"]}" failed: {t["result"][:160]}'
                        for t in self.store.tasks(('failed',), limit=10)}
            facts.update(failures)
            kinds = '\n'.join(f'- {k.name}: {k.describe}' for k in app.kinds.values())
            prompt = (f'App: {app.name}. Goal: {app.goal}.\nTask kinds and target formats:\n{kinds}\n'
                      'Targets: build_workflow/review_song "<series>:<song number>", lint_prompts and import_clips "<series>", '
                      'render_film "<series>:<api file name>", canon_sync "characters".\n\n'
                      'Facts:\n' + '\n'.join(f'{k}: {v}' for k, v in facts.items()) +
                      '\n\nRecent tasks:\n' + ('\n'.join(recent) or 'none'))
            try:
                text, meta = self.router.chat('propose', self.settings['mode'], PROPOSE_SYSTEM.format(n=n), prompt, max_tokens=800)
            except NoModel as e:
                self.store.log('no proposals', str(e))
                continue
            m = re.search(r'\[.*\]', text, re.S)
            try:
                items = json.loads(m.group(0)) if m else []
            except ValueError:
                items = []
            for it in items[:n]:
                if not isinstance(it, dict):
                    continue
                fact = it.get('fact')
                why = str(it.get('why', ''))[:300]
                cause = f'{facts.get(fact, "")} ({why})' if fact in facts else why
                t = app.make(str(it.get('kind')), str(it.get('target')), cause, it.get('priority'), source='ai', fact=fact)
                if t is None:
                    self.store.log('dropped proposal', 'the AI named a task or target that does not exist', None, json.dumps(it)[:300])
                    continue
                if self.submit(t, facts):
                    added += 1
        return added

    def request_funds(self, usd, reason, buys, expected_use):
        """The engine's only way to ask for money: a draft the user approves. It never pays anything itself."""
        t = {'app': 'engine', 'kind': 'request_funds', 'target': self.today(),
             'title': f'Request ${usd:.2f} more online-model budget for today', 'cause': reason, 'priority': 70,
             'source': 'engine',
             'effects': ['spend'], 'risk': 'high',
             'payload': {'usd': float(usd), 'day': self.today(),
                         '_reason': reason, '_buys': buys, '_expected_use': expected_use}}
        return self.submit(t)

    def _grant_funds(self, task, ctx):
        key = f'granted:{task["payload"].get("day", task["target"])}'
        total = self.store.get_kv(key, 0) + task['payload']['usd']
        self.store.set_kv(key, total)
        return f'Today\'s online cap raised by ${task["payload"]["usd"]:.2f} (approved by you). No money was moved.'

    # ---- capacity --------------------------------------------------------------------------
    def measure(self):
        with self.lock:
            own = len(self.running)
        now = self.clock()
        s = self.settings
        if own == 0 or self.last_sample is None:
            sample = self.sampler(own_running=0)
            self.last_sample = sample
            self.last_clean_sample_at = now
        else:
            sample = self.last_sample         # between tasks only: our own load would skew it
        prev = self.capacity.fraction if self.capacity else None
        self.capacity = plan(sample, s['how_hard'], s['max_workers'], prev, s['base_rest_s'],
                             s.get('capacity', {}).get('heavy_vram_mb', 9000))
        return self.capacity

    def draining(self):
        """Auto mode re-measures at least every resample_every_s, so it stops starting tasks until the running ones end."""
        return (self.settings['how_hard'] == 'auto' and self.running
                and self.clock() - self.last_clean_sample_at >= self.settings['resample_every_s'])

    # ---- running ---------------------------------------------------------------------------
    def tick(self):
        """One decision: measure, refill, start what fits. Returns the ids it started."""
        self.settings.reload()
        mode = self.settings['mode']
        if mode not in gates.MODES:
            mode = self.settings['mode'] = 'suggest'
        self.reap()
        cap = self.measure()
        self.refill()
        started = []
        if mode == 'off' or self.draining() or self.clock() < self.next_start_at:
            return started
        with self.lock:
            busy = [self.store.get(i) for i in self.running]
        heavy_on = any(t and t['weight'] == 'heavy' for t in busy)
        workers = 1 if mode == 'safe' else cap.workers
        for t in self.runnable_waiting():
            if len(self.running) >= workers:
                break
            k = self.kind(t)
            if t['weight'] == 'heavy' and (not cap.allow_heavy or self.running):
                continue
            if heavy_on and (k.ai or 'gpu' in k.effects):
                continue        # the render has the GPU
            if self.start(t):
                started.append(t['id'])
                if t['weight'] == 'heavy':
                    break
        return started

    def start(self, task, by_user=False):
        gates.assert_may_start(task, by_user)
        if not self.store.claim(task['id'], ('approved', 'draft') if by_user else ('queued', 'approved')):
            return False
        cause = 'you pressed Run' if by_user else f'{self.settings["mode"]} mode, capacity {self.capacity.fraction:.0%}' \
            if self.capacity else self.settings['mode']
        self.store.log('started', cause, task['id'], task['title'])
        fut = self.executor.submit(self._execute, self.store.get(task['id']))
        with self.lock:
            self.running[task['id']] = fut
        if fut.done():
            self.reap()
        return True

    def _execute(self, task):
        kind = self.kind(task)
        ctx = Ctx(self, task)
        try:
            out = kind.handler(task, ctx)
        except NoModel as e:
            self.store.update(task['id'], status='failed', result=str(e), finished_at=self.clock())
            self.store.log('failed', 'no model available', task['id'], str(e))
            if e.capped:
                self.request_funds(1.0, f'"{task["title"]}" could not run: {e}', 'one more read-through on the online model',
                                   f'about {task["est_tokens"]:,} tokens')
            return
        except Exception as e:  # noqa: BLE001 - every failure is recorded, none stops the engine
            self.store.update(task['id'], status='failed', result=f'{type(e).__name__}: {e}'[:2000], finished_at=self.clock())
            self.store.log('failed', 'the task raised an error', task['id'], repr(e))
            return
        text = out.get('text', '') if isinstance(out, dict) else str(out or '')
        keep, score, why = critic.check_result(task, text, self.store)
        if keep and kind.ai:
            mscore, mwhy = critic.model_critique(self.router, task, text, self.settings['mode'])
            if mscore is not None:
                score = round((score + mscore) / 2, 2)
                why = mwhy or why
                keep = mscore >= critic.MIN_SCORE
        result = json.dumps(out, ensure_ascii=False) if isinstance(out, dict) else text
        self.store.update(task['id'], status='done' if keep else 'dropped', result=result[:20000], score=score,
                          finished_at=self.clock())
        self.store.log('done' if keep else 'dropped result', why, task['id'], text[:300])

    def reap(self):
        """Forget finished futures and schedule the rest after them."""
        with self.lock:
            done = [i for i, f in self.running.items() if f.done()]
            for i in done:
                self.running.pop(i)
        if done and self.capacity:
            self.next_start_at = self.clock() + self.capacity.rest_s
        return done

    # ---- user actions ----------------------------------------------------------------------
    def approve(self, task_id):
        t = self.store.get(task_id)
        if not t or t['status'] != 'draft':
            return False
        self.store.update(task_id, status='approved')
        self.store.log('approved', 'you approved it', task_id)
        self.notifier.last_count = self.store.count('draft')
        self.wake.set()
        return True

    def run_now(self, task_id):
        t = self.store.get(task_id)
        if not t or t['status'] not in ('draft', 'approved', 'queued', 'failed'):
            return False
        if t['status'] == 'failed':
            self.store.update(task_id, status='queued')
        if t['status'] == 'draft':
            self.store.log('approved', 'you pressed Run', task_id)
        t = self.store.get(task_id)
        if t['status'] == 'queued':
            self.store.update(task_id, status='approved')
            t = self.store.get(task_id)
        return self.start(t, by_user=True)

    def dismiss(self, task_id):
        t = self.store.get(task_id)
        if not t or t['status'] not in ('draft', 'approved', 'queued', 'failed'):
            return False
        self.store.update(task_id, status='dismissed')
        self.store.log('dismissed', 'you dismissed it', task_id)
        return True

    def set(self, **changes):
        allowed = {'mode': gates.MODES, 'how_hard': ('25', '50', '100', 'auto')}
        for k, v in changes.items():
            if k in allowed and str(v) in allowed[k]:
                self.settings[k] = str(v)
                self.store.log('setting', 'you changed it', None, f'{k} = {v}')
        self.settings.save()
        self.wake.set()

    # ---- loop ------------------------------------------------------------------------------
    def run_forever(self):
        self.store.log('engine started', f'mode {self.settings["mode"]}, how hard {self.settings["how_hard"]}')
        while not self.stopping.is_set():
            try:
                self.tick()
            except Exception as e:  # noqa: BLE001
                self.store.log('error', 'the scheduler hit an error', None, repr(e))
            wait = 2.0 if self.running else max(2.0, min(60.0, self.capacity.rest_s if self.capacity else 10.0))
            self.wake.wait(wait)
            self.wake.clear()

    def status(self):
        cap, s = self.capacity, self.last_sample or Sample()
        with self.lock:
            now_running = [self.store.get(i) for i in self.running]
        return {
            'mode': self.settings['mode'], 'how_hard': self.settings['how_hard'],
            'capacity': cap.__dict__ if cap else None,
            'machine': {'cpu': s.cpu, 'ram': s.ram, 'gpu': s.gpu, 'vram': s.vram, 'vram_free_mb': s.vram_free_mb,
                        'user_idle_s': s.user_idle_s, 'busy_apps': s.busy_apps},
            'running': [t for t in now_running if t and t['status'] == 'running'],
            'drafts': self.store.tasks(('draft',), limit=50),
            'approved': self.store.tasks(('approved',), limit=50),
            'queue': self.store.tasks(('queued',), limit=50),
            'recent': self.store.recent(20),
            'log': self.store.logs(80),
            'spend_today': self.store.spend(self.today()),
            'online': {'opt_in': self.settings['models'].get('online_opt_in'),
                       'token_cap': self.settings['models'].get('daily_token_cap'),
                       'usd_cap': self.settings['models'].get('daily_usd_cap'),
                       'granted': self.store.get_kv(f'granted:{self.today()}', 0)},
            'goal': {a.name: a.goal for a in self.apps.values()},
        }
