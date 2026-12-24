---
name: song-film
description: Plan, write and build a full-song film for local ComfyUI (MiniMax H3) in Sound+Color — a new song, a new series/album, or changes after a render. Use whenever the user talks about a song's film, its story, segments, art style, characters, the ComfyUI workflow, or feedback on a rendered film.
---

# Song films for ComfyUI (Sound+Color)

The user makes a film for each song on their own laptop (local MiniMax H3 in
ComfyUI, RTX 5070 laptop, 12 GB VRAM, 32 GB RAM, no paid credits). Claude writes
the story and every prompt; `scripts/comfy_film.py` turns that into one
ready-to-run workflow per song. The user is new to ComfyUI: always give
click-by-click steps.

## Where things live

| What | Where |
|---|---|
| Rules for **every** film, any series | this file (the "Film rules" section) |
| Rules for **one series/album** (its lead character, motif, recurring cast, enemies, end card) | series-level keys in `data/comfy/<slug>.json` |
| One song's style, picture, cast, segments | `data/comfy/<slug>.json` → `songs` → `<spotify id>` |
| The playlist (order, length) | `data/lists/<slug>.json` (made by the site's Playlists menu → "Add playlist" issue) |
| Tempo and first downbeat | `data/analysis.json` (filled by `scripts/analyze.py`) |
| The generated workflow | `comfy/<slug>/<song><version>.json`, old versions kept; `comfy/<slug>/latest.json` names the newest (never hand-edit: regenerate) |
| The H3 node templates | `scripts/comfy/h3_film_seed.json` |
| A blank series to copy | `.claude/skills/song-film/series-template.json` |

Read the series file's `about` and the song's `about` before writing anything.

## Keep this skill current (important)

This file is the memory of how the films are made. During any session:

- When the user gives feedback that would apply to **any** film ("the camera
  should never…", "every film opens with…"), add or edit the rule below in
  the same commit as the change it caused.
- When the feedback is about **one series** (a character's look, a motif, who
  appears where), put it in that series' `data/comfy/<slug>.json` instead
  (its `about`, `keep`, `cast` or the character text), not here.
- When the code changes how things work (a new key, a new node, a new
  command), update "Where things live" and "Building" here.
- Use the user's own words for character designs; never paraphrase them.
- Changes reach future sessions only once they're merged into the default branch.
  Say so when you push.

## The process for a song

1. **Plan the story together first.** Ask for, or propose, the story beat by
   beat before writing segments; the user prefers agreeing on the story
   before the workflow is built. Put the result in the song's `about`.
2. **Choose the song's art style** (`style`): each song in a series gets its own
   style, like an anthology. Name the medium, texture, palette, the lighting
   and how the camera moves.
3. **Write the `picture`**: a CHARACTER SHEET, never a scene. The lead (and
   anyone else in this song) full body, mid-stride, on a plain empty
   background in the song's palette, nothing else in the frame, "No text."
4. **Write the `segments`** (see the rules below). The script spreads them over
   the song's bar-aligned segments of about 9.5 s; aim for one text per segment
   (`len(segments)` ≈ the segment count the script prints).
5. **Add `cast`** for people or things that appear only sometimes:
   `{"\\bregex\\b": "FULL DESCRIPTION"}`. A description is added only to the
   segments whose text matches, so nobody appears where they don't belong.
6. **Build and check** (below), commit, push, and give the user the steps.

## Film rules (apply to every film)

**Structure**
- Every film opens with a Japanese-ink-painting intro: a drop of black ink
  falls on a faded paper page and blooms, an unseen brush draws the first scene
  in ink lines, then the song's own style washes in and takes over. That is
  segment 1.
- A cohesive, detailed story that follows the song's emotion and builds to a
  climax. No filler: every segment moves the story on.
- A new setting in nearly every segment. A film may start and end in its
  opening place, but never keeps returning to a "home base".
- Full sequences in a place (a whole walk through the airport), not one-shot
  visits.

**Each segment's text**
- Starts with `SETTING: <where>`, then `CUT 1: … CUT 2: … CUT 3: …`, each with a
  shot type (wide, close-up, tracking, first-person, over-the-shoulder,
  low angle, overhead…).
- The lead is always moving through the shot, and there's always some action.
  Mix the pace: running, walking, crouching, turning, standing still while the
  world moves. Never constant running. The camera keeps moving and cuts on the
  beat.
- A car is parked and still whenever someone walks up to it, gets in or gets
  out; it moves only with everyone inside and the doors shut (user,
  2026-12-12: the SUV drove off while he ran beside it). He drives from the
  front left seat (left-hand drive, in the series' `suv`).
- Nobody messages someone who is standing next to them, and a character named
  only in a message or a photo must not match the cast regex, or they appear
  in the shot (user, 2026-12-12).
- Every attack gets a reaction from him: a block, a dodge, a counter, or a hit
  that knocks him back (user, 2026-12-12). No empty filler shots: each one
  carries the story or the song's themes.
- Smooth, motivated transitions between shots (match cuts on movement, whip
  pans, wipes past the lens), and side-profile tracking shots of him walking
  (user, 2026-12-12).
- Only faces are in shadow: ears, neck and any bare skin keep their own skin
  tone (user, 2026-12-12, series `skin` key). Keep the hat a modest size and
  his ear cuff single and small; when a render drifts, check for extra wording
  about them before adding more.
- Don't pile up diminutive words (tiny, thin, small, modest, snug) on the
  lead's gear: in Dec 2026 they made the Rōnin render petite (user,
  2026-12-13). He is short but a grown man with a fighter's frame; prefer his
  older wording when in doubt.
- Never a shot of him simply standing in the middle of the frame (that is the
  character sheet's pose leaking in).
- Objects only appear where they belong (no car inside a room); if he lies down
  in the car, say he is inside it.
- Fights are real fights with choreography: the enemies carry weapons, he
  blocks and parries, gets knocked down and gets back up; David against Goliath.
- Captions paraphrase; never quote lyrics. No text or lettering on screen.
- Use `{demons}` (or the series' own placeholder) for the enemies; the script
  fills in the song's or series' description.

**Characters**
- The lead's design is identical in every song (the series' `man` text, in the
  user's words). Everyone else in the series is a black silhouette with the face
  in shadow, told apart by shape: height, build, hair, clothes.
- Enemies that copy the lead's look must still differ in one clear way, so he
  always stays distinct.

**Motif**
- A series motif (Jaga Jaga: dark blood red) shows at least once in every song,
  in a few segments, never in every shot and never in the shared look. The script
  refuses to build a song without it (`must_show`, or `red` for Jaga Jaga).

**Fights, lenses and continuity (user, 2026-12-24, after the first One More Rush render)**
- Nobody walks or runs toward the camera as a default: people cross the frame side-on, go away into depth,
  climb or drop, or are seen from above or behind. Say the direction in the text ("toward screen left").
  The character sheet's pose leaks into shots, so THE PICTURE shows people standing in a relaxed
  three-quarter view, never walking.
- Every hit connects. Choreograph a fight one exchange per segment, side-on, and write each blow as wind-up,
  the exact point of contact ("his left jab lands square on the visor and cracks it"), then the reaction from
  that spot in the direction of the hit. Nobody falls untouched. Fighters keep their sides of the frame.
- Direct every shot: a lens in mm plus what it looks like (14/24 mm low and close for power, 35/50 mm profile
  for exchanges, 85 mm close-ups, 135/200 mm flattened and layered), an angle, a shot size and a composition
  that tells the story (who is big, who is small, what is empty). Screen direction can carry the story too
  (going in = right, getting out = left).
- Continuous films: `"start": "flow"`. Each segment gets the last 22 frames of the one before as its opening
  (trimmed off again), so motion carries through the join, and ends on a `LAND:` line, a key drawing made as a
  storyboard still and pinned to its last frame (it also pulls the look back to the sheets, so chaining doesn't
  drift). The text must end in the LAND picture's moment: put what happens after a hit in the next segment.
  Few or no CUTs inside a segment: the camera travels (through a window, down a cable, along a vapour trail).
- Start a segment with `FIGHT:` to film it at the full 20 steps without the turbo LoRA (4-step turbo smears
  fast motion first); the switch "Film the FIGHTS at full quality" turns that off.
- Shorter segments follow choreography better: `"bars": 3` (or 2) sets a song's segment length.

**Output**
- One finished mp4 per song (`NN-FILM`); the `NN-parts` folder only holds safety
  copies.
- One Run makes the whole film with no stops for approval (user, 2026-12-11): his
  reference sheet, the song's picture, a storyboard still per segment, the
  segments and the stitched film. Checking the picture or the stills first is
  optional, never required.
- Each segment after the first starts on its own storyboard still and is filmed
  independently, not from the last frame of the one before (since 2026-12-11:
  chaining made his look drift and meant a bad segment could not be redone
  alone). The cut between segments lands on the bar. `"start": "chain"` on a
  song or the series brings back last-frame chaining.
- THE PICTURE (the song's character sheet, `<Picture 1>`) sets the look of the
  film and of him, from its text alone. The lead's own three-view sheet is off
  by default (`"sheet": true` turns it on): with it the characters lost the
  look and feel of the described art style (user, 2026-12-11).
- Every character featured in a film gets a reference sheet too (user,
  2026-12-11), made in the same Run in the song's own style and palette (a
  neutral reference style pulled them out of the film's look), one view each, and only the shots they are
  in get it (up to 9 pictures a shot). Automatic for the series characters (the
  Alchemist, the Artist, the Healer, the Valkyrie, the DJ, the dog) wherever a
  song's `cast` uses their `{placeholder}`, for the Agent and for his SUV
  (retro-futuristic, drawn in each film's style: user, 2026-12-11; `"sheet_suv":
  false` turns its sheet off); a song adds its
  own creatures or enemies with `"sheets": [cast regex, ...]`. Crowds and "each a
  different" people never get one: they must vary. A sheet's prompt puts the
  film's style first, then the framing, then the character's description (with
  the description first and the style last the sheets lost the look the user
  liked, 2026-12-12), says none of the man's gear (hat, cloak,
  katana, armband) unless described, and an animal is only the animal: an
  early version borrowed "from the hat to the boots" and gave the Artist a hat
  and turned her dog into a man (user, 2026-12-11).
- Name his hat as little as possible outside `hat`: extra "the man in the wide
  conical hat" phrases in every shot's look made the hat render too big (user,
  2026-12-12). To say whose gear it is, say "the man" or "him".
- Side and back views don't render reliably from a 5-frame H3 pass (user,
  2026-12-11): don't rely on them; a sheet is one front three-quarter view.
- Mix clean cuts and unbroken takes (user, 2026-12-11). A segment is a clean cut
  by default. Start a segment's text with `ONE TAKE:` to make it carry straight
  on from the segment before, with no cut at the join and none inside it (write
  its moves as "then, without a cut, the camera moves on: ..." rather than
  CUT 1/2/3). Use it where the action continues in the same place (a duel, a
  dance, a walk that goes on); cut where the place or the moment changes. Aim
  for a few per film, not long runs of them: each one chains, and chains drift.
- A film can be restarted from any segment (`--resume K`), after a crash or to
  redo the end of a film.
- Every film closes with the end card: the picture dims, then A FILM BY /
  RONINSEC (Ronin white, Sec red, 浪人 in red between) / MUSIC / the song / its
  artists.

## A new series or album

1. The playlist must exist: the user adds it from the site's Playlists menu
   (that opens an "Add playlist: <slug>" issue; the Action imports it and
   measures tempo). Check that `data/lists/<slug>.json` and the songs' entries in
   `data/analysis.json` exist.
2. Copy `series-template.json` (next to this file) to `data/comfy/<slug>.json`
   and fill it in with the user: the lead (`man`, in their words; `hero_label` if
   the lead is not "THE MAN"), the motif (`must_show` regex plus a sentence on how
   it appears), recurring characters (as series-level text you paste into songs'
   `cast`), enemies (`demons`), `film_by` and `film_by_mark`, and a series `keep`
   if the Jaga Jaga default (which speaks of his cloak) doesn't fit.
3. Then go song by song with the process above.

## Building

```bash
python3 scripts/comfy_film.py <slug> <n>     # song n → comfy/<slug>/<song><version>.json (meridian05.json); latest.json names the newest
python3 scripts/comfy_film.py <slug> all     # every song that has an entry
```

It prints the segment count; match `segments` to it. It stops with a message if
the motif is missing or a segment would be too long for H3.

Series-level keys the script reads: `man`, `hero_label`, `keep`, `hat`,
`boots`, `ear_cuff`, `armband`, `stature`, `skin` (each added to every shot's look
after `man`, kept apart from the user's own words), `suv` (added only to
segments that say "SUV"), `dance_hat` (added only to segments where someone
dances or embraces: his hat hangs on his back or is off, never on his head), `agent` (who he was before the Rōnin: swapped in for
any segment that says "early flashback" or "the Agent", without the hat, cloak,
katana, armband or ear cuff; a plain "flashback" keeps the Rōnin),
`demons`, `must_show` / `red`, `film_by`, `film_by_mark`, `start` ("still", the
default, "chain" or "flow"), `sheet` (false = no reference sheet), `no_sheet` (a regex of
segments that leave the sheet out; the default catches early flashbacks, the Agent
and bare-body shots), `sheet_cast` (the series characters that get a sheet).
Song-level `sheets`: the song's own cast regexes that get a sheet. Shared characters live
in `data/comfy/characters.json`; for Rosa Deserti, mirror every change in
`R0N1N9/rosadeserti` (see `CLAUDE.md`). Song-level: `style`, `picture`, `segments`, `cast`, `demons`,
`keep`, `man`, `land` ("end" = segment 1 lands on a pinned scene picture),
`chain`, `start`, `bars` (bars per segment), `cut` (a letter added to the film's number, so a re-filmed song's parts
and film don't mix with the earlier render's: `08b-FILM`), `credit_title`, `credit_by`, `file` (the song's file name for its
workflows and mp3, so a Spotify rename doesn't change them: Morena has `"file": "morena"`).
An outfit for one film only (user, 2026-12-18: One More Rush's mission kit) never touches the series characters: the song's
`kit` adds a "HIS KIT IN THIS FILM" line to every shot's look, and `sheet_extra` (`{"alchemist": "..."}`) adds a
series character's outfit for this song to their reference sheet; say the same in the song's `cast` and `picture`.

What a film workflow holds: HIS REFERENCE SHEET (far left: three 5-frame H3
passes, front from his text, side and back copying the front, then one per
featured character, fixed seeds; a switch takes the user's own three pictures
of him instead), START HERE, the machinery,
the STORYBOARD (above the segments: one 5-frame H3 still per segment 2..N, made
from the segment's SETTING and CUT 1 with the picture and the sheets as
references, saved to `<nn>-board`; none for a ONE TAKE segment, which starts
on the last frame of the one before), and the segments (each pins its still as
frame 0 with MiniMax H3 Add Guide, and gets the picture, the sheet and its
stretch of the song). Segment 1 (the ink intro) has no still.

After a crash: pressing Run again in a ComfyUI that survived reuses the finished
segments (the seed is fixed). If ComfyUI itself died, or the user wants to redo a
film from a given segment,
`python3 scripts/comfy_film.py <slug> <n> --resume K --parts <the NN-parts folder>`
writes `comfy/<slug>/resume/<song>-from-KK.json` (not kept in git), which loads
segments 1..K-1 and films K onwards.
Every segment finished but no film was saved: `python3 scripts/comfy_film.py <slug> <n> --stitch`
writes `comfy/<slug>/resume/<song>-stitch.json`, which only joins the parts and the song into `<nn>-FILM`.

## Steps to give the user (ComfyUI)

1. Put the whole song as `soundcolor_<slug>_<nn>.mp3` in ComfyUI's `input`
   folder (and, once, the end-card mark `soundcolor_roninsec_kanji.png` from
   `comfy/`).
2. Drag the song's newest workflow (`comfy/<slug>/latest.json` names it) into ComfyUI.
3. Press **Run** (several hours on the laptop): everything is made in that one
   Run. Optional: first right-click **THE PICTURE** or select the STORYBOARD
   group → **Queue selected output nodes** to check them. Out of memory → lower
   **megapixels** in **Film size** to 0.3.
4. Speed (on their PC, once): launch ComfyUI with `--use-sage-attention` after
   installing a SageAttention wheel that matches their PyTorch and CUDA; keep
   PyTorch and ComfyUI current (CUDA 13 builds were about 2x faster in a 4090
   test; not measured on 12 GB).
5. The film is `output/sound-color/<slug>/<nn>-FILM_00001_.mp4`; upload it to
   `incoming/<slug>/` on GitHub to put it on the site.
