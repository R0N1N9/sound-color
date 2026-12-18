"""Safety gates. Nothing here can be switched off from settings, a task or a model's answer.

A task kind declares its effects. Any task whose effects include one of GATED is created as a
draft and runs only after the user approves it (or presses Run on it). A proposer, human or AI,
can make a task stricter (ask for approval) but never looser.
"""
from dataclasses import dataclass, field

# What a task may do. The last five always wait for the user.
EFFECTS = {'read', 'write_local', 'gpu', 'ai_local', 'ai_online',
           'publish', 'deploy', 'spend', 'message', 'delete'}
GATED = frozenset({'publish', 'deploy', 'spend', 'message', 'delete'})

MODES = ('off', 'suggest', 'safe', 'nonstop')
MAX_DRAFTS = 20         # new drafts pause while this many wait for the user


class GateError(Exception):
    pass


@dataclass
class Kind:
    """One kind of task an app can run."""
    name: str
    describe: str
    effects: frozenset
    handler: object = None          # fn(task, ctx) -> result str (or dict with 'text')
    weight: str = 'light'           # heavy = takes the GPU for a long time (renders)
    risk: str = 'low'               # low runs in Safe mode; medium/high only in Nonstop
    ai: bool = False                # uses a model
    est_tokens: int = 0
    est_gpu_s: int = 0
    est_time_s: int = 30
    priority: int = 50
    extra: dict = field(default_factory=dict)

    def __post_init__(self):
        self.effects = frozenset(self.effects)
        unknown = self.effects - EFFECTS
        if unknown:
            raise ValueError(f'{self.name}: unknown effects {sorted(unknown)}')
        if self.effects & GATED and self.risk == 'low':
            self.risk = 'high'      # a gated kind is never "low risk"


def needs_approval(kind, task_effects=(), asked=False):
    """True if this task must wait for the user. Only ever adds, never removes, a gate."""
    effects = set(kind.effects) | set(task_effects or ())
    return bool(effects & GATED) or bool(asked)


def may_run(task, mode):
    """May the scheduler start this task on its own in this mode?

    A task that needed approval runs only once it is 'approved'. Off and Suggest never start
    anything by themselves; Safe starts only low-risk light work; Nonstop starts the rest.
    """
    if mode not in MODES:
        raise ValueError(f'unknown mode {mode!r}')
    if mode == 'off':
        return False
    effects = set(task.get('effects') or ())
    gated = task.get('needs_approval') or bool(effects & GATED)
    if gated:
        return task.get('status') == 'approved'
    if task.get('status') != 'queued':
        return False
    if mode == 'suggest':
        return False
    if mode == 'safe':
        return task.get('risk') == 'low' and task.get('weight') != 'heavy'
    return True     # nonstop


def assert_may_start(task, by_user=False):
    """Last check right before a handler runs. by_user: the user pressed Run on this task."""
    effects = set(task.get('effects') or ())
    gated = task.get('needs_approval') or bool(effects & GATED)
    if gated and not by_user and task.get('status') != 'approved':
        raise GateError(f'task {task.get("id")} needs the user\'s approval first')


def draft_room(store, max_drafts=MAX_DRAFTS):
    """How many more drafts may be created before the backlog cap pauses them."""
    waiting = store.count('draft')
    return max(0, max_drafts - waiting)
