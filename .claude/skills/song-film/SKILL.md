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

**Output**
- One finished mp4 per song (`NN-FILM`); the `NN-parts` folder only holds safety
  copies.
- Shots are chained (each starts on the last frame of the one before); keep it on.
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
`boots`, `ear_cuff`, `armband`, `stature` (each added to every shot's look
after `man`, kept apart from the user's own words), `suv` (added only to
segments that say "SUV"), `dance_hat` (added only to segments where someone
dances or embraces: his hat hangs on his back or is off, never on his head), `agent` (who he was before the Rōnin: swapped in for
any segment that says "early flashback" or "the Agent", without the hat, cloak,
katana, armband or ear cuff; a plain "flashback" keeps the Rōnin),
`demons`, `must_show` / `red`, `film_by`, `film_by_mark`. Shared characters live
in `data/comfy/characters.json`; for Rosa Deserti, mirror every change in
`R0N1N9/rosadeserti` (see `CLAUDE.md`). Song-level: `style`, `picture`, `segments`, `cast`, `demons`,
`keep`, `man`, `land` ("end" = segment 1 lands on a pinned scene picture),
`chain`, `credit_title`, `credit_by`, `file` (the song's file name for its
workflows and mp3, so a Spotify rename doesn't change them: Morena has `"file": "morena"`).

After a crash: pressing Run again in a ComfyUI that survived reuses the finished
segments (the seed is fixed). If ComfyUI itself died,
`python3 scripts/comfy_film.py <slug> <n> --resume K --parts <the NN-parts folder>`
writes `comfy/<slug>/resume/<song>-from-KK.json` (not kept in git), which loads
segments 1..K-1 and films K onwards.

## Steps to give the user (ComfyUI)

1. Put the whole song as `soundcolor_<slug>_<nn>.mp3` in ComfyUI's `input`
   folder (and, once, the end-card mark `soundcolor_roninsec_kanji.png` from
   `comfy/`).
2. Drag the song's newest workflow (`comfy/<slug>/latest.json` names it) into ComfyUI.
3. Check the style first: right-click **THE PICTURE** → **Queue selected output
   nodes**. Adjust LOOK/PICTURE or the picture seed until it's right.
4. Press **Run** (several hours on the laptop). Out of memory → lower
   **megapixels** in **Film size** to 0.3.
5. The film is `output/sound-color/<slug>/<nn>-FILM_00001_.mp4`; upload it to
   `incoming/<slug>/` on GitHub to put it on the site.
