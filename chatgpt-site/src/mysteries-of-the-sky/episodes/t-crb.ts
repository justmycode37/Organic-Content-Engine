// "The Star That Is Late". Corona Borealis, Boötes and Lyra (NOIRLab/E. Slawik),
// the labelled Corona Borealis field (G. Donatiello), T CrB on 23 June 2026
// (K. Heider), RS Oph in 2021 (F. Romanov), Sirius B, T Pyxidis (Hubble), GK Per
// (WIYN), Fermi's gamma-ray sky and novae, GLAST in the clean room and Urania's
// Mirror are real images, palette-graded. The binary, disc and blast stills are
// NASA artist's impressions and say so. Light curves are schematics traced from
// AAVSO observations; orbits, layers, timelines and sky maps are schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot, rainbowRow, X as nmX } from './aurora-scenes.ts';
import { lime, hash, on, cue as cueAt, dusk, globe, sphere, framed, framedPoint, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './t-crb/words.json';
import crownUrl from './t-crb/crown.jpg';
import bootesUrl from './t-crb/bootes.jpg';
import lyraUrl from './t-crb/lyra.jpg';
import fieldUrl from './t-crb/field.jpg';
import todayUrl from './t-crb/today.jpg';
import uraniaUrl from './t-crb/urania.jpg';
import siriusUrl from './t-crb/sirius.jpg';
import binaryUrl from './t-crb/art-binary.jpg';
import discUrl from './t-crb/art-disc.jpg';
import blastUrl from './t-crb/art-blast.jpg';
import v407Url from './t-crb/v407.jpg';
import novaeUrl from './t-crb/fermi-novae.jpg';
import gammaUrl from './t-crb/gamma-sky.jpg';
import glastUrl from './t-crb/glast.jpg';
import rsophUrl from './t-crb/rsoph.jpg';
import tpyxUrl from './t-crb/tpyx.jpg';
import gkperUrl from './t-crb/gkper.jpg';

setTimeline(words as [string, number][]);
const raw = {
  crown: load(crownUrl),
  bootes: load(bootesUrl),
  lyra: load(lyraUrl),
  field: load(fieldUrl),
  today: load(todayUrl),
  urania: load(uraniaUrl),
  sirius: load(siriusUrl),
  binary: load(binaryUrl),
  disc: load(discUrl),
  blast: load(blastUrl),
  v407: load(v407Url),
  novae: load(novaeUrl),
  gamma: load(gammaUrl),
  glast: load(glastUrl),
  rsoph: load(rsophUrl),
  tpyx: load(tpyxUrl),
  gkper: load(gkperUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
const lift: Record<string, number> = { crown: 1.35, bootes: 1.3, lyra: 1.2, field: 1.15, today: 1.4, sirius: 1.1, urania: 1.0, glast: 1.0, rsoph: 1.3, gamma: 1.1 };
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['earth'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, lift[k] ?? 1.05);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const plateInk = '#2a1d3a';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function night() {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
}
function star(x: number, y: number, r: number, a = 1, warm = false) {
  lensGlow(x, y, r * 4, warm ? '#ffd9c9' : '#e9e2ff', 0.5 * a);
  c.save();
  c.globalAlpha *= a;
  sphere(x, y, r, warm ? ['#fffbe8', '#ffd9c9', '#f0878f', '#873f40'] : ['#ffffff', '#f4ecf6', '#c9b6ff', '#6d5fc4']);
  c.restore();
}
function ring(x: number, y: number, r: number, a: number, color = ink, w = 2) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.stroke();
  c.restore();
}
function axes(x0: number, y0: number, x1: number, y1: number, xl: string, yl: string, a = 1) {
  c.save();
  c.globalAlpha *= a;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  c.restore();
  label(xl, x1, y1 + 34, a, 18, muted, 'right');
  label(yl, x0 - 8, y0 - 16, a, 18, muted, 'left');
}
function card(x: number, y: number, w: number, h: number, a = 1) {
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = grad(x, y, 0, h, ['#1e1a3acc', '#2e1d2dcc']);
  c.fillRect(x, y, w, h);
  c.strokeStyle = '#c9b9dd44';
  c.lineWidth = 1;
  c.strokeRect(x, y, w, h);
  c.restore();
}

// Where T CrB lies in the NOIRLab/Slawik photo (fit to ε, δ, α and ι CrB).
const TX = 0.4466,
  TY = 0.6776;
// The seven arc stars of the crown in the same photo, west (α) to east (ι).
const arcStars: [number, number][] = [
  [0.61, 0.52],
  [0.645, 0.583],
  [0.606, 0.653],
  [0.555, 0.665],
  [0.513, 0.673],
  [0.457, 0.65],
  [0.437, 0.567],
];
/** The crown photograph, full frame, with T CrB marked. */
function crownView(t: number, zoom: number, fx: number, fy: number, opts: { ring?: number; flare?: number; caption?: string; arc?: number; capA?: number } = {}) {
  night();
  const w = W + 80,
    h = H + 80;
  framed(P.crown, W / 2, H / 2, w, h, zoom, fx, fy);
  const [x, y] = framedPoint(P.crown, W / 2, H / 2, w, h, zoom, fx, fy, TX, TY);
  if (opts.arc) {
    const pts = arcStars.map(([u, v]) => framedPoint(P.crown, W / 2, H / 2, w, h, zoom, fx, fy, u, v));
    c.save();
    c.globalAlpha = 0.5 * opts.arc;
    c.setLineDash([4, 8]);
    line(pts, '#c9b9dd', 1.5);
    c.setLineDash([]);
    c.restore();
  }
  if (opts.flare) {
    const f = opts.flare;
    lensGlow(x, y, 120 * f, '#fff4ea', 0.75 * f);
    lensGlow(x, y, 34 * f, '#ffffff', f);
    for (const a of [0, Math.PI / 2]) {
      c.save();
      c.globalAlpha = 0.5 * f;
      line([[x - Math.cos(a) * 90 * f, y - Math.sin(a) * 90 * f], [x + Math.cos(a) * 90 * f, y + Math.sin(a) * 90 * f]], '#fff4ea', 1.5);
      c.restore();
    }
  }
  ring(x, y, 26 + 3 * Math.sin(t * 2), opts.ring ?? 0, ink, 2);
  if (opts.ring) label('T CrB', x + 36, y + 8, opts.ring, 22, ink);
  scrim();
  if (opts.caption) label(opts.caption, 80, 670, opts.capA ?? ease(t, 0.5, 1.5), 20, muted);
  return [x, y] as [number, number];
}

// ── Light curves: schematics traced from AAVSO visual and V-band data ─────
const curve1946: [number, number][] = [
  [1944.4, 9.8], [1944.9, 9.8], [1945.2, 9.85], [1945.32, 9.95], [1945.42, 10.35], [1945.5, 10.45], [1945.65, 10.4],
  [1945.8, 10.32], [1945.95, 10.28], [1946.1, 10.25], [1946.107, 3.0], [1946.115, 3.9], [1946.125, 5.2], [1946.14, 7.0], [1946.16, 8.6],
  [1946.19, 9.4], [1946.25, 9.8], [1946.33, 9.9], [1946.4, 9.4], [1946.45, 8.6], [1946.5, 8.1], [1946.58, 8.0], [1946.66, 8.4],
  [1946.75, 9.0], [1946.85, 9.4], [1947.0, 9.7], [1947.4, 9.8], [1947.85, 9.7],
];
const curveNow: [number, number][] = [
  [2008, 10.25], [2011, 10.2], [2014.0, 10.2], [2015.1, 10.0], [2015.6, 9.6], [2016.0, 9.4], [2016.3, 9.25], [2016.8, 9.45], [2017.5, 9.6],
  [2018.5, 9.7], [2019.5, 9.75], [2020.5, 9.8], [2021.5, 9.8], [2022.5, 9.85], [2023.15, 9.9], [2023.45, 10.2], [2023.8, 10.25],
  [2024.2, 10.15], [2024.4, 9.95], [2024.9, 9.95], [2025.5, 10.0], [2026.0, 10.05], [2026.5, 10.25],
];
const interp = (pts: [number, number][], x: number) => {
  for (let i = 1; i < pts.length; i++)
    if (x <= pts[i][0]) {
      const [x0, y0] = pts[i - 1],
        [x1, y1] = pts[i];
      return mix(y0, y1, (x - x0) / (x1 - x0 || 1));
    }
  return pts[pts.length - 1][1];
};
/** A light curve in a box: years on x, magnitude on y (bright up), drawn up to `draw`. */
function lightCurve(pts: [number, number][], box: [number, number, number, number], yr: [number, number], mag: [number, number], draw: number, color = coral, w = 2.6) {
  const [x0, y0, x1, y1] = box;
  const Xf = (y: number) => mix(x0, x1, (y - yr[0]) / (yr[1] - yr[0])),
    Yf = (m: number) => mix(y0, y1, (m - mag[0]) / (mag[1] - mag[0]));
  const end = mix(yr[0], yr[1], draw);
  const out: [number, number][] = [];
  for (let i = 0; i <= 600; i++) {
    const yv = mix(yr[0], yr[1], i / 600);
    if (yv > end) break;
    if (yv < pts[0][0] || yv > pts[pts.length - 1][0]) continue;
    out.push([Xf(yv), Yf(interp(pts, yv))]);
  }
  // Add the exact eruption vertex so the spike is not cut by sampling.
  for (const [px, py] of pts) if (px <= end && px >= yr[0] && py < 6) out.push([Xf(px), Yf(py)]);
  out.sort((a, b) => a[0] - b[0]);
  line(out, color, w);
  if (out.length) lensGlow(out[out.length - 1][0], out[out.length - 1][1], 12, '#ffd9c9', 0.7);
  return { Xf, Yf };
}

// ── 01 Any night now ──────────────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  const z = 1.6 + 0.04 * t;
  framed(P.crown, 820, 360, 560, 560, z, 0.53, 0.62);
  const [x, y] = framedPoint(P.crown, 820, 360, 560, 560, z, 0.53, 0.62, TX, TY);
  // The thumbnail's promise: a simulated eruption inside the circle, gone on "It hasn't".
  const h = Math.min(cueAt('it hasnt'), 4.5);
  const fl = ease(t, 0.2, 0.7) * (1 - ease(t, h - 0.05, h + 0.12));
  if (fl > 0) {
    c.save();
    c.beginPath();
    c.rect(540, 80, 560, 560);
    c.clip();
    lensGlow(x, y, 110 * fl, '#fff4ea', 0.8 * fl);
    lensGlow(x, y, 30 * fl, '#ffffff', fl);
    for (const a of [0, Math.PI / 2]) line([[x - Math.cos(a) * 80 * fl, y - Math.sin(a) * 80 * fl], [x + Math.cos(a) * 80 * fl, y + Math.sin(a) * 80 * fl]], `rgba(255,244,234,${0.6 * fl})`, 1.5);
    c.restore();
  }
  ring(x, y, 24, ease(t, 0.1, 0.5), '#fff4ea', 2.5);
  label('simulated eruption', x + 36, y - 30, fl, 18, '#fff4ea');
  label('still waiting', x + 36, y - 30, ease(t, h + 0.2, h + 0.9) * (1 - ease(t, h + 2.5, h + 3.2)), 18, '#fff4ea');
  label('Corona Borealis', 110, 500, ease(t, 0.4, 1.4), 40, plateInk, 'left', 'title');
  label('the Northern Crown', 112, 548, ease(t, 0.8, 1.8), 22, plateInk);
  const size = W / 16,
    fill = ease(t, h + 0.6, h + 2) * 0.3 + ease(t, h + 2.2, h + 3.6) * 0.7;
  for (let i = 0; i < 16 * 9; i++) {
    const a2 = hash(i * 3 + 11),
      kind = hash(i * 7 + 5);
    if (a2 > fill) continue;
    const qx = (i % 16) * size,
      qy = Math.floor(i / 16) * size,
      sz = size * (0.55 + 0.45 * clamp((fill - a2) * 8));
    c.save();
    c.beginPath();
    c.rect(qx + (size - sz) / 2, qy + (size - sz) / 2, sz, sz);
    c.clip();
    cover(kind < 0.55 ? P.crown : kind < 0.7 ? P.field : kind < 0.85 ? P.bootes : P.today, 1.25 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
}
function crownRing(t: number) {
  crownView(t, 1.35 + 0.025 * t, 0.5, 0.62, { ring: ease(t, 0.6, 1.6), arc: ease(t, 0.3, 1.5), caption: 'Corona Borealis · NOIRLab/E. Slawik' });
  label('too faint for the naked eye', 1180, 120, ease(t, 1.5, 2.5), 22, muted, 'right');
}
function flareCrown(t: number) {
  const up = ease(t, 0.6, 1.6),
    down = ease(t, 4.5, 8);
  crownView(t, 1.5 + 0.02 * t, 0.47, 0.66, { ring: 0.6, flare: up * (1 - 0.85 * down), caption: 'the eruption is a simulation, drawn on a real photograph', capA: ease(t, 1, 2) });
  label('February 1946', 100, 150, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
  label('1866: the same star, 80 years earlier', 102, 196, on(t, 'it had done', 1), 22, muted);
}
function lateClock(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 3, 1);
  const x0 = 140,
    x1 = 1140,
    yy = 380;
  const Xf = (y: number) => mix(x0, x1, (y - 1850) / (2040 - 1850));
  line([[x0, yy], [x1, yy]], '#c9b9dd88', 2);
  for (let y = 1860; y <= 2040; y += 20) {
    line([[Xf(y), yy - 6], [Xf(y), yy + 6]], '#c9b9dd88', 1.5);
    label(String(y), Xf(y), yy + 40, 0.7, 16, muted, 'center');
  }
  [1866.36, 1946.11].forEach((y, i) => {
    const a = ease(t, 0.4 + i * 0.6, 1.2 + i * 0.6);
    star(Xf(y), yy - 60, 14, a);
    label(i ? '1946' : '1866', Xf(y), yy - 100, a, 24, ink, 'center');
  });
  const ex = ease(t, 2, 4);
  c.save();
  c.globalAlpha = ex;
  c.setLineDash([6, 8]);
  line([[Xf(1946.1), yy - 140], [Xf(2026), yy - 140]], '#f0878f', 2);
  c.setLineDash([]);
  c.restore();
  label('+ 80 years → 2026', mix(Xf(1946), Xf(2026), 0.5), yy - 156, ex, 22, coral, 'center');
  ring(Xf(2026.1), yy - 60, 16, ex, coral, 2);
  const now = Xf(2026.95);
  line([[now, yy - 200], [now, yy + 80]], `rgba(244,236,246,${0.8 * ease(t, 4, 5)})`, 2);
  label('today: still waiting', now + 14, yy + 110, on(t, 'by now', 1) || ease(t, 5, 6), 24, ink, 'left');
}
function title(t: number) {
  night();
  framed(P.crown, 860, 360, 900, 820, 1.5 + 0.02 * t, 0.47, 0.64);
  const [x, y] = framedPoint(P.crown, 860, 360, 900, 820, 1.5 + 0.02 * t, 0.47, 0.64, TX, TY);
  ring(x, y, 24, ease(t, 0.5, 1.5), ink, 2);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Star', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('That Is Late', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
}

// ── 02 The question ───────────────────────────────────────────────────────
function todayPhoto(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.today, 820, 360, 600, 600, 1.4 + 0.02 * t, 0.5, 0.49);
  ring(820, 360 + (0.5 - 0.49) * 600, 30, ease(t, 0.8, 1.8), ink, 2);
  label('T Coronae Borealis', 100, 300, ease(t, 0.3, 1.3), 40, ink, 'left', 'title');
  label('“T CrB”', 102, 346, ease(t, 0.6, 1.6), 24, muted);
  label('≈ 3,000 light-years', 102, 420, on(t, 'three thousand', 1) || ease(t, 3, 4), 26, lime);
  label('23 June 2026: still quiet · K. Heider, CC BY-SA 4.0', 102, 610, ease(t, 1, 2), 18, muted);
}
function threeThreads(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 9, 1);
  const items: [string, string][] = [
    ['two eruptions', 'two eruptions'],
    ['a warning sign', 'warning sign'],
    ['predictions that missed', 'predictions'],
  ];
  items.forEach(([s, ph], i) => {
    const a = on(t, ph, 1) || ease(t, 1 + i * 1.5, 2 + i * 1.5);
    const cx = 240 + i * 400;
    card(cx - 170, 200, 340, 240, a);
    c.save();
    c.globalAlpha = a;
    if (i === 0) {
      lightCurve(curve1946, [cx - 140, 230, cx + 140, 410], [1945.9, 1946.4], [2.5, 10.5], clamp((t - 1) / 3));
    } else if (i === 1) {
      lightCurve(curveNow, [cx - 140, 230, cx + 140, 410], [2020, 2025], [9.6, 10.4], clamp((t - 2) / 3), lilac);
    } else {
      ['2024', 'Mar 2025', 'Nov 2025', 'Jun 2026'].forEach((d, k) => {
        label(d, cx - 120, 260 + k * 42, 1, 20, ink);
        line([[cx - 130, 252 + k * 42], [cx + 40 + 30 * (d.length / 8), 252 + k * 42]], `rgba(240,135,143,${ease(t, 4 + k * 0.5, 4.6 + k * 0.5)})`, 2);
      });
    }
    c.restore();
    label(s, cx, 490, a, 24, ink, 'center');
  });
  label('when?', 640, 620, on(t, 'when will it', 1), 44, ink, 'center', 'title');
}

// ── 03 A crown between two lights ─────────────────────────────────────────
const skyStars: [string, number, number, number][] = [
  // name, RA (h), Dec (°), visual magnitude
  ['Vega', 18.616, 38.78, 0.0], ['Arcturus', 14.261, 19.18, -0.05],
  ['Dubhe', 11.062, 61.75, 1.8], ['Merak', 11.031, 56.38, 2.4], ['Phecda', 11.897, 53.69, 2.4], ['Megrez', 12.257, 57.03, 3.3],
  ['Alioth', 12.9, 55.96, 1.8], ['Mizar', 13.399, 54.93, 2.2], ['Alkaid', 13.792, 49.31, 1.9],
  ['Izar', 14.75, 27.07, 2.4], ['Muphrid', 13.911, 18.4, 2.7], ['Seginus', 14.535, 38.31, 3.0], ['Nekkar', 15.032, 40.39, 3.5], ['δ Boo', 15.258, 33.31, 3.5], ['ρ Boo', 14.53, 30.37, 3.6],
  ['θ CrB', 15.549, 31.36, 4.1], ['β CrB', 15.464, 29.11, 3.7], ['Alphecca', 15.578, 26.71, 2.2], ['γ CrB', 15.712, 26.3, 3.8], ['δ CrB', 15.827, 26.07, 4.6], ['ε CrB', 15.96, 26.88, 4.1], ['ι CrB', 16.024, 29.85, 4.9],
  ['Kornephoros', 16.504, 21.49, 2.8], ['ζ Her', 16.688, 31.6, 2.8], ['η Her', 16.715, 38.92, 3.5], ['π Her', 17.251, 36.81, 3.2], ['ε Her', 17.005, 30.93, 3.9],
  ['Sheliak', 18.835, 33.36, 3.5], ['Sulafat', 18.982, 32.69, 3.3],
];
const skyXY = (ra: number, dec: number): [number, number] => [640 - (ra - 15.3) * 15 * Math.cos((dec * Math.PI) / 180) * 13, 360 - (dec - 40.5) * 13];
const SK = Object.fromEntries(skyStars.map(([n, ra, de]) => [n, skyXY(ra, de)])) as Record<string, [number, number]>;
const TCRB = skyXY(15.992, 25.92);
const figures: string[][] = [
  ['Dubhe', 'Merak', 'Phecda', 'Megrez', 'Dubhe'],
  ['Megrez', 'Alioth', 'Mizar', 'Alkaid'],
  ['Arcturus', 'Izar', 'δ Boo', 'Nekkar', 'Seginus', 'ρ Boo', 'Arcturus', 'Muphrid'],
  ['θ CrB', 'β CrB', 'Alphecca', 'γ CrB', 'δ CrB', 'ε CrB', 'ι CrB'],
  ['Kornephoros', 'ζ Her', 'ε Her', 'π Her', 'η Her', 'ζ Her'],
  ['Vega', 'Sheliak', 'Sulafat', 'Vega'],
];
function skyMap(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#0b0a20', '#1a1438', '#2e1d2d']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 120, 21, 0.4);
  figures.forEach((f, i) => {
    const a = [ease(t, 0.5, 1.5), ease(t, 1, 2), on(t, 'start with arcturus', 1) || ease(t, 6, 7), ease(t, 0.3, 1.2), 0.5 * ease(t, 2, 3), on(t, 'vega', 1) || ease(t, 6, 7)][i];
    c.save();
    c.globalAlpha = 0.45 * a;
    line(f.map((n) => SK[n]), '#c9b9dd', 1.3);
    c.restore();
  });
  skyStars.forEach(([n, , , m]) => {
    const [x, y] = SK[n];
    const r = Math.max(1.4, 5.2 - m * 1.1);
    lensGlow(x, y, r * 5, n === 'Arcturus' ? '#ffd9c9' : '#e9e2ff', 0.45);
    dot(x, y, r, n === 'Arcturus' ? '#ffe1cf' : '#f4ecf6');
  });
  // The arc from the Dipper's handle down to Arcturus.
  const arcA = on(t, 'big dippers', 1.5) || ease(t, 2.5, 4);
  if (arcA > 0) {
    c.save();
    c.globalAlpha = arcA;
    c.setLineDash([5, 8]);
    const a0 = SK.Mizar,
      a1 = SK.Alkaid,
      a2 = SK.Arcturus;
    line(path((u) => [mix(mix(a0[0], a1[0] + 60, u), mix(a1[0] + 60, a2[0], u), u), mix(mix(a0[1], a1[1] + 120, u), mix(a1[1] + 120, a2[1], u), u)], 60), '#ffd9c9', 1.6);
    c.setLineDash([]);
    c.restore();
  }
  label('Arcturus', SK.Arcturus[0] + 18, SK.Arcturus[1] + 6, ease(t, 1, 2), 22, ink);
  label('Vega', SK.Vega[0] + 16, SK.Vega[1] - 12, ease(t, 1.5, 2.5), 22, ink);
  label('Big Dipper', SK.Megrez[0] - 20, SK.Megrez[1] + 70, ease(t, 1, 2), 18, muted, 'left');
  label('Northern Crown', SK.Alphecca[0] - 10, SK.Alphecca[1] + 52, ease(t, 1, 2), 20, ink, 'center');
  const third = on(t, 'roughly a third', 1.5);
  if (third > 0) {
    c.save();
    c.globalAlpha = third;
    c.setLineDash([3, 7]);
    line([SK.Arcturus, SK.Vega], '#a99cf0', 1.4);
    c.setLineDash([]);
    c.restore();
  }
  ring(TCRB[0], TCRB[1], 16, on(t, 'eastern end', 1), coral, 2);
  label('T CrB', TCRB[0] - 22, TCRB[1] + 30, on(t, 'eastern end', 1), 18, coral, 'right');
  label('summer evening, high in the sky · schematic', 100, 110, ease(t, 1, 2), 16, muted, 'left');
}
function bootesPhoto(t: number) {
  night();
  framed(P.bootes, W / 2, H / 2, W + 80, H + 80, 1.4 + 0.03 * t, 0.585, 0.66);
  const [x, y] = framedPoint(P.bootes, W / 2, H / 2, W + 80, H + 80, 1.4 + 0.03 * t, 0.585, 0.66, 0.585, 0.69);
  ring(x, y, 40, ease(t, 0.5, 1.4), ink, 2);
  label('Arcturus', x + 52, y + 8, ease(t, 0.6, 1.5), 26, ink);
  scrim();
  label('Boötes · NOIRLab/E. Slawik', 80, 670, ease(t, 0.5, 1.5), 20, muted);
}
function lyraPhoto(t: number) {
  night();
  framed(P.lyra, W / 2, H / 2, W + 80, H + 80, 1.35 + 0.03 * t, 0.58, 0.45);
  const [x, y] = framedPoint(P.lyra, W / 2, H / 2, W + 80, H + 80, 1.35 + 0.03 * t, 0.58, 0.45, 0.585, 0.43);
  ring(x, y, 44, ease(t, 0.5, 1.4), ink, 2);
  label('Vega', x + 56, y + 8, ease(t, 0.6, 1.5), 26, ink);
  scrim();
  label('Lyra and the Milky Way · NOIRLab/E. Slawik', 80, 670, ease(t, 0.5, 1.5), 20, muted);
}
function fieldPhoto(t: number) {
  night();
  const z = 1.02 + 0.06 * ease(t, 0, 12);
  framed(P.field, W / 2, H / 2, W + 80, H + 80, z, 0.35, 0.72);
  scrim();
  label('Corona Borealis, T CrB marked lower left · G. Donatiello, CC0', 80, 670, ease(t, 0.5, 1.5), 20, muted);
  label('≈ 10,000 × fainter than Vega', 1180, 590, on(t, 'ten thousand', 1), 26, lime, 'right');
}

// ── 04 The night of May twelfth ───────────────────────────────────────────
function uraniaCard(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.urania, 860, 360, 760, 680, 1.3 + 0.08 * ease(t, 0, 10), 0.75, 0.46);
  label('12 May 1866', 100, 150, ease(t, 0.5, 1.5), 40, ink, 'left', 'title');
  label('Tuam, Ireland', 102, 196, ease(t, 0.9, 1.9), 22, muted);
  label('Urania’s Mirror, 1824 · Sidney Hall', 102, 650, ease(t, 1, 2), 18, muted);
}
function chart1866(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#0b0a20', '#1a1438', '#2e1d2d']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 90, 33, 0.3);
  // An observer's chart: the crown, and a new star just outside its eastern end.
  const pts = arcStars.map(([u, v]) => [640 + (u - 0.54) * 3200, 320 + (v - 0.6) * 3200] as [number, number]);
  const draw = ease(t, 0.3, 3);
  c.save();
  c.globalAlpha = 0.6;
  line(pts.slice(0, Math.max(1, Math.ceil(draw * pts.length))), '#c9b9dd', 1.5);
  c.restore();
  pts.forEach(([x, y], i) => {
    lensGlow(x, y, i === 2 ? 26 : 16, '#e9e2ff', 0.5);
    dot(x, y, i === 2 ? 5.5 : 3.6, '#f4ecf6');
  });
  label('Alphecca', pts[2][0] + 18, pts[2][1] + 30, ease(t, 1, 2), 20, muted, 'left', 'italic');
  label('12 May 1866', 100, 150, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  const tx = 640 + (TX - 0.54) * 3200,
    ty = 320 + (TY - 0.6) * 3200;
  const nw = on(t, 'should not', 1) || ease(t, 2.5, 3.5);
  lensGlow(tx, ty, 90 * nw, '#fff4ea', 0.7 * nw);
  c.save();
  c.globalAlpha = nw;
  c.fillStyle = '#fff4ea';
  c.translate(tx, ty);
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 6 : 16,
      a = (i / 10) * tau - Math.PI / 2;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  c.closePath();
  c.fill();
  c.restore();
  label('new star', tx + 30, ty - 4, nw, 24, ink, 'left');
  label('≈ magnitude 2, as bright as the North Star', tx + 30, ty + 30, on(t, 'north star', 1), 22, lime, 'left');
  label('positions from the photograph · schematic', 1180, 680, 1, 16, muted, 'right');
}
function fadeWeek(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    x1 = 1080,
    y0 = 150,
    y1 = 540;
  axes(x0, y0, x1, y1, 'days after the peak →', 'brightness (magnitude)');
  const Xd = (d: number) => mix(x0, x1, d / 14),
    Ym = (m: number) => mix(y0, y1, (m - 1.5) / 9);
  for (const m of [2, 4, 6, 8, 10]) label(String(m), x0 - 14, Ym(m) + 6, 1, 16, muted, 'right');
  for (const d of [0, 7, 14]) label(String(d), Xd(d), y1 + 26, 1, 16, muted, 'center');
  c.save();
  c.setLineDash([6, 8]);
  line([[x0, Ym(6)], [x1, Ym(6)]], '#a99cf0aa', 1.5);
  c.setLineDash([]);
  c.restore();
  label('naked-eye limit', x1, Ym(6) - 12, ease(t, 0.5, 1.5), 18, lilac, 'right');
  const draw = ease(t, 0.5, 7);
  const pts = path((u) => [Xd(u * 14 * draw), Ym(Math.min(10, 2 + 0.75 * u * 14 * draw))], 80);
  line(pts, coral, 2.8);
  lensGlow(pts[pts.length - 1][0], pts[pts.length - 1][1], 14, '#ffd9c9', 0.8);
  label('about a week', Xd(5.3), Ym(6) - 40, on(t, 'within about a week', 1), 24, ink, 'center');
  label('schematic', x1, 640, 1, 16, muted, 'right');
}

// ── 05 The first spectrum ─────────────────────────────────────────────────
function prism(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 50, 31, 1);
  star(140, 330, 12, 1);
  const beam = ease(t, 0.3, 2);
  line([[160, 330], [mix(160, 560, beam), 330]], '#fff4eacc', 4);
  c.fillStyle = grad(520, 250, 120, 160, ['#c9b6ffaa', '#3b3c9a88']);
  c.beginPath();
  c.moveTo(600, 230);
  c.lineTo(690, 420);
  c.lineTo(510, 420);
  c.closePath();
  c.fill();
  c.strokeStyle = '#f4ecf6aa';
  c.lineWidth = 1.5;
  c.stroke();
  const fan = ease(t, 1.5, 3.5);
  const cols = ['#3b3c9a', '#6d5fc4', '#9a6bc8', '#b073c4', '#d27a9e', '#f0878f', '#ffd9c9'];
  cols.forEach((col, i) => {
    c.save();
    c.globalAlpha = 0.85 * fan;
    line([[640, 340], [mix(640, 1180, fan), 210 + i * 36]], col, 5);
    c.restore();
  });
  label('a spectroscope splits light into its colors', 640, 600, ease(t, 1, 2), 24, ink, 'center');
  label('William Huggins & William Allen Miller, London', 640, 640, ease(t, 1.5, 2.5), 20, muted, 'center');
}
function spectrum66(t: number, g: number) {
  dusk(g, 0.25);
  // The spectrum in the channel's palette (short wavelengths left, long right).
  c.save();
  c.globalAlpha = ease(t, 0.2, 1);
  c.fillStyle = grad(nmX(400), 0, nmX(700) - nmX(400), 0, ['#1e1f55', '#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffd9c9']);
  c.fillRect(nmX(400), 250, nmX(700) - nmX(400), 44);
  c.restore();
  for (let i = 0; i < 16; i++) {
    const nm = 420 + hash(i + 40) * 270,
      w = 2 + 8 * hash(i + 41);
    c.fillStyle = `rgba(13,10,30,${0.65 * ease(t, 0.5, 2)})`;
    c.fillRect(nmX(nm) - w / 2, 250, w, 44);
  }
  const em = on(t, 'bright lines', 1.2) || ease(t, 5, 6);
  for (const nm of [656.3, 486.1, 434.0]) {
    lensGlow(nmX(nm), 272, 34, '#ffffff', 0.7 * em);
    c.fillStyle = `rgba(255,255,255,${em})`;
    c.fillRect(nmX(nm) - 2, 244, 4, 56);
  }
  label('shorter wavelengths', nmX(400), 330, ease(t, 0.5, 1.5), 16, muted);
  label('longer', nmX(700), 330, ease(t, 0.5, 1.5), 16, muted, 'right');
  label('cool star: dark bands', nmX(400), 230, ease(t, 0.5, 1.5), 20, muted);
  label('plus bright hydrogen lines', nmX(656), 380, em, 22, ink, 'center');
  label('the first spectrum of an exploding star · 16 May 1866', 640, 560, on(t, 'first time', 1), 24, ink, 'center');
  label('schematic', 1180, 650, 1, 16, muted, 'right');
}
// ── 06 Eighty years later ─────────────────────────────────────────────────
function flare46(t: number) {
  const up = ease(t, 2.5, 3.6),
    down = ease(t, 8, 12);
  crownView(t, 1.45 + 0.02 * t, 0.47, 0.66, { ring: 0.7, flare: up * (1 - 0.85 * down), caption: 'eruption simulated on a real photograph · NOIRLab/E. Slawik', capA: ease(t, 1, 2) });
  label('9 February 1946', 100, 150, on(t, 'ninth of february', 1) || ease(t, 2.5, 3.5), 44, ink, 'left', 'title');
  label('peak ≈ magnitude 3', 102, 198, on(t, 'magnitude three', 1), 24, lime);
}
function twoEruptions(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 180,
    x1 = 1120,
    y0 = 150,
    y1 = 520;
  const Xf = (y: number) => mix(x0, x1, (y - 1850) / (1960 - 1850)),
    Ym = (m: number) => mix(y0, y1, (m - 1.5) / 9);
  axes(x0, y0, x1, y1, 'year →', 'brightness (magnitude)');
  for (const m of [2, 4, 6, 8, 10]) label(String(m), x0 - 14, Ym(m) + 6, 1, 16, muted, 'right');
  for (let y = 1860; y <= 1950; y += 10) label(String(y), Xf(y), y1 + 30, 0.7, 15, muted, 'center');
  line([[x0, Ym(10)], [x1, Ym(10)]], '#c9b9dd66', 1.2);
  ([[1866.36, 2.0], [1946.11, 3.0]] as [number, number][]).forEach(([y, pk], i) => {
    const a = ease(t, 0.4 + i * 0.8, 1.2 + i * 0.8);
    c.save();
    c.globalAlpha = a;
    // At this scale an eruption is a needle: up in a day, gone within weeks.
    line([[Xf(y) - 1, Ym(10)], [Xf(y), Ym(pk)], [Xf(y) + 2, Ym(8.5)], [Xf(y) + 4, Ym(10)]], coral, 2.6);
    c.restore();
    lensGlow(Xf(y), Ym(pk), 20, '#fff4ea', a);
    label(`${i ? '1946' : '1866'} · peak ≈ magnitude ${pk}`, Xf(y) + (i ? -14 : 14), Ym(pk) + 6, a, 20, lime, i ? 'right' : 'left');
  });
  const k = on(t, 'recurrent nova', 1.2);
  c.save();
  c.globalAlpha = k;
  c.setLineDash([6, 8]);
  line([[Xf(1866.4), Ym(1.0)], [Xf(1946.1), Ym(1.0)]], '#a99cf0', 2);
  c.setLineDash([]);
  c.restore();
  label('≈ 80 years', mix(Xf(1866), Xf(1946), 0.5), Ym(1.0) - 14, k, 26, lime, 'center');
  label('a recurrent nova: one star, erupting again and again', 640, 620, k, 24, ink, 'center');
  label('schematic', 1180, 680, 1, 16, muted, 'right');
}
// ── 07 Two stars, not one ─────────────────────────────────────────────────
const artBinary = photoShot(() => P.binary, 0.6, 0.5, 'Artist’s impression: red giant and white dwarf with its disc · NASA/GSFC', 1.05, 0.03);
function binaryScale(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 80, 41, 1);
  const R = 230;
  sphere(400, 380, R, ['#ffe1cf', '#f0878f', '#873f40', '#2a1520']);
  lensGlow(400, 380, R * 1.3, '#c46d65', 0.3);
  label('red giant', 400, 110, ease(t, 0.5, 1.5), 28, ink, 'center');
  label('≈ 70 × the Sun’s width', 400, 660, on(t, 'seventy times', 1) || ease(t, 3, 4), 24, lime, 'center');
  const wa = on(t, 'white dwarf', 1) || ease(t, 5, 6);
  lensGlow(1000, 380, 60, '#e9e2ff', 0.8 * wa);
  dot(1000, 380, 3, '#ffffff');
  label('white dwarf (drawn far larger than to scale)', 1000, 440, wa, 18, muted, 'center');
  label('the dead core of a star', 1000, 300, wa, 22, ink, 'center');
}
function orbitDiagram(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 43, 1);
  const cx = 640,
    cy = 370,
    a = 250;
  c.save();
  c.globalAlpha = 0.5;
  c.setLineDash([4, 8]);
  c.strokeStyle = '#c9b9dd';
  c.beginPath();
  c.ellipse(cx, cy, a, a * 0.42, 0, 0, tau);
  c.stroke();
  c.setLineDash([]);
  c.restore();
  const ph = t * 0.35;
  const gx = cx - Math.cos(ph) * a * 0.42,
    gy = cy - Math.sin(ph) * a * 0.42 * 0.42,
    wx = cx + Math.cos(ph) * a * 0.58 * 1.7,
    wy = cy + Math.sin(ph) * a * 0.42 * 0.58 * 1.7;
  sphere(gx, gy, 110, ['#ffe1cf', '#f0878f', '#873f40', '#2a1520']);
  lensGlow(wx, wy, 40, '#e9e2ff', 0.9);
  dot(wx, wy, 4, '#ffffff');
  label('one orbit: 228 days', 640, 110, on(t, 'orbit each other', 1) || ease(t, 1, 2), 26, lime, 'center');
  label('separation ≈ 0.96 × Earth–Sun distance', 640, 640, on(t, 'earthsun distance', 1) || ease(t, 4, 5), 24, lime, 'center');
  label('sizes and orbit schematic', 1180, 680, 1, 16, muted, 'right');
}

