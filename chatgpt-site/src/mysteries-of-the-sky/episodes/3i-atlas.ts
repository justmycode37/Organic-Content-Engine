// "Not From Here" (3I/ATLAS). Gemini North and South, Hubble (July and November
// 2025), Webb NIRSpec (August 2025 and the 2026 H2O/CO2/CO maps), SPHEREx, the
// ATLAS discovery frame, MRO HiRISE, ExoMars TGO, Perseverance, MAVEN, Lucy,
// Rosetta's 67P, 2I/Borisov and Rubin Observatory are real images, palette-graded.
// ʻOumuamua is an artist's impression and is labelled so. Orbits, speeds, the
// galaxy disc, albedo, isotope and spectrum panels are schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, dusk, globe, sphere, framed, framedPoint, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './3i-atlas/words.json';
import gnUrl from './3i-atlas/gemini-north.jpg';
import gsUrl from './3i-atlas/gemini-south.jpg';
import hjUrl from './3i-atlas/hubble-july.jpg';
import hnUrl from './3i-atlas/hubble-nov.jpg';
import wmUrl from './3i-atlas/webb-maps.jpg';
import waUrl from './3i-atlas/webb-aug.jpg';
import spUrl from './3i-atlas/spherex.jpg';
import adUrl from './3i-atlas/atlas-discovery.jpg';
import hiUrl from './3i-atlas/hirise.jpg';
import peUrl from './3i-atlas/perseverance.jpg';
import mvUrl from './3i-atlas/maven.jpg';
import tgUrl from './3i-atlas/tgo.jpg';
import luUrl from './3i-atlas/lucy.jpg';
import cpUrl from './3i-atlas/comet-67p.jpg';
import artistUrl from './oumuamua/artist.jpg';
import borisovUrl from './oumuamua/borisov.jpg';
import rubinUrl from './oumuamua/rubin.jpg';
import sohoUrl from './3i-atlas/soho.jpg';
import gbtUrl from './3i-atlas/gbt.jpg';

setTimeline(words as [string, number][]);
const raw = {
  gn: load(gnUrl),
  gs: load(gsUrl),
  hj: load(hjUrl),
  hn: load(hnUrl),
  wm: load(wmUrl),
  wa: load(waUrl),
  sp: load(spUrl),
  ad: load(adUrl),
  hi: load(hiUrl),
  pe: load(peUrl),
  mv: load(mvUrl),
  tg: load(tgUrl),
  lu: load(luUrl),
  cp: load(cpUrl),
  artist: load(artistUrl),
  borisov: load(borisovUrl),
  rubin: load(rubinUrl),
  soho: load(sohoUrl),
  gbt: load(gbtUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
// Faint survey and spacecraft frames need more lift to read after grading.
const lifts: Record<string, number> = { hi: 1.5, pe: 1.15, tg: 1.5, mv: 1.2, lu: 1.3, ad: 1.05, rubin: 1.1, cp: 1.1, soho: 1.6, gbt: 1.0, hn: 1.2 };
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'earth', 'mars', 'jupiter', 'saturn'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, lifts[k] ?? 1.05);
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
function deep(g: number, n = 160, seed = 3) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#110f30', '#24142c']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, n, seed, 0.4);
}
/** A comet head with a soft coma and a tail pointing away from (sx, sy). */
function comet(x: number, y: number, r: number, sx: number, sy: number, a = 1, tail = 1) {
  c.save();
  c.globalAlpha *= a;
  const ang = Math.atan2(y - sy, x - sx);
  for (let i = 0; i < 14; i++) {
    const d = (i / 14) * r * 9 * tail;
    lensGlow(x + Math.cos(ang) * d, y + Math.sin(ang) * d, r * (2.6 - i * 0.12), '#a9b8ff', 0.16 * (1 - i / 14));
  }
  lensGlow(x, y, r * 4, '#d6d0ff', 0.55);
  lensGlow(x, y, r * 1.6, '#fff4ea', 0.9);
  dot(x, y, Math.max(1.5, r * 0.25), '#ffffff');
  c.restore();
}
/** Projected Solar System plane: x, y in AU. */
const tilt = 0.42;
const proj = (x: number, y: number, s: number, cx: number, cy: number): [number, number] => [cx + x * s, cy + y * s * tilt];
function orbit(r: number, s: number, cx: number, cy: number, col = '#c9b6ff44', w = 1.3) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.ellipse(cx, cy, r * s, r * s * tilt, 0, 0, tau);
  c.stroke();
}
// 3I/ATLAS: q = 1.356 AU, e = 6.14. The perihelion direction is set so the
// comet passes behind the Sun as seen from Earth at the end of October.
const E3 = 6.14,
  Q3 = 1.356,
  P3 = Q3 * (1 + E3),
  NU3 = Math.acos(-1 / E3) * 0.985,
  W3 = -1.75;
const hyp3 = (nu: number) => {
  const r = P3 / (1 + E3 * Math.cos(nu));
  return [r * Math.cos(nu + W3), r * Math.sin(nu + W3), r] as const;
};
// Time along the path: dt ∝ r² dν, so the comet races through perihelion.
const kt3: [number, number][] = [];
{
  let T = 0;
  for (let i = 0; i <= 800; i++) {
    const nu = -NU3 + (2 * NU3 * i) / 800;
    kt3.push([T, nu]);
    T += hyp3(nu)[2] ** 2;
  }
  for (const k of kt3) k[0] /= T;
}
const nuAt3 = (u: number) => {
  const i = kt3.findIndex(([T]) => T >= u);
  return i <= 0 ? kt3[i < 0 ? 800 : 0][1] : mix(kt3[i - 1][1], kt3[i][1], (u - kt3[i - 1][0]) / (kt3[i][0] - kt3[i - 1][0]));
};
/** The inner Solar System with 3I's path drawn up to true anomaly `nu`. */
function solar(nu: number, g: number, o: { s?: number; cx?: number; cy?: number; planets?: [number, string, number][]; head?: number; ahead?: boolean } = {}) {
  const s = o.s ?? 150,
    cx = o.cx ?? 640,
    cy = o.cy ?? 380;
  for (const [r, body, ang] of o.planets ?? []) {
    orbit(r, s, cx, cy);
    const [x, y] = proj(r * Math.cos(ang), r * Math.sin(ang), s, cx, cy);
    globe(body as 'earth', x, y, body === 'jupiter' ? 11 : body === 'saturn' ? 10 : 6, { lon: g * 0.4 });
  }
  globe('sun', cx, cy, 18, { lon: g * 0.05 });
  lensGlow(cx, cy, 80, '#ffe1cf', 0.55);
  const from = -NU3;
  line(path((q) => proj(...(hyp3(mix(from, nu, q)).slice(0, 2) as [number, number]), s, cx, cy), 200), '#f0878fcc', 2.2);
  if (o.ahead !== false) {
    c.setLineDash([5, 8]);
    line(path((q) => proj(...(hyp3(mix(nu, NU3, q)).slice(0, 2) as [number, number]), s, cx, cy), 100), '#f0878f44', 1.5);
    c.setLineDash([]);
  }
  const [x, y] = hyp3(nu);
  const [px, py] = proj(x, y, s, cx, cy);
  comet(px, py, o.head ?? 6, cx, cy, 1, 0.8);
  return [px, py] as const;
}
/** A horizontal bar with a measured value. */
function bar(x: number, y: number, w: number, f: number, name: string, value: string, a: number, measured = true) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = '#c9b9dd22';
  c.fillRect(x, y - 16, w, 32);
  c.fillStyle = grad(x, 0, w, 0, ['#6d5fc4', measured ? '#c9e46a' : coral]);
  c.fillRect(x, y - 16, w * f * ease(a, 0, 1), 32);
  c.restore();
  label(name, x - 20, y + 8, a, 22, ink, 'right');
  label(value, x + w * f + 18, y + 8, a, 24, measured ? lime : coral);
}

// ── 01 Not from here ──────────────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.gn, 830, 360, 560, 600, 1.12 + 0.03 * t, 0.55, 0.5);
  label('3I/ATLAS', 110, 520, ease(t, 0.3, 1.2), 44, plateInk, 'left', 'title');
  label('a comet not made around the Sun', 112, 566, ease(t, 0.8, 1.8), 22, plateInk);
  const size = W / 16,
    fill = ease(t, 2.2, 4.2) * 0.3 + ease(t, 4.4, 6.4) * 0.7;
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
    cover(kind < 0.45 ? P.gn : kind < 0.65 ? P.hj : kind < 0.85 ? P.gs : P.hn, 1.4 + 0.02 * t, 0.3 + 0.4 * kind, 0.5);
    c.restore();
  }
}
function moneyShot(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.gn, W / 2, H / 2, W + 80, H + 80, 1.35 + 0.025 * t, 0.53, 0.47);
  scrim();
  label('3I/ATLAS · Gemini North, 2025', 80, 636, ease(t, 0.4, 1.2), 20, muted);
  label('the third object ever seen arriving from between the stars', 80, 590, on(t, 'the third object', 1), 22, ink);
}
function nucleusTease(t: number, g: number) {
  deep(g, 120, 5);
  const k = ease(t, 0.2, 2);
  lensGlow(640, 320, 520, '#6d5fc4', 0.4 * k);
  lensGlow(640, 320, 260, '#a9b8ff', 0.3 * k);
  sphere(640, 320, 165 * k * (1 + 0.01 * t), ['#5a4a58', '#2a1d26', '#120c14', '#07050a'], -0.45, -0.5);
  label('nucleus ≈ 2.2 km across', 640, 560, ease(t, 0.8, 1.8), 32, lime, 'center');
  label('very dark: reflects ≈ 5% of sunlight', 640, 610, on(t, 'dark lump', 1) || ease(t, 1.4, 2.2), 24, ink, 'center');
  label('artist’s rendering of the measured size', 1160, 660, ease(t, 0.5, 1.5), 16, muted, 'right', 'italic');
}
function dhTease(t: number, g: number) {
  dusk(g, 0.25);
  label('heavy hydrogen in methane', 640, 150, ease(t, 0.2, 1), 30, ink, 'center', 'title');
  const x = 380,
    w = 600;
  // 67P first, then 3I/ATLAS shoots past it: the cold open's peak.
  bar(x, 290, w, 0.075, 'comet 67P', '≈ 0.24%', ease(t, 0.3, 1));
  const k = ease(t, 1.2, 2.6);
  c.fillStyle = '#c9b9dd22';
  c.fillRect(x, 374, w, 52);
  c.fillStyle = grad(x, 0, w, 0, ['#6d5fc4', '#c9e46a']);
  const end = x + w * Math.min(1, k * (1 + 0.06 * Math.sin(Math.PI * k)));
  c.fillRect(x, 374, end - x, 52);
  lensGlow(end, 400, 70 + 50 * (1 - ease(t, 2.6, 4)), '#ddf65e', 0.7 * ease(t, 1.2, 1.6) * (1 - 0.6 * ease(t, 2.6, 4)));
  label('3I/ATLAS', x - 20, 410, ease(t, 1, 1.6), 26, ink, 'right');
  label('≈ 3.2%', x + w + 18, 412, ease(t, 2.4, 2.9), 28, lime);
  const pop = ease(t, 2.8, 3.4);
  label('≈ 13 × comet 67P', 640, 545, pop, Math.round(54 * (0.7 + 0.3 * pop + 0.1 * Math.sin(Math.PI * pop))), lime, 'center', 'title');
  label('more than any methane measured around the Sun', 640, 612, ease(t, 3.6, 4.4), 22, muted, 'center');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.gn, 860, 360, 900, 820, 1.25 + 0.015 * t, 0.55, 0.47);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('Not From Here', 76, 390, ease(t, 0.7, 1.8), 76, ink, 'left', 'title');
  label('everything we now know about 3I/ATLAS', 80, 446, ease(t, 1.2, 2.2), 24, muted);
}

