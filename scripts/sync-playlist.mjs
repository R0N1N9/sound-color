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

// Per-track details (cover art, Spotify's colours for it, preview clip) come
// from each track's own embed page. Only tracks we have not seen are fetched.
const known = new Map((old.tracks || []).map((t) => [t.id, t]));
const hex = (c) => (c ? '#' + [c.red, c.green, c.blue].map((v) => v.toString(16).padStart(2, '0')).join('') : null);

async function details(id) {
  try {
    const r = await fetch(`https://open.spotify.com/embed/track/${id}`, { headers: { 'user-agent': 'Mozilla/5.0 (playlist-sync)' } });
    const m = (await r.text()).match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)?.[1];
    const e = JSON.parse(m).props.pageProps.state.data.entity;
    const v = e.visualIdentity || {};
    return {
      cover: v.image?.find((i) => i.maxHeight === 640)?.url || v.image?.[0]?.url || null,
      color: hex(v.backgroundBase),
      year: e.releaseDate?.isoString?.slice(0, 4) || null,
      preview: e.audioPreview?.url || null,
    };
  } catch {
    return {};
  }
}

const tracks = [];
for (const t of list.filter((t) => t.uri?.startsWith('spotify:track:'))) {
  const tid = t.uri.split(':')[2];
  const prev = known.get(tid);
  const extra = prev?.cover ? prev : { ...prev, ...(await details(tid)) };
  tracks.push({ ...extra, id: tid, title: t.title, artist: t.subtitle, ms: t.duration });
}

const next = {
  id,
  name: entity.name || old.name || 'Playlist',
  url: `https://open.spotify.com/playlist/${id}`,
  tracks,
};

const out = JSON.stringify(next, null, 1) + '\n';
if (out === JSON.stringify(old, null, 1) + '\n') {
  console.log(`No change: ${next.tracks.length} tracks.`);
} else {
  await writeFile(file, out);
  console.log(`Updated: ${next.tracks.length} tracks (was ${old.tracks?.length ?? 0}).`);
}