// ── 08 The dead star ──────────────────────────────────────────────────────
function dwarfScale(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 51, 1);
  globe('earth', 420, 380, 180, { lon: 0.2 * t });
  label('Earth', 420, 610, ease(t, 0.5, 1.5), 24, ink, 'center');
  const s = ease(t, 0.8, 2.2);
  lensGlow(880, 380, 200 * s, '#e9e2ff', 0.6 * s);
  sphere(880, 380, 90 * s, ['#ffffff', '#f4ecf6', '#c9b6ff', '#6d5fc4']);
  label('the white dwarf: ≈ half Earth’s width', 880, 610, s, 24, ink, 'center');
  label('1.35 × the Sun’s mass', 880, 130, on(t, 'one point three five', 1) || ease(t, 2.5, 3.5), 30, lime, 'center');
  label('a teaspoon weighs many tons', 880, 180, on(t, 'teaspoon', 1), 22, muted, 'center');
}
function siriusPhoto(t: number, g: number) {
  dusk(g, 0.3);
  const z = 1.0 + 0.03 * t;
  framed(P.sirius, 860, 360, 600, 660, z, 0.4, 0.55);
  const [x, y] = framedPoint(P.sirius, 860, 360, 600, 660, z, 0.4, 0.55, 0.283, 0.74);
  ring(x, y, 22, ease(t, 0.8, 1.8), ink, 2);
  label('Sirius B', x - 30, y + 54, ease(t, 1, 2), 24, ink, 'center');
  label('a white dwarf', 100, 300, ease(t, 0.4, 1.4), 40, ink, 'left', 'title');
  label('beside Sirius, the brightest star', 102, 346, ease(t, 0.8, 1.8), 22, muted);
  label('NASA, ESA, H. Bond (STScI), M. Barstow', 102, 640, ease(t, 0.5, 1.5), 18, muted);
}
function massLimit(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 50, 53, 1);
  const x0 = 200,
    x1 = 1080,
    y = 360;
  const Xm = (m: number) => mix(x0, x1, (m - 0.5) / 1.0);
  c.fillStyle = grad(x0, 0, x1 - x0, 0, ['#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f']);
  c.fillRect(x0, y - 10, x1 - x0, 20);
  for (const m of [0.6, 0.8, 1.0, 1.2, 1.4]) label(m.toFixed(1), Xm(m), y + 50, 1, 18, muted, 'center');
  label('white dwarf mass, in Suns', x0, y + 96, 1, 18, muted);
  line([[Xm(1.4), y - 60], [Xm(1.4), y + 20]], '#ffffff', 2);
  label('limit ≈ 1.4', Xm(1.4), y - 74, ease(t, 0.5, 1.5), 22, ink, 'center');
  const sa = ease(t, 0.8, 2);
  ring(Xm(1.02), y, 14, sa, '#c9b9dd', 2);
  label('Sirius B ≈ 1.0', Xm(1.02), y - 30, sa, 20, muted, 'center');
  const ta = on(t, 'heavier still', 1) || ease(t, 1.5, 2.5);
  lensGlow(Xm(1.35), y, 30, '#ddf65e', 0.5 * ta);
  ring(Xm(1.35), y, 16, ta, lime, 2.5);
  label('T CrB ≈ 1.35', Xm(1.35) - 10, y - 100, ta, 24, lime, 'right');
  label('the heavier the dwarf, the stronger its surface gravity', 640, 610, on(t, 'surface gravity', 1), 22, ink, 'center');
}

