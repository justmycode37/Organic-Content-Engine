// "The Comet Jupiter Tore Apart". Hubble, Galileo, Voyager, IRTF and Cassini
// images are real and palette-graded; orbits, plumes, wells and charts are schematic.
import { c, W, H, lensGlow, line, grad } from './stage.ts';
import { drawPlanet, preparePlanets, type PlanetName } from '../index.ts';
import {
  tau,
  ease,
  mix,
  clamp,
  ink,
  muted,
  lilac,
  coral,
  blush,
  text,
  grade,
  load,
  cover,
  space,
  at,
  hud,
  setTimeline,
  episodeFrame,
  arriveByMosaic,
  lockCamera,
  cutTo,
} from './aurora-core.ts';
import { path, dot, contours } from './aurora-scenes.ts';
import words from './shoemaker-levy/words.json';
import pearlsUrl from './shoemaker-levy/pearls.jpg';
import approachUrl from './shoemaker-levy/approach.jpg';
import jupiterUrl from './shoemaker-levy/jupiter.jpg';
import gang1Url from './shoemaker-levy/gang-1993.jpg';
import gang2Url from './shoemaker-levy/gang-jan94.jpg';
import gang3Url from './shoemaker-levy/gang-mar94.jpg';
import aSiteUrl from './shoemaker-levy/a-site.jpg';
import gGreenUrl from './shoemaker-levy/g-green.jpg';
import gMethaneUrl from './shoemaker-levy/g-methane.jpg';
import uvUrl from './shoemaker-levy/uv-scars.jpg';
import scarsUrl from './shoemaker-levy/scars.jpg';
import dg0Url from './shoemaker-levy/dg-0.jpg';
import dg1Url from './shoemaker-levy/dg-1.jpg';
import dg2Url from './shoemaker-levy/dg-2.jpg';
import dg3Url from './shoemaker-levy/dg-3.jpg';
import w0Url from './shoemaker-levy/w-0.jpg';
import w1Url from './shoemaker-levy/w-1.jpg';
import w2Url from './shoemaker-levy/w-2.jpg';
import w3Url from './shoemaker-levy/w-3.jpg';
import ganymedeUrl from './shoemaker-levy/ganymede-chain.jpg';
import gipulUrl from './shoemaker-levy/gipul.jpg';
import scar09Url from './shoemaker-levy/scar2009.jpg';
import milkyUrl from './aurora/milky-way.jpg';

setTimeline(words as [string, number][]);
const lime = '#ddf65e'; // the one accent: measured values only
const raw = {
  pearls: load(pearlsUrl),
  approach: load(approachUrl),
  jupiter: load(jupiterUrl),
  gang1: load(gang1Url),
  gang2: load(gang2Url),
  gang3: load(gang3Url),
  aSite: load(aSiteUrl),
  gGreen: load(gGreenUrl),
  gMethane: load(gMethaneUrl),
  uv: load(uvUrl),
  scars: load(scarsUrl),
  dg0: load(dg0Url),
  dg1: load(dg1Url),
  dg2: load(dg2Url),
  dg3: load(dg3Url),
  w0: load(w0Url),
  w1: load(w1Url),
  w2: load(w2Url),
  w3: load(w3Url),
  ganymede: load(ganymedeUrl),
  gipul: load(gipulUrl),
  scar09: load(scar09Url),
  milky: load(milkyUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['jupiter', 'earth', 'moon'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, k === 'milky' ? 1.2 : k === 'pearls' ? 1.35 : k === 'uv' ? 0.68 : k === 'scars' ? 0.86 : /^w\d/.test(k) ? 0.95 : 1.08);
  }),
});
// Local time of a phrase in this shot; absent phrases keep their element hidden.
const cue = (phrase: string, after = 0) => {
  const v = at(phrase, after);
  return Number.isFinite(v) ? v : 1e4;
};
const on = (t: number, phrase: string, d = 0.8) => ease(t, cue(phrase) - 0.2, cue(phrase) + d);
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ── Shared pieces ─────────────────────────────────────────────────────────
// Deep night with a warm dusk horizon underneath.
function dusk(g: number, warm = 1) {
  space(g, 1);
  const h = c.createLinearGradient(0, H * 0.55, 0, H);
  h.addColorStop(0, '#63374a00');
  h.addColorStop(0.7, `rgba(135,63,64,${0.22 * warm})`);
  h.addColorStop(1, `rgba(196,109,101,${0.3 * warm})`);
  c.fillStyle = h;
  c.fillRect(0, 0, W, H);
}
const ramp = ['#0d0a1e', '#1e1f55', '#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffe1cf'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const lut = Array.from({ length: 256 }, (_, v) => {
  const f = clamp((v / 255) ** 0.8 * 1.15) * 6,
    k = Math.min(5, Math.floor(f)),
    u = f - k;
  return [0, 1, 2].map((j) => ramp[k][j] + (ramp[k + 1][j] - ramp[k][j]) * u);
});
const gs = document.createElement('canvas'),
  gx = gs.getContext('2d', { willReadFrequently: true })!;
/** A lit, palette-graded globe from the planet renderer: volume, terminator, limb. */
function globe(body: PlanetName, x: number, y: number, r: number, o: { lon?: number; lat?: number; light?: [number, number, number]; roll?: number } = {}) {
  const size = Math.ceil(2.1 * r + 4);
  gs.width = gs.height = size;
  drawPlanet(gx, { body, center: [size / 2, size / 2], radius: r, longitude: o.lon ?? 0, latitude: o.lat ?? 0.1, roll: o.roll ?? 0, light: o.light ?? [-0.75, 0.3, 0.6], ambient: 0.03 });
  const d = gx.getImageData(0, 0, size, size),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const m = lut[Math.round(0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2])];
    p[i] = m[0];
    p[i + 1] = m[1];
    p[i + 2] = m[2];
  }
  gx.putImageData(d, 0, 0);
  lensGlow(x, y, r * 1.5, '#6d5fc4', 0.28);
  c.drawImage(gs, x - size / 2, y - size / 2);
}
/** A real image inside a soft-edged window, slowly pushing in. */
function framed(img: HTMLCanvasElement, cx: number, cy: number, w: number, h: number, zoom: number, fx = 0.5, fy = 0.5) {
  c.save();
  c.beginPath();
  c.rect(cx - w / 2, cy - h / 2, w, h);
  c.clip();
  const s = Math.max(w / img.width, h / img.height) * zoom,
    iw = img.width * s,
    ih = img.height * s;
  const x = Math.min(cx - w / 2, Math.max(cx + w / 2 - iw, cx - fx * iw)),
    y = Math.min(cy - h / 2, Math.max(cy + h / 2 - ih, cy - fy * ih));
  c.drawImage(img, x, y, iw, ih);
  // Feather every edge into the night.
  const f = 46;
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
    [cx - w / 2, 0, cx - w / 2 + f, 0, cx - w / 2, cy - h / 2, f, h],
    [cx + w / 2, 0, cx + w / 2 - f, 0, cx + w / 2 - f, cy - h / 2, f, h],
    [0, cy - h / 2, 0, cy - h / 2 + f, cx - w / 2, cy - h / 2, w, f],
    [0, cy + h / 2, 0, cy + h / 2 - f, cx - w / 2, cy + h / 2 - f, w, f],
  ]) {
    const e = c.createLinearGradient(x0, y0, x1, y1);
    e.addColorStop(0, '#0d0a1e');
    e.addColorStop(1, '#0d0a1e00');
    c.fillStyle = e;
    c.fillRect(rx, ry, rw, rh);
  }
  c.restore();
}
/** A comet fragment: a glowing head with a short dust tail pointing along (dx, dy). */
function comet(x: number, y: number, r: number, dx: number, dy: number, a = 1, color = blush) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  const L = Math.hypot(dx, dy) || 1,
    ux = dx / L,
    uy = dy / L;
  const tail = c.createLinearGradient(x, y, x + ux * r * 9, y + uy * r * 9);
  tail.addColorStop(0, color + 'aa');
  tail.addColorStop(1, color + '00');
  c.fillStyle = tail;
  c.beginPath();
  c.moveTo(x - uy * r * 0.9, y + ux * r * 0.9);
  c.lineTo(x + ux * r * 9 - uy * r * 2.2, y + uy * r * 9 + ux * r * 2.2);
  c.lineTo(x + ux * r * 9 + uy * r * 2.2, y + uy * r * 9 - ux * r * 2.2);
  c.lineTo(x + uy * r * 0.9, y - ux * r * 0.9);
  c.fill();
  lensGlow(x, y, r * 5, color, 0.8);
  dot(x, y, r, '#fff4ea');
  c.restore();
}
function arrow(x0: number, y0: number, x1: number, y1: number, color: string, w = 3) {
  line([[x0, y0], [x1, y1]], color, w);
  const a = Math.atan2(y1 - y0, x1 - x0),
    s = 8 + w * 2;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x1 + Math.cos(a) * 4, y1 + Math.sin(a) * 4);
  c.lineTo(x1 - Math.cos(a - 0.45) * s, y1 - Math.sin(a - 0.45) * s);
  c.lineTo(x1 - Math.cos(a + 0.45) * s, y1 - Math.sin(a + 0.45) * s);
  c.fill();
}
function label(s: string, x: number, y: number, a: number, size = 22, color = muted, align: CanvasTextAlign = 'left', style: 'sans' | 'title' | 'italic' | 'caps' = 'sans') {
  if (a <= 0.01) return;
  c.globalAlpha = a;
  text(s, x, y, size, color, align, style);
  c.globalAlpha = 1;
}
function stars(g: number, n = 140, seed = 3, drift = 4) {
  for (let i = 0; i < n; i++) {
    const x = ((hash(i + seed) * W + g * drift * (0.3 + hash(i + 7))) % (W + 40)) - 20,
      y = hash(i + seed + 50) * H,
      m = 0.6 + 2.2 * hash(i + seed + 9) ** 4;
    c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(g * (0.4 + hash(i)) + i));
    dot(x, y, m, '#e8e4ff');
  }
  c.globalAlpha = 1;
}
const letters = 'ABCDEFGHJKLMNPQRSTUVW'.split('');

