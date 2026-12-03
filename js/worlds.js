// Which world each track lives in.
//
// A mood is a scene (see js/scenes.js) plus a palette and a pulse.
// Tracks listed under "chosen" were placed by hand. Any track that is not
// listed, such as one added to the playlist later, is given a mood
// automatically from its Spotify id, so it always lands in the same world.
// To place a new track by hand, add a line for its id.
//
// bpm is the pulse of the mood, not a measurement of the song.

export const moods = {
  night:  { scene: 'moon',   bpm: 70,  pal: { bg: '#10172e', mid: '#2b3a6b', ink: '#070a14', accent: '#f1d9a0', fg: '#e9e4d4' } },
  dusk:   { scene: 'moon',   bpm: 84,  pal: { bg: '#2a1a3f', mid: '#b0506e', ink: '#120a1e', accent: '#ffd7a8', fg: '#fbeede' } },
  neon:   { scene: 'rain',   bpm: 100, pal: { bg: '#0d0a1f', mid: '#3a1d6e', ink: '#05040c', accent: '#ff4fa3', fg: '#f3e9ff' } },
  noir:   { scene: 'rain',   bpm: 78,  pal: { bg: '#06161a', mid: '#0f4c4a', ink: '#020809', accent: '#7df0c8', fg: '#e2fff6' } },
  gold:   { scene: 'grass',  bpm: 88,  pal: { bg: '#f0c36a', mid: '#e0763a', ink: '#23301f', accent: '#fff3c9', fg: '#fff6dc' } },
  meadow: { scene: 'grass',  bpm: 96,  pal: { bg: '#cfe6c4', mid: '#6fae86', ink: '#173326', accent: '#fffbe0', fg: '#f6ffe9' } },
  sea:    { scene: 'waves',  bpm: 62,  pal: { bg: '#d9e3df', mid: '#3f7f8f', ink: '#12323f', accent: '#e8553a', fg: '#0e2630', light: true } },
  surf:   { scene: 'waves',  bpm: 104, pal: { bg: '#f6dfb8', mid: '#e58a5b', ink: '#4a1f2a', accent: '#d7263d', fg: '#3a1620', light: true } },
  fire:   { scene: 'embers', bpm: 92,  pal: { bg: '#140a08', mid: '#5c1d0f', ink: '#050202', accent: '#ffa23a', fg: '#ffe9cf' } },
  ink:    { scene: 'ink',    bpm: 76,  pal: { bg: '#e9e4d4', mid: '#b9b09a', ink: '#15130f', accent: '#c2331f', fg: '#15130f', light: true } },
  drive:  { scene: 'drive',  bpm: 118, pal: { bg: '#1a0b2e', mid: '#7a1f6b', ink: '#0a0414', accent: '#ff8a3d', fg: '#ffe6f2' } },
  frost:  { scene: 'snow',   bpm: 66,  pal: { bg: '#1d2b3a', mid: '#6f8fa6', ink: '#0d1620', accent: '#eef4f7', fg: '#eef4f7' } },
};

