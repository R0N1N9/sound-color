// Tracks that have a scene of their own in this folder (file name = Spotify id).
// Every other track falls back to an automatic world from js/worlds.js.
//
// A scene module's default export is one of:
//
//   { kind: '2d', look, draw(ctx, w, h, f) }
//   { kind: '3d', look, setup({ THREE, kit }) -> { scene, camera, update(f) } }
//
// look = { fg, accent, scrim }: text colour, highlight colour, and the colour
// pooled behind the text.
//
// f = { t, p, beat, bar, bpm, energy, cover }
//   t      seconds; follows the song's position while it plays
//   p      0..1 scroll progress through the chapter
//   beat   1 on the beat, decaying toward 0
//   bar    running beat count (t * bpm / 60)
//   cover  six colours from the album cover, most common first
//
// Scenes must be pure functions of f: no state carried between frames.

export const built = new Set([
  '56Z7hbyMrndw1naxb6I5Oi', // Reckoner
  '6gtNiLJNLBcV0P6Juenstp', // Biking (Solo)
  '3uvcUOtJTPBJb1CFBIawMt', // Odd Look
  '26HaY4D7AV0gVxmkz11bIz', // Sound & Color
  '3AJwUDP919kvQ9QcozQPxg', // Yellow
  '28cnXtME493VX9NOw9cIUh', // Hurt
]);
