import { worldFor } from './worlds.js';
import { scenes } from './scenes.js';
import { built } from './tracks/index.js';
import * as kit from './kit.js';

const $ = (s) => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

// the shell borrows RoninSec's own colours
const SHELL = { bg: '#121412', mid: '#2d3230', ink: '#090a09', accent: '#a8957a', fg: '#dad6ca' };
const PILLARS = {
  past: { name: 'Past, inner terrain', color: '#8a9463' },
  present: { name: 'Present, field craft', color: '#b49f80' },
  future: { name: 'Future, digital opsec', color: '#5e918a' },
};

// ---------- load the playlist ----------

const getJSON = (url) => fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));

let playlist, notes, analysis, treatments;
const optional = (url) => getJSON(url).catch(() => ({}));
try {
  [playlist, notes, analysis, treatments] = await Promise.all([
    getJSON('data/playlist.json'), optional('data/notes.json'), optional('data/analysis.json'), optional('data/treatments.json'),
  ]);
} catch {
  $('.intro .lede').textContent =
    'The track list could not load. If you opened this file directly, serve the folder instead (for example: npx serve) and reload.';
  playlist = { name: 'Rōnin', tracks: [] };
  notes = analysis = treatments = {};
}

const tracks = playlist.tracks.map((t) => {
  const world = worldFor(t.id);
  const a = analysis[t.id] || {};
  const plan = treatments[t.id] || {};
  return {
    ...t,
    ...world,
    uri: `spotify:track:${t.id}`,
    bpm: a.bpm || world.bpm,
    energy: a.energy ?? 0.7,
    palette: a.palette || [world.pal.bg, world.pal.mid, world.pal.accent, world.pal.ink, world.pal.fg, world.pal.mid],
    value: plan.value,
    pillar: PILLARS[plan.pillar],
    note: notes[t.id] || notes[t.title],
  };
});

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
  if (tr.value) {
    const v = el('p', 'value');
    const dot = el('span', 'dot');
    dot.style.background = tr.pillar?.color || 'currentColor';
    v.append(dot, el('strong', '', tr.value), el('span', '', tr.pillar ? ` ${tr.pillar.name}` : ''));
    card.append(v);
  }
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
    energy: tr?.energy ?? 0.5,
    cover: tr?.palette || [SHELL.bg, SHELL.mid, SHELL.accent, SHELL.ink, SHELL.fg, SHELL.mid],
    id: tr?.id,
    mod: null,
    live: null,
    label: tr ? `${i + 1}. ${tr.title}` : last ? 'The end' : 'The start',
  };
});
const N = stops.length;
const scrim = (pal) => (pal.light ? pal.bg : pal.ink);

const lookOf = (s) => s.mod?.look || { fg: s.pal.fg, accent: s.pal.accent, scrim: scrim(s.pal) };
const paintLook = (node, look) => {
  node.style.setProperty('--fg', look.fg);
  node.style.setProperty('--accent', look.accent);
  node.style.setProperty('--scrim', look.scrim);
};
stops.forEach((s) => {
  s.el.classList.toggle('light', !!s.pal.light);
  paintLook(s.el, lookOf(s));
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
const canvas3 = $('#stage3');
const veil = $('#veil');
let W = 0, H = 0, dpr = 1;
let THREE = null, renderer = null, threeFailed = false;

function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  renderer?.setPixelRatio(dpr);
  renderer?.setSize(W, H, false);
}
addEventListener('resize', resize);
resize();

// Load a track's own scene, if it has one, a little before it is needed.
async function prepare(i) {
  const s = stops[i];
  if (!s || s.loading || !s.id || !built.has(s.id)) return;
  s.loading = true;
  try {
    const mod = (await import(`./tracks/${s.id}.js`)).default;
    if (mod.kind === '3d') {
      if (threeFailed) return;
      THREE ||= await import('../vendor/three.module.min.js');
      if (!renderer) {
        renderer = new THREE.WebGLRenderer({ canvas: canvas3, antialias: true });
        resize();
      }
    }
    s.mod = mod;
    s.el.classList.remove('light');
    paintLook(s.el, mod.look);
    if (i === current) paintChrome();
  } catch (err) {
    // no WebGL, or the scene failed to load: the automatic world stays
    if (!renderer) threeFailed = true;
    console.warn('Scene unavailable for', s.label, err);
  }
}

function release(s) {
  s.live.scene.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [].concat(o.material || [])) {
      m.map?.dispose();
      m.dispose();
    }
  });
  s.live = null;
}

let current = -1;

function paintChrome() {
  const look = lookOf(stops[current]);
  paintLook(rail, look);
  paintLook($('#open-list'), look);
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
    paintChrome();
    for (const i of [a, a + 1, a - 1]) prepare(i);
    stops.forEach((s, i) => { if (s.live && Math.abs(i - a) > 1) release(s); });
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

  const s = stops[a];
  const clock = now / 1000;
  const t = reduced.matches ? p * 12 : playing && s.track === loaded ? songPos + (now - songStamp) / 1000 : clock;
  const bar = (t * s.bpm) / 60;
  const beat = reduced.matches ? 0 : Math.exp(-4 * (bar - Math.floor(bar)));
  const f = { t, p, beat, bar, bpm: s.bpm, energy: s.energy, cover: s.cover, pal: s.pal };

  const is3d = s.mod?.kind === '3d';
  canvas3.style.visibility = is3d ? 'visible' : 'hidden';
  if (is3d) {
    s.live ||= s.mod.setup({ THREE, kit });
    s.live.camera.aspect = W / H;
    s.live.camera.updateProjectionMatrix();
    s.live.update(f);
    renderer.render(s.live.scene, s.live.camera);
  } else {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    (s.mod?.draw || s.scene)(ctx, W, H, f);
  }

  // dip to black between worlds, like the cut between two short films
  const edge = 0.06;
  const near = Math.min(a > 0 ? p : 1, a < N - 1 ? 1 - p : 1);
  veil.style.opacity = clamp(1 - near / edge);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
