// A film cut from video clips (made in ComfyUI or anywhere else) to the song.
//
// data/clips.json lists each track's clips in story order, with their lengths:
//   { "<spotify id>": [{ "src": "media/<id>/01.mp4", "dur": 9.8 }, ...] }
// scripts/clips.py writes it; see the README, "Video films".
//
// The clips are laid end to end and stretched over the whole song, so one
// long video, a handful of shots or forty of them all fill it. Every cut is
// moved onto the nearest bar line so it lands on the music. A clip plays a
// little faster or slower to fill its slot (0.75x to 1.25x); with too little
// footage for its slot it loops at the slowest speed instead.
//
// The film keeps the captions and look of the track's coded film when it has
// one (base), and draws that film underneath until the first clip has loaded.

const MIN = 0.75, MAX = 1.25;

export function clipFilm(clips, base, { bpm = 100, len = 200, downbeat = 0, fallback: spare } = {}) {
  const beat = 60 / bpm, bar = beat * 4;
  const total = clips.reduce((n, c) => n + (c.dur || 6), 0);
  const scale = len / total;
  // where each clip starts in the song, snapped to bar lines
  const starts = [];
  let run = 0;
  for (const c of clips) {
    starts.push(starts.length ? Math.round((run - downbeat) / bar) * bar + downbeat : 0);
    run += (c.dur || 6) * scale;
  }
  const slot = (t) => {
    let i = 0;
    while (i < starts.length - 1 && t >= starts[i + 1]) i++;
    return i;
  };

  const videos = clips.map((c) => {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'none';
    v.src = c.src;
    return v;
  });
  let lastDraw = 0, lastT = -1, playing = null;
  // a film off screen lets its clips rest
  setInterval(() => {
    if (playing && performance.now() - lastDraw > 400) {
      playing.pause();
      playing = null;
    }
  }, 300);

  const fallback = base?.kind === '2d' ? base.draw : spare;

  return {
    kind: '2d',
    clips: true,
    look: base?.look,
    style: { ...(base?.style || {}), fps: 0, pixel: 0 },
    acts: base?.acts || [],
    runtime: base?.runtime,
    draw(ctx, w, h, f) {
      lastDraw = performance.now();
      const t = Math.max(0, f.t);
      const i = slot(t);
      const v = videos[i], c = clips[i];
      const end = starts[i + 1] ?? len;
      const room = Math.max(0.5, end - starts[i]);
      const dur = c.dur || v.duration || 6;
      const rate = Math.min(MAX, Math.max(MIN, dur / room));
      const local = (t - starts[i]) * rate;
      const want = local % dur; // loops only when there is too little footage

      if (v.preload !== 'auto') v.preload = 'auto';
      const next = videos[i + 1];
      if (next && end - t < 6 && next.preload !== 'auto') { next.preload = 'auto'; next.load(); }

      if (playing && playing !== v) playing.pause();
      playing = v;
      const held = t === lastT; // the reel is paused: hold the frame
      lastT = t;
      if (v.playbackRate !== rate) v.playbackRate = rate;
      if (held) {
        if (!v.paused) v.pause();
        if (Math.abs(v.currentTime - want) > 0.05 && v.readyState >= 1) v.currentTime = want;
      } else {
        if (v.paused) v.play().catch(() => {});
        if (v.readyState >= 1 && Math.abs(v.currentTime - want) > 0.35) v.currentTime = want;
      }

      if (v.readyState >= 2 && v.videoWidth) {
        // fill the frame, cropping whatever overhangs
        const k = Math.max(w / v.videoWidth, h / v.videoHeight);
        const vw = v.videoWidth * k, vh = v.videoHeight * k;
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(v, (w - vw) / 2, (h - vh) / 2, vw, vh);
        // a breath on every beat, so the footage sits on the music like the coded films
        const kick = (base?.style?.kick ?? 0.5) * f.beat * 0.04;
        if (kick > 0.001) {
          ctx.globalAlpha = kick;
          ctx.drawImage(v, (w - vw * 1.03) / 2, (h - vh * 1.03) / 2, vw * 1.03, vh * 1.03);
          ctx.globalAlpha = 1;
        }
      } else if (fallback) {
        fallback(ctx, w, h, f);
      } else {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, h);
      }
    },
  };
}
