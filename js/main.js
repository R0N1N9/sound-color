import { worldFor } from './worlds.js';
import { scenes } from './scenes.js';
import { built } from './tracks/index.js';
import * as kit from './kit.js';
import { autoFilm } from './autofilm.js';
import { clipFilm } from './clipfilm.js';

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

// HOME opens when the address has no ?list=; ?list=<slug> opens a side playlist
// from data/lists/, and ?list=ronin opens Rōnin (data/playlist.json)
const HOME = 'rosa';
const asked = new URLSearchParams(location.search).get('list') ?? HOME;
const slug = asked !== 'ronin' && /^[a-z0-9][a-z0-9-]*$/.test(asked) ? asked : '';
let playlist, notes, analysis, treatments, others, clips;
const optional = (url, none = {}) => getJSON(url).catch(() => none);
try {
  [playlist, notes, analysis, treatments, others, clips] = await Promise.all([
    getJSON(slug ? `data/lists/${slug}.json` : 'data/playlist.json'),
    optional('data/notes.json'), optional('data/analysis.json'), optional('data/treatments.json'), optional('data/lists.json', []),
    optional('data/clips.json'),
  ]);
} catch {
  others = [];
  clips = {};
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
    downbeat: a.downbeat || 0, // seconds to the first downbeat, where measured from the whole song
    energy: a.energy ?? 0.7,
    palette: a.palette || [world.pal.bg, world.pal.mid, world.pal.accent, world.pal.ink, world.pal.fg, world.pal.mid],
    value: plan.value,
    pillar: PILLARS[plan.pillar],
    note: notes[t.id] || notes[t.title],
  };
});

// The song's clock, for films to move with: bar counts beats, n is the whole
// beat, beat and down are pulses that fall away after every beat and every
// bar's first beat, ph counts four-bar phrases and pu runs 0..1 through one.
function music(t, bpm) {
  const bar = (t * bpm) / 60, n = Math.floor(bar);
  return {
    bar, n,
    beat: Math.exp(-4 * (bar - n)),
    down: Math.exp(-3 * (bar / 4 - Math.floor(bar / 4))),
    ph: Math.floor(bar / 16),
    pu: bar / 16 - Math.floor(bar / 16),
  };
}

// the site's own name; the playlist keeps its name in Spotify
const TITLE = 'Sound+Color';
if (playlist.url) {
  const a = $('#playlist-link');
  a.href = playlist.url;
  a.hidden = false;
}

// a playlist's own words for the opening and closing cards, written by hand
// under "story" in its file: { title, subtitle, lede, kanji, outro, outroLede }
// (title: the project's own name when it differs from the Spotify playlist's)
const story = playlist.story || {};
const say = (sel, text) => { if (text) $(sel).textContent = text; };
say('.intro .subtitle', story.subtitle || (slug && playlist.name));
say('.intro .lede', story.lede);
say('.intro .kanji', story.kanji);
if ((story.kanji || '').length > 2) $('.intro .kanji').dataset.long = '';
say('.outro h2', story.outro);
say('.outro .lede', story.outroLede);
if (slug) document.title = `${story.title || playlist.name} · ${TITLE}`;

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
  s.classList.add('film');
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
    downbeat: tr?.downbeat || 0,
    energy: tr?.energy ?? 0.5,
    cover: tr?.palette || [SHELL.bg, SHELL.mid, SHELL.accent, SHELL.ink, SHELL.fg, SHELL.mid],
    id: tr?.id,
    title: tr?.title,
    // the song's own length: a film runs as long as its song, with or without sound
    len: tr?.ms ? tr.ms / 1000 : 84,
    card: node.querySelector('.chapter-card'),
    // until a track has a film of its own, one is assembled for it on the spot
    auto: tr ? autoFilm(tr) : null,
    mod: tr && !built.has(tr.id) && !clips[tr.id] ? autoFilm(tr) : null,
    // video clips for this track, if any have been imported (data/clips.json)
    clips: tr && clips[tr.id]?.length ? clips[tr.id] : null,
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

let handsOn = 0; // when the viewer last scrolled by hand
const goTo = (i) => {
  handsOn = performance.now();
  step.seeked = handsOn; // a jump we made ourselves never moves the song
  stops[clamp(i, 0, N - 1)].el.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
};
for (const type of ['wheel', 'touchstart', 'touchmove', 'keydown', 'mousedown']) {
  addEventListener(type, () => { handsOn = performance.now(); }, { passive: true });
}

// pointer position, -1..1 from the centre of the screen, eased
const aim = { x: 0, y: 0 }, pointer = { x: 0, y: 0 };
addEventListener('pointermove', (e) => {
  aim.x = (e.clientX / innerWidth) * 2 - 1;
  aim.y = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });
// deep links such as #track-31 land after the chapters exist
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
$('#begin').addEventListener('click', () => {
  tilt();
  wantMusic = false;
  paused = false;
  rolling = true;
  goTo(1);
});
$('#begin-music').addEventListener('click', () => {
  tilt();
  // fill the screen; Esc leaves it
  document.documentElement.requestFullscreen?.().catch(() => {});
  wantMusic = true;
  goTo(1);
  play(0);
});

