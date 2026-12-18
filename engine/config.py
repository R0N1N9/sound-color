"""Settings: engine/state/settings.json, created with these defaults on first run.

Everything the panel changes (mode, how hard, opt-ins) is written back here.
"""
import copy
import json
import os
from pathlib import Path

DEFAULTS = {
    'mode': 'suggest',            # off | suggest | safe | nonstop. Starts in Suggest: nothing runs until you choose.
    'how_hard': 'auto',           # 25 | 50 | 100 | auto
    'max_workers': max(1, min(4, (os.cpu_count() or 2) // 2)),
    'base_rest_s': 5,             # rest after each task at 100%; longer at lower capacity
    'resample_every_s': 600,      # Auto: let running tasks drain and re-measure the machine at least this often
    'queue_low': 3,               # propose more when fewer runnable tasks than this are waiting
    'max_drafts': 20,             # new drafts pause while this many wait for you
    'max_attempts': 3,
    'ai_proposals': True,         # let the model suggest tasks from the app's facts (local model by default)
    'apps': {
        'soundcolor': {
            'bible': '',          # path to the rosadeserti repo; default: next to sound-color
            'comfy_url': 'http://127.0.0.1:8188',
            'api_dir': '',        # API-format workflows; default comfy/<slug>/api/
            'publish_branch': '',
        },
    },
    'models': {
        'local': {'provider': 'ollama', 'url': 'http://127.0.0.1:11434', 'model': 'qwen3:8b'},
        # 'local': {'provider': 'lmstudio', 'url': 'http://127.0.0.1:1234', 'model': ''},
        'online': {'provider': 'claude', 'model': 'claude-opus-5-5', 'effort': 'medium'},
        'online_opt_in': False,   # online models stay off until you turn this on...
        'daily_token_cap': 0,     # ...and set both caps (0 = no online use)
        'daily_usd_cap': 0.0,
        'routes': {},             # task kind -> 'local' | 'online', e.g. {"review_song": "online"}
        'helpers': [],            # [{"provider": "ollama", "url": "http://100.x.y.z:11434", "model": "qwen3:32b", "name": "desk"}]
    },
    'capacity': {
        'busy_apps': [],          # extra program names that mean "I'm busy" (without .exe)
        'heavy_vram_mb': 9000,    # free VRAM a render needs before it may start
    },
    'notify': {
        'ntfy_topic': '',         # e.g. a long random topic name; empty = no phone push
        'ntfy_server': 'https://ntfy.sh',
        'panel_url': '',          # how your phone reaches the panel (e.g. your PC's Tailscale address)
    },
    'server': {'host': '127.0.0.1', 'port': 8765},
}


def merge(base, over):
    out = copy.deepcopy(base)
    for k, v in (over or {}).items():
        out[k] = merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


class Settings(dict):
    def __init__(self, path):
        self.path = Path(path)
        data = json.loads(self.path.read_text(encoding='utf-8')) if self.path.exists() else {}
        super().__init__(merge(DEFAULTS, data))
        if not self.path.exists():
            self.save()

    def save(self):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.path.with_suffix('.tmp')
        tmp.write_text(json.dumps(self, indent=1, ensure_ascii=False), encoding='utf-8')
        tmp.replace(self.path)

    def reload(self):
        if self.path.exists():
            self.clear()
            self.update(merge(DEFAULTS, json.loads(self.path.read_text(encoding='utf-8'))))
