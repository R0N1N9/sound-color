// Reads the public Spotify playlist and rewrites data/playlist.json when the
// track list has changed. No account or API key needed: it reads the same
// public embed page Spotify serves to any website.
//
//   node scripts/sync-playlist.mjs            sync the playlist already in data/playlist.json
//   node scripts/sync-playlist.mjs <id|url>   switch to a different playlist
//
// Limit: the embed page lists at most the first 100 tracks of a playlist.

import { readFile, writeFile } from 'node:fs/promises';

const file = new URL('../data/playlist.json', import.meta.url);
const old = JSON.parse(await readFile(file, 'utf8').catch(() => '{}'));
const arg = process.argv[2] || old.id;
const id = arg?.match(/playlist[/:]([A-Za-z0-9]+)/)?.[1] || arg;
if (!id) throw new Error('No playlist id. Pass a Spotify playlist link or id.');

const res = await fetch(`https://open.spotify.com/embed/playlist/${id}`, {
  headers: { 'user-agent': 'Mozilla/5.0 (playlist-sync)' },
});
if (!res.ok) throw new Error(`Spotify answered ${res.status}`);
const html = await res.text();
const json = html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)?.[1];
const entity = json && JSON.parse(json).props?.pageProps?.state?.data?.entity;
const list = entity?.trackList;
if (!Array.isArray(list) || list.length === 0) {
  throw new Error('Could not read any tracks from the playlist page; leaving the data untouched.');
}

const next = {
  id,
  name: entity.name || old.name || 'Playlist',
  url: `https://open.spotify.com/playlist/${id}`,
  tracks: list
    .filter((t) => t.uri?.startsWith('spotify:track:'))
    .map((t) => ({ id: t.uri.split(':')[2], title: t.title, artist: t.subtitle, ms: t.duration })),
};

const out = JSON.stringify(next, null, 1) + '\n';
if (out === JSON.stringify(old, null, 1) + '\n') {
  console.log(`No change: ${next.tracks.length} tracks.`);
} else {
  await writeFile(file, out);
  console.log(`Updated: ${next.tracks.length} tracks (was ${old.tracks?.length ?? 0}).`);
}