// on a phone, tilting the device looks around instead of a pointer
let tilting = false;
async function tilt() {
  if (tilting || !matchMedia('(pointer: coarse)').matches || !window.DeviceOrientationEvent) return;
  try {
    if (DeviceOrientationEvent.requestPermission && (await DeviceOrientationEvent.requestPermission()) !== 'granted') return;
  } catch { return; }
  tilting = true;
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return;
    aim.x = clamp(e.gamma / 28, -1, 1);
    aim.y = clamp((e.beta - 50) / 28, -1, 1);
  });
}

// controls step back while nothing is being touched
let awake = 0;
for (const type of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) {
  addEventListener(type, () => { awake = performance.now(); document.body.classList.remove('idle'); }, { passive: true });
}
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
  b.append(el('span', 'n', i + 1), el('span', '', tr.title), el('span', 'by', tr.artist + (clips[tr.id]?.length ? ' · video' : built.has(tr.id) ? ' · own film' : '')));
  b.addEventListener('click', () => { list.close(); goTo(i + 1); });
  const li = el('li');
  li.append(b);
  $('#list-items').append(li);
});
$('#open-list').addEventListener('click', () => list.showModal());

// ---------- the playlists menu ----------

// Rōnin is the main road; side playlists come from data/lists.json; HOME opens first. A static
// site cannot read Spotify or write to itself, so adding a playlist hands a
// filled-in request to GitHub, where the "Add playlist" workflow imports it.
const REPO = 'R0N1N9/sound-color';
const menu = $('#menu');
for (const o of [{ slug: '', name: 'Rōnin', main: true }, ...others]) {
  const here = o.slug === slug;
  const count = here ? tracks.length : o.tracks;
  const a = el('a', '', o.name);
  a.href = o.slug === HOME ? location.pathname : `?list=${o.slug || 'ronin'}`;
  if (here) a.setAttribute('aria-current', 'page');
  const li = el('li');
  li.append(a, el('span', 'by', [o.main && 'the main road', o.slug === HOME && 'opens first', count && `${count} songs`, here && 'playing now'].filter(Boolean).join(' · ')));
  $('#roads').append(li);
}
// the opening links across: from the home playlist to Rōnin, and back
const home = others.find((o) => o.slug === HOME);
if (home && (slug === HOME || !slug)) {
  const road = $('#other-road a');
  road.textContent = slug ? 'Or watch Rōnin, the main road' : `Or watch ${home.name}`;
  road.href = slug ? '?list=ronin' : location.pathname;
  $('#other-road').hidden = false;
}
$('#shotlist').href = `prompts.html${slug ? `?list=${slug}` : ''}`;
$('#open-menu').addEventListener('click', () => menu.showModal());
$('#add-link').addEventListener('input', (e) => {
  e.target.setCustomValidity(/playlist[/:][A-Za-z0-9]+/.test(e.target.value) ? '' : 'Paste a Spotify playlist link.');
});
$('#add').addEventListener('submit', (e) => {
  e.preventDefault();
  const body = [$('#add-link').value.trim(), $('#add-story').value.trim()].filter(Boolean).join('\n\n');
  const q = new URLSearchParams({ title: `Add playlist: ${$('#add-slug').value}`, body });
  open(`https://github.com/${REPO}/issues/new?${q}`, '_blank', 'noopener');
});

// ---------- music (Spotify embed) ----------

const dock = $('#dock');
let api = null, controller = null, playing = false, loaded = -1, follow = 0;
let songPos = 0, songStamp = 0, songLen = 0, ended = false;
// The reel: once rolling, every chapter plays by itself like a film, with or
// without sound. A full song sets the pace; otherwise each film has a runtime.
let rolling = false, paused = false, wantMusic = true, playStamp = 0, rollY = 0;

// Spotify's loader may finish before or after this module runs: take it either way.
// A tap that comes before it is ready waits for it; if it never comes (a content
// blocker, a slow network), a plain Spotify player stands in after a few seconds.
let waiting = -1, fallback = null;
const ready = (a) => {
  if (api || !a) return;
  api = a;
  if (waiting >= 0 && !fallback) play(waiting);
};
ready(window.spotifyAPI);
addEventListener('spotify-ready', () => ready(window.spotifyAPI));
window.onSpotifyIframeApiReady = (a) => ready(a);

function plainPlayer(i) {
  fallback ||= Object.assign(document.createElement('iframe'), { width: '100%', height: 80, allow: 'autoplay; encrypted-media; clipboard-write; fullscreen' });
  fallback.title = `${tracks[i].title} on Spotify`;
  fallback.src = `https://open.spotify.com/embed/track/${tracks[i].id}?utm_source=generator`;
  $('#embed').replaceChildren(fallback);
}