// ── 01 A flight into the dark, then the string of pearls ───────────────────
function flight(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#120f2c', '#2a1532']);
  c.fillRect(0, 0, W, H);
  lensGlow(W / 2, H / 2, 520, '#3b3c9a', 0.35 + 0.1 * Math.sin(t));
  lensGlow(W * 0.3, H * 0.8, 420, '#873f40', 0.25);
  const speed = 1.6 - 1.2 * ease(t, 0, 6);
  for (let i = 0; i < 420; i++) {
    const x0 = (hash(i) - 0.5) * 2.4,
      y0 = (hash(i + 99) - 0.5) * 1.4;
    const z = 0.15 + ((hash(i + 3) * 3 - t * 0.55 * speed) % 3 + 3) % 3;
    const z2 = z + 0.05 * speed;
    const px = W / 2 + (x0 / z) * 420,
      py = H / 2 + (y0 / z) * 420,
      qx = W / 2 + (x0 / z2) * 420,
      qy = H / 2 + (y0 / z2) * 420;
    const b = clamp(1.2 - z / 3);
    line([[qx, qy], [px, py]], `rgba(${i % 5 ? '220,214,255' : '255,200,190'},${(0.7 * b).toFixed(2)})`, 0.6 + 2 * b);
    if (b > 0.85) lensGlow(px, py, 10 * b, i % 5 ? '#c9c6ff' : '#f0878f', 0.5);
  }
}
function pearls(t: number, g: number) {
  space(g);
  const img = P.pearls,
    h = 560 + 40 * ease(t, 0, 14),
    w = (img.width / img.height) * h;
  const fx = 0.22 + 0.56 * ease(t, 0, 16);
  c.save();
  c.globalCompositeOperation = 'lighten';
  c.drawImage(img, W / 2 - fx * w, H / 2 - h / 2 + 30 * Math.sin(t * 0.2), w, h);
  c.restore();
  label('Hubble Space Telescope · May 1994', 70, 660, ease(t, 1, 2), 22);
}
function approach(t: number) {
  cover(P.approach, 1.02 + 0.01 * t, 0.5, 0.9 - 0.72 * ease(t, 0, 9));
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  stars(t, 90, 11, 3);
  const img = P.jupiter,
    h = 820 + 14 * t,
    w = (img.width / img.height) * h;
  c.save();
  c.globalCompositeOperation = 'lighten';
  c.drawImage(img, W - w + 40 + 4 * t, H / 2 - h / 2, w, h);
  c.restore();
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ee6', '#0d0a1e66', '#0d0a1e00']);
  c.fillRect(0, 0, W, H);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Comet', 76, 378, ease(t, 0.7, 1.8), 76, ink, 'left', 'title');
  label('Jupiter Tore Apart', 76, 462, ease(t, 0.9, 2), 76, ink, 'left', 'title');
}

// ── 02 A survey telescope, a blink pair, and a squashed comet ────────────
function survey(t: number, g: number) {
  dusk(g, 1.4);
  c.globalAlpha = 0.85;
  cover(P.milky, 1.15 + 0.01 * t, 0.4 + 0.004 * t, 0.45);
  c.globalAlpha = 1;
  c.fillStyle = grad(0, H * 0.45, 0, H * 0.55, ['#87304000', '#c46d6555']);
  c.fillRect(0, H * 0.45, W, H * 0.55);
  // The sky turns slowly about the pole, as on a long night.
  const px = 980,
    py = -120,
    rot = 0.012 * t;
  for (let i = 0; i < 240; i++) {
    const r = 260 + hash(i) * 900,
      a = hash(i + 40) * tau + rot;
    const x = px + r * Math.cos(a),
      y = py + r * Math.sin(a);
    if (y < 0 || y > H * 0.82 || x < -10 || x > W + 10) continue;
    c.globalAlpha = 0.3 + 0.6 * hash(i + 5);
    dot(x, y, 0.7 + 1.8 * hash(i + 2) ** 3, '#e8e4ff');
  }
  c.globalAlpha = 1;
  // The photographed field, stepping across the sky.
  const k = Math.floor(t / 3.2),
    f = (t / 3.2) % 1,
    fx = 260 + ((k * 230) % 760),
    fy = 120 + ((k * 97) % 220);
  c.globalAlpha = ease(f, 0, 0.15) * (1 - ease(f, 0.85, 1));
  c.strokeStyle = '#c9b6ff';
  c.lineWidth = 2;
  c.strokeRect(fx, fy, 220, 150);
  lensGlow(fx + 110, fy + 75, 140, '#6d5fc4', 0.25);
  c.globalAlpha = 1;
  // Dome silhouette on the ridge.
  c.fillStyle = grad(0, H * 0.78, 0, H, ['#1a1026', '#0b0818']);
  c.beginPath();
  c.moveTo(0, H * 0.86);
  for (let x = 0; x <= W; x += 40) c.lineTo(x, H * 0.84 + 18 * Math.sin(x / 210) + 10 * Math.sin(x / 77));
  c.lineTo(W, H);
  c.lineTo(0, H);
  c.fill();
  c.fillStyle = '#120c20';
  c.beginPath();
  c.arc(300, H * 0.84, 62, Math.PI, 0);
  c.fill();
  c.fillRect(238, H * 0.84, 124, 40);
  const slit = -0.5 + 0.35 * Math.sin(t * 0.25);
  c.save();
  c.translate(300, H * 0.84);
  c.rotate(slit);
  c.fillStyle = '#ffd2a833';
  c.fillRect(-8, -62, 16, 30);
  c.restore();
  label('Palomar Observatory, California', 90, 600, ease(t, 0.5, 1.4), 32, ink, 'left', 'title');
  label('March 1993', 92, 640, ease(t, 0.8, 1.7), 24, '#d8c9e6', 'left', 'title');
}
function blink(t: number, g: number) {
  dusk(g, 0.6);
  const join = on(t, 'stereo viewer', 1.6),
    lift = on(t, 'anything that', 1),
    look = on(t, 'bar of light', 2.5);
  c.save();
  c.translate(640 + 66 * look, 330 - 2 * look);
  c.scale(1 + 1.8 * look, 1 + 1.8 * look);
  c.translate(-640 - 66 * look, -330 + 2 * look);
  const film = (cx: number, shift: number, a: number) => {
    c.save();
    c.globalAlpha *= a;
    c.fillStyle = grad(cx - 230, 140, 460, 420, ['#1a1838', '#0f0d22']);
    c.fillRect(cx - 230, 140, 460, 420);
    c.strokeStyle = '#c9b6e655';
    c.strokeRect(cx - 230, 140, 460, 420);
    for (let i = 0; i < 70; i++) dot(cx - 210 + hash(i) * 420, 160 + hash(i + 30) * 380, 0.8 + 2 * hash(i + 3) ** 3, '#e8e4ff');
    // The moving object: a short bar with tails.
    const ox = cx + 40 + shift,
      oy = 330 - shift * 0.4;
    for (let k = 0; k < 5; k++) comet(ox + k * 9, oy - k * 3, 2.2, 1, 2.2, 0.9);
    c.restore();
    return [ox, oy];
  };
  const gap = mix(250, 0, join);
  film(640 - gap, 0, 1 - 0.5 * join);
  const [ox, oy] = film(640 + gap, 26, 1 - 0.5 * join);
  if (join > 0.9) {
    // In the viewer the stars fuse; the moving object floats above the page.
    const float = 14 * lift + 4 * Math.sin(t * 2) * lift;
    c.globalAlpha = lift;
    for (let k = 0; k < 5; k++) comet(ox + k * 9 - 10, oy - k * 3 - float, 2.6, 1, 2.2, 1);
    c.strokeStyle = lilac;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(ox + 10, oy - 6 - float, 46 + 4 * Math.sin(t * 3), 0, tau);
    c.stroke();
    c.globalAlpha = 1;
  }
  c.restore();
  label('first exposure', 640 - gap, 590, 1 - join, 22, muted, 'center');
  label('about an hour later', 640 + gap, 590, 1 - join, 22, muted, 'center');
}
function squashed(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  framed(P.gang1, W / 2, 330, 1000, 600, 1 + 0.02 * t, 0.45, 0.4);
  label('Shoemaker–Levy 9', 80, 610, on(t, 'it was the', 1), 44, ink, 'left', 'title');
  label('Hubble, July 1993', 82, 652, on(t, 'it was the', 1.4), 22);
}

