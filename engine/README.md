# Work engine

Keeps the AI working on the Sound+Color films whenever your computer has room for it,
and never does anything public, costly or destructive without you.

```
python -m engine          # or double-click "Start work engine (Windows).bat"
```

Then open <http://127.0.0.1:8765>. It starts in **Suggest** mode, so nothing runs until you
pick Safe or Nonstop. Settings, the queue and the log stay in `engine/state/` on your PC
(git-ignored: this repo is public).

## What it works on

Every task comes from something it actually found in the repo. It never makes up songs, files or
numbers.

| Task | When it's proposed | Runs by itself? |
|---|---|---|
| Rebuild a song's workflow | the song's texts, the characters or the builder changed | Safe and Nonstop |
| Check a series' prompts against your rules | the texts changed (named places, brands, "petite", gore, no red, "his" with two men on screen) | Safe and Nonstop |
| Compare `characters.json` with the Rosa Deserti bible | either file changed | Safe and Nonstop |
| Read through a song with the AI | the song's texts changed. Suggestions only, saved as ◇ drafts in `engine/state/drafts/`, never applied | Safe and Nonstop |
| Render a film in ComfyUI | an API-format workflow is in `comfy/<series>/api/` with no render yet | Nonstop only, when the GPU is free and you're away |
| Import new clips and publish them | videos are waiting in `incoming/<series>/` | **Never: waits for your approval** |

The AI can suggest more work when the queue runs low (local model by default), but only kinds of
task from this list, for real targets, each citing a fact it was given. Anything else is dropped.
Notes you type under **Tell it what matters** steer what it suggests.

**Renders:** ComfyUI's API takes the "API format" of a workflow. In ComfyUI, open the film's
workflow and use *Workflow → Export (API)*, saving it into `comfy/<series>/api/`. The engine
unloads the local model before a render so the 12 GB card has room.

## Modes

- **Off:** nothing happens.
- **Suggest:** fills the queue and drafts, starts nothing.
- **Safe:** also runs low-risk work, one task at a time.
- **Nonstop:** runs everything that doesn't need you, the next task as soon as one finishes.

## How hard

25%, 50% and 100% are ceilings. **Auto** reads CPU, RAM, GPU (`nvidia-smi`) and your
keyboard/mouse between tasks: it backs off at once while you game, edit or export, or while
the machine is loaded, and ramps back up a step at a time when it's idle. Workers and rest time
scale with it, child processes run at below-normal priority, and renders only start when you're
away and at least 9 GB of VRAM is free. Add your own "I'm busy" programs under
`capacity.busy_apps` in `engine/state/settings.json`.

## Approvals (never bypassed)

Anything that publishes, deploys, spends money, messages someone or deletes is created as a
draft. The panel shows a red count and Approve / Run / Dismiss buttons. Drafts pause at 20
waiting. A task can't be made looser by whoever proposes it, and dismissed work doesn't come back
unless its inputs change.

**Phone push (optional):** set `notify.ntfy_topic` (a long random name) and install the ntfy app.
Only titles and counts are sent. To get Approve/Dismiss buttons on the phone, set
`notify.panel_url` to an address your phone can reach (for example your PC's Tailscale address)
and `server.host` to that address. Every button carries the panel token.

## Models

- **Local** (default): Ollama (`models.local`, default `qwen3:8b`) or LM Studio.
- **Online (Claude):** off until you set `models.online_opt_in: true`, `daily_token_cap`,
  `daily_usd_cap` and route a task kind to it, for example `"routes": {"review_song": "online"}`.
  Sign in once with `ant auth login` (or set `ANTHROPIC_API_KEY`) and `pip install anthropic`.
  When the cap is hit and nothing local can do the job, it asks with a **request funds** draft
  (reason, what it buys, expected use). Approving raises today's cap only. It never pays for anything.
- **Helper machines:** list another PC's Ollama under `models.helpers` (for example over
  Tailscale). Heavy AI jobs go there first and fall back to local if it doesn't answer.

## Quality check

Every proposal and every result passes a check: duplicates, vague tasks, tasks with no real
cause, empty or repeated output are dropped and logged. AI output also gets a short model
critique and is dropped if it scores low.

## Visibility

The panel shows what it's doing now, the queue, capacity in use and why, recent results, and a
log of every action with its cause. `python -m engine status` prints the same in a terminal.

## Adding another app

Write a module like `engine/apps/soundcolor.py`: its task kinds (with their effects), `facts()`
from its real state, `propose()` and `make()`. Sutori, Haiku or Storyboard can plug in this way.

## Tests

```
python -m unittest discover -s engine/tests -t .
```
