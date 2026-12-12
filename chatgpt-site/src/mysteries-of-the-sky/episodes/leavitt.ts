// "The Stars That Measured the Universe". The Leavitt and Hubble portraits, the
// Harvard computers, Leavitt's 1908 and 1912 pages, Hubble's 1923 "VAR!" plate,
// the Hooker telescope and the Hubble/ESO images are real and palette-graded;
// light curves, plates, ladders and maps are schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, globe, sphere, framed, framedPoint, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './leavitt/words.json';
import leavittUrl from './leavitt/leavitt.jpg';
import computersUrl from './leavitt/computers.jpg';
import fig1912Url from './leavitt/fig1912.jpg';
import paperUrl from './leavitt/paper1908.jpg';
import hookerUrl from './leavitt/hooker.jpg';
import hubbleUrl from './leavitt/hubble.jpg';
import smcUrl from './leavitt/smc.jpg';
import rspupUrl from './leavitt/rspup.jpg';
import varUrl from './leavitt/var.jpg';
import m31Url from './leavitt/andromeda-v1.jpg';
import andromedaUrl from './dark-matter/andromeda.jpg';

setTimeline(words as [string, number][]);
const raw = {
  leavitt: load(leavittUrl),
  computers: load(computersUrl),
  fig1912: load(fig1912Url),
  paper: load(paperUrl),
  hooker: load(hookerUrl),
  hubble: load(hubbleUrl),
  smc: load(smcUrl),
  rspup: load(rspupUrl),
  plateVar: load(varUrl),
  m31: load(m31Url),
  andromeda: load(andromedaUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
// Documents keep their paper colours; photographs take the dusk grade.
const paperKeys = new Set(['fig1912', 'paper']);
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['earth', 'sun'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) {
      if (paperKeys.has(k)) {
        const cv = document.createElement('canvas');
        cv.width = img.width;
        cv.height = img.height;
        cv.getContext('2d')!.drawImage(img, 0, 0);
        P[k] = cv;
      } else P[k] = grade(img, false, k === 'plateVar' ? 1.15 : k === 'leavitt' || k === 'hubble' || k === 'computers' ? 1.1 : 1.05);
    }
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const cream = '#e9e2d6',
  plateInk = '#2a1d3a';
/** A Cepheid light curve: quick rise, slow fade. φ in [0,1). */
const lc = (phi: number) => {
  const p = ((phi % 1) + 1) % 1;
  return p < 0.18 ? ease(p, 0, 0.18) : 1 - ((p - 0.18) / 0.82) ** 0.9;
};
function creamPaper(x = -40, y = -40, w = W + 80, h = H + 80) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}
/** A glass photographic plate: a negative, dark star dots on pale glass. */
function glassPlate(x: number, y: number, w: number, h: number, seed: number, n = 220, a = 1, pulse?: { i: number; s: number }) {
  c.save();
  c.globalAlpha *= a;
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#ece6dc');
  g.addColorStop(1, '#d4cabc');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.strokeStyle = '#ffffff88';
  c.lineWidth = 2;
  c.strokeRect(x + 1, y + 1, w - 2, h - 2);
  for (let i = 0; i < n; i++) {
    const px = x + 8 + hash(i * 3 + seed) * (w - 16),
      py = y + 8 + hash(i * 5 + seed + 1) * (h - 16);
    let r = 0.6 + 2.6 * hash(i * 7 + seed + 2) ** 5;
    if (pulse && i === pulse.i) r = pulse.s;
    dot(px, py, r, plateInk);
  }
  c.restore();
}
function plateStar(x: number, y: number, w: number, h: number, seed: number, i: number) {
  return [x + 8 + hash(i * 3 + seed) * (w - 16), y + 8 + hash(i * 5 + seed + 1) * (h - 16)] as [number, number];
}
/** A face-on spiral of dots; returns nothing. */
function disk(cx: number, cy: number, R: number, rot: number, tilt = 1, n = 900, a = 1) {
  lensGlow(cx, cy, R * 0.45, '#ffd9c9', 0.55 * a);
  for (let i = 0; i < n; i++) {
    const r = 0.05 + 0.95 * hash(i) ** 0.75,
      arm = i % 2,
      ang = arm * Math.PI + Math.log(r + 0.05) * 2.6 + rot + (hash(i + 9) - 0.5) * 0.7;
    const x = Math.cos(ang) * r * R,
      y = Math.sin(ang) * r * R * tilt;
    c.globalAlpha = a * (0.3 + 0.5 * hash(i + 4));
    dot(cx + x, cy + y, 0.7 + 1.3 * hash(i + 3) * (1 - r * 0.4), hash(i + 5) > 0.8 ? '#ffd9c9' : '#d6d0ff');
  }
  c.globalAlpha = 1;
}
function axes(x0: number, y0: number, x1: number, y1: number, xl: string, yl: string, a = 1) {
  c.save();
  c.globalAlpha *= a;
  line([[x0, y0], [x1, y0]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  c.restore();
  label(xl, x1, y0 + 36, a, 18, muted, 'right');
  label(yl, x0 - 6, y1 - 16, a, 18, muted);
}
function glowStar(x: number, y: number, r: number, b: number, col = '#ffe1cf') {
  lensGlow(x, y, r * (2 + 3 * b), col, 0.25 + 0.55 * b);
  dot(x, y, r * (0.6 + 0.6 * b), '#fff4ea');
}

// ── 01 Opening: the plate on cream, overtaken by graded tiles ────────────
function openPlate(t: number, g: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.plateVar, 820, 360, 600, 600, 1.04 + 0.03 * t, 0.5, 0.45);
  label('Mount Wilson · 6 October 1923', 110, 600, ease(t, 0.5, 1.5), 22, plateInk);
  const size = W / 16,
    fill = ease(t, 1.2, 4.5) * 0.3 + ease(t, 5, 9) * 0.7;
  for (let i = 0; i < 16 * 9; i++) {
    const a2 = hash(i * 3 + 11),
      kind = hash(i * 7 + 5);
    if (a2 > fill) continue;
    const qx = (i % 16) * size,
      qy = Math.floor(i / 16) * size,
      s = size * (0.55 + 0.45 * clamp((fill - a2) * 8));
    c.save();
    c.beginPath();
    c.rect(qx + (size - s) / 2, qy + (size - s) / 2, s, s);
    c.clip();
    cover(kind < 0.3 ? P.m31 : kind < 0.55 ? P.smc : kind < 0.8 ? P.rspup : P.andromeda, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  void g;
}
function varPlate(t: number, g: number) {
  dusk(g, 0.4);
  const z = 1.0 + 0.02 * t;
  framed(P.plateVar, 500, 360, 700, 700, z, 0.5, 0.4);
  // Hubble's mark: an N for nova, struck out, then VAR!
  const [vx, vy] = framedPoint(P.plateVar, 500, 360, 700, 700, z, 0.5, 0.4, 0.735, 0.15);
  const k = on(t, 'letter n', 1),
    k2 = on(t, 'crossed out', 1);
  c.strokeStyle = coral;
  c.lineWidth = 3;
  c.globalAlpha = k;
  c.beginPath();
  c.arc(vx, vy, 60 + 6 * Math.sin(t * 3), 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('N · nova?', 920, 200, k * (1 - k2 * 0.6), 24, ink);
  label('VAR! · a variable star', 920, 250, k2, 26, coral);
  label('Andromeda nebula · plate H335H', 110, 640, ease(t, 0.5, 1.5), 20, muted);
}
function leavittOpen(t: number, g: number) {
  creamPaper();
  glassPlate(110, 130, 440, 460, 31, 260, 1);
  framed(P.leavitt, 860, 360, 520, 620, 1.04 + 0.02 * t, 0.5, 0.35);
  label('Harvard College Observatory', 110, 640, ease(t, 0.4, 1.4), 22, plateInk);
  void g;
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.smc, 880, 360, 860, 820, 1.1 + 0.015 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  // Cepheids in the cloud keep pulsing behind the title.
  for (let i = 0; i < 7; i++) glowStar(760 + hash(i) * 420, 150 + hash(i + 4) * 420, 3, lc(t / (1.2 + hash(i + 8) * 2) + hash(i)), '#ffd9c9');
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Stars That', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('Measured the Universe', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
}

// ── 02 A library of glass ─────────────────────────────────────────────────
function plateLibrary(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 80, 4, 1);
  // Plates slide in from the telescopes and stack up, one comes forward.
  for (let i = 0; i < 9; i++) {
    const k = ease(t, 0.3 + i * 0.35, 1.3 + i * 0.35);
    const x = mix(W + 200, 120 + (i % 3) * 120, k),
      y = 140 + Math.floor(i / 3) * 40 + (i % 3) * 14;
    c.save();
    c.translate(x, y);
    c.transform(1, 0.05, -0.25, 1, 0, 0);
    glassPlate(0, 0, 240, 180, i * 13, 90, 0.92);
    c.restore();
  }
  const f = on(t, 'thousands of stars', 1.5);
  const zoom = mix(0.6, 1, f);
  c.save();
  c.translate(860, 380);
  c.scale(zoom, zoom);
  glassPlate(-260, -200, 520, 400, 7, Math.round(mix(120, 900, f)), ease(t, 1, 2));
  c.restore();
  label('glass photographic plates', 860, 640, on(t, 'exposed glass plates', 1), 24, ink, 'center');
  label('thousands of stars per plate', 860, 120, f, 22, muted, 'center');
}
const computersPhoto = photoShot(() => P.computers, 0.5, 0.45, 'Harvard Observatory computers, 1913', 1.02, 0.025);

// ── 03 Henrietta Leavitt ──────────────────────────────────────────────────
function leavittPhoto(t: number, g: number) {
  dusk(g, 0.6);
  framed(P.leavitt, 820, 360, 620, 660, 1.03 + 0.02 * t, 0.5, 0.35);
  label('Henrietta Swan Leavitt', 100, 520, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
  label('volunteer from 1895', 102, 566, on(t, 'as a volunteer', 1), 22, muted);
  label('≈ 30 cents an hour', 102, 604, on(t, '30 cents', 1), 24, lime);
}
function blinkCompare(t: number, g: number) {
  dusk(g, 0.4);
  const merge = on(t, 'one plate over another', 2.5);
  const xL = mix(150, 380, merge),
    xR = mix(730, 380, merge);
  const s = 1 + 3.2 * lc(t / 2.4);
  glassPlate(xL, 150, 520, 400, 21, 240, 1);
  c.save();
  c.globalAlpha = mix(1, 0.55, merge);
  glassPlate(xR, 150, 520, 400, 21, 240, 1, { i: 37, s });
  c.restore();
  const [sx, sy] = plateStar(xR, 150, 520, 400, 21, 37);
  const found = on(t, 'grown or shrunk', 1);
  c.strokeStyle = coral;
  c.lineWidth = 3;
  c.globalAlpha = found;
  c.beginPath();
  c.arc(sx, sy, 22, 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('night 1', xL + 10, 130, 1 - merge, 20, muted);
  label('night 2', xR + 10, 130, 1 - merge, 20, muted);
  label('a star that changed', sx + 34, sy - 26, found, 22, coral);
}

// ── 04 Two clouds in the south ────────────────────────────────────────────
function southSky(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#14123a', '#3b2448', '#7a4152']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 220, 11, 1);
  // The Milky Way band.
  for (let i = 0; i < 70; i++) {
    const u = i / 69;
    lensGlow(mix(-60, W + 60, u), mix(560, 40, u) + 30 * Math.sin(u * 9), 70 + 40 * hash(i), i % 3 ? '#6d5fc4' : '#b073c4', 0.16);
  }
  const k = on(t, 'two hazy patches', 1.5);
  for (const [x, y, r, n] of [[360, 250, 90, 'Large Magellanic Cloud'], [600, 180, 55, 'Small Magellanic Cloud']] as [number, number, number, string][]) {
    lensGlow(x, y, r * 1.6, '#d6d0ff', 0.4 * k);
    for (let i = 0; i < 90; i++) dot(x + (hash(i + x) - 0.5) * r * 1.6, y + (hash(i + y) - 0.5) * r, 0.8, '#efe8ff');
    label(n, x, y + r + 26, on(t, n === 'Large Magellanic Cloud' ? 'large and' : 'small magellanic', 1), 20, ink, 'center');
  }
  // El Misti above Arequipa.
  c.fillStyle = '#0b0918';
  c.beginPath();
  c.moveTo(-40, H + 40);
  c.lineTo(-40, 600);
  c.lineTo(500, 610);
  c.lineTo(820, 430);
  c.lineTo(900, 425);
  c.lineTo(1180, 600);
  c.lineTo(W + 40, 610);
  c.lineTo(W + 40, H + 40);
  c.fill();
  label('Arequipa, Peru', 860, 680, on(t, 'arequipa', 1), 22, muted, 'center');
}
const smcPhoto = photoShot(() => P.smc, 0.55, 0.5, 'Small Magellanic Cloud · ESO/VISTA', 1.1, 0.035);
function paper1908(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.paper, 420, 360, 470, 620, 1.0 + 0.02 * t, 0.5, 0.1);
  const n = Math.round(1777 * ease(t, cue('1777') - 0.4, cue('1777') + 1.6));
  label(n.toLocaleString('en-US'), 900, 330, on(t, '1777', 0.5), 96, lime, 'center', 'title');
  label('variable stars in the two clouds', 900, 390, on(t, '1777', 1), 24, ink, 'center');
  label('Annals of Harvard College Observatory, 1908', 900, 440, ease(t, 0.5, 1.5), 18, muted, 'center');
}

// ── 05 Sixteen stars, then sorted ─────────────────────────────────────────
const sixteen = Array.from({ length: 16 }, (_, i) => {
  const p = 1.25 * Math.pow(10, (hash(i + 40) * 2.0)); // 1.25 to ~125 days
  return { p, b: Math.log10(p) / 2.1 };
}).sort((a, b) => a.p - b.p);
function sixteenPulse(t: number, g: number, forced = false) {
  dusk(g, 0.4);
  stars(g, 60, 2, 1);
  const sort = forced ? 1 : on(t, 'brighter variables', 2.5);
  const order = sixteen.map((_, i) => i).sort((a, b) => hash(a + 3) - hash(b + 3));
  sixteen.forEach((s, i) => {
    const gi = order.indexOf(i);
    const gx = 300 + (gi % 4) * 230,
      gy = 140 + Math.floor(gi / 4) * 130;
    const lx = 150 + i * 66,
      ly = 520 - s.b * 300;
    const x = mix(gx, lx, sort),
      y = mix(gy, ly, sort);
    const beat = lc(t / (0.8 + Math.log10(s.p) * 1.1) + hash(i));
    glowStar(x, y, 2 + 4 * s.b, 0.4 + 0.6 * beat * (0.4 + s.b));
    label(s.p < 10 ? s.p.toFixed(1) + ' d' : Math.round(s.p) + ' d', x, y + 44, ease(t, 1, 2), 15, muted, 'center');
  });
  axes(120, 600, 1180, 150, 'longer period →', 'brighter', sort);
}
function quote(t: number) {
  creamPaper();
  glassPlate(820, 150, 340, 420, 5, 200, 0.85);
  const a = ease(t, 0.3, 1.5);
  text('“It is worthy of notice that', 110, 270, 40, plateInk, 'left', 'italic');
  c.globalAlpha = a;
  text('… the brighter variables', 110, 340, 40, plateInk, 'left', 'italic');
  text('have the longer periods.”', 110, 410, 40, plateInk, 'left', 'italic');
  c.globalAlpha = 1;
  label('H. S. Leavitt, 1908', 112, 480, ease(t, 1, 2), 22, '#5a4a6a');
}

// ── 22 Folding the light ──────────────────────────────────────────────────
const obs = Array.from({ length: 46 }, (_, i) => {
  const day = hash(i + 70) * 320;
  return { day, m: lc(day / 5.37) + (hash(i + 90) - 0.5) * 0.08 };
});
function foldDemo(t: number, g: number) {
  dusk(g, 0.35);
  const x0 = 180,
    y0 = 560,
    x1 = 1100,
    y1 = 170;
  const wrong = on(t, 'guess a period', 1.6) * (1 - on(t, 'right one', 0.01)),
    right = on(t, 'right one', 1.8);
  axes(x0, y0, x1, y1, right + wrong > 0.5 ? 'phase within one cycle →' : 'date of plate (days) →', 'brightness', 1);
  obs.forEach((o, i) => {
    const xd = mix(x0, x1, o.day / 320);
    const pw = (o.day / 4.1) % 1,
      pr = (o.day / 5.37) % 1;
    const xw = mix(x0, x1, pw),
      yw = y0 - 40 - 300 * (lc(o.day / 5.37) * 0.5 + hash(i) * 0.5);
    const xr = mix(x0, x1, pr),
      yr = y0 - 40 - 300 * o.m;
    const yd = y0 - 40 - 300 * o.m;
    const x = right > 0 ? mix(xw, xr, right) : mix(xd, xw, wrong),
      y = right > 0 ? mix(yw, yr, right) : mix(yd, yw, wrong);
    const a = ease(t, 0.2 + i * 0.04, 0.6 + i * 0.04);
    lensGlow(x, y, 12, right > 0.5 ? '#ffd9c9' : '#d6d0ff', 0.6 * a);
    dot(x, y, 3.2, right > 0.5 ? blush : '#d6d0ff');
  });
  if (right > 0.6) line(path((u) => [mix(x0, x1, u), y0 - 40 - 300 * lc(u)], 120), coral, 2.5);
  label('guess: 4.1 days · scatter', 1100, 130, wrong * (1 - right), 22, ink, 'right');
  label('period: 5.37 days', 1100, 130, right, 24, lime, 'right');
  label('quick rise, slow fade', 640, 640, on(t, 'quick rise', 1), 22, ink, 'center');
}

// ── 06 The law of 1912 ────────────────────────────────────────────────────
function fig1912(t: number, g: number) {
  creamPaper();
  framed(P.fig1912, 640, 330, 1040, 517, 1.0 + 0.015 * t, 0.5, 0.5);
  label('Harvard College Observatory Circular 173, 1912', 640, 640, ease(t, 0.4, 1.4), 22, plateInk, 'center');
  void g;
}
const law = Array.from({ length: 25 }, (_, i) => {
  const lp = 0.1 + (i / 24) * 2.0 + (hash(i + 5) - 0.5) * 0.08;
  return { lp, m: 0.12 + 0.8 * (lp / 2.1) + (hash(i + 30) - 0.5) * 0.06 };
});
function lawPlot(t: number, g: number) {
  dusk(g, 0.35);
  const x0 = 200,
    y0 = 580,
    x1 = 1100,
    y1 = 160;
  const k = on(t, 'logarithm', 2);
  axes(x0, y0, x1, y1, k > 0.5 ? 'log of period →' : 'period (days) →', 'brightness', 1);
  law.forEach((s, i) => {
    const xLin = mix(x0, x1, Math.pow(10, s.lp) / 130),
      xLog = mix(x0, x1, s.lp / 2.2);
    const x = mix(xLin, xLog, k),
      y = mix(y0, y1, s.m);
    const a = ease(t, 0.2 + i * 0.05, 0.6 + i * 0.05);
    lensGlow(x, y, 14, '#ffd9c9', 0.5 * a);
    dot(x, y, 4, blush);
  });
  if (k > 0.5) {
    c.globalAlpha = ease(k, 0.5, 1);
    line([[mix(x0, x1, 0.05), mix(y0, y1, 0.12 + 0.8 * 0.1 / 2.1)], [mix(x0, x1, 0.98), mix(y0, y1, 0.12 + 0.8 * 2.15 / 2.1)]], lime, 2.5);
    c.globalAlpha = 1;
  }
  label('25 stars, Small Magellanic Cloud', 640, 110, ease(t, 0.5, 1.5), 22, muted);
  label('a straight line', 820, 330, on(t, 'straight line', 1), 26, lime);
  label('Leavitt’s law', 820, 380, on(t, 'leavitts law', 1), 30, ink, 'left', 'title');
}

// ── 07 Why the cloud mattered ─────────────────────────────────────────────
function cloudDistance(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 90, 6, 1);
  globe('earth', 150, 380, 46, { lon: g * 0.1 });
  label('us', 150, 460, 1, 20, muted, 'center');
  // The cloud: small compared to its distance.
  lensGlow(1000, 380, 150, '#6d5fc4', 0.4);
  for (let i = 0; i < 160; i++) dot(1000 + (hash(i) - 0.5) * 200, 380 + (hash(i + 3) - 0.5) * 120, 0.9, '#efe8ff');
  c.setLineDash([8, 10]);
  line([[210, 380], [890, 380]], '#c9b9dd66', 1.5);
  c.setLineDash([]);
  label('every star at about the same distance', 560, 350, on(t, 'same distance', 1), 22, ink, 'center');
  const k = on(t, 'looks brighter', 1);
  glowStar(960, 340, 4, 0.6 + 0.4 * lc(t / 3), '#ffd9c9');
  glowStar(1040, 420, 2, 0.5 + 0.3 * lc(t / 1.4 + 0.3), '#d6d0ff');
  label('looks brighter → is brighter', 1000, 520, k, 24, coral, 'center');
}
function distanceCalc(t: number, g: number) {
  dusk(g, 0.35);
  // Rhythm → true power; how bright it looks → distance.
  const beat = lc(t / 2.2);
  glowStar(200, 360, 6, 0.5 + 0.5 * beat, '#ffd9c9');
  label('rhythm: 10 days', 200, 470, ease(t, 0.3, 1.2), 22, lime, 'center');
  arrow(290, 360, 420, 360, '#c9b9dd', 2);
  c.fillStyle = grad(470, 240, 0, 240, [blush, '#b073c4']);
  c.fillRect(470, 240, 60, 240);
  label('true power', 500, 520, ease(t, 0.8, 1.6), 20, ink, 'center');
  const k = on(t, 'how bright it looks', 1.2);
  // Light spreads over growing spheres.
  for (let r = 1; r <= 4; r++) {
    c.strokeStyle = `rgba(255,217,201,${0.35 / r})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(500, 360, r * 90 * k, -0.5, 0.5);
    c.stroke();
  }
  c.fillStyle = grad(850, 420, 0, 60, [blush, '#b073c4']);
  c.fillRect(850, 420, 60, 60 * k);
  label('how bright it looks', 880, 520, k, 20, ink, 'center');
  label('→ distance', 1060, 380, on(t, 'how far away', 1), 34, lime, 'center', 'title');
}

// ── 20 Delta Cephei and Polaris ───────────────────────────────────────────
function cepheus(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 200, 21, 1);
  const pts: [number, number][] = [[520, 160], [430, 300], [470, 460], [640, 460], [660, 300]];
  c.globalAlpha = ease(t, 0.5, 1.5);
  line([...pts, pts[0], pts[4], pts[1]].map((p) => p), '#c9b9dd55', 1.5);
  c.globalAlpha = 1;
  pts.forEach(([x, y]) => glowStar(x, y, 3, 0.7));
  label('Cepheus', 520, 120, ease(t, 0.5, 1.5), 22, muted, 'center', 'caps');
  const d = on(t, 'brighten and fade', 1);
  const b = lc(t / 2.0);
  glowStar(740, 500, 3 + 2 * b * d, 0.4 + 0.6 * b * d, '#ffd9c9');
  label('δ Cephei', 770, 470, d, 24, ink);
  label('5.37 days', 770, 506, on(t, 'five and a third', 1), 24, lime);
  // Mini light curve.
  const k = on(t, 'five and a third', 1.5);
  line(path((u) => [880 + u * 300, 620 - 70 * lc(u * 2 + t * 0)], 80), coral, 2);
  c.globalAlpha = k;
  dot(880 + ((t / 2) % 1) * 150, 620 - 70 * b, 5, blush);
  c.globalAlpha = 1;
  label('John Goodricke, 1784', 110, 640, on(t, 'goodricke', 1), 22, ink);
}
function polaris(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 200, 33, 1);
  const dip: [number, number][] = [[640, 200], [700, 290], [740, 370], [760, 460], [860, 470], [880, 380], [780, 380]];
  line(dip, '#c9b9dd44', 1.5);
  dip.forEach(([x, y], i) => glowStar(x, y, i ? 2 : 3 + 0.5 * lc(t / 1.8), i ? 0.5 : 0.85 + 0.08 * lc(t / 1.8)));
  label('Polaris, the North Star', 680, 190, ease(t, 0.4, 1.2), 24, ink);
  label('a Cepheid · ≈ 4 days · tiny pulses', 680, 226, on(t, 'is a cepheid', 1), 22, lime);
  label('Leavitt’s variables: Cepheids too', 640, 640, on(t, 'cepheids too', 1), 24, ink, 'center');
}

// ── 17 Why they pulse ─────────────────────────────────────────────────────
function pulsingStar(t: number, g: number) {
  dusk(g, 0.3);
  const ph = (t / 4) % 1,
    r = 190 + 40 * Math.sin(ph * tau);
  sphere(520, 370, r, ['#fff4ea', '#ffd9c9', '#f0878f', '#3b2448']);
  // The helium layer, the valve.
  const layer = on(t, 'layer of helium', 1);
  c.strokeStyle = `rgba(169,156,240,${0.8 * layer})`;
  c.lineWidth = 18;
  c.beginPath();
  c.arc(520, 370, r * 0.82, 0, tau);
  c.stroke();
  const squeezed = Math.sin(ph * tau) < 0;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * tau + t * 0.1;
    const inner = r * 0.55,
      outer = squeezed ? r * 0.8 : r * 1.25;
    c.globalAlpha = layer * 0.8;
    arrow(520 + Math.cos(a) * inner, 370 + Math.sin(a) * inner, 520 + Math.cos(a) * outer, 370 + Math.sin(a) * outer, squeezed ? coral : '#ffe1cf', 2);
  }
  c.globalAlpha = 1;
  label('helium layer · the valve', 860, 230, layer, 24, lilac);
  label(squeezed ? 'compressed: heat trapped → pushes out' : 'expanded: heat escapes → falls back', 860, 290, on(t, 'when the star is compressed', 1), 22, ink);
  label('Arthur Eddington', 860, 560, on(t, 'eddington', 1), 22, muted);
}
function sizeCompare(t: number, g: number) {
  dusk(g, 0.3);
  const big = 170 + 25 * Math.sin((t / 5) * tau),
    small = 70 + 10 * Math.sin((t / 1.6) * tau);
  sphere(420, 360, big, ['#fff4ea', '#ffd9c9', '#b073c4', '#2a1532']);
  sphere(930, 380, small, ['#fff4ea', '#d6d0ff', '#6d5fc4', '#1e1f55']);
  label('bigger, brighter, less dense', 420, 600, ease(t, 0.3, 1.2), 22, ink, 'center');
  label('slow pulse · long period', 420, 640, ease(t, 0.6, 1.5), 22, lime, 'center');
  label('smaller, fainter', 930, 520, ease(t, 0.8, 1.7), 22, ink, 'center');
  label('fast pulse · short period', 930, 560, ease(t, 1, 1.9), 22, lime, 'center');
}

// ── 08 Setting the scale ──────────────────────────────────────────────────
function ruler(t: number, g: number) {
  dusk(g, 0.35);
  stars(g, 60, 8, 1);
  const y = 380;
  c.fillStyle = grad(140, y - 40, 0, 80, ['#e9e2d6', '#cfc4b4']);
  c.fillRect(140, y - 40, 1000, 80);
  const numbers = on(t, 'calibrated the ruler', 1.2);
  for (let i = 0; i <= 20; i++) {
    const x = 160 + i * 48;
    line([[x, y - 40], [x, y - 40 + (i % 5 ? 18 : 34)]], plateInk, 2);
    if (i % 5 === 0) label(String(i * 5000), x, y + 26, numbers, 15, plateInk, 'center');
  }
  label('light-years', 1140, y + 80, numbers, 18, muted, 'right');
  label('a ruler without numbers', 640, 200, ease(t, 0.3, 1.2) * (1 - numbers), 30, ink, 'center', 'title');
  const smc = on(t, 'tens of thousands', 1.2);
  lensGlow(1100, 250, 60, '#d6d0ff', 0.6 * smc);
  label('Small Magellanic Cloud', 1100, 180, smc, 22, ink, 'center');
  label('tens of thousands of light-years', 640, 560, smc, 26, lime, 'center');
  label('first estimate too small', 640, 600, smc, 20, muted, 'center');
}
function drift(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 160, 41, 0.5);
  for (let i = 0; i < 9; i++) {
    const x0 = 160 + hash(i + 2) * 900,
      y0 = 140 + hash(i + 6) * 420,
      a = hash(i + 9) * tau,
      v = 10 + 30 * hash(i + 11);
    const x = x0 + Math.cos(a) * v * t * 0.6,
      y = y0 + Math.sin(a) * v * t * 0.6;
    line([[x0, y0], [x, y]], '#ffd9c955', 1.5);
    glowStar(x, y, 3, 0.4 + 0.6 * lc(t / (1 + hash(i)) + hash(i + 1)), '#ffd9c9');
  }
  label('nearby Cepheids drifting across the sky', 640, 120, ease(t, 0.4, 1.4), 24, ink, 'center');
  label('Ejnar Hertzsprung, 1913', 110, 640, ease(t, 0.8, 1.8), 22, muted);
}

// ── 09 Moving the Sun ─────────────────────────────────────────────────────
function globulars(t: number, g: number) {
  dusk(g, 0.25);
  const zoom = mix(1.25, 0.85, on(t, 'far bigger', 2));
  c.save();
  c.translate(640, 370);
  c.scale(zoom, zoom);
  c.translate(-640, -370);
  disk(760, 370, 300, g * 0.02, 0.55, 1100);
  const k = on(t, 'globular clusters', 1.5);
  for (let i = 0; i < 40; i++) {
    const a = hash(i + 3) * tau,
      r = 60 + 300 * hash(i + 8) ** 0.8;
    const x = 760 + Math.cos(a) * r,
      y = 370 + Math.sin(a) * r * 0.75;
    lensGlow(x, y, 12, '#ffe1cf', 0.7 * k);
    dot(x, y, 2.2 * k, '#fff4ea');
  }
  const moved = on(t, 'was not at the middle', 2);
  const sx = mix(760, 560, moved),
    sy = mix(370, 430, moved);
  sphere(sx, sy, 9, ['#fffbe8', '#ffd9a8', '#b07040']);
  label('Sun', sx, sy + 34, ease(t, 0.5, 1.4), 20, ink, 'center');
  label('centre · toward Sagittarius', 760, 300, on(t, 'sagittarius', 1), 20, coral, 'center');
  c.restore();
  label('Harlow Shapley, 1918', 110, 640, ease(t, 0.4, 1.4), 22, muted);
}

// ── 10 The Great Debate ───────────────────────────────────────────────────
function debate(t: number, g: number) {
  dusk(g, 0.3);
  line([[640, 120], [640, 620]], '#c9b9dd44', 1.5);
  // Shapley: one vast galaxy with the spirals inside it.
  const a = on(t, 'shapley argued', 1.2);
  disk(330, 380, 230, g * 0.02, 0.35, 700, 0.9);
  for (let i = 0; i < 6; i++) {
    const x = 160 + hash(i + 1) * 340,
      y = 330 + hash(i + 2) * 100;
    c.globalAlpha = a;
    lensGlow(x, y, 10, '#ffd9c9', 0.8);
    c.globalAlpha = 1;
  }
  label('Shapley: one vast galaxy', 330, 170, a, 24, ink, 'center');
  label('spirals are clouds inside it', 330, 600, a, 20, muted, 'center');
  // Curtis: island universes.
  const b = on(t, 'curtis argued', 1.2);
  disk(800, 380, 90, g * 0.02, 0.35, 260, 0.9);
  for (let i = 0; i < 7; i++) {
    c.globalAlpha = b;
    disk(950 + hash(i + 4) * 230, 200 + hash(i + 8) * 360, 18 + 14 * hash(i), hash(i) * 6, 0.5, 60, b);
    c.globalAlpha = 1;
  }
  label('Curtis: island universes', 960, 170, b, 24, ink, 'center');
  label('spirals are other galaxies', 960, 600, b, 20, muted, 'center');
  label('April 1920, Washington', 640, 90, ease(t, 0.4, 1.4), 20, muted, 'center');
  label('missing: one reliable distance', 640, 660, on(t, 'what was missing', 1), 24, coral, 'center');
}

// ── 11 A star in Andromeda ────────────────────────────────────────────────
function hookerPhoto(t: number, g: number) {
  dusk(g, 0.5);
  framed(P.hooker, 820, 360, 520, 700, 1.02 + 0.02 * t, 0.5, 0.4);
  label('the 100-inch Hooker telescope', 100, 520, ease(t, 0.4, 1.3), 34, ink, 'left', 'title');
  label('Mount Wilson, California', 102, 566, ease(t, 0.8, 1.7), 22, muted);
}
function varZoom(t: number, g: number) {
  dusk(g, 0.3);
  const z = 1.0 + 0.9 * ease(t, 0.5, 6);
  framed(P.plateVar, 640, 360, W + 80, H + 80, z, 0.72, 0.2);
  scrim();
  label('Andromeda · plate of 6 October 1923', 80, 670, ease(t, 0.5, 1.5), 22, muted);
}
const v1 = Array.from({ length: 34 }, (_, i) => {
  const day = hash(i + 200) * 400;
  return { day, m: lc(day / 31.4) + (hash(i + 230) - 0.5) * 0.1 };
});
function v1Curve(t: number, g: number) {
  dusk(g, 0.35);
  const x0 = 200,
    y0 = 570,
    x1 = 1100,
    y1 = 180;
  axes(x0, y0, x1, y1, 'phase (period ≈ 31 days) →', 'brightness', 1);
  v1.forEach((o, i) => {
    const a = ease(t, 0.3 + i * 0.12, 0.7 + i * 0.12);
    const x = mix(x0, x1, ((o.day / 31.4) % 1)),
      y = y0 - 40 - 300 * o.m;
    c.globalAlpha = a;
    lensGlow(x, y, 12, '#ffd9c9', 0.6);
    dot(x, y, 3.5, blush);
    c.globalAlpha = 1;
  });
  const k = on(t, 'period of about', 1.5);
  c.globalAlpha = k;
  line(path((u) => [mix(x0, x1, u), y0 - 40 - 300 * lc(u)], 120), coral, 2.5);
  c.globalAlpha = 1;
  label('≈ 31.4 days', 1000, 150, k, 30, lime, 'center', 'title');
  label('a Cepheid in Andromeda', 640, 640, on(t, 'rhythm of a cepheid', 1), 24, ink, 'center');
}

// ── 12 Island universes ───────────────────────────────────────────────────
function distanceBar(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 90, 14, 1);
  disk(200, 380, 110, g * 0.02, 0.3, 500);
  label('Milky Way · ≈ 300,000 ly (Shapley)', 200, 470, ease(t, 0.4, 1.3), 18, muted, 'center');
  const modern = on(t, 'modern measurements', 2);
  const ax = mix(800, 1130, modern);
  framed(P.andromeda, ax, 380, 150, 110, 1.2, 0.5, 0.5);
  line([[310, 300], [ax - 80, 300]], '#c9b9dd88', 1.5);
  label('≈ 900,000 light-years (Hubble)', mix(310, ax - 80, 0.5), 280, on(t, '900000', 1) * (1 - modern * 0.6), 24, lime, 'center');
  label('≈ 2.5 million light-years today', mix(310, ax - 80, 0.5), 240, modern, 26, lime, 'center');
  label('a galaxy of its own', ax, 480, on(t, 'galaxy of its own', 1), 24, ink, 'center');
}
function hubblePhoto(t: number, g: number) {
  dusk(g, 0.6);
  framed(P.hubble, 900, 360, 520, 660, 1.03 + 0.02 * t, 0.5, 0.35);
  label('Edwin Hubble', 100, 220, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  const q = on(t, 'here is the letter', 1.2);
  text('“Here is the letter', 100, 380, 36, ink, 'left', 'italic');
  c.globalAlpha = q;
  text('that has destroyed', 100, 430, 36, ink, 'left', 'italic');
  text('my universe.”', 100, 480, 36, ink, 'left', 'italic');
  c.globalAlpha = 1;
  label('— Harlow Shapley, as recalled', 102, 530, q, 20, muted);
}
function galaxyField(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 160, 61, 0.5);
  const zoom = 1.5 * Math.exp(-0.07 * t);
  c.save();
  c.translate(640, 360);
  c.scale(zoom, zoom);
  c.translate(-640, -360);
  disk(640, 360, 60, g * 0.03, 0.5, 300);
  for (let i = 0; i < 420; i++) {
    const x = 640 + (hash(i) - 0.5) * 2600,
      y = 360 + (hash(i + 1) - 0.5) * 1500;
    if (Math.hypot(x - 640, y - 360) < 90) continue;
    c.save();
    c.translate(x, y);
    c.rotate(hash(i + 2) * 3);
    c.scale(1, 0.35 + 0.6 * hash(i + 3));
    lensGlow(0, 0, 6 + 14 * hash(i + 4), hash(i + 5) > 0.5 ? '#ffd9c9' : '#a99cf0', 0.8);
    c.restore();
  }
  c.restore();
  label('one galaxy → billions', 640, 640, on(t, 'billions', 1), 28, ink, 'center', 'title');
  void g;
}

// ── 13 She never saw it ───────────────────────────────────────────────────
function leavittLate(t: number, g: number) {
  dusk(g, 0.6);
  framed(P.leavitt, 420, 360, 560, 660, 1.06 + 0.015 * t, 0.5, 0.35);
  label('Henrietta Swan Leavitt', 760, 300, ease(t, 0.3, 1.2), 36, ink, 'left', 'title');
  label('1868 – 1921', 762, 350, on(t, 'december', 1), 26, muted);
  label('Hubble’s Cepheid: October 1923', 762, 400, on(t, 'almost two years', 1), 22, ink);
}
function letter(t: number, g: number) {
  dusk(g, 0.5);
  c.save();
  c.translate(500, 370);
  c.rotate(-0.04);
  creamPaper(-280, -230, 560, 460);
  for (let i = 0; i < 11; i++) {
    const w = 380 + hash(i) * 100;
    c.globalAlpha = ease(t, 0.4 + i * 0.25, 0.8 + i * 0.25);
    line(path((u) => [-230 + u * w, -150 + i * 32 + 3 * Math.sin(u * 40 + i)], 60), '#5a4a6a', 1.6);
  }
  c.globalAlpha = 1;
  c.restore();
  label('1925', 960, 200, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('a proposal: the Nobel Prize in Physics', 960, 250, on(t, 'nobel prize', 1), 20, ink);
  label('not awarded after death', 960, 290, on(t, 'not given after', 1), 20, coral);
}

// ── 14 The universe is expanding ──────────────────────────────────────────
function hubbleLaw(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    y0 = 580,
    x1 = 1100,
    y1 = 170;
  axes(x0, y0, x1, y1, 'distance →', 'speed of recession', 1);
  for (let i = 0; i < 24; i++) {
    const d = 0.05 + 0.9 * hash(i + 300),
      v = d + (hash(i + 330) - 0.5) * 0.25;
    const a = ease(t, 0.4 + i * 0.12, 0.8 + i * 0.12);
    const x = mix(x0, x1, d),
      y = mix(y0, y1, clamp(v));
    c.globalAlpha = a;
    lensGlow(x, y, 14, '#d6d0ff', 0.6);
    dot(x, y, 4, '#efe8ff');
    c.globalAlpha = 1;
  }
  const k = on(t, 'the farther the galaxy', 2);
  c.globalAlpha = k;
  line([[x0, y0], [mix(x0, x1, 0.95), mix(y0, y1, 0.95)]], coral, 2.5);
  c.globalAlpha = 1;
  label('the farther, the faster', 1080, 470, k, 26, ink, 'right');
  label('Hubble, 1929 · 24 galaxies', 230, 130, ease(t, 0.4, 1.4), 20, muted);
  label('space itself is expanding', 1080, 515, on(t, 'expanding', 1), 22, ink, 'right');
}

// ── 18 The universe doubles ───────────────────────────────────────────────
function twoKinds(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    y0 = 560,
    x1 = 1100,
    y1 = 180;
  axes(x0, y0, x1, y1, 'log of period →', 'true brightness', 1);
  const k = on(t, 'two different kinds', 1.5);
  line([[mix(x0, x1, 0.05), mix(y0, y1, 0.25)], [mix(x0, x1, 0.95), mix(y0, y1, 0.75)]], '#c9b9dd', 2, );
  c.globalAlpha = k;
  line([[mix(x0, x1, 0.05), mix(y0, y1, 0.45)], [mix(x0, x1, 0.95), mix(y0, y1, 0.95)]], lime, 2.5);
  c.globalAlpha = 1;
  label('as assumed', 1000, mix(y0, y1, 0.75) + 30, ease(t, 0.5, 1.5), 20, muted);
  label('classical Cepheids: brighter', 760, mix(y0, y1, 0.95) - 20, k, 22, lime);
  label('Walter Baade · Palomar 200-inch', 230, 130, ease(t, 0.4, 1.4), 20, muted);
}
function doubling(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 17, 1);
  const k = on(t, 'overnight', 2);
  disk(220, 380, 80, g * 0.02, 0.35, 360);
  const x = mix(640, 1080, k);
  framed(P.andromeda, x, 380, 160, 120, 1.2, 0.5, 0.5);
  line([[300, 300], [x - 90, 300]], '#c9b9dd88', 1.5);
  label('× 2', mix(300, x - 90, 0.5), 270, k, 40, lime, 'center', 'title');
  label('1952: every Cepheid distance doubled', 640, 620, ease(t, 0.3, 1.3), 24, ink, 'center');
  label('and the universe much older', 640, 660, on(t, 'much older', 1), 22, muted, 'center');
}

// ── 15 A telescope named Hubble; the ladder ───────────────────────────────
const rspupPhoto = photoShot(() => P.rspup, 0.5, 0.5, 'RS Puppis, a Cepheid lighting up its dust · Hubble', 1.05, 0.03);
function ladder(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 70, 23, 1);
  const rungs: [string, string, number][] = [
    ['parallax', 'nearby stars', 0],
    ['Cepheids', 'nearby galaxies', 1],
    ['exploding stars', 'the far universe', 2],
  ];
  line([[180, 620], [1120, 140]], '#c9b9dd55', 3);
  line([[300, 640], [1200, 180]], '#c9b9dd55', 3);
  rungs.forEach(([n, d, i]) => {
    const a = on(t, i === 0 ? 'parallax' : i === 1 ? 'cepheids for nearby' : 'exploding stars', 1);
    const x = 300 + i * 320,
      y = 560 - i * 160;
    line([[x - 90, y + 20], [x + 30, y + 20]], '#e9e2d6', 4);
    if (i === 0) {
      globe('earth', x - 30, y - 30, 16, { lon: g * 0.2 });
      c.strokeStyle = '#c9b9dd88';
      c.beginPath();
      c.ellipse(x - 30, y - 30, 50, 16, 0, 0, tau);
      c.stroke();
    } else if (i === 1) glowStar(x - 30, y - 30, 5, 0.4 + 0.6 * lc(t / 2), '#ffd9c9');
    else {
      lensGlow(x - 30, y - 30, 40 + 10 * Math.sin(t * 2), '#fff4ea', 0.8);
    }
    label(n, x + 50, y - 30, a, 26, ink);
    label(d, x + 50, y + 4, a, 20, muted);
  });
}

// ── 19 A tension in the ladder ────────────────────────────────────────────
function tension(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 260,
    x1 = 1040;
  const X = (v: number) => mix(x0, x1, (v - 62) / 16);
  line([[x0, 420], [x1, 420]], '#c9b9dd88', 1.5);
  for (let v = 64; v <= 76; v += 2) {
    line([[X(v), 412], [X(v), 428]], '#c9b9dd88', 1.5);
    label(String(v), X(v), 460, 1, 16, muted, 'center');
  }
  label('km/s per megaparsec', x1, 500, 1, 16, muted, 'right');
  const a = on(t, '73', 1),
    b = on(t, '67', 1);
  for (const [v, e, y, n, k] of [[73, 1.0, 300, 'distance ladder (Cepheids)', a], [67.4, 0.5, 340, 'Big Bang afterglow', b]] as [number, number, number, string, number][]) {
    c.globalAlpha = k;
    line([[X(v - e), y], [X(v + e), y]], lime, 3);
    dot(X(v), y, 7, lime);
    c.globalAlpha = 1;
    label(`${v} · ${n}`, X(v) + (v > 70 ? 20 : -20), y - 18, k, 22, v > 70 ? lime : lime, v > 70 ? 'left' : 'right');
  }
  label('the gap is bigger than the error bars', 640, 600, on(t, 'bigger than the stated', 1), 24, coral, 'center');
}
function webbCrowd(t: number, g: number) {
  dusk(g, 0.3);
  const k = on(t, 'separates them', 2);
  for (const [cx, sharp, n] of [[360, 0, 'Hubble · near-infrared'], [920, 1, 'Webb · sharper']] as [number, number, string][]) {
    c.save();
    c.beginPath();
    c.rect(cx - 230, 150, 460, 400);
    c.clip();
    c.fillStyle = '#0b0918';
    c.fillRect(cx - 230, 150, 460, 400);
    for (let i = 0; i < 40; i++) {
      const x = cx + (hash(i) - 0.5) * 420,
        y = 350 + (hash(i + 1) - 0.5) * 360;
      const blur = sharp ? mix(22, 5, k) : 22;
      lensGlow(x, y, blur, '#ffd9c9', 0.55);
      if (sharp) dot(x, y, 2 * k, '#fff4ea');
    }
    glowStar(cx, 350, sharp ? mix(10, 3, k) : 10, 0.6 + 0.4 * lc(t / 2), '#ffe1cf');
    c.restore();
    label(n, cx, 590, ease(t, 0.4, 1.3), 22, ink, 'center');
  }
  label('the measurements held up', 640, 120, on(t, 'held up', 1), 24, lime, 'center');
}

// ── 21 Closing ────────────────────────────────────────────────────────────
function leavittEnd(t: number, g: number) {
  creamPaper();
  const pulse = 1 + 3 * lc(t / 2.6);
  glassPlate(110, 130, 460, 460, 51, 300, 1, { i: 12, s: pulse });
  framed(P.leavitt, 880, 360, 500, 600, 1.05 + 0.015 * t, 0.5, 0.35);
  void g;
}
function journey(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  const s = Math.exp(-0.18 * t);
  c.save();
  c.translate(640, 360);
  c.scale(s * 3, s * 3);
  c.translate(-640, -360);
  disk(640, 360, 150, g * 0.02, 0.6, 900);
  disk(1500, 160, 60, 1, 0.5, 200, 0.8);
  for (let i = 0; i < 200; i++) {
    const x = 640 + (hash(i + 7) - 0.5) * 6000,
      y = 360 + (hash(i + 8) - 0.5) * 3600;
    lensGlow(x, y, 20 + 30 * hash(i + 9), hash(i) > 0.5 ? '#ffd9c9' : '#a99cf0', 0.7);
  }
  c.restore();
  label('the edge of our galaxy', 640, 620, on(t, 'edge of our galaxy', 1) * (1 - on(t, 'then to andromeda', 0.6)), 24, ink, 'center');
  label('Andromeda', 640, 620, on(t, 'then to andromeda', 1) * (1 - on(t, 'galaxies so far', 0.6)), 24, ink, 'center');
  label('space itself expanding', 640, 620, on(t, 'space itself', 1), 24, ink, 'center');
}
const smcEnd = photoShot(() => P.smc, 0.5, 0.5, 'Small Magellanic Cloud', 1.15, 0.02);

function credits(t: number) {
  cover(P.smc, 1.2 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Henrietta Leavitt; Harvard computers, 1913 · Harvard College Observatory (public domain)',
    'Leavitt 1908 and 1912 pages · Annals and Circular 173, Harvard College Observatory',
    'Hubble’s 1923 plate · Carnegie Observatories · Edwin Hubble portrait (public domain)',
    'Hooker telescope · Wikimedia Commons, CC BY-SA 3.0 · SMC · ESO/VISTA, CC BY 4.0',
    'RS Puppis · NASA, ESA, Hubble Heritage · Andromeda · NASA/JPL-Caltech, R. Gendler',
    'Light curves, plates, maps and the distance ladder are schematic',
  ];
  text('The Stars That Measured the Universe', 80, 190, 44, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 260 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 19));
  text('Mysteries of the Sky', 82, 560, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate,
  varPlate,
  leavittOpen,
  title: (t) => title(t),
  plateLibrary,
  computersPhoto,
  leavittPhoto,
  blinkCompare,
  southSky,
  smcPhoto,
  paper1908,
  sixteenPulse,
  sixteenSorted: (t, g) => sixteenPulse(t, g, true),
  quote: (t) => quote(t),
  foldDemo,
  fig1912,
  lawPlot,
  cloudDistance,
  distanceCalc,
  cepheus,
  polaris,
  pulsingStar,
  sizeCompare,
  ruler,
  drift,
  globulars,
  debate,
  hookerPhoto,
  varZoom,
  v1Curve,
  distanceBar,
  hubblePhoto,
  galaxyField,
  leavittLate,
  letter,
  hubbleLaw,
  twoKinds,
  doubling,
  rspupPhoto,
  ladder,
  tension,
  webbCrowd,
  leavittEnd,
  journey,
  smcEnd,
  credits: (t) => credits(t),
};
void muted;
arriveByMosaic(['title', 'computersPhoto', 'smcPhoto', 'rspupPhoto', 'hookerPhoto', 'smcEnd']);
cutTo(['varPlate', 'quote', 'leavittOpen']);
Object.assign(window, { leavittFrame: episodeFrame(scenes) });