// ── 09 Stealing fuel ──────────────────────────────────────────────────────
function rocheDiagram(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 50, 61, 1);
  const gx = 430,
    wx = 900,
    cy = 370;
  // Figure-eight Roche lobes (schematic).
  const lobe = (x: number, r: number, dir: number) =>
    path((u) => {
      const a = u * tau,
        k = 1 + 0.35 * Math.max(0, Math.cos(a) * dir) ** 4;
      return [x + Math.cos(a) * r * k, cy + Math.sin(a) * r * 0.86];
    }, 120);
  c.save();
  c.globalAlpha = 0.6 * ease(t, 0.3, 1.3);
  c.setLineDash([5, 7]);
  line(lobe(gx, 250, 1), '#c9b9dd', 1.5);
  line(lobe(wx, 180, -1), '#c9b9dd', 1.5);
  c.setLineDash([]);
  c.restore();
  sphere(gx, cy, 236, ['#ffe1cf', '#f0878f', '#873f40', '#2a1520']);
  // Stream from the inner point, curving into a disc.
  const flow = ease(t, 1, 3);
  for (let i = 0; i < 70; i++) {
    const u = ((t * 0.25 + i / 70) % 1) * flow;
    const sx = mix(gx + 300, wx - 20, Math.min(1, u * 1.4)),
      sy = cy + 60 * Math.sin(Math.min(1, u * 1.4) * 2.2) * (u < 0.7 ? 1 : 0);
    const a = u * 14,
      r = mix(110, 10, clamp((u - 0.7) / 0.3));
    const [x, y] = u < 0.7 ? [sx, sy] : [wx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.3];
    dot(x, y, 2, '#ffd9c9');
  }
  c.save();
  c.globalAlpha = ease(t, 3, 5);
  c.fillStyle = grad(wx - 110, cy, 220, 0, ['#f0878f00', '#ffd9c988', '#f0878f00']);
  c.beginPath();
  c.ellipse(wx, cy, 110, 24, 0, 0, tau);
  c.fill();
  c.restore();
  lensGlow(wx, cy, 30, '#ffffff', 0.9);
  label('gas spills over', 680, 230, on(t, 'spills over', 1) || ease(t, 2, 3), 22, ink, 'center');
  label('accretion disc', wx, cy + 80, on(t, 'accretion disk', 1) || ease(t, 5, 6), 22, ink, 'center');
  label('schematic', 1180, 680, 1, 16, muted, 'right');
}
const artDisc = photoShot(() => P.disc, 0.45, 0.5, 'Artist’s impression: the disc around the white dwarf · NASA/GSFC', 1.08, 0.03);
function layerBuild(t: number, g: number) {
  dusk(g, 0.3);
  // A slice of the white dwarf's surface, curving across the bottom of the frame.
  const R = 1800,
    cx = 640,
    cy = 520 + R;
  c.fillStyle = grad(0, 420, 0, 300, ['#e9e2ff', '#6d5fc4', '#1e1f55']);
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.fill();
  const thick = 8 + 60 * ease(t, 0.5, 14);
  c.fillStyle = grad(0, 520 - thick, 0, thick, ['#ffd9c9cc', '#f0878f99']);
  c.beginPath();
  c.arc(cx, cy, R + thick, Math.PI * 1.3, Math.PI * 1.7);
  c.arc(cx, cy, R, Math.PI * 1.7, Math.PI * 1.3, true);
  c.closePath();
  c.fill();
  for (let i = 0; i < 40; i++) {
    const u = (t * 0.2 + hash(i)) % 1;
    dot(100 + hash(i + 3) * 1080, mix(60, 500 - thick, u), 2, '#ffd9c9');
  }
  label('fresh hydrogen, layer by layer', 640, 140, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('white dwarf surface', 640, 640, ease(t, 1, 2), 20, muted, 'center');
  label('squeezed and heated by gravity', 640, 186, on(t, 'squeezed', 1), 22, coral, 'center');
}

// ── 10 The runaway ────────────────────────────────────────────────────────
function ignition(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 220,
    y0 = 140,
    h = 420;
  // A temperature gauge rising to the ignition line.
  c.fillStyle = '#1e1a3a';
  c.fillRect(x0, y0, 60, h);
  const lev = ease(t, 0.5, 6);
  c.fillStyle = grad(x0, y0 + h, 0, -h, ['#6d5fc4', '#f0878f', '#fff4ea']);
  c.fillRect(x0, y0 + h - h * lev * 0.92, 60, h * lev * 0.92);
  line([[x0 - 20, y0 + h * 0.15], [x0 + 80, y0 + h * 0.15]], '#ffffff', 2);
  label('critical point', x0 + 96, y0 + h * 0.15 + 8, ease(t, 0.5, 1.5), 22, ink);
  label('pressure and temperature', x0 + 30, y0 + h + 40, 1, 18, muted, 'center');
  const fuse = on(t, 'fuse into helium', 1.2) || ease(t, 5.5, 6.5);
  // Hydrogen nuclei fusing into helium.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * tau + t * 0.6;
    const r = mix(150, 26, fuse);
    sphere(820 + Math.cos(a) * r, 340 + Math.sin(a) * r, 14, ['#ffffff', '#f4ecf6', '#c9b6ff', '#6d5fc4']);
  }
  if (fuse > 0.9) lensGlow(820, 340, 70, '#fff4ea', 0.8);
  label('hydrogen → helium', 820, 560, fuse, 26, ink, 'center');
  label('the reaction that powers the Sun', 820, 600, fuse, 20, muted, 'center');
}
function runawayLoop(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 60, 73, 1);
  const cx = 640,
    cy = 380,
    R = 200;
  sphere(cx, cy, R, ['#ffffff', '#e9e2ff', '#6d5fc4', '#1e1f55']);
  // One spot ignites; heat speeds fusion; the burning front races round the star.
  const run = Math.min(cueAt('runs away'), 7.5);
  const hx = cx - 110,
    hy = cy - 120;
  const grow = 26 * ease(t, 0.8, 1.6) + 70 * ease(t, 1.6, run) + 520 * ease(t, run, run + 1.8);
  if (grow > 0) {
    c.save();
    c.beginPath();
    c.arc(cx, cy, R, 0, tau);
    c.clip();
    const gr = c.createRadialGradient(hx, hy, 0, hx, hy, grow);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.55, '#fff4ea');
    gr.addColorStop(0.85, '#f0878fcc');
    gr.addColorStop(1, '#f0878f00');
    c.fillStyle = gr;
    c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    c.strokeStyle = `rgba(255,225,207,${0.9 * (1 - ease(t, run + 1.6, run + 2.2))})`;
    c.lineWidth = 6;
    c.beginPath();
    c.arc(hx, hy, grow * 0.86, 0, tau);
    c.stroke();
    c.restore();
    lensGlow(hx, hy, 40 + grow * 0.3, '#fff4ea', 0.5 * ease(t, 0.8, 1.6));
  }
  const shell = ease(t, run + 1.8, run + 6);
  if (shell > 0) {
    ring(cx, cy, R + 260 * shell, 1 - shell, '#ffd9c9', 4);
    lensGlow(cx, cy, R * 1.6, '#fff4ea', 0.6 * (1 - shell));
  }
  label('one spot ignites', hx - 30, hy - 40, ease(t, 1, 2) * (1 - ease(t, run, run + 0.6)), 22, ink, 'right');
  label('heat → faster fusion → more heat', 640, 110, on(t, 'heat makes fusion', 1) || ease(t, 3.5, 4.5), 24, ink, 'center');
  label('the burning front races around the whole star', 640, 650, on(t, 'runs away', 1), 24, coral, 'center');
  label('schematic', 1180, 690, 1, 16, muted, 'right');
}
const artBlast = photoShot(() => P.blast, 0.42, 0.5, 'Artist’s impression: the eruption · NASA/GSFC', 1.05, 0.04);
function blastSpeed(t: number, g: number) {
  artBlast(t);
  label('thousands of km per second', 1180, 120, on(t, 'thousands of kilometers', 1), 26, ink, 'right');
}

