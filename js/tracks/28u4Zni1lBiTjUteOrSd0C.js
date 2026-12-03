// XO — JayO. Affection given freely by someone who stays their own person:
// light, sure of itself, unbothered.
// STYLE: a dot-matrix printout. Every frame is struck onto fan-fold paper by a
// nine-pin head, row by row, with tractor holes down the sides.
// STORY: the ronin drives with nowhere to be, meets someone on the road, they
// play noughts and crosses in the dust, and the ronin keeps one photograph.
//   0 a heart printed line by line (title)      1 first person: hands on the wheel, the road ahead
//   2 the SUV small on the long road            3 X and O traded in the dust with someone new
//   4 first person: through the viewfinder, flash   5 the sheet torn off: a heart with two small figures
import { rnd, smooth, lerp, cut, walker, suv, shooter, TAU } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const BW = 168, BH = 94; // the print grid: one dot per cell
let buf = null;

function heart(x, cx, cy, r) {
  x.beginPath();
  x.moveTo(cx, cy + r * 0.9);
  x.bezierCurveTo(cx - r * 1.6, cy - r * 0.2, cx - r * 0.7, cy - r * 1.3, cx, cy - r * 0.45);
  x.bezierCurveTo(cx + r * 0.7, cy - r * 1.3, cx + r * 1.6, cy - r * 0.2, cx, cy + r * 0.9);
  x.fill();
}

