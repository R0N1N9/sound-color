# Rōnin

A scroll-driven walk through a Spotify playlist. Every track is a chapter with
its own generative world, and the official Spotify player plays the song.

## Run it

Any static file server works:

```bash
npx serve .
```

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

- `js/worlds.js` places each track in a mood (scene, palette, pulse). Tracks
  not listed there get a mood automatically.
- `data/notes.json` holds an optional line of your own per track, keyed by
  track title or Spotify id: `{ "Sound & Color": "Why this one matters." }`
- `js/scenes.js` is where the scenes are drawn.