// ── 02 A routine discovery ────────────────────────────────────────────────
const atlasPhoto = photoShot(() => P.ad, 0.45, 0.45, 'ATLAS discovery frame, 1 July 2025 · ATLAS/University of Hawaiʻi/NASA', 1.05, 0.02);
function sagittarius(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  // The crowded Milky Way, from the real frame, behind a schematic finder.
  c.globalAlpha = 0.55;
  cover(P.ad, 1.3 + 0.02 * t, 0.35, 0.4);
  c.globalAlpha = 1;
  c.fillStyle = grad(0, 0, 0, H, ['#07061a66', '#07061a22', '#07061acc']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const teapot: [number, number][] = [[420, 330], [500, 260], [600, 290], [700, 250], [780, 330], [700, 420], [560, 430], [470, 410]];
  c.globalAlpha = ease(t, 0.5, 2) * 0.8;
  line([...teapot, teapot[0]], '#c9b9dd99', 1.5);
  c.globalAlpha = 1;
  teapot.forEach(([x, y]) => {
    lensGlow(x, y, 16, '#ffe1cf', 0.8);
    dot(x, y, 3, '#fff4ea');
  });
  label('Sagittarius', 600, 210, ease(t, 0.5, 1.5), 22, muted, 'center', 'caps');
  const u = (t * 0.05) % 1;
  const dx = mix(860, 900, u),
    dy = mix(380, 366, u);
  c.strokeStyle = coral;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(dx, dy, 26, 0, tau);
  c.stroke();
  dot(dx, dy, 3, '#ffffff');
  label('a faint moving dot', dx, dy + 60, ease(t, 1, 2), 20, ink, 'center');
  label('toward the crowded centre of our galaxy', 640, 620, on(t, 'crowded star fields', 1), 22, ink, 'center');
}
function mpcRows(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 21, 0.4);
  // Reports stream in from survey telescopes; one is just another dot.
  for (let i = 0; i < 70; i++) {
    const u = (t * 0.12 + hash(i)) % 1,
      lane = hash(i + 3);
    const x = mix(80, 860, u),
      y = 140 + lane * 440 + Math.sin(u * 4 + i) * 6;
    c.globalAlpha = Math.sin(u * Math.PI) * 0.8;
    dot(x, y, 2.4, i === 7 ? '#ffffff' : '#c9b6ff');
    c.globalAlpha = 1;
  }
  c.fillStyle = grad(880, 0, 320, 0, ['#2e1d2dcc', '#63374acc']);
  c.fillRect(900, 200, 290, 320);
  c.strokeStyle = '#c9b9dd66';
  c.strokeRect(900, 200, 290, 320);
  label('Minor Planet', 1045, 330, 1, 26, ink, 'center', 'title');
  label('Center', 1045, 370, 1, 26, ink, 'center', 'title');
  label('new asteroids and comets', 1045, 420, ease(t, 0.8, 1.8), 18, muted, 'center');
  label('one report among thousands', 480, 636, on(t, 'like thousands', 1), 22, ink, 'center');
}

// ── 03 Hidden in old pictures ─────────────────────────────────────────────────
function precovery(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 150,
    x1 = 1130,
    y = 400;
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  const days = 20; // 14 June → 4 July
  const X = (d: number) => mix(x0, x1, d / days);
  for (let d = 0; d <= days; d += 1) line([[X(d), y - (d % 5 ? 5 : 10)], [X(d), y + (d % 5 ? 5 : 10)]], '#c9b9dd88', 1);
  label('14 June', X(0), y + 44, 1, 18, muted, 'center');
  label('1 July: reported', X(17), y + 44, 1, 18, coral, 'center');
  label('2025', X(days), y + 44, 1, 18, muted, 'center');
  const groups: [string, number[], string, number][] = [
    ['ATLAS archive', [0, 2, 5, 8, 11, 13, 15, 16], '#ffd9c9', 300],
    ['Zwicky Transient Facility', [3, 6, 9, 12, 14], '#c9b6ff', 250],
    ['Rubin, while testing', [7, 8, 10, 12, 14, 15, 17, 18], '#a9b8ff', 200],
  ];
  const cues = ['went back through', 'transient facility', 'rubin observatory'];
  groups.forEach(([name, ds, col, yy], gi) => {
    const a = gi === 0 ? ease(t, 0.5, 1.5) : on(t, cues[gi], 1);
    ds.forEach((d, i) => {
      const ai = clamp(a * 3 - i * 0.25);
      lensGlow(X(d), yy, 12, col, 0.7 * ai);
      dot(X(d), yy, 4 * ai, col);
      if (ai > 0) line([[X(d), yy + 8], [X(d), y - 12]], col + '33', 1);
    });
    label(name, x0, yy - 22, a, 20, ink);
  });
  dot(X(17), y, 7, coral);
  label('weeks of positions instead of hours', 640, 636, on(t, 'weeks of positions', 1), 22, lime, 'center');
}
function orbitSnap(t: number, g: number) {
  deep(g, 120, 25);
  const s = 120,
    cx = 700,
    cy = 380;
  orbit(1, s, cx, cy);
  orbit(1.52, s, cx, cy);
  globe('sun', cx, cy, 16, { lon: g * 0.05 });
  lensGlow(cx, cy, 70, '#ffe1cf', 0.5);
  // Early guesses wobble between closed ellipses, then lock onto the open path.
  const lock = ease(t, 2.5, 6);
  for (let k = 0; k < 4; k++) {
    const ecc = 0.6 + 0.1 * k + 0.05 * Math.sin(t * 2 + k);
    c.globalAlpha = (1 - lock) * 0.7;
    c.strokeStyle = '#c9b6ff';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(cx - 2.4 * s * ecc, cy, 2.4 * s, 2.4 * s * Math.sqrt(1 - ecc * ecc) * tilt * 2, 0.2, 0, tau);
    c.stroke();
    c.globalAlpha = 1;
  }
  c.globalAlpha = lock;
  line(path((q) => proj(...(hyp3(mix(-NU3, NU3, q)).slice(0, 2) as [number, number]), s, cx, cy), 200), '#f0878fdd', 2.6);
  c.globalAlpha = 1;
  const [x, y] = hyp3(nuAt3(0.38));
  comet(...proj(x, y, s, cx, cy), 6, cx, cy, 1, 0.8);
  label('closed loop?', 160, 160, (1 - lock) * ease(t, 0.3, 1), 24, lilac);
  label('an open path: in from outside, and out again', 640, 636, lock, 24, coral, 'center');
}

// ── 04 The steepest curve yet ─────────────────────────────────────────────
function conics(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 80, 29, 0.4);
  const cx = 470,
    cy = 360,
    q = 70;
  lensGlow(cx, cy, 60, '#ffe1cf', 0.7);
  sphere(cx, cy, 14, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
  const draw = (ecc: number, col: string, a: number, w = 2) => {
    if (a <= 0.01) return;
    c.globalAlpha = a;
    if (ecc < 1) {
      const A = q / (1 - ecc),
        B = A * Math.sqrt(1 - ecc * ecc);
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.ellipse(cx + q - A, cy, A, B, 0, 0, tau);
      c.stroke();
    } else {
      const lim2 = Math.acos(-1 / ecc) * 0.97;
      line(path((u) => {
        const nu = mix(-lim2, lim2, u),
          r = (q * (1 + ecc)) / (1 + ecc * Math.cos(nu));
        return [cx + r * Math.cos(nu), cy + r * Math.sin(nu)];
      }, 200), col, w);
    }
    c.globalAlpha = 1;
  };
  draw(0, '#c9b6ff', on(t, 'a circle is zero', 1));
  draw(0.967, '#a99cf0', on(t, 'halleys comet', 1), 1.6);
  draw(1.2, '#ffd9c9', on(t, 'the first interstellar', 1));
  draw(3.36, '#f0878f', on(t, 'the second', 1));
  draw(6.14, '#ddf65e', on(t, 'this new object', 1), 3);
  const rows: [string, string, string, string][] = [
    ['circle', 'e = 0', 'a circle is zero', muted],
    ['Halley’s Comet', 'e ≈ 0.97', 'halleys comet', muted],
    ['1I ʻOumuamua', 'e ≈ 1.2', 'the first interstellar', lime],
    ['2I Borisov', 'e ≈ 3.4', 'the second', lime],
    ['3I/ATLAS', 'e ≈ 6.1', 'this new object', lime],
  ];
  rows.forEach(([n, v, ph, col], i) => {
    const a = on(t, ph, 1);
    label(n, 800, 200 + i * 66, a, 24, ink);
    label(v, 1170, 200 + i * 66, a, 24, col, 'right');
  });
  label('above one: open, never comes back', 640, 636, on(t, 'anything above one', 1), 22, coral, 'center');
}

