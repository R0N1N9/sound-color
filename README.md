# Rōnin

A scroll-driven walk through a Spotify playlist. Every track is a chapter with
its own generative world, and the official Spotify player plays the song.

## Run it

Any static file server works:

```bash
npx serve .
```

## Ways in

- **Begin** fills the screen, starts the first song and lets the music carry
  the viewer from track to track. Controls fade until the mouse moves.
  Scrolling takes over at any time.
- **On a phone**, tilting the device looks around.
- **Begin in VR** appears in headset browsers (WebXR). 3D films surround the
  viewer; 2D films play on a tall curved screen. Trigger = next track, grip =
  previous.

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

## Shaping the worlds

- Tracks with a scene of their own are "films": a long chapter in four acts,
  with captions that replace the title card, pointer response, and bloom on
  the 3D ones. While a song plays, it scrolls the viewer through its own
  chapter and walks on to the next track when it ends.
- `js/tracks/<spotify id>.js` is a track's own scene, 2D canvas or 3D
  (three.js). The contract is described in `js/tracks/index.js`, which also
  lists the tracks that have one.
- `data/treatments.json` is the plan for every track: 2D or 3D, the value and
  timeline it is tied to, and the scene idea.
- `data/analysis.json` holds what was measured from each track's 30-second
  preview (tempo, energy) and its cover (six colours). `scripts/analyze.py`
  fills it in.
- Tracks without a scene of their own get an automatic world from
  `js/worlds.js` and `js/scenes.js`.
- `data/notes.json` holds an optional line of your own per track, keyed by
  track title or Spotify id: `{ "Sound & Color": "Why this one matters." }`