// ── 11 Not a supernova ────────────────────────────────────────────────────
function compareSN(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 71, 1);
  card(80, 140, 520, 420, ease(t, 0.2, 1));
  card(680, 140, 520, 420, on(t, 'in a nova', 1) || ease(t, 3, 4));
  const b1 = ease(t, 1, 3);
  lensGlow(340, 330, 220 * b1, '#fff4ea', b1);
  for (let i = 0; i < 40; i++) {
    const a = hash(i) * tau,
      r = 220 * b1 * (0.6 + 0.4 * hash(i + 1));
    dot(340 + Math.cos(a) * r * 0.9, 330 + Math.sin(a) * r * 0.75, 2.2, '#f0878f');
  }
  label('supernova: the star is destroyed', 340, 600, ease(t, 0.5, 1.5), 22, ink, 'center');
  const nb = on(t, 'in a nova', 1) || ease(t, 3, 4);
  sphere(940, 330, 22, ['#ffffff', '#f4ecf6', '#c9b6ff', '#6d5fc4']);
  ring(940, 330, 22 + 120 * ease(t, Math.min(cueAt('in a nova'), 3), Math.min(cueAt('in a nova'), 3) + 3), nb * 0.8, '#ffd9c9', 3);
  label('nova: only the surface layer explodes', 940, 600, nb, 22, ink, 'center');
  label('the white dwarf survives', 940, 640, on(t, 'survives', 1), 22, ink, 'center');
}
function cycleDiagram(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 75, 1);
  // The binary keeps turning while the layer gauge fills, flashes and resets.
  const per = 5.2,
    u = (t % per) / per,
    n = Math.floor(t / per);
  const cx = 470,
    cy = 360;
  const ph = t * 0.9;
  const gx = cx - Math.cos(ph) * 70,
    gy = cy - Math.sin(ph) * 22,
    wx = cx + Math.cos(ph) * 210,
    wy = cy + Math.sin(ph) * 66;
  const behind = Math.sin(ph) < 0;
  const drawWD = () => {
    c.save();
    c.globalAlpha = 0.7;
    c.fillStyle = grad(wx - 60, wy, 120, 0, ['#f0878f00', '#ffd9c999', '#f0878f00']);
    c.beginPath();
    c.ellipse(wx, wy, 60, 12, 0, 0, tau);
    c.fill();
    c.restore();
    lensGlow(wx, wy, 26, '#e9e2ff', 0.9);
    dot(wx, wy, 5, '#ffffff');
  };
  if (behind) drawWD();
  sphere(gx, gy, 140, ['#ffe1cf', '#f0878f', '#873f40', '#2a1520']);
  if (!behind) drawWD();
  const flash = u > 0.92 ? 1 - (u - 0.92) / 0.08 : u < 0.12 && n > 0 ? 1 - u / 0.12 : 0;
  if (flash > 0) {
    lensGlow(wx, wy, 220 * flash, '#fff4ea', flash);
    ring(wx, wy, 30 + 180 * (1 - flash), flash, '#ffd9c9', 3);
  }
  const bx = 960,
    by = 160,
    bw = 70,
    bh = 380;
  card(bx, by, bw, bh, 1);
  const lev = u < 0.92 ? u / 0.92 : 1;
  c.fillStyle = grad(bx, by + bh, 0, -bh, ['#3b3c9a', '#6d5fc4', '#ffd9c9']);
  c.fillRect(bx + 8, by + bh - 8 - (bh - 16) * lev, bw - 16, (bh - 16) * lev);
  line([[bx - 20, by + 14], [bx + bw + 20, by + 14]], '#ffffff', 2);
  label('ignition', bx + bw + 26, by + 22, 1, 20, ink);
  label('hydrogen layer', bx + bw / 2, by + bh + 40, 1, 20, muted, 'center');
  label('each fill ≈ 80 years', bx + bw / 2, by - 24, on(t, 'eighty years', 1) || ease(t, 3, 4), 22, ink, 'center');
  label('eruption, the dwarf survives, the cycle restarts', 470, 640, ease(t, 1, 2), 22, ink, 'center');
  label(`cycle ${n + 1}`, 470, 130, 0.8, 20, muted, 'center');
  label('schematic', 1180, 690, 1, 16, muted, 'right');
}
function recurrentList(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  // A schematic Milky Way seen face-on, with a handful of known recurrent novae.
  c.save();
  c.translate(640, 360);
  c.rotate(0.05 * t);
  for (let i = 0; i < 1400; i++) {
    const arm = i % 2,
      r = 20 + 300 * Math.sqrt(hash(i)),
      a = arm * Math.PI + r * 0.018 + (hash(i + 1) - 0.5) * 0.9;
    dot(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.55, 1.2, hash(i + 2) > 0.5 ? '#c9b6ff' : '#ffd9c9');
  }
  c.restore();
  lensGlow(640, 360, 120, '#ffe1cf', 0.5);
  const list: [string, number, number][] = [
    ['T CrB', 690, 300], ['RS Oph', 600, 410], ['T Pyx', 760, 395], ['U Sco', 560, 330], ['V745 Sco', 520, 380], ['V3890 Sgr', 660, 440],
  ];
  list.forEach(([n, x, y], i) => {
    const a = ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4);
    ring(x, y, 9, a, i ? lilac : coral, 2);
    label(n, x + 16, y - 10, a, 18, i ? muted : coral);
  });
  label('a handful of known recurrent novae · positions schematic', 640, 660, ease(t, 1, 2), 20, muted, 'center');
}