// ── 05 Fifty-eight kilometres per second ──────────────────────────────────
function speedBars(t: number, g: number) {
  dusk(g, 0.3);
  label('speed far from the Sun', 640, 150, ease(t, 0.3, 1.2), 30, ink, 'center', 'title');
  bar(380, 260, 600, 58 / 70, '3I/ATLAS', '≈ 58 km/s', ease(t, 0.6, 1.8));
  // The other two visitors wait as empty tracks until they are named.
  const pre = ease(t, 1.2, 2.2);
  for (const [y, name, cue] of [[360, '1I ʻOumuamua', 'had been doing'], [460, '2I Borisov', 'and borisov']] as [number, string, string][]) {
    const named = on(t, cue, 1);
    c.fillStyle = `rgba(201,185,221,${0.13 * pre * (1 - named)})`;
    c.fillRect(380, y - 16, 600 * ease(t, 1.2, 3), 32);
    label(name, 360, y + 8, pre * (1 - named) * 0.6, 22, muted, 'right');
  }
  bar(380, 360, 600, 26 / 70, '1I ʻOumuamua', '≈ 26 km/s', on(t, 'had been doing', 1));
  bar(380, 460, 600, 32 / 70, '2I Borisov', '≈ 32 km/s', on(t, 'and borisov', 1));
  label('relative to the Sun, before it reached the planets', 640, 600, ease(t, 1.5, 2.5), 20, muted, 'center');
}
function periSpeed(t: number, g: number) {
  deep(g, 120, 31);
  let uP = 0.5;
  for (let q = 0, best = 9; q <= 1; q += 0.002) if (Math.abs(nuAt3(q)) < best) [best, uP] = [Math.abs(nuAt3(q)), q];
  void uP;
  const nu = mix(-0.85, 0.6, ease(t, 0.3, 10));
  const [px, py] = solar(nu, g, { s: 210, cx: 600, cy: 360, head: 9, planets: [[1, 'earth', 2.2], [1.52, 'mars', -2.3]] });
  const r = hyp3(nu)[2];
  const v = Math.sqrt(58 ** 2 + (2 * 29.78 ** 2) / r);
  label(`${v.toFixed(0)} km/s`, px + 24, py - 20, 1, 26, lime);
  label('closest to the Sun: ≈ 68 km/s', 1180, 160, on(t, 'its closest point', 1), 24, lime, 'right');
}
function earthMoon(t: number, g: number) {
  deep(g, 140, 33);
  globe('earth', 220, 380, 64, { lon: g * 0.3 });
  sphere(1060, 380, 18, ['#f4ecf6', '#c9b9dd', '#6d5fc4', '#1e1f55']);
  line([[300, 470], [1040, 470]], '#c9b9dd66', 1.5);
  label('384,000 km', 670, 508, 1, 20, muted, 'center');
  const u = ((t * 0.18) % 1.2) / 1.2;
  comet(mix(300, 1040, u), 300, 7, mix(300, 1040, u) - 60, 300, 1, 0.6);
  label('Earth to Moon at 68 km/s: under two hours', 640, 160, ease(t, 0.4, 1.4), 26, lime, 'center');
}
function fallRest(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 35, 0.4);
  const u = (t * 0.07) % 1;
  // Our own comet starts from almost rest; the visitor arrives already fast.
  comet(mix(160, 620, u * u), 250, 7, 80, 250, 1, 0.4);
  arrow(140, 300, 140 + 460 * u * u * 0.9 + 20, 300, '#c9b6ff99', 2);
  label('our own comet: falls in from almost rest', 140, 200, ease(t, 0.4, 1.4), 22, ink);
  const v = mix(160, 1100, u);
  comet(v, 480, 7, v - 80, 480, 1, 0.8);
  arrow(140, 530, Math.max(200, v - 20), 530, '#ddf65e99', 2);
  label('3I/ATLAS: arrived already moving at 58 km/s', 140, 430, on(t, 'this one arrived', 1) || ease(t, 2, 3), 22, lime);
}

// ── 06 The third of its kind ──────────────────────────────────────────────
function threeVisitors(t: number, g: number) {
  dusk(g, 0.5);
  const cards: [string, string, string, string][] = [
    ['artist', '1I ʻOumuamua · 2017', 'artist’s impression', 'oumuamua the strange'],
    ['borisov', '2I Borisov · 2019', 'Hubble image', 'borisov the icy'],
    ['hj', '3I/ATLAS · 2025', 'Hubble image', 'the new visitor'],
  ];
  cards.forEach(([k, name, kind, ph], i) => {
    const a = i === 2 ? on(t, ph, 1) || ease(t, 6, 7) : Math.max(on(t, ph, 1), ease(t, 0.3 + i * 0.5, 1.3 + i * 0.5));
    const x = 230 + i * 410;
    c.globalAlpha = a;
    framed(P[k], x, 330, 360, 400, 1.15 + 0.015 * t, k === 'hj' ? 0.42 : 0.5, 0.5);
    c.globalAlpha = 1;
    label(name, x, 580, a, 22, ink, 'center');
    label(kind, x, 616, a, 18, i === 0 ? coral : muted, 'center', i === 0 ? 'italic' : 'sans');
  });
}
const lucyPhoto = photoShot(() => P.lu, 0.5, 0.5, '3I/ATLAS from NASA’s Lucy spacecraft, September 2025 · NASA/Goddard/SwRI/JHU-APL', 1.25, 0.02);

