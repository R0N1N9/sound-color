"""Apps the engine works for. Each one says what kinds of task it has, what it can see of its own
real state (facts), and which tasks that state calls for. Sound+Color is the first; Sutori,
Haiku or Storyboard can add their own module with the same shape.
"""
import hashlib
import json


class App:
    name = 'app'
    goal = ''

    def __init__(self, root, settings):
        self.root = root
        self.settings = settings

    kinds = {}

    def facts(self):
        """{fact_id: one line of real, observed state}. Never estimates, never invented."""
        return {}

    def propose(self, store):
        """Rule-based proposals: [(kind, target, cause, priority or None)]."""
        return []

    def make(self, kind, target, cause, priority=None, source='rules', fact=None):
        """Build a full task for (kind, target), or None if the target isn't real."""
        return None


def digest(*parts):
    h = hashlib.sha1()
    for p in parts:
        h.update(p if isinstance(p, bytes) else json.dumps(p, sort_keys=True, ensure_ascii=False).encode())
    return h.hexdigest()[:16]
