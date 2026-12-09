# Sound+Color

Song films for ComfyUI are made with the `song-film` skill
(`.claude/skills/song-film/SKILL.md`): load it for any work on a film's story,
prompts, characters or workflow.

Keep it current: when the user gives feedback that applies to every film, update
the skill's "Film rules" in the same commit; feedback about one series goes in
that series' `data/comfy/<slug>.json`. When the generator
(`scripts/comfy_film.py`) changes, update the skill's "Building" section too.