// ── 07 A comet, clearly ───────────────────────────────────────────────────
const hubbleJuly = photoShot(() => P.hj, 0.42, 0.52, 'Hubble, 21 July 2025 · NASA, ESA, D. Jewitt (UCLA), J. DePasquale (STScI)', 1.1, 0.025);
function sizeRange(t: number, g: number) {
  deep(g, 100, 37);
  lensGlow(640, 340, 380, '#6d5fc4', 0.35);
  lensGlow(640, 340, 200, '#a9b8ff', 0.3);
  label('the dust hides the nucleus', 640, 140, ease(t, 0.3, 1.2), 24, ink, 'center');
  const big = ease(t, 1, 3),
    small = on(t, 'a few hundred', 1);
  c.strokeStyle = `rgba(221,246,94,${0.9 * big})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(640, 340, 170 * big, 0, tau);
  c.stroke();
  sphere(640, 340, 10 * Math.max(small, 0.0001), ['#5a4a58', '#2a1d26', '#120c14']);
  if (small > 0) {
    c.strokeStyle = `rgba(221,246,94,${small})`;
    c.beginPath();
    c.arc(640, 340, 12, 0, tau);
    c.stroke();
  }
  label('at most ≈ 5.6 km', 830, 200, big, 24, lime);
  label('perhaps only ≈ 0.3 km', 680, 390, small, 22, lime);
}

// ── 08 Older than the Sun? ────────────────────────────────────────────────
/** A filled, tilted, slowly turning galactic disc seen from `elev` radians above its plane. */
function galaxy(t: number, elev: number, opts: { cx?: number; cy?: number; R?: number; old?: number; young?: number } = {}) {
  const cx = opts.cx ?? 640,
    cy = opts.cy ?? 360,
    R = opts.R ?? 560,
    se = Math.sin(elev),
    ce = Math.cos(elev);
  const P3 = (x: number, y: number, z: number): [number, number] => [cx + x * R, cy + (y * se - z * ce) * R];
  // The disc's own glow fills the frame, so it never reads as a thin line.
  c.save();
  c.translate(cx, cy);
  c.scale(1, Math.max(0.08, se));
  const rg = c.createRadialGradient(0, 0, 0, 0, 0, R);
  rg.addColorStop(0, 'rgba(255,217,201,0.55)');
  rg.addColorStop(0.18, 'rgba(176,115,196,0.32)');
  rg.addColorStop(0.6, 'rgba(109,95,196,0.18)');
  rg.addColorStop(1, 'rgba(59,60,154,0)');
  c.fillStyle = rg;
  c.beginPath();
  c.arc(0, 0, R, 0, tau);
  c.fill();
  c.restore();
  lensGlow(cx, cy, R * 0.32, '#ffe1cf', 0.55);
  const young = opts.young ?? 1;
  for (let i = 0; i < 1500; i++) {
    const r = 0.06 + 0.94 * Math.sqrt(hash(i * 1.7 + 3)),
      arm = Math.floor(hash(i + 9) * 2) * Math.PI,
      a = arm + r * 4.2 + (hash(i + 4) - 0.5) * 1.1 + t * (0.05 / (0.25 + r)),
      z = (hash(i + 11) - 0.5) * 0.025;
    const [x, y] = P3(Math.cos(a) * r, Math.sin(a) * r, z);
    c.globalAlpha = young * (0.35 + 0.5 * hash(i + 2));
    dot(x, y, 0.8 + 1.1 * hash(i + 6), hash(i + 8) < 0.2 ? '#ffe1cf' : '#c9d6ff');
  }
  const old = opts.old ?? 0;
  if (old > 0.01)
    for (let i = 0; i < 360; i++) {
      const r = 0.15 + 0.8 * hash(i * 2.3 + 1),
        inc = (0.35 + 0.8 * hash(i + 21)) * (hash(i + 22) < 0.5 ? 1 : -1),
        node = hash(i + 23) * tau,
        a = hash(i + 24) * tau + t * (0.09 / (0.25 + r));
      const x1 = r * Math.cos(a),
        y1 = r * Math.sin(a) * Math.cos(inc),
        z1 = r * Math.sin(a) * Math.sin(inc);
      const [x, y] = P3(x1 * Math.cos(node) - y1 * Math.sin(node), x1 * Math.sin(node) + y1 * Math.cos(node), z1 * old);
      c.globalAlpha = 0.75 * old;
      dot(x, y, 1.6, '#f0878f');
    }
  c.globalAlpha = 1;
  return P3;
}
function discSide(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 90, 31, 0.3);
  // Calm young disc first; the stirred-up old population rises out of it.
  const old = on(t, 'close passes', 2) || ease(t, 9, 11);
  const elev = mix(0.1, 0.32, ease(t, 0, 24));
  const P3 = galaxy(t, elev, { R: 600, old, cy: 370 });
  const [sx, sy] = P3(Math.cos(0.4) * 0.55, Math.sin(0.4) * 0.55, 0);
  dot(sx, sy, 5, '#ffffff');
  lensGlow(sx, sy, 16, '#ffffff', 0.6);
  label('Sun', sx, sy - 18, ease(t, 1, 2), 18, ink, 'center');
  label('young stars: calm, flat disc', 640, 140, ease(t, 0.5, 1.5), 24, '#c9d6ff', 'center');
  label('old stars: stirred up, faster, higher', 640, 620, old, 24, coral, 'center');
}
function ageBar(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 160,
    x1 = 1120,
    y = 380;
  const X = (gy: number) => mix(x0, x1, gy / 14);
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  for (let k = 0; k <= 14; k += 2) {
    line([[X(k), y - 8], [X(k), y + 8]], '#c9b9dd', 1.5);
    label(`${k}`, X(k), y + 40, 1, 18, muted, 'center');
  }
  label('billions of years ago', x1, y + 80, 1, 18, muted, 'right');
  const s = ease(t, 0.5, 1.5);
  dot(X(4.6), y, 8 * s, '#ffe1cf');
  label('Sun forms: 4.6', X(4.6), y - 40, s, 22, ink, 'center');
  const k = on(t, 'more than seven', 1.5) || ease(t, 2, 3.5);
  c.fillStyle = `rgba(221,246,94,${0.25 * k})`;
  c.fillRect(X(7), y - 70, (X(14) - X(7)) * k, 50);
  label('thick-disc age: more than 7, maybe much more', X(10.5), y - 92, k, 22, lime, 'center');
  label('one study’s estimate, from speed alone', 640, 600, k, 20, muted, 'center', 'italic');
}

// ── 09 The galaxy's slow traffic ──────────────────────────────────────────
function plateSpin(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 80, 41, 0.3);
  // The Milky Way as a spinning plate: tilted towards us and turning.
  const elev = mix(0.5, 0.62, ease(t, 0, 20));
  const P3 = galaxy(t * 1.6, elev, { R: 520, cy: 350, old: 0.35 * ease(t, 5, 7) });
  // Young star (the Sun): a near-circle in the plane.
  const ring = (r: number, inc: number, node: number, n = 120) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * tau,
        x1 = r * Math.cos(a),
        y1 = r * Math.sin(a) * Math.cos(inc),
        z1 = r * Math.sin(a) * Math.sin(inc);
      return P3(x1 * Math.cos(node) - y1 * Math.sin(node), x1 * Math.sin(node) + y1 * Math.cos(node), z1);
    });
  line(ring(0.5, 0, 0), '#c9d6ff66', 1.4);
  const sa = 0.6 + t * 0.12;
  const [sx, sy] = P3(Math.cos(sa) * 0.5, Math.sin(sa) * 0.5, 0);
  dot(sx, sy, 5, '#ffe1cf');
  label('Sun: a near-circle', sx, sy - 20, ease(t, 0.5, 1.5), 20, ink, 'center');
  // Old star: a tilted, stretched loop that cuts across our path.
  const k = on(t, 'old stars', 1.5) || ease(t, 6, 7);
  const inc = 0.75,
    node = 0.5;
  c.globalAlpha = k;
  line(ring(0.62, inc, node), '#f0878fbb', 2);
  const oa = 2.2 + t * 0.3;
  const pos = (a: number) => {
    const x1 = 0.62 * Math.cos(a),
      y1 = 0.62 * Math.sin(a) * Math.cos(inc),
      z1 = 0.62 * Math.sin(a) * Math.sin(inc);
    return P3(x1 * Math.cos(node) - y1 * Math.sin(node), x1 * Math.sin(node) + y1 * Math.cos(node), z1);
  };
  const [ox, oy] = pos(oa);
  c.globalAlpha = 1;
  dot(ox, oy, 6 * k, '#f0878f');
  lensGlow(ox, oy, 18, '#f0878f', 0.5 * k);
  // A comet thrown out of the old star's system keeps the old star's motion.
  const peel = on(t, 'a comet thrown', 2);
  if (peel > 0.01) {
    const [nx, ny] = pos(oa + 0.05);
    const dx = nx - ox,
      dy = ny - oy,
      n = Math.hypot(dx, dy) || 1;
    const d = 40 + 160 * peel;
    comet(ox + (dx / n) * d + 14 * peel, oy + (dy / n) * d - 18 * peel, 6, ox, oy, peel, 0.8);
    label('a comet carries the old star’s speed', ox + (dx / n) * d + 20, oy + (dy / n) * d - 46, peel, 20, ink, 'center');
  }
  label('old star: tilted, stretched, fast across our path', 640, 636, k, 22, coral, 'center');
}
function birthCert(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 220,
    x1 = 1080,
    y0 = 150,
    y1 = 540;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label('age of the parent star →', x1, y1 + 36, 1, 18, muted, 'right');
  label('typical speed past the Sun', x0 - 8, y0 - 16, 1, 18, muted);
  const k = ease(t, 0.5, 4);
  line(path((u) => [mix(x0, x1, u), mix(y1, y0, 0.15 + 0.7 * Math.sqrt(u))], 100).slice(0, Math.floor(100 * k) + 1), '#c9b6ff', 2.4);
  c.fillStyle = '#c9b6ff22';
  c.beginPath();
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    c.lineTo(mix(x0, x1, u), mix(y1, y0, 0.15 + 0.7 * Math.sqrt(u)) - 40 * k);
  }
  for (let i = 60; i >= 0; i--) {
    const u = i / 60;
    c.lineTo(mix(x0, x1, u), mix(y1, y0, 0.15 + 0.7 * Math.sqrt(u)) + 40 * k);
  }
  c.fill();
  const m = on(t, 'birth certificate', 1.2) || ease(t, 4, 5);
  const yy = mix(y1, y0, 0.15 + 0.7 * Math.sqrt(0.62));
  line([[x0, yy], [mix(x0, x1, 0.62), yy]], `rgba(221,246,94,${0.7 * m})`, 1.5);
  lensGlow(mix(x0, x1, 0.62), yy, 18, '#ddf65e', m);
  label('3I/ATLAS: 58 km/s', x0 + 16, yy - 14, m, 22, lime);
  label('not which star, but roughly how old', 640, 636, on(t, 'it cannot tell', 1), 22, ink, 'center');
}

// ── 10 Too much carbon dioxide ────────────────────────────────────────────
function webbAug(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.wa, 640, 330, 1200, 400, 1.02 + 0.012 * t, 0.5, 0.5);
  label('Webb NIRSpec, 6 August 2025: dust · carbon dioxide · water', 640, 590, ease(t, 0.5, 1.5), 20, ink, 'center');
  label('NASA/James Webb Space Telescope', 640, 636, ease(t, 0.8, 1.8), 18, muted, 'center');
}
function molecule(x: number, y: number, kind: 'co2' | 'h2o', a: number, s = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  if (kind === 'co2') {
    sphere(x - 22 * s, y, 13 * s, ['#ffe1cf', '#f0878f', '#873f40']);
    sphere(x + 22 * s, y, 13 * s, ['#ffe1cf', '#f0878f', '#873f40']);
    sphere(x, y, 11 * s, ['#c9b9dd', '#6d5fc4', '#1e1f55']);
  } else {
    sphere(x, y, 13 * s, ['#ffe1cf', '#f0878f', '#873f40']);
    sphere(x - 15 * s, y + 12 * s, 7 * s, ['#ffffff', '#d6d0ff', '#a99cf0']);
    sphere(x + 15 * s, y + 12 * s, 7 * s, ['#ffffff', '#d6d0ff', '#a99cf0']);
  }
  c.restore();
}
function co2Ratio(t: number, g: number) {
  dusk(g, 0.3);
  for (let i = 0; i < 8; i++) molecule(170 + (i % 4) * 150, 270 + Math.floor(i / 4) * 160 + 8 * Math.sin(t + i), 'co2', ease(t, 0.3 + i * 0.25, 0.8 + i * 0.25), 1.6);
  molecule(1000, 345 + 8 * Math.sin(t * 0.8), 'h2o', ease(t, 2.5, 3.2), 2.2);
  label('carbon dioxide', 395, 180, ease(t, 0.3, 1.2), 22, ink, 'center');
  label('water', 1000, 180, ease(t, 2.5, 3.2), 22, ink, 'center');
  label('≈ 8 : 1', 820, 360, ease(t, 2.8, 3.8), 40, lime, 'center', 'title');
  label('one of the highest ratios ever seen in a comet', 640, 590, on(t, 'one of the highest', 1), 22, ink, 'center');
}
function spherexPhoto(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.sp, 640, 330, 560, 560, 1.0 + 0.01 * t, 0.5, 0.5);
  label('SPHEREx, December 2025: dust · water · organics · carbon dioxide', 640, 600, ease(t, 0.4, 1.4), 20, ink, 'center');
  label('NASA/JPL-Caltech', 640, 636, ease(t, 0.6, 1.6), 18, muted, 'center');
}

// ── 11 Strange metals ─────────────────────────────────────────────────────
function niSpectrum(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 140,
    x1 = 1140,
    y = 420;
  const lines: [number, number, string, string][] = [
    [0.18, 1, 'CN', 'cyanide'],
    [0.36, 0.55, 'Ni', 'nickel'],
    [0.41, 0.45, 'Ni', 'nickel'],
    [0.5, 0.7, 'Ni', 'nickel'],
    [0.62, 0.35, 'Ni', 'nickel'],
  ];
  const sweep = ease(t, 0.3, 5);
  line(path((u) => {
    let v = 0.04 * Math.sin(u * 60 + t) * hash(Math.floor(u * 200));
    for (const [p, h, , ph] of lines) v += h * on(t, ph, 1.5) * Math.exp(-(((u - p) / 0.006) ** 2));
    return [mix(x0, x1, u), y - 220 * v];
  }, 600).slice(0, Math.floor(600 * sweep) + 1), '#ffd9c9', 1.8);
  line([[x0, y + 4], [x1, y + 4]], '#c9b9dd55', 1);
  for (const [p, , name, ph] of lines) label(name, mix(x0, x1, p), y + 44, on(t, ph, 1), 22, ink, 'center');
  label('VLT: glow from cyanide gas and nickel atoms', 640, 140, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('while still cold and far from the Sun', 640, 590, on(t, 'still cold', 1), 22, coral, 'center');
  label('schematic spectrum', 1140, 636, 1, 16, muted, 'right', 'italic');
}
const geminiTail = photoShot(() => P.gn, 0.45, 0.5, '3I/ATLAS and its growing tail · Gemini North, International Gemini Observatory/NOIRLab', 1.6, 0.02);

// ── 12 A view from Mars ───────────────────────────────────────────────────
function marsPass(t: number, g: number) {
  deep(g, 120, 45);
  // Early October: the comet slides past Mars; Earth is far off.
  let uM = 0.5;
  for (let q = 0, best = 9; q <= 1; q += 0.002) {
    const d = Math.abs(nuAt3(q) + 0.62);
    if (d < best) [best, uM] = [d, q];
  }
  const u = mix(uM - 0.05, uM + 0.04, ease(t, 0, 16));
  const nu = nuAt3(u);
  const [hx, hy] = hyp3(-0.62);
  const ma = Math.atan2(hy, hx) + 0.04;
  const [px, py] = solar(nu, g, { s: 200, cx: 560, cy: 380, planets: [[1, 'earth', 2.0], [1.52, 'mars', ma]] });
  const [mx, my] = proj(1.52 * Math.cos(ma), 1.52 * Math.sin(ma), 200, 560, 380);
  const k = on(t, 'within about', 1.2) || ease(t, 2, 3);
  line([[mx, my], [px, py]], `rgba(221,246,94,${0.8 * k})`, 1.5);
  label('≈ 29 million km from Mars', (mx + px) / 2 + 20, (my + py) / 2 - 20, k, 22, lime);
  label('3 October 2025', 1180, 160, ease(t, 0.5, 1.5), 22, ink, 'right');
  label('Earth: about ten times farther', 1180, 600, on(t, 'far closer than', 1), 20, muted, 'right');
}
const hirisePhoto = photoShot(() => P.hi, 0.5, 0.5, 'MRO HiRISE, 2 October 2025, from ≈ 30 million km · NASA/JPL-Caltech/University of Arizona', 1.15, 0.025);

// ── 13 Ten thousand times fainter ─────────────────────────────────────────
function tgoPhoto(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.tg, 640, 330, 1180, 430, 1.05 + 0.02 * t, 0.62, 0.5);
  label('ExoMars Trace Gas Orbiter (CaSSIS), October 2025 · ESA/TGO/CaSSIS, CC BY-SA 3.0 IGO', 640, 590, ease(t, 0.5, 1.5), 18, muted, 'center');
  label('≈ 10,000–100,000 × fainter than usual targets', 640, 636, on(t, 'ten thousand to', 1), 22, lime, 'center');
}
function persevPhoto(t: number, g: number) {
  dusk(g, 0.4);
  const z = 1.5 + 0.02 * t;
  framed(P.pe, 640, 320, 1100, 520, z, 0.632, 0.579);
  const [mx, my] = framedPoint(P.pe, 640, 320, 1100, 520, z, 0.632, 0.579, 0.632, 0.579);
  const k = ease(t, 1, 2);
  c.strokeStyle = `rgba(240,135,143,${0.9 * k})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(mx, my, 54 + 5 * Math.sin(t * 1.5), 0, tau);
  c.stroke();
  label('3I/ATLAS, at NASA’s crosshair', mx + 70, my - 40, k, 22, ink);
  label('Perseverance Mastcam-Z, Jezero Crater, 4 October 2025', 640, 610, ease(t, 0.4, 1.4), 20, ink, 'center');
  label('NASA/JPL-Caltech/ASU/MSSS', 640, 646, ease(t, 0.6, 1.6), 18, muted, 'center');
}