const chosen = {
  '5naBxlfM61rL6tE42fQiL9': 'dusk',    // Instantané (Paradis)
  '7wUlXpbFSTtBQZabNd5i5o': 'meadow',  // Beam (Petit Biscuit)
  '6oGTmUCzggmGfsYrSi7qhI': 'neon',    // BTSTU (Demo) (Jai Paul)
  '56Z7hbyMrndw1naxb6I5Oi': 'sea',     // Reckoner (Radiohead)
  '0p5eZCY0R7uNCZS1YDtIYI': 'ink',     // Hey (Pixies)
  '6gtNiLJNLBcV0P6Juenstp': 'gold',    // Biking (Solo) (Frank Ocean)
  '2s9C5THb9llwyVXtjveV4E': 'night',   // Firefly (Mura Masa, Nao)
  '1VGzxJnVQND7Cg5H5wGj14': 'noir',    // YEAH RIGHT (Joji)
  '3uvcUOtJTPBJb1CFBIawMt': 'drive',   // Odd Look (Kavinsky)
  '3kxfsdsCpFgN412fpnW85Y': 'fire',    // Redbone (Childish Gambino)
  '6pdip6qgVJOI5JxqgbAlu6': 'surf',    // JA ARA E (Burna Boy)
  '72nAHrq1bR6iDvng3qMpVf': 'sea',     // Stop the Dams (Gorillaz)
  '47sP9utcdOeL1zD6mEeFiU': 'ink',     // I Love You - Acoustic (Woodkid)
  '7t7SLzJtQzD8wdJqwYD3XM': 'frost',   // Meridian (ODESZA)
  '2cyBc8gvS8oEshJ5ehOhon': 'neon',    // Move Me (98.morelo, Mura Masa, Sweet sweet)
  '3D0pmiK3zyF9PudyJ8mkor': 'gold',    // Ma Belle (AP Dhillon, Amari)
  '7FR1HYWJCeiKTEGrcfGbem': 'noir',    // Gaia (Nariaki, 5lack)
  '6Mvcq6hzXQvDyruJZYdDJm': 'dusk',    // Sukidakara (UMI)
  '4AaxQoxiMKoei9qQ4iN2pl': 'surf',    // Milkshake (Lalo Ebratt)
  '4gT8lyyMbQGPl7DXZCq5Pn': 'ink',     // Modern Guilt (Beck)
  '26yoPdmJ5K44quYeTzxcsT': 'meadow',  // Middle Distance Runner (Sea Wolf)
  '5bICqYTxNBwSq1QM0WjvDj': 'fire',    // Our Special Place (The Heavy)
  '2IqjKEBiz0CdLKdkXhxw84': 'frost',   // Retrograde (James Blake)
  '5jnp8E61wcoF6qIEtDHQnJ': 'dusk',    // All We Need (ODESZA, Shy Girls)
  '2EIEJ1zpvjpHuL6eWKGDZ8': 'drive',   // Modern Man (Arcade Fire)
  '05CwKXfxViGloskFJbdPe0': 'sea',     // La Mar (The Ocean) (The Beautiful Girls)
  '7qCZgvV98j6RjUULW1s1it': 'night',   // Inside Out (Spoon)
  '0x6SwN9z7Zv61LZLB35mkq': 'neon',    // Skyscrapers (OK Go)
  '6jJsg1sgUYNcPVJVX16Ooe': 'gold',    // Sunshine (Atmosphere, Slug, Ant)
  '1ZczOoLuCyDO5dKUPndxf5': 'fire',    // Say a Little Prayer - Live (Lianne La Havas)
  '26HaY4D7AV0gVxmkz11bIz': 'dusk',    // Sound & Color (Alabama Shakes)
  '2PHY2L4f6bn4p3112ltUaq': 'surf',    // One By One (The Black Seeds)
  '451GvHwY99NKV4zdKPRWmv': 'noir',    // Banana Pancakes (Jack Johnson)
  '118kolZnbJBQvbOl0D4C71': 'sea',     // Daydream In Blue (I Monster)
  '3xqxETvPg43KWP0HOGiOmu': 'ink',     // Something Good (alt-J)
  '2kD52Y5m7LRNkZElb3LiK8': 'drive',   // Cosmopolitan (Møme, Larry Lynch, Saphira)
  '1gk3FhAV07q9Jg77UxnVjX': 'meadow',  // Gooey (Glass Animals)
  '0djLkFyFVazsZQBcw9HeDj': 'surf',    // Heart it Races - As Played By Dr Dog (Architecture In Helsinki)
  '6dU5RxthbuaN31bRbEDlNw': 'fire',    // Everlasting Light (The Black Keys)
  '5K6aw4nyMAOvQwHYk6Bq9b': 'frost',   // Station (Låpsley)
  '6oSDWNEKKYzazhMOaPRuD4': 'night',   // Best Light (Elliot Moss)
  '63Ly2sEzloc9s0yAXlMi6r': 'sea',     // Warm Water - Snakehips Remix (BANKS, Snakehips)
  '6PGoSes0D9eUDeeAafB2As': 'dusk',    // LOVE. FEAT. ZACARI. (Kendrick Lamar, Zacari)
  '3JOVTQ5h8HGFnDdp4VT3MP': 'ink',     // Mad World (Gary Jules, Michael Andrews)
  '27oi47jn6mLnyFkQ7S9qH5': 'noir',    // Pound Cake / Paris Morton Music 2 (Drake, JAŸ-Z)
  '05nB8pRwwbKA2fsKK1nOyE': 'neon',    // Perkys Calling (Future)
  '2DgMxFMUQRPthW4ROhjen1': 'gold',    // SWEET (BROCKHAMPTON)
  '2BZYVqGyL1L1adBbq2ClVv': 'drive',   // Dust (M|O|O|N)
  '3cMuGOGSaTWbwOurTS4b3Y': 'noir',    // Talk Show Host (Radiohead)
  '38YNwLmEvFPQEEx4ZXA9La': 'meadow',  // Silver and Gold (City and Colour)
  '2fXLhLA7cPYEmQ1NbeAtBD': 'surf',    // Badfish (Sublime)
  '2YkIDPL5lGhRhomCq4S2RO': 'fire',    // My Way - 2008 Remastered (Frank Sinatra)
  '3AJwUDP919kvQ9QcozQPxg': 'night',   // Yellow (Coldplay)
  '5UVBumEwdUnzvqxrXOYLFA': 'frost',   // 17 (Youth Lagoon)
  '5cwN1htZyoWqZCc33f3RfE': 'gold',    // The High Road (Broken Bells, Danger Mouse, James Mercer)
  '28cnXtME493VX9NOw9cIUh': 'ink',     // Hurt (Johnny Cash)
  '5CMjjywI0eZMixPeqNd75R': 'drive',   // Lose Yourself to Dance (feat. Pharrell Williams) (Daft Punk, Pharrell Williams)
  '0ULEBRTLZhgKisTpgKzAuB': 'neon',    // Insane feat. Moon Holiday (Flume)
  '4y5fj1zKH6zZctj3kzwEmq': 'dusk',    // Dreamcatcher (Vanilla)
  '7dn6thYyX37Cm4y0IJl80C': 'noir',    // Night Out (Nariaki)
  '6nYJaQMAbU66vlZOWXy6Q4': 'meadow',  // Fais rien (Petit Biscuit Remix) (Moi Je, Petit Biscuit)
  '3PgSXQcRzf2CpMXOxGESst': 'neon',    // Tokyo Family Restaurant (んoon)
  '422DpFauJ15LX4Eo9HXSjR': 'noir',    // From the Gutter (Sevn Alias)
  '3KM0368RZYg0MPr0wHDeqS': 'gold',    // Mutombo (Dwn2earth)
  '1vlt1z8Ez6SueIfCE2pm9A': 'frost',   // Going Home (Ásgeir)
  '0E0DRHf5PfMeor0ZCwB3oT': 'surf',    // Otro Atardecer (Bad Bunny, The Marías)
  '1tUWvv0HotBCDNtQsSoLtP': 'frost',   // Iceland (Petit Biscuit)
  '0A2g7e4FUHJ5YJq83uyLRF': 'fire',    // Hookah & Sheridan's (Bachata Version) (DJ Khalid, Mr. Don)
  '4LLHvfvE21JQFD9ZKVCbd0': 'night',   // Lost (T-Dre, Delux, Cali Life Style)
  '0AAMnNeIc6CdnfNU85GwCH': 'neon',    // Self Love (Spider-Man: Across the Spider-Verse) (Metro Boomin & Coi Leray) (Metro Boomin, Coi Leray)
  '1vBpwxsLVwaR4evBIaFmqD': 'gold',    // Drinkin' Problem (Midland)
  '2B1eofigUKahpBFh8CBKFl': 'meadow',  // Cactus Flower (The Panhandlers, Flatland Cavalry)
  '0wlthEk3CG3El0Nu0VdZL9': 'dusk',    // everything's worth it (iogi)
  '3AqXknt2P2FDcgasp4VVNI': 'drive',   // Something About Us (instrumental) (Kaminsky)
  '3zBhihYUHBmGd2bcQIobrF': 'sea',     // (Sittin' On) the Dock of the Bay - Mono (Otis Redding)
  '72cq3rZCIEYaq1TM8y5LBQ': 'dusk',    // Your Dog Loves You (Feat. Crush) (Colde, Crush)
  '3FskQrDXcY24ur2fCvz35O': 'surf',    // Ye (Burna Boy)
  '4jNQkWhuzqrbqQuqanFFJ6': 'ink',     // Where Is My Mind (Maxence Cyrin)
  '0ytvsZOerGzUWfHXVT2Sgy': 'night',   // Eternal Youth (RŮDE)
  '7JMGbQSEcoEzQ3hCFGEis6': 'frost',   // Station - 2014 (Låpsley)
  '5T6COyasyPc2CCEJ9dKIIm': 'fire',    // I Don't Know (Kat Edmonson)
  '0dWOFwdXrbBUYqD9DLsoyK': 'dusk',    // BLEACH (BROCKHAMPTON)
  '63bAGRSSX2V1hhPSP2NpBC': 'noir',    // North Face (ODIE)
  '6xetFi399audH6OFTpaQU5': 'meadow',  // In My Life (Jake Shimabukuro)
  '5GA7lb2ezcO3K8YAuJ2eq6': 'sea',     // ruminate (slenderbodies)
  '03SXU2fYsqJRpiOGbff1s9': 'neon',    // Only Fan (Jonna Fraser)
  '16XFa7HH3SxIyx3YsbiCOq': 'surf',    // Candela (The Change)
  '7wKkk89AGirS0158vpCaCY': 'frost',   // Inheritance (Lord Of The Isles, Ellen Renton)
  '6zEGOVxDlKdv7kauGS20X8': 'drive',   // Miami - Original Mix (Jasper Byrne)
  '6RhxYLOkMAtey3heJBcUVp': 'night',   // Going Home (Ásgeir)
  '02FqLr03JjNEzjX2ysgcze': 'ink',     // Trust (Ane Brun)
  '28u4Zni1lBiTjUteOrSd0C': 'gold',    // XO (JayO)
  '5rUQxOEjRKajsf7B9iADdJ': 'surf',    // Ohemaa (feat. taves) (melvitto, taves)
  '517F3SkllxVqC3fI2GviyY': 'neon',    // Wat Ik Like (Idaly)
  '33BUpxoqNBc0QsEDli1edw': 'fire',    // Crème De La Crème (Mayinbito)
  '4lfwM9i07jPYy2iHyBmHTP': 'sea',     // Te Soñé - Bonus Track (Vicente Garcia)
  '3W7KwglhgkvB6C6geMbdG0': 'meadow',  // Canaima (Jambene)
  '06EgH8BdWW9QRrlI6ZVQhW': 'dusk',    // El Amor Que Perdimos (Prince Royce)
  '4BWvp7busK5ngl4Icr1UqH': 'gold',    // Amore (Huey Daze)
  '3sBpopPCelPx9fmxaNdMZb': 'night',   // muse (cliffe)
};

export function worldFor(id) {
  const names = Object.keys(moods);
  let n = 0;
  for (const ch of id) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return moods[chosen[id]] || moods[names[n % names.length]];
}