// ── 03 Same direction, different distances; then an orbit around Jupiter ─
function lineOfSight(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 120, 5, 2);
  // Rotate from a sky view (looking along the line) to a side view.
  const turn = ease(t, cue('coincidence') - 0.4, cue('coincidence') + 3.5);
  const ang = turn * 1.25;
  const P3 = (z: number, x = 0, y = 0) => {
    const xr = x * Math.cos(ang) + z * Math.sin(ang);
    return [640 + xr * 1, 360 + y] as const;
  };
  // Earth at z = -420, comet at z = -60, Jupiter at z = 420.
  const e = P3(-460, 0, 40),
    cm = P3(-90, 18, -10),
    j = P3(430, 0, 0);
  if (turn > 0.05) {
    c.globalAlpha = turn;
    c.setLineDash([6, 9]);
    line([[e[0], e[1]], [j[0], j[1]]], '#c9b6ff66', 1.5);
    c.setLineDash([]);
    globe('earth', e[0], e[1], 26, { lon: g * 0.2 });
    label('Earth', e[0], e[1] + 62, turn, 22, muted, 'center');
    c.globalAlpha = 1;
  }
  globe('jupiter', j[0], j[1], mix(70, 52, turn), { lon: g * 0.05 });
  for (let k = 0; k < 6; k++) comet(cm[0] + k * 8 * (1 - turn) + k * 3, cm[1] - k * 2, 2.3, 1, 2, 1);
  label('Jupiter', j[0], j[1] + 100, 1, 22, muted, 'center');
  const far = on(t, 'hundreds of', 1);
  if (far > 0) {
    c.globalAlpha = far;
    line([[cm[0] + 30, 250], [j[0] - 20, 250]], lime, 2);
    label('hundreds of millions of km', (cm[0] + j[0]) / 2, 236, far, 22, lime, 'center');
    c.globalAlpha = 1;
  }
}
// The comet's long loop around Jupiter (schematic, not to scale).
const loop = (u: number, cx = 470, cy = 380, a = 440, e = 0.86, rot = -0.18) => {
  const th = u * tau,
    r = (a * (1 - e * e)) / (1 + e * Math.cos(th));
  return [cx + r * Math.cos(th + rot), cy + r * Math.sin(th + rot) * 0.62] as [number, number];
};
// Kepler-like timing: fast near Jupiter, slow far out.
const kepler = (f: number) => {
  let E = f * tau;
  for (let i = 0; i < 6; i++) E = f * tau + 0.86 * Math.sin(E);
  const th = 2 * Math.atan2(Math.sqrt(1.86) * Math.sin(E / 2), Math.sqrt(0.14) * Math.cos(E / 2));
  return th / tau;
};
function jovicentric(t: number, g: number) {
  dusk(g, 0.6);
  stars(g, 100, 9, 2);
  // The Sun far off to the left, with Jupiter's own orbit as a wide arc.
  lensGlow(-80, 380, 360, '#ffd2a8', 0.55);
  c.strokeStyle = '#c9b6ff33';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(-1500, 380, 1970, -0.25, 0.25);
  c.stroke();
  label('to the Sun', 60, 420, 1, 20, muted);
  const draw = ease(t, 0.3, 3.5);
  line(path((u) => loop(u * draw), 240), '#c9b6ffaa', 2);
  globe('jupiter', 470, 380, 46, { lon: g * 0.05 });
  const [x, y] = loop(kepler((t * 0.09) % 1));
  comet(x, y, 3.5, x - 470, y - 380, 1);
  label('orbiting Jupiter', 760, 210, on(t, 'first comet', 1), 30, ink, 'left', 'title');
  label('≈ 2 years per lap', 760, 252, on(t, 'two years', 0.8), 26, lime);
}

// ── 04 The close pass of July 1992 and the stretch of a tide ──────────────
function perijove(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 80, 13, 2);
  const cx = 420,
    cy = 380,
    R = 120;
  // Io's orbit for scale (5.9 Jupiter radii).
  c.strokeStyle = '#c9b6ff44';
  c.lineWidth = 1.5;
  c.beginPath();
  c.ellipse(cx, cy, 5.9 * R, 5.9 * R * 0.5, 0, 0, tau);
  c.stroke();
  label('orbit of Io', cx + 5.9 * R * 0.72, cy - 5.9 * R * 0.5 * 0.69 - 12, on(t, 'large moons', 1), 20, muted, 'center');
  globe('jupiter', cx, cy, R, { lon: g * 0.06 });
  // A near-parabolic pass, closest about 1.56 Jupiter radii from the centre.
  const q = 1.56 * R;
  const pass = (s: number) => {
    // Parabola in a frame rotated so perijove sits up and to the right.
    const px = q * (1 - s * s),
      py = 2 * q * s,
      r0 = -0.75;
    return [cx + px * Math.cos(r0) - py * Math.sin(r0), cy + (px * Math.sin(r0) + py * Math.cos(r0)) * 0.9] as [number, number];
  };
  const s = -1.6 + 3.2 * ease(t, 0.5, 14);
  line(path((u) => pass(-1.8 + 3.6 * u), 120), '#f0878f55', 1.5);
  const [x, y] = pass(s),
    [px, py] = pass(0);
  const broke = s > 0.05;
  if (!broke) comet(x, y, 4, x - cx, y - cy, 1);
  else for (let k = 0; k < 9; k++) {
    const [fx, fy] = pass(s - k * 0.03 * Math.min(1, (s - 0.05) * 3));
    comet(fx, fy, 2.4, fx - cx, fy - cy, 1);
  }
  // Distance above the clouds.
  const m = on(t, 'forty thousand', 0.8);
  if (m > 0) {
    const ux = (px - cx) / Math.hypot(px - cx, py - cy),
      uy = (py - cy) / Math.hypot(px - cx, py - cy);
    c.globalAlpha = m;
    line([[cx + ux * R, cy + uy * R], [px, py]], lime, 3);
    c.globalAlpha = 1;
    label('≈ 40,000 km above the clouds', px + 30, py - 18, m, 24, lime);
  }
  label('7 July 1992', 80, 640, ease(t, 0.4, 1.4), 30, ink, 'left', 'title');
}
function tide(t: number, g: number) {
  dusk(g, 0.4);
  globe('jupiter', -120, 380, 420, { lon: g * 0.04 });
  const cx = 820,
    cy = 370,
    st = on(t, 'stretches', 1.5),
    diff = on(t, 'the difference', 1);
  // The small body, stretched along the line to Jupiter.
  c.save();
  c.translate(cx, cy);
  c.scale(1 + 0.55 * st, 1 - 0.22 * st);
  const body = c.createRadialGradient(-20, -20, 6, 0, 0, 80);
  body.addColorStop(0, '#ffe1cf');
  body.addColorStop(0.5, '#b073c4');
  body.addColorStop(1, '#3b3c9a');
  c.fillStyle = body;
  c.beginPath();
  for (let k = 0; k <= 40; k++) {
    const a = (k / 40) * tau,
      r = 70 + 6 * Math.sin(a * 5 + 1) + 4 * Math.sin(a * 9);
    k ? c.lineTo(r * Math.cos(a), r * Math.sin(a)) : c.moveTo(r * Math.cos(a), r * Math.sin(a));
  }
  c.fill();
  c.restore();
  // Pull at the near side, centre and far side: nearer is stronger.
  const pulls = on(t, 'pulls noticeably', 1) * (1 - diff);
  const sx = 1 + 0.55 * st;
  [
    [cx - 70 * sx, 1.0, 'near side'],
    [cx, 0.8, 'centre'],
    [cx + 70 * sx, 0.64, 'far side'],
  ].forEach(([x, k, name], i) => {
    if (pulls <= 0) return;
    c.globalAlpha = pulls;
    arrow(x as number, cy - 120 + i * 0, (x as number) - 190 * (k as number), cy - 120 + i * 0, i === 0 ? coral : '#c9b6ff', 3);
    label(name as string, x as number, cy - 140 - 26 * i, pulls, 20, muted, 'center');
  });
  c.globalAlpha = 1;
  if (diff > 0) {
    c.globalAlpha = diff;
    arrow(cx - 70 * sx - 10, cy, cx - 70 * sx - 110, cy, lime, 4);
    arrow(cx + 70 * sx + 10, cy, cx + 70 * sx + 110, cy, lime, 4);
    label('tidal stretch', cx, cy + 150, diff, 26, lime, 'center');
    c.globalAlpha = 1;
  }
}

