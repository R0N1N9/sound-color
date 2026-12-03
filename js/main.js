import { worldFor } from './worlds.js';
import { scenes } from './scenes.js';

const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

const SHELL = { bg: '#141b33', mid: '#2a3766', ink: '#080b17', accent: '#c9a24b', fg: '#e9e4d4' };

// ---------- load the playlist ----------

const getJSON = (url) => fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));

let playlist, notes;
try {
  [playlist, notes] = await Promise.all([getJSON('data/playlist.json'), getJSON('data/notes.json').catch(() => ({}))]);
} catch {
  $('.intro .lede').textContent =
    'The track list could not load. If you opened this file directly, serve the folder instead (for example: npx serve) and reload.';
  playlist = { name: 'Rōnin', tracks: [] };
  notes = {};
}

const tracks = playlist.tracks.map((t) => ({ ...t, uri: `spotify:track:${t.id}`, ...worldFor(t.id), note: notes[t.id] || notes[t.title] }));

$('#title').textContent = playlist.name;
document.title = playlist.name;
if (playlist.url) {
  const a = $('#playlist-link');
  a.href = playlist.url;
  a.hidden = false;
}

// ---------- build the chapters ----------

const outro = $('.outro');
tracks.forEach((tr, i) => {
  const s = el('section', 'stop chapter');
  s.id = `track-${i + 1}`;
  const card = el('div', 'chapter-card');
  card.append(el('p', 'count', `${i + 1} of ${tracks.length}`), el('h2', '', tr.title), el('p', 'artist', tr.artist));
  if (tr.note) card.append(el('p', 'note', tr.note));
  const b = el('button', 'go', 'Play this track');
  b.type = 'button';
  b.addEventListener('click', () => play(i));
  card.append(b);
  s.append(card);
  outro.before(s);
});

// every stop on the road: intro, each track, outro
const stops = [...document.querySelectorAll('.stop')].map((node) => {
  const i = node.classList.contains('chapter') ? Number(node.id.split('-')[1]) - 1 : -1;
  const tr = tracks[i];
  const last = node.classList.contains('outro');
  return {
    el: node,
    track: i,
    scene: scenes[tr?.scene] || (last ? scenes.embers : scenes.moon),
    pal: tr?.pal || SHELL,
    bpm: tr?.bpm || 50,
    label: tr ? `${i + 1}. ${tr.title}` : last ? 'The end' : 'The start',
  };
});
const N = stops.length;
const scrim = (pal) => (pal.light ? pal.bg : pal.ink);

stops.forEach((s) => {
  s.el.classList.toggle('light', !!s.pal.light);
  s.el.style.setProperty('--fg', s.pal.fg);
  s.el.style.setProperty('--accent', s.pal.accent);
  s.el.style.setProperty('--scrim', scrim(s.pal));
});

const goTo = (i) => stops[clamp(i, 0, N - 1)].el.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
$('#begin').addEventListener('click', () => goTo(1));
$('#again').addEventListener('click', () => goTo(0));

// ---------- the road ----------