export default {
  kind: '2d',
  look: { fg: '#111111', accent: '#1a1a1a', scrim: '#efeee6' },
  style: { fps: 10, overlay: 'paper', grade: 'contrast(1.1)', type: 'mono' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Hands on the wheel. Nowhere you have to be.' },
    { at: 0.32, until: 0.47, text: 'You go where you like, and like where you go.' },
    { at: 0.48, until: 0.63, text: 'Someone plays the game back. X, then O.' },
    { at: 0.64, until: 0.81, text: 'Hold still. This one is worth keeping.' },
    { at: 0.84, until: 0.97, text: 'Love handed out freely is still yours.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const { i: shot, u } = cut(p, MARKS);
    if (!buf) {
      buf = document.createElement('canvas');
      buf.width = BW;
      buf.height = BH;
    }
    const x = buf.getContext('2d', { willReadFrequently: true });
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#000';
    x.fillRect(0, 0, BW, BH);
    x.fillStyle = '#fff';
    x.strokeStyle = '#fff';
    x.lineCap = 'round';
    let flash = 0;

    if (shot === 0) heart(x, BW / 2, BH * 0.5, 26 + 3 * beat);

    if (shot === 1) {
      // the road through the windscreen, the dash, the wheel, two hands
      x.lineWidth = 1.5;
      const hz = BH * 0.42, sway = Math.sin(t * 0.7) * 6;
      x.beginPath(); x.moveTo(0, hz); x.lineTo(BW, hz); x.stroke();
      x.beginPath(); x.moveTo(BW / 2 + sway, hz); x.lineTo(BW * 0.05, BH); x.moveTo(BW / 2 + sway, hz); x.lineTo(BW * 0.95, BH); x.stroke();
      for (let k = 0; k < 6; k++) {
        const z = ((k / 6 + t * 0.6) % 1), y = hz + (BH - hz) * z * z;
        x.fillRect(BW / 2 + sway * (1 - z * z) - 0.5 - z * 2, y, 1 + z * 4, 1 + z * 5);
      }
      // telegraph poles going by
      for (let k = 0; k < 3; k++) {
        const z = (k / 3 + t * 0.35) % 1, px = BW / 2 + sway + (BW * 0.9) * z * z;
        x.fillRect(px, hz - 34 * z * z, 1 + z * 2, 34 * z * z + 2);
      }
      x.fillStyle = '#000';
      x.fillRect(0, BH * 0.72, BW, BH);
      x.fillStyle = '#fff';
      x.fillRect(0, BH * 0.72, BW, 1.5); // the top of the dash
      x.lineWidth = 6;
      x.beginPath(); x.arc(BW / 2, BH * 1.18, 42, Math.PI * 1.12, Math.PI * 1.88); x.stroke();
      x.lineWidth = 3;
      x.beginPath(); x.moveTo(BW / 2, BH * 1.18); x.lineTo(BW / 2, BH * 0.86); x.stroke();
      // hands, tapping the wheel on the beat
      for (const sd of [-1, 1]) {
        const hx = BW / 2 + sd * 34, hy = BH * 0.8 - (sd > 0 ? beat * 2 : 0);
        x.beginPath(); x.ellipse(hx, hy, 6, 4.5, sd * 0.5, 0, TAU); x.fill();
      }
      x.fillRect(BW - 26, BH * 0.08, 20, 7); // the mirror
    }

    if (shot === 2) {
      // third person: the SUV tiny on a road that runs to the edge of the sheet
      x.lineWidth = 1;
      x.beginPath(); x.moveTo(0, BH * 0.7); x.lineTo(BW, BH * 0.7); x.stroke();
      for (let k = 0; k < 9; k++) x.fillRect(((k * 26 - t * 30) % (BW + 26) + BW + 26) % (BW + 26) - 13, BH * 0.78, 10, 1);
      for (let k = 0; k < 5; k++) { // hills printed in outline
        x.beginPath(); x.arc(k * 44 + 10, BH * 0.7, 18 + rnd(k, 2) * 14, Math.PI, 0); x.stroke();
      }
      suv(x, lerp(BW * 0.2, BW * 0.75, u), BH * 0.72, 3, '#fff', { glass: '#000', spin: t * 8, lights: 1 });
      heart(x, BW * 0.85, BH * 0.22, 6);
    }

    if (shot === 3) {
      // a grid scratched in the dust; X and O traded on the beat
      const gx = BW / 2, gy = BH * 0.42, c = 13;
      x.lineWidth = 1.5;
      for (const k of [-0.5, 0.5]) {
        x.beginPath(); x.moveTo(gx + k * c, gy - 1.5 * c); x.lineTo(gx + k * c, gy + 1.5 * c); x.stroke();
        x.beginPath(); x.moveTo(gx - 1.5 * c, gy + k * c); x.lineTo(gx + 1.5 * c, gy + k * c); x.stroke();
      }
      const moves = Math.min(9, Math.floor(u * 11));
      const order = [4, 0, 8, 2, 6, 1, 7, 3, 5];
      for (let m = 0; m < moves; m++) {
        const cell = order[m], cx = gx + ((cell % 3) - 1) * c, cy = gy + (Math.floor(cell / 3) - 1) * c;
        if (m % 2 === 0) { x.beginPath(); x.moveTo(cx - 4, cy - 4); x.lineTo(cx + 4, cy + 4); x.moveTo(cx + 4, cy - 4); x.lineTo(cx - 4, cy + 4); x.stroke(); }
        else { x.beginPath(); x.arc(cx, cy, 4.2, 0, TAU); x.stroke(); }
      }
      walker(x, BW * 0.2, BH * 0.9, 7, '#fff');
      walker(x, BW * 0.8, BH * 0.9 - Math.abs(Math.sin(bar * Math.PI)) * 2, 6.5, '#fff');
    }

    if (shot === 4) {
      // first person: the viewfinder, the other one in frame, then the flash
      const click = smooth(0.55, 0.6, u) * (1 - smooth(0.6, 0.75, u));
      flash = click;
      walker(x, BW / 2 + Math.sin(t * 0.8) * 3, BH * 0.86, 13, '#fff');
      x.lineWidth = 1.5;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const ex = BW / 2 + sx * 62, ey = BH / 2 + sy * 36;
        x.beginPath(); x.moveTo(ex, ey - sy * 9); x.lineTo(ex, ey); x.lineTo(ex - sx * 12, ey); x.stroke();
      }
      x.beginPath(); x.arc(BW / 2, BH / 2, 4, 0, TAU); x.stroke();
      x.fillRect(BW / 2 - 9, BH / 2, 5, 1); x.fillRect(BW / 2 + 5, BH / 2, 5, 1);
      if (flash > 0) { x.globalAlpha = flash; x.fillRect(0, 0, BW, BH); x.globalAlpha = 1; }
    }

    if (shot === 5) {
      // the keepsake: a heart with two small figures inside it, the SUV waiting
      heart(x, BW / 2, BH * 0.48, 30);
      x.fillStyle = '#000';
      heart(x, BW / 2, BH * 0.48, 26);
      x.fillStyle = '#fff';
      walker(x, BW / 2 - 7, BH * 0.62, 4.2, '#fff');
      walker(x, BW / 2 + 7, BH * 0.62, 4, '#fff');
      suv(x, BW * 0.82, BH * 0.9, 2.6, '#fff', { glass: '#000', dir: -1 });
      shooter(x, BW * 0.16, BH * 0.9, 4, '#fff', { dir: 1 });
    }

    // ---------- strike it onto paper ----------
    const img = x.getImageData(0, 0, BW, BH).data;
    const tear = shot === 5 ? smooth(0.5, 1, u) : 0;
    ctx.fillStyle = '#efeee6';
    ctx.fillRect(0, 0, w, h);
    // green-bar stripes of fan-fold paper
    const rowH = h / 12;
    ctx.fillStyle = 'rgb(160 200 160 / 0.18)';
    for (let r = 0; r < 12; r += 2) ctx.fillRect(0, r * rowH, w, rowH);
    // tractor-feed holes, scrolling as the paper advances
    const margin = Math.max(18, w * 0.035), feed = (p * 40 * h) % (h / 16);
    ctx.fillStyle = '#c9c7bd';
    for (let k = -1; k < 18; k++) for (const hx of [margin / 2, w - margin / 2]) {
      ctx.beginPath(); ctx.arc(hx, k * (h / 16) + feed, margin * 0.18, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#d8d6cc';
    ctx.fillRect(margin, 0, 1, h);
    ctx.fillRect(w - margin, 0, 1, h);

    // the head strikes row by row: the first moments of each shot print in
    const printed = shot === 0 ? smooth(0.05, 0.85, u) : smooth(0, 0.25, u);
    const lastRow = Math.floor(printed * BH);
    const cw = (w - margin * 2) / BW, ch = h / BH, dr = Math.min(cw, ch) * 0.5;
    ctx.fillStyle = '#141414';
    ctx.save();
    if (tear > 0) { ctx.translate(0, -tear * h * 0.04); ctx.rotate(-tear * 0.02); }
    for (let r = 0; r < lastRow; r++) {
      const jog = (rnd(r, Math.floor(t * 10)) - 0.5) * cw * 0.25; // the head never quite lines up
      for (let c = 0; c < BW; c++) {
        const v = img[(r * BW + c) * 4] / 255;
        if (v < 0.25) continue;
        ctx.beginPath();
        ctx.arc(margin + (c + 0.5) * cw + jog, (r + 0.5) * ch, dr * (0.55 + 0.45 * v), 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
    // the print head itself, riding just below the last row
    if (printed < 1) {
      ctx.fillStyle = 'rgb(30 30 30 / 0.85)';
      const hx = margin + ((t * 2.6) % 1) * (w - margin * 2);
      ctx.fillRect(hx - cw * 3, lastRow * ch - ch * 0.5, cw * 6, ch * 2.4);
    }
    if (flash > 0.3) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.6})`; ctx.fillRect(0, 0, w, h); }
    // a perforation line where the sheet tears
    if (tear > 0) {
      ctx.fillStyle = '#9c9a90';
      for (let k = 0; k < w; k += 10) ctx.fillRect(k, h * (1 - 0.06 * tear), 5, 1);
    }
  },
};