// ── 17 A rubble pile, and how it came apart ───────────────────────────────
const grains = Array.from({ length: 160 }, (_, i) => {
  const a = hash(i) * tau,
    r = 70 * Math.sqrt(hash(i + 500));
  return { x: r * Math.cos(a), y: r * Math.sin(a) * 0.9, s: 3 + 6 * hash(i + 9), k: Math.floor(hash(i + 77) * 21) };
});
function rubble(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 70, 21, 2);
  const cx = 640,
    cy = 340;
  lensGlow(cx, cy, 220, '#6d5fc4', 0.3);
  for (const q of grains) {
    const j = 1.6 * Math.sin(t * 1.3 + q.s * 3);
    const shade = c.createRadialGradient(cx + q.x - q.s * 0.3, cy + q.y - q.s * 0.3, 0.5, cx + q.x, cy + q.y, q.s);
    shade.addColorStop(0, '#ffe1cf');
    shade.addColorStop(0.6, '#b073c4');
    shade.addColorStop(1, '#3b3c9a');
    c.fillStyle = shade;
    c.beginPath();
    c.arc(cx + q.x + j, cy + q.y + j * 0.5, q.s, 0, tau);
    c.fill();
  }
  label('ice, dust and rock', cx, cy + 150, on(t, 'loose clump', 1), 24, muted, 'center');
  label('≈ 2 km across', cx, cy - 130, on(t, 'couple of', 0.8), 24, lime, 'center');
}
function breakup(t: number, g: number) {
  dusk(g, 0.5);
  globe('jupiter', 160, 600, 260, { lon: g * 0.05 });
  // The clump is drawn out along its path, then gathers into similar pieces.
  const stretch = ease(t, 0.5, 9),
    gather = ease(t, 6, 13),
    strong = on(t, 'a stronger', 1);
  const ax = 1,
    ay = -0.42,
    L = Math.hypot(ax, ay);
  const cx = 700 + 30 * t,
    cy = 330 - 12 * t;
  for (const q of grains) {
    const along = (q.x / 70) * (1 + 7 * stretch);
    const clump = ((q.k - 10) / 10) * (1 + 7 * stretch) * gather + along * (1 - gather);
    const x = cx + (clump * 70 * ax) / L - (q.y * ay) / L * (1 - 0.7 * gather),
      y = cy + (clump * 70 * ay) / L + (q.y * ax) / L * (1 - 0.7 * gather);
    c.globalAlpha = 1 - 0.6 * strong;
    dot(x, y, q.s * (1 - 0.35 * gather), '#e2c8f0');
    if (gather > 0.6 && hash(q.k) > 0.3) lensGlow(x, y, 16, '#ffd9c9', 0.12);
  }
  c.globalAlpha = 1;
  label('density ≈ ½ that of water', 80, 110, on(t, 'density', 1), 26, lime);
  if (strong > 0) {
    // A stronger body cracks into a few large pieces instead.
    const sx = 1030,
      sy = 560,
      open = ease(t, cue('a stronger') + 0.6, cue('a stronger') + 2.5);
    c.globalAlpha = strong;
    lensGlow(sx, sy, 110, '#6d5fc4', 0.3);
    for (let k = 0; k < 3; k++) {
      const a = -0.6 + k * 2.1;
      c.save();
      c.translate(sx + 26 * open * Math.cos(a), sy + 26 * open * Math.sin(a));
      c.fillStyle = grad(-40, -40, 80, 80, ['#ffe1cf', '#b073c4', '#3b3c9a']);
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 58, a - 1.05, a + 1.05);
      c.fill();
      c.restore();
    }
    label('a stronger body', sx, sy + 100, strong, 22, muted, 'center');
    c.globalAlpha = 1;
  }
}

// ── 05 Slightly different orbits pull the train apart ─────────────────────
function spread(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 90, 31, 2);
  globe('jupiter', 220, 520, 90, { lon: g * 0.05 });
  // Each piece on its own path; inner paths are slightly faster.
  for (let k = 0; k < 21; k++) {
    const d = (k - 10) / 10;
    line(path((u) => [220 + (400 + d * 26) * Math.cos(-0.15 - u * 1.25), 520 + (360 + d * 18) * Math.sin(-0.15 - u * 1.25) * 1.0], 60), `rgba(201,182,255,${0.06 + 0.04 * (k % 2)})`, 1);
  }
  const age = 0.4 + t * 0.08;
  for (let k = 0; k < 21; k++) {
    const d = (k - 10) / 10;
    const u = 0.2 + age * 0.3 - d * 0.42 * Math.min(age, 1.3);
    const x = 220 + (400 + d * 26) * Math.cos(-0.15 - u * 1.25),
      y = 520 + (360 + d * 18) * Math.sin(-0.15 - u * 1.25);
    comet(x, y, 2.6, x - 220, y - 520, 1);
  }
  const ff = on(t, 'moved a little', 1);
  label('nearer Jupiter: a little faster', 760, 150, ff, 22, '#d8c9e6');
  label('farther out: a little slower', 760, 186, on(t, 'farther out', 1), 22, '#d8c9e6');
}
function gangSeq(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  const imgs = [P.gang1, P.gang2, P.gang3],
    dates = ['July 1993', 'January 1994', 'March 1994'];
  const k = Math.min(2, Math.floor(t / 3.4)),
    f = t - k * 3.4;
  if (k > 0 && f < 0.6) {
    framed(imgs[k - 1], W / 2, H / 2, W, H, 1.1 + 0.02 * (t - 0), 0.5, 0.5);
    c.globalAlpha = ease(f, 0, 0.6);
  }
  framed(imgs[k], W / 2, H / 2, W, H, 1.1 + 0.02 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  label(dates[k], 80, 650, 1, 26, ink, 'left', 'title');
  label('Hubble', 80, 612, 1, 20, muted);
}
function lettersScene(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 120, 41, 3);
  const pan = 160 * ease(t, 0, 12);
  for (let k = 0; k < 21; k++) {
    const x = 120 + k * 52 - pan * 0.4,
      y = 250 + k * 13 + 8 * Math.sin(k * 1.7 + t * 0.4);
    const a = ease(t, 0.3 + k * 0.12, 0.8 + k * 0.12);
    comet(x, y, 3 + 2 * hash(k + 3), 1, 0.25, a);
    label(letters[k], x, y - 22, a, 20, k === 0 || k === 20 ? ink : '#c9b9dd', 'center');
  }
  label('front of the train', 120 - pan * 0.4, 200, ease(t, 1, 2), 20, muted, 'center');
  label('back', 120 + 20 * 52 - pan * 0.4, 560, ease(t, 3, 4), 20, muted, 'center');
}

// ── 06 Forward to July 1994; predictions narrow ───────────────────────────
function forward(t: number, g: number) {
  dusk(g, 0.6);
  stars(g, 90, 51, 2);
  // The next pass comes in below the cloud tops.
  const R = 70,
    cx = 470,
    cy = 380;
  line(path((u) => loop(u), 240), '#c9b6ff55', 1.5);
  const nextOrbit = (u: number) => loop(u, cx, cy, 440, 0.86 + 0.12 * ease(t, 2, 8), -0.18);
  line(path((u) => nextOrbit(u), 240), '#f0878faa', 2);
  globe('jupiter', cx, cy, R, { lon: g * 0.05 });
  const hit = on(t, 'would strike', 1);
  if (hit > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    lensGlow(cx - R * 0.6, cy + R * 0.5, 40 + 20 * pulse, coral, hit);
  }
  label('July 1994', 760, 210, hit, 34, ink, 'left', 'title');
  label('each at ≈ 60 km/s', 760, 256, on(t, '60', 0.8), 26, lime);
}
function narrow(t: number, g: number) {
  dusk(g, 0.5);
  const x0 = 150,
    x1 = 1130;
  const X = (d: number) => mix(x0, x1, (d - 15.5) / 7.5);
  line([[x0, 520], [x1, 520]], '#c9b9dd88', 1.5);
  for (let d = 16; d <= 22; d++) {
    line([[X(d), 512], [X(d), 528]], '#c9b9dd88', 1.5);
    label(String(d), X(d), 560, 1, 20, muted, 'center');
  }
  label('July 1994', x1, 600, 1, 22, muted, 'right');
  // Each fragment's predicted time, its uncertainty shrinking from days to hours.
  const shrink = ease(t, 0.5, 12);
  const times = letters.map((_, k) => 16.85 + k * 0.29 + 0.05 * Math.sin(k * 3));
  times.forEach((d, k) => {
    const w = mix(1.6, 0.05, shrink),
      y = 150 + k * 16;
    const bar = c.createLinearGradient(X(d - w), 0, X(d + w), 0);
    bar.addColorStop(0, '#6d5fc400');
    bar.addColorStop(0.5, k === 6 ? '#f0878fcc' : '#b9a9ffaa');
    bar.addColorStop(1, '#6d5fc400');
    c.fillStyle = bar;
    c.fillRect(X(d - w), y - 5, X(d + w) - X(d - w), 10);
    label(letters[k], X(d - w) - 10, y + 6, 0.8, 14, muted, 'right');
  });
  label(shrink < 0.5 ? 'uncertainty: days' : 'uncertainty: hours', 150, 110, 1, 24, shrink > 0.5 ? lime : ink);
}

