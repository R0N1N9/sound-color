// The shot list (prompts.html?list=<slug>): text-to-video prompts for every
// song of a playlist, sized to the song, with the file name each clip should
// be uploaded under. data/shots/<slug>.json holds the hand-written beats; a
// playlist without one gets prompts built from data/treatments.json.

const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const getJSON = (url, none) => fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : none)).catch(() => none);

// a song's title as a file name, the same as song_slug in scripts/comfy_film.py: 'Après Minuit (feat. Tiakola)' -> 'apres-minuit'
const songSlug = (title) => title.replace(/\([^)]*\)/g, '').normalize('NFKD').replace(/[^\x00-\x7f]/g, '').toLowerCase()
  .replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const REPO = 'R0N1N9/sound-color', BRANCH = 'claude/cool-cannon-rg9kgz';
const asked = new URLSearchParams(location.search).get('list') || '';
const slug = /^[a-z0-9][a-z0-9-]*$/.test(asked) ? asked : '';
const [list, shots, analysis, treatments, clips, films] = await Promise.all([
  getJSON(slug ? `data/lists/${slug}.json` : 'data/playlist.json', { name: 'Rōnin', tracks: [] }),
  getJSON(`data/shots/${slug || 'ronin'}.json`, null),
  getJSON('data/analysis.json', {}), getJSON('data/treatments.json', {}), getJSON('data/clips.json', {}),
  Promise.all([getJSON('data/comfy/characters.json', {}), getJSON(`data/comfy/${slug || 'ronin'}.json`, { songs: {} })])
    .then(([shared, own]) => ({ ...shared, ...own })),
]);

const plan = shots || {
  character: 'a lone wandering ronin in a long dark cloak and a wide conical straw hat, a sword at his hip, his face in shadow',
  hat: ['', ''], split: ['', ''], demons: '',
  negative: 'text, letters, subtitles, captions, watermark, logo, extra limbs, deformed hands, gore',
  cameras: ['wide establishing shot', 'medium shot', 'close-up', 'first-person point of view through his eyes', 'low angle', 'tracking shot alongside him', 'overhead shot', 'extreme close-up detail'],
  songs: {},
};
const folder = slug || 'ronin';
// the newest workflow file of each song (by Spotify id), written by scripts/comfy_film.py
const latest = await getJSON(`comfy/${folder}/latest.json`, {});
document.title = `${list.name} shot list · Sound+Color`;
$('#title').textContent = `${list.name}: shot list`;
$('#lede').textContent = `Prompts for every song, for ComfyUI or any video model. Each song is split into its story beats and then into shots sized to the music. ${shots ? '' : 'This playlist has no hand-written beats yet, so its prompts come from each song\'s scene idea.'}`;
$('#back').href = `./?list=${slug || 'ronin'}`;
$('#upload').href = `https://github.com/${REPO}/upload/${BRANCH}/incoming/${folder}`;
$('#release').href = `https://github.com/${REPO}/releases/new?tag=${folder}&title=${folder}`;
$('#neg').textContent = plan.negative;

const pad = (n) => String(n).padStart(2, '0');
const clock = (s) => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;