// ── 12 An eighty-year clock ───────────────────────────────────────────────
function eruptionTimeline(t: number, g: number, project: boolean) {
  dusk(g, 0.3);
  const x0 = 110,
    x1 = 1170,
    yy = 420;
  const Xf = (y: number) => mix(x0, x1, (y - 1200) / (2040 - 1200));
  line([[x0, yy], [x1, yy]], '#c9b9dd88', 2);
  for (let y = 1200; y <= 2000; y += 100) label(String(y), Xf(y), yy + 36, 0.7, 15, muted, 'center');
  const ev: [number, boolean][] = [
    [1217, false],
    [1787, false],
    [1866.36, true],
    [1946.11, true],
  ];
  ev.forEach(([y, sure], i) => {
    const a = project ? 1 : ease(t, 0.4 + i * 0.7, 1.2 + i * 0.7);
    c.save();
    c.globalAlpha = a * (sure ? 1 : 0.55);
    if (!sure) c.setLineDash([4, 5]);
    line([[Xf(y), yy], [Xf(y), yy - 120]], sure ? coral : lilac, 2.4);
    c.setLineDash([]);
    c.restore();
    star(Xf(y), yy - 130, sure ? 10 : 7, a * (sure ? 1 : 0.6));
    label(String(Math.floor(y)) + (sure ? '' : '?'), Xf(y), yy - 160, a, 20, sure ? ink : muted, 'center');
  });
  const gaps = project ? 1 : on(t, '79 years', 1) || ease(t, 4, 5);
  label('79 yr', mix(Xf(1787), Xf(1866), 0.5), yy + 80, gaps, 22, lime, 'center');
  label('80 yr', mix(Xf(1866), Xf(1946), 0.5), yy + 80, project ? 1 : on(t, 'almost 80', 1) || ease(t, 6, 7), 22, lime, 'center');
  label('some historians’ dates', mix(Xf(1217), Xf(1787), 0.5), yy - 200, project ? 1 : ease(t, 2, 3), 18, muted, 'center');
  if (project) {
    const p = ease(t, 0.3, 2.5);
    c.save();
    c.globalAlpha = p;
    c.setLineDash([6, 8]);
    line([[Xf(1946.1), yy - 220], [Xf(2026), yy - 220]], coral, 2);
    c.setLineDash([]);
    c.restore();
    ring(Xf(2026.1), yy - 130, 14, p, coral, 2.5);
    label('expected: early 2026', Xf(2026), yy - 250, p, 24, coral, 'right');
    const k = on(t, 'one observer', 1) || ease(t, 8, 9);
    card(330, 100, 420, 90, k);
    label('noted in 1946: next eruption', 540, 136, k, 20, ink, 'center');
    label('“around 2026 or 2027”', 540, 170, k, 22, coral, 'center', 'italic');
  }
}