// ── 20 Falling into Jupiter's gravity well; the energy of speed ──────────
function well(t: number, g: number) {
  dusk(g, 0.4);
  const cam = 0.2 + 0.03 * t,
    depth = (r: number) => 2.6 / (0.35 + r * r) ** 0.5 - 0.6;
  const project = (x: number, z: number, y = -depth(Math.hypot(x, z))): [number, number] => {
    const xr = x * Math.cos(cam) - z * Math.sin(cam),
      zr = Math.max(0.9, x * Math.sin(cam) + z * Math.cos(cam) + 8);
    return [640 + (xr * 860) / zr, -250 + ((4.2 - y) * 860) / zr];
  };
  const N = 20,
    span = 4.4;
  for (let i = 0; i <= N; i++) {
    const v = -span + (2 * span * i) / N;
    for (const along of [true, false]) {
      const near = 1 - Math.abs(v) / span;
      line(path((u) => {
        const w = -span + 2 * span * u;
        return along ? project(w, v) : project(v, w);
      }, 80), `rgba(125,134,216,${(0.1 + 0.32 * near).toFixed(2)})`, 1 + 0.5 * near);
    }
  }
  const bottom = project(0, 0, -depth(0) + 0.1);
  globe('jupiter', bottom[0], bottom[1] - 10, 46, { lon: g * 0.06 });
  // A fragment falling in, faster and faster.
  const f = ((t * 0.11) % 1) ** 2.2,
    r = mix(4.2, 0.35, f),
    a = 1.2 + 3 * f;
  const [x, y] = project(r * Math.cos(a), r * Math.sin(a), -depth(r) + 0.08);
  comet(x, y, 4, x - bottom[0], y - bottom[1], 1);
  const v = Math.round(mix(3, 60, f ** 0.7));
  label(`speed ≈ ${v} km/s`, 90, 120, ease(t, 0.5, 1.5), 28, lime);
  label('rocket leaving Earth ≈ 11 km/s', 90, 160, on(t, 'rocket', 1), 22, muted);
}
function equation(t: number) {
  contours(t);
  lensGlow(640, 330, 380, '#873f40', 0.25);
  const glyphs: [string, number][] = [['E', 0], ['=', 1], ['½', 2], ['m', 3], ['v²', 4]];
  const x0 = 380;
  glyphs.forEach(([s, i]) => {
    const a = ease(t, 0.3 + i * 0.35, 0.9 + i * 0.35);
    label(s, x0 + i * 110, 340 + 10 * (1 - a), a, 110, ink, 'center', 'italic');
  });
  label('mass', x0 + 330, 400, on(t, 'of the mass', 1), 22, muted, 'center');
  label('speed, squared', x0 + 470, 432, on(t, 'speed squared', 1), 22, muted, 'center');
  const kg = on(t, 'every kilogram', 1);
  label('1 kg at 60 km/s ≈ 430 kg of TNT', 640, 520, kg, 32, lime, 'center');
}

// ── 07 Impacts just behind the limb; rotation and Galileo bring them into view
function farSide(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 80, 61, 2);
  const cx = 600,
    cy = 330,
    R = 170;
  // Looking down on Jupiter's pole; Earth is far below the frame.
  const disc = c.createRadialGradient(cx - 40, cy + 60, 20, cx, cy, R);
  disc.addColorStop(0, '#ffe1cf');
  disc.addColorStop(0.45, '#b073c4');
  disc.addColorStop(1, '#2b2a6e');
  c.fillStyle = disc;
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.fill();
  const spin = Math.min(1.1, Math.max(0, t - cue('spins once')) * 0.09);
  for (let k = 1; k <= 5; k++) {
    c.strokeStyle = '#ffffff22';
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(cx, cy, (R * k) / 6, spin + k, spin + k + 2.2);
    c.stroke();
  }
  // Earth's view grazes the limb: the far hemisphere is hidden.
  c.save();
  c.beginPath();
  c.arc(cx, cy, R + 1, Math.PI, tau);
  c.clip();
  c.fillStyle = grad(0, cy - R, 0, R, ['#0d0a1ecc', '#0d0a1e55']);
  c.fillRect(cx - R - 10, cy - R - 10, 2 * R + 20, R + 10);
  c.restore();
  label('hidden from Earth', cx, cy - R - 18, 1, 20, muted, 'center');
  for (const s of [-1, 1]) line([[cx + s * R, cy], [cx + s * R, H]], '#c9b6ff77', 1.5);
  label('toward Earth', cx, H - 30, 1, 22, muted, 'center');
  arrow(cx, H - 80, cx, cy + R + 20, '#c9b6ff99', 2);
  // The impact site, just over the edge, carried round into view.
  const a0 = Math.PI + 0.25 + Math.max(0, spin) * -1;
  const sx = cx + R * 0.92 * Math.cos(a0),
    sy = cy + R * 0.92 * Math.sin(a0);
  lensGlow(sx, sy, 30, coral, 0.9);
  dot(sx, sy, 7, coral);
  label('impact site', sx - 20, sy - 26, ease(t, 1, 2), 20, coral, 'right');
  const gal = on(t, 'galileo probe', 1);
  if (gal > 0) {
    const gx2 = 1120,
      gy2 = 120;
    c.globalAlpha = gal;
    c.setLineDash([6, 8]);
    line([[gx2, gy2], [sx, sy]], lilac, 1.5);
    c.setLineDash([]);
    lensGlow(gx2, gy2, 24, '#ffd2a8', 0.8);
    dot(gx2, gy2, 5, '#fff1dc');
    label('Galileo', gx2, gy2 - 20, gal, 22, ink, 'center');
    c.globalAlpha = 1;
  }
  label('rotation < 10 h', cx + R + 30, cy - 30, on(t, 'spins once', 1), 22, lime);
}

// ── 08 Scale, the first plume, a dark spot ────────────────────────────────
function scaleScene(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 80, 71, 2);
  globe('jupiter', 760, 370, 280, { lon: g * 0.05 });
  globe('earth', 300, 370, 25, { lon: g * 0.3 });
  label('Earth', 300, 430, 1, 22, muted, 'center');
  label('Jupiter: 11 Earths wide', 760, 64, on(t, '11', 1), 24, lime, 'center');
  const f = on(t, 'a fragment', 1);
  if (f > 0) {
    c.globalAlpha = f;
    dot(300, 250, 1.5, '#fff4ea');
    c.strokeStyle = lilac;
    c.beginPath();
    c.arc(300, 250, 14, 0, tau);
    c.stroke();
    label('≈ 1 km fragment (a speck at this scale)', 300, 220, f, 20, muted, 'center');
    c.globalAlpha = 1;
  }
}
function plumeA(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 70, 81, 2);
  // Jupiter's edge with a plume rising beyond it and falling back.
  globe('jupiter', 1060, 820, 700, { lon: g * 0.03, light: [-0.6, 0.6, 0.5] });
  const t0 = 1.2,
    s = Math.max(0, t - t0);
  const lx = 520,
    ly = 430;
  for (let i = 0; i < 160; i++) {
    const v = 0.6 + 0.6 * hash(i),
      a = -Math.PI / 2 - 0.5 + 0.8 * hash(i + 3);
    const tt = Math.min(s, 9) * 0.9;
    const x = lx + Math.cos(a) * v * 40 * tt,
      y = ly + Math.sin(a) * v * 55 * tt + 4.5 * tt * tt;
    if (y > ly + 4) continue;
    c.globalAlpha = 0.5 * (1 - tt / 9);
    lensGlow(x, y, 10, i % 3 ? '#ffd2a8' : '#f0878f', 0.6);
  }
  c.globalAlpha = 1;
  const ir = on(t, 'infrared', 1);
  if (ir > 0) lensGlow(lx, ly, 140 * ir, '#fff1dc', 0.9 * ir * (0.7 + 0.3 * Math.sin(t * 3)));
  label('plume above the edge', lx - 40, 200, ease(s, 1, 2), 22, muted, 'center');
  label('16 July 1994 · fragment A', 80, 650, ease(t, 0.5, 1.5), 28, ink, 'left', 'title');
}
function aSite(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  const z = 1 + 0.025 * t;
  framed(P.aSite, W / 2, H / 2, 640, 640, z, 0.42, 0.36);
  const x = W / 2 + (0.4 - 0.42) * 640 * z,
    y = H / 2 + (0.34 - 0.36) * 640 * z;
  const a = ease(t, 1, 2);
  c.globalAlpha = a;
  c.strokeStyle = lilac;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, 52 + 3 * Math.sin(t * 2), 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('impact site A, hours later', 990, 640, a, 22, muted, 'center');
  label('Hubble', 990, 674, a, 20, muted, 'center');
}