const rail = $('#rail');
const TOP = 6, SPAN = 88, BENDS = 10;
let d = `M 50 ${TOP}`;
for (let i = 1; i <= BENDS; i++) {
  const y0 = TOP + (SPAN * (i - 1)) / BENDS, y1 = TOP + (SPAN * i) / BENDS, sway = i % 2 ? 34 : -34;
  d += ` C ${50 + sway} ${y0 + (y1 - y0) * 0.33}, ${50 + sway} ${y0 + (y1 - y0) * 0.66}, 50 ${y1}`;
}
rail.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">
  <path class="road" d="${d}"/></svg>
  <svg class="walked" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}"/></svg>
  <span class="here"></span><span class="tip" hidden></span>`;
const road = rail.querySelector('.road');
const walked = rail.querySelector('.walked');
const here = rail.querySelector('.here');
const tip = rail.querySelector('.tip');
const roadLen = road.getTotalLength();

const stopAt = (e) => {
  const r = rail.getBoundingClientRect();
  const pct = ((e.clientY - r.top) / r.height) * 100;
  return Math.round(clamp((pct - TOP) / SPAN) * (N - 1));
};
rail.addEventListener('click', (e) => goTo(stopAt(e)));
rail.addEventListener('pointermove', (e) => {
  tip.hidden = false;
  tip.textContent = stops[stopAt(e)].label;
  tip.style.top = `${e.clientY - rail.getBoundingClientRect().top}px`;
});
rail.addEventListener('pointerleave', () => { tip.hidden = true; });

// ---------- the track list ----------

const list = $('#list');
tracks.forEach((tr, i) => {
  const b = el('button');
  b.type = 'button';
  b.append(el('span', 'n', i + 1), el('span', '', tr.title), el('span', 'by', tr.artist));
  b.addEventListener('click', () => { list.close(); goTo(i + 1); });
  const li = el('li');
  li.append(b);
  $('#list-items').append(li);
});
$('#open-list').addEventListener('click', () => list.showModal());

// ---------- music (Spotify embed) ----------

const dock = $('#dock');
let api = null, controller = null, playing = false, loaded = -1, follow = 0;
let songPos = 0, songStamp = 0, ended = false;

window.onSpotifyIframeApiReady = (IFrameAPI) => { api = IFrameAPI; };

function play(i) {
  const uri = tracks[i]?.uri;
  if (!uri) return;
  dock.hidden = false;
  loaded = i;
  ended = false;
  if (controller) {
    controller.loadUri(uri);
    controller.play();
    return;
  }
  if (!api) {
    $('#embed').textContent = 'The Spotify player could not load. Check your connection or content blocker, then try again.';
    return;
  }
  api.createController($('#embed'), { uri, width: '100%', height: 80 }, (c) => {
    controller = c;
    c.addListener('playback_update', (e) => {
      const { isPaused, position, duration } = e.data;
      playing = !isPaused;
      songPos = position / 1000;
      songStamp = performance.now();
      // when a song finishes, walk on to the next one
      if (!ended && duration > 0 && position >= duration - 600) {
        ended = true;
        if (loaded + 1 < tracks.length) {
          goTo(loaded + 2);
          play(loaded + 1);
        }
      }
    });
    c.addListener('ready', () => c.play());
  });
}

$('#dock-close').addEventListener('click', () => {
  controller?.pause();
  playing = false;
  dock.hidden = true;
});

// ---------- drawing ----------

const canvas = $('#stage');
const ctx = canvas.getContext('2d');
const spare = document.createElement('canvas');
const sctx = spare.getContext('2d');
let W = 0, H = 0, dpr = 1;

function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  for (const c of [canvas, spare]) {
    c.width = W * dpr;
    c.height = H * dpr;
  }
}
addEventListener('resize', resize);
resize();

let current = -1;

function paint(c, stop, p, t) {
  const phase = (t * stop.bpm) / 60;
  const beat = reduced.matches ? 0 : Math.exp(-4 * (phase - Math.floor(phase)));
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.globalAlpha = 1;
  stop.scene(c, W, H, { t, p, beat, pal: stop.pal });
}

function frame(now) {
  const mid = innerHeight / 2;
  const y = scrollY + mid;
  let a = N - 1, p = 1;
  for (let i = 0; i < N; i++) {
    const top = stops[i].el.offsetTop, hgt = stops[i].el.offsetHeight;
    if (y < top + hgt) { a = i; p = clamp((y - top) / hgt); break; }
  }

  if (a !== current) {
    current = a;
    const pal = stops[a].pal;
    for (const node of [rail, $('#open-list')]) {
      node.style.setProperty('--fg', pal.fg);
      node.style.setProperty('--accent', pal.accent);
      node.style.setProperty('--scrim', scrim(pal));
    }
    // keep the music with the walker, once they settle on a chapter
    clearTimeout(follow);
    follow = setTimeout(() => {
      const tr = stops[current].track;
      if (playing && tr >= 0 && tr !== loaded) play(tr);
    }, 700);
  }
  const frac = clamp((a + p) / (N - 1));
  const pt = road.getPointAtLength(roadLen * frac);
  here.style.left = `${pt.x}%`;
  here.style.top = `${pt.y}%`;
  walked.style.clipPath = `inset(0 -20px ${100 - pt.y}% -20px)`;

  const clock = now / 1000;
  const song = playing && stops[a].track === loaded ? songPos + (now - songStamp) / 1000 : clock;
  const time = (s) => (reduced.matches ? p * 12 : s === stops[a] ? song : clock);

  paint(ctx, stops[a], p, time(stops[a]));

  // crossfade into the neighbouring world near a chapter's edges
  const edge = 0.1;
  let other = -1, alpha = 0;
  if (p > 1 - edge && a < N - 1) { other = a + 1; alpha = (p - (1 - edge)) / (2 * edge); }
  else if (p < edge && a > 0) { other = a - 1; alpha = (edge - p) / (2 * edge); }
  if (other >= 0) {
    paint(sctx, stops[other], other > a ? 0 : 1, time(stops[other]));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    ctx.drawImage(spare, 0, 0);
    ctx.globalAlpha = 1;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