// ── 13 The warning sign ───────────────────────────────────────────────────
function lc1946(t: number, g: number) {
  dusk(g, 0.25);
  const box: [number, number, number, number] = [200, 120, 1100, 560];
  axes(200, 120, 1100, 560, 'year →', 'brightness (magnitude)');
  for (const m of [3, 5, 7, 9, 11]) label(String(m), 186, mix(120, 560, (m - 2.5) / 9) + 6, 1, 16, muted, 'right');
  for (const y of [1945, 1946, 1947]) label(String(y), mix(200, 1100, (y - 1944.3) / 3.6), 594, 1, 16, muted, 'center');
  const { Xf, Yf } = lightCurve(curve1946, box, [1944.3, 1947.9], [2.5, 11.5], ease(t, 0.3, 9));
  const dip = on(t, 'the year before', 1.2) || ease(t, 4, 5);
  c.save();
  c.globalAlpha = 0.22 * dip;
  c.fillStyle = '#a99cf0';
  c.fillRect(Xf(1945.38), Yf(9.6), Xf(1946.1) - Xf(1945.38), Yf(10.7) - Yf(9.6));
  c.restore();
  label('the pre-eruption dip', 220, Yf(8.4), dip, 22, lilac);
  label('≈ 0.5 mag fainter, held for months', 220, Yf(8.4) + 30, dip, 20, lilac);
  const sec = on(t, 'second fainter peak', 1.2) || ease(t, 12, 13);
  ring(Xf(1946.55), Yf(8.0), 50, sec, lilac, 2);
  label('second, fainter peak', Xf(1946.55) + 70, Yf(8.0) - 40, sec, 22, lilac);
  label('peak: 9 Feb 1946, ≈ magnitude 3', Xf(1946.11) + 20, Yf(3) + 8, ease(t, 6, 7), 20, lime);
  label('schematic traced from AAVSO observations', 1100, 660, 1, 16, muted, 'right');
}

// ── 14 The star wakes up ──────────────────────────────────────────────────
function modernCurve(t: number, g: number, mode: 'wake' | 'dip' | 'predict' | 'renewed') {
  dusk(g, 0.25);
  const yr: [number, number] = mode === 'wake' ? [2008, 2023] : mode === 'dip' || mode === 'predict' ? [2020, 2025] : [2022, 2027.2];
  const box: [number, number, number, number] = [200, 130, 1100, 540];
  const mag: [number, number] = [9.0, 10.5];
  axes(200, 130, 1100, 540, 'year →', 'brightness (magnitude)');
  for (const m of [9.2, 9.6, 10.0, 10.4]) label(m.toFixed(1), 186, mix(130, 540, (m - 9) / 1.5) + 6, 1, 16, muted, 'right');
  const step = mode === 'wake' ? 3 : 1;
  for (let y = Math.ceil(yr[0]); y <= yr[1] - 0.8; y += step) label(String(y), mix(200, 1100, (y - yr[0]) / (yr[1] - yr[0])), 574, 1, 16, muted, 'center');
  const { Xf, Yf } = lightCurve(curveNow, box, yr, mag, mode === 'wake' ? ease(t, 0.3, 10) : mode === 'renewed' ? ease(t, 0.3, 6) : 1);
  if (mode === 'wake') {
    const k = on(t, 'super active', 1.2) || ease(t, 6, 7);
    c.save();
    c.globalAlpha = 0.25 * k;
    c.fillStyle = '#f0878f';
    c.fillRect(Xf(2015.1), 130, Xf(2023.2) - Xf(2015.1), 410);
    c.restore();
    label('“super-active” state, 2015–2023', mix(Xf(2015.1), Xf(2023.2), 0.5), 160, k, 22, ink, 'center');
    label('fed ≈ 28 × faster than in quiet times', mix(Xf(2015.1), Xf(2023.2), 0.5), 196, on(t, '20 times faster', 1), 22, lime, 'center');
  } else if (mode === 'dip' || mode === 'predict') {
    const k = mode === 'dip' ? on(t, 'about a quarter', 1.2) || ease(t, 3, 4) : 1;
    ring(Xf(2023.6), Yf(10.22), 40, k, lilac, 2);
    line([[Xf(2023.6) - 30, Yf(10.22) - 34], [Xf(2023.6) - 120, 250]], `rgba(169,156,240,${0.8 * k})`, 1.5);
    label('dimmer by ≈ 0.35 mag (≈ 28%), mid-2023', Xf(2023.6) - 120, 236, k, 22, lime, 'right');
    if (mode === 'predict') {
      const p = ease(t, 0.5, 2);
      c.save();
      c.globalAlpha = 0.3 * p;
      c.fillStyle = '#a99cf0';
      c.fillRect(Xf(2024.1), 130, Xf(2024.7) - Xf(2024.1), 410);
      c.restore();
      label('predicted eruption: 2024.4 ± 0.3', Xf(2024.4), 170, p, 22, ink, 'center');
      label('B. Schaefer, 2023', Xf(2024.4), 204, p, 18, muted, 'center');
    }
  } else {
    const k = on(t, 'dim again', 1.2) || ease(t, 5, 6);
    ring(Xf(2026.4), Yf(10.2), 44, k, lilac, 2);
    label('renewed fading, 2026', Xf(2026.4) - 30, Yf(10.2) - 64, k, 22, lilac, 'center');
    label('AAVSO data used to July 2026', Xf(2026.5), 170, ease(t, 1, 2), 18, muted, 'right');
  }
  label('schematic traced from AAVSO observations', 1100, 660, 1, 16, muted, 'right');
}
function compareCurves(t: number, g: number) {
  dusk(g, 0.25);
  // Two high states, aligned at their start: 1938 and 2015 (schematic).
  const rows: [string, number, number, number, string][] = [
    ['high state before 1946', 1938, 1946.3, 9.4, coral],
    ['high state 2015–2023', 2015.1, 2022.1, 9.65, lilac],
  ];
  rows.forEach(([name, a, b, peak, col], i) => {
    const y0 = 170 + i * 220,
      al = ease(t, 0.4 + i * 1.2, 1.4 + i * 1.2);
    card(140, y0, 1000, 170, al);
    c.save();
    c.globalAlpha = al;
    const Xf = (yv: number) => mix(200, 1080, (yv - (a - 2)) / 11);
    line(path((u) => {
      const yv = a - 2 + u * 11;
      const hi = yv > a && yv < b ? Math.min(1, (yv - a) / 1.2) * Math.min(1, (b - yv) / 0.6) : 0;
      return [Xf(yv), mix(y0 + 140, y0 + 30, hi * ((10.2 - peak) / 1)) + 4 * Math.sin(yv * 9)];
    }, 200), col, 2.4);
    c.restore();
    label(name, 160, y0 + 34, al, 22, ink);
  });
  label('the same pattern, decades apart · schematic', 640, 660, ease(t, 2, 3), 20, muted, 'center');
}

// ── 15 The dip returns ────────────────────────────────────────────────────
function nightWatch(t: number) {
  crownView(t, 1.3 + 0.03 * t, 0.5, 0.62, { ring: 0.8 + 0.2 * Math.sin(t * 3), arc: 0.6, caption: 'Corona Borealis · NOIRLab/E. Slawik' });
  label('“once in a lifetime” · NASA, 2024', 100, 150, ease(t, 0.5, 1.5), 30, ink, 'left', 'title');
  label('observers worldwide watched every clear night', 102, 196, ease(t, 1, 2), 22, muted);
}

// ── 17 Missed dates ───────────────────────────────────────────────────────
const dates: [number, string, string][] = [
  [2024.4, '2024.4 ± 0.3', '2024 came'],
  [2025.24, '27 Mar 2025', '27th of march'],
  [2025.86, '10 Nov 2025', '10th of november'],
  [2026.48, '25 Jun 2026', '25th of june'],
];
const ahead: [number, string, string][] = [
  [2027.107, '8 Feb 2027 ± 8 d · J. Schneider', '8th of february'],
  [2027.17, '≈ 5 Mar 2027 · Binder & Graun, Oct 2026', '8th of february'],
];
function calendar(t: number, g: number, full: boolean) {
  dusk(g, 0.3);
  const x0 = 140,
    x1 = 1140,
    yy = 400;
  const Xf = (y: number) => mix(x0, x1, (y - 2023.5) / (2027.3 - 2023.5));
  line([[x0, yy], [x1, yy]], '#c9b9dd88', 2);
  for (let y = 2024; y <= 2027; y++) label(String(y), Xf(y), yy + 40, 0.8, 18, muted, 'center');
  dates.forEach(([d, s, ph], i) => {
    if (!full && i > 0) return;
    const a = full ? on(t, ph, 1) || ease(t, 1 + i * 1.6, 2 + i * 1.6) : ease(t, 0.3, 1.3);
    const y = yy - 70 - (i % 2) * 90;
    line([[Xf(d), yy], [Xf(d), y + 10]], `rgba(201,185,221,${0.6 * a})`, 1.5);
    label(s, Xf(d), y, a, 20, ink, 'center');
    const x = ease(t, (full ? 1.8 + i * 1.6 : 3), (full ? 2.4 + i * 1.6 : 4));
    line([[Xf(d) - 60, y - 6], [Xf(d) - 60 + 120 * x, y - 6]], coral, 2.5);
    label('passed', Xf(d), y + 28, x, 16, coral, 'center');
  });
  if (full)
    ahead.forEach(([d, s2, ph], i) => {
      const a = on(t, ph, 1 + i * 0.8);
      const y = yy - 220 - i * 72;
      line([[Xf(d), yy], [Xf(d), y + 10]], `rgba(169,156,240,${0.8 * a})`, 1.5);
      ring(Xf(d), yy, 8, a, lilac, 2);
      label(s2, Xf(d) - 12, y, a, 20, lilac, 'right');
      label('still ahead', Xf(d) - 12, y + 26, a, 16, lilac, 'right');
    });
  const now = Xf(2026.95);
  line([[now, yy - 260], [now, yy + 70]], `rgba(244,236,246,${0.8 * ease(t, 0.5, 1.5)})`, 2);
  label('Dec 2026', now, yy + 100, ease(t, 0.5, 1.5), 20, ink, 'center');
  label('the star: still ≈ magnitude 10', 640, 600, on(t, '10th magnitude', 1), 22, lime, 'center');
}
function orbitPhase(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 50, 81, 1);
  const cx = 640,
    cy = 360;
  c.save();
  c.globalAlpha = 0.5;
  c.setLineDash([4, 8]);
  c.strokeStyle = '#c9b9dd';
  c.beginPath();
  c.ellipse(cx, cy, 340, 150, 0, 0, tau);
  c.stroke();
  c.setLineDash([]);
  c.restore();
  sphere(cx, cy, 70, ['#ffe1cf', '#f0878f', '#873f40', '#2a1520']);
  const ph = t * 0.5;
  const wx = cx + Math.cos(ph) * 340,
    wy = cy + Math.sin(ph) * 150;
  lensGlow(wx, wy, 30, '#e9e2ff', 0.9);
  dot(wx, wy, 4, '#ffffff');
  const k = on(t, 'particular point', 1) || ease(t, 2, 3);
  for (const a of [0.44, 0.62]) {
    const x = cx + Math.cos(a * tau) * 340,
      y = cy + Math.sin(a * tau) * 150;
    ring(x, y, 18, k, coral, 2.5);
  }
  label('past eruptions bunch near two orbital positions?', 640, 120, k, 22, ink, 'center');
  label('J. Schneider, 2024 · orbit 228 days · schematic', 640, 640, ease(t, 0.5, 1.5), 20, muted, 'center');
}

