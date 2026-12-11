# Sound+Color

Song films for ComfyUI are made with the `song-film` skill
(`.claude/skills/song-film/SKILL.md`): load it for any work on a film's story,
prompts, characters or workflow.

Keep it current: when the user gives feedback that applies to every film, update
the skill's "Film rules" in the same commit; feedback about one series goes in
that series' `data/comfy/<slug>.json`. When the generator
(`scripts/comfy_film.py`) changes, update the skill's "Building" section too.

## Rosa Deserti's bible: R0N1N9/rosadeserti

The characters and story of Rosa Deserti (the book, the game and these films)
live in the private repo `R0N1N9/rosadeserti`. Its `characters/characters.json`
mirrors this repo's `data/comfy/characters.json`. Any change to a character,
their gear or the series rules here must also be made there, in its character
page under `characters/` and in that JSON, and pushed to its `main`. If that repo
isn't attached to the session, attach it (add_repo, push access) before
changing a character. Follow its own `CLAUDE.md`: canon comes only from the
user, and anything you invent is marked ◇ as a draft.