// at: seconds into the song to start from (the viewer may land mid-film)
let startAt = 0;
function play(i, at = 0) {
  const uri = tracks[i]?.uri;
  if (!uri) return;
  startAt = at > 3 ? at : 0;
  dock.hidden = false;
  loaded = i;
  ended = false;
  rolling = wantMusic = true;
  paused = false;
  playStamp = performance.now();
  if (controller) {
    controller.loadUri(uri, false, startAt);
    controller.play();
    return;
  }
  if (fallback) return plainPlayer(i); // the film plays on at its own pace; press play in the player
  if (!api) {
    waiting = i;
    $('#embed').textContent = 'Loading the Spotify player…';
    clearTimeout(play.late);
    play.late = setTimeout(() => {
      if (api) return;
      plainPlayer(waiting);
      const note = document.createElement('p');
      note.className = 'embed-note';
      note.textContent = 'Press play in the player to hear the song. If it stays blank, a content blocker may be stopping open.spotify.com.';
      $('#embed').append(note);
    }, 6000);
    return;
  }
  waiting = -1;
  api.createController($('#embed'), { uri, width: '100%', height: 80, startAt }, (c) => {
    controller = c;
    c.addListener('playback_update', (e) => {
      const { isPaused, position, duration } = e.data;
      const was = playing, since = performance.now() - playStamp;
      playing = !isPaused;
      songLen = duration / 1000;
      // pausing or starting the song in Spotify's own player holds or rolls the film too
      if (was && !playing && since > 1500 && position > 500 && position < duration - 1500) { rolling = false; paused = true; }
      if (!was && playing) { rolling = true; paused = false; }
      document.documentElement.dataset.playing = playing;
      songPos = position / 1000;
      songStamp = performance.now();
      // if the player ignored where we asked it to start, move it there once it plays
      if (startAt && playing && duration > 60000) {
        if (Math.abs(songPos - startAt) > 3) c.seek(Math.min(startAt, songLen - 5));
        startAt = 0;
      }
      // when a song finishes, walk on to the next one
      if (!ended && duration > 0 && position >= duration - 600) {
        ended = true;
        // a short preview ends long before its film does; only a whole song turns the page
        if (duration > 60000 && rolling && loaded + 1 < tracks.length) {
          goTo(loaded + 2);
          play(loaded + 1);
        }
      }
    });
    c.addListener('ready', () => c.play());
  });
}

function toggleRoll() {
  const tr = stops[current]?.track;
  handsOn = 0;
  if (rolling) {
    rolling = false;
    paused = true;
    playStamp = performance.now();
    controller?.pause();
    return;
  }
  paused = false;
  rolling = true;
  if (tr >= 0 && wantMusic) {
    if (controller && tr === loaded && !ended) controller.resume();
    else play(tr);
  }
}
$('#now-play').addEventListener('click', toggleRoll);
addEventListener('keydown', (e) => {
  if (e.key !== ' ' || e.target.closest?.('button, a, input, dialog')) return;
  e.preventDefault();
  toggleRoll();
});

$('#dock-close').addEventListener('click', () => {
  playStamp = performance.now();
  controller?.pause();
  playing = false;
  wantMusic = false;
  dock.hidden = true;
});

// ---------- drawing ----------

// a tile of film grain, shared by the texture overlays in styles.css
{
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const x = c.getContext('2d'), img = x.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  document.documentElement.style.setProperty('--noise', `url(${c.toDataURL()})`);
}

const canvas = $('#stage');
const ctx = canvas.getContext('2d');
const canvas3 = $('#stage3');
const veil = $('#veil');
let W = 0, H = 0, dpr = 1, coarse = 1, scale = 1, quality = 1;
let THREE = null, renderer = null, threeFailed = false, post = null;

function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  scale = (dpr * quality) / coarse; // a film may ask for chunky pixels; a slow device draws fewer
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  if (renderer?.xr.isPresenting) return; // the headset owns the size
  renderer?.setPixelRatio(scale);
  renderer?.setSize(W, H, false);
  post?.composer.setSize(W, H);
}
addEventListener('resize', resize);
resize();

// Load a track's own scene, if it has one, a little before it is needed.
async function prepare(i) {
  const s = stops[i];
  if (!s || s.loading || !s.id || !(built.has(s.id) || s.clips)) return;
  s.loading = true;
  try {
    const coded = built.has(s.id) ? (await import(`./tracks/${s.id}.js`)).default : null;
    // imported video takes the screen; the coded film lends it captions and look
    const mod = s.clips ? clipFilm(s.clips, coded || s.auto, { bpm: s.bpm, len: s.len, downbeat: s.downbeat, fallback: s.auto.draw }) : coded;
    if (mod.kind === '3d') {
      if (threeFailed) return;
      await ensureThree();
    }
    s.mod = mod;
    s.el.classList.remove('light');
    paintLook(s.el, mod.look);
    if (i === current) paintChrome();
  } catch (err) {
    // no WebGL, or the scene failed to load: the automatic world stays
    if (!renderer) threeFailed = true;
    s.mod ||= s.auto;
    console.warn('Scene unavailable for', s.label, err);
  }
}