// ── 18 Methane light ───────────────────────────────────────────────────────
function methaneDiagram(t: number, g: number) {
  dusk(g, 0.2);
  // Layers: deep clouds, methane-rich gas, the high stratosphere.
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1b1840');
  sky.addColorStop(0.45, '#3b2a6e');
  sky.addColorStop(0.8, '#63374a');
  sky.addColorStop(1, '#873f40');
  c.fillStyle = sky;
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 6; i++) line(path((u) => [u * W, 600 + 12 * i + 8 * Math.sin(u * 14 + t * 0.4 + i)], 80), '#ffd9c944', 2);
  label('deep clouds', 1180, 660, 1, 20, blush, 'right');
  label('methane-rich gas', 1180, 470, 1, 20, '#d8c9e6', 'right');
  label('stratosphere', 1180, 210, 1, 20, '#d8c9e6', 'right');
  // Sunlight at a methane wavelength: absorbed on the way down.
  for (let k = 0; k < 5; k++) {
    const x = 160 + k * 140,
      depth = 300 + 40 * Math.sin(k);
    const f = (t * 0.35 + k * 0.2) % 1;
    const y = mix(60, 160 + depth, f);
    line(path((u) => [x + u * (y - 60) * 0.35, 60 + u * (y - 60)], 30), `rgba(255,217,201,${(0.8 * (1 - f)).toFixed(2)})`, 2.5);
  }
  label('sunlight soaked up by methane', 300, 120, on(t, 'methane absorbs', 1), 22, ink, 'center');
  const plume = on(t, 'only material', 1.5);
  if (plume > 0) {
    const px = 900,
      py = 210 - 30 * Math.sin(t * 0.5);
    lensGlow(px, py, 110 * plume, '#fff1dc', 0.9);
    for (let k = 0; k < 3; k++) {
      const f = (t * 0.5 + k / 3) % 1;
      line([[px - 160 + 160 * f, 40 + 170 * f], [px - 160 + 160 * f + 10, 40 + 170 * f]], '#ffd9c9', 3);
      line([[px, py], [px + 120 * f, py - 150 * f]], `rgba(221,246,94,${(1 - f).toFixed(2)})`, 3);
    }
    label('high debris stays bright', px, py + 120, plume, 22, lime, 'center');
  }
}
function methaneSplit(t: number, g: number) {
  dusk(g, 0.2);
  const z = 1 + 0.02 * t;
  framed(P.gGreen, 340, 340, 500, 500, z, 0.5, 0.5);
  const wipe = ease(t, 0.5, 2.5);
  c.save();
  c.beginPath();
  c.rect(690, 0, 500 * wipe + 20, H);
  c.clip();
  framed(P.gMethane, 940, 340, 500, 500, z, 0.5, 0.5);
  c.restore();
  label('visible light', 340, 640, 1, 24, muted, 'center');
  label('methane band', 940, 640, wipe, 24, muted, 'center');
  const r = ease(t, 2.5, 3.5);
  c.globalAlpha = r;
  c.strokeStyle = lime;
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(940 + 0.01 * 500, 340 + 0.01 * 500, 70 + 4 * Math.sin(t * 3), 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('the G site, 18 July 1994 · Hubble', 640, 690, ease(t, 1, 2), 20, muted, 'center');
}

// ── 09 Fragment G ─────────────────────────────────────────────────────────
function gEnergy(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  framed(P.uv, W / 2, H / 2, W, H, 1.05 + 0.03 * t, 0.53, 0.72);
  const e = on(t, 'six million', 1);
  c.fillStyle = grad(0, 520, 0, 200, ['#0d0a1e00', '#0d0a1ecc']);
  label('≈ 6 million megatons of TNT', 80, 640, e, 34, lime);
  label('fragment G · 18 July 1994', 80, 600, ease(t, 0.5, 1.5), 24, ink, 'left', 'title');
}
function plumeG(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 91, 2);
  globe('jupiter', 640, 1520, 1100, { lon: g * 0.02, light: [-0.3, 0.8, 0.5] });
  const top = 420;
  const s = t;
  const hgt = Math.min(1, s / 6) - Math.max(0, (s - 9) / 8);
  const h = 300 * clamp(hgt);
  // A fountain of debris rising to its peak and spreading as it falls.
  for (let i = 0; i < 220; i++) {
    const u = hash(i),
      a = (u - 0.5) * 1.0;
    const rr = h * (0.3 + 0.7 * hash(i + 4));
    const x = 640 + Math.sin(a) * rr * 0.9 + (s > 9 ? (u - 0.5) * (s - 9) * 60 : 0),
      y = top - Math.cos(a) * rr;
    c.globalAlpha = 0.35;
    lensGlow(x, y, 12, i % 4 ? '#ffd2a8' : '#f0878f', 0.7);
  }
  c.globalAlpha = 1;
  const flash = ease(t, 0, 0.4) * (1 - ease(t, 0.6, 3));
  lensGlow(640, top, 260, '#fff1dc', flash);
  // Height scale.
  const m = on(t, 'three thousand', 0.8);
  if (m > 0) {
    c.globalAlpha = m;
    line([[900, top], [900, top - 300]], lime, 2.5);
    line([[890, top - 300], [910, top - 300]], lime, 2.5);
    line([[890, top], [910, top]], lime, 2.5);
    c.globalAlpha = 1;
    label('≈ 3,000 km', 925, top - 290, m, 28, lime);
  }
  label('cloud tops', 940, top + 40, 1, 20, muted);
}
function gScar(t: number, g: number) {
  dusk(g, 0.2);
  const z = 1.05 + 0.02 * t;
  framed(P.dg0, W / 2, H / 2, W, H, z, 0.485, 0.52);
  const e = on(t, 'roughly as wide', 1);
  if (e > 0) {
    const r = 0.13 * W * z;
    c.globalAlpha = e;
    c.setLineDash([10, 8]);
    c.lineDashOffset = -t * 10;
    c.strokeStyle = lime;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(W / 2, H / 2, r, 0, tau);
    c.stroke();
    c.setLineDash([]);
    c.globalAlpha = 1;
    label('Earth’s width, roughly', W / 2, H / 2 - r - 20, e, 26, lime, 'center');
  }
  label('G site · Hubble · 18 July 1994', 80, 670, ease(t, 0.5, 1.5), 22, muted);
}

// ── 19 Galileo's view of fragment W ───────────────────────────────────────
function galileoW(t: number, g: number) {
  dusk(g, 0.2);
  const frames = [P.w0, P.w1, P.w2, P.w3];
  const flash: ([number, number] | null)[] = [null, [0.087, 0.76], [0.1, 0.76], [0.087, 0.775]];
  const k = Math.floor(t / 2.6) % 4;
  frames.forEach((img, i) => {
    const x = 1040,
      y = 120 + i * 160;
    c.globalAlpha = i === k ? 1 : 0.45;
    framed(img, x, y, 120, 146, 1, 0.5, 0.5);
    if (i === k) {
      c.strokeStyle = lilac;
      c.lineWidth = 2;
      c.strokeRect(x - 60, y - 73, 120, 146);
    }
  });
  c.globalAlpha = 1;
  const cx = 480,
    cy = 370,
    w = 440,
    h = 536;
  framed(frames[k], cx, cy, w, h, 1, 0.5, 0.5);
  const f = flash[k];
  if (f) {
    const s2 = Math.max(w / 230, h / 280),
      x = cx - (230 * s2) / 2 + f[0] * 230 * s2,
      y = cy - (280 * s2) / 2 + f[1] * 280 * s2;
    c.strokeStyle = k === 2 ? lime : lilac;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(x, y, 26 + 3 * Math.sin(t * 4), 0, tau);
    c.stroke();
  }
  label('Galileo spacecraft · 22 July 1994 · fragment W', 80, 60, ease(t, 0.5, 1.5), 22, muted);
  label(['before', 'flash appears', 'brightest', 'fading'][k], 760, 380, 1, 28, k === 2 ? lime : ink);
}

