"""Fakes shared by the tests: a clock, a machine, an app and an executor that runs at once."""
from concurrent.futures import Future

from engine.apps import App
from engine.capacity import Sample
from engine.config import DEFAULTS, merge
from engine.core import Engine
from engine.gates import Kind
from engine.notify import Notifier
from engine.store import Store


class Clock:
    def __init__(self, t=1_000_000.0):
        self.t = t

    def __call__(self):
        return self.t

    def advance(self, s):
        self.t += s


class Machine:
    """sampler(own_running) -> Sample; set .sample to change what it reads."""

    def __init__(self, **kw):
        self.sample = Sample(**{'cpu': 0.05, 'ram': 0.3, 'gpu': 0.0, 'vram_free_mb': 11000, 'user_idle_s': 3600, **kw})
        self.calls = 0

    def __call__(self, own_running=0):
        self.calls += 1
        return self.sample


class SyncExecutor:
    def __init__(self):
        self.ran = []

    def submit(self, fn, *args):
        f = Future()
        try:
            f.set_result(fn(*args))
        except Exception as e:  # noqa: BLE001
            f.set_exception(e)
        self.ran.append(args[0]['id'] if args else None)
        return f


class HeldExecutor:
    """Keeps tasks 'running' until release() is called."""

    def __init__(self):
        self.pending = []

    def submit(self, fn, *args):
        f = Future()
        self.pending.append((f, fn, args))
        return f

    def release(self):
        for f, fn, args in self.pending:
            f.set_result(fn(*args))
        self.pending = []


class Settings(dict):
    def __init__(self, **over):
        super().__init__(merge(DEFAULTS, over))

    def save(self):
        pass

    def reload(self):
        pass


class FakeApp(App):
    name = 'fake'
    goal = 'test'

    def __init__(self, work=()):
        self.work = list(work)          # [(kind, target, cause)]
        self.ran = []
        self.kinds = {k.name: k for k in [
            Kind('check', 'read-only check', {'read'}, self._ok),
            Kind('rebuild', 'local write', {'read', 'write_local'}, self._ok),
            Kind('review', 'model read-through', {'read', 'ai_local'}, self._ok, ai=True),
            Kind('render', 'GPU render', {'gpu'}, self._ok, weight='heavy', risk='medium'),
            Kind('publish', 'push to the site', {'publish'}, self._ok),
            Kind('cleanup', 'delete old files', {'delete', 'write_local'}, self._ok),
            Kind('boom', 'always fails', {'read'}, self._fail),
        ]}

    def _ok(self, task, ctx):
        self.ran.append(task['id'])
        return f'did {task["title"]} at {task["id"]}'

    def _fail(self, task, ctx):
        raise RuntimeError('broken on purpose')

    def facts(self, store=None):
        return {f'thing:{t}': f'{t} exists' for _, t, _ in self.work}

    def propose(self, store):
        return [(k, t, c, None) for k, t, c in self.work]

    def make(self, kind, target, cause, priority=None, source='rules', fact=None):
        k = self.kinds.get(kind)
        if not k or target not in [t for _, t, _ in self.work] + ['manual']:
            return None
        payload = {'_fact': fact} if fact else {}
        return {'app': self.name, 'kind': kind, 'target': target, 'title': f'{kind} {target} please',
                'cause': cause, 'source': source, 'priority': priority or k.priority, 'weight': k.weight,
                'risk': k.risk, 'effects': sorted(k.effects), 'payload': payload, 'est_tokens': k.est_tokens}


class FakeRouter:
    def __init__(self, replies=()):
        self.replies = list(replies)
        self.calls = []

    def chat(self, kind, mode, system, prompt, **kw):
        self.calls.append(kind)
        from engine.models import NoModel
        if not self.replies:
            raise NoModel('no model in tests')
        return self.replies.pop(0), {'model': 'fake', 'why': 'test', 'tokens': 1, 'usd': 0}

    def free_gpu(self):
        return []


def make_engine(work=(), executor=None, router=None, tmp='.', **settings):
    clock = Clock()
    st = Settings(**settings)
    store = Store(':memory:', clock=clock)
    app = FakeApp(work)
    eng = Engine(st, store, [app], router or FakeRouter(), Machine(), Notifier(st, 'tok', clock=clock), tmp,
                 clock=clock, executor=executor or SyncExecutor(), today=lambda: '2026-12-18')
    return eng, app, clock