async function ensureThree() {
      THREE ||= await import('../vendor/three.module.min.js');
      if (!renderer) {
        const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
          import('../vendor/addons/postprocessing/EffectComposer.js'),
          import('../vendor/addons/postprocessing/RenderPass.js'),
          import('../vendor/addons/postprocessing/UnrealBloomPass.js'),
          import('../vendor/addons/postprocessing/OutputPass.js'),
        ]);
        renderer = new THREE.WebGLRenderer({ canvas: canvas3, antialias: true });
        const composer = new EffectComposer(renderer);
        const render = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
        const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 1, 0.5, 0.2);
        composer.addPass(render);
        composer.addPass(bloom);
        composer.addPass(new OutputPass());
        post = { composer, render, bloom };
        renderer.xr.enabled = true;
        resize();
      }
}

// ---------- VR ----------
// 3D films surround the viewer. 2D films and automatic worlds play on a tall
// curved screen that wraps most of the way around. The headset does the
// looking; the song (or a steady walk, in silence) does the travelling.

let vr = null;
const inVR = () => !!renderer?.xr.isPresenting;

function buildVR() {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = -1; // seen from inside the cylinder
  const arc = 2.9, radius = 7;
  const screen = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, (radius * arc * H) / W, 72, 1, true, Math.PI - arc / 2, arc),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }),
  );
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#000000');
  const rig = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 100);
  rig.add(camera);
  scene.add(screen, rig);

  // captions and titles float in front of the viewer
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 384;
  const hudTex = new THREE.CanvasTexture(c);
  hudTex.colorSpace = THREE.SRGBColorSpace;
  const hud = new THREE.Sprite(new THREE.SpriteMaterial({ map: hudTex, transparent: true, depthTest: false, fog: false }));
  hud.scale.set(2.4, 0.72, 1);
  hud.position.set(0, -0.62, -2.4);
  hud.renderOrder = 999;

  const hands = [0, 1].map((i) => {
    const hand = renderer.xr.getController(i);
    hand.addEventListener('connected', () => { hand.userData.on = true; });
    hand.addEventListener('disconnected', () => { hand.userData.on = false; });
    // trigger: enter the film you point at; inside a film, come back out
    hand.addEventListener('select', () => {
      if (!vr.lobby) toLobby();
      else if (vr.hover) enterFilm(vr.hover.userData.i);
    });
    // grip: pick a film up off the wall (pull it to your face to step in); inside a film, skip ahead
    hand.addEventListener('squeezestart', () => {
      if (!vr.lobby) return hop(1);
      if (!vr.hover || vr.held) return;
      vr.held = { panel: vr.hover, hand };
      hand.attach(vr.hover);
    });
    hand.addEventListener('squeezeend', () => {
      if (!vr.held || vr.held.hand !== hand) return;
      const pn = vr.held.panel;
      vr.held = null;
      const near = pn.getWorldPosition(new THREE.Vector3()).distanceTo(vr.lobbyCam.getWorldPosition(new THREE.Vector3())) < 0.8;
      vr.ball.attach(pn);
      pn.position.copy(pn.userData.home);
      pn.quaternion.copy(pn.userData.homeQ);
      if (near) enterFilm(pn.userData.i);
    });
    const ray = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -9)]),
      new THREE.LineBasicMaterial({ color: SHELL.accent, transparent: true, opacity: 0.6 }),
    );
    hand.add(ray);
    return hand;
  });
  const v = { tex, scene, rig, camera, hud, hudTex, hudCanvas: c, text: null, last: 0, dir: new THREE.Vector3(), hands, lobby: true, hover: null, held: null };
  buildLobby(v);
  return v;
}

// The multiverse: every film playing at once on a wall that wraps around the
// viewer. Point at one and pull the trigger to step inside it.
function buildLobby(v) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#040504');
  const rig = new THREE.Group();
  const cam = new THREE.PerspectiveCamera(70, 1, 0.05, 200);
  rig.add(cam, ...v.hands);
  scene.add(rig);
  const far = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const a = kit.rnd(i, 1) * kit.TAU, e = (kit.rnd(i, 2) - 0.5) * Math.PI, r = 40 + kit.rnd(i, 3) * 60;
    far.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(far, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: SHELL.fg, size: 0.25, map: kit.dot(THREE), transparent: true, depthWrite: false })));

  // a whole sphere of films: above, below and all around. The playlist starts
  // straight ahead and spirals outward, so the last songs are behind you.
  const R = 6, n = Math.max(tracks.length, 12);
  const pw = Math.sqrt(((0.52 * 4 * Math.PI * R * R) / n) * (16 / 9)), ph = (pw * 9) / 16;
  const geo = new THREE.PlaneGeometry(pw, ph), edge = new THREE.PlaneGeometry(pw * 1.05, ph * 1.09);
  v.ball = new THREE.Group();
  scene.add(v.ball);
  const spots = tracks.map((_, i) => {
    const y = 1 - (2 * (i + 0.5)) / tracks.length, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
  }).sort((a, b) => a.z - b.z);
  const ahead = new THREE.Quaternion().setFromUnitVectors(spots[0], new THREE.Vector3(0, 0, -1));
  for (const sp of spots) sp.applyQuaternion(ahead); // the first song sits dead ahead
  v.panels = tracks.map((tr, i) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 144;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const pn = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex }));
    pn.position.copy(spots[i]).multiplyScalar(R);
    pn.lookAt(0, 0, 0);
    // a brass frame marks a film made by hand; the rest are stand-ins
    const frame = new THREE.Mesh(edge, new THREE.MeshBasicMaterial({ color: built.has(tr.id) ? SHELL.accent : SHELL.mid }));
    frame.position.z = -0.01;
    pn.add(frame);
    pn.userData = { i, c, tex, x: c.getContext('2d'), home: pn.position.clone(), homeQ: pn.quaternion.clone(), stop: stops[i + 1] };
    v.ball.add(pn);
    prepare(i + 1);
    return pn;
  });
  v.lobbyScene = scene;
  v.lobbyCam = cam;
  v.lobbyRig = rig;
  v.caster = new THREE.Raycaster();
  v.cursor = 0;
  v.mat = new THREE.Matrix4();
  v.reach = new THREE.Vector3();
}