function sohoPhoto(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.soho, 420, 340, 520, 520, 1.05 + 0.03 * t, 0.5, 0.5);
  c.strokeStyle = 'rgba(240,135,143,0.8)';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(420, 340, 46 + 4 * Math.sin(t * 1.6), 0, tau);
  c.stroke();
  label('SOHO · LASCO', 740, 250, ease(t, 0.3, 1.2), 30, ink, 'left', 'caps');
  label('15–26 October 2025, stacked images', 740, 296, ease(t, 0.6, 1.4), 20, muted);
  label('the fuzzy spot: 3I/ATLAS, behind the Sun from Earth', 740, 340, ease(t, 0.9, 1.7), 20, ink);
  label('brightening fast', 740, 400, on(t, 'brightening fast', 1) || ease(t, 2.5, 3.2), 26, coral);
  label('ESA & NASA/SOHO/LASCO/Qicheng Zhang', 640, 650, ease(t, 0.5, 1.5), 16, muted, 'center');
}

// ── 14 Behind the Sun ─────────────────────────────────────────────────────
function behindSun(t: number, g: number) {
  deep(g, 120, 49);
  const s = 190,
    cx = 640,
    cy = 370;
  // Perihelion at the end of October: Earth on the far side of the Sun.
  const u = mix(0.47, 0.53, ease(t, 0, 20));
  const nu = nuAt3(u);
  const ea = W3 + Math.PI + 0.12;
  const [px, py] = solar(nu, g, { s, cx, cy, planets: [[1, 'earth', ea], [1.52, 'mars', W3 + 0.9]] });
  const [ex, ey] = proj(Math.cos(ea), Math.sin(ea), s, cx, cy);
  // The glare: a cone from Earth through the Sun.
  const k = on(t, 'it was lost', 1) || ease(t, 2, 3);
  const ang = Math.atan2(cy - ey, cx - ex);
  c.save();
  c.globalAlpha = 0.35 * k;
  c.fillStyle = grad(ex, ey, cx - ex + 200, cy - ey, ['#ffe1cf00', '#ffe1cf', '#ffe1cf00']);
  c.beginPath();
  c.moveTo(ex, ey);
  c.lineTo(ex + Math.cos(ang - 0.16) * 900, ey + Math.sin(ang - 0.16) * 900);
  c.lineTo(ex + Math.cos(ang + 0.16) * 900, ey + Math.sin(ang + 0.16) * 900);
  c.closePath();
  c.fill();
  c.restore();
  label('Earth', ex, ey + 32, 1, 18, ink, 'center');
  label('closest to the Sun: ≈ 1.36 AU, late October', 640, 120, ease(t, 0.5, 1.5), 22, lime, 'center');
  label('hidden in the Sun’s glare from Earth', lim(px, 330, 950), py - 30, k, 20, coral, 'center');
}
function coronagraph(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  // A coronagraph view: occulting disc, streamers, a fuzzy spot brightening.
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * tau + 0.2 * Math.sin(i);
    c.save();
    c.translate(640, 360);
    c.rotate(a);
    c.fillStyle = grad(0, 0, 420, 0, ['#ffe1cf55', '#f0878f22', '#f0878f00']);
    c.beginPath();
    c.moveTo(90, -10);
    c.lineTo(420, -40 - 20 * hash(i));
    c.lineTo(420, 40 + 20 * hash(i));
    c.lineTo(90, 10);
    c.fill();
    c.restore();
  }
  stars(g, 120, 51, 0.8);
  c.fillStyle = '#120f22';
  c.beginPath();
  c.arc(640, 360, 110, 0, tau);
  c.fill();
  c.strokeStyle = '#c9b9dd55';
  c.beginPath();
  c.arc(640, 360, 50, 0, tau);
  c.stroke();
  const b = ease(t, 1, 12);
  const x = mix(980, 900, ease(t, 0, 20)),
    y = mix(240, 270, ease(t, 0, 20));
  comet(x, y, 9 + 12 * b, 640, 360, 0.6 + 0.4 * b, 0.6 + b);
  label('the Sun, hidden behind a disc', 640, 520, ease(t, 0.5, 1.5), 18, muted, 'center');
  label('SOHO · STEREO · PUNCH', 120, 140, ease(t, 0.8, 1.8), 22, ink, 'left', 'caps');
  label('brightening fast', x, y + 60, on(t, 'brightening fast', 1), 22, coral, 'center');
  label('schematic view', 1160, 636, 1, 16, muted, 'right', 'italic');
}

// ── 15 It came back brighter ──────────────────────────────────────────────
const geminiSouth = photoShot(() => P.gs, 0.52, 0.47, 'Gemini South, 26 November 2025 · Gemini Observatory/NOIRLab/NSF/AURA/B. Bolin', 1.05, 0.03);
function fleet(t: number, g: number) {
  deep(g, 120, 53);
  const s = 105,
    cx = 500,
    cy = 370;
  const nu = nuAt3(0.58);
  solar(nu, g, { s, cx, cy, head: 5, planets: [[1, 'earth', 2.6], [1.52, 'mars', W3 + 1.4], [5.2, 'jupiter', 0.8]] });
  const craft: [string, number, number, string][] = [
    ['Psyche', 2.6, -1.3, 'psyche'],
    ['Lucy', 3.6, 0.35, 'lucy'],
    ['Europa Clipper', 2.3, 2.2, 'europa clipper'],
    ['Juice', 2.0, -2.8, 'juice mission'],
    ['Parker Solar Probe', 0.6, 1.4, 'parker solar'],
    ['Mars orbiters', 1.52, W3 + 1.4, 'a whole fleet'],
  ];
  craft.forEach(([name, r, a, ph], i) => {
    const k = on(t, ph, 1) || ease(t, 6 + i * 0.6, 7 + i * 0.6);
    const [x, y] = proj(r * Math.cos(a), r * Math.sin(a), s, cx, cy);
    lensGlow(x, y, 14, '#c9b6ff', 0.7 * k);
    dot(x, y, 3.5 * k, '#ffffff');
    label(name, x + 14, y + (i % 2 ? 30 : -14), k, 18, ink);
  });
  label('watched from across the Solar System', 640, 636, on(t, 'few comets in history', 1), 22, ink, 'center');
}

