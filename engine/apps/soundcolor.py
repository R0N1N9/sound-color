"""Sound+Color: the song films. Goal: every song in each series has an up-to-date ComfyUI workflow
that follows the creator's rules, rendered films get imported to the site, and nothing in a
prompt breaks canon.

What it looks at (all real files in the repo, or the folders named in settings):
  data/comfy/<slug>.json, data/comfy/characters.json, data/lists/<slug>.json, comfy/<slug>/,
  incoming/<slug>/, the Rosa Deserti bible (settings: apps.soundcolor.bible), ComfyUI's API.
"""
import json
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from ..gates import Kind
from ..capacity import lower_priority_kwargs
from . import App, digest

VIDEO = {'.mp4', '.mov', '.webm', '.mkv', '.m4v', '.avi'}

# The creator's standing rules that can be checked in text (from the repo's CLAUDE.md files and
# the series JSON). Each: (rule id, pattern, which texts, message).
NAMED_PLACES = r'\b(washington|manila|paris|tokyo|london|new york|los angeles|lagos|seoul|berlin|dubai|singapore|cebu|makati|quezon|potomac|brooklyn|hollywood)\b'
BRANDS = r'\b(ioniq|hyundai|tesla|toyota|honda|ford|jeep|land rover|range rover|mercedes|bmw|audi|nike|adidas|apple|iphone|samsung|spotify|rolex)\b'
NEGATED = re.compile(r'\b(never|no|not|without|nor)\b[^.;:]*$', re.I)
LINT = [
    ('named-place', NAMED_PLACES, ('segments', 'picture', 'style'), 'Places are described, never named.'),
    ('brand', BRANDS, ('segments', 'picture', 'style'), 'Describe the thing, never the brand.'),
    ('petite', r'\b(petite|tiny man|small man|slight build)\b', ('segments', 'picture'), 'The Rōnin is short but never petite (2026-12-13).'),
    ('gore', r'\b(gore|gory|blood spatter|blood splatter|severed|dismember\w*)\b', ('segments',), 'Dark blood red, never gore.'),
]