// ── 18 Why the clock is fuzzy ─────────────────────────────────────────────
function fourPoints(t: number, g: number) {
  dusk(g, 0.3);
  const items: [string, string, boolean][] = [
    ['1217?', 'uncertain', false],
    ['1787?', 'uncertain', false],
    ['1866', 'measured', true],
    ['1946', 'measured', true],
  ];
  items.forEach(([s, sub, sure], i) => {
    const x = 220 + i * 280,
      a = ease(t, 0.4 + i * 0.5, 1.2 + i * 0.5);
    star(x, 300, sure ? 26 : 18, a * (sure ? 1 : 0.5));
    if (!sure) {
      c.save();
      c.globalAlpha = 0.4 * a;
      line([[x - 70, 300], [x + 70, 300]], '#a99cf0', 2);
      c.restore();
    }
    label(s, x, 400, a, 32, sure ? ink : muted, 'center', 'title');
    label(sub, x, 440, a, 20, sure ? ink : muted, 'center');
  });
  label('the whole clock rests on four eruptions', 640, 600, on(t, 'very little', 1) || ease(t, 3, 4), 24, ink, 'center');
}
function dipCompare(t: number, g: number) {
  dusk(g, 0.25);
  const box: [number, number, number, number] = [200, 150, 1100, 520];
  axes(200, 150, 1100, 520, 'years from the start of the dip →', 'relative brightness');
  // 1945 dip and 2023 dip on a common clock (schematic, from AAVSO data).
  const old = curve1946.filter(([y]) => y < 1946.05).map(([y, m]) => [y - 1945.3, m - 9.9] as [number, number]);
  const now = curveNow.filter(([y]) => y > 2022 && y < 2025).map(([y, m]) => [y - 2023.15, m - 9.9] as [number, number]);
  lightCurve(old, box, [-1, 1.7], [-0.2, 0.75], ease(t, 0.3, 4), coral);
  lightCurve(now, box, [-1, 1.7], [-0.2, 0.75], ease(t, 2, 6), lilac);
  label('1945: stays low until the eruption', 1080, 300, ease(t, 3, 4), 18, coral, 'right');
  label('1945 (visual estimates, photographs)', 1080, 190, ease(t, 0.5, 1.5), 20, coral, 'right');
  label('2023 (modern photometry)', 1080, 226, ease(t, 2, 3), 20, lilac, 'right');
  label('the dip is not a reliable eruption clock · Pei et al. 2026, after Merc et al. 2025', 640, 640, on(t, 'one study', 1), 20, ink, 'center');
  label('schematic', 1100, 110, 1, 16, muted, 'right');
}

// ── 19 Counting the fuel ──────────────────────────────────────────────────
function fuelGauge(t: number, g: number) {
  dusk(g, 0.3);
  const x = 520,
    y = 120,
    w = 240,
    h = 460;
  card(x, y, w, h, 1);
  const lev = 0.15 + 0.6 * ease(t, 0.5, 8);
  c.fillStyle = grad(x, y + h, 0, -h, ['#3b3c9a', '#6d5fc4', '#ffd9c9']);
  c.fillRect(x + 10, y + h - 10 - (h - 20) * lev, w - 20, (h - 20) * lev);
  line([[x - 30, y + 60], [x + w + 30, y + 60]], '#ffffff', 2);
  label('ignition', x + w + 44, y + 68, 1, 22, ink);
  label('hydrogen gathered on the white dwarf', 640, 640, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('schematic', 1180, 680, 1, 16, muted, 'right');
}
function highStates(t: number, g: number) {
  dusk(g, 0.3);
  const bar = (y: number, len: number, bright: number, name: string, col: string, a: number) => {
    c.save();
    c.globalAlpha = a;
    c.fillStyle = grad(200, y, 900 * len, 0, [col, col + '66']);
    c.fillRect(200, y, 900 * len * ease(t, 0.3, 2.5), 60 * bright);
    c.restore();
    label(name, 200, y - 16, a, 22, ink);
  };
  bar(200, 0.85, 1.4, 'high state before 1946: longer, brighter', '#f0878f', ease(t, 0.2, 1));
  bar(420, 0.6, 1.0, 'high state 2015–2023: shorter, fainter', '#a99cf0', on(t, 'the recent one', 1) || ease(t, 3, 4));
  label('less fuel delivered → longer wait?', 640, 640, on(t, 'less fuel', 1), 24, coral, 'center');
  label('Pei et al. 2026 · schematic', 1180, 680, 1, 16, muted, 'right');
}
function fuelForecast(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 140,
    x1 = 1140,
    yy = 400;
  const Xf = (y: number) => mix(x0, x1, (y - 2026) / 6);
  line([[x0, yy], [x1, yy]], '#c9b9dd88', 2);
  for (let y = 2026; y <= 2032; y++) label(String(y), Xf(y), yy + 40, 0.8, 18, muted, 'center');
  const k = ease(t, 0.3, 2);
  c.fillStyle = grad(Xf(2029.37), 0, x1 - Xf(2029.37), 0, [`rgba(240,135,143,${0.35 * k})`, 'rgba(240,135,143,0)']);
  c.fillRect(Xf(2029.37), yy - 110, x1 - Xf(2029.37), 110);
  line([[Xf(2029.37), yy - 130], [Xf(2029.37), yy + 10]], `rgba(240,135,143,${k})`, 3);
  arrow(Xf(2029.37) + 10, yy - 60, Xf(2029.37) + 190 * k + 12, yy - 60, '#f0878f', 2.5);
  label('earliest ≈ May 2029', Xf(2029.37), yy - 150, k, 26, ink, 'center');
  label('if the star stays below its 2014–23 high state', Xf(2029.37), yy + 90, ease(t, 1, 2), 20, coral, 'center');
  label('a lower limit, not a forecast · Pei et al. 2026, MNRAS', 640, 640, ease(t, 1.5, 2.5), 20, muted, 'center');
}
// ── 20 The odds ───────────────────────────────────────────────────────────
function odds(t: number, g: number) {
  dusk(g, 0.35);
  stars(g, 70, 91, 1);
  const inA = ease(t, 0.2, 1.0);
  const a = 0.55 + 0.45 * (on(t, '30 chance', 1) || ease(t, 9, 10)),
    b = 0.55 + 0.45 * (on(t, '57 within', 1) || ease(t, 12, 13));
  label('Pei et al., July 2026: chance of an eruption', 640, 150, inA, 24, muted, 'center');
  label('≈ 30%', 380, 350, inA * a, 96, ink, 'center', 'title');
  label('before the end of 2026', 380, 410, inA * a, 22, muted, 'center');
  label('≈ 57%', 900, 350, inA * b, 96, ink, 'center', 'title');
  label('within the following 12 months', 900, 410, inA * b, 22, muted, 'center');
  label('from past eruptions alone · “not physical prediction probabilities”', 640, 600, ease(t, 1.5, 2.5), 20, muted, 'center');
}
// ── 21 Hidden by the Sun ──────────────────────────────────────────────────
function twilightSky(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  // Two views from about 50° N: late-November evenings, and December–January mornings.
  const panel = (px: number, evening: boolean, a: number, alt: number, glow: number) => {
    const w = 540,
      h = 430,
      py = 130,
      hz = py + h - 70;
    c.save();
    c.globalAlpha = a;
    c.beginPath();
    c.rect(px, py, w, h);
    c.clip();
    c.fillStyle = grad(px, py, 0, h, evening ? ['#0b0a20', '#2e1d2d', '#873f40', '#c46d65'] : ['#07061a', '#0b0a20', '#1a1438', '#2e1d2d']);
    c.fillRect(px, py, w, h);
    lensGlow(px + w * (evening ? 0.35 : 0.6), hz + 40, 260, evening ? '#f0878f' : '#c46d65', glow);
    for (let i = 0; i < 70; i++) dot(px + hash(i + (evening ? 1 : 300)) * w, py + hash(i + 77) * (hz - py), 1.1, '#e8e4ff');
    const s = 4.6,
      ax = px + w * 0.5,
      ay = hz - alt * s;
    const pts = arcStars.map(([u, v]) => [ax + (u - 0.54) * 520, ay + (v - 0.6) * 520] as [number, number]);
    line(pts, '#c9b9dd88', 1.2);
    pts.forEach(([x, y]) => dot(x, y, 2.4, '#f4ecf6'));
    const tx = ax + (TX - 0.54) * 520,
      ty = ay + (TY - 0.6) * 520;
    ring(tx, ty, 12, 1, coral, 2);
    c.fillStyle = '#05040f';
    c.fillRect(px, hz, w, h);
    line([[px, hz], [px + w, hz]], '#c9b9dd55', 1.5);
    c.restore();
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = '#c9b9dd55';
    c.strokeRect(px, py, w, h);
    c.restore();
    label(evening ? 'late November · after sunset · west' : 'December–January · before dawn · east', px + w / 2, py - 18, a, 20, ink, 'center');
    label(`T CrB ≈ ${Math.round(alt)}° up`, tx + 18, ty - 14, a, 18, coral);
  };
  const ev = on(t, 'late november', 1) || ease(t, 1, 2),
    mo = on(t, 'before dawn', 1) || ease(t, 9, 10);
  panel(70, true, 0.35 + 0.65 * ev, 22 - 10 * ease(t, 3, 12), 0.55);
  panel(670, false, 0.35 + 0.65 * mo, 25 + 15 * ease(t, 10, 22), 0.15 + 0.35 * ease(t, 14, 24));
  label('never closer than ≈ 45° to the Sun · altitudes for about 50° N · schematic', 640, 645, ease(t, 1.5, 2.5), 18, muted, 'center');
  label('best chance this winter: just before sunrise, low in the east', 640, 602, on(t, 'just before sunrise', 1), 22, ink, 'center');
}
// ── 22 What you will see ──────────────────────────────────────────────────
function crownBefore(t: number) {
  crownView(t, 1.25 + 0.02 * t, 0.5, 0.62, { ring: 0.9, arc: 0.5, caption: 'Corona Borealis today · NOIRLab/E. Slawik' });
  label('today: magnitude ≈ 10', 100, 150, ease(t, 0.5, 1.5), 28, lime);
  label('at eruption: ≈ 2, like the North Star', 100, 196, on(t, 'about second', 1) || ease(t, 3, 4), 24, ink);
}
function crownAfter(t: number) {
  const f = ease(t, 0.3, 1.5);
  crownView(t, 1.12 + 0.015 * t, 0.5, 0.6, { ring: 0.5 * (1 - f), flare: f, arc: 0.7, caption: 'simulation on a real photograph · NOIRLab/E. Slawik', capA: 1 });
  label('a new star beside the crown', 100, 150, ease(t, 0.8, 1.8), 28, ink);
}
function visibility(t: number, g: number) {
  dusk(g, 0.35);
  const x0 = 200,
    x1 = 1080;
  const Xd = (d: number) => mix(x0, x1, d / 14);
  for (let d = 0; d <= 14; d += 7) label(`day ${d}`, Xd(d), 500, 1, 18, muted, 'center');
  const a = ease(t, 0.5, 2);
  c.fillStyle = grad(Xd(0), 0, Xd(6) - Xd(0), 0, ['#fff4ea', '#ffd9c9', '#f0878f']);
  c.fillRect(Xd(0), 300, (Xd(6) - Xd(0)) * a, 50);
  label('naked eye: a little less than a week', Xd(0), 286, a, 22, ink);
  const b = on(t, 'binoculars', 1) || ease(t, 4, 5);
  c.fillStyle = grad(Xd(6), 0, Xd(12) - Xd(6), 0, ['#a99cf0', '#3b3c9a']);
  c.fillRect(Xd(6), 380, (Xd(12) - Xd(6)) * b, 40);
  label('binoculars: some days longer', Xd(6), 450, b, 22, muted);
  label('NASA estimate · schematic', 1180, 680, 1, 16, muted, 'right');
}

// ── 23 Light we could not see before ──────────────────────────────────────
const glastPhoto = photoShot(() => P.glast, 0.5, 0.45, 'Fermi (then GLAST) before launch, 2008 · NASA', 1.06, 0.03);
const gammaSky = photoShot(() => P.gamma, 0.5, 0.5, 'The whole sky in gamma rays · NASA/DOE/Fermi LAT Collaboration', 1.12, 0.02);
function fermiNovae(t: number) {
  night();
  framed(P.novae, W / 2, 330, W + 80, 560, 1.0 + 0.02 * t, mix(0.15, 0.6, ease(t, 1, 12)), 0.45);
  scrim();
  label('Fermi’s first gamma-ray novae; V407 Cyg, 2010, at left · NASA/DOE/Fermi LAT', 80, 670, ease(t, 0.5, 1.5), 20, muted);
  label('more than a dozen novae since', 1180, 110, on(t, 'more than a dozen', 1), 24, ink, 'right');
}
function v407Art(t: number, g: number) {
  photoShot(() => P.v407, 0.5, 0.5, 'Artist’s impression: V407 Cyg’s blast wave meeting the giant’s wind · NASA/GSFC', 1.05, 0.03)(t);
  label('shock + giant’s wind → gamma rays', 1180, 110, on(t, 'slammed', 1) || ease(t, 2, 3), 24, ink, 'right');
}

// ── 24 A recent rehearsal ─────────────────────────────────────────────────
function rsophPhoto(t: number) {
  night();
  framed(P.rsoph, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.03 * t, 0.4, 0.5);
  scrim();
  label('RS Ophiuchi in eruption, 9 August 2021 · F. Romanov, CC BY-SA 4.0', 80, 670, ease(t, 0.5, 1.5), 20, muted);
  label('erupts every ≈ 15–20 years', 1180, 110, on(t, '15 years', 1), 24, ink, 'right');
}
function shockDiagram(t: number, g: number) {
  dusk(g, 0.3);
  // The giant's wind, a blast wave expanding through it, particles kicked up.
  for (let i = 0; i < 260; i++) {
    const a = hash(i) * tau,
      r = 40 + ((hash(i + 1) * 500 + t * 30) % 520);
    dot(380 + Math.cos(a) * r, 360 + Math.sin(a) * r * 0.8, 1.5, '#c46d65');
  }
  sphere(380, 360, 90, ['#ffe1cf', '#f0878f', '#873f40', '#2a1520']);
  const R = 40 + 360 * ((t * 0.12) % 1);
  ring(560, 360, R, 0.8, '#ffd9c9', 3);
  lensGlow(560, 360, 30, '#ffffff', 0.9);
  for (let i = 0; i < 16; i++) {
    const a = hash(i + 9) * tau;
    const x = 560 + Math.cos(a) * R,
      y = 360 + Math.sin(a) * R;
    arrow(x, y, x + Math.cos(a) * 60, y + Math.sin(a) * 60, '#ddf65e99', 1.5);
  }
  label('giant’s wind', 200, 160, ease(t, 0.5, 1.5), 20, muted);
  label('blast wave', 900, 200, ease(t, 1, 2), 22, ink);
  label('a natural particle accelerator', 640, 590, on(t, 'particle accelerator', 1) || ease(t, 5, 6), 24, ink, 'center');
  label('H.E.S.S. (Namibia) and MAGIC (La Palma): very-high-energy gamma rays', 640, 630, on(t, 'namibia', 1), 18, muted, 'center');
}
function distanceCompare(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 111, 1);
  globe('earth', 160, 360, 40, { lon: t * 0.3 });
  label('Earth', 160, 440, 1, 18, muted, 'center');
  const a = ease(t, 0.3, 1.5),
    b = ease(t, 1.5, 2.5);
  line([[210, 300], [mix(210, 560, a), 300]], '#ffd9c9', 2);
  star(560, 300, 12, a, true);
  label('T CrB ≈ 3,000 ly', 560, 270, a, 22, lime, 'center');
  line([[210, 430], [mix(210, 1080, b), 430]], '#a99cf0', 2);
  star(1080, 430, 9, b);
  label('RS Oph ≈ 5,000–9,000 ly', 1080, 400, b, 22, lime, 'right');
  label('distances approximate', 1180, 680, 1, 16, muted, 'right');
}