// the camera of a 3D film rides in a rig: scenes steer the rig, a headset turns the head
function liveOf(s) {
  s.live ||= s.mod.setup({ THREE, kit });
  if (!s.live.rig) {
    s.live.rig = new THREE.Group();
    s.live.scene.add(s.live.rig);
    s.live.rig.add(s.live.camera);
  }
  return s.live;
}

// one frame of one film, small, onto its panel
function paintPanel(pn, now) {
  const { i, x, c, tex, stop: s } = pn.userData;
  const t = now / 1000;
  const f = { t, p: 0.06 + ((t / 45 + i * 0.137) % 1) * 0.92, ...music(t, s.bpm), len: s.len, bpm: s.bpm, energy: s.energy, cover: s.cover, pal: s.pal, px: 0, py: 0 };
  if (s.mod?.kind === '3d') {
    const live = liveOf(s), cam = live.camera;
    pn.userData.rt ||= new THREE.WebGLRenderTarget(384, 216);
    pn.material.map = pn.userData.rt.texture;
    live.rig.position.set(0, 0, 0);
    live.rig.rotation.set(0, 0, 0);
    cam.aspect = 16 / 9;
    cam.updateProjectionMatrix();
    live.update(f);
    const was = renderer.getRenderTarget(), xr = renderer.xr.enabled;
    renderer.xr.enabled = false;
    renderer.setRenderTarget(pn.userData.rt);
    renderer.render(live.scene, cam);
    renderer.setRenderTarget(was);
    renderer.xr.enabled = xr;
    return;
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  (s.mod?.draw || s.scene)(x, c.width, c.height, f);
  tex.needsUpdate = true;
}

function lobbyStep(now) {
  const dt = Math.min(0.1, (now - (lastNow || now)) / 1000);
  lastNow = now;
  // a thumbstick turns the wall, for anyone who cannot turn around
  for (const src of renderer.xr.getSession()?.inputSources || []) {
    const ax = src.gamepad?.axes?.[2] || 0;
    if (Math.abs(ax) > 0.3) vr.lobbyRig.rotation.y -= ax * dt * 1.6;
  }
  // the sphere centres on the viewer's head, wherever the headset puts it
  if (vr.settle > 0 && --vr.settle === 0) {
    vr.lobbyCam.getWorldPosition(vr.ball.position);
    vr.ball.updateMatrixWorld(true);
  }
  // what is being pointed at: a controller if there is one, otherwise the centre of view
  let hit = null;
  if (!vr.held) {
    const aims = vr.hands.filter((hd) => hd.userData.on);
    for (const src of aims.length ? aims : [vr.lobbyCam]) {
      src.updateWorldMatrix(true, false);
      vr.mat.extractRotation(src.matrixWorld);
      vr.caster.ray.origin.setFromMatrixPosition(src.matrixWorld);
      vr.caster.ray.direction.set(0, 0, -1).applyMatrix4(vr.mat);
      hit ||= vr.caster.intersectObjects(vr.panels, false)[0]?.object || null;
    }
  }
  vr.hover = vr.held?.panel || hit;
  // the film you point at comes forward off the sphere
  for (const pn of vr.panels) {
    if (pn === vr.held?.panel) continue;
    const on = pn === vr.hover;
    pn.scale.setScalar(pn.scale.x + ((on ? 1.25 : 1) - pn.scale.x) * 0.2);
    vr.reach.copy(pn.userData.home).multiplyScalar(on ? 0.72 : 1);
    pn.position.lerp(vr.reach, 0.2);
  }
  // every film keeps playing: a few panels a frame, and the one in hand every frame
  for (let n = 0; n < 4; n++) paintPanel(vr.panels[vr.cursor++ % vr.panels.length], now);
  if (vr.hover) paintPanel(vr.hover, now);

  if (vr.hover) {
    const tr = tracks[vr.hover.userData.i];
    hudWrite(tr.title, `${tr.artist}  ·  trigger to enter`, SHELL.fg);
    vr.hud.position.copy(vr.hover.userData.home).multiplyScalar(0.55).add(vr.ball.position);
    vr.hud.position.y -= 0.55;
  } else {
    hudWrite(TITLE, 'Point at a film. Trigger to step inside.', SHELL.fg);
    vr.hud.position.set(0, -0.9, -3.2).add(vr.ball.position);
  }
  vr.lobbyScene.add(vr.hud);
  canvas3.style.visibility = 'visible';
  renderer.render(vr.lobbyScene, vr.lobbyCam);
}

function enterFilm(i) {
  vr.lobby = false;
  vr.hover = null;
  vr.hud.position.set(0, -0.62, -2.4);
  const to = stops[i + 1].el;
  scrollTo(0, to.offsetTop + to.offsetHeight * 0.005);
  handsOn = 0;
  paused = false;
  rolling = true;
  if (wantMusic) play(i);
}

function toLobby() {
  vr.lobby = true;
  rolling = false;
  playStamp = performance.now();
  controller?.pause();
}

function hop(by) {
  const to = stops[clamp(current + by, 0, N - 1)].el;
  handsOn = performance.now();
  step.seeked = handsOn;
  scrollTo(0, to.offsetTop + to.offsetHeight * 0.005);
}

function hudWrite(text, sub, color) {
  if (vr.text === text + sub) return;
  vr.text = text + sub;
  const c = vr.hudCanvas, x = c.getContext('2d');
  x.clearRect(0, 0, c.width, c.height);
  x.textAlign = 'center';
  x.fillStyle = color;
  x.shadowColor = 'rgba(0,0,0,0.9)';
  x.shadowBlur = 18;
  x.font = '500 64px "Shippori Mincho", Georgia, serif';
  const words = text.split(' '), lines = [''];
  for (const w of words) {
    if (x.measureText(lines.at(-1) + ' ' + w).width > c.width - 80 && lines.at(-1)) lines.push(w);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim();
  }
  lines.slice(0, 3).forEach((l, i) => x.fillText(l, c.width / 2, 90 + i * 78));
  if (sub) {
    x.font = '400 40px "Familjen Grotesk", Arial, sans-serif';
    x.fillText(sub, c.width / 2, 90 + Math.min(lines.length, 3) * 78);
  }
  vr.hudTex.needsUpdate = true;
}

async function enterVR() {
  try {
    await ensureThree();
    vr ||= buildVR();
    vr.lobby = true; // every visit starts in the multiverse
    vr.settle = 3;
    const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
    renderer.xr.setReferenceSpaceType('local');
    await renderer.xr.setSession(session);
    renderer.setAnimationLoop((now) => {
      try { step(now); } catch (err) { console.warn(err); }
    });
    session.addEventListener('end', () => {
      renderer.setAnimationLoop(null);
      resize();
      requestAnimationFrame(frame);
    });
  } catch (err) {
    console.warn('VR unavailable', err);
    $('#vr-hint').hidden = false;
    $('#vr-hint').textContent = 'VR could not start on this device.';
    vrHelp();
  }
}

// With a headset available the button starts VR; without one it shows how to get there.
let vrReady = false;
$('#vr').addEventListener('click', () => (vrReady ? enterVR() : vrHelp()));
navigator.xr?.isSessionSupported('immersive-vr').then((ok) => {
  if (!ok) return;
  vrReady = true;
  $('#vr').textContent = 'Begin in VR';
  $('#vr-hint').hidden = false;
}).catch(() => {});

function vrHelp() {
  const url = location.origin + location.pathname + (slug === HOME ? '' : `?list=${slug || 'ronin'}`);
  for (const n of document.querySelectorAll('.here-url')) n.textContent = url.replace(/^https?:\/\//, '');
  $('#send-quest').href = `https://www.oculus.com/open_url/?url=${encodeURIComponent(url)}`;
  if (window.qrcode && !$('#qr').firstChild) {
    const q = window.qrcode(0, 'M');
    q.addData(url);
    q.make();
    $('#qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }
  $('#vr-help').showModal();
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

let current = -1, captionTimer = 0, tOff = 0, tPrev = 0, tSong = false, lastNow = 0;
const caption = $('#caption');

function paintChrome() {
  const look = lookOf(stops[current]);
  paintLook(rail, look);
  paintLook($('#open-list'), look);
  paintLook($('#open-menu'), look);
  paintLook($('#now'), look);
  paintLook(caption, look);
  $('#now').hidden = stops[current].track < 0;
  // each film brings its own stock: frame rate, resolution, texture, grade
  const style = stops[current].mod?.style || {};
  document.body.classList.toggle('film', !!stops[current].mod?.acts);
  document.body.dataset.fx = style.overlay || '';
  caption.dataset.type = style.type || '';
  for (const c of [canvas, canvas3]) {
    c.style.filter = style.grade || '';
    c.style.imageRendering = style.pixel ? 'pixelated' : '';
  }
  if ((style.pixel || 1) !== coarse) {
    coarse = style.pixel || 1;
    resize();
  }
  $('#now-title').textContent = stops[current].title || '';
}

function frame(now) {
  // one bad frame in one scene must never stop the whole walk
  try {
    step(now);
  } catch (err) {
    console.warn(err);
  }
  if (!inVR()) requestAnimationFrame(frame);
}

function step(now) {
  if (inVR() && vr?.lobby) return lobbyStep(now);
  // the page is read at the top of the screen: a chapter's first moment is
  // when it fills the screen, so a song and its film start together
  const mid = 1;
  const y = scrollY + mid;
  let a = N - 1, p = 1;
  for (let i = 0; i < N; i++) {
    const top = stops[i].el.offsetTop, hgt = stops[i].el.offsetHeight;
    if (y < top + hgt) { a = i; p = clamp((y - top) / hgt); break; }
  }

  const clock = now / 1000;
  const gap = now - (lastNow || now);
  const dt = Math.min(0.1, gap / 1000);
  lastNow = now;
  // keep the picture moving smoothly: if frames come slowly, draw fewer pixels
  // rather than stutter; give them back once there is room again
  if (gap > 0 && gap < 250 && !inVR()) {
    step.pace = (step.pace || 16) * 0.95 + gap * 0.05;
    if (now - (step.tuned || 0) > 1500) {
      const was = quality;
      if (step.pace > 36 && quality > 0.5) quality = Math.max(0.5, quality - 0.15);
      else if (step.pace < 19 && quality < 1) quality = Math.min(1, quality + 0.1);
      if (quality !== was) { step.tuned = now; resize(); }
    }
  }
  if (a !== current) {
    current = a;
    tOff = -clock; // every film starts its own clock
    paintChrome();
    // only the chapter you are in shows its title card
    stops.forEach((st, i) => { if (st.card && i !== a) st.card.style.visibility = 'hidden'; });
    for (const i of [a, a + 1, a - 1]) prepare(i);
    stops.forEach((s, i) => { if (s.live && Math.abs(i - a) > 1) release(s); });
    // keep the music with the walker, once they settle on a chapter
    clearTimeout(follow);
    follow = setTimeout(() => {
      // a new chapter brings its song with it, from the moment the viewer landed on
      const st = stops[current], tr = st.track;
      if (!wantMusic || tr < 0 || tr === loaded || !(api || controller || fallback)) return;
      const q = clamp((scrollY + 1 - st.el.offsetTop) / st.el.offsetHeight);
      play(tr, q * st.len);
    }, 700);
  }
  const frac = clamp((a + p) / (N - 1));
  const pt = road.getPointAtLength(roadLen * frac);
  here.style.left = `${pt.x}%`;
  here.style.top = `${pt.y}%`;
  walked.style.clipPath = `inset(0 -20px ${100 - pt.y}% -20px)`;

  const s = stops[a];
  const song = playing && s.track === loaded;
  if (tSong && !song) tOff = tPrev - clock; // the song stopped: carry on from the same moment
  if (paused && !song) tOff -= dt; // a held film holds its frame
  tSong = song;
  let t = reduced.matches ? p * 12 : song ? Math.max(0, songPos + (now - songStamp) / 1000) : clock + tOff;
  tPrev = t;
  const style = s.mod?.style || {};
  // a film lasts as long as its song (the real one once Spotify reports it)
  const len = song && songLen > 60 ? songLen : s.len;
  const runtime = s.mod?.acts ? s.mod.runtime || len : 22;
  let fp = p;
  if (style.fps && !reduced.matches) {
    // drawn on twos or threes: time and the camera both move in steps, but
    // never so few that the picture reads as a still
    const fps = Math.max(8, style.fps);
    t = Math.floor(t * fps) / fps;
    fp = Math.floor(p * runtime * fps) / (runtime * fps);
  }
  const m = music(Math.max(0, t - s.downbeat), s.bpm);
  if (reduced.matches) m.beat = m.down = 0;
  pointer.x += (aim.x - pointer.x) * 0.06;
  pointer.y += (aim.y - pointer.y) * 0.06;
  const f = { t, p: fp, ...m, len, bpm: s.bpm, energy: s.energy, cover: s.cover, pal: s.pal, px: pointer.x, py: pointer.y };

  // films: the title card gives way to captions that walk the viewer through
  const acts = s.mod?.acts;
  // the title card only opens the film: a few seconds, then the story has the screen
  const fade = acts ? clamp((p - 0.025) / 0.025) : 0;
  if (s.card) {
    s.card.style.opacity = 1 - fade;
    s.card.style.visibility = fade >= 1 ? 'hidden' : 'visible';
  }
  let line = '';
  if (acts && fade > 0) for (const act of acts) if (p >= act.at && p < (act.until ?? act.at + 0.16)) line = act.text;
  if (line !== caption.dataset.line) {
    caption.dataset.line = line;
    caption.classList.remove('on');
    clearTimeout(captionTimer);
    captionTimer = setTimeout(() => {
      caption.textContent = line;
      caption.classList.toggle('on', !!line);
    }, reduced.matches || !caption.textContent ? 0 : 500);
  }

  document.body.classList.toggle('cinema', !!acts && fade >= 1 && p < 0.985);

  // scrolling by hand moves the song too: once the hand lets go, the song jumps
  // to the place in its film the viewer scrolled to, so picture and sound agree
  if (song && controller && songLen > 60 && handsOn && handsOn !== step.seeked && now - handsOn > 450) {
    step.seeked = handsOn;
    const want = clamp(p, 0, 0.99) * songLen, at = songPos + (now - songStamp) / 1000;
    if (Math.abs(want - at) > 2) {
      controller.seek(want);
      songPos = want;
      songStamp = now;
    }
  }

  // the reel: a whole song sets the pace of its film; otherwise the film runs to its own length
  const headset = inVR();
  if (a === N - 1 && p > 0.5) rolling = false;
  if (rolling && a > 0 && !reduced.matches && now - handsOn > (headset ? 1500 : 2500) && !document.querySelector('dialog[open]')) {
    if (song && songLen > 60) {
      const at = clamp((songPos + (now - songStamp) / 1000) / songLen, 0, 0.995);
      const want = s.el.offsetTop + at * s.el.offsetHeight - mid;
      if (Math.abs(want - scrollY) > 1) scrollTo(0, scrollY + (want - scrollY) * 0.05);
    } else {
      if (Math.abs(rollY - scrollY) > 4) rollY = scrollY;
      rollY += (s.el.offsetHeight / runtime) * dt;
      scrollTo(0, rollY);
    }
  }

  // controls step back while the film is running
  if ((rolling || document.fullscreenElement) && now - awake > 3500) document.body.classList.add('idle');

  if (headset) {
    const look = lookOf(s);
    if (line) hudWrite(line, '', look.fg);
    else if (s.title && p < 0.14) hudWrite(s.title, tracks[s.track].artist, look.fg);
    else hudWrite('', '', look.fg);
  }

  // the frame leans into every bar's first beat, gently, unless a film opts
  // out, and is never quite still: a slow hand-held drift runs under every film
  // (held when the viewer holds the frame)
  const live = acts && !headset && !reduced.matches;
  const kick = live ? 1 + (style.kick ?? 1) * 0.014 * m.down * (0.5 + 0.5 * s.energy) : 1;
  if (live && !paused) step.drift = (step.drift || 0) + dt;
  const d = step.drift || 0;
  const zoom = live ? kick * (1.025 + 0.012 * Math.sin(d * 0.21)) : 1;
  const dx = live ? 0.8 * Math.sin(d * 0.17) + 0.3 * Math.sin(d * 0.53) : 0;
  const dy = live ? 0.5 * Math.sin(d * 0.13 + 1) + 0.2 * Math.sin(d * 0.41) : 0;
  const key = `${zoom.toFixed(4)} ${dx.toFixed(2)} ${dy.toFixed(2)}`;
  if (key !== step.key) {
    step.key = key;
    for (const c of [canvas, canvas3]) {
      c.style.scale = zoom === 1 ? '' : zoom.toFixed(4);
      c.style.translate = live ? `${dx.toFixed(2)}% ${dy.toFixed(2)}%` : '';
    }
  }

  const is3d = s.mod?.kind === '3d';
  canvas3.style.visibility = is3d || headset ? 'visible' : 'hidden';
  if (is3d) {
    const cam = liveOf(s).camera;
    const rig = s.live.rig;
    rig.position.set(0, 0, 0);
    rig.rotation.set(0, 0, 0);
    if (!headset) {
      cam.aspect = W / H;
      cam.updateProjectionMatrix();
    }
    s.live.update(f);
    const b = s.mod.bloom;
    if (headset) {
      cam.updateWorldMatrix(true, false);
      cam.getWorldDirection(vr.dir);
      rig.position.copy(cam.position);
      rig.rotation.set(0, Math.atan2(-vr.dir.x, -vr.dir.z), 0);
      cam.position.set(0, 0, 0);
      cam.quaternion.identity();
      rig.add(vr.hud);
      renderer.render(s.live.scene, cam);
    } else if (b) {
      post.render.scene = s.live.scene;
      post.render.camera = s.live.camera;
      post.bloom.strength = b.strength * (1 + 0.25 * m.beat);
      post.bloom.radius = b.radius;
      post.bloom.threshold = b.threshold;
      post.composer.render();
    } else {
      renderer.render(s.live.scene, s.live.camera);
    }
  } else {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    (s.mod?.draw || s.scene)(ctx, W, H, f);
    if (headset) {
      vr.tex.needsUpdate = true;
      vr.rig.add(vr.hud);
      renderer.render(vr.scene, vr.camera);
    }
  }

  // dip to black between worlds, like the cut between two short films
  const edge = 0.06;
  const near = Math.min(a > 0 ? p : 1, a < N - 1 ? 1 - p : 1);
  veil.style.opacity = clamp(1 - near / (s.mod?.acts ? 0.025 : edge));
  $('#now-play').textContent = rolling ? 'Pause' : 'Play';
}
requestAnimationFrame(frame);
