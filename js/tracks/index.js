// Tracks that have a scene of their own in this folder (file name = Spotify id).
// Each film follows the emotion the artist conveys (see "emotion" in
// data/treatments.json); captions paraphrase themes and never quote lyrics.
// Every other track falls back to an automatic world from js/worlds.js.
//
// A scene module's default export is one of:
//
//   { kind: '2d', look, style, acts, draw(ctx, w, h, f) }
//   { kind: '3d', look, style, acts, setup({ THREE, kit }) -> { scene, camera, update(f) } }
//
// A film tells a story across the whole song: kit.cut(f.p, MARKS) says which
// chapter is on screen and how far through it is; kit.every(f, 8) cuts between
// angles inside a chapter on the music; acts are its subtitles ({ at, until,
// text }), the first from p 0.05 once the title card has gone.
// style = { fps, pixel, overlay, grade, type, kick }: the film's own animation
// style (frame rate, chunky pixels, film stock from styles.css, CSS filter,
// subtitle lettering, how hard the frame leans into each bar; 0 turns it off).
// A film lasts as long as its song; runtime (seconds) overrides that.
//
// look = { fg, accent, scrim }: text colour, highlight colour, and the colour
// pooled behind the text.
//
// f = { t, p, len, bar, n, beat, down, ph, pu, bpm, energy, cover }
//   t      seconds into the song; follows the song's position while it plays
//   p      0..1 through the chapter, which spans the whole song
//   len    the song's length in seconds
//   bar    running beat count (t * bpm / 60); n is the whole beat
//   beat   1 on each beat, decaying toward 0; down does the same on each bar
//   ph, pu which four-bar phrase this is, and 0..1 through it
//   cover  six colours from the album cover, most common first
//
// Scenes must be pure functions of f: no state carried between frames.

