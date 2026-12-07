// Reads public Spotify playlists and rewrites their track lists when they have
// changed. No account or API key needed: it reads the same public embed page
// Spotify serves to any website.
//
//   node scripts/sync-playlist.mjs                      sync the main playlist and every side playlist
//   node scripts/sync-playlist.mjs <id|url>             switch the main playlist to a different one
//   node scripts/sync-playlist.mjs <id|url> --as <slug> add (or re-point) a side playlist
//
// The main playlist lives in data/playlist.json. Side playlists live in
// data/lists/<slug>.json and open at ?list=<slug>; data/lists.json is the
// index the page reads to link them. A "story" written by hand in any of
// these files is kept across syncs. With --as, the STORY environment variable
// (the rough story sent from the page's Playlists menu) is saved as story.draft.
//
// Limit: the embed page lists at most the first 100 tracks of a playlist.

import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';

const data = new URL('../data/', import.meta.url);
const lists = new URL('lists/', data);
const read = (url) => readFile(url, 'utf8').then(JSON.parse).catch(() => null);
const headers = { 'user-agent': 'Mozilla/5.0 (playlist-sync)' };
const idOf = (s) => s?.match(/playlist[/:]([A-Za-z0-9]+)/)?.[1] || s;

const args = process.argv.slice(2);
const at = args.indexOf('--as');
const slug = at >= 0 ? args[at + 1] : null;
const target = args.find((a, i) => i !== at && i !== at + 1);
if (at >= 0 && !/^[a-z0-9][a-z0-9-]*$/.test(slug || '')) throw new Error('--as needs a short name in lowercase letters, digits and dashes.');
if (slug && !target) throw new Error('Pass the playlist link or id before --as.');

await mkdir(lists, { recursive: true });
const slugs = (await readdir(lists)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();
if (slug && !slugs.includes(slug)) slugs.push(slug);

// what to sync this run: [file, playlist id override]
const jobs = slug
  ? [[new URL(`${slug}.json`, lists), idOf(target)]]
  : target
    ? [[new URL('playlist.json', data), idOf(target)]]
    : [[new URL('playlist.json', data)], ...slugs.map((s) => [new URL(`${s}.json`, lists)])];

// Per-track details (cover art, Spotify's colours for it, preview clip) come
// from each track's own embed page. Only tracks no playlist has seen are fetched.
const known = new Map();
for (const f of [new URL('playlist.json', data), ...slugs.map((s) => new URL(`${s}.json`, lists))]) {
  for (const t of (await read(f))?.tracks || []) if (t.cover) known.set(t.id, t);
}
const hex = (c) => (c ? '#' + [c.red, c.green, c.blue].map((v) => v.toString(16).padStart(2, '0')).join('') : null);
const entityOf = (html) => {
  const json = html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)?.[1];
  return json && JSON.parse(json).props?.pageProps?.state?.data?.entity;
};

async function details(id) {
  try {
    const r = await fetch(`https://open.spotify.com/embed/track/${id}`, { headers });
    const e = entityOf(await r.text());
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

async function sync(file, wanted) {
  const old = (await read(file)) || {};
  const before = JSON.stringify(old, null, 1) + '\n';
  const draft = wanted && slug && process.env.STORY?.trim();
  if (draft) old.story = { ...old.story, draft };
  const id = wanted || old.id;
  const label = decodeURIComponent(file.pathname.split('/data/').pop());
  if (!id) throw new Error(`${label}: no playlist id. Pass a Spotify playlist link or id.`);
  const res = await fetch(`https://open.spotify.com/embed/playlist/${id}`, { headers });
  if (!res.ok) throw new Error(`${label}: Spotify answered ${res.status}`);
  const entity = entityOf(await res.text());
  const list = entity?.trackList;
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error(`${label}: could not read any tracks from the playlist page; leaving the data untouched.`);
  }
  const tracks = [];
  for (const t of list.filter((t) => t.uri?.startsWith('spotify:track:'))) {
    const tid = t.uri.split(':')[2];
    const extra = known.get(tid) || (await details(tid));
    if (extra.cover) known.set(tid, extra);
    tracks.push({ ...extra, id: tid, title: t.title, artist: t.subtitle, ms: t.duration });
  }
  const next = {
    id,
    name: entity.name || old.name || 'Playlist',
    url: `https://open.spotify.com/playlist/${id}`,
    ...(old.story ? { story: old.story } : {}),
    tracks,
  };
  const out = JSON.stringify(next, null, 1) + '\n';
  if (out === before) {
    console.log(`${label}: no change, ${tracks.length} tracks.`);
  } else {
    await writeFile(file, out);
    console.log(`${label}: updated, ${tracks.length} tracks (was ${old.tracks?.length ?? 0}).`);
  }
}

// one playlist failing (made private, deleted) does not stop the others
let failed = 0;
for (const [file, wanted] of jobs) {
  await sync(file, wanted).catch((e) => { failed++; console.error(e.message); });
}

// the index the page reads to link the side playlists
const index = [];
for (const s of slugs) {
  const p = await read(new URL(`${s}.json`, lists));
  if (p) index.push({ slug: s, name: p.name, tracks: p.tracks.length });
}
const indexFile = new URL('lists.json', data);
const indexOut = JSON.stringify(index, null, 1) + '\n';
if (indexOut !== (await readFile(indexFile, 'utf8').catch(() => ''))) await writeFile(indexFile, indexOut);
if (failed) process.exit(1);
