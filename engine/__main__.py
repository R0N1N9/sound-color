"""Sound+Color work engine.

    python -m engine                 start the engine and its panel (http://127.0.0.1:8765)
    python -m engine status          print what it's doing and what waits for you
    python -m engine propose         look for work once and list it (runs nothing)
    python -m engine approve ID      approve a draft
    python -m engine dismiss ID      dismiss a task
    python -m engine mode suggest|safe|nonstop|off
    python -m engine hard 25|50|100|auto

Run it from the sound-color folder. Settings, queue and log are in engine/state/ (never in git).
"""
import secrets
import sys
import threading
from pathlib import Path

from .apps.soundcolor import SoundColor
from .capacity import Sampler
from .config import Settings
from .core import Engine
from .models import Router
from .notify import Notifier
from .server import serve
from .store import Store

ROOT = Path(__file__).resolve().parent.parent
STATE = Path(__file__).resolve().parent / 'state'


def build():
    STATE.mkdir(parents=True, exist_ok=True)
    settings = Settings(STATE / 'settings.json')
    tok_file = STATE / 'token'
    if not tok_file.exists():
        tok_file.write_text(secrets.token_urlsafe(24))
    token = tok_file.read_text().strip()
    store = Store(STATE / 'engine.db')
    router = Router(settings, store)
    engine = Engine(settings, store, [SoundColor(ROOT, settings)], router,
                    Sampler(settings.get('capacity', {}).get('busy_apps', [])), Notifier(settings, token), STATE)
    return engine, token


def show(engine):
    s = engine.status()
    cap = s['capacity'] or {}
    print(f'Mode {s["mode"]}, how hard {s["how_hard"]}, capacity {cap.get("fraction", 0):.0%} ({cap.get("reason", "")})')
    for label, key in (('Waiting for you', 'drafts'), ('Approved', 'approved'), ('Running', 'running'), ('Queue', 'queue')):
        if s[key]:
            print(f'\n{label}:')
            for t in s[key]:
                print(f'  #{t["id"]} {t["title"]}\n      why: {t["cause"]}')
    if s['recent']:
        print('\nRecent:')
        for t in s['recent'][:10]:
            print(f'  #{t["id"]} {t["status"]}: {t["title"]}')


def main(argv):
    engine, token = build()
    cmd = argv[0] if argv else 'run'
    if cmd == 'run':
        cfg = engine.settings['server']
        panel_host = ''
        if engine.settings['notify'].get('panel_url'):
            from urllib.parse import urlparse
            panel_host = urlparse(engine.settings['notify']['panel_url']).hostname or ''
        httpd = serve(engine, token, cfg['host'], cfg['port'], [panel_host])
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        print(f'Work engine: http://{cfg["host"]}:{cfg["port"]}  (mode {engine.settings["mode"]}; Ctrl+C stops it)')
        try:
            engine.run_forever()
        except KeyboardInterrupt:
            print('\nStopping: running tasks finish, nothing new starts.')
            engine.stopping.set()
            httpd.shutdown()
            engine.executor.shutdown(wait=False, cancel_futures=True)
        return
    if cmd == 'status':
        engine.measure()
        return show(engine)
    if cmd == 'propose':
        engine.measure()
        n = engine.refill(force=True)
        print(f'{n} new tasks.')
        return show(engine)
    if cmd in ('approve', 'dismiss') and len(argv) == 2 and argv[1].isdigit():
        ok = (engine.approve if cmd == 'approve' else engine.dismiss)(int(argv[1]))
        print('done' if ok else 'no such draft')
        return
    if cmd == 'mode' and len(argv) == 2:
        engine.set(mode=argv[1])
        return print(f'mode {engine.settings["mode"]}')
    if cmd == 'hard' and len(argv) == 2:
        engine.set(how_hard=argv[1])
        return print(f'how hard {engine.settings["how_hard"]}')
    sys.exit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