export const built = new Set([
  '5naBxlfM61rL6tE42fQiL9', // Instantané
  '7wUlXpbFSTtBQZabNd5i5o', // Beam
  '6oGTmUCzggmGfsYrSi7qhI', // BTSTU (Demo)
  '0p5eZCY0R7uNCZS1YDtIYI', // Hey
  '2s9C5THb9llwyVXtjveV4E', // Firefly
  '1VGzxJnVQND7Cg5H5wGj14', // YEAH RIGHT
  '3kxfsdsCpFgN412fpnW85Y', // Redbone
  '56Z7hbyMrndw1naxb6I5Oi', // Reckoner
  '6gtNiLJNLBcV0P6Juenstp', // Biking (Solo)
  '3uvcUOtJTPBJb1CFBIawMt', // Odd Look
  '26HaY4D7AV0gVxmkz11bIz', // Sound & Color
  '3AJwUDP919kvQ9QcozQPxg', // Yellow
  '28cnXtME493VX9NOw9cIUh', // Hurt
  '4AaxQoxiMKoei9qQ4iN2pl', // Milkshake
  '4gT8lyyMbQGPl7DXZCq5Pn', // Modern Guilt
  '26yoPdmJ5K44quYeTzxcsT', // Middle Distance Runner
  '5bICqYTxNBwSq1QM0WjvDj', // Our Special Place
  '6pdip6qgVJOI5JxqgbAlu6', // JA ARA E
  '72nAHrq1bR6iDvng3qMpVf', // Stop the Dams
  '47sP9utcdOeL1zD6mEeFiU', // I Love You - Acoustic
  '7t7SLzJtQzD8wdJqwYD3XM', // Meridian
  '2cyBc8gvS8oEshJ5ehOhon', // Move Me
  '3D0pmiK3zyF9PudyJ8mkor', // Ma Belle
  '7FR1HYWJCeiKTEGrcfGbem', // Gaia
  '6Mvcq6hzXQvDyruJZYdDJm', // Sukidakara
  '72cq3rZCIEYaq1TM8y5LBQ', // Your Dog Loves You (Feat. Crush)
  '3FskQrDXcY24ur2fCvz35O', // Ye
  '4jNQkWhuzqrbqQuqanFFJ6', // Where Is My Mind
  '0ytvsZOerGzUWfHXVT2Sgy', // Eternal Youth
  '7JMGbQSEcoEzQ3hCFGEis6', // Station - 2014
  '3JOVTQ5h8HGFnDdp4VT3MP', // Mad World
  '27oi47jn6mLnyFkQ7S9qH5', // Pound Cake / Paris Morton Music 2
  '05nB8pRwwbKA2fsKK1nOyE', // Perkys Calling
  '2DgMxFMUQRPthW4ROhjen1', // SWEET
  '2BZYVqGyL1L1adBbq2ClVv', // Dust
  '02FqLr03JjNEzjX2ysgcze', // Trust
  '28u4Zni1lBiTjUteOrSd0C', // XO
  '5rUQxOEjRKajsf7B9iADdJ', // Ohemaa (feat. taves)
  '517F3SkllxVqC3fI2GviyY', // Wat Ik Like
  '33BUpxoqNBc0QsEDli1edw', // Crème De La Crème
  '2IqjKEBiz0CdLKdkXhxw84', // Retrograde
  '5jnp8E61wcoF6qIEtDHQnJ', // All We Need
  '2EIEJ1zpvjpHuL6eWKGDZ8', // Modern Man
  '05CwKXfxViGloskFJbdPe0', // La Mar (The Ocean)
  '7qCZgvV98j6RjUULW1s1it', // Inside Out
  '0x6SwN9z7Zv61LZLB35mkq', // Skyscrapers
  '6jJsg1sgUYNcPVJVX16Ooe', // Sunshine
  '1ZczOoLuCyDO5dKUPndxf5', // Say a Little Prayer - Live
  '2PHY2L4f6bn4p3112ltUaq', // One By One
  '451GvHwY99NKV4zdKPRWmv', // Banana Pancakes
  '118kolZnbJBQvbOl0D4C71', // Daydream In Blue
  '3xqxETvPg43KWP0HOGiOmu', // Something Good
  '2kD52Y5m7LRNkZElb3LiK8', // Cosmopolitan
  '1gk3FhAV07q9Jg77UxnVjX', // Gooey
  '0djLkFyFVazsZQBcw9HeDj', // Heart it Races - As Played By Dr Dog
  '6dU5RxthbuaN31bRbEDlNw', // Everlasting Light
  '5K6aw4nyMAOvQwHYk6Bq9b', // Station
  '6oSDWNEKKYzazhMOaPRuD4', // Best Light
  '63Ly2sEzloc9s0yAXlMi6r', // Warm Water - Snakehips Remix
  '6PGoSes0D9eUDeeAafB2As', // LOVE. FEAT. ZACARI.
  '3cMuGOGSaTWbwOurTS4b3Y', // Talk Show Host
  '38YNwLmEvFPQEEx4ZXA9La', // Silver and Gold
  '2fXLhLA7cPYEmQ1NbeAtBD', // Badfish
  '2YkIDPL5lGhRhomCq4S2RO', // My Way - 2008 Remastered
  '5UVBumEwdUnzvqxrXOYLFA', // 17
  '5cwN1htZyoWqZCc33f3RfE', // The High Road
  '5CMjjywI0eZMixPeqNd75R', // Lose Yourself to Dance (feat. Pharrell Williams)
  '0ULEBRTLZhgKisTpgKzAuB', // Insane feat. Moon Holiday
  '4y5fj1zKH6zZctj3kzwEmq', // Dreamcatcher
  '7dn6thYyX37Cm4y0IJl80C', // Night Out
  '6nYJaQMAbU66vlZOWXy6Q4', // Fais rien (Petit Biscuit Remix)
  '3PgSXQcRzf2CpMXOxGESst', // Tokyo Family Restaurant
  '422DpFauJ15LX4Eo9HXSjR', // From the Gutter
  '3KM0368RZYg0MPr0wHDeqS', // Mutombo
  '1vlt1z8Ez6SueIfCE2pm9A', // Going Home
  '0E0DRHf5PfMeor0ZCwB3oT', // Otro Atardecer
  '1tUWvv0HotBCDNtQsSoLtP', // Iceland
  '0A2g7e4FUHJ5YJq83uyLRF', // Hookah & Sheridan's (Bachata Version)
  '4LLHvfvE21JQFD9ZKVCbd0', // Lost
  '0AAMnNeIc6CdnfNU85GwCH', // Self Love (Spider-Man: Across the Spider-Verse) (Metro Boomin & Coi Leray)
  '1vBpwxsLVwaR4evBIaFmqD', // Drinkin' Problem
  '2B1eofigUKahpBFh8CBKFl', // Cactus Flower
  '0wlthEk3CG3El0Nu0VdZL9', // everything's worth it
  '3AqXknt2P2FDcgasp4VVNI', // Something About Us (instrumental)
  '3zBhihYUHBmGd2bcQIobrF', // (Sittin' On) the Dock of the Bay - Mono
  '5T6COyasyPc2CCEJ9dKIIm', // I Don't Know
  '0dWOFwdXrbBUYqD9DLsoyK', // BLEACH
  '63bAGRSSX2V1hhPSP2NpBC', // North Face
  '6xetFi399audH6OFTpaQU5', // In My Life
  '5GA7lb2ezcO3K8YAuJ2eq6', // ruminate
  '4lfwM9i07jPYy2iHyBmHTP', // Te Soñé - Bonus Track
  '3W7KwglhgkvB6C6geMbdG0', // Canaima
  '06EgH8BdWW9QRrlI6ZVQhW', // El Amor Que Perdimos
  '4BWvp7busK5ngl4Icr1UqH', // Amore
  '3sBpopPCelPx9fmxaNdMZb', // muse
  '03SXU2fYsqJRpiOGbff1s9', // Only Fan
  '16XFa7HH3SxIyx3YsbiCOq', // Candela
  '7wKkk89AGirS0158vpCaCY', // Inheritance
  '6zEGOVxDlKdv7kauGS20X8', // Miami - Original Mix
  '6RhxYLOkMAtey3heJBcUVp', // Going Home
  // Jaga Jaga (data/lists/jaga-jaga.json), in story order
  '3qH7uGwlgr7tmoL4ksRhPi', // Jaga Jaga
  '09FcXaLu1BdrRNgxyBi6p5', // Meridian
  '7lJtRbSmuXwzoeFbtrYHzr', // Can't Relate
  '7JKGyMt8qkTaUHXFpxgjY2', // Après Minuit
  '0aQItPuTq6G2dkTEY0KuSQ', // BDMN
]);