// ── 17 An alien probe? ────────────────────────────────────────────────────
function alienCard(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  // The object itself behind the question.
  framed(P.gn, 640, 360, W + 80, H + 80, 1.25 + 0.035 * t, 0.53, 0.47);
  c.fillStyle = grad(0, 0, 0, H, ['#0d0a1e00', '#0d0a1e99', '#0d0a1ecc']);
  c.fillRect(-40, -40, W + 80, H + 80);
  label('“alien technology?”', 640, 430, ease(t, 0.5, 1.5), 64, coral, 'center', 'italic');
  label('the question in a July 2025 preprint', 640, 490, ease(t, 1, 2), 22, ink, 'center');
  label('most astronomers: unconvinced', 640, 600, on(t, 'most astronomers', 1), 24, ink, 'center');
  label('3I/ATLAS · Gemini North', 80, 670, ease(t, 0.5, 1.5), 16, muted);
}
const gbtPhoto = photoShot(() => P.gbt, 0.35, 0.5, 'Green Bank Telescope, West Virginia · NRAO/AUI/NSF, CC BY 4.0', 1.08, 0.03);
function evidence(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.mv, 330, 330, 440, 440, 1.0 + 0.02 * t, 0.5, 0.5);
  label('MAVEN, ultraviolet, 9 October 2025', 330, 600, ease(t, 0.4, 1.2), 18, muted, 'center');
  label('NASA/Goddard/LASP/CU Boulder', 330, 636, ease(t, 0.6, 1.4), 16, muted, 'center');
  const checks: [string, string][] = [
    ['sheds dust and gas like any comet', 'it sheds dust'],
    ['its small push matches gas escaping', 'its small push'],
  ];
  checks.forEach(([s2, ph], i) => {
    const a = on(t, ph, 1) || ease(t, 0.5 + i * 4, 1.5 + i * 4);
    label('✓', 640, 290 + i * 80, a, 30, lilac);
    label(s2, 690, 290 + i * 80, a, 24, ink);
  });
}
const mavenPhoto = photoShot(() => P.mv, 0.5, 0.5, 'MAVEN ultraviolet view of the coma, 9 October 2025 · NASA/Goddard/LASP/CU Boulder', 1.08, 0.02);
function radioQuiet(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  // A waterfall plot of radio noise: no signal drifting through it.
  const x0 = 160,
    x1 = 1120,
    y0 = 150,
    y1 = 520;
  for (let j = 0; j < 46; j++) {
    const row = Math.floor(t * 8) + j;
    for (let i = 0; i < 120; i++) {
      const v = hash(i * 13 + row * 7.31) ** 3;
      c.fillStyle = `rgba(169,156,240,${0.08 + 0.4 * v})`;
      c.fillRect(mix(x0, x1, i / 120), mix(y0, y1, j / 46), (x1 - x0) / 120 + 0.5, (y1 - y0) / 46 + 0.5);
    }
  }
  // Human interference: fixed-frequency stripes, not a drifting alien tone.
  for (const f of [0.22, 0.61, 0.83]) line([[mix(x0, x1, f), y0], [mix(x0, x1, f), y1]], '#f0878f88', 2);
  c.strokeStyle = '#c9b9dd55';
  c.strokeRect(x0, y0, x1 - x0, y1 - y0);
  label('frequency →', x1, y1 + 32, 1, 18, muted, 'right');
  label('Green Bank Telescope, 18 December 2025', 640, 120, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('stripes: human radio interference', 640, 590, on(t, 'our own radio', 1) || ease(t, 0.6, 1.4), 20, coral, 'center');
  label('no transmitter stronger than ≈ 0.1 W', 640, 636, ease(t, 1, 1.8), 22, lime, 'center');
  void g;
}

// ── 18 Closest to Earth ───────────────────────────────────────────────────
function earthPass(t: number, g: number) {
  deep(g, 120, 57);
  const s = 140,
    cx = 560,
    cy = 380;
  const u = mix(0.6, 0.66, ease(t, 0, 14));
  const nu = nuAt3(u);
  const ea = W3 + Math.PI + 0.12 + 0.9;
  const [px, py] = solar(nu, g, { s, cx, cy, planets: [[1, 'earth', ea], [1.52, 'mars', W3 + 1.6]] });
  const [ex, ey] = proj(Math.cos(ea), Math.sin(ea), s, cx, cy);
  const k = ease(t, 1, 2.5);
  line([[ex, ey], [px, py]], `rgba(221,246,94,${0.8 * k})`, 1.5);
  label('≈ 270 million km (1.8 AU) from Earth', 640, 600, k, 24, lime, 'center');
  label('19 December 2025 · never any threat', 640, 120, ease(t, 0.5, 1.5), 22, ink, 'center');
}
const hubbleNov = photoShot(() => P.hn, 0.55, 0.49, 'Hubble, 30 November 2025 · NASA, ESA, STScI, D. Jewitt (UCLA), M.-T. Hui', 1.08, 0.03);

// ── 19 Webb looks again ───────────────────────────────────────────────────
function webbTwoWays(t: number, g: number) {
  dusk(g, 0.3);
  // Left: heat. Right: a fine spectrum splitting H from D.
  lensGlow(330, 330, 200, '#f0878f', 0.45 * ease(t, 0.5, 2));
  sphere(330, 330, 70, ['#873f40', '#4a2430', '#1a0f18']);
  label('heat from the body → size', 330, 500, on(t, 'measured the heat', 1) || ease(t, 1, 2), 22, ink, 'center');
  const k = on(t, 'another split', 1) || ease(t, 6, 7);
  const x0 = 700,
    x1 = 1160,
    y = 360;
  line(path((u) => {
    const v = Math.exp(-(((u - 0.35) / 0.012) ** 2)) + 0.25 * Math.exp(-(((u - 0.62) / 0.012) ** 2));
    return [mix(x0, x1, u), y - 150 * v * k];
  }, 300), '#ffd9c9', 2);
  line([[x0, y + 2], [x1, y + 2]], '#c9b9dd55', 1);
  label('H', mix(x0, x1, 0.35), y + 40, k, 22, ink, 'center');
  label('D', mix(x0, x1, 0.62), y + 40, k, 22, coral, 'center');
  label('ordinary vs heavy hydrogen', 930, 500, k, 22, ink, 'center');
  label('Webb · 22–23 December 2025', 640, 140, ease(t, 0.3, 1.2), 24, ink, 'center');
  label('schematic', 1160, 636, 1, 16, muted, 'right', 'italic');
}
function webbMaps(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.wm, 640, 320, 1200, 400, 1.02 + 0.01 * t, 0.5, 0.5);
  label('water · carbon dioxide · carbon monoxide', 640, 590, ease(t, 0.4, 1.4), 22, ink, 'center');
  label('Webb NIRSpec · NASA, ESA, CSA, STScI, M. Cordiner, A. Pagan', 640, 636, ease(t, 0.8, 1.8), 18, muted, 'center');
  void g;
}

