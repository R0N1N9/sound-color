# Sound+Color

A scroll-driven walk through a Spotify playlist. Every track is a chapter with
its own generative world, and the official Spotify player plays the song.

## Run it

Any static file server works:

```bash
npx serve .
```

## Ways in

- **Begin** fills the screen, starts the first song and runs the reel: each
  track plays by itself as a short film, then the next one starts. Controls
  fade until the mouse moves. Space (or the Pause button) holds the frame;
  scrolling winds the reel by hand at any time, and the song follows: let go
  and it jumps to the matching moment, and scrolling into another film starts
  that film's song from where you landed. A slow hand-held drift and a frame
  rate of at least 8 keep every film moving, and a slow device draws at a
  lower resolution rather than stutter.
- **Or walk it in silence** runs the same reel without sound.
- **On a phone**, tilting the device looks around.
- **Begin in VR** appears in headset browsers (WebXR) and opens the
  multiverse: every film playing at once on a sphere of large panels that
  surrounds the viewer above, below and all around; the playlist starts
  straight ahead and spirals outward (brass frames mark the hand-made ones). Point at a film and pull
  the trigger to step inside; trigger again to come back out. Grip picks a
  film up off the wall (pull it to your face to enter), or skips ahead once
  inside. A thumbstick turns the wall. Inside, 3D films surround the viewer
  and 2D films play on a tall curved screen.

## Who is in the films

The Rōnin (straw hat, cloak, sword) is in every film. Sometimes on foot,
sometimes driving the SUV, sometimes camped out of it with the tailgate up,
sometimes sitting beside it. Sometimes dancing, sometimes taking a
photograph. `js/kit.js` has all of these for both kinds of film: `walker`,
`suv`, `dancer`, `shooter` for 2D and `walker3d`, `suv3d`, `dance3d`,
`shoot3d` for 3D.

Jaga Jaga's films follow one man through a different art style in every song:
the Rōnin bare-headed. His hat falls when his mind breaks and goes back on
near the end; while he is unwell he has a second outline out of step with the
first; his demons are his own shape with white eyes. `soul`, `hat`, `demon`,
`soul3d` and `demon3d` in `js/kit.js` draw them. The story, act by act, is in
`data/treatments.json` and `data/lists/jaga-jaga.json`.

## Video films

Any song's film can be cut from video clips instead (ComfyUI, MiniMax or any
other model), and the site edits them to the song:

1. **Shot list:** `prompts.html?list=<slug>` (linked from the Playlists menu)
   has a reference-image prompt per song and a prompt per shot, sized to the
   song's tempo and length, grouped into story beats for multi-shot runs.
   Jaga Jaga's beats are hand-written in `data/shots/jaga-jaga.json`; other
   playlists get prompts built from `data/treatments.json`.
2. **Upload:** put the clips in `incoming/<slug>/` (GitHub's upload page works,
   up to 25 MB a file), named `06-03.mp4` for song 6, shot 3, or `06.mp4` for
   one video covering the whole song. The numbers only set the order.
   **Big files** (a whole ComfyUI film, up to 2 GB each): on GitHub, Releases >
   Draft a new release, type a new tag named after the playlist (`rosa`),
   drag the videos in and Publish. ComfyUI's own name works as it is
   (`03-FILM_00001_.mp4` is song 3, the whole song). The import fetches them,
   then deletes the release and its tag so the tag can be used again.
3. **Import:** the "Import clips" workflow (or `python3 scripts/clips.py`
   locally, with ffmpeg) strips the sound, makes each clip small for the web,
   stores it as `media/<spotify id>/<shot>.mp4` and lists it in
   `data/clips.json`.
4. **Play:** `js/clipfilm.js` lays the clips end to end over the whole song,
   moves each cut onto the nearest bar line, and plays each clip at 0.75x to
   1.25x to fill its slot, looping if there is too little footage. The film
   keeps the coded film's captions and look, and shows the coded film until
   the first clip has loaded. To take a clip away, delete it from `media/`.

### The whole song in one ComfyUI run