// ── 10 Scars, spectra, crescents ──────────────────────────────────────────
function scarsPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  framed(P.scars, W / 2, H / 2, W, H, 1.05 + 0.03 * t, 0.62, 0.68);
  label('Hubble · July 1994', 80, 670, ease(t, 0.5, 1.5), 22, muted);
}
function spectrum(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 140,
    x1 = 1140,
    y0 = 430;
  const dips: [number, string][] = [
    [0.22, 'sulfur'],
    [0.31, 'sulfur'],
    [0.58, 'ammonia'],
    [0.66, 'ammonia'],
  ];
  const draw = ease(t, 0.3, 5);
  const found = on(t, 'sulfur compounds', 1.2);
  const pts = path((u) => {
    let y = y0 - 90 * Math.sin(u * 2.6 + 0.6) * 0.5 - 30 * Math.sin(u * 9);
    for (const [d] of dips) y += found * 110 * Math.exp(-(((u - d) / 0.012) ** 2));
    return [mix(x0, x1, u), y];
  }, 400).slice(0, Math.max(2, Math.round(400 * draw)));
  line(pts, '#e8e4ff', 2.2);
  dips.forEach(([d, name], i) => {
    const a = found * ease(t, cue('sulfur compounds') + i * 0.4, cue('sulfur compounds') + 0.8 + i * 0.4);
    if (i % 2 === 0) label(name, mix(x0, x1, d + 0.045), y0 + 170, a, 24, lime, 'center');
  });
  label('wavelength →', x1, 650, 1, 20, muted, 'right');
  label('brightness', x0 - 10, 170, 1, 20, muted);
}
function crescent(t: number, g: number) {
  dusk(g, 0.3);
  // An oblique view across the cloud deck.
  const Y = (z: number) => 360 + 260 * (z / (z + 2.2));
  c.fillStyle = grad(0, 360, 0, 360, ['#1e1f55', '#6d5fc4']);
  c.fillRect(-40, 360, W + 80, H);
  for (let i = 0; i < 14; i++) {
    const z = i * 0.6;
    line([[0, Y(z)], [W, Y(z)]], `rgba(201,182,255,${(0.05 + 0.15 * (1 - i / 14)).toFixed(2)})`, 1);
  }
  const ix = 640,
    iy = Y(3);
  // The fragment arrives at a slant from the south.
  const f = ease(t, 0.5, 3);
  const sx = mix(160, ix, f),
    sy = mix(700, iy, f);
  if (f < 1) comet(sx, sy, 4, 160 - ix, 700 - iy, 1);
  label('from the south', 200, 640, ease(t, 0.5, 1.5), 22, muted);
  // Debris falls back mostly on one side.
  const s = Math.max(0, t - 3);
  if (s > 0) {
    lensGlow(ix, iy, 120 * Math.exp(-s), '#fff1dc', 0.9);
    const spread = ease(s, 0, 6);
    c.save();
    c.translate(ix, iy);
    c.scale(1, 0.35);
    c.fillStyle = '#0d0a1ecc';
    c.beginPath();
    c.arc(0, 0, 40, 0, tau);
    c.fill();
    c.strokeStyle = 'rgba(13,10,30,0.85)';
    c.lineWidth = 40 * spread;
    c.beginPath();
    c.arc(0, 0, 70 + 140 * spread, -Math.PI * 0.95, -Math.PI * 0.05);
    c.stroke();
    c.restore();
    for (let i = 0; i < 80; i++) {
      const a = -Math.PI * (0.1 + 0.8 * hash(i)),
        r = (60 + 220 * hash(i + 9)) * spread;
      const hgt = 140 * Math.sin(Math.PI * clamp(s / 4 - hash(i) * 0.3));
      lensGlow(ix + r * Math.cos(a), iy + r * Math.sin(a) * 0.35 - hgt, 9, '#ffd2a8', 0.5);
    }
    label('dark crescent', ix, iy - 140 * 0.35 - 40, ease(s, 3, 4), 24, ink, 'center');
  }
}
function gGreen(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  framed(P.gGreen, W / 2, H / 2, 900, 700, 1.05 + 0.03 * t, 0.52, 0.49);
  label('G site · Hubble', 1100, 670, ease(t, 0.5, 1.5), 22, muted, 'right');
}

// ── 11 A row of bruises on a turning planet ───────────────────────────────
function bruises(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 101, 2);
  const cx = 640,
    cy = 360,
    R = 290,
    lon0 = 0.1 * t;
  globe('jupiter', cx, cy, R, { lon: lon0, lat: 0 });
  // Sites along about 44° south, appearing as the impacts happen.
  const lat = (-44 * Math.PI) / 180;
  for (let k = 0; k < 14; k++) {
    const born = 0.5 + k * 0.8;
    if (t < born) continue;
    const lon = k * 0.42 - 2.2 - lon0 * 1;
    const x = cx + R * Math.cos(lat) * Math.sin(lon),
      vis = Math.cos(lat) * Math.cos(lon);
    if (vis <= 0) continue;
    const y = cy - R * 0.935 * Math.sin(lat);
    const s = (k % 3 === 0 ? 16 : 9) * Math.sqrt(vis) * ease(t, born, born + 1);
    c.save();
    c.translate(x, y);
    c.scale(Math.max(0.15, vis), 0.6);
    const sp = c.createRadialGradient(0, 0, 0, 0, 0, s * 1.8);
    sp.addColorStop(0, '#0d0a1eee');
    sp.addColorStop(0.6, '#1e1f55aa');
    sp.addColorStop(1, '#1e1f5500');
    c.fillStyle = sp;
    c.fillRect(-s * 2, -s * 2, s * 4, s * 4);
    c.restore();
  }
  label('≈ 44° south', cx + R + 20, cy - R * 0.935 * Math.sin(lat), on(t, 'same southern', 1), 24, lime);
}
function uvScars(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  framed(P.uv, W / 2, H / 2, W, H, 1.0 + 0.03 * t, 0.5, 0.62);
  label('Hubble · ultraviolet · July 1994', 80, 670, ease(t, 0.5, 1.5), 22, muted);
}
function dgSeq(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  const imgs = [P.dg0, P.dg1, P.dg2, P.dg3],
    dates = ['18 July', '23 July', '30 July', '24 August'];
  const k = Math.min(3, Math.floor(t / 2.4)),
    f = t - k * 2.4;
  if (k > 0 && f < 0.6) framed(imgs[k - 1], W / 2, H / 2, W, H, 1.08 + 0.01 * t, 0.5, 0.5);
  c.globalAlpha = k > 0 ? ease(f, 0, 0.6) : 1;
  framed(imgs[k], W / 2, H / 2, W, H, 1.08 + 0.01 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  label(dates[k] + ' 1994', 80, 650, 1, 28, ink, 'left', 'title');
  label('the D and G sites, smeared by winds · Hubble', 80, 686, 1, 20, muted);
}

// ── 21 Water in the stratosphere ──────────────────────────────────────────
function water(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 111, 2);
  const cx = 520,
    cy = 340,
    R = 230;
  globe('jupiter', cx, cy, R, { lon: g * 0.05, lat: 0 });
  const map = on(t, 'mapped that', 1.5);
  // A thin shell of water vapour, thicker in the south.
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * tau;
    const south = clamp(0.5 + 0.5 * Math.sin(a));
    const w = 0.25 + 0.75 * south * map;
    lensGlow(cx + (R + 10) * Math.cos(a), cy + (R + 10) * 0.935 * Math.sin(a), 18, map > 0.2 ? lime : '#b9a9ff', 0.45 * w * (0.3 + 0.7 * ease(t, 0.5, 2)));
  }
  label('water vapour, high above the clouds', 900, 150, ease(t, 0.5, 1.5), 22, muted);
  label('more in the south', cx + R + 40, cy + R * 0.7, map, 24, lime);
  // Timeline: delivery, then the measurement.
  const x0 = 860,
    x1 = 1200,
    y = 640;
  line([[x0, y], [x1, y]], '#c9b9dd88', 1.5);
  const X = (yr: number) => mix(x0, x1, (yr - 1990) / 25);
  dot(X(1994), y, 6, coral);
  label('1994', X(1994), y + 30, 1, 20, muted, 'center');
  dot(X(2013), y, 6, map > 0.2 ? lime : '#c9b9dd');
  label('Herschel, 2013', X(2013), y + 30, on(t, 'herschel', 1), 20, muted, 'center');
}