// ── 20 Darker than asphalt ────────────────────────────────────────────────
function albedoPair(t: number, g: number) {
  dusk(g, 0.25);
  const ir = on(t, 'glows more warmly', 1.5);
  lensGlow(380, 330, 90, '#ffffff', 0.5);
  sphere(380, 330, 46, ['#ffffff', '#f4ecf6', '#c9b9dd', '#6d5fc4']);
  lensGlow(880, 330, 260 * ir, '#f0878f', 0.55 * ir);
  sphere(880, 330, 130, ['#5a4a58', '#2a1d26', '#120c14', '#07050a']);
  label('small and bright', 380, 520, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('large and dark', 880, 520, ease(t, 1, 2), 22, ink, 'center');
  label('same reflected sunlight', 640, 150, on(t, 'same amount', 1) || ease(t, 2, 3), 24, muted, 'center');
  label('the dark one glows warmer in infrared', 880, 580, ir, 22, coral, 'center');
}
function nucleusReveal(t: number, g: number) {
  deep(g, 100, 61);
  const k = ease(t, 0.3, 3);
  lensGlow(560, 360, 420 * (1 - 0.4 * k), '#a9b8ff', 0.3);
  sphere(560, 360, 150 * (1 + 0.012 * t), ['#4a3c48', '#241820', '#100a10', '#050307'], -0.5, -0.5);
  for (let i = 0; i < 10; i++) {
    const a = hash(i) * tau,
      r = 150 * Math.sqrt(hash(i + 3)) * 0.85;
    c.fillStyle = '#00000033';
    c.beginPath();
    c.arc(560 + Math.cos(a) * r, 360 + Math.sin(a) * r, 8 + 14 * hash(i + 5), 0, tau);
    c.fill();
  }
  line([[410, 560], [710, 560]], '#ddf65e', 2);
  label('≈ 2.2 km', 560, 600, k, 28, lime, 'center');
  label('reflects ≈ 5% of sunlight', 1100, 300, on(t, 'five percent', 1) || ease(t, 4, 5), 26, lime, 'right');
  label('about as dark as fresh asphalt', 1100, 350, on(t, 'fresh asphalt', 1), 22, ink, 'right');
  label('Webb MIRI · Bolin & Delbo, 2026', 1100, 420, ease(t, 1, 2), 18, muted, 'right');
  label('artist’s rendering of the measured size', 1150, 636, 1, 16, muted, 'right', 'italic');
}

// ── 21 Heavy water ────────────────────────────────────────────────────────
function atoms(t: number, g: number) {
  dusk(g, 0.3);
  const atom = (x: number, heavy: boolean, a: number) => {
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha *= a;
    c.strokeStyle = '#c9b9dd66';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(x, 340, 150, 60, t * 0.2, 0, tau);
    c.stroke();
    const ea = t * 1.3;
    dot(x + Math.cos(ea) * 150 * Math.cos(t * 0.2) - Math.sin(ea) * 60 * Math.sin(t * 0.2), 340 + Math.cos(ea) * 150 * Math.sin(t * 0.2) + Math.sin(ea) * 60 * Math.cos(t * 0.2), 5, '#c9d6ff');
    sphere(x - (heavy ? 14 : 0), 340, 20, ['#ffe1cf', '#f0878f', '#873f40']);
    if (heavy) sphere(x + 16, 340, 20, ['#f4ecf6', '#a99cf0', '#3b3c9a']);
    c.restore();
  };
  atom(380, false, ease(t, 0.3, 1.3));
  atom(900, true, on(t, 'also has a neutron', 1) || ease(t, 3, 4));
  label('hydrogen: one proton', 380, 480, ease(t, 0.3, 1.3), 22, ink, 'center');
  label('deuterium: proton + neutron', 900, 480, on(t, 'also has a neutron', 1) || ease(t, 3, 4), 22, ink, 'center');
  label('colder ice keeps more deuterium', 640, 600, on(t, 'how cold it was', 1), 24, coral, 'center');
}
function waterDH(t: number, g: number) {
  dusk(g, 0.3);
  label('heavy hydrogen in water', 640, 160, ease(t, 0.2, 1), 28, ink, 'center', 'title');
  bar(400, 290, 560, 0.05, 'our comets', '≈ 0.03–0.05%', ease(t, 0.5, 1.4));
  bar(400, 390, 560, 1, '3I/ATLAS', '≈ 0.98%', ease(t, 1, 2.2));
  label('at least ten times more · Cordiner et al., Nature, June 2026', 640, 520, ease(t, 2, 3), 20, muted, 'center');
}
function carbonAge(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 160,
    x1 = 1120,
    y = 400;
  const X = (gy: number) => mix(x0, x1, gy / 14);
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  for (let k = 0; k <= 14; k += 2) label(`${k}`, X(k), y + 40, 1, 18, muted, 'center');
  label('billions of years ago', x1, y + 80, 1, 18, muted, 'right');
  dot(X(4.6), y, 8, '#ffe1cf');
  label('Sun: 4.6', X(4.6), y - 30, 1, 20, ink, 'center');
  const k = ease(t, 0.5, 2.5);
  c.fillStyle = `rgba(221,246,94,${0.3 * k})`;
  c.fillRect(X(10), y - 80, (X(12) - X(10)) * k, 60);
  label('carbon isotopes: 10–12', X(11), y - 100, k, 24, lime, 'center');
  label('other scientists: less certain', X(11), y + 130, on(t, 'less certain', 1), 22, coral, 'center', 'italic');
}

// ── 22 A record in the methane ────────────────────────────────────────────
function methaneBars(t: number, g: number) {
  dusk(g, 0.3);
  label('heavy hydrogen in methane', 640, 150, ease(t, 0.2, 1), 28, ink, 'center', 'title');
  bar(400, 280, 560, 0.075, 'comet 67P', '≈ 0.24%', on(t, '13 times', 1) || ease(t, 4, 5));
  bar(400, 380, 560, 1, '3I/ATLAS', '≈ 3.2%', ease(t, 0.6, 1.8));
  label('≈ 13 × · Roth et al., Nature Astronomy, October 2026', 640, 500, ease(t, 5, 6), 20, muted, 'center');
}
const c67pPhoto = photoShot(() => P.cp, 0.5, 0.45, 'Comet 67P from Rosetta, 19 September 2014 · ESA/Rosetta/NAVCAM, CC BY-SA 3.0 IGO', 1.05, 0.03);
function coldScale(t: number, g: number) {
  dusk(g, 0.25);
  const x = 640,
    y0 = 140,
    y1 = 560;
  c.fillStyle = grad(0, y0, 0, y1 - y0, ['#f0878f', '#6d5fc4', '#1e1f55']);
  c.fillRect(x - 18, y0, 36, y1 - y0);
  const Y = (k: number) => mix(y1, y0, k / 60);
  const marks: [number, string, string, number][] = [
    [45, 'where our comets formed', ink, ease(t, 0.5, 1.5)],
    [12, 'where this ice formed: colder still', coral, on(t, 'colder still', 1) || ease(t, 4, 5)],
  ];
  marks.forEach(([k, s, col, a]) => {
    line([[x - 40, Y(k)], [x + 40, Y(k)]], col, 2);
    label(s, x + 60, Y(k) + 8, a, 22, col);
  });
  label('degrees above absolute zero', x - 60, y0 + 10, 1, 18, muted, 'right');
  label('schematic', 1160, 636, 1, 16, muted, 'right', 'italic');
}

// ── 23 A frozen birthplace ────────────────────────────────────────────────
function birthplace(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  // A dense, cold cloud around a dim young star; cosmic rays strike the ice.
  for (let i = 0; i < 40; i++) lensGlow(200 + hash(i) * 880, 160 + hash(i + 1) * 420, 80 + 80 * hash(i + 2), i % 2 ? '#3b3c9a' : '#2e1d2d', 0.5);
  stars(g, 60, 63, 0.2);
  const k = ease(t, 0.5, 4);
  lensGlow(640, 360, 120 * k, '#ffd9c9', 0.6);
  sphere(640, 360, 16 * k, ['#fffbe8', '#ffe1cf', '#f0878f']);
  c.strokeStyle = '#c9b6ff44';
  c.beginPath();
  c.ellipse(640, 360, 260, 60, -0.15, 0, tau);
  c.stroke();
  for (let i = 0; i < 60; i++) {
    const a = hash(i) * tau + t * 0.15 * (1 - 0.5 * hash(i + 1)),
      r = 140 + 220 * hash(i + 2);
    dot(640 + Math.cos(a) * r, 360 + Math.sin(a) * r * 0.24, 2, '#e8e4ff');
  }
  const ray = on(t, 'cosmic rays', 1);
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.6 + hash(i)) % 1;
    const sx = 1300 - u * 900 - i * 40,
      sy = -40 + u * 500 + i * 30;
    c.globalAlpha = ray * (1 - u);
    line([[sx, sy], [sx + 60, sy - 34]], '#f0878f', 1.5);
    c.globalAlpha = 1;
  }
  label('deep cold: a few tens of degrees above absolute zero', 640, 120, on(t, 'deep cold', 1) || ease(t, 1, 2), 22, ink, 'center');
  label('a young star, poorer in heavy elements', 640, 590, on(t, 'fewer heavy elements', 1), 22, ink, 'center');
  label('cosmic rays strike the ice', 1150, 636, ray, 20, coral, 'right');
  label('artist’s impression', 130, 636, 1, 16, muted, 'left', 'italic');
}
function ejected(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 260, 65, 1.2);
  const u = ease(t, 0, 20);
  lensGlow(220, 500, 160 * (1 - u * 0.7), '#ffd9c9', 0.6);
  sphere(220, 500, 20 * (1 - 0.5 * u), ['#fffbe8', '#ffe1cf', '#f0878f']);
  const x = mix(260, 1040, u),
    y = mix(470, 220, u) - 60 * Math.sin(u * Math.PI);
  line(path((q) => [mix(260, x, q), mix(470, y, q) - 60 * Math.sin(q * u * Math.PI) * 0], 60), '#f0878f44', 1.5);
  comet(x, y, 12, x - 40, y + 20, 1, 0.5);
  label('thrown out, drifting between the stars', 640, 636, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('perhaps for billions of years', 640, 590, on(t, 'billions of years', 1), 22, coral, 'center');
}

// ── 24 Past Jupiter, and gone ─────────────────────────────────────────────
function outbound(t: number, g: number) {
  deep(g, 140, 67);
  const s = 36,
    cx = 380,
    cy = 380;
  orbit(9.54, s, cx, cy, '#c9b6ff33');
  const u = 0.8 + 0.17 * clamp(t / 28);
  const nu = nuAt3(u);
  const [hx, hy] = hyp3(nuAt3(0.8));
  const ja = Math.atan2(hy, hx) - 0.18;
  const [px, py] = solar(nu, g, { s, cx, cy, head: 4, planets: [[1, 'earth', 1], [5.2, 'jupiter', ja]] });
  const [sx, sy] = proj(9.54 * Math.cos(-0.4), 9.54 * Math.sin(-0.4), s, cx, cy);
  globe('saturn', sx, sy, 10, { lon: g * 0.3 });
  label('Saturn’s orbit', sx, sy + 30, 1, 16, muted, 'center');
  label('Jupiter, 16 March 2026: ≈ 54 million km', 1080, 150, ease(t, 0.5, 1.5), 22, lime, 'right');
  label('still ≈ 58 km/s, never to return', 1080, 200, on(t, 'speed it arrived', 1) || ease(t, 12, 13), 20, lime, 'center');
  label('fading into the dark', 1080, 600, on(t, 'too faint', 1), 22, ink, 'right');
}

// ── 25 The next one ───────────────────────────────────────────────────────
const rubinPhoto = photoShot(() => P.rubin, 0.5, 0.45, 'Vera C. Rubin Observatory, Cerro Pachón, Chile · NSF–DOE Rubin Observatory', 1.04, 0.02);
function interceptor(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 73, 1);
  lensGlow(150, 380, 220, '#ffe1cf', 0.5);
  globe('sun', 150, 380, 48, { lon: g * 0.05 });
  globe('earth', 500, 380, 30, { lon: g });
  const go = on(t, 'fly out to meet', 8);
  const wait = 1 - clamp(go * 4);
  const L2 = [620, 380];
  const ship = [L2[0] + 420 * go, L2[1] - 180 * go * (2 - go)];
  label('waiting beyond the Moon (Sun–Earth L2)', 620, 450, wait * ease(t, 1, 2), 18, muted, 'center');
  // Parked at L2, the probe loops slowly around the point while it waits.
  ship[0] += 16 * Math.cos(t * 0.9) * wait;
  ship[1] += 7 * Math.sin(t * 0.9) * wait;
  c.strokeStyle = `rgba(201,185,221,${0.35 * wait})`;
  c.beginPath();
  c.ellipse(L2[0], L2[1], 16, 7, 0, 0, tau);
  c.stroke();
  dot(ship[0], ship[1], 4, '#ffffff');
  lensGlow(ship[0], ship[1], 10, '#ffffff', 0.6);
  const tx = 1160 - 2.5 * t - 80 * go,
    ty = 90 + 1.8 * t + 180 * go;
  comet(tx, ty, 11, 160, 380, ease(t, 2, 3), 0.7);
  label('Comet Interceptor (ESA) · launch planned 2029', 640, 120, on(t, 'comet interceptor', 1) || ease(t, 1, 2), 24, ink, 'center', 'title');
  label('a visitor from another star?', 1100, 600, on(t, 'with luck', 1), 22, coral, 'right');
  label('schematic', 130, 636, 1, 16, muted, 'left', 'italic');
}

function earlyWarning(t: number, g: number) {
  dusk(g, 0.3);
  const row = (y: number, name: string, found: number, a: number, note: string) => {
    if (a <= 0.01) return;
    const x0 = 300,
      x1 = 1080,
      X = (u: number) => mix(x0, x1, u);
    line([[x0, y], [x1, y]], '#c9b9dd66', 2);
    dot(X(0.5), y, 8, '#ffe1cf');
    label('closest to the Sun', X(0.5), y - 24, a, 16, muted, 'center');
    c.fillStyle = `rgba(201,182,255,${0.35 * a})`;
    c.fillRect(X(found), y - 14, (X(1) - X(found)) * ease(a, 0, 1), 28);
    label(name, x0 - 20, y + 8, a, 22, ink, 'right');
    label(note, X(found), y + 50, a, 18, muted);
  };
  row(260, '1I ʻOumuamua', 0.62, ease(t, 0.3, 1.3), 'found on the way out: weeks to look');
  row(430, '3I/ATLAS', 0.18, ease(t, 1, 2), 'found on the way in: months to look');
  label('Rubin should find the next ones earlier still', 640, 610, ease(t, 2, 3), 22, ink, 'center');
}