For a song with an entry in `data/comfy/<slug>.json` (its **look**: art style,
the man and his world; its **picture**: the reference still; and its
**segments**: what happens, in order), `python3 scripts/comfy_film.py <slug> <n>`
writes `comfy/<slug>/<song><version>.json` (`meridian01.json`; a later build that
changes anything writes `meridian02.json` and keeps the old one; `latest.json`
names the newest for the site), a workflow for local MiniMax H3 (no credits)
that the shot list links as "Download the ComfyUI workflow". In ComfyUI, with
the song's mp3 in the input folder as `soundcolor_<slug>_<song title>.mp3`
(the title in lower case with dashes, e.g. `soundcolor_rosa_apres-minuit.mp3`):

1. **The picture:** run just its THE PICTURE box (right-click, Queue selected
   output nodes). H3 makes a 5-frame still from look + picture; its seed is
   fixed, so the full run reuses it. Change the text or seed until it's right.
2. **Run:** the song is cut into bar-aligned segments of about 9.5 s (2, 4 or 8
   bars, from `data/analysis.json`). Each is filmed with the picture as
   `<Picture 1>` and its stretch of the song as `<Audio 1>`, trimmed to the
   exact frame and stitched; THE FILM saves the whole song as one file,
   `<nn>-FILM_00001_.mp4`, with the mp3 as its soundtrack, frame-exact to the
   song. Safety copies of each segment go to the `<nn>-parts` folder beside it.
   A switch on each segment's prompt waits for the previous stitch, so only
   about two segments' frames are ever in memory.
   The picture is a **character sheet** (him on a plain background): a scene
   as the reference pulls every shot back to that scene. For the same reason
   the look has no place in it; each segment names its own SETTING, and his
   SUV and a song's `cast` are added only to the segments that mention them.
   The shots are **chained**: every segment after the first starts on the
   frame the one before would have shown next (an Add Guide node at frame 0,
   fed from the previous decode), so the film flows on instead of restarting
   from the character sheet; **Chain the shots** = false, or `"chain": false`
   in the plan, gives fresh starts.
   The **end card**: over the last 5 seconds the picture dims in steps and,
   centred, it reads A FILM BY / RONINSEC (two colours, `film_by` in the
   plan) / MUSIC / the song / its artists. It is built from core nodes under
   the last segment: the card is drawn once, white on black, and used as a
   mask, so the lettering has no outline.
   The red 浪人 between the two lines is a picture, `comfy/<film_by_mark>`
   (Shippori Mincho, SIL OFL), because the text node's font has no Japanese;
   it goes in ComfyUI's input folder once and serves every song.
   A scene picture you already have can be pinned into segment 1 (an Add
   Guide node, off by default): switch on **A SCENE picture of your own** and
   its pin; `"land": "end"` in the song's plan makes the opening arrive on it.
   **Characters are shared by every playlist:** the Rōnin, his head without
   the hat, the Alchemist, the Artist, the Valkyrie, the Healer, the DJ, the SUV, the demons, the red rule and the
   end card's name live once in `data/comfy/characters.json`. A playlist's plan,
   or one song in it, can override any of them with a key of the same name, and
   any text can use one as `{alchemist}`, `{artist}`, `{healer}`, `{hat_off}` and so on.
   Change one there and rebuild (`... <slug> all`), and every film follows.
   A song's entry may carry its own `bpm` and `downbeat` (measured from the
   full mp3; they win over `data/analysis.json`, which only hears the
   30-second preview), and `credit_title` / `credit_artists` (a line, or a
   list of lines) for the end card, and `mp3` (its own mp3 file name in ComfyUI's input folder), e.g. an original artist and a cover artist.
   **If it stops partway** (out of memory on a 12 GB card, say), only the
   segment being filmed is lost. With ComfyUI still open, press Run again:
   the film's seed is fixed, so every finished segment is reused and it goes
   on from the one that failed. If ComfyUI itself closed, find the first
   segment missing from `<nn>-parts` (K) and run
   `python3 scripts/comfy_film.py <slug> <n> --resume K --parts <that folder>`.
   It writes `comfy/<slug>/resume/<nn>-from-KK.json` (not committed), which
   loads the picture and segments 1 to K-1 straight from the output folder
   and films K onwards into a new `<nn>-FILM`, the whole song as usual. Every
   segment saves the exact frame the next one starts on (`<nn>-KK-next.png`
   in `<nn>-parts`), so the join is seamless; a run from before that was
   saved restarts from the last frame of part K-1 instead (it films that
   frame again and trims it off). `--parts` picks the newest copy of each
   file and finds which of the two applies; without it, `--seam last`
   chooses the second.
3. **Upload** THE FILM (`<nn>-FILM_00001_.mp4`) as it is, in a release tagged
   `<slug>` (see Video films, step 2); it plays as the song's one clip, in sync.

The whole process (story first, the film rules, a new series or album, the
ComfyUI steps) is written down for Claude in `.claude/skills/song-film/`;
`series-template.json` there is a blank series to start a new album from.

The parts come from `scripts/comfy/h3_film_seed.json`, built in ComfyUI from
the official MiniMax H3 reference-to-video template (MIT); every node carries
its role in `properties.sc`.

## How it stays current

`data/playlist.json` is the track list. The "Sync playlist" GitHub Action
re-reads the public playlist every six hours and commits any change, so tracks
added in Spotify show up on their own. Run it by hand from the Actions tab, or
locally:

```bash
node scripts/sync-playlist.mjs
```

The sync reads Spotify's public embed page, which lists at most the first 100
tracks of a playlist.

## Side playlists

Rōnin is the main road. Smaller playlists get the same treatment at
`?list=<slug>`. The page opens on `HOME` in `js/main.js` (now Rosa, `data/lists/rosa.json`, whose films are planned in `data/comfy/rosa.json`);
`?list=ronin` opens Rōnin, and the opening screen links to the other one:

```bash
node scripts/sync-playlist.mjs <spotify link> --as <slug>
```

That writes `data/lists/<slug>.json` and lists it in `data/lists.json`. The
scheduled sync keeps side playlists current too. Films, treatments, notes and
measurements are keyed by Spotify track id, so a song shared between playlists
shares its film.

The **Playlists** button on the page opens the menu: every playlist, and a
form to add another (link, short name, and its story). A static site cannot
read Spotify or write to itself, so the form opens a filled-in GitHub issue;
submitting it runs the "Add playlist" workflow, which imports the playlist,
saves the story as `story.draft` in its file and closes the issue. Only issues
opened by the repository owner are acted on.

A playlist's own words go under `"story"` in its file, written by hand and kept
across syncs: `{ "subtitle", "lede", "kanji", "outro", "outroLede" }`.

## Shaping the worlds

- Tracks with a scene of their own are "films": a story in about ten
  chapters that runs the whole length of its song, with or without sound,
  shown in a letterbox with subtitles. Inside each chapter the film cuts
  between angles on the music every few bars (`every()` in `js/kit.js`),
  something moves on every beat, transitions land on phrase changes, and each
  builds to a climax late in the song.
- Each film has its own animation style, set by `style` in its module:
  `fps` (drawn on twos, sixes, eights), `pixel` (chunky pixels), `overlay`
  (film stock from `styles.css`: grain, super8, flash, photocopy, paper,
  glass, halftone, vhs, pixel, chalk, watercolor, riso, cel, felt), `grade` (a CSS filter) and `type` (subtitle
  lettering).
- `js/tracks/<spotify id>.js` is a track's own scene, 2D canvas or 3D
  (three.js). The contract is described in `js/tracks/index.js`, which also
  lists the tracks that have one.
- `data/treatments.json` is the plan for every track: 2D or 3D, the value and
  timeline it is tied to, and the scene idea.
- `data/analysis.json` holds what was measured from each track's 30-second
  preview (tempo, energy) and its cover (six colours). `scripts/analyze.py`
  fills it in.
- Tracks without a film of their own, including any song added to the
  playlist later, get a stand-in film assembled on the spot by
  `js/autofilm.js`: the same six-shot journey, with the style, landscape,
  colours, weather and subtitles drawn from the song's world
  (`js/worlds.js`), cover colours, tempo, energy and value. Adding
  `js/tracks/<spotify id>.js` and listing it in `js/tracks/index.js`
  replaces the stand-in. The track list marks which songs have their own.
- `data/notes.json` holds an optional line of your own per track, keyed by
  track title or Spotify id: `{ "Sound & Color": "Why this one matters." }`