list.tracks.forEach((t, i) => {
  const n = i + 1, a = analysis[t.id] || {}, own = plan.songs[t.id], idea = treatments[t.id] || {};
  const bpm = a.bpm || 100, len = (t.ms || 180000) / 1000;
  // a shot lasts 2, 4 or 8 bars: whichever is nearest nine seconds
  const bars = [2, 4, 8].reduce((b, c) => (Math.abs(c * 240 / bpm - 9) < Math.abs(b * 240 / bpm - 9) ? c : b));
  const shotLen = (bars * 240) / bpm;
  const beats = own?.beats || [idea.idea || `${t.title}: the ronin on the road`];
  const count = Math.max(beats.length, Math.round(len / shotLen));
  const style = own?.style || 'in an art style of your choice that fits the song';
  const hatAt = (b) => (Array.isArray(own?.hat) ? own.hat[b] : own?.hat);
  const who = (b) => {
    const parts = [plan.character];
    if (own) parts.push(plan.hat[hatAt(b) ? 1 : 0]);
    const split = Array.isArray(own?.split) ? own.split[b] : own?.split;
    if (split >= 0.3) parts.push(plan.split[0]);
    else if (split > 0) parts.push(plan.split[1]);
    return parts.filter(Boolean).join(', ');
  };

  const box = el('details', 'song');
  box.open = i === 0;
  const sum = el('summary');
  sum.append(el('span', 'n', pad(n)), el('h2', '', t.title), el('span', 'meta', `${t.artist} · ${clock(len)} · ${Math.round(bpm)} bpm · ${count} shots of about ${Math.round(shotLen)} s`));
  const have = clips[t.id]?.length;
  if (have) sum.append(el('span', 'have', `${have} clip${have > 1 ? 's' : ''} uploaded`));
  box.append(sum);
  if (idea.emotion || idea.idea) box.append(el('p', 'meta', [idea.act, idea.emotion].filter(Boolean).join(' · ')));

  const card = (head, when, text) => {
    const c = el('div', 'card'), h = el('header'), left = el('div');
    left.append(el('span', 'file', head));
    if (when) left.append(' ', el('span', 'when', when));
    const b = el('button', '', 'Copy');
    b.type = 'button';
    b.addEventListener('click', () => copy(b, text));
    h.append(left, b);
    c.append(h, el('div', 'text', text));
    return c;
  };

  const film = films.songs?.[t.id];
  if (film) {
    // the same as scripts/comfy_film.py: this song's art style, the man (every song), his world
    const look = film.look || [film.style, `THE MAN: ${film.man || films.man}`,
      ...(films.hat ? [`HIS HAT: ${films.hat}`] : []), ...(films.boots ? [`HIS BOOTS: ${films.boots}`] : [])].join('\n');
    // the whole song in one ComfyUI run: scripts/comfy_film.py writes comfy/<slug>/<song><version>.json and lists the newest in latest.json
    const f = el('div', 'film');
    const a = el('a', 'button', 'Download the ComfyUI workflow');
    const file = latest[t.id] || `${songSlug(t.title)}01.json`;
    a.href = `comfy/${folder}/${file}`;
    a.download = file;
    f.append(el('h3', '', 'The whole song in one Run (ComfyUI, local MiniMax H3)'), a,
      el('p', 'meta', `Put the song's mp3 in ComfyUI's input folder as soundcolor_${folder}_${songSlug(t.title)}.mp3. The workflow makes the reference picture, films every bar-aligned segment with it, and stitches the film over the whole song. Run just its THE PICTURE box first to check the style.`));
    if (films.film_by_mark) {
      const m = el('p', 'meta', 'Once, for every song: put this picture in the input folder too (the red mark on the end card): ');
      const k = el('a', '', films.film_by_mark); k.href = `comfy/${films.film_by_mark}`; k.download = films.film_by_mark; m.append(k); f.append(m);
    }
    box.append(f, card('Reference picture prompt (the workflow makes this first; works in any image model)', '', `${look}\n${film.picture}`),
      card('Look (shared by the picture and every segment)', '', look));
  }

  box.append(card('Reference image (make this still first)', '', `Character reference sheet: ${who(0)}, full body, standing, three-quarter view, plain background. Style: ${style}.`));

  let k = 0;
  beats.forEach((beat, b) => {
    // shots per beat: spread evenly, the last beats taking any remainder
    const from = Math.round((b * count) / beats.length), to = Math.round(((b + 1) * count) / beats.length);
    const group = [];
    const head = el('div', 'beat');
    head.append(el('h3', '', `Beat ${b + 1} of ${beats.length}`));
    const all = el('button', '', 'Copy beat for multi-shot');
    all.type = 'button';
    head.append(all);
    box.append(head);
    for (let s = from; s < to; s++, k++) {
      const cam = s === from ? plan.cameras[0] : plan.cameras[1 + ((s + b) % (plan.cameras.length - 1))];
      const dark = /white-eyed|silhouette|shapes/i.test(beat) && plan.demons ? ` The shapes: ${plan.demons}.` : '';
      const text = `${cam[0].toUpperCase() + cam.slice(1)}. ${beat}. He is ${who(b)}.${dark} Style: ${style}. Smooth continuous motion, 16:9, no text.`;
      const start = Math.round((s * len) / count), end = Math.round(((s + 1) * len) / count);
      box.append(card(`${pad(n)}-${pad(s + 1)}.mp4`, `${clock(start)} to ${clock(end)}`, text));
      group.push(`Shot ${s - from + 1}: ${text}`);
    }
    all.addEventListener('click', () => copy(all, group.join('\n\n')));
  });
  $('#songs').append(box);
});

$('[data-copy="neg"]').addEventListener('click', (e) => copy(e.target, plan.negative));

async function copy(button, text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = el('textarea');
    t.value = text;
    document.body.append(t);
    t.select();
    document.execCommand('copy');
    t.remove();
  }
  button.classList.add('done');
  const was = button.textContent;
  button.textContent = 'Copied';
  setTimeout(() => { button.classList.remove('done'); button.textContent = was; }, 1400);
}