// ── 25 Shells of old eruptions ────────────────────────────────────────────
const tpyxPhoto = photoShot(() => P.tpyx, 0.86, 0.38, 'Recurrent nova T Pyxidis and its knots of gas · Hubble: M. Shara, R. Williams (STScI)', 1.9, 0.03);
const gkperPhoto = photoShot(() => P.gkper, 0.48, 0.45, 'GK Persei (1901) and its expanding shell · N.A. Sharp/WIYN/NOIRLab/NSF', 1.08, 0.03);
function massBudget(t: number, g: number) {
  dusk(g, 0.3);
  const tilt = 0.12 * ease(t, 2, 5);
  c.save();
  c.translate(640, 300);
  line([[0, 0], [0, 260]], '#c9b9dd', 3);
  c.rotate(tilt);
  line([[-300, 0], [300, 0]], '#c9b9dd', 3);
  c.fillStyle = '#a99cf088';
  c.fillRect(-370, 20, 140, 60);
  c.fillStyle = '#f0878f99';
  c.fillRect(230, 20, 140, 100);
  c.restore();
  label('gathered, 1866–1946', 340, 450, ease(t, 0.5, 1.5), 22, lilac, 'center');
  label('thrown off in 1946', 940, 500, ease(t, 1, 2), 22, coral, 'center');
  label('if so, the white dwarf is slowly losing weight', 640, 640, on(t, 'losing weight', 1) || ease(t, 4, 5), 24, ink, 'center');
  label('Schaefer 2025 (ApJ 991, 111), as summarised by Pei et al. 2026 · schematic', 1180, 110, 1, 16, muted, 'right');
}

// ── 26 The open question ──────────────────────────────────────────────────
function crownQuiet(t: number) {
  crownView(t, 1.3 + 0.02 * t, 0.5, 0.62, { ring: ease(t, 0.5, 1.5), arc: 0.6, caption: 'Corona Borealis · NOIRLab/E. Slawik' });
  label('what we know: what it is, how it works', 100, 150, ease(t, 1, 2), 24, ink);
  label('what we do not: the night', 100, 194, on(t, 'what we do not', 1), 24, coral);
  label('next dates to watch: 8 Feb 2027 (± 8 days) · ≈ 5 Mar 2027', 100, 238, on(t, 'next dates', 1), 22, ink);
}
function lightTravel(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 140, 121, 0.4);
  star(1120, 300, 14, 1);
  globe('earth', 160, 420, 36, { lon: t * 0.2 });
  const u = (t * 0.08) % 1;
  for (let k = 0; k < 4; k++) {
    const v = (u + k / 4) % 1;
    lensGlow(mix(1100, 190, v), mix(305, 415, v), 10, '#ffd9c9', 0.8);
  }
  label('≈ 3,000 light-years', 640, 300, ease(t, 0.5, 1.5), 28, lime, 'center');
  label('the eruption may already have happened', 640, 600, on(t, 'may already', 1) || ease(t, 3, 4), 24, ink, 'center');
}
function crownEnd(t: number) {
  crownView(t, 1.6 - 0.025 * t, 0.47, 0.66, { ring: 1, arc: 0.4 });
  label('when?', 100, 200, ease(t, 1, 2.5), 72, ink, 'left', 'title');
}

function credits(t: number) {
  cover(P.crown, 1.3 + 0.01 * t, 0.5, 0.6);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb8', '#0d0a1e50']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Corona Borealis, Boötes, Lyra · NOIRLab/NSF/AURA/E. Slawik, CC BY 4.0 · CrB field · G. Donatiello, CC0',
    'T CrB 2026 · K. Heider, CC BY-SA 4.0 · RS Oph 2021 · F. Romanov, CC BY-SA 4.0 · Urania’s Mirror · public domain',
    'Sirius A/B, T Pyxidis · NASA, ESA, STScI · GK Per · N.A. Sharp/WIYN/NOIRLab/NSF, CC BY 4.0',
    'Fermi sky and gamma-ray novae · NASA/DOE/Fermi LAT · GLAST · NASA · light-curve data · AAVSO',
    'Binary, disc, blast and V407 Cyg: artist’s impressions · NASA/GSFC',
    'Light curves, orbits, layers, timelines and sky maps are schematic; eruptions on photos are simulated',
  ];
  text('The Star That Is Late', 80, 190, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 256 + i * 40, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 16));
  text('Mysteries of the Sky', 82, 540, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  crownRing: (t) => crownRing(t),
  flareCrown: (t) => flareCrown(t),
  lateClock,
  title: (t) => title(t),
  todayPhoto,
  threeThreads,
  skyMap,
  bootesPhoto: (t) => bootesPhoto(t),
  lyraPhoto: (t) => lyraPhoto(t),
  fieldPhoto: (t) => fieldPhoto(t),
  uraniaCard,
  chart1866,
  fadeWeek,
  prism,
  spectrum66,
  flare46: (t) => flare46(t),
  twoEruptions,
  artBinary,
  binaryScale,
  orbitDiagram,
  dwarfScale,
  siriusPhoto,
  massLimit,
  rocheDiagram,
  artDisc,
  layerBuild,
  ignition,
  runawayLoop,
  blastSpeed,
  compareSN,
  cycleDiagram,
  recurrentList,
  timeline: (t, g) => eruptionTimeline(t, g, false),
  projection: (t, g) => eruptionTimeline(t, g, true),
  lc1946,
  wake: (t, g) => modernCurve(t, g, 'wake'),
  compareCurves,
  dip: (t, g) => modernCurve(t, g, 'dip'),
  predict: (t, g) => modernCurve(t, g, 'predict'),
  renewed: (t, g) => modernCurve(t, g, 'renewed'),
  nightWatch: (t) => nightWatch(t),
  calendar2024: (t, g) => calendar(t, g, false),
  missedList: (t, g) => calendar(t, g, true),
  orbitPhase,
  fourPoints,
  dipCompare,
  fuelGauge,
  highStates,
  fuelForecast,
  odds,
  twilightSky,
  crownBefore: (t) => crownBefore(t),
  crownAfter: (t) => crownAfter(t),
  visibility,
  glastPhoto,
  gammaSky,
  fermiNovae: (t) => fermiNovae(t),
  v407Art,
  rsophPhoto: (t) => rsophPhoto(t),
  shockDiagram,
  distanceCompare,
  tpyxPhoto,
  gkperPhoto,
  massBudget,
  crownQuiet: (t) => crownQuiet(t),
  lightTravel,
  crownEnd: (t) => crownEnd(t),
  credits: (t) => credits(t),
};
void blush;
arriveByMosaic(['title', 'todayPhoto', 'bootesPhoto', 'lyraPhoto', 'fieldPhoto', 'uraniaCard', 'artBinary', 'glastPhoto', 'gammaSky', 'fermiNovae', 'v407Art', 'rsophPhoto', 'tpyxPhoto', 'gkperPhoto', 'crownBefore', 'crownQuiet']);
cutTo(['lateClock']);
Object.assign(window, { tCrbFrame: episodeFrame(scenes) });