class SoundColor(App):
    name = 'soundcolor'
    goal = 'Up-to-date, canon-true song films for every Sound+Color series'

    def __init__(self, root, settings):
        super().__init__(Path(root), settings)
        cfg = settings.get('apps', {}).get('soundcolor', {})
        self.bible = Path(cfg['bible']).expanduser() if cfg.get('bible') else self.root.parent / 'rosadeserti'
        self.comfy_url = cfg.get('comfy_url', 'http://127.0.0.1:8188').rstrip('/')
        self.api_dir = cfg.get('api_dir')       # where API-format workflows are kept (default comfy/<slug>/api/)
        self.publish = cfg.get('publish_branch')  # branch to push imported clips to (default: current)
        self.kinds = {k.name: k for k in [
            Kind('build_workflow', 'Rebuild a song\'s ComfyUI workflow after its story, characters or the builder changed',
                 {'read', 'write_local'}, self.build_workflow, est_time_s=20, priority=60),
            Kind('lint_prompts', 'Check a series\' prompt texts against the creator\'s rules',
                 {'read'}, self.lint_prompts, est_time_s=5, priority=55),
            Kind('canon_sync', 'Compare characters.json with its mirror in the Rosa Deserti bible',
                 {'read'}, self.canon_sync, est_time_s=5, priority=65),
            Kind('review_song', 'AI read-through of a song\'s segments against the rules; suggestions only, marked ◇ draft',
                 {'read', 'ai_local'}, self.review_song, ai=True, est_tokens=6000, est_time_s=120, priority=40),
            Kind('render_film', 'Queue a song\'s film in ComfyUI and wait for it (needs an API-format workflow)',
                 {'read', 'gpu'}, self.render_film, weight='heavy', risk='medium', est_gpu_s=5400, est_time_s=5400, priority=45),
            Kind('import_clips', 'Import new videos from incoming/ to the site and push them (public)',
                 {'read', 'write_local', 'publish'}, self.import_clips, est_time_s=300, priority=50),
        ]}

    # ---- the real state ------------------------------------------------------------------------
    def series(self):
        out = []
        for f in sorted((self.root / 'data' / 'comfy').glob('*.json')):
            if f.name == 'characters.json':
                continue
            plist = self.root / 'data' / 'lists' / f.name
            if plist.exists():
                out.append(f.stem)
        return out

    def _plan(self, slug):
        shared = self.root / 'data' / 'comfy' / 'characters.json'
        base = json.loads(shared.read_text()) if shared.exists() else {}
        base.pop('about', None)
        return {**base, **json.loads((self.root / 'data' / 'comfy' / f'{slug}.json').read_text())}

    def songs(self, slug):
        """[(number, track, film)] for the songs this series has film texts for."""
        plist = json.loads((self.root / 'data' / 'lists' / f'{slug}.json').read_text())
        films = self._plan(slug).get('songs', {})
        return [(i, t, films[t['id']]) for i, t in enumerate(plist['tracks'], 1) if t['id'] in films]

    def song_inputs(self, slug, track, film):
        """Hash of everything that goes into a song's workflow."""
        plan = self._plan(slug)
        series = {k: v for k, v in plan.items() if k != 'songs'}
        scripts = [(self.root / 'scripts' / 'comfy_film.py').read_bytes(),
                   (self.root / 'scripts' / 'comfy' / 'h3_film_seed.json').read_bytes()]
        analysis = json.loads((self.root / 'data' / 'analysis.json').read_text()).get(track['id'])
        return digest(series, film, track, analysis, *scripts)

    def incoming(self, slug):
        d = self.root / 'incoming' / slug
        return sorted(p.name for p in d.iterdir() if p.suffix.lower() in VIDEO) if d.is_dir() else []

    def api_workflows(self, slug):
        d = Path(self.api_dir).expanduser() / slug if self.api_dir else self.root / 'comfy' / slug / 'api'
        return sorted(d.glob('*.json')) if d.is_dir() else []

    def facts(self, store=None):
        facts = {}
        for slug in self.series():
            songs = self.songs(slug)
            facts[f'series:{slug}'] = f'series {slug} has film texts for {len(songs)} songs'
            for n, t, film in songs:
                h = self.song_inputs(slug, t, film)
                built = store.get_kv(f'built:{slug}:{t["id"]}') if store else None
                reviewed = store.get_kv(f'reviewed:{slug}:{t["id"]}') if store else None
                state = 'up to date' if built == h else 'changed since the last build' if built else 'not built by the engine yet'
                facts[f'song:{slug}:{n}'] = f'{slug} song {n} "{t["title"]}": workflow {state}; ' + \
                    ('reviewed for these texts' if reviewed == h else 'not reviewed for these texts')
            files = self.incoming(slug)
            if files:
                facts[f'incoming:{slug}'] = f'{len(files)} new videos waiting in incoming/{slug}/'
            for p in self.api_workflows(slug):
                done = store.get_kv(f'rendered:{slug}:{p.name}') if store else None
                facts[f'api:{slug}:{p.stem}'] = f'API workflow {p.name} for {slug}: ' + ('rendered' if done else 'not rendered yet')
        if (self.bible / 'characters' / 'characters.json').exists():
            facts['bible'] = 'Rosa Deserti bible found at ' + str(self.bible)
        return facts

    # ---- rule-based proposals ------------------------------------------------------------------
    def propose(self, store):
        out = []
        for slug in self.series():
            songs = self.songs(slug)
            texts = digest(self._plan(slug))
            was = store.get_kv(f'linted:{slug}')
            if was != texts:
                out.append(('lint_prompts', slug, f'the {slug} film texts changed since the last check' if was
                            else f'the {slug} film texts have not been checked by the engine yet', None))
            for n, t, film in songs:
                h = self.song_inputs(slug, t, film)
                built, seen = store.get_kv(f'built:{slug}:{t["id"]}'), store.get_kv(f'reviewed:{slug}:{t["id"]}')
                if built != h:
                    out.append(('build_workflow', f'{slug}:{n}', f'"{t["title"]}": its texts, the characters or the builder changed since its last build'
                                if built else f'"{t["title"]}" has not been built by the engine yet (a rebuild with no changes makes no new file)', None))
                if seen != h:
                    out.append(('review_song', f'{slug}:{n}', f'"{t["title"]}" has not been read through since its texts changed'
                                if seen else f'"{t["title"]}" has not been read through by the engine yet', None))
            if self.incoming(slug):
                out.append(('import_clips', slug, f'{len(self.incoming(slug))} new videos are waiting in incoming/{slug}/', None))
            for p in self.api_workflows(slug):
                if not store.get_kv(f'rendered:{slug}:{p.name}'):
                    out.append(('render_film', f'{slug}:{p.name}', f'{p.name} has an API workflow and no render yet', None))
        mine = self.root / 'data' / 'comfy' / 'characters.json'
        theirs = self.bible / 'characters' / 'characters.json'
        if theirs.exists() and store.get_kv('canon_sync') != digest(mine.read_bytes(), theirs.read_bytes()):
            out.append(('canon_sync', 'characters', 'characters.json or its mirror in the bible changed since the last compare', None))
        return out

    def make(self, kind, target, cause, priority=None, source='rules', fact=None):
        k = self.kinds.get(kind)
        if not k:
            return None
        payload = {}
        try:
            if kind in ('build_workflow', 'review_song'):
                slug, n = target.split(':')
                songs = {i: (t, f) for i, t, f in self.songs(slug)}
                t, film = songs[int(n)]
                payload = {'slug': slug, 'number': int(n), 'track': t['id'], 'inputs': self.song_inputs(slug, t, film)}
                title = f'{"Rebuild workflow" if kind == "build_workflow" else "Read through"}: {t["title"]} ({slug} {int(n):02d})'
            elif kind == 'lint_prompts':
                if target not in self.series():
                    return None
                payload = {'slug': target, 'inputs': digest(self._plan(target))}
                title = f'Check {target} prompts against the rules'
            elif kind == 'canon_sync':
                mine = self.root / 'data' / 'comfy' / 'characters.json'
                theirs = self.bible / 'characters' / 'characters.json'
                if not theirs.exists():
                    return None
                payload = {'inputs': digest(mine.read_bytes(), theirs.read_bytes())}
                title = 'Compare characters with the Rosa Deserti bible'
            elif kind == 'import_clips':
                files = self.incoming(target)
                if not files:
                    return None
                payload = {'slug': target, 'files': files}
                title = f'Import {len(files)} videos for {target} and publish them to the site'
            elif kind == 'render_film':
                slug, name = target.split(':', 1)
                if name not in [p.name for p in self.api_workflows(slug)]:
                    return None
                payload = {'slug': slug, 'file': name}
                title = f'Render {name} in ComfyUI'
            else:
                return None
        except (KeyError, ValueError, OSError):
            return None
        if fact:
            payload['_fact'] = fact
        return {'app': self.name, 'kind': kind, 'target': target, 'title': title, 'cause': cause,
                'source': source, 'priority': k.priority if priority is None else int(priority),
                'est_tokens': k.est_tokens, 'est_gpu_s': k.est_gpu_s, 'est_time_s': k.est_time_s,
                'weight': k.weight, 'risk': k.risk, 'effects': sorted(k.effects), 'payload': payload}

    # ---- handlers -----------------------------------------------------------------------------
    def _run(self, cmd, ctx, timeout=1800):
        ctx.log('exec', ' '.join(map(str, cmd)))
        p = subprocess.run(cmd, cwd=self.root, capture_output=True, text=True, timeout=timeout, **lower_priority_kwargs())
        if p.returncode:
            raise RuntimeError((p.stderr or p.stdout).strip()[-1500:] or f'exit {p.returncode}')
        return p.stdout.strip()

    def build_workflow(self, task, ctx):
        p = task['payload']
        out = self._run([sys.executable, 'scripts/comfy_film.py', p['slug'], str(p['number'])], ctx)
        ctx.store.set_kv(f'built:{p["slug"]}:{p["track"]}', p['inputs'])
        return out

    def lint_prompts(self, task, ctx):
        slug = task['payload']['slug']
        plan = self._plan(slug)
        man_rule_men = re.compile(r'\b(alchemist|agent)\b', re.I)
        findings = []
        for n, t, film in self.songs(slug):
            texts = {'segments': film.get('segments', []), 'picture': [film.get('picture', '')], 'style': [film.get('style', '')]}
            for rid, pat, where, msg in LINT:
                for w in where:
                    for i, txt in enumerate(texts[w], 1):
                        for m in re.finditer(pat, txt or '', re.I):
                            if NEGATED.search(txt[max(0, m.start() - 30):m.start()]):
                                continue    # "never gory", "no brand"
                            at = f'segment {i}' if w == 'segments' else w
                            findings.append(f'- {t["title"]} ({n:02d}), {at}: "{m.group(0)}". {msg}')
            # dark blood red at least once per song
            if not any(re.search(r'\bred\b', s or '', re.I) for s in texts['segments'] + texts['style'] + [film.get('about', '')]):
                findings.append(f'- {t["title"]} ({n:02d}): no red anywhere. Dark blood red shows at least once in every film.')
            # two men: "his" in style/picture leaks gear to the other man
            cast = ' '.join(film.get('cast', {}).keys()) if isinstance(film.get('cast'), dict) else ''
            if man_rule_men.search(cast) or any(man_rule_men.search(s or '') for s in texts['segments']):
                for w in ('style', 'picture'):
                    for m in re.finditer(r'\bhis\b', texts[w][0] or '', re.I):
                        quote = texts[w][0][max(0, m.start() - 50):m.end() + 30].strip()
                        findings.append(f'- {t["title"]} ({n:02d}), {w}: "...{quote}..." says "his" with two men in the film; '
                                        'the other man can pick it up. Name whose it is.')
        ctx.store.set_kv(f'linted:{slug}', task['payload']['inputs'])
        if not findings:
            return f'{slug}: every song passes the rule checks.'
        return f'{slug}: {len(findings)} things to look at (nothing was changed):\n' + '\n'.join(findings)

    def canon_sync(self, task, ctx):
        mine = json.loads((self.root / 'data' / 'comfy' / 'characters.json').read_text())
        theirs = json.loads((self.bible / 'characters' / 'characters.json').read_text())
        diff = []
        for k in sorted(set(mine) | set(theirs)):
            if k not in theirs:
                diff.append(f'- {k}: only in sound-color')
            elif k not in mine:
                diff.append(f'- {k}: only in the bible')
            elif mine[k] != theirs[k]:
                diff.append(f'- {k}: different')
        ctx.store.set_kv('canon_sync', task['payload']['inputs'])
        if not diff:
            return 'characters.json matches the Rosa Deserti bible.'
        return ('characters.json and the bible differ (nothing was changed; canon comes from you):\n' + '\n'.join(diff))

    REVIEW_SYSTEM = (
        'You help a film-maker check the shot texts of one animated music video before it is rendered. '
        'Rules from the creator: places are described, never named; describe things, never brands; the hero (the Rōnin) '
        'is short but never petite; dark blood red appears at least once, never gore; he drives the SUV unless the text '
        'says he is on a horse; when two men are on screen, say whose gear is whose instead of "his"; every shot names its '
        'own setting and keeps him and the camera moving. Point only at problems you can quote from the text. Never '
        'invent story, canon or facts. Never rewrite the creator\'s descriptions of a character. Answer as a short '
        'list: segment number, the exact words, the problem, and a suggested fix marked "◇ draft". If nothing is wrong, '
        'say "No problems found."')

    def review_song(self, task, ctx):
        p = task['payload']
        songs = {i: (t, f) for i, t, f in self.songs(p['slug'])}
        t, film = songs[p['number']]
        segs = '\n'.join(f'{i}. {s}' for i, s in enumerate(film.get('segments', []), 1))
        prompt = (f'Song: {t["title"]}\nArt style: {film.get("style", "")}\nCharacter sheet text: {film.get("picture", "")}\n'
                  f'What the film is about: {film.get("about", "")}\n\nSegments:\n{segs}')
        text, meta = ctx.router.chat('review_song', ctx.mode, self.REVIEW_SYSTEM, prompt, est_tokens=task['est_tokens'], max_tokens=1500)
        ctx.log('model', f'{meta["model"]} ({meta["why"]}), {meta["tokens"]} tokens')
        out = ctx.state_dir / 'drafts' / f'{p["slug"]}-{p["number"]:02d}-review.md'
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(f'# ◇ Draft review: {t["title"]}\n\n{text.strip()}\n', encoding='utf-8')
        ctx.store.set_kv(f'reviewed:{p["slug"]}:{p["track"]}', p['inputs'])
        return {'text': text.strip(), 'file': str(out), 'model': meta}

    def render_film(self, task, ctx):
        p = task['payload']
        path = next(x for x in self.api_workflows(p['slug']) if x.name == p['file'])
        freed = ctx.router.free_gpu()
        if freed:
            ctx.log('gpu', f'unloaded {", ".join(freed)} model before the render')
        prompt = json.loads(path.read_text())
        req = urllib.request.Request(self.comfy_url + '/prompt', method='POST', headers={'Content-Type': 'application/json'},
                                     data=json.dumps({'prompt': prompt, 'client_id': 'sound-color-engine'}).encode())
        with urllib.request.urlopen(req, timeout=30) as r:
            pid = json.loads(r.read())['prompt_id']
        ctx.log('comfy', f'queued {p["file"]} as {pid}')
        start = time.time()
        while time.time() - start < 6 * 3600:
            if ctx.cancelled():
                return f'stopped watching {pid}; ComfyUI keeps rendering it'
            time.sleep(15)
            with urllib.request.urlopen(f'{self.comfy_url}/history/{pid}', timeout=30) as r:
                hist = json.loads(r.read()).get(pid)
            if hist:
                status = (hist.get('status') or {}).get('status_str')
                if status == 'error':
                    raise RuntimeError(f'ComfyUI reported an error for {p["file"]}')
                ctx.store.set_kv(f'rendered:{p["slug"]}:{p["file"]}', time.time())
                return f'{p["file"]} rendered in {int((time.time() - start) / 60)} min'
        raise RuntimeError('render did not finish within 6 hours')

    def import_clips(self, task, ctx):
        """Runs only after the user approved it (the gate is checked before this is called)."""
        out = [self._run([sys.executable, 'scripts/clips.py'], ctx, timeout=3600)]
        self._run(['git', 'add', '-A', 'media', 'data/clips.json', 'incoming'], ctx)
        if subprocess.run(['git', 'diff', '--cached', '--quiet'], cwd=self.root).returncode == 0:
            return out[0] + '\nNothing new to publish.'
        self._run(['git', 'commit', '-m', f'Import clips for {task["payload"]["slug"]} (approved in the work engine)'], ctx)
        branch = self.publish or self._run(['git', 'rev-parse', '--abbrev-ref', 'HEAD'], ctx)
        out.append(self._run(['git', 'push', 'origin', branch], ctx, timeout=600))
        return '\n'.join(x for x in out if x)