// ── 12 Crater chains on the moons ─────────────────────────────────────────
function moonImage(name: string, fx: number, fy: number, caption: string) {
  return (t: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(0, 0, W, H);
    framed(P[name], W / 2, H / 2, W, H, 1.05 + 0.03 * t, fx, fy);
    label(caption, 80, 670, ease(t, 0.5, 1.5), 22, muted);
  };
}
function chainForm(t: number, g: number) {
  dusk(g, 0.2);
  // A cratered plain in perspective.
  const plain = c.createLinearGradient(0, 280, 0, H);
  plain.addColorStop(0, '#2b2a6e');
  plain.addColorStop(1, '#6d5fc4');
  c.fillStyle = plain;
  c.fillRect(0, 300, W, H - 300);
  for (let i = 0; i < 60; i++) {
    const x = hash(i) * W,
      y = 320 + hash(i + 5) * 400,
      r = (4 + 18 * hash(i + 2)) * (y / 600);
    c.strokeStyle = '#1e1f5588';
    c.beginPath();
    c.ellipse(x, y, r, r * 0.4, 0, 0, tau);
    c.stroke();
  }
  // A train of fragments strikes one after another, leaving a row of craters.
  for (let k = 0; k < 12; k++) {
    const hitT = 1 + k * 0.7,
      x = 260 + k * 68,
      y = 520 - k * 14;
    if (t < hitT) {
      const f = clamp(1 - (hitT - t) / 2);
      comet(mix(x - 300, x, f), mix(y - 420, y, f), 3, -300, -420, f > 0 ? 1 : 0);
    } else {
      const s = t - hitT;
      lensGlow(x, y, 90 * Math.exp(-s * 2), '#fff1dc', 0.9);
      const r = 26 * (y / 600);
      const cr = c.createRadialGradient(x - r * 0.2, y - r * 0.1, 0, x, y, r);
      cr.addColorStop(0, '#1e1f55');
      cr.addColorStop(0.8, '#3b3c9a');
      cr.addColorStop(1, '#b073c4');
      c.fillStyle = cr;
      c.beginPath();
      c.ellipse(x, y, r, r * 0.42, 0, 0, tau);
      c.fill();
    }
  }
}

// ── 13 How often Jupiter is hit ───────────────────────────────────────────
function rate(t: number, g: number) {
  dusk(g, 0.4);
  const x0 = 120,
    x1 = 1160,
    y = 420;
  const X = (yr: number) => mix(x0, x1, (yr - 1990) / 36);
  line([[x0, y], [x1, y]], '#c9b9dd88', 1.5);
  for (let yr = 1990; yr <= 2025; yr += 5) {
    line([[X(yr), y - 6], [X(yr), y + 6]], '#c9b9dd88', 1.5);
    label(String(yr), X(yr), y + 36, 1, 20, muted, 'center');
  }
  const pulse = (x: number, size: number, a: number, color: string) => {
    if (a <= 0) return;
    lensGlow(x, y, size * 4, color, 0.5 * a);
    c.globalAlpha = a;
    dot(x, y, size, color);
    c.globalAlpha = 1;
  };
  pulse(X(1994.5), 12, 1, coral);
  label('Shoemaker–Levy 9', X(1994.5), y - 40, 1, 22, ink, 'center');
  const old = 1 - on(t, 'then in july', 1);
  label('expected: a few big impacts per thousand years', 640, 200, old * ease(t, 0.5, 1.5), 26, ink, 'center');
  const w = on(t, 'anthony wesley', 1);
  pulse(X(2009.55), 9, w, coral);
  label('2009 scar', X(2009.55), y - 40, w, 22, ink, 'center');
  const fl = on(t, 'since then', 1);
  [2010.4, 2010.6, 2012.7, 2016.2, 2017.4, 2019.6, 2021.7, 2023.7].forEach((yr, i) => {
    pulse(X(yr), 5, fl * ease(t, cue('since then') + i * 0.35, cue('since then') + 0.4 + i * 0.35), lime);
  });
  label('flashes filmed by amateurs', X(2017), y + 90, fl, 24, lime, 'center');
}
function scar09(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(0, 0, W, H);
  framed(P.scar09, W / 2, H / 2, W, H, 1.0 + 0.03 * t, 0.42, 0.4);
  label('19 July 2009 · infrared · NASA IRTF', 80, 670, ease(t, 0.5, 1.5), 22, muted);
}

// ── 14 A lesson for Earth ─────────────────────────────────────────────────
function earthScale(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.dg0, 380, 360, 600, 560, 1.15 + 0.02 * t, 0.485, 0.52);
  globe('earth', 930, 360, 150, { lon: g * 0.15, lat: 0.3 });
  label('the G scar', 380, 680, 1, 24, muted, 'center');
  label('Earth', 930, 560, 1, 24, muted, 'center');
}
function neo(t: number, g: number) {
  dusk(g, 0.3);
  const cx = 640,
    cy = 360;
  lensGlow(cx, cy, 120, '#ffd2a8', 0.9);
  dot(cx, cy, 14, '#fff1dc');
  for (const [r, name] of [[70, ''], [120, ''], [170, 'Earth'], [255, '']] as [number, string][]) {
    c.strokeStyle = name ? '#f0878f88' : '#c9b6ff44';
    c.lineWidth = name ? 2 : 1.2;
    c.beginPath();
    c.ellipse(cx, cy, r * 1.6, r, 0, 0, tau);
    c.stroke();
  }
  const ea = t * 0.4;
  globe('earth', cx + 272 * Math.cos(ea), cy + 170 * Math.sin(ea), 9, { lon: g });
  // Known near-Earth asteroids accumulate as surveys find them.
  const found = ease(t, 0.5, 14);
  for (let i = 0; i < 400; i++) {
    if (hash(i + 3) > found) continue;
    const a = hash(i) * tau + t * (0.05 + 0.1 * hash(i + 9)),
      r = 130 + 160 * hash(i + 7);
    dot(cx + 1.6 * r * Math.cos(a), cy + r * Math.sin(a), 1.4, i % 7 ? '#c9c6ff' : '#ffd9c9');
  }
  label('over 90% of those larger than 1 km found', 640, 680, on(t, 'great majority', 1), 26, lime, 'center');
}

// ── 15 The end: the Moon, the pearls, a capsule ───────────────────────────
function craters(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 100, 121, 2);
  globe('moon', 820, 420, 420, { lon: 0.02 * t, light: [-0.95, 0.15, 0.2] });
}
function moonEnd(t: number, g: number) {
  dusk(g, 0.6);
  stars(g, 120, 131, 2);
  globe('moon', 640, 360, 190, { lon: 0.3 + 0.01 * t, light: [-0.8, 0.3, 0.5] });
  const f = on(t, 'aboard', 3);
  if (f > 0 && f < 1) comet(mix(1100, 690, f), mix(120, 520, f), 2.5, 400, -400, 1, '#fff4ea');
  const rest = on(t, 'laid to rest', 1);
  if (rest > 0) lensGlow(690, 520, 30, lime, rest * (0.6 + 0.4 * Math.sin(t * 2)));
  label('Eugene Shoemaker · 1928–1997', 640, 640, rest, 28, ink, 'center', 'title');
}
function credits(t: number) {
  cover(P.pearls, 1.6 + 0.01 * t, 0.3 + 0.01 * t, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ee8', '#0d0a1ea0', '#0d0a1e00']);
  c.fillRect(0, 0, W, H);
  const rows = [
    'Hubble images · NASA, ESA, H. Weaver & T. Smith, H. Hammel et al.',
    'Galileo, Voyager and Cassini images · NASA / JPL',
    '2009 infrared image · NASA IRTF · Jupiter approach image is a composite',
    'Orbits, wells, plumes and charts are schematic, not to scale',
  ];
  text('The Comet Jupiter Tore Apart', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 280 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 22));
  text('Mysteries of the Sky', 82, 520, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  flight,
  pearls,
  approach: (t) => approach(t),
  title: (t) => title(t),
  survey,
  blink,
  squashed: (t) => squashed(t),
  lineOfSight,
  jovicentric,
  perijove,
  tide,
  rubble,
  breakup,
  spread,
  gangSeq: (t) => gangSeq(t),
  letters: lettersScene,
  forward,
  narrow,
  well,
  equation: (t) => equation(t),
  farSide,
  scale: scaleScene,
  plumeA,
  aSite: (t) => aSite(t),
  methaneDiagram,
  methaneSplit,
  gEnergy: (t) => gEnergy(t),
  plumeG,
  gScar,
  galileoW,
  scarsPhoto: (t) => scarsPhoto(t),
  spectrum,
  crescent,
  gGreen: (t) => gGreen(t),
  bruises,
  uvScars: (t) => uvScars(t),
  dgSeq: (t) => dgSeq(t),
  water,
  ganymede: moonImage('ganymede', 0.5, 0.5, 'Enki Catena, Ganymede · Galileo'),
  gipul: moonImage('gipul', 0.5, 0.5, 'Gipul Catena, Callisto · Voyager'),
  chainForm,
  rate,
  scar2009: (t) => scar09(t),
  earthScale,
  neo,
  craters,
  moon: moonEnd,
  credits: (t) => credits(t),
};
void hud;
arriveByMosaic(['pearls', 'title', 'squashed', 'scarsPhoto', 'gangSeq']);
lockCamera(['flight']);
cutTo(['aSite', 'gScar', 'methaneSplit']);
Object.assign(window, { shoemakerFrame: episodeFrame(scenes) });
