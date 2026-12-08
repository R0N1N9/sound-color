// Dev tool: rebuilds scripts/comfy/h3_film_seed.json. Needs a local ComfyUI on port 8199 and Playwright.
// Builds the parts graph the full-song generator clones: the official MiniMax H3
// reference-to-video template, rewired into (shared parts) + reference picture + two segments.
// Every node carries properties.sc = its role. Needs a running ComfyUI (port 8199).
//   node build_seed.js <template.json> <out seed.json>
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [tplFile, outFile] = process.argv.slice(2);
  const template = JSON.parse(fs.readFileSync(tplFile, 'utf8'));
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('http://127.0.0.1:8199/');
  await page.waitForFunction(() => window.app?.graph && window.LiteGraph, null, { timeout: 90000 });
  await page.waitForTimeout(2500);
  const res = await page.evaluate(async ({ template }) => {
    const app = window.app, LG = window.LiteGraph;
    await app.loadGraphData(structuredClone(template), true, true, 'seed');
    const g = app.graph, N = (id) => g.getNodeById(id);
    const role = (n, r, title) => { n.properties.sc = r; if (title) n.title = title; return n; };
    const add = (type, r, title, pos = [0, 0]) => { const n = LG.createNode(type); g.add(n); n.pos = pos; return role(n, r, title); };
    const slot = (n, name) => { const i = n.inputs.findIndex((x) => x.name === name); if (i < 0) throw new Error(`${n.type} has no input ${name}: ${n.inputs.map((x) => x.name)}`); return i; };
    const wire = (a, out, bn, name) => a.connect(out, bn, slot(bn, name));
    const setw = (n, name, v) => { const w = n.widgets.find((w) => w.name === name); if (!w) throw new Error(`${n.type} has no widget ${name}`); w.value = v; };
    // drop what the full-song film does not use
    for (const id of [116, 140, 131, 132, 139, 121]) g.remove(N(id));
    // shared parts from the template
    const roles = { 127: 'unet', 128: 'clip', 119: 'vae', 120: 'audio_vae', 145: 'lora', 141: 'model', 142: 'steps', 143: 'steps_full', 144: 'steps_turbo', 146: 'turbo', 123: 'sampler', 124: 'scheduler', 129: 'noise', 115: 'size', 117: 'model_note' };
    for (const [id, r] of Object.entries(roles)) role(N(+id), r);
    N(146).widgets[0].value = true;
    role(N(129), 'noise', 'Seed for the film (randomize = new film every run)');
    role(N(115), 'size', 'Film size (0.4 megapixels = 864x480)');
    // the song and the texts
    const song = add('LoadAudio', 'song', 'THE SONG (the whole mp3)');
    const look = role(N(138), 'look', 'LOOK: art style, the man, the world (used by the picture and every segment)');
    const keep = add('PrimitiveStringMultiline', 'keep', 'KEEP: ties every segment to the picture and the music');
    const pre = add('StringConcatenate', 'seg_pre', 'look + keep');
    setw(pre, 'delimiter', '\n'); wire(look, 0, pre, 'string_a'); wire(keep, 0, pre, 'string_b');
    // the reference picture: H3 itself, 5 frames, no references, first frame kept
    const picText = add('PrimitiveStringMultiline', 'pic_text', 'PICTURE: what the reference picture shows');
    const picPrompt = add('StringConcatenate', 'pic_prompt', 'look + picture');
    setw(picPrompt, 'delimiter', '\n'); wire(look, 0, picPrompt, 'string_a'); wire(picText, 0, picPrompt, 'string_b');
    const h3 = N(136);
    const picH3 = role(h3.clone(), 'pic_h3', 'Picture: MiniMax H3 (5 frames)'); g.add(picH3);
    wire(N(128), 0, picH3, 'clip'); wire(N(119), 0, picH3, 'vae'); wire(N(120), 0, picH3, 'audio_vae');
    wire(picPrompt, 0, picH3, 'prompt');
    setw(picH3, 'width', 1344); setw(picH3, 'height', 768); setw(picH3, 'length', 5);
    const picNoise = add('RandomNoise', 'pic_noise', 'Picture seed (fixed: change the number for a new picture)');
    picNoise.widgets[0].value = 20261208; picNoise.widgets[1].value = 'fixed';
    const picGuider = add('BasicGuider', 'pic_guider'); wire(N(141), 0, picGuider, 'model'); wire(picH3, 0, picGuider, 'conditioning');
    const picSampler = add('SamplerCustomAdvanced', 'pic_sampler');
    wire(picNoise, 0, picSampler, 'noise'); wire(picGuider, 0, picSampler, 'guider'); wire(N(123), 0, picSampler, 'sampler');
    wire(N(124), 0, picSampler, 'sigmas'); wire(picH3, 1, picSampler, 'latent_image');
    const picDecode = add('VAEDecode', 'pic_decode'); wire(picSampler, 0, picDecode, 'samples'); wire(N(119), 0, picDecode, 'vae');
    const picFirst = add('ImageFromBatch', 'pic_first', 'Picture: first frame'); wire(picDecode, 0, picFirst, 'image');
    setw(picFirst, 'batch_index', 0); setw(picFirst, 'length', 1);
    const picSave = add('SaveImage', 'pic_save', 'THE PICTURE (check it before the long run)'); wire(picFirst, 0, picSave, 'images');
    const own = role(N(137), 'own_picture', 'Your own picture (used only when "Make the picture here" is false)');
    const makePic = add('PrimitiveBoolean', 'make_picture', 'Make the picture here (false = use your own picture)');
    makePic.widgets[0].value = true;
    const picSwitch = add('ComfySwitchNode', 'picture', 'Picture used by every segment');
    wire(makePic, 0, picSwitch, 'switch'); wire(own, 0, picSwitch, 'on_false'); wire(picFirst, 0, picSwitch, 'on_true');
    // segment 0: the template's own chain
    const s0 = { h3, guider: N(126), sampler: N(125), decode: N(122), video: N(130), save: N(92) };
    const text0 = add('PrimitiveStringMultiline', 'seg.text');
    const prompt0 = add('StringConcatenate', 'seg.prompt'); setw(prompt0, 'delimiter', '\n');
    wire(pre, 0, prompt0, 'string_a'); wire(text0, 0, prompt0, 'string_b'); wire(prompt0, 0, h3, 'prompt');
    const aud0 = add('TrimAudioDuration', 'seg.audio'); wire(song, 0, aud0, 'audio');
    // the template's picture slots: one picture now
    const ri0 = slot(h3, 'ref_images.ref_image_0'); h3.disconnectInput(ri0); wire(picSwitch, 0, h3, 'ref_images.ref_image_0');
    wire(aud0, 0, h3, 'ref_audios.ref_audio_0');
    const len = slot(h3, 'length'); h3.disconnectInput(len);
    for (const [r, n] of Object.entries(s0)) role(n, 'seg.' + r);
    const trim0 = add('Video Slice', 'seg.trim'); wire(s0.video, 0, trim0, 'video');
    s0.save.disconnectInput(0); wire(trim0, 0, s0.save, 'video');
    // segment 1: everything of segment 0, plus the gate and the stitch
    const seg0 = [text0, prompt0, aud0, ...Object.values(s0), trim0];
    const map = new Map();
    for (const n of seg0) { const c = n.clone(); g.add(c); c.properties.sc = n.properties.sc; c.pos = [n.pos[0], n.pos[1] + 2000]; map.set(n, c); }
    const link = (id) => g.links[id] ?? g.links.get?.(id);
    for (const n of seg0) for (const inp of n.inputs ?? []) {
      if (inp.link == null) continue;
      const l = link(inp.link), o = g.getNodeById(l.origin_id);
      wire(map.get(o) ?? o, l.origin_slot, map.get(n), inp.name);
    }
    const s1 = (n) => map.get(n);
    const not1 = add('ComfyNotNode', 'seg.not'); wire(trim0, 0, not1, 'value');
    const gate1 = add('ComfySwitchNode', 'seg.gate', 'wait for the previous segment');
    wire(not1, 0, gate1, 'switch'); wire(s1(prompt0), 0, gate1, 'on_false'); wire(s1(prompt0), 0, gate1, 'on_true');
    wire(gate1, 0, s1(h3), 'prompt');
    const cat1 = add('ConcatenateVideo', 'seg.cat'); wire(trim0, 0, cat1, 'videos.video0');
    const free = cat1.inputs.findIndex((i) => i.type === 'VIDEO' && i.link == null); s1(trim0).connect(0, cat1, free);
    wire(song, 0, cat1, 'complete_audio');
    const fin = add('SaveVideo', 'final', 'THE FILM (whole song)'); wire(cat1, 0, fin, 'video');
    const note = add('MarkdownNote', 'note', 'Sound+Color'); note.size = [700, 420];
    g.setDirtyCanvas(true, true);
    const wf = g.serialize();
    const { output } = await app.graphToPrompt();
    const v = await (await fetch('/prompt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: output, client_id: 'seed' }) })).json();
    const probs = []; for (const e of Object.values(v.node_errors || {})) for (const x of e.errors) probs.push(`${e.class_type}: ${x.message} ${x.details || ''}`);
    return { wf, probs: [...new Set(probs)], n: Object.keys(output).length };
  }, { template });
  fs.writeFileSync(outFile, JSON.stringify(res.wf, null, 1));
  console.log(res.n, 'nodes'); console.log(res.probs.join('\n')); console.log(errs.join(' | ') || 'no page errors');
  await b.close();
})();