function clues(t: number, g: number) {
  deep(g, 160, 81);
  const items: [string, string, number][] = [
    ['its speed', 'an old star', 0],
    ['its darkness', 'a dark, dusty body', 1],
    ['its heavy hydrogen', 'deep cold', 2],
  ];
  const meet = on(t, 'a cold quiet', 2) || ease(t, 8, 10);
  items.forEach(([a, b, i]) => {
    const k = ease(t, 0.3 + i * 0.8, 1.2 + i * 0.8);
    const x = mix(240 + i * 400, 640, meet * 0.6),
      y = mix(260, 300, meet);
    c.globalAlpha = k * (1 - 0.6 * meet);
    lensGlow(x, y, 90, '#6d5fc4', 0.5);
    c.globalAlpha = 1;
    label(a, 240 + i * 400, 250, k * (1 - meet), 26, ink, 'center', 'title');
    label(b, 240 + i * 400, 296, k * (1 - meet), 20, muted, 'center');
  });
  lensGlow(640, 300, 160 * meet, '#ffd9c9', 0.6 * meet);
  // The nursery keeps turning: cold dust motes spiral in towards the young star.
  for (let i = 0; i < 90; i++) {
    const r = 40 + ((hash(i) * 260 - t * 14 * (0.5 + hash(i + 1))) % 260 + 260) % 260,
      a = hash(i + 2) * tau + t * (0.6 + 30 / r);
    c.globalAlpha = meet * 0.6 * clamp(r / 80);
    dot(640 + Math.cos(a) * r, 300 + Math.sin(a) * r * 0.38, 1.6, '#c9b6ff');
  }
  c.globalAlpha = 1;
  label('a cold, quiet nursery around another star', 640, 470, meet, 30, ink, 'center', 'title');
  label('quite possibly older than our own', 640, 530, on(t, 'older than our own', 1), 22, coral, 'center', 'italic');
}

// ── 26 A message in the ice ───────────────────────────────────────────────
const geminiEnd = photoShot(() => P.gn, 0.53, 0.47, '3I/ATLAS · Gemini North', 1.2, 0.02);
function lostStar(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 300, 77, 0.3);
  const f = ease(t, 1, 14);
  lensGlow(820, 300, 140 * (1 - 0.7 * f), '#ffd9c9', 0.7 * (1 - 0.8 * f));
  sphere(820, 300, 12 * (1 - 0.6 * f), ['#fffbe8', '#ffe1cf', '#f0878f']);
  for (let i = 0; i < 3; i++) {
    const a = t * (0.4 - i * 0.1) + i * 2,
      r = 50 + i * 34;
    c.globalAlpha = 1 - 0.85 * f;
    dot(820 + Math.cos(a) * r, 300 + Math.sin(a) * r * 0.35, 3, '#c9b6ff');
    c.globalAlpha = 1;
  }
  label('does its star still exist?', 640, 600, on(t, 'whether that star', 1) || ease(t, 2, 3), 30, ink, 'center', 'title');
}
function nextStars(t: number, g: number) {
  deep(g, 280, 79);
  const k = ease(t, 0.3, 3);
  lensGlow(640, 340, 200 * k, '#ffe1cf', 0.6);
  sphere(640, 340, 22 * k, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
  c.strokeStyle = `rgba(201,182,255,${0.5 * k})`;
  c.beginPath();
  c.ellipse(640, 340, 120, 40, 0, 0, tau);
  c.stroke();
  const a = t * 0.8;
  dot(640 + Math.cos(a) * 120, 340 + Math.sin(a) * 40, 5 * k, '#c9b6ff');
}

function credits(t: number) {
  cover(P.gn, 1.4 + 0.01 * t, 0.55, 0.47);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Gemini North & South · International Gemini Observatory/NOIRLab/NSF/AURA, CC BY 4.0',
    'Hubble · NASA, ESA, D. Jewitt, M.-T. Hui, J. DePasquale · Webb · NASA, ESA, CSA, STScI, M. Cordiner',
    'SPHEREx, Lucy, MAVEN, MRO HiRISE, Perseverance · NASA/JPL-Caltech and partners · ATLAS discovery · ATLAS/UH/NASA',
    'ExoMars TGO CaSSIS, Rosetta NAVCAM · ESA, CC BY-SA 3.0 IGO · Rubin · NSF–DOE Rubin Observatory',
    'SOHO LASCO · ESA & NASA/SOHO/LASCO/Q. Zhang · Green Bank Telescope · NRAO/AUI/NSF, CC BY 4.0',
    'ʻOumuamua: artist’s impression, ESO/M. Kornmesser · Orbits, bars and diagrams are schematic',
  ];
  text('Not From Here', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 16));
  text('Mysteries of the Sky', 82, 560, 20, lilac, 'left', 'caps');
}


// ── Detail crops: a second, tighter look at a photo already credited on screen,
// so no photograph holds one composition for longer than a few seconds.
const atlasD = photoShot(() => P.ad, 0.42, 0.4, '', 1.8, 0.03);
const lucyD = photoShot(() => P.lu, 0.5, 0.5, '', 2.1, 0.03);
const hubbleJulyD = photoShot(() => P.hj, 0.42, 0.52, '', 2.1, 0.035);
const hiriseD = photoShot(() => P.hi, 0.5, 0.5, '', 1.9, 0.03);
const geminiSouthD = photoShot(() => P.gs, 0.52, 0.47, '', 1.9, 0.035);
function hubbleNovD(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  // Pulled out to the lower left, where the tracked stars left short trails.
  const z = 1.3 + 0.02 * t;
  framed(P.hn, W / 2, H / 2, W + 80, H + 80, z, 0.4, 0.6);
  const [ax, ay] = framedPoint(P.hn, W / 2, H / 2, W + 80, H + 80, z, 0.4, 0.6, 0.235, 0.79);
  const k = on(t, 'stars streaked', 1) || ease(t, 0.4, 1.2);
  c.strokeStyle = `rgba(240,135,143,${0.85 * k})`;
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(ax + 14, ay - 6, 100, 28, -0.4, 0, tau);
  c.stroke();
  label('a star, streaked as Hubble tracked the comet', ax + 10, ay - 56, k, 22, ink, 'left');
  void g;
}
const hubbleNovD2 = photoShot(() => P.hn, 0.55, 0.49, '', 2.2, 0.03);
const rubinD = photoShot(() => P.rubin, 0.33, 0.42, '', 2.2, 0.025);
function webbAugD(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.wa, 640, 340, 1240, 640, 2.3 + 0.03 * t, 0.5, 0.56);
  scrim();
  label('carbon dioxide glow, mapped around the comet', 640, 660, ease(t, 0.6, 1.6), 20, ink, 'center');
}
function tgoD(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.tg, 640, 360, W + 80, H + 80, 3 + 0.04 * t, 0.66, 0.42);
  scrim();
  label('≈ 10,000–100,000 × fainter than usual targets', 640, 660, on(t, 'ten thousand to', 1) || ease(t, 2, 3), 22, lime, 'center');
}
function persevD(t: number, g: number) {
  dusk(g, 0.4);
  const z = 2.6 + 0.03 * t;
  framed(P.pe, 640, 330, 1180, 600, z, 0.632, 0.579);
  const [mx, my] = framedPoint(P.pe, 640, 330, 1180, 600, z, 0.632, 0.579, 0.632, 0.579);
  c.strokeStyle = 'rgba(240,135,143,0.9)';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(mx, my, 70 + 5 * Math.sin(t * 1.5), 0, tau);
  c.stroke();
  label('the first interstellar visitor photographed from another planet', 640, 670, ease(t, 0.5, 1.5), 22, ink, 'center');
}
function marsTrio(t: number, g: number) {
  dusk(g, 0.4);
  const items: [string, string, number, number, number][] = [
    ['hi', 'HiRISE, Mars orbit', 0.5, 0.5, 1.6],
    ['tg', 'CaSSIS, Mars orbit', 0.66, 0.42, 2.6],
    ['pe', 'Perseverance, Jezero Crater', 0.632, 0.579, 2.2],
  ];
  items.forEach(([k, name, fx, fy, z], i) => {
    const a = i === 0 ? 1 : ease(t, 0.1 + i * 0.35, 0.6 + i * 0.35);
    const x = 230 + i * 410;
    c.globalAlpha = a;
    framed(P[k], x, 320, 360, 360, z + 0.02 * t, fx, fy);
    c.globalAlpha = 1;
    label(name, x, 540, a, 22, ink, 'center');
  });
  label('not beautiful, but proof of how far our cameras reach', 640, 620, on(t, 'but they were', 1) || ease(t, 2, 3), 22, muted, 'center');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  atlasD, lucyD, hubbleJulyD, hiriseD, geminiSouthD, hubbleNovD, hubbleNovD2, rubinD, sohoPhoto, gbtPhoto, webbAugD, tgoD, persevD, marsTrio,
  openPlate: (t) => openPlate(t),
  moneyShot: (t) => moneyShot(t),
  nucleusTease,
  dhTease,
  title: (t) => title(t),
  atlasPhoto,
  sagittarius,
  mpcRows,
  precovery,
  orbitSnap,
  conics,
  speedBars,
  periSpeed,
  earthMoon,
  fallRest,
  threeVisitors,
  lucyPhoto,
  hubbleJuly,
  sizeRange,
  discSide,
  ageBar,
  plateSpin,
  birthCert,
  webbAug,
  co2Ratio,
  spherexPhoto,
  niSpectrum,
  geminiTail,
  marsPass,
  hirisePhoto,
  tgoPhoto,
  persevPhoto,
  behindSun,
  coronagraph,
  geminiSouth,
  fleet,
  alienCard,
  evidence,
  mavenPhoto,
  radioQuiet,
  earthPass,
  hubbleNov,
  webbTwoWays,
  webbMaps,
  albedoPair,
  nucleusReveal,
  atoms,
  waterDH,
  carbonAge,
  methaneBars,
  c67pPhoto,
  coldScale,
  birthplace,
  ejected,
  outbound,
  rubinPhoto,
  interceptor,
  geminiEnd,
  earlyWarning,
  clues,
  lostStar,
  nextStars,
  credits: (t) => credits(t),
};
void blush;
arriveByMosaic(['moneyShot', 'title', 'atlasPhoto', 'lucyPhoto', 'hubbleJuly', 'webbAug', 'spherexPhoto', 'geminiTail', 'hirisePhoto', 'tgoPhoto', 'persevPhoto', 'geminiSouth', 'mavenPhoto', 'hubbleNov', 'webbMaps', 'c67pPhoto', 'rubinPhoto', 'geminiEnd']);
cutTo(['nucleusTease']);
const atlas3iFrame = episodeFrame(scenes);
Object.assign(window, { atlas3iFrame });
