// "The Last Photos From the Surface of Venus". A countdown: Venera 13's 127 minutes on
// the surface run as a clock through the film. Surface photographs are the raw Soviet
// frames (USSR Academy of Sciences, via NASA NSSDCA); radar images are NASA/JPL Magellan;
// night-side glow is Parker Solar Probe WISPR (NASA/APL/NRL). Landers, diagrams, the
// vent change, the lava tube and the probe descent are schematic and say so on screen.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo, hud, lockCamera, cue as shotCue } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, globe, sphere, framed, framedPoint, label as kitLabel, stars, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './venus/words.json';
import chapters from './venus/chapters.json';
import cuts from './venus/cuts.json';
import v13colorUrl from './venus/v13color.jpg';
import v13aUrl from './venus/v13a.jpg';
import v13bUrl from './venus/v13b.jpg';
import v14aUrl from './venus/v14a.jpg';
import v14bUrl from './venus/v14b.jpg';
import v9Url from './venus/v9.jpg';
import v10Url from './venus/v10.jpg';
import maatUrl from './venus/maat.jpg';
import maat2Url from './venus/maat2.jpg';
import globeUrl from './venus/globe.jpg';
import globeGreyUrl from './venus/globeGrey.jpg';
import eistlaUrl from './venus/eistla.jpg';
import alphaUrl from './venus/alpha.jpg';
import pancakeUrl from './venus/pancake.jpg';
import craterUrl from './venus/crater.jpg';
import idunnUrl from './venus/idunn.jpg';
import sifflowsUrl from './venus/sifflows.jpg';
import compareUrl from './venus/compare.jpg';
import marinerUrl from './venus/mariner.jpg';
import wispr3Url from './venus/wispr3.jpg';
import wispr4Url from './venus/wispr4.jpg';
import sapasUrl from './venus/sapas.jpg';
import gulaUrl from './venus/gula.jpg';
import sifUrl from './venus/sif.jpg';
import latonaUrl from './venus/latona.jpg';
import landslideUrl from './venus/landslide.jpg';
import globeNUrl from './venus/globeN.jpg';
import huygensUrl from './venus/huygens.jpg';
import nyxUrl from './venus/nyx.jpg';

setTimeline(words as [string, number][]);
const urls: Record<string, string> = {
  v13color: v13colorUrl, v13a: v13aUrl, v13b: v13bUrl, v14a: v14aUrl, v14b: v14bUrl, v9: v9Url, v10: v10Url,
  maat: maatUrl, maat2: maat2Url, globe: globeUrl, globeGrey: globeGreyUrl, eistla: eistlaUrl, alpha: alphaUrl,
  pancake: pancakeUrl, crater: craterUrl, idunn: idunnUrl, sifflows: sifflowsUrl, compare: compareUrl,
  mariner: marinerUrl, wispr3: wispr3Url, wispr4: wispr4Url,
  sapas: sapasUrl, gula: gulaUrl, sif: sifUrl, latona: latonaUrl, landslide: landslideUrl, globeN: globeNUrl, huygens: huygensUrl, nyx: nyxUrl,
};
const raw = Object.fromEntries(Object.entries(urls).map(([k, u]) => [k, load(u)]));
const P: Record<string, HTMLCanvasElement> = {};
/** Ungraded colour, only where colour itself is the explanation. */
const T: Record<string, HTMLCanvasElement> = {};
/** Softly graded payoff frames. */
const S: Record<string, HTMLCanvasElement> = {};
function asCanvas(img: HTMLImageElement) {
  const k = document.createElement('canvas');
  k.width = img.width;
  k.height = img.height;
  k.getContext('2d')!.drawImage(img, 0, 0);
  return k;
}
// Ground-level frames, Magellan's orange perspectives and the WISPR glow take the warm end of
// the dusk palette (plum, wine, brick, coral); grey radar mosaics and the cloud globe keep lilac.
const warmRamp = ['#0d0a1e', '#2e1d2d', '#63374a', '#873f40', '#c46d65', '#f0a58a', '#ffe8d6'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const warmKeys = new Set(['v13color', 'v13a', 'v13b', 'v14a', 'v14b', 'v9', 'v10', 'maat', 'maat2', 'globe', 'eistla', 'alpha', 'idunn', 'wispr3', 'wispr4', 'sapas', 'gula', 'sif', 'latona', 'globeN']);
function warmGrade(img: HTMLImageElement, lift: number, gamma = 0.85) {
  const k = asCanvas(img),
    x = k.getContext('2d')!;
  const d = x.getImageData(0, 0, k.width, k.height),
    p = d.data,
    n = warmRamp.length - 1;
  for (let i = 0; i < p.length; i += 4) {
    const lum = Math.min(1, Math.max(0, ((0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2]) / 255) ** gamma * lift));
    const f = lum * n,
      j = Math.min(n - 1, Math.floor(f)),
      u = f - j;
    for (let q = 0; q < 3; q++) p[i + q] = warmRamp[j][q] + (warmRamp[j + 1][q] - warmRamp[j][q]) * u;
  }
  x.putImageData(d, 0, 0);
  return k;
}
/** Payoff grade: half the dusk ramp, half the original tones with a warm tint, so mid-tones survive. */
function softGrade(img: HTMLImageElement) {
  const k = warmGrade(img, 1.04, 0.95),
    x = k.getContext('2d')!;
  const o = asCanvas(img).getContext('2d')!.getImageData(0, 0, k.width, k.height).data;
  const d = x.getImageData(0, 0, k.width, k.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const l = (0.3 * o[i] + 0.55 * o[i + 1] + 0.15 * o[i + 2]) / 255;
    const tint = [255 * Math.min(1, l * 1.06), 236 * l, 222 * l];
    for (let q = 0; q < 3; q++) p[i + q] = 0.45 * p[i + q] + 0.55 * tint[q];
  }
  x.putImageData(d, 0, 0);
  return k;
}
/** The same frame with its average colour pulled to neutral grey ("grey world"). */
function neutral(img: HTMLImageElement) {
  const k = asCanvas(img),
    x = k.getContext('2d')!;
  const d = x.getImageData(0, 0, k.width, k.height),
    p = d.data;
  const s = [0, 0, 0];
  for (let i = 0; i < p.length; i += 4) for (let q = 0; q < 3; q++) s[q] += p[i + q];
  const m = (s[0] + s[1] + s[2]) / 3,
    gain = s.map((v) => m / v);
  for (let i = 0; i < p.length; i += 4) for (let q = 0; q < 3; q++) p[i + q] = Math.min(255, p[i + q] * gain[q]);
  x.putImageData(d, 0, 0);
  return k;
}
const lifts: Record<string, number> = { nyx: 1.35, v9: 1.05, v10: 1.1, v14a: 1.05, v14b: 1.1, v13a: 1.08, v13b: 1.08, wispr3: 1.15, wispr4: 1.2, mariner: 1.0, crater: 1.15, pancake: 1.1 };
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['venus', 'earth', 'mercury', 'sun'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = warmKeys.has(k) ? warmGrade(img, lifts[k] ?? 1.08) : grade(img, false, lifts[k] ?? 1.05);
    T.v13color = asCanvas(raw.v13color);
    T.v13neutral = neutral(raw.v13color);
    T.huygens = asCanvas(raw.huygens);
    S.v14a = softGrade(raw.v14a);
    S.v14b = softGrade(raw.v14b);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
/** Labels clear in the last ~0.4 s before any change of scene (alternate framings of the same
 *  scene excepted) and never draw on an outgoing frame, so tiles and dissolves slice no words. */
const cutTimes = cuts as [number, string][];
/** Episode time of the last frame in which an outgoing shot was drawn (a mosaic or dissolve). */
let outG = -99;
function clearing() {
  if (shotCue.prev !== undefined && shotCue.key === shotCue.prev) return 0;
  const g = shotCue.g,
    base = shotCue.key.split('~')[0];
  // Incoming text waits until the tiles or the dissolve have finished, then fades in: no half-words.
  const d = g - outG,
    arrive = d === 0 ? 0 : d > 0 && d < 0.35 ? ease(d, 0, 0.35) : 1;
  for (const [at, k] of cutTimes) if (at > g + 1e-3 && k.split('~')[0] !== base) return arrive * (1 - ease(g, at - 0.45, at - 0.12));
  return arrive;
}
/** Big counter text that waits for incoming tiles/dissolves and clears before cuts. */
function ctext(...args: Parameters<typeof text>) {
  const k = clearing();
  if (k <= 0.01) return;
  c.save();
  c.globalAlpha *= k;
  text(...args);
  c.restore();
}
/** Text gets a soft dark halo so it stays legible on bright photographs. */
function halo(fn: () => void) {
  c.save();
  c.shadowColor = 'rgba(13,10,30,0.9)';
  c.shadowBlur = 14;
  fn();
  c.restore();
}
/** Attached label: drawn in the scene (moves with the camera and framings). Never under 18 px. */
const label: typeof kitLabel = (s, x, y, a, size = 22, ...rest) => halo(() => kitLabel(s, x, y, a * clearing(), Math.max(18, size), ...rest));
/** Frame label (titles, notes, credits): drawn in unzoomed screen space, inside the 104 px margin. */
const head: typeof kitLabel = (s, x, y, a, size = 22, ...rest) => {
  const k = a * clearing();
  if (k > 0.01) hud(() => halo(() => kitLabel(s, x, y, k, Math.max(18, size), ...rest)));
};
/** A label on a dark rounded pill (for text over bright photographs). Screen space. */
function pill(s: string, x: number, y: number, a: number, size = 26, color = ink) {
  const k = a * clearing();
  if (k <= 0.01) return;
  hud(() => {
    const w = s.length * size * 0.52 + 36,
      left = lim(x - w / 2, 104, W - 104 - w),
      top = lim(y - size - 10, 84, H - 84 - size - 22);
    c.save();
    c.globalAlpha *= k;
    c.fillStyle = '#0d0a1ed0';
    c.beginPath();
    c.roundRect(left, top, w, size + 22, (size + 22) / 2);
    c.fill();
    c.restore();
    kitLabel(s, left + w / 2, top + size + 6, k, size, color, 'center');
  });
}
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const plateInk = '#2a1d3a';
const coralDeep = '#c46d65',
  brick = '#873f40',
  wine = '#63374a',
  plum = '#2e1d2d';
/** A measured number: chartreuse while it is spoken, then plain ink. */
const measured = (t: number, phrase: string) => (t >= cue(phrase) - 0.2 && t < cue(phrase) + 1.8 ? lime : ink);
/** A frame line where only the spoken number turns lime: [before, number, after]. Screen space. */
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
/** Warm Venus backdrop for diagrams: plum to wine with a brick glow low down. */
function venusBg(g: number, heat = 1) {
  const b = c.createLinearGradient(0, -40, 0, H + 40);
  b.addColorStop(0, '#120a18');
  b.addColorStop(0.55, plum);
  b.addColorStop(1, wine);
  c.fillStyle = b;
  c.fillRect(-40, -40, W + 80, H + 80);
  lensGlow(W * (0.3 + 0.05 * Math.sin(g * 0.03)), H * 1.0, 700, brick, 0.45 * heat);
  lensGlow(W * (0.8 + 0.04 * Math.cos(g * 0.02)), H * 0.15, 520, '#3b3c9a', 0.18);
  for (let i = 0; i < 70; i++) {
    const x = ((hash(i) * (W + 100) + g * (2 + 4 * hash(i + 4))) % (W + 100)) - 50,
      y = hash(i + 9) * H;
    c.globalAlpha = 0.12 + 0.25 * Math.abs(Math.sin(g * 0.5 + i));
    dot(x, y, 1 + 1.4 * hash(i + 2), '#f0a58a');
  }
  c.globalAlpha = 1;
}
function black() {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
}
function topScrim(h = 200) {
  const g = c.createLinearGradient(0, -40, 0, h);
  g.addColorStop(0, '#0d0a1ed8');
  g.addColorStop(1, '#0d0a1e00');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, h + 40);
}
/** Extra dark band behind bottom credits on bright surface photos. */
function bottomScrim(h = 170) {
  const g = c.createLinearGradient(0, H - h, 0, H + 40);
  g.addColorStop(0, '#0d0a1e00');
  g.addColorStop(0.55, '#0d0a1ec8');
  g.addColorStop(1, '#0d0a1ee8');
  c.fillStyle = g;
  c.fillRect(-40, H - h, W + 80, h + 40);
}
function caption(s: string, t: number, a = 1) {
  scrim();
  // Long credits wrap at a ' · ' onto two lines so nothing runs past the 104 px margin.
  const max = (W - 208) / (18 * 1.15 * 0.52);
  if (s.length <= max) return head(s, 104, 636, ease(t, 0.8, 1.6) * a, 18, muted);
  const parts = s.split(' · ');
  let first = parts[0],
    i = 1;
  while (i < parts.length - 1 && (first + ' · ' + parts[i]).length <= max) first += ' · ' + parts[i++];
  head(first, 104, 608, ease(t, 0.8, 1.6) * a, 18, muted);
  head(parts.slice(i).join(' · '), 104, 636, ease(t, 0.8, 1.6) * a, 18, muted);
}
/** Big dial: fills the frame, sweeps from one minute to another. */
function ring(x: number, y: number, r: number, a: number, col = coral, w = 2.5) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.arc(x, y, r * (0.85 + 0.15 * a), 0, tau);
  c.stroke();
  c.restore();
}
function tag(s: string, a = 1) {
  const max = (W - 208) / (18 * 1.15 * 0.52);
  if (s.length <= max) return head(s, 1176, 636, a, 18, muted, 'right');
  const parts = s.split(' · ');
  let first = parts[0],
    i = 1;
  while (i < parts.length - 1 && (first + ' · ' + parts[i]).length <= max) first += ' · ' + parts[i++];
  head(first, 1176, 608, a, 18, muted, 'right');
  head(parts.slice(i).join(' · '), 1176, 636, a, 18, muted, 'right');
}
/** A panorama strip at height h, fraction u of its width at screen x = cx, edges feathered. */
function strip(img: HTMLCanvasElement, cy: number, h: number, u: number, cx = W / 2) {
  const s = h / img.height,
    iw = img.width * s;
  let x = cx - u * iw;
  if (iw > W + 80) x = lim(x, W + 40 - iw, -40);
  else x = W / 2 - iw / 2;
  c.drawImage(img, x, cy - h / 2, iw, h);
  for (const [y0, y1] of [
    [cy - h / 2, cy - h / 2 + 34],
    [cy + h / 2, cy + h / 2 - 34],
  ]) {
    const e = c.createLinearGradient(0, y0, 0, y1);
    e.addColorStop(0, '#0d0a1e');
    e.addColorStop(1, '#0d0a1e00');
    c.fillStyle = e;
    c.fillRect(-40, Math.min(y0, y1), W + 80, 34);
  }
  return { at: (px: number, py: number) => [x + px * iw, cy - h / 2 + py * h] as [number, number] };
}
/** Full-bleed panorama, pushing slowly toward a point (fx, fy fractions of the image). */
function bleed(img: HTMLCanvasElement, zoom: number, fx: number, fy: number) {
  framed(img, W / 2, H / 2, W + 80, H + 80, zoom, fx, fy);
  return (px: number, py: number) => framedPoint(img, W / 2, H / 2, W + 80, H + 80, zoom, fx, fy, px, py);
}

// ── The lander (schematic, side view) ─────────────────────────────────────
function lander(x: number, y: number, s = 1, o: { heat?: number; cut?: number; covers?: number; glow?: number } = {}) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const metal = (x0: number, x1: number) => {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, '#5d4a6a');
    g.addColorStop(0.35, '#e9e2d6');
    g.addColorStop(0.6, '#c9b6d8');
    g.addColorStop(1, '#3a2c47');
    return g;
  };
  // landing ring with its aerodynamic teeth
  c.fillStyle = metal(-110, 110);
  c.beginPath();
  c.moveTo(-110, 0);
  c.lineTo(110, 0);
  c.lineTo(80, -34);
  c.lineTo(-80, -34);
  c.closePath();
  c.fill();
  c.fillStyle = '#efe7da';
  for (let i = 0; i < 15; i++) {
    const tx = -100 + i * (200 / 14);
    c.beginPath();
    c.moveTo(tx - 6, -2);
    c.lineTo(tx + 6, -2);
    c.lineTo(tx, -22);
    c.closePath();
    c.fill();
  }
  // struts
  line([[-60, -34], [-34, -90]], '#c9b6d8', 5);
  line([[60, -34], [34, -90]], '#c9b6d8', 5);
  // pressure sphere with insulation shell
  const hull = c.createRadialGradient(-22, -150, 8, 0, -125, 74);
  hull.addColorStop(0, '#fff4ea');
  hull.addColorStop(0.45, '#c9b6d8');
  hull.addColorStop(1, '#2e1d2d');
  c.fillStyle = hull;
  c.beginPath();
  c.arc(0, -125, 70, 0, tau);
  c.fill();
  // camera windows
  for (const side of [-1, 1]) {
    c.fillStyle = '#1e1430';
    c.beginPath();
    c.ellipse(side * 50, -112, 10, 13, 0, 0, tau);
    c.fill();
    lensGlow(side * 50, -112, 12, '#ffe1cf', 0.5);
    const cov = o.covers ?? 1;
    if (cov > 0) {
      c.fillStyle = '#efe7da';
      c.beginPath();
      c.ellipse(side * (52 + 40 * (1 - cov)), -112 - 60 * (1 - cov), 12, 15, side * (1 - cov) * 2, 0, tau);
      c.fill();
    }
  }
  // aerobrake disc
  c.fillStyle = metal(-130, 130);
  c.beginPath();
  c.ellipse(0, -186, 130, 16, 0, 0, tau);
  c.fill();
  c.fillStyle = '#2e1d2d88';
  c.beginPath();
  c.ellipse(0, -180, 120, 9, 0, 0, Math.PI);
  c.fill();
  // antenna
  c.fillStyle = metal(-18, 18);
  c.fillRect(-16, -262, 32, 76);
  for (let k = 0; k < 6; k++) line([[-16, -252 + k * 12], [16, -246 + k * 12]], '#5d4a6a', 2);
  if (o.heat) lensGlow(0, -125, 140, '#ff7a4d', 0.4 * o.heat);
  c.restore();
}

// ── Countdown clock (the film's spine) ─────────────────────────────────────
const tl = words as [string, number][];
function findAt(terms: string[], after = 0) {
  for (let i = 0; i < tl.length; i++) {
    if (tl[i][1] < after) continue;
    if (terms.every((w, j) => tl[i + j]?.[0] === w)) return tl[i][1];
  }
  return NaN;
}
const touchdown = findAt(['touched', 'down']);
const anchors: [number, number][] = [
  [touchdown, 0],
  [findAt(['passed', '32']), 32],
  [findAt(['more', 'than', 'an', 'hour']), 66],
  [findAt(['reached', 'a', 'hundred', 'and', 'twentyseven']), 127],
];
/** Minutes Venera 13 has been on the surface at episode time g. */
function minuteAt(g: number) {
  if (!(g > anchors[0][0])) return 0;
  for (let i = 1; i < anchors.length; i++) {
    const [g0, m0] = anchors[i - 1],
      [g1, m1] = anchors[i];
    if (g <= g1) return m0 + ((g - g0) / (g1 - g0)) * (m1 - m0);
  }
  return 127;
}
const chapterStarts = (chapters as [number, number][]).map(([n, at]) => ({ n, at }));
// Venera 14's chapters (09, 15, 17) never show Venera 13's clock: they happen four days later.
const hudChapters = new Set([2, 10, 11, 12, 13, 14, 3, 4, 5, 6, 7, 8, 18, 19, 20, 21, 22, 23, 24, 25]);
const hudAlways = new Set([2, 10, 11, 12, 13]);
function clockWidget(g: number, a: number) {
  if (a <= 0.01) return;
  const m = minuteAt(g),
    x = 1132,
    y = 112,
    r = 40;
  c.save();
  c.globalAlpha = a;
  c.fillStyle = '#0d0a1eb0';
  c.beginPath();
  c.arc(x, y, r + 14, 0, tau);
  c.fill();
  c.strokeStyle = '#c9b9dd40';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.stroke();
  c.strokeStyle = '#f0878f';
  c.beginPath();
  c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + tau * (m / 127));
  c.stroke();
  const d = -Math.PI / 2 + tau * (32 / 127);
  line([[x + Math.cos(d) * (r - 9), y + Math.sin(d) * (r - 9)], [x + Math.cos(d) * (r + 9), y + Math.sin(d) * (r + 9)]], '#ffe1cf', 2);
  text(String(Math.floor(m)), x, y + 10, 30, ink, 'center', 'title');
  c.restore();
}
/** Big dial: fills the frame, sweeps from one minute to another. */
function bigDial(t: number, g: number, from: number, to: number, o: { spoken?: string; note?: string; sweep?: [number, number]; target?: number } = {}) {
  venusBg(g, 1);
  const [s0, s1] = o.sweep ?? [0.3, 3.5];
  const m = mix(from, to, ease(t, s0, s1)),
    x = 640,
    y = 350,
    r = 205;
  lensGlow(x, y, r * 1.6, coralDeep, 0.25);
  const face = c.createRadialGradient(x - 60, y - 80, 20, x, y, r + 30);
  face.addColorStop(0, '#3b2440');
  face.addColorStop(1, '#140c1c');
  c.fillStyle = face;
  c.beginPath();
  c.arc(x, y, r + 26, 0, tau);
  c.fill();
  c.fillStyle = '#f0878f30';
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + tau * (32 / 127));
  c.closePath();
  c.fill();
  for (let k = 0; k <= 127; k++) {
    const a = -Math.PI / 2 + tau * (k / 127),
      major = k % 10 === 0 || k === 32 || k === 127,
      r0 = r - (major ? 24 : 11);
    line([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r, y + Math.sin(a) * r]], k <= m ? '#ffd9c9' : '#c9b9dd55', major ? 3 : 1.4);
  }
  c.strokeStyle = coral;
  c.lineWidth = 10;
  c.beginPath();
  c.arc(x, y, r + 14, -Math.PI / 2, -Math.PI / 2 + tau * (m / 127));
  c.stroke();
  const hand = -Math.PI / 2 + tau * (m / 127);
  line([[x, y], [x + Math.cos(hand) * (r - 34), y + Math.sin(hand) * (r - 34)]], '#ffe1cf', 4);
  lensGlow(x + Math.cos(hand) * (r + 14), y + Math.sin(hand) * (r + 14), 40, '#ffe1cf', 0.8);
  // 32 sits on the right of the rim; 127 (the top) is labelled clear of the rim, to its left.
  const a32 = -Math.PI / 2 + tau * (32 / 127);
  label('32 · design life', x + Math.cos(a32) * (r + 52), y + Math.sin(a32) * (r + 52) + 8, 1, 20, blush, 'left');
  label('127 ▸', x - 40, y - r - 40, 1, 20, muted, 'right');
  const lit = !!o.spoken && spoken(t, o.spoken) && (o.target === undefined || Math.floor(m) === o.target);
  text(String(Math.floor(m)), x, y + 34, 96, lit ? lime : ink, 'center', 'title');
  label('minutes on the surface', x, y + 80, 1, 20, muted, 'center');
  label('Venera 13 · 1 March 1982', x, y - 72, 1, 20, muted, 'center');
  if (o.note) head(o.note, 640, 636, ease(t, 1, 2), 20, blush, 'center');
  tag('schematic clock');
}
// ── 01 A hundred and twenty-seven minutes ─────────────────────────────────
const clockScene = (from: number, to: number, spoken: string, note = '', sweep: [number, number] = [0.3, 3.5]) => (t: number, g: number) => bigDial(t, g, from, to, { spoken, note, sweep });
function panoColor(t: number, g: number) {
  // The whole colour panorama as a full-height panning strip; Venera 13's clock joins in the corner.
  black();
  strip(T.v13color, 360, H + 80, 0.22 + 0.03 * t);
  topScrim(220);
  head('the first colour photographs from the surface of Venus', 104, 112, ease(t, 0.3, 1.1), 24, ink);
  caption('Venera 13, archive colour composite · USSR Academy of Sciences / NSSDCA', t);
  const a = on(t, 'its clock runs', 0.8) * (1 - on(t, 'what the last photos', 0.6));
  if (a > 0) {
    hud(() => clockWidget(g, a));
    hud(() => ring(1132, 112, 66 + 10 * Math.sin(t * 4), a * (1 - ease(t, cue('its clock runs') + 2, cue('its clock runs') + 3)), coral, 3));
    head('Venera 13’s clock · it runs through this film', 1040, 196, a, 20, ink, 'right');
  }
}
function v14First(t: number) {
  // Within the first five seconds: a real surface panorama, full height, already panning.
  black();
  strip(P.v14a, 360, H + 80, 0.12 + 0.11 * t);
  topScrim(300);
  topScrim(220);
  head('5 March 1982', 104, 112, ease(t, 0.1, 0.6), 36, ink, 'left', 'title');
  pill('Venera 14, its twin, lands', 104 + (26 * 22 * 0.52 + 36) / 2, 174, ease(t, 0.3, 0.9), 22, ink);
  bottomScrim();
  caption('Venera 14, camera A · USSR Academy of Sciences / NSSDCA', t);
}
/** Picture-in-picture inset over the moving WISPR footage: Venera 13's clock from 0 to 127. */
function title(t: number) {
  black();
  framed(P.gula, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.02 * t, 0.5, 0.55);
  c.fillStyle = '#0d0a1eb8';
  c.fillRect(-40, -40, W + 80, H + 80);
  head('This is', 640, 260, ease(t, 0.05, 0.3), 24, muted, 'center', 'caps');
  head('Mysteries of the Sky', 640, 340, ease(t, 0.1, 0.45), 64, ink, 'center', 'title');
  head('The Last Photos From the Surface of Venus', 640, 420, ease(t, 0.35, 0.8), 28, blush, 'center', 'italic');
  tag('Gula Mons, Magellan radar 3-D view · NASA/JPL (PIA00234)');
}
// ── 02 What is that lying in the dirt? ─────────────────────────────────────
function lookHere(t: number) {
  // Camera A panorama: lens cover, landing-ring teeth, colour chart, bent horizon.
  black();
  const stops: [string, number, number][] = [
    ['look at the middle', 0.45, 1.25],
    ['lens cover', 0.43, 1.7],
    ['jagged teeth', 0.57, 1.45],
    ['striped bar', 0.83, 1.7],
  ];
  let u = 0.5;
  for (const [ph, uu] of stops) {
    const k = ph === 'look at the middle' ? 1 : on(t, ph, 1.6);
    u = mix(u, uu, k);
  }
  const s = strip(P.v13a, 380, 306 * 1.5, u + 0.004 * Math.sin(t * 0.3));
  const [lx, ly] = s.at(0.43, 0.58);
  ring(lx, ly, 70, on(t, 'lens cover', 0.8) * (1 - on(t, 'jagged teeth', 0.6)));
  label('lens cover', lx, ly - 90, on(t, 'lens cover', 0.8) * (1 - on(t, 'jagged teeth', 0.6)), 22, ink, 'center');
  const [tx, ty] = s.at(0.57, 0.76);
  ring(tx, ty, 80, on(t, 'jagged teeth', 0.8) * (1 - on(t, 'striped bar', 0.6)));
  label('the lander’s toothed landing ring', tx, ty - 104, on(t, 'jagged teeth', 0.8) * (1 - on(t, 'striped bar', 0.6)), 22, ink, 'center');
  const [cx2, cy2] = s.at(0.83, 0.76);
  ring(cx2, cy2, 80, on(t, 'striped bar', 0.8));
  label('colour chart', cx2, cy2 - 100, on(t, 'striped bar', 0.8), 22, ink, 'center');
  tag('Venera 13, camera A · USSR Academy of Sciences / NSSDCA');
}
function scanGeom(t: number, g: number) {
  // Schematic: the camera nods a narrow beam from one horizon, past its feet, to the other,
  // and the strip on the right builds column by column.
  venusBg(g, 0.8);
  const gx = 330,
    gy = 520;
  const gr = c.createLinearGradient(0, gy, 0, H + 40);
  gr.addColorStop(0, '#873f40');
  gr.addColorStop(1, '#2e1d2d');
  c.fillStyle = gr;
  c.fillRect(-40, gy, 760, H - gy + 40);
  lander(gx, gy + 6, 0.9);
  const sweep = ((t * 0.22) % 1) * 2 - 1;
  const ang = (sweep * Math.PI) / 2;
  const camX = gx + 45,
    camY = gy - 101;
  const ex = camX + Math.sin(ang) * 380,
    ey = gy + 40 - Math.cos(ang) * 10 - (1 - Math.abs(sweep)) * -20;
  c.save();
  c.globalAlpha = 0.6;
  const beam = c.createLinearGradient(camX, camY, ex, ey);
  beam.addColorStop(0, '#ffe1cf');
  beam.addColorStop(1, '#ffe1cf00');
  c.strokeStyle = beam;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(camX, camY);
  c.lineTo(Math.abs(sweep) > 0.85 ? camX + Math.sign(sweep) * 400 : ex, Math.abs(sweep) > 0.85 ? camY + 40 : ey);
  c.stroke();
  c.restore();
  label('horizon', 60, gy - 14, 1, 18, muted);
  label('horizon', 650, gy - 14, 1, 18, muted, 'right');
  label('its own feet', gx, gy + 80, 1, 18, muted, 'center');
  // panorama strip building column by column
  const k = ease(t, 0.5, 9),
    sx = 760,
    sw = 440,
    sh = 200,
    sy = 260;
  c.save();
  c.beginPath();
  c.rect(sx, sy, sw * k, sh);
  c.clip();
  framed(P.v13a, sx + sw / 2, sy + sh / 2, sw, sh, 1.0, 0.5, 0.5);
  c.restore();
  line([[sx + sw * k, sy - 10], [sx + sw * k, sy + sh + 10]], '#ffe1cf', 2);
  // bent-horizon curve explained
  c.setLineDash([6, 6]);
  line(path((u) => [sx + u * sw, sy + 30 + 120 * Math.sin(u * Math.PI)], 40), '#ffd9c9aa', 2);
  c.setLineDash([]);
  label('one narrow line at a time', sx, sy - 24, ease(t, 0.5, 1.5), 22, ink);
  label('horizon → feet → horizon', sx, sy + sh + 44, on(t, 'down past its own feet', 1), 22, blush);
  // continuity: the panorama from the shot before shrinks away as the diagram draws in
  const m = ease(t, 0.15, 1.3);
  if (m < 1) {
    c.save();
    c.globalAlpha = 1 - m;
    black();
    strip(P.v13a, 380 - 120 * m, 306 * 1.5 * (1 - 0.55 * m), 0.83);
    c.restore();
  }
  tag('schematic · panorama: Venera 13, camera A · USSR Academy of Sciences / NSSDCA');
}

// ── 10 One stripe at a time ────────────────────────────────────────────────
function coverPop(t: number, g: number) {
  venusBg(g, 1);
  const gy = 560;
  c.fillStyle = grad(0, gy, 0, H - gy + 40, ['#873f40', '#2e1d2d']);
  c.fillRect(-40, gy, W + 80, H);
  const pop = ease(t, 0.6, 1.6);
  lander(640, gy + 4, 1.5, { covers: 1 - pop });
  // sound rings from the pops, heard by the microphone
  for (let k = 0; k < 3; k++) {
    const p = (t - 0.8 - k * 0.35) / 2.2;
    if (p < 0 || p > 1) continue;
    for (const side of [-1, 1]) {
      c.strokeStyle = `rgba(255,217,201,${0.6 * (1 - p)})`;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(640 + side * 75, gy - 168, 30 + 220 * p, 0, tau);
      c.stroke();
    }
  }
  head('pyrotechnic charges pop the camera covers', 640, 110, ease(t, 0.3, 1.2), 24, ink, 'center');
  head('the microphone records the bangs', 640, 150, on(t, 'microphone', 0.8), 22, blush, 'center');
  tag('schematic');
}
function scanBuild(t: number) {
  // The real camera B panorama assembling stripe by stripe.
  black();
  const h = 304 * 1.5;
  const k = 0.3 + 0.7 * ease(t, 0.2, 7);
  const sx = -40,
    sw = W + 80;
  c.save();
  c.beginPath();
  c.rect(sx, 0, sw * k, H);
  c.clip();
  strip(P.v13b, 360, h, 0.55);
  c.restore();
  // the scan head
  line([[sx + sw * k, 40], [sx + sw * k, H - 40]], '#ffe1cf', 3);
  lensGlow(sx + sw * k, 360, 120, '#ffe1cf', 0.4);
  topScrim(220);
  head('each scan line: 252 pixels tall', 110, 130, on(t, 'each scan line', 1), 26, ink, 'left', 'title');
  head('one line about every 0.8 seconds', 112, 168, on(t, 'each scan line', 1), 20, muted);
  caption('Venera 13, camera B · USSR Academy of Sciences / NSSDCA', t);
}
function scanBuild9(t: number) {
  // Every picture was built this way: Venera 9's 1975 panorama assembling stripe by stripe.
  black();
  const k = 0.25 + 0.75 * ease(t, 0.2, 6);
  const sx = -40,
    sw = W + 80;
  c.save();
  c.beginPath();
  c.rect(sx, 0, sw * k, H);
  c.clip();
  strip(P.v9, 360, H + 80, 0.6 - 0.01 * t);
  c.restore();
  line([[sx + sw * k, 40], [sx + sw * k, H - 40]], '#ffe1cf', 3);
  lensGlow(sx + sw * k, 360, 120, '#ffe1cf', 0.4);
  topScrim(300);
  topScrim(220);
  head('every picture: one narrow stripe at a time', 104, 112, ease(t, 0.3, 1.2), 26, ink, 'left', 'title');
  head('Venera 9, 1975: built the same way', 106, 152, ease(t, 0.8, 1.6), 20, blush);
  bottomScrim();
  caption('Venera 9 · IPPI, USSR Academy of Sciences / NSSDCA', t);
}
function programs(t: number, g: number) {
  // Schematic of the two scan programs (after D. P. Mitchell's description).
  venusBg(g, 0.6);
  const x0 = 160,
    x1 = 1120,
    w = x1 - x0;
  const rows: [string, [number, number, string][]][] = [
    ['camera I · short program', [[0, 180, '#c9b9dd'], [180, 240, '#f0878f'], [240, 300, '#8fd18f'], [300, 360, '#7d8cf0'], [360, 480, '#c9b9dd']]],
    ['camera II · long program', [[0, 180, '#c9b9dd'], [180, 360, '#f0878f'], [360, 540, '#8fd18f'], [540, 720, '#7d8cf0']]],
  ];
  const k = ease(t, 0.3, 9);
  rows.forEach(([name, segs], r) => {
    const y = 260 + r * 190,
      a = r === 0 ? ease(t, 0.2, 1) : on(t, 'the other worked', 0.8);
    if (a <= 0) return;
    c.globalAlpha = a;
    label(name, x0, y - 26, 1, 22, ink);
    for (const [s0, s1, col] of segs) {
      const u0 = s0 / 720,
        u1 = Math.min(s1 / 720, r === 0 ? k * 1.5 : ease(t, cue('the other worked'), cue('the other worked') + 9) * 1.0);
      if (u1 <= u0) continue;
      const gg = c.createLinearGradient(0, y, 0, y + 70);
      gg.addColorStop(0, col);
      gg.addColorStop(1, col + '66');
      c.fillStyle = gg;
      c.fillRect(x0 + u0 * w, y, (u1 - u0) * w - 3, 70);
    }
    c.globalAlpha = 1;
  });
  label('clear', x0 + 40, 360 + 0, ease(t, 1, 2), 18, muted);
  head('red · green · blue → colour', 640, 590, on(t, 'combined into color', 1), 24, blush, 'center');
  label('one complete view first, just in case', x0, 220 - 60, on(t, 'to be sure', 1), 20, blush);
  tag('schematic');
}

// ── 11 Orange light ────────────────────────────────────────────────────────
function colorTrue(t: number) {
  black();
  const u = 0.28 + 0.012 * t;
  strip(P.v13color, 380, 700, u);
  c.globalAlpha = ease(t, 0.4, 2.2);
  strip(T.v13color, 380, 700, u);
  c.globalAlpha = 1;
  topScrim();
  head('archive colour composite, not regraded', 104, 112, ease(t, 1, 2), 20, ink);
  caption('Venera 13 archive colour composite (red, green and blue scans) · USSR Academy of Sciences / NSSDCA', t);
}
function skyFilter(t: number, g: number) {
  // Schematic over the same Venera 13 colour frame (still panning, dimmed): white sunlight loses
  // its blue on the long path down; orange reaches the ground.
  black();
  strip(T.v13color, 380, 700, 0.361 + 0.004 * t);
  c.fillStyle = `rgba(13,10,30,${0.72 * ease(t, 0, 0.8)})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  void g;
  const top = 120,
    ground = 600;
  for (let i = 0; i < 6; i++) {
    const y = mix(top, ground, i / 6);
    c.fillStyle = `rgba(240,165,138,${0.05 + i * 0.03})`;
    c.fillRect(-40, y, W + 80, (ground - top) / 6 + 1);
  }
  c.globalAlpha = 0.55;
  c.fillStyle = grad(0, ground, 0, 140, ['#873f40', '#2e1d2d']);
  c.fillRect(-40, ground, W + 80, 200);
  c.globalAlpha = 1;
  const k = ease(t, 0.3, 5);
  const bands = ['#7d8cf0', '#8fd18f', '#ffe08a', '#f0a58a', '#f0878f'];
  bands.forEach((col, i) => {
    const x = 380 + i * 34;
    const stop = mix(top + 40, ground, i < 2 ? 0.35 + 0.15 * i : 1);
    const y1 = mix(top, stop, k);
    line([[x, top - 40], [x + 120, y1]], col, 6);
    if (i < 2 && k > 0.6) {
      for (let s = 0; s < 6; s++) {
        const a = hash(s + i * 7) * tau;
        line([[x + 120 * ((stop - top) / (ground - top)), stop], [x + 120 * ((stop - top) / (ground - top)) + Math.cos(a) * 50, stop + Math.sin(a) * 50]], col + '88', 2);
      }
    }
  });
  label('sunlight', 350, top - 20, 1, 22, ink, 'right');
  head('blue is scattered away on the long path down', 760, 300, on(t, 'loses its blue', 1), 22, ink);
  head('a yellowish-orange sky', 760, 560, on(t, 'yellowish', 1), 24, blush);
  tag('schematic');
}
function chartCrop(t: number) {
  black();
  const st = strip(T.v13color, 380, 700, mix(0.389, 0.74, ease(t, 0, 1.2)) + 0.014 * t);
  const [cx, cy] = st.at(0.81, 0.72);
  ring(cx, cy, 120, ease(t, 0.6, 1.4));
  const sw = ['#8c8c8c', '#c0392b', '#3c8c3c', '#3050b0'];
  const names = ['grey', 'red', 'green', 'blue'];
  const a = Math.max(on(t, 'heatproof', 0.6), on(t, 'enamel', 0.6), ease(t, 1.2, 2));
  hud(() => {
    c.fillStyle = `rgba(13,10,30,${0.75 * a * clearing()})`;
    c.fillRect(104, 150, 400, 340);
    sw.forEach((col, i) => {
      c.globalAlpha = a * clearing();
      c.fillStyle = col;
      c.fillRect(128, 214 + i * 66, 56, 46);
      c.globalAlpha = 1;
    });
  });
  sw.forEach((_, i) => head(names[i], 200, 246 + i * 66, a, 20, ink));
  head('the chart’s real colours', 128, 192, a, 18, muted);
  head('heat-proof enamel colour chart, in the archive composite', 640, 590, ease(t, 0.6, 1.4), 22, ink, 'center');
  tag('Venera 13 · USSR Academy of Sciences / NSSDCA · chart swatches schematic');
}
function balance(t: number) {
  // The same frame, two colour balances, wiping between them.
  black();
  const u = mix(0.829, 0.45, ease(t, 0, 1.4)) + 0.006 * t;
  strip(T.v13color, 380, 700, u);
  const k = (0.5 + 0.35 * Math.sin(t * 0.5)) * ease(t, 1.2, 2.2);
  c.save();
  c.beginPath();
  c.rect(-40, -40, (W + 80) * k, H + 80);
  c.clip();
  strip(T.v13neutral, 380, 700, u);
  c.restore();
  const xk = -40 + (W + 80) * k;
  line([[xk, -40], [xk, H + 40]], '#ffe1cf', 3);
  topScrim();
  head('orange removed (grey-world balance)', 110, 110, ease(t, 0.5, 1.3), 20, ink);
  head('archive composite', 1040, 110, ease(t, 0.5, 1.3), 20, ink, 'right');
  head('mostly the light, not the rock', 640, 590, on(t, 'mostly seeing the light', 1), 26, blush, 'center');
  caption('same frame, two colour balances · the true balance is still debated', t);
}

// ── 12 Two minutes of drilling ─────────────────────────────────────────────
function drill(t: number, g: number) {
  venusBg(g, 1);
  const gy = 520;
  c.fillStyle = grad(0, gy, 0, H - gy + 40, ['#873f40', '#2e1d2d']);
  c.fillRect(-40, gy, W + 80, H);
  for (let i = 0; i < 9; i++) line([[-40, gy + 20 + i * 22], [W + 40, gy + 26 + i * 22 + 6 * Math.sin(i)]], '#63374a', 2);
  lander(420, gy + 4, 1.25);
  // telescoping drill head
  const down = ease(t, 0.5, 2.2);
  const dx = 660;
  line([[540, gy - 40], [dx, gy - 40]], '#c9b6d8', 6);
  c.fillStyle = grad(dx - 14, 0, 28, 0, ['#5d4a6a', '#e9e2d6', '#5d4a6a']);
  c.fillRect(dx - 14, gy - 40, 28, mix(20, 60, down) + 40 * ease(t, 2.5, 6));
  const bit = gy - 20 + mix(20, 60, down) + 40 * ease(t, 2.5, 6);
  for (let k = 0; k < 10; k++) {
    const a = t * 20 + k;
    dot(dx + Math.cos(a) * 30 * hash(k), bit + Math.sin(a) * 12, 2 + 2 * hash(k + 3), '#f0a58a');
  }
  const secs = Math.round(120 * ease(t, 2.4, 5.4));
  text(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 900, 260, 72, secs >= 120 && spoken(t, 'two minutes') ? lime : ink, 'left', 'title');
  head('drilling, at 460 °C', 904, 300, ease(t, 1, 2), 22, muted);
  tag('schematic');
}
function samplePath(t: number, g: number) {
  // Schematic: the crushing outside air pushes the sample up the tubes, through airlocks,
  // into a chamber pumped down to a few hundredths of an atmosphere. Bold, frame-filling.
  venusBg(g, 0.7);
  const gy = 640;
  c.fillStyle = grad(0, gy, 0, 120, ['#873f40', '#2e1d2d']);
  c.fillRect(-40, gy, W + 80, 200);
  lander(170, gy + 4, 0.9);
  const pts: [number, number][] = [[300, 610], [300, 440], [520, 440], [520, 300], [700, 300]];
  line(pts, '#c9b6d877', 44);
  line(pts, '#2e1d2d', 32);
  // air pressure arrows pushing along the tube
  for (let i = 0; i < 6; i++) {
    const p = (t * 0.5 + i / 6) % 1;
    c.globalAlpha = 0.6 * Math.sin(p * Math.PI);
    arrow(260 - 40 * p, 640 - 30 * i, 290, 640 - 30 * i - 4, '#f0a58a', 3);
  }
  c.globalAlpha = 1;
  const k = ease(t, 0.5, 6);
  const total = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  let d = k * total,
    pos = pts[0];
  for (let i = 1; i < pts.length && d > 0; i++) {
    const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
      u = Math.min(1, d / L);
    pos = [mix(pts[i - 1][0], pts[i][0], u), mix(pts[i - 1][1], pts[i][1], u)];
    d -= L;
  }
  if (k >= 1) pos = [860, 340];
  for (const [x, y, horiz] of [[300, 520, 1], [520, 370, 1]] as [number, number, number][]) {
    c.fillStyle = '#e9e2d6';
    if (horiz) c.fillRect(x - 32, y - 8, 64, 16);
  }
  label('airlock', 344, 526, ease(t, 1, 2), 20, muted);
  label('airlock', 564, 376, ease(t, 2, 3), 20, muted);
  const cx = 700,
    cy = 200,
    cw = 400,
    ch = 260;
  c.fillStyle = grad(cx, cy, cw, ch, ['#3b2440', '#140c1c']);
  c.fillRect(cx, cy, cw, ch);
  c.strokeStyle = '#c9b6d8';
  c.lineWidth = 5;
  c.strokeRect(cx, cy, cw, ch);
  sphere(pos[0], pos[1], 16, ['#ffe8d6', '#f0a58a', '#873f40', '#2e1d2d']);
  // X-rays fluorescing off the sample once it is inside
  const xr = ease(t, 6.2, 7);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * tau + t * 0.6,
      p = (t * 0.9 + i / 9) % 1;
    c.globalAlpha = xr * (1 - p);
    line([[860 + Math.cos(a) * 24, 340 + Math.sin(a) * 24], [860 + Math.cos(a) * (24 + 110 * p), 340 + Math.sin(a) * (24 + 80 * p)]], '#ffe1cf', 2.5);
  }
  c.globalAlpha = 1;
  lensGlow(900, 330, 160, '#ffe1cf', 0.25 * on(t, 'pumped down', 1));
  label('X-ray chamber', cx + cw / 2, cy - 18, 1, 24, ink, 'center');
  const pd = ease(t, cue('pumped down') - 0.2, cue('hundredths') + 0.1);
  const atm = 89 * Math.pow(0.06 / 89, pd);
  // grains settling on the chamber floor once the sample is in, and a spectrum growing
  const settle = ease(t, 6, 8);
  for (let i = 0; i < 70; i++) {
    const gx2 = cx + 30 + hash(i + 11) * (cw - 60),
      fall = Math.min(1, settle * (1 + hash(i)) );
    dot(mix(860, gx2, fall), mix(340, cy + ch - 14 - 10 * hash(i + 2), fall), 2 + 2.5 * hash(i + 4), i % 3 ? '#c46d65' : '#f0a58a');
  }
  const sp = ease(t, 6.6, 9.5);
  if (sp > 0) {
    const bx0 = cx + 40,
      bw = cw - 80,
      base = cy + ch - 40;
    line([[bx0, base], [bx0 + bw, base]], '#c9b9dd88', 2);
    const pk = path((u) => {
      const e = [0.18, 0.3, 0.42, 0.55, 0.7, 0.82].reduce((s2, m, j) => s2 + [0.5, 1, 0.35, 0.8, 0.45, 0.3][j] * Math.exp(-(((u - m) / 0.018) ** 2)), 0);
      return [bx0 + u * bw * sp, base - (8 + 120 * e) * sp];
    }, 120);
    line(pk, '#ffe1cf', 3);
    label('X-ray spectrum', bx0 + bw, base + 30, sp, 18, muted, 'right');
  }
  text((atm < 1 ? atm.toFixed(2) : atm.toFixed(0)) + ' atm', cx + cw / 2, cy + ch + 62, 50, ink, 'center', 'title');
  label('outside: about 89 atm', 360, 610, ease(t, 0.5, 1.5), 20, muted, 'left');
  head('the air itself pushes the sample along', 104, 112, on(t, 'crushing air', 1), 22, blush, 'left');
  tag('schematic');
}
function oxideBars(t: number, g: number) {
  // Measured composition of the Venera 13 soil sample (Surkov et al. 1984, as tabulated by
  // D. P. Mitchell). Potassium is the unusual part: its bar warms when "potassium" is said.
  venusBg(g, 0.5);
  const rows: [string, number][] = [['SiO₂', 45.1], ['Al₂O₃', 15.8], ['MgO', 11.4], ['FeO', 9.3], ['CaO', 7.1], ['K₂O', 4.0], ['TiO₂', 1.59]];
  const x0 = 300,
    sx = 13,
    y0 = 170;
  const kk = on(t, 'potassium', 1);
  rows.forEach(([n, v], i) => {
    const a = ease(t, 0.3 + i * 0.25, 1.1 + i * 0.25);
    const y = y0 + i * 62;
    const isK = n === 'K₂O';
    const gg = c.createLinearGradient(x0, 0, x0 + v * sx, 0);
    gg.addColorStop(0, isK && kk > 0 ? '#ffd9c9' : '#63374a');
    gg.addColorStop(1, isK && kk > 0 ? '#f0878f' : '#c46d65');
    c.fillStyle = gg;
    c.fillRect(x0, y, v * sx * a, 40);
    if (isK && kk > 0) ring(x0 + v * sx + 40, y + 20, 46, kk, coral, 2.5);
    label(n, x0 - 20, y + 30, a, 24, ink, 'right');
    label(v.toFixed(1) + ' %', x0 + v * sx * a + 14, y + 30, a, 20, isK && kk > 0 ? ink : muted);
  });
  head('Venera 13 soil, X-ray fluorescence (measured)', 160, 112, ease(t, 0.2, 1), 22, ink);
  label('basalt', 960, 300, on(t, 'basalt', 1), 44, ink, 'center', 'title');
  label('like Hawaii and the ocean floor', 960, 340, on(t, 'hawaii', 1), 20, muted, 'center');
  label('unusually rich in potassium', 960, 470, kk, 22, blush, 'center');
  tag('data chart · Surkov et al. 1984');
}
// ── 13 The sounds of Venus ─────────────────────────────────────────────────
function micTrace(t: number, g: number) {
  // Schematic trace, drawn bold and filled, with the lander that heard it.
  venusBg(g, 0.6);
  const x0 = 260,
    x1 = 1180,
    y = 360;
  lander(150, 560, 0.7);
  lensGlow(150, 470, 60, '#ffe1cf', 0.3 + 0.2 * Math.sin(g * 3));
  const k = ease(t, 0.2, 5);
  const events = [
    { u: 0.12, amp: 170, s: 'camera covers' },
    { u: 0.42, amp: 110, s: 'drill' },
    { u: 0.62, amp: 150, s: 'sample charge' },
  ];
  const pts: [number, number][] = [];
  for (let i = 0; i <= 600; i++) {
    const u = i / 600;
    if (u > k) break;
    let v = 12 * Math.sin(u * 180 + g) * (0.5 + 0.5 * Math.sin(u * 23));
    for (const e of events) v += e.amp * Math.exp(-((u - e.u) ** 2) / 0.00012) * Math.sin(u * 900);
    if (u > 0.75) v = 34 * Math.sin(u * 140 + g * 2) * (0.5 + 0.5 * Math.sin(u * 37 + g));
    pts.push([mix(x0, x1, u), y - v]);
  }
  if (pts.length > 1) {
    c.fillStyle = '#f0878f22';
    c.beginPath();
    c.moveTo(pts[0][0], y);
    pts.forEach(([px, py]) => c.lineTo(px, py));
    c.lineTo(pts[pts.length - 1][0], y);
    c.fill();
    line(pts, '#ffd9c9', 3.5);
    lensGlow(pts[pts.length - 1][0], pts[pts.length - 1][1], 50, '#ffe1cf', 0.6 * (1 - ease(t, 5, 5.5)));
  }
  line([[x0, y], [x1, y]], '#c9b9dd33', 1.5);
  events.forEach((e) => label(e.s, mix(x0, x1, e.u), y + 210, k > e.u ? 1 : 0, 22, muted, 'center'));
  label('wind', mix(x0, x1, 0.87), y + 210, on(t, 'picked up the wind', 1), 28, blush, 'center');
  head('Venera 13 microphone (Groza-2)', 640, 130, ease(t, 0.2, 1), 24, ink, 'center');
  tag('schematic trace');
}
function superRotation(t: number, g: number) {
  black();
  stars(g, 60, 8, 0.2);
  soft(P.mariner, 640, 300, 500, 500, 1.02 + 0.01 * t, 0.5, 0.5, true);
  const k = ease(t, 0, 1);
  c.save();
  c.globalAlpha = k * 0.8;
  for (let i = 0; i < 4; i++) {
    const a0 = (g * 0.9 + (i * tau) / 4) % tau;
    const arc = path((u) => [640 + Math.cos(a0 + u * 0.9) * 245, 300 + Math.sin(a0 + u * 0.9) * 58], 30);
    line(arc, '#ffd9c9', 4);
  }
  c.restore();
  numHead(['cloud tops: once around in about ', '4 days', ''], 640, 112, on(t, 'four days', 1) || ease(t, 0.3, 1.2), 26, 'center', spoken(t, 'four days'));
  const gr = on(t, 'down at the ground', 1);
  c.globalAlpha = gr;
  c.fillStyle = grad(0, 600, 0, 130, ['#873f40', '#2e1d2d']);
  c.fillRect(-40, 600, W + 80, 170);
  const ax = 420 + 30 * ((t * 0.05) % 1);
  arrow(ax, 640, ax + 46, 640, '#ffe1cf', 3);
  c.globalAlpha = 1;
  numHead(['at the ground: about ', '0.5 m/s', ', slower than a stroll'], 640, 590, gr, 24, 'center', spoken(t, 'half a metre'));
  tag('Venus cloud tops · Mariner 10 · NASA/JPL-Caltech, Kevin M. Gill · wind arrows schematic');
}
function dustRing(t: number) {
  // Venera 13's own frames: the landing ring in the foreground, where fine dust was blown away
  // between frames taken about an hour apart.
  black();
  const z = 1.0 + 0.02 * t;
  const s = strip(P.v13a, 380, 306 * 1.5, 0.5 + 0.006 * t);
  const [rx, ry] = s.at(0.57, 0.78);
  ring(rx, ry, 110 * z, on(t, 'landing ring', 0.8), coral, 3);
  for (let i = 0; i < 60; i++) {
    const p = (t * 0.07 + hash(i)) % 1;
    c.globalAlpha = 0.7 * (1 - p) * on(t, 'blown off', 1);
    dot(rx - 80 + hash(i + 3) * 160 + p * 200, ry - 10 - p * 70 * hash(i + 7), 1.2 + 1.4 * hash(i + 5), '#ffe1cf');
  }
  c.globalAlpha = 1;
  head('frames about an hour apart: fine dust gone from the ring', 640, 112, ease(t, 0.4, 1.3), 24, ink, 'center');
  head('Venus was moving, very gently', 640, 590, on(t, 'venus was moving', 1), 24, blush, 'center');
  tag('Venera 13, camera A · USSR Academy of Sciences / NSSDCA · drifting dust schematic');
}
// ── 14 Minute thirty-two ───────────────────────────────────────────────────
function gauges(t: number, g: number) {
  venusBg(g, 1.2);
  const tx = 360,
    top = 150,
    bot = 540;
  c.fillStyle = '#140c1c';
  c.beginPath();
  c.roundRect(tx - 26, top - 10, 52, bot - top + 20, 26);
  c.fill();
  const fill = mix(0.2, 1, on(t, '460', 0.8));
  const tg = c.createLinearGradient(0, bot, 0, top);
  tg.addColorStop(0, '#f0878f');
  tg.addColorStop(1, '#ffe1cf');
  c.fillStyle = tg;
  c.fillRect(tx - 14, mix(bot, top + 40, fill), 28, mix(0, bot - top - 40, fill));
  sphere(tx, bot + 30, 44, ['#ffe1cf', '#f0878f', '#873f40', '#2e1d2d']);
  text('460 °C', tx, top - 30, 48, measured(t, '460'), 'center', 'title');
  label('outside temperature', tx, bot + 100, 1, 20, muted, 'center');
  const px = 900,
    py = 340,
    pr = 180;
  c.fillStyle = '#140c1c';
  c.beginPath();
  c.arc(px, py, pr + 16, 0, tau);
  c.fill();
  for (let k = 0; k <= 100; k += 5) {
    const a = Math.PI * 0.75 + (k / 100) * Math.PI * 1.5;
    line([[px + Math.cos(a) * (pr - (k % 25 ? 10 : 22)), py + Math.sin(a) * (pr - (k % 25 ? 10 : 22))], [px + Math.cos(a) * pr, py + Math.sin(a) * pr]], '#c9b9dd', k % 25 ? 1.4 : 3);
    if (k % 25 === 0) label(String(k), px + Math.cos(a) * (pr - 50), py + Math.sin(a) * (pr - 50) + 8, 1, 18, muted, 'center');
  }
  // The needle swings to 89 on the word, and only then turns lime.
  const pv = 89 * ease(t, cue('89 times') - 0.7, cue('89 times') + 0.05);
  const pa = Math.PI * 0.75 + (pv / 100) * Math.PI * 1.5;
  line([[px, py], [px + Math.cos(pa) * (pr - 30), py + Math.sin(pa) * (pr - 30)]], '#ffe1cf', 5);
  text(`${Math.round(pv)} atm`, px, py + 100, 44, pv >= 88.5 && spoken(t, '89 times') ? lime : ink, 'center', 'title');
  label('outside pressure (Earth = 1)', px, py + pr + 64, 1, 20, muted, 'center');
  head('inside, the heat creeps through the insulation', 640, 112, on(t, 'creeping', 1), 22, blush, 'center');
  tag('schematic gauges · values: Venera 13 landing site');
}
function twinApproach(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 90, 12, 0.4);
  globe('venus', 900, 380, 230, { lon: g * 0.05 + 1 });
  const k = ease(t, 0, 6);
  const sx = mix(160, 560, k),
    sy = mix(190, 300, k);
  c.setLineDash([8, 8]);
  line(path((u) => [mix(80, 560, u), mix(150, 300, u) - 40 * Math.sin(u * Math.PI)], 40), '#ffd9c988', 2);
  c.setLineDash([]);
  lensGlow(sx, sy, 40, '#ffe1cf', 0.8);
  dot(sx, sy, 5, '#ffe1cf');
  label('Venera 14', sx, sy - 30, 1, 22, ink, 'center');
  label('4 days behind', sx, sy + 40, 1, 20, muted, 'center');
  tag('schematic · globe: artist’s impression');
}
function rewind(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 120, 21, 1.5 + 6 * ease(t, 0, 3));
  const yr = Math.round(mix(1982, 1967, ease(t, 0.6, 4)));
  ctext(String(yr), 640, 400, 150, ink, 'center', 'title');
  head('back to the first machines that tried', 640, 480, on(t, 'the first machines', 1), 24, blush, 'center');
  tag('schematic');
  for (let i = 0; i < 30; i++) {
    const y = hash(i) * H,
      x = ((t * 900 * (0.5 + hash(i + 3))) % (W + 400)) - 200;
    c.globalAlpha = 0.25;
    line([[W - x, y], [W - x + 160, y]], '#c9b9dd', 1.5);
  }
  c.globalAlpha = 1;
}

// ── 03 A planet that hides ─────────────────────────────────────────────────
function marinerGlobe(t: number, g: number) {
  black();
  stars(g, 70, 30, 0.2);
  soft(P.mariner, 700, 360, 660, 660, 1.0 + 0.02 * t, 0.5, 0.5, true);
  head('hidden by clouds', 104, 360, ease(t, 0.6, 1.4), 30, ink, 'left', 'title');
  tag('Venus · Mariner 10, 7–8 February 1974 · NASA/JPL-Caltech, processed by Kevin M. Gill');
}
function sizeCompare(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 60, 33, 0.2);
  const k = ease(t, 0, 1.5);
  globe('earth', mix(640, 380, k), 360, 210 + 6 * t * 0.1, { lon: g * 0.1 });
  globe('venus', mix(640, 900, k), 360, 200 + 6 * t * 0.1, { lon: g * 0.05 });
  label('Earth', 380, 600, k, 24, ink, 'center');
  numHead(['Venus · ', '95 %', ' of Earth’s diameter'], 900, 600, k, 24, 'center', false, ink, 'sans', true);
  head('our closest planetary neighbour', 640, 112, on(t, 'closer to us', 1), 22, blush, 'center');
  head('seen only as cloud in visible light', 640, 150, on(t, 'ordinary light', 1), 20, muted, 'center');
  tag('globes: artist’s impression, to scale');
}
function venera4(t: number, g: number) {
  // Pressure with height from the VIRA reference atmosphere (Seiff et al. 1985), in bar
  // (1 atm ≈ 1.01 bar). Venera 4 was built for about 25 atm and fell silent about 25 km up.
  venusBg(g, 1);
  const vira: [number, number][] = [[0, 92.1], [5, 66.65], [10, 47.39], [15, 33.04], [20, 22.52], [25, 14.93], [30, 9.851], [35, 5.917], [40, 3.501], [45, 1.979], [50, 1.066], [55, 0.531], [60, 0.236], [65, 0.098], [70, 0.037]];
  const x0 = 260,
    top = 160,
    bot = 560,
    km = (v: number) => mix(bot, top, v / 70),
    px = (p: number) => x0 + 30 + 6.6 * p;
  for (let v = 0; v <= 70; v += 10) {
    line([[x0, km(v)], [x0 + 780, km(v)]], '#c9b9dd22', 1);
    label(v + ' km', x0 - 16, km(v) + 6, 1, 18, muted, 'right');
  }
  for (const p of [0, 25, 50, 75]) label(p + ' bar', px(p), bot + 28, 1, 18, muted, 'center');
  c.fillStyle = '#f0a58a22';
  c.fillRect(x0, km(70), 780, km(48) - km(70));
  label('cloud deck', x0 + 780, km(60), 1, 18, muted, 'right');
  const k = ease(t, 0.5, 5);
  const pts: [number, number][] = [];
  for (let i = vira.length - 1; i >= 0; i--) if (vira[i][0] >= 70 - 70 * k - 0.01) pts.push([px(vira[i][1]), km(vira[i][0])]);
  if (pts.length > 1) {
    c.fillStyle = '#f0878f22';
    c.beginPath();
    c.moveTo(px(0), pts[0][1]);
    pts.forEach(([x, y]) => c.lineTo(x, y));
    c.lineTo(px(0), pts[pts.length - 1][1]);
    c.fill();
    line(pts, '#ffd9c9', 4);
  }
  label('air pressure (VIRA reference atmosphere)', px(52), km(14), ease(t, 2, 3), 20, blush);
  const d = on(t, '25 times', 1);
  c.setLineDash([10, 8]);
  line([[px(25.3), km(70)], [px(25.3), bot]], `rgba(240,135,143,${d})`, 2.5);
  c.setLineDash([]);
  label('built for ~25 atm', px(25.3) + 12, km(64), d, 22, coral);
  const fall = ease(t, cue('venera 4') + 0.3, cue('went silent') + 0.6);
  const py = mix(km(72), km(25), fall);
  sphere(x0 + 120, py, 16, ['#fff4ea', '#c9b6d8', '#3b3c9a', '#120f2c']);
  const silent = on(t, 'went silent', 0.8);
  if (silent > 0) {
    ring(x0 + 120, km(25), 40, silent, coral, 3);
    label('silent, ~25 km up', x0 + 170, km(25) + 8, silent, 24, ink);
  }
  head('Venera 4 · 18 October 1967', 640, 112, ease(t, 0.3, 1.2), 24, ink, 'center');
  label('about 92 bar at the ground', x0 + 780, bot - 16, on(t, 'far heavier', 1), 22, blush, 'right');
  tag('schematic · pressure: Seiff et al. 1985');
}
// ── 04 The first picture ───────────────────────────────────────────────────
function landerLine(t: number, g: number) {
  venusBg(g, 0.7);
  const items: [string, string][] = [['1967', 'Venera 4'], ['1970', 'Venera 7'], ['1975', 'Venera 9 · 10'], ['1982', 'Venera 13 · 14']];
  items.forEach(([y, n], i) => {
    const a = ease(t, 0.3 + i * 0.5, 1 + i * 0.5);
    const x = 200 + i * 290;
    c.globalAlpha = a;
    if (i === 0) sphere(x, 400, 50, ['#fff4ea', '#c9b6d8', '#3b3c9a', '#120f2c']);
    else lander(x, 480, 0.55 + i * 0.08);
    c.globalAlpha = 1;
    label(y, x, 560, a, 34, ink, 'center', 'title');
    label(n, x, 596, a, 20, muted, 'center');
  });
  head('each one tougher than the last', 640, 120, ease(t, 1, 2), 26, blush, 'center');
  tag('schematic');
}
function venera7(t: number, g: number) {
  venusBg(g, 0.9);
  const x0 = 120,
    x1 = 1160,
    y = 380;
  const k = ease(t, 0.3, 6);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 400; i++) {
    const u = i / 400;
    if (u > k) break;
    const land = u > 0.35;
    const amp = land ? 8 + 4 * Math.sin(u * 30) : 60;
    pts.push([mix(x0, x1, u), y - amp * Math.sin(u * 260 + g) * (0.6 + 0.4 * hash(i))]);
  }
  line(pts, '#ffd9c9', 2);
  c.setLineDash([6, 6]);
  line([[mix(x0, x1, 0.35), 230], [mix(x0, x1, 0.35), 560]], '#f0878f', 2);
  c.setLineDash([]);
  label('touchdown', mix(x0, x1, 0.35), 590, k > 0.35 ? 1 : 0, 20, coral, 'center');
  label('a faint signal for about 20 minutes', mix(x0, x1, 0.7), 560, on(t, '20 minutes', 1), 24, ink, 'center');
  head('Venera 7 · 15 December 1970', 640, 120, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
  head('first data from the surface of another planet', 640, 160, on(t, 'first data', 1), 22, blush, 'center');
  tag('schematic');
}
function v9Strip(t: number) {
  // Full-height panorama, panning slowly toward the rocks the narration describes.
  black();
  const second = t > cue('the rocks are') - 0.4;
  strip(P.v9, 360, H + 80, 0.2 + 0.016 * t);
  topScrim(300);
  topScrim(220);
  const intro = 1 - ease(t, cue('one of its two') - 0.4, cue('one of its two'));
  head('22 October 1975', 104, 112, ease(t, 0.3, 1.2) * intro, 36, ink, 'left', 'title');
  head('Venera 9 · the first photograph from the surface of another planet', 106, 156, on(t, 'first photograph', 1) * intro, 20, blush);
  // Inset from above: two cameras, each covering half the circle; one cover stayed shut.
  const a = on(t, 'one of its two', 0.8) * (1 - ease(t, cue('the rocks are') - 0.6, cue('the rocks are')));
  if (a > 0) {
    hud(() => {
      const k = a * clearing();
      c.save();
      c.globalAlpha = k;
      const x = 1000,
        y = 200,
        r = 76;
      c.fillStyle = '#0d0a1ee0';
      c.fillRect(x - 130, y - 110, 260, 300);
      c.fillStyle = '#ffd9c966';
      c.beginPath();
      c.moveTo(x, y);
      c.arc(x, y, r, Math.PI / 2, (3 * Math.PI) / 2);
      c.closePath();
      c.fill();
      c.strokeStyle = '#c9b9dd88';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      c.stroke();
      sphere(x, y, 18, ['#fff4ea', '#c9b6d8', '#3b3c9a', '#120f2c']);
      c.restore();
    });
    head('camera 1: worked', 900, 330, a, 20, ink);
    head('camera 2: cover stuck', 900, 362, a, 20, coral);
  }
  if (second) pill('sharp-edged, broken, barely worn', 640, 112, ease(t, cue('the rocks are') + 0.2, cue('the rocks are') + 1), 26);
  caption('Venera 9 · IPPI, USSR Academy of Sciences / NSSDCA · inset schematic', t);
}
// ── 05 It was still working ────────────────────────────────────────────────
function v10Strip(t: number) {
  black();
  strip(P.v10, 360, H + 80, 0.18 + 0.018 * t);
  topScrim(230);
  head('25 October 1975 · Venera 10', 104, 112, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  numHead(['about ', '2,200 km', ' from Venera 9'], 106, 156, on(t, '2200', 0.8), 22, 'left', spoken(t, '2200'), blush);
  pill('flat slabs, like a cracked pavement', 640, 560, on(t, 'flat slabs', 1), 26);
  caption('Venera 10 · IPPI, USSR Academy of Sciences / NSSDCA', t);
}
function durations(t: number, g: number) {
  // How long each lander talked, with the orbiter relays drawn crossing the sky above the bars,
  // over the Venera 10 panorama continuing its pan from the shot before.
  black();
  strip(P.v10, 360, H + 80, 0.55 + 0.012 * t);
  c.fillStyle = '#0d0a1eb0';
  c.fillRect(-40, -40, W + 80, H + 80);
  void g;
  const x0 = 260,
    sx = 11;
  const rows: [string, number, string][] = [['Venera 9', 53, '53'], ['Venera 10', 65, '65']];
  rows.forEach(([n, v, ph], i) => {
    const y = 250 + i * 150;
    const a = on(t, ph, 1.6);
    label(n, x0 - 20, y + 44, 1, 28, ink, 'right');
    c.fillStyle = '#140c1c';
    c.fillRect(x0, y, 70 * sx, 64);
    const gg = c.createLinearGradient(x0, 0, x0 + v * sx, 0);
    gg.addColorStop(0, '#63374a');
    gg.addColorStop(1, '#f0878f');
    c.fillStyle = gg;
    c.fillRect(x0, y, v * sx * a, 64);
    // the relay overhead, moving across while the bar grows, gone when contact ends
    const ox = x0 + v * sx * a;
    lensGlow(ox, y - 26, 30, '#ffe1cf', 0.7 * a * (1 - ease(t, cue(ph) + 1.6, cue(ph) + 2.4)));
    dot(ox, y - 26, 4, '#ffe1cf');
    label(v + ' min', ox + 16, y + 44, a, 28, a >= 0.999 && spoken(t, ph) ? lime : ink);
  });
  label('orbiter overhead', x0, 214, ease(t, 0.5, 1.4), 18, muted);
  head('neither was killed by the heat', 640, 590, on(t, 'neither was killed', 1), 26, blush, 'center');
  tag('data chart · contact times: NSSDCA, D. P. Mitchell · behind: Venera 10 (USSR Academy of Sciences / NSSDCA)');
}
function relayScene(name: string, lostPhrase: string) {
  return (t: number, g: number) => {
    // Schematic: the lander talks only through the relay overhead; when the relay sinks
    // below the horizon, the link breaks, whatever the lander's health.
    venusBg(g, 0.8);
    const cx = 640,
      cy = 1180,
      R = 900;
    c.fillStyle = grad(0, 280, 0, 500, ['#873f40', '#2e1d2d']);
    c.beginPath();
    c.arc(cx, cy, R, 0, tau);
    c.fill();
    const lx = 640,
      ly = cy - R;
    lander(lx, ly + 4, 0.45);
    const a = -Math.PI / 2 - 0.9 + ease(t, 0.3, cue(lostPhrase) + 1.5) * 1.75;
    const ox = cx + Math.cos(a) * (R + 260),
      oy = cy + Math.sin(a) * (R + 260);
    c.setLineDash([8, 8]);
    line(path((u) => [cx + Math.cos(-Math.PI / 2 - 1 + u * 2) * (R + 260), cy + Math.sin(-Math.PI / 2 - 1 + u * 2) * (R + 260)], 60), '#c9b9dd55', 2);
    c.setLineDash([]);
    const visible = a < -Math.PI / 2 + 0.62;
    if (visible) {
      for (let k = 0; k < 8; k++) {
        const u = ((t * 0.8 + k / 8) % 1);
        dot(mix(lx, ox, u), mix(ly - 110, oy, u), 3, '#ffe1cf');
      }
    } else {
      head('link lost: the relay set below the horizon', 640, 590, 1, 24, coral, 'center');
    }
    lensGlow(ox, oy, 40, '#ffe1cf', 0.8);
    dot(ox, oy, 6, '#ffe1cf');
    label(name, Math.min(ox, 1040), oy - 28, 1 - ease(ox, 1120, 1240), 20, ink, 'center');
    tag('schematic');
  };
}

// ── 06 An oven at the bottom of the sea ────────────────────────────────────
function oven(t: number, g: number) {
  black();
  framed(P.sapas, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.012 * t, 0.62, 0.5);
  const sh = c.createLinearGradient(0, 0, 760, 0);
  sh.addColorStop(0, '#0d0a1ef0');
  sh.addColorStop(0.7, '#0d0a1e90');
  sh.addColorStop(1, '#0d0a1e00');
  c.fillStyle = sh;
  c.fillRect(-40, -40, 800, H + 80);
  lensGlow(W * 0.6, H, 600, '#ff7a4d', 0.25 + 0.05 * Math.sin(g * 0.7));
  const tx = 260,
    top = 150,
    bot = 540;
  c.fillStyle = '#140c1c';
  c.beginPath();
  c.roundRect(tx - 30, top - 10, 60, bot - top + 20, 30);
  c.fill();
  const v = 464 * ease(t, 0.5, Math.max(1.5, cue('464') + 0.4));
  const yAt = (deg: number) => mix(bot, top + 30, deg / 500);
  const tg = c.createLinearGradient(0, bot, 0, top);
  tg.addColorStop(0, '#f0878f');
  tg.addColorStop(1, '#ffe1cf');
  c.fillStyle = tg;
  c.fillRect(tx - 16, yAt(v), 32, bot - yAt(v));
  sphere(tx, bot + 34, 48, ['#ffe1cf', '#f0878f', '#873f40', '#2e1d2d']);
  ctext(`${Math.round(v)} °C`, tx + 70, yAt(v) + 14, 44, v >= 463.5 && spoken(t, '464') && !spoken(t, '327') ? lime : ink, 'left', 'title');
  label('average at the surface', tx + 72, yAt(v) + 48, ease(t, 1, 2), 20, muted);
  const lm = on(t, 'lead melts', 1);
  c.setLineDash([8, 6]);
  line([[tx - 40, yAt(327)], [960, yAt(327)]], `rgba(255,217,201,${lm})`, 2);
  c.setLineDash([]);
  numHead(['', '327 °C', ' · lead melts'], tx + 70, yAt(327) - 12, lm, 22, 'left', spoken(t, '327'), blush, 'sans', true);
  const melt = ease(t, cue('lead melts') + 0.3, cue('lead melts') + 3);
  const bx = 880,
    by = 560;
  c.fillStyle = grad(bx - 90, 0, 180, 0, ['#5d5a6a', '#d9d4e0', '#5d5a6a']);
  c.beginPath();
  c.moveTo(bx - 70 - 50 * melt, by);
  c.quadraticCurveTo(bx - 70, by - mix(110, 16, melt), bx, by - mix(120, 20, melt));
  c.quadraticCurveTo(bx + 70, by - mix(110, 16, melt), bx + 70 + 50 * melt, by);
  c.closePath();
  c.fill();
  lensGlow(bx, by - 20, 200, '#ff7a4d', 0.3 * lm);
  label('a block of lead', bx, by + 40, lm, 20, muted, 'center');
  tag('Sapas Mons, Magellan radar 3-D view, height exaggerated · NASA/JPL (PIA00107) · gauges schematic');
}
function depth(t: number, g: number) {
  // Schematic: 92 times Earth's air pressure is like 900 m under the sea.
  const sea = c.createLinearGradient(0, -40, 0, H + 40);
  sea.addColorStop(0, '#2e3a6a');
  sea.addColorStop(0.4, '#1e1f55');
  sea.addColorStop(1, '#07061a');
  c.fillStyle = sea;
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 50; i++) {
    const x = hash(i) * W,
      y = ((hash(i + 5) * H - g * 12 * (0.5 + hash(i + 2))) % H + H) % H;
    c.globalAlpha = 0.25;
    dot(x, y, 1.5 + 2 * hash(i + 1), '#c7c9ff');
  }
  c.globalAlpha = 1;
  const k = ease(t, 0.3, 4);
  const m = Math.round(900 * k);
  const y = mix(120, 560, k);
  sphere(640, y, 38, ['#fff4ea', '#c9b6d8', '#3b3c9a', '#120f2c']);
  for (let d = 0; d <= 900; d += 100) {
    const yy = mix(120, 560, d / 900);
    line([[160, yy], [200, yy]], '#c9b9dd', 2);
    label(d + ' m', 150, yy + 6, 1, 18, muted, 'right');
  }
  text(`${m} m`, 760, y + 14, 44, ink, 'left', 'title');
  numHead(['', '92', ' times Earth’s air pressure'], 760, y + 54, on(t, '92 times', 1), 22, 'left', spoken(t, '92 times'), ink, 'sans', true);
  tag('equivalent depth of water · schematic');
}
function fluid(t: number, g: number) {
  // Dense carbon dioxide, packed far tighter than Earth's air.
  venusBg(g, 1.2);
  const k = ease(t, 0.3, 3);
  for (const [cx, n, lab] of [[330, 14, 'Earth’s air'], [930, 120, 'Venus, at the ground']] as [number, number, string][]) {
    c.fillStyle = '#140c1ccc';
    c.beginPath();
    c.roundRect(cx - 220, 160, 440, 400, 24);
    c.fill();
    const count = cx > 600 ? Math.round(14 + (n - 14) * k) : n;
    for (let i = 0; i < count; i++) {
      const x = cx - 190 + hash(i * 3 + cx) * 380 + 6 * Math.sin(g * 2 + i),
        y = 190 + hash(i * 5 + cx) * 340 + 6 * Math.cos(g * 2.3 + i);
      dot(x - 9, y, 5, '#c9b6d8');
      dot(x, y, 6, '#2e1d2d');
      dot(x + 9, y, 5, '#c9b6d8');
    }
    label(lab, cx, 590, 1, 22, ink, 'center');
  }
  head('carbon dioxide: about 65 kg in every cubic metre', 640, 110, on(t, 'carbon dioxide', 1), 22, blush, 'center');
  head('more like a heavy fluid than a gas', 640, 636, on(t, 'heavy fluid', 1), 22, ink, 'center');
  tag('schematic');
}
function cloudDeck(t: number, g: number) {
  venusBg(g, 0.8);
  const km = (v: number) => mix(640, 90, v / 75);
  for (let i = 0; i < 18; i++) {
    const y = mix(km(70), km(47), i / 17);
    c.globalAlpha = 0.18;
    c.fillStyle = '#f0e0b0';
    c.beginPath();
    c.ellipse(((i * 173 + g * 8) % (W + 300)) - 150, y, 260, 18, 0, 0, tau);
    c.fill();
  }
  c.globalAlpha = 1;
  label('sulfuric acid clouds · ~48–70 km', 640, km(72), ease(t, 0.3, 1.2), 24, ink, 'center');
  // the Sun as a dim glow from below
  const glow = on(t, 'dim orange glow', 1.5);
  lensGlow(640, km(55), 380, '#f0a58a', 0.15 + 0.35 * glow);
  c.fillStyle = grad(0, km(0), 0, 100, ['#873f40', '#2e1d2d']);
  c.fillRect(-40, km(0), W + 80, 140);
  head('from the ground: no Sun, only a dim orange glow', 640, 590, glow, 22, blush, 'center');
  tag('schematic');
}

// ── 07 Hotter than Mercury ─────────────────────────────────────────────────
function albedo(t: number, g: number) {
  dusk(g, 0.4);
  globe('venus', 640, 560, 300 + 4 * t, { lon: g * 0.02 });
  const k = ease(t, 0.2, 2.5);
  for (let i = 0; i < 8; i++) {
    const x = 400 + i * 70;
    line([[x - 160, 170], [x - 160 + 160 * k, 170 + 150 * k]], '#ffe1cf', 4);
    if (i < 6 && k > 0.95) arrow(x, 320, x + 110, 180, '#ffe1cfaa', 3);
  }
  numHead(['about ', '3/4', ' of sunlight reflected by the clouds'], 640, 112, on(t, 'threequarters', 1), 24, 'center', spoken(t, 'threequarters'));
  tag('Bond albedo 0.77 · NASA fact sheet · globe: artist’s impression');
}
function hotter(t: number, g: number) {
  venusBg(g, 1.2);
  const items: [string, number, number][] = [['Mercury, day side', 430, 380], ['Venus, everywhere', 464, 900]];
  items.forEach(([n, v, x]) => {
    const top = 160,
      bot = 560,
      a = ease(t, 0.3, 2.5);
    c.fillStyle = '#140c1c';
    c.beginPath();
    c.roundRect(x - 26, top - 10, 52, bot - top + 20, 26);
    c.fill();
    const y = mix(bot, top + 20, (v / 500) * a);
    c.fillStyle = grad(0, bot, 0, top - bot, ['#f0878f', '#ffe1cf']);
    c.fillRect(x - 13, y, 26, bot - y);
    sphere(x, bot + 30, 40, ['#ffe1cf', '#f0878f', '#873f40', '#2e1d2d']);
    text(`${Math.round(v * a)} °C`, x, top - 30, 44, ink, 'center', 'title');
    label(n, x, bot + 100, 1, 22, muted, 'center');
  });
  head('the reason is the air', 640, 590, on(t, 'the reason is', 1), 24, blush, 'center');
  tag('data chart · NASA planetary fact sheets');
}
function greenhouse(t: number, g: number) {
  // Sunlight in, infrared out, absorbed and returned by the CO₂ blanket, over real Venus ground.
  black();
  framed(P.sapas, W / 2, 620, W + 80, 360, 1.04 + 0.01 * t, 0.5, 0.7);
  const gy = 470;
  const air = c.createLinearGradient(0, -40, 0, gy + 60);
  air.addColorStop(0, '#120a18');
  air.addColorStop(0.5, '#2e1d2d');
  air.addColorStop(0.9, '#63374af0');
  air.addColorStop(1, '#63374a00');
  c.fillStyle = air;
  c.fillRect(-40, -40, W + 80, gy + 100);
  c.fillStyle = '#c46d6530';
  c.fillRect(-40, 170, W + 80, gy - 170);
  head('carbon dioxide blanket', 1176, 200, 1, 22, muted, 'right');
  const k = ease(t, 0.2, 2);
  for (let i = 0; i < 5; i++) {
    const x = 290 + i * 60;
    line([[x, 40], [x + 60 * k, 40 + (gy - 40) * k]], '#ffe1cf', 6);
    lensGlow(x + 60 * k, 40 + (gy - 40) * k, 40, '#ffe1cf', 0.5 * k);
  }
  head('sunlight in', 104, 112, ease(t, 0.2, 1), 24, ink);
  const ir = on(t, 'infrared', 1.5);
  for (let i = 0; i < 6; i++) {
    const x = 600 + i * 90,
      p = (t * 0.4 + i * 0.17) % 1;
    const back = p > 0.5;
    const yy = back ? mix(200, gy, (p - 0.5) * 2) : mix(gy, 200, Math.min(1, p * 2));
    c.globalAlpha = ir;
    const pts = path((u) => [x + 12 * Math.sin(u * 30 + g * 4), back ? mix(200, yy, u) : mix(gy, yy, u)], 40);
    line(pts, back ? '#f0878f' : '#ffb08a', 5);
    c.globalAlpha = 1;
  }
  head('heat leaves as infrared…', 600, 140, ir, 24, ink);
  head('…and is sent back down', 600, 420, on(t, 'sends it back', 1), 24, blush);
  const heat = on(t, 'the heat builds', 3);
  lensGlow(640, gy + 60, 800, '#ff7a4d', 0.45 * heat);
  head('day and night, equator to poles', 640, 560, on(t, 'day and night', 1), 24, ink, 'center');
  tag('schematic over Sapas Mons, Magellan 3-D view · NASA/JPL (PIA00107)');
}
// ── 08 A thermos falling into a furnace ────────────────────────────────────
function thermos(t: number, g: number) {
  // Schematic cutaway of a Venera lander's pressure hull, built up part by part; it turns slowly and
  // heat shimmers outside while the inside warms.
  venusBg(g, 1.1);
  const x = 520,
    y = 380,
    spin = g * 0.05;
  const ins = on(t, 'insulation', 1);
  c.fillStyle = `rgba(233,226,214,${0.15 + 0.5 * ins})`;
  c.beginPath();
  c.arc(x, y, 250, 0, tau);
  c.fill();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * tau + spin;
    c.globalAlpha = 0.5 * ins;
    line([[x + Math.cos(a) * 200, y + Math.sin(a) * 200], [x + Math.cos(a) * 248, y + Math.sin(a) * 248]], '#c9b6d8', 2);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * tau,
      p = (t * 0.35 + hash(i)) % 1;
    c.globalAlpha = 0.35 * Math.sin(p * Math.PI);
    line(path((u) => [x + Math.cos(a) * (262 + 60 * p) + 6 * Math.sin(u * 8 + g * 4), y + Math.sin(a) * (262 + 60 * p) + u * 30], 10), '#ff9a7a', 2);
  }
  c.globalAlpha = 1;
  const hull = c.createRadialGradient(x - 50, y - 60, 20, x, y, 200);
  hull.addColorStop(0, '#e9e2d6');
  hull.addColorStop(0.75, '#8a7a9a');
  hull.addColorStop(1, '#3a2c47');
  c.fillStyle = hull;
  c.beginPath();
  c.arc(x, y, 196, 0, tau);
  c.fill();
  c.fillStyle = '#1a1226';
  c.beginPath();
  c.arc(x, y, 176, 0, tau);
  c.fill();
  const gold = on(t, 'gold wire', 1);
  c.strokeStyle = `rgba(255,214,120,${gold})`;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(x - 196, y);
  c.lineTo(x + 196, y);
  c.stroke();
  const salt = on(t, 'lithium salt', 1);
  c.globalAlpha = salt;
  c.fillStyle = grad(x - 60, y + 40, 120, 80, ['#ffffff', '#c7c9ff']);
  c.fillRect(x - 60, y + 40, 120, 80);
  c.globalAlpha = 1;
  // Inside temperature: ink while it counts, chartreuse only once it lands on the spoken 60.
  const chilled = on(t, 'chilled', 1),
    warm = ease(t, cue('after about an hour'), cue('sixty degrees') + 0.15);
  const inside = chilled > 0 ? Math.round(mix(-10, 60, warm)) : null;
  if (inside !== null) {
    lensGlow(x, y - 100, 160, warm > 0 ? '#ff7a4d' : '#7d8cf0', 0.5);
    text(`${inside} °C`, x, y - 96, 54, warm >= 0.999 && spoken(t, 'sixty degrees') ? lime : ink, 'center', 'title');
    if (warm > 0) {
      label('inside, after about', x, y - 56, 1, 20, muted, 'center');
      label('an hour on the surface', x, y - 30, 1, 20, muted, 'center');
    } else label('chilled before entry', x, y - 52, 1, 20, muted, 'center');
  }
  const rows: [string, string][] = [
    ['titanium sphere', 'titanium'],
    ['gold wire seals', 'gold wire'],
    ['12 cm of insulation', 'insulation'],
    ['lithium salt, melts at 30 °C', 'lithium salt'],
  ];
  rows.forEach(([s, ph], i) => {
    const a = on(t, ph, 1);
    label(s, 840, 200 + i * 70, a, 24, ink);
    if (a > 0) line([[830, 192 + i * 70], [x + 160 + i * 10, y - 120 + i * 80]], `rgba(201,185,221,${0.6 * a})`, 1.5);
  });
  head('like ice keeping a drink cold', 840, 500, on(t, 'ice keeps', 1), 20, blush);
  tag('schematic');
}
// ── 09 Falling through the clouds ──────────────────────────────────────────
function descent(t: number, g: number) {
  venusBg(g, 0.9);
  const top = 150,
    bot = 600,
    km = (v: number) => mix(bot, top, v / 65);
  for (let v = 0; v <= 60; v += 10) {
    line([[220, km(v)], [1080, km(v)]], '#c9b9dd22', 1);
    label(v + ' km', 206, km(v) + 6, 1, 18, muted, 'right');
  }
  c.fillStyle = '#f0e0b018';
  c.fillRect(220, km(65), 860, km(48) - km(65));
  const rel = cue('let go');
  const fall = t < rel ? mix(65, 47, ease(t, 0, rel)) : mix(47, 0, ease(t, rel, rel + 9));
  const ly = km(fall);
  lander(560, ly + 80, 0.62);
  if (t < rel + 0.6) {
    const a = 1 - ease(t, rel, rel + 0.6);
    c.globalAlpha = a;
    c.fillStyle = grad(480, ly - 120, 160, 60, ['#ffd9c9', '#c46d65']);
    c.beginPath();
    c.arc(560, ly - 60, 90, Math.PI, 0);
    c.fill();
    line([[480, ly - 60], [550, ly - 20]], '#e9e2d6', 1.5);
    line([[640, ly - 60], [570, ly - 20]], '#e9e2d6', 1.5);
    c.globalAlpha = 1;
  }
  numHead(['parachute released at ', '47 km', ''], 760, km(47) + 6, on(t, 'fortyseven', 1), 22, 'left', spoken(t, 'fortyseven'), ink, 'sans', true);
  label('then free fall, braked only by a disc', 760, km(30), on(t, 'simply fell', 1), 22, ink);
  head('Venera 14 · 5 March 1982 · its own descent', 1176, 112, ease(t, 0.3, 1.2), 22, muted, 'right');
  tag('schematic');
}
// ── 15 The lens cap ────────────────────────────────────────────────────────
function v14Probe(t: number) {
  black();
  const probe = on(t, 'probe to test', 1.6);
  const u = mix(0.62 + 0.012 * t, 0.37, probe);
  const s = strip(P.v14b, 360, H + 80, u);
  topScrim(230);
  head('Venera 14, camera B', 104, 112, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  pill('very little loose soil: flat, layered rock', 420, 168, on(t, 'very little', 1) * (1 - probe), 24, blush);
  const [px, py] = s.at(0.38, 0.5);
  ring(px, py, 140, probe, coral, 4);
  pill('the soil probe (penetrometer) arm', lim(px + 260, 360, 920), lim(py - 150, 200, 520), probe, 24);
  bottomScrim();
  caption('Venera 14, camera B · USSR Academy of Sciences / NSSDCA', t);
}
function lensCap(t: number, g: number) {
  venusBg(g, 0.9);
  const gy = 560;
  c.fillStyle = grad(0, gy, 0, 160, ['#873f40', '#2e1d2d']);
  c.fillRect(-40, gy, W + 80, 200);
  // the cap lands, then the probe foot comes down onto it
  const capFall = ease(t, 0.2, 1.4);
  const cx = 760;
  c.fillStyle = '#efe7da';
  c.beginPath();
  c.ellipse(cx, mix(200, gy - 8, capFall), 54, 14, 0.1, 0, tau);
  c.fill();
  const foot = ease(t, cue('came down') - 0.6, cue('came down') + 0.6);
  line([[520, gy - 140], [mix(600, cx, 1), mix(gy - 140, gy - 40, foot)]], '#c9b6d8', 10);
  c.fillStyle = '#e9e2d6';
  c.fillRect(cx - 18, mix(gy - 160, gy - 40, foot), 36, 24);
  label('lens cap', cx + 70, gy + 40, capFall, 22, ink);
  head('it measured its own lens cap', 640, 130, on(t, 'measured the lens cap', 1), 30, blush, 'center', 'title');
  lander(330, gy + 4, 0.8, { covers: 0 });
  tag('schematic');
}

// ── 17 The last photos (payoff: full-frame real images) ────────────────────
function payoff(t: number) {
  // Both Venera 14 panoramas stacked to fill the frame with a gentle grade that keeps their
  // mid-tones, the camera travelling slowly across; each subject is ringed on its word.
  black();
  const s = (H + 80) / (302 + 290),
    sw = 1440 * s,
    hA = 302 * s;
  const travel = ease(t, 0, 33);
  const fx = 0.18 + 0.64 * travel + 0.05 * Math.sin(t * 0.21);
  const z = 1.02 + 0.1 * Math.sin(Math.PI * travel);
  const x0 = lim(W / 2 - fx * sw, W + 40 - sw, -40);
  const pt = (u: number, v: number, b: number) => [x0 + u * sw, -40 + (b ? hA + v * 290 * s : v * hA)] as [number, number];
  const Fx = W / 2,
    Fy = H / 2 + 50 * Math.sin(t * 0.17);
  const sx = (x: number) => Fx + (x - Fx) * z,
    sy = (y: number) => Fy + (y - Fy) * z;
  c.save();
  c.translate(Fx, Fy);
  c.scale(z, z);
  c.translate(-Fx, -Fy);
  c.drawImage(S.v14a, x0, -40, sw, hA);
  c.drawImage(S.v14b, x0, -40 + hA, sw, 290 * s);
  const seam = c.createLinearGradient(0, -40 + hA - 12, 0, -40 + hA + 12);
  seam.addColorStop(0, '#0d0a1e00');
  seam.addColorStop(0.5, '#0d0a1ec0');
  seam.addColorStop(1, '#0d0a1e00');
  c.fillStyle = seam;
  c.fillRect(x0, -40 + hA - 12, sw, 24);
  c.restore();
  const marks: [string, string, number, number, number, number][] = [
    ['layered plates', 'layered plates of stone', 0.3, 0.25, 0, 120],
    ['bright landing ring', 'landing ring', 0.55, 0.85, 0, 110],
    ['striped', 'colour chart', 0.83, 0.72, 0, 90],
    ['lens cap', 'lens cap', 0.52, 0.57, 0, 80],
  ];
  marks.forEach(([ph, name, u, v, b, r], i) => {
    const next = marks[i + 1]?.[0] ?? 'that was march';
    const a = on(t, ph, 0.35) * (1 - on(t, next, 0.4));
    if (a <= 0) return;
    const [x, y] = pt(u, v, b);
    ring(sx(x), sy(y), r, a, coral, 4);
    pill(name, lim(sx(x), 220, 1060), lim(sy(y) - r - 14, 150, 540), a, 30);
  });
  const c57 = cue('fiftyseven minutes');
  const a57 = ease(t, 0.2, 1) * (1 - ease(t, Math.max(c57 + 1.4, 3), Math.max(c57 + 2, 3.6))) * (1 - on(t, 'layered plates', 0.6));
  c.globalAlpha = Math.max(a57, on(t, 'again', 0.8));
  topScrim(260);
  topScrim(180);
  c.globalAlpha = 1;
  numHead(['', '57 minutes', ' · Venera 14'], 104, 112, a57, 30, 'left', t >= c57 - 0.2 && t < c57 + 1.4, ink, 'title');
  head('Still unanswered: is the ground of Venus moving?', 640, 112, on(t, 'again', 0.8), 28, ink, 'center', 'title');
  const band = c.createLinearGradient(0, 520, 0, H);
  band.addColorStop(0, '#0d0a1e00');
  band.addColorStop(0.5, '#0d0a1ee0');
  band.addColorStop(1, '#0d0a1ef0');
  c.fillStyle = band;
  c.fillRect(-40, 520, W + 80, H - 520 + 40);
  head('the last photographs taken on the surface of Venus · 5 March 1982', 104, 590, ease(t, 1, 2), 24, ink);
  head('Venera 14, cameras A and B · USSR Academy of Sciences / NSSDCA', 104, 636, ease(t, 1.5, 2.5), 18, muted);
}
// ── 18 Seeing through the clouds ───────────────────────────────────────────
function radarDiagram(t: number, g: number) {
  // Schematic: radio pulses pass through the clouds; rough ground echoes brightly, smooth lava weakly.
  venusBg(g, 0.6);
  const gy = 540;
  c.fillStyle = '#f0e0b030';
  c.fillRect(-40, 230, W + 80, 140);
  for (let i = 0; i < 6; i++) {
    c.globalAlpha = 0.12;
    c.fillStyle = '#f0e0b0';
    c.beginPath();
    c.ellipse(((i * 260 + g * 20) % (W + 400)) - 200, 300 + 30 * Math.sin(i), 260, 34, 0, 0, tau);
    c.fill();
  }
  c.globalAlpha = 1;
  head('clouds', 110, 300, 1, 20, muted);
  c.fillStyle = grad(0, gy - 20, 0, 200, ['#873f40', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, H + 40);
  for (let x = -40; x <= 640; x += 10) c.lineTo(x, gy - 26 * hash(x));
  c.lineTo(640, gy);
  c.lineTo(W + 40, gy);
  c.lineTo(W + 40, H + 40);
  c.fill();
  label('rough rock', 300, gy + 44, 1, 24, ink, 'center');
  label('smooth lava', 960, gy + 44, 1, 24, ink, 'center');
  const sx = 640,
    sy = 130;
  c.fillStyle = '#e9e2d6';
  c.fillRect(sx - 44, sy - 20, 88, 40);
  c.fillStyle = '#3b3c9a';
  c.fillRect(sx - 160, sy - 9, 104, 18);
  c.fillRect(sx + 56, sy - 9, 104, 18);
  label('Magellan', sx, sy - 36, 1, 22, ink, 'center');
  for (const [tx, bright] of [[300, 1], [960, 0.2]] as [number, number][]) {
    for (let j = 0; j < 3; j++) {
      const p = (t * 0.5 + j / 3) % 1;
      c.strokeStyle = `rgba(255,225,207,${0.9 * (1 - p)})`;
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(mix(sx, tx, p), mix(sy, gy, p));
      c.lineTo(mix(sx, tx, Math.max(0, p - 0.12)), mix(sy, gy, Math.max(0, p - 0.12)));
      c.stroke();
    }
    const e = on(t, 'bright', 1);
    if (e > 0) {
      lensGlow(tx, gy, 160 * bright + 30, '#ffe1cf', e * bright);
      // returning echo rings
      for (let j = 0; j < 3; j++) {
        const p = (t * 0.7 + j / 3) % 1;
        ring(tx, gy - 10, 30 + 160 * p * bright + 20 * p, e * (1 - p) * (0.3 + 0.7 * bright), '#ffe1cf', 3);
      }
      label(bright > 0.5 ? 'bright echo' : 'dark echo', tx, gy - 60, e, 26, bright > 0.5 ? blush : muted, 'center');
    }
  }
  head('radio waves pass straight through the clouds', 640, 210, on(t, 'radio waves', 1), 24, ink, 'center');
  tag('schematic');
}
function stripMap(t: number, g: number) {
  black();
  stars(g, 60, 51, 0.2);
  const cx = 600,
    cy = 370,
    r = 300 + 6 * t * 0.2;
  const k = ease(t, 0.3, cue('98') + 0.5);
  c.save();
  c.beginPath();
  const n = 60;
  for (let i = 0; i < n; i++) {
    if (hash(i * 13) > k * 1.02) continue;
    const a = (i / n) * tau;
    c.moveTo(cx, cy);
    c.arc(cx, cy, r + 10, a, a + tau / n + 0.002);
  }
  c.clip();
  framed(P.globeGrey, cx, cy, 2 * r, 2 * r, 1.0, 0.5, 0.5);
  c.restore();
  head('Magellan · Venus orbit 1990–1994', 104, 112, ease(t, 0.3, 1.2), 24, ink);
  text(`${Math.round(98 * k)} %`, 1150, 330, 64, measured(t, '98'), 'right', 'title');
  label('of the surface mapped', 1150, 370, 1, 20, muted, 'right');
  numHead(['details about ', '100 m', ' across'], 1150, 430, on(t, '100 meters', 1), 22, 'right', spoken(t, '100 meters'), ink, 'sans', true);
  tag('Magellan radar mosaic on a globe · NASA/JPL (PIA00478)');
}
function magellanEnd(t: number) {
  black();
  framed(P.compare, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.01 * t, 0.25, 0.5);
  topScrim();
  head('13 October 1994: steered into the atmosphere', 640, 112, ease(t, 0.3, 1.2), 24, ink, 'center');
  caption('Magellan radar (left) beside the earlier Venera 15/16 radar · NASA/JPL (PIA00465)', t);
}

// ── 19 A world of volcanoes ────────────────────────────────────────────────
const photo = (key: string, fx: number, fy: number, cap: string, zoom = 1.06, rate = 0.012, extra?: (t: number, pt: (x: number, y: number) => [number, number]) => void) => (t: number) => {
  black();
  const z = zoom + rate * t;
  framed(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  if (extra) extra(t, (x, y) => framedPoint(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy, x, y));
  caption(cap, t);
};
const eistlaPhoto = photo('eistla', 0.5, 0.45, 'western Eistla Regio, 3-D view from radar, height exaggerated · NASA/JPL (PIA00102)', 1.04, 0.014, (t) => {
  topScrim();
  head('vast lava plains · volcanoes by the thousand', 640, 112, ease(t, 0.5, 1.4), 24, ink, 'center');
});
const pancakePhoto = photo('pancake', 0.52, 0.35, 'pancake domes in Alpha Regio · Magellan radar · NASA/JPL (PIA00215)', 1.25, 0.02, (t, pt) => {
  const [x, y] = pt(0.42, 0.33);
  ring(x, y, 90, on(t, 'pancake', 1));
  numHead(['each about ', '25 km', ' wide'], x, y - 110, on(t, '25 kilometers', 1), 24, 'center', spoken(t, '25 kilometers'), ink, 'sans', true);
});
const maatPhoto = photo('maat', 0.5, 0.35, 'Maat Mons, 3-D view from radar, height exaggerated · NASA/JPL (PIA00254)', 1.02, 0.016, (t, pt) => {
  topScrim();
  const [x, y] = pt(0.47, 0.16);
  ring(x, y, 60, on(t, 'maat mons', 1) * (1 - on(t, 'in these views', 0.6)));
  numHead(['Maat Mons · ~', '8 km', ' above the average surface'], 640, 112, on(t, '8 kilometers', 1), 24, 'center', spoken(t, '8 kilometers'));
  head('vertical scale stretched', 640, 150, on(t, 'stretched', 1), 20, blush, 'center');
});
function craterMap(t: number, g: number) {
  black();
  stars(g, 50, 61, 0.2);
  soft(P.globe, 420, 370, 600, 600, 1.0 + 0.01 * t, 0.5, 0.5, true);
  const k = ease(t, 0.3, 3);
  for (let i = 0; i < 140; i++) {
    const a = hash(i) * tau,
      rr = Math.sqrt(hash(i + 40)) * 270;
    if (hash(i + 90) > k) continue;
    ring(420 + Math.cos(a) * rr, 370 + Math.sin(a) * rr * 0.98, 5, 1, '#ffe1cf', 1.5);
  }
  soft(P.crater, 990, 290, 330, 330, 1.1 + 0.01 * t, 0.62, 0.5);
  label('an impact crater · Magellan', 990, 480, 1, 18, muted, 'center');
  head('too few craters, spread almost evenly', 990, 536, on(t, 'too few', 1), 22, ink, 'center');
  head('surface repaved in the last', 990, 570, on(t, 'repaved', 1), 22, blush, 'center');
  head('several hundred million years', 990, 600, on(t, 'repaved', 1), 22, blush, 'center');
  tag('crater dots schematic · globe and crater: NASA/JPL (PIA00104, PIA00238)');
}
// ── 20 Caught in the act ───────────────────────────────────────────────────
const idunnPhoto = photo('idunn', 0.5, 0.5, 'Idunn Mons: Venus Express 1-µm emissivity draped on Magellan topography, 30× vertical exaggeration · NASA/JPL-Caltech/ESA (PIA13001)', 1.04, 0.015, (t) => {
  topScrim();
  head('still erupting?', 640, 116, ease(t, 0.3, 1.2), 34, ink, 'center', 'title');
});
function ventChange(t: number, g: number) {
  // Schematic redrawn after Herrick & Hensley (Science, 2023): the same vent in two radar
  // passes eight months apart in 1991, ~2.2 km² then roughly doubled and filled.
  venusBg(g, 0.4);
  const tiles: [number, string, number][] = [[340, 'February 1991', 1], [940, 'October 1991', 1.41]];
  tiles.forEach(([x, s, scale], i) => {
    const a = i === 0 ? ease(t, 0.3, 1) : on(t, 'eight months', 1);
    if (a <= 0) return;
    c.globalAlpha = a;
    c.fillStyle = '#1a1424';
    c.fillRect(x - 230, 130, 460, 400);
    for (let k = 0; k < 900; k++) {
      const px = x - 230 + hash(k * 3 + i) * 460,
        py = 130 + hash(k * 7 + i) * 400;
      c.fillStyle = `rgba(201,185,221,${0.1 + 0.25 * hash(k + 11)})`;
      c.fillRect(px, py, 3, 3);
    }
    c.save();
    c.translate(x, 330);
    c.scale(scale, scale * (i ? 0.85 : 1));
    c.fillStyle = i ? '#f0878f55' : '#0d0a1e';
    c.strokeStyle = '#ffd9c9';
    c.lineWidth = 3;
    c.beginPath();
    if (i) {
      c.moveTo(-70, -40);
      c.bezierCurveTo(-90, 30, 20, 80, 70, 40);
      c.bezierCurveTo(110, -10, 40, -90, -70, -40);
    } else c.arc(0, 0, 60, 0, tau);
    c.fill();
    c.stroke();
    c.restore();
    label(s, x, 566, 1, 22, ink, 'center');
    c.globalAlpha = 1;
  });
  head('2.2 km²', 340, 120, ease(t, 0.5, 1.4), 24, ink, 'center');
  head('roughly doubled, misshapen', 940, 120, on(t, 'doubled', 1), 24, ink, 'center');
  head('filled to the brim, perhaps a lava lake', 940, 150, on(t, 'lava lake', 1), 22, blush, 'center');
  tag('schematic after Herrick & Hensley, Science 2023');
}
const sifPhoto = photo('sifflows', 0.5, 0.45, 'context: lava flows on the northern flank of Sif Mons (the reported change lies on the west side) · Magellan · NASA/JPL (PIA00471)', 1.08, 0.015, (t) => {
  topScrim();
  head('2024: fresh flows at Sif Mons and Niobe Planitia?', 640, 112, ease(t, 0.3, 1.2), 24, ink, 'center');
});
function lookAngle(t: number, g: number) {
  // Schematic after the Magellan cycle 1/3 comparisons: both passes looked left, cycle 3 from a
  // steeper (smaller incidence) angle, and the later images of the same flows are brighter.
  venusBg(g, 0.5);
  const gy = 560;
  c.fillStyle = grad(0, gy - 140, 0, 300, ['#873f40', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, gy);
  c.lineTo(400, gy);
  c.lineTo(620, gy - 140);
  c.lineTo(860, gy - 140);
  c.lineTo(860, H + 40);
  c.lineTo(-40, H + 40);
  c.fill();
  const hit: [number, number] = [510, gy - 70];
  const views: [number, number, string, string][] = [
    [90, 170, 'cycle 1 · 1990–91|looking left', '#c7c9ff'],
    [330, 150, 'cycle 3 · 1992–93|looking left, steeper', '#ffd9c9'],
  ];
  views.forEach(([x, y, s, col], i) => {
    const a = i === 0 ? ease(t, 0.3, 1) : ease(t, 1.2, 2);
    c.globalAlpha = a;
    for (let j = 0; j < 2; j++) {
      const p = (t * 0.6 + i * 0.5 + j / 2) % 1;
      dot(mix(x, hit[0], p), mix(y, hit[1], p), 6, col);
    }
    line([[x, y], hit], col + 'aa', 3);
    c.fillStyle = '#e9e2d6';
    c.fillRect(x - 30, y - 13, 60, 26);
    c.fillStyle = '#3b3c9a';
    c.fillRect(x - 86, y - 6, 50, 12);
    c.fillRect(x + 36, y - 6, 50, 12);
    c.globalAlpha = 1;
    const [l1, l2] = s.split('|');
    // cycle 1 labels sit above-left of its craft, cycle 3 labels to the right of its solar panel
    const lx = i ? x + 104 : x - 40,
      ly = i ? y + 2 : y - 58;
    label(l1, lx, ly, a, 20, ink);
    label(l2, lx, ly + 26, a, 20, muted);
  });
  ring(hit[0], hit[1], 40, ease(t, 1.5, 2.3), coral, 3);
  // The same patch as each cycle recorded it: real Magellan radar of the Sif Mons flows.
  [['cycle 1 (simulated)', 0.55], ['cycle 3: brighter (simulated)', 1.25]].forEach(([s, gain], i) => {
    const a = i === 0 ? ease(t, 0.6, 1.4) : ease(t, 1.6, 2.4);
    if (a <= 0) return;
    const bx = 920,
      by = 170 + i * 220;
    c.save();
    c.globalAlpha = a;
    c.beginPath();
    c.rect(bx, by, 180, 180);
    c.clip();
    c.filter = `brightness(${gain})`;
    c.drawImage(P.sifflows, P.sifflows.width * 0.42, P.sifflows.height * 0.4, P.sifflows.width * 0.18, P.sifflows.width * 0.18, bx, by, 180, 180);
    c.filter = 'none';
    c.restore();
    c.strokeStyle = `rgba(201,185,221,${0.8 * a})`;
    c.lineWidth = 2;
    c.strokeRect(bx, by, 180, 180);
    label(String(s), bx - 16, by + 100, a, 22, i ? blush : muted, 'right');
  });
  head('same ground, different brightness', 640, 584, on(t, 'different viewing angles', 1), 24, blush, 'center');
  head('the debate is still open', 640, 112, on(t, 'debate', 1), 24, ink, 'center', 'title');
  label('simulated contrast:', 1010, 604, ease(t, 1.6, 2.4), 18, muted, 'center');
  label('one radar image, two brightnesses', 1010, 628, ease(t, 1.6, 2.4), 18, muted, 'center');
  tag('schematic · patches: one Magellan radar image of the Sif Mons flows, brightness adjusted · NASA/JPL');
}
// ── 21 A tunnel under Nyx Mons ─────────────────────────────────────────────
function globeOrange(t: number, g: number) {
  black();
  stars(g, 60, 71, 0.2);
  soft(P.globe, 760, 370, 660, 660, 1.0 + 0.02 * t, 0.5, 0.5, true);
  head('February 2026', 104, 300, ease(t, 0.3, 1.2), 36, ink, 'left', 'title');
  head('University of Trento', 106, 344, on(t, 'trento', 1), 22, muted);
  head('new findings in old Magellan data', 106, 384, on(t, 'same old', 1), 22, blush);
  tag('Magellan radar globe · NASA/JPL (PIA00104)');
}
function pitPlan(t: number, g: number) {
  // Schematic plan view: a volcano's flank with a collapse pit about a kilometre wide.
  venusBg(g, 0.6);
  const cx = 640,
    cy = 380;
  for (let i = 12; i > 0; i--) {
    c.fillStyle = `rgba(${135 + i * 6},${63 + i * 4},${64 + i * 3},1)`;
    c.beginPath();
    c.ellipse(cx + 260, cy - 20, i * 46, i * 34, -0.2, 0, tau);
    c.fill();
  }
  const pit = on(t, 'a pit', 1);
  c.fillStyle = '#0d0a1e';
  c.beginPath();
  c.ellipse(cx - 60, cy + 40, 46 * pit, 40 * pit, 0, 0, tau);
  c.fill();
  ring(cx - 60, cy + 40, 70, pit);
  line([[cx - 106, cy + 110], [cx - 14, cy + 110]], `rgba(255,225,207,${pit})`, 3);
  label('~1 km', cx - 60, cy + 140, pit, 22, measured(t, 'a kilometer wide'), 'center');
  label('western flank of Nyx Mons', cx + 260, cy - 240, ease(t, 0.3, 1.2), 22, ink, 'center');
  tag('schematic plan view');
}
function tubeSection(t: number, g: number) {
  // Schematic cross-section after Carrer, Diana & Bruzzone (Nature Communications, 2026).
  venusBg(g, 0.5);
  const gy = 200,
    sc = 0.95; // px per metre
  c.fillStyle = grad(0, gy, 0, 520, ['#873f40', '#2e1d2d']);
  c.fillRect(-40, gy, W + 80, H);
  for (let i = 0; i < 7; i++) line([[-40, gy + 30 + i * 22], [W + 40, gy + 34 + i * 22 + 5 * Math.sin(i + g * 0.2)]], '#63374a', 2);
  const roof = 150 * sc,
    voidH = 375 * sc * 0.9;
  c.fillStyle = '#0d0a1e';
  c.beginPath();
  c.ellipse(640, gy + roof + voidH / 2, 420, voidH / 2, 0, 0, tau);
  c.fill();
  c.fillStyle = '#0d0a1e';
  c.fillRect(560, gy - 2, 160, roof + 10);
  // light falling through the skylight, and dust drifting down it
  const shaft = c.createLinearGradient(0, gy, 0, gy + roof + voidH);
  shaft.addColorStop(0, '#f0a58a55');
  shaft.addColorStop(1, '#f0a58a00');
  c.fillStyle = shaft;
  c.beginPath();
  c.moveTo(560, gy);
  c.lineTo(720, gy);
  c.lineTo(780, gy + roof + voidH);
  c.lineTo(500, gy + roof + voidH);
  c.fill();
  for (let i = 0; i < 40; i++) {
    const p = (t * 0.08 + hash(i)) % 1;
    c.globalAlpha = 0.6 * Math.sin(p * Math.PI);
    dot(560 + 160 * hash(i + 3) + 30 * Math.sin(g + i), gy + p * (roof + voidH), 1.5 + 1.5 * hash(i + 5), '#ffe1cf');
  }
  c.globalAlpha = 1;
  c.fillStyle = '#63374a';
  c.beginPath();
  c.moveTo(500, gy + roof + voidH);
  c.quadraticCurveTo(640, gy + roof + voidH - 90, 780, gy + roof + voidH);
  c.fill();
  // dimension marks grow on their words
  const r1 = on(t, '150 meters', 1),
    r2 = on(t, '375 meters', 1);
  line([[150, gy], [150, gy + roof * r1]], `rgba(255,225,207,${r1})`, 4);
  numHead(['roof ≥ ', '150 m', ''], 170, gy + roof / 2 + 8, r1, 26, 'left', spoken(t, '150 meters'), ink, 'sans', true);
  line([[150, gy + roof], [150, gy + roof + voidH * r2]], `rgba(255,225,207,${r2})`, 4);
  numHead(['empty ≥ ', '375 m', ''], 170, gy + roof + voidH / 2, r2, 26, 'left', spoken(t, '375 meters'), ink, 'sans', true);
  // Eiffel Tower for scale (330 m), rising into place
  const e = on(t, 'deep', 1.5);
  c.globalAlpha = e * 0.85;
  const ex = 830,
    eb = gy + roof + voidH / 2 + (voidH / 2) * Math.sqrt(1 - ((ex - 640) / 420) ** 2) - 8,
    eh = 330 * sc * 0.9 * e;
  c.fillStyle = '#c9b9dd';
  c.beginPath();
  c.moveTo(ex - 40, eb);
  c.lineTo(ex - 4, eb - eh);
  c.lineTo(ex + 4, eb - eh);
  c.lineTo(ex + 40, eb);
  c.closePath();
  c.fill();
  c.globalAlpha = 1;
  label('Eiffel Tower, 330 m', ex, eb - eh - 16, e, 20, muted, 'center');
  head('a hole in the roof of a buried lava tube', 640, 130, on(t, 'a hole in the roof', 1), 26, ink, 'center');
  tag('schematic after Carrer et al., Nature Comms 2026');
}
function tubeExtent(t: number, g: number) {
  // Real Magellan radar of the Nyx Mons region, pushing in; the measured stretch and the possible
  // extent are drawn over it as a schematic (the tube's exact track is not mapped here).
  black();
  framed(P.nyx, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.018 * t, 0.42, 0.5);
  c.fillStyle = '#0d0a1e70';
  c.fillRect(-40, -40, W + 80, H + 80);
  topScrim(240);
  const y = 400;
  const m = ease(t, 0.3, 1.4);
  lensGlow(620, y, 120, '#ffe1cf', 0.35 * m);
  line([[mix(620, 540, m), y], [mix(620, 700, m), y]], '#ffe1cf', 12);
  const pit = ease(t, 0.6, 1.6);
  c.fillStyle = '#0d0a1e';
  c.beginPath();
  c.ellipse(620, y, 16 * pit, 12 * pit, 0, 0, tau);
  c.fill();
  ring(620, y, 34 + 4 * Math.sin(t * 3), pit, coral, 3);
  pill('measured: a short stretch', 620, y - 54, ease(t, 0.5, 1.3), 22);
  const k = on(t, 'tens of kilometers', 3);
  c.setLineDash([16, 12]);
  line([[700, y], [mix(700, 1180, k), y + 30 * k]], '#f0878f', 7);
  line([[540, y], [mix(540, 100, k), y - 40 * k]], '#f0878f', 7);
  c.setLineDash([]);
  pill('possible: tens of kilometres', 640, y + 96, k, 24, blush);
  head('the first lava tube found on Venus?', 640, 112, on(t, 'first lava tube', 1), 30, ink, 'center', 'title');
  tag('Nyx Mons region, Magellan radar mosaic (left-look) · USGS/NASA/JPL · tube extent schematic');
}

// ── 22 The night side glows ────────────────────────────────────────────────
function wispr(key: string, cap: string, x = 640, y = 360, w = 760, h = 640, extra?: (t: number) => void, zoom = 1.0, fy = 0.5) {
  return (t: number, g: number) => {
    black();
    stars(g, 50, 81, 0.2);
    soft(P[key], x, y, w, h, zoom + 0.012 * t, 0.5, fy);
    if (extra) extra(t);
    caption(cap, t);
  };
}
const wisprFirst = wispr('wispr3', 'Parker Solar Probe WISPR · night side of Venus, 11 July 2020 · NASA/APL/NRL', 640, 360, 700, 700, (t) => {
  head('Parker Solar Probe', 104, 140, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  head('flying past on its way to the Sun', 106, 184, ease(t, 0.6, 1.4), 20, muted);
});
const wisprSecond = wispr('wispr4', 'WISPR · night side, 20 February 2021 · NASA/APL/NRL · monochrome, tinted', 640, 380, 880, 554, (t) => {
  head('the surface itself, glowing', 640, 112, on(t, 'the surface itself', 1), 28, ink, 'center', 'title');
}, 1.0, 0.5);
function glowDiagram(t: number, g: number) {
  venusBg(g, 1.4);
  const gy = 560;
  c.fillStyle = grad(0, gy, 0, 160, ['#c46d65', '#873f40']);
  c.fillRect(-40, gy, W + 80, 200);
  lensGlow(640, gy, 640, '#ff5a3a', 0.6 * ease(t, 0.3, 2));
  c.fillStyle = '#f0e0b014';
  c.fillRect(-40, 180, W + 80, 160);
  head('clouds', 104, 260, 1, 18, muted);
  for (let i = 0; i < 12; i++) {
    const x = 120 + i * 95,
      p = (t * 0.35 + hash(i)) % 1;
    c.globalAlpha = 0.7 * (1 - p);
    line([[x, gy], [x + 20, mix(gy, 80, p)]], '#ff8a6a', 3);
  }
  c.globalAlpha = 1;
  head('so hot it glows in deep red light', 640, 470, ease(t, 0.5, 1.4), 26, ink, 'center');
  head('like iron from a forge', 640, 510, on(t, 'iron from a forge', 1), 22, blush, 'center');
  head('and the glow leaks through the clouds', 640, 130, on(t, 'leaks through', 1), 22, ink, 'center');
  tag('schematic');
}
const wisprLabels = wispr('wispr3', 'WISPR, July 2020 · NASA/APL/NRL', 600, 360, 700, 700, (t) => {
  head('darker = cooler highlands', 1176, 300, on(t, 'dark patches', 1), 24, ink, 'right');
  head('brighter = hotter lowlands', 1176, 350, on(t, 'bright patches', 1), 24, blush, 'right');
});
function wisprPair(t: number, g: number) {
  black();
  stars(g, 50, 91, 0.2);
  soft(P.wispr4, 360, 350, 560, 400, 1.0 + 0.01 * t, 0.45, 0.45);
  soft(P.globeGrey, 940, 350, 440, 440, 1.02 + 0.01 * t, 0.5, 0.5, true);
  label('glow in visible light · Parker', 360, 590, 1, 20, ink, 'center');
  label('radar map · Magellan', 940, 590, 1, 20, ink, 'center');
  head('the ground of Venus, seen from space in visible light', 640, 112, on(t, 'for the first time', 1), 24, blush, 'center');
  tag('NASA/APL/NRL · NASA/JPL (PIA00478)');
}
// ── 23 A gas that should not be there ──────────────────────────────────────
function phosphine(t: number, g: number) {
  venusBg(g, 0.5);
  const cx = 440,
    cy = 340,
    s = 1 + 0.03 * Math.sin(g * 0.6);
  const rot = g * 0.4;
  const Hs = [0, 1, 2].map((i) => {
    const a = rot + (i * tau) / 3;
    return [cx + Math.cos(a) * 150 * s, cy + 110 + Math.sin(a) * 50 * s] as [number, number];
  });
  for (const [x, y] of Hs) line([[cx, cy], [x, y]], '#c9b9dd', 8);
  sphere(cx, cy, 90, ['#ffe8d6', '#f0a58a', '#873f40', '#2e1d2d']);
  for (const [x, y] of Hs) sphere(x, y, 44, ['#ffffff', '#e9e2d6', '#8a7a9a', '#2e1d2d']);
  text('P', cx, cy + 18, 54, plateInk, 'center', 'title');
  label('phosphine, PH₃', cx, 590, 1, 26, ink, 'center');
  numHead(['~', '20', ' parts per billion'], 820, 300, on(t, 'twenty parts per billion', 1), 34, 'left', spoken(t, 'twenty parts per billion'), ink, 'title');
  head('reported September 2020', 822, 344, ease(t, 0.5, 1.4), 20, muted);
  head('JCMT (Hawaii) · ALMA (Chile)', 822, 384, on(t, 'hawaii', 1), 20, muted);
  head('on Earth: microbes and industry', 822, 464, on(t, 'microbes', 1), 22, blush);
  tag('molecule schematic');
}
function ppbChart(t: number, g: number) {
  // 2020 claim (~20 ppb); SOFIA 2022 upper limit (0.8 ppb, "less than one"), probing higher up
  // (about 75–110 km); 2023 reanalysis of the same SOFIA data by the original team: ~3 ppb candidate.
  venusBg(g, 0.4);
  const x0 = 240,
    y0 = 510,
    sy = 17;
  for (const v of [0, 5, 10, 15, 20]) {
    line([[x0, y0 - v * sy], [1100, y0 - v * sy]], v ? '#c9b9dd22' : '#c9b9dd88', v ? 1 : 2);
    label(v + ' ppb', x0 - 14, y0 - v * sy + 6, 1, 18, muted, 'right');
  }
  const bars: [string, number, string, string][] = [
    ['2020 · JCMT + ALMA', 20, 'reported, cloud level', ''],
    ['2022 · SOFIA', 0.8, 'upper limit, higher up', 'sofia'],
    ['2023 · reanalysis of SOFIA', 3, 'candidate, disputed', 'defended'],
  ];
  bars.forEach(([n, v, note, ph], i) => {
    const a = i === 0 ? ease(t, 0.2, 1) : on(t, ph, 1);
    const x = x0 + 140 + i * 300;
    if (i === 1) {
      c.fillStyle = `rgba(201,185,221,${0.35 * a})`;
      c.fillRect(x - 50, y0 - v * sy * a, 100, v * sy * a);
      c.setLineDash([6, 5]);
      line([[x - 64, y0 - v * sy], [x + 64, y0 - v * sy]], `rgba(255,225,207,${a})`, 2);
      c.setLineDash([]);
      numHead(['', '< 1 ppb', ''], x, y0 - 40, a, 28, 'center', spoken(t, 'less than one part'), ink, 'title', true);
      label('(upper limit 0.8, at 75–110 km)', x, y0 - 78, a, 18, muted, 'center');
    } else {
      c.fillStyle = grad(x, y0 - v * sy, 0, v * sy, ['#f0878f', '#63374a']);
      c.globalAlpha = i === 2 ? 0.75 : 1;
      c.fillRect(x - 50, y0 - v * sy * a, 100, v * sy * a);
      c.globalAlpha = 1;
      label(i === 2 ? '~3 ppb' : '~20 ppb', x, y0 - v * sy * a - 16, a, 26, ink, 'center', 'title');
    }
    label(n, x, y0 + 30, a, 18, muted, 'center');
    label(note, x, y0 + 54, a, 18, muted, 'center');
  });
  head('the doubts arrived', 640, 112, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
  tag('data chart · Greaves et al. 2020 · Cordiner et al. 2022 · Greaves et al. 2023');
}
function disputed(t: number, g: number) {
  black();
  stars(g, 60, 101, 0.2);
  soft(P.globeN, 640, 380, 560, 560, 1.0 + 0.012 * t, 0.5, 0.5, true);
  const a = on(t, 'none of it', 1);
  c.save();
  c.translate(640, 380);
  c.rotate(-0.12);
  c.globalAlpha = a;
  c.fillStyle = '#0d0a1eb0';
  c.fillRect(-260, -60, 520, 120);
  c.strokeStyle = coral;
  c.lineWidth = 6;
  c.strokeRect(-260, -60, 520, 120);
  text('DISPUTED', 0, 22, 64, coral, 'center', 'caps');
  c.restore();
  head('phosphine and ammonia: not confirmed', 640, 112, on(t, 'none of it', 1), 24, ink, 'center');
  tag('Magellan hemispheric view centred on the north pole, false colour · NASA/JPL/USGS (PIA00007)');
}
// ── 24 Life in the clouds? ─────────────────────────────────────────────────
function tempProfile(t: number, g: number) {
  // Temperature with height, VIRA reference atmosphere (Seiff et al. 1985): about 77 °C and
  // ~1 bar at 50 km; about 29 °C and ~0.5 bar at 55 km.
  venusBg(g, 0.6);
  const prof: [number, number][] = [[0, 462], [5, 423], [10, 385], [15, 348], [20, 308], [25, 266], [30, 224], [35, 181], [40, 144], [45, 112], [50, 77], [55, 29], [60, -10], [65, -30], [70, -43]];
  const x0 = 300,
    x1 = 1100,
    top = 160,
    bot = 550;
  const X = (c0: number) => mix(x0, x1, (c0 + 60) / 540),
    Y = (km: number) => mix(bot, top, km / 70);
  for (let v = 0; v <= 70; v += 10) {
    line([[x0, Y(v)], [x1, Y(v)]], '#c9b9dd18', 1);
    label(v + ' km', x0 - 14, Y(v) + 6, 1, 18, muted, 'right');
  }
  for (const tc of [0, 100, 200, 300, 400]) label(tc + ' °C', X(tc), bot + 28, 1, 18, muted, 'center');
  const k = ease(t, 0.3, 3);
  const pts = prof.filter(([km]) => km <= 70 * k + 0.1).map(([km, tc]) => [X(tc), Y(km)] as [number, number]);
  line(pts, '#ffd9c9', 4);
  const p50 = on(t, 'fifty kilometres', 0.8),
    p55 = on(t, 'fiftyfive kilometres', 0.8);
  if (p50 > 0) {
    ring(X(77), Y(50), 16, p50, coral, 3);
    line([[X(77) + 16, Y(50) + 4], [690, Y(50) + 24]], `rgba(240,135,143,${p50})`, 1.5);
    numHead(['', '50 km', ': air pressure ~1 bar, like sea level'], 700, Y(50) + 30, p50, 20, 'left', spoken(t, 'fifty kilometres'), ink, 'sans', true);
    label('but still ~77 °C', 700, Y(50) + 56, p50, 18, muted);
  }
  if (p55 > 0) {
    ring(X(29), Y(55), 16, p55, coral, 3);
    line([[X(29) + 16, Y(55) - 4], [690, Y(55) - 30]], `rgba(240,135,143,${p55})`, 1.5);
    numHead(['', '55 km', ': a mild ~30 °C'], 700, Y(55) - 30, p55, 20, 'left', spoken(t, 'fiftyfive kilometres') || spoken(t, 'thirty degrees'), ink, 'sans', true);
  }
  head('temperature with height', 640, 112, ease(t, 0.2, 1), 24, ink, 'center');
  tag('data chart · VIRA reference atmosphere (Seiff et al. 1985)');
}
function acidDrop(t: number, g: number) {
  venusBg(g, 0.6);
  for (let i = 0; i < 26; i++) {
    const x = hash(i) * W,
      y = ((hash(i + 3) * H + g * 10 * (0.5 + hash(i + 8))) % (H + 100)) - 50,
      r = 10 + 34 * hash(i + 5);
    if (y > 230 && y < 490) continue;
    sphere(x, y, r, ['#fff8f0', '#e9e2d6', '#8a7a9a', '#2e1d2d']);
  }
  c.fillStyle = '#0d0a1ecc';
  c.fillRect(-40, 250, W + 80, 220);
  head('droplets of concentrated sulfuric acid', 640, 330, ease(t, 0.3, 1.2), 30, ink, 'center', 'title');
  head('far drier than anywhere life is known to survive', 640, 380, on(t, 'far drier', 1), 22, blush, 'center');
  head('no one has found life there', 640, 430, on(t, 'no one has', 1), 22, ink, 'center');
  tag('schematic');
}
function abstractCard(t: number, g: number) {
  // The 2026 study, in the film's own grammar: Earth rock thrown into space, carried to Venus,
  // burning up in the cloud layer. A model, not a detection.
  venusBg(g, 0.4);
  stars(g, 60, 91, 0.3);
  globe('earth', 220, 380, 120, { lon: g * 0.05 });
  globe('venus', 1010, 380, 170, { lon: g * 0.03 });
  const band = ease(t, 0.5, 1.5);
  c.strokeStyle = `rgba(240,224,176,${0.35 * band})`;
  c.lineWidth = 18;
  c.beginPath();
  c.arc(1010, 380, 186, 0, tau);
  c.stroke();
  const arcPt = (u: number) => [mix(340, 830, u), 380 - 190 * Math.sin(Math.PI * u)] as [number, number];
  c.setLineDash([8, 10]);
  line(path(arcPt, 40), '#c9b9dd66', 2);
  c.setLineDash([]);
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.22 + i / 3) % 1;
    const [mx, my] = arcPt(p);
    lensGlow(mx, my, 30 + 30 * p, p > 0.85 ? '#ff9a7a' : '#ffe1cf', 0.8);
    dot(mx, my, 5, '#ffe1cf');
  }
  head('“Life on Venus?” headlines, spring 2026', 640, 112, ease(t, 0.2, 1), 28, ink, 'center', 'title');
  head('source: Guinan et al., JGR Planets (March 2026) · LPSC 2026 abstract', 640, 156, on(t, 'modelling study', 1), 20, muted, 'center');
  label('Earth', 220, 540, ease(t, 0.3, 1), 22, ink, 'center');
  label('Venus’s cloud layer', 1010, 600, band, 22, ink, 'center');
  label('microbes inside meteorites (modelled)', 585, 160 + 70, on(t, 'meteorites', 1), 20, blush, 'center');
  pill('an idea worth testing · not a discovery', 640, 610, on(t, 'worth testing', 1), 26, ink);
  tag('schematic · globes: artist’s impression');
}
// ── 25 Going back ──────────────────────────────────────────────────────────
function davinci(t: number) {
  black();
  framed(P.alpha, W / 2, 470, W + 80, 520, 1.05 + 0.012 * t, 0.5, 0.45);
  const sky = c.createLinearGradient(0, -40, 0, 300);
  sky.addColorStop(0, '#2e1d2d');
  sky.addColorStop(1, '#2e1d2d00');
  c.fillStyle = sky;
  c.fillRect(-40, -40, W + 80, 380);
  const k = ease(t, 0.3, 9);
  const y = mix(100, 330, k);
  sphere(900, y, 38, ['#fff4ea', '#c9b6d8', '#3b3c9a', '#120f2c']);
  lensGlow(900, y, 80, '#ffe1cf', 0.4);
  head('NASA DAVINCI · launch planned around 2030', 104, 112, ease(t, 0.3, 1.2), 26, ink, 'left', 'title');
  head('tasting the air on the way down', 106, 156, on(t, 'tasting the air', 1), 20, muted);
  head('photographing Alpha Regio’s highlands', 106, 192, on(t, 'photographing', 1), 20, blush);
  caption('probe schematic over Alpha Regio · Magellan 3-D view · NASA/JPL (PIA00481)', t);
}
function missions(t: number, g: number) {
  venusBg(g, 0.5);
  const cards: [string, string, string, string, string][] = [
    ['DAVINCI', 'NASA', 'descent probe', 'target: Dec 2030', 'davinci'],
    ['VERITAS', 'NASA', 'radar orbiter', 'target: Nov 2032', 'veritas'],
    ['EnVision', 'ESA', 'radar orbiter', 'target: Nov 2031', 'envision'],
    ['Venus Orbiter Mission', 'ISRO, India', 'orbiter', 'target: ~2028', 'india'],
  ];
  cards.forEach(([n, a, kind, when, ph], i) => {
    const al = i === 0 ? ease(t, 0.2, 1) : on(t, ph, 0.8);
    const x = 220 + i * 280,
      y = 350;
    c.globalAlpha = al;
    c.fillStyle = grad(x - 125, y - 160, 0, 340, ['#3b2440', '#140c1c']);
    c.fillRect(x - 125, y - 160, 250, 340);
    globe('venus', x, y - 60, 66, { lon: g * 0.05 + i });
    c.globalAlpha = 1;
    label(n, x, y + 50, al, n.length > 12 ? 18 : 24, ink, 'center', 'title');
    label(a, x, y + 82, al, 18, muted, 'center');
    label(kind, x, y + 108, al, 18, blush, 'center');
    label(when, x, y + 140, al, 18, ink, 'center');
  });
  head('sharper radar maps of the whole surface', 640, 112, on(t, 'far sharper radar', 1), 24, ink, 'center');
  tag('globes: artist’s impression · targets as of late 2026');
}
function budget(t: number, g: number) {
  // Two budget requests as cards that slide in, and a timeline whose "today" marker moves
  // toward the end of the stopgap, over DAVINCI's target, Alpha Regio.
  black();
  framed(P.alpha, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.012 * t, 0.5, 0.5);
  c.fillStyle = '#0d0a1ea8';
  c.fillRect(-40, -40, W + 80, H + 80);
  void g;
  const rows: [string, string, string, string, string][] = [
    ['FY2026 request', 'proposed cancelling|NASA’s Venus missions', 'Congress funded them', '2026', 'congress saved'],
    ['FY2027 request', 'proposed cancelling them again,|and NASA’s part in EnVision', 'not yet decided', '2027', 'not yet settled'],
  ];
  rows.forEach(([a, b, d, ph, ph2], i) => {
    const al = on(t, ph, 1);
    if (al <= 0) return;
    const x = 100 + i * 560 + 60 * (1 - al),
      y = 150;
    c.globalAlpha = al;
    c.fillStyle = grad(x, y, 0, 290, ['#3b2440', '#140c1c']);
    c.fillRect(x, y, 520, 290);
    c.fillStyle = i ? '#c9b9dd' : '#f0878f';
    c.fillRect(x, y, 8, 290);
    c.globalAlpha = 1;
    label(a, x + 36, y + 56, al, 30, ink, 'left', 'title');
    const [b1, b2] = b.split('|');
    label(b1, x + 36, y + 110, al, 22, coral);
    label(b2, x + 36, y + 142, al, 22, coral);
    const done = on(t, ph2, 1);
    label('→ ' + d, x + 36, y + 230, done, 26, i === 0 ? blush : ink);
    if (i === 0 && done > 0) {
      // the cancellation struck through once Congress funds the missions
      const sk = ease(t, cue(ph2), cue(ph2) + 0.8);
      line([[x + 32, y + 104], [x + 32 + 260 * sk, y + 104]], `rgba(240,135,143,${0.9 * al})`, 3);
      line([[x + 32, y + 136], [x + 32 + 250 * sk, y + 136]], `rgba(240,135,143,${0.9 * al})`, 3);
    }
  });
  const x0 = 160,
    x1 = 1120,
    ty = 520;
  line([[x0, ty], [x1, ty]], '#c9b9dd66', 3);
  const X = (m: number) => mix(x0, x1, m / 18); // months from Jan 2026
  for (const [m, s] of [[0, 'Jan 2026'], [12, 'Jan 2027']] as [number, string][]) {
    dot(X(m), ty, 7, '#ffe1cf');
    label(s, X(m), ty + 36, 1, 20, muted, 'center');
  }
  const sg = on(t, 'not yet settled', 1);
  c.fillStyle = `rgba(240,135,143,${0.35 * sg})`;
  c.fillRect(X(11.6), ty - 10, (X(14.6) - X(11.6)) * sg, 20);
  label('stopgap to 19 March 2027', X(14.6), ty - 22, sg, 20, muted, 'right');
  const now = X(11.6) * ease(t, 0.3, 4) + X(0) * (1 - ease(t, 0.3, 4));
  lensGlow(now, ty, 30, '#ffe1cf', 0.8);
  dot(now, ty, 6, '#ffe1cf');
  tag('data chart · NASA budget requests FY2026, FY2027 · US stopgap, Dec 2026 · behind: Alpha Regio, Magellan 3-D view · NASA/JPL (PIA00481)');
}
// ── 26 Minute one hundred and twenty-seven ─────────────────────────────────
function signalNoise(t: number, g: number) {
  venusBg(g, 0.6);
  const x0 = 100,
    x1 = 1180,
    y = 360;
  const noise = ease(t, 0.3, 2.5),
    gone = on(t, 'it stops', 0.4);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 500; i++) {
    const u = i / 500;
    const sig = 60 * Math.sin(u * 60 + g * 6) * (1 - gone);
    const nz = 90 * noise * (hash(i + Math.floor(g * 24) * 7) - 0.5) * (1 - gone);
    pts.push([mix(x0, x1, u), y - sig * (1 - noise) - nz]);
  }
  line(pts, '#ffd9c9', 2.5);
  head('reception ends · minute 127', 640, 560, gone, 30, ink, 'center', 'title');
  tag('illustrative trace · schematic');
}
function lastStripes(t: number) {
  black();
  strip(P.v13b, 380, 304 * 1.5, 0.3 + 0.012 * t);
  const sx = ((t * 0.08) % 1) * (W + 80) - 40;
  c.fillStyle = '#0d0a1e99';
  c.fillRect(sx, -40, W + 80, H + 80);
  line([[sx, -40], [sx, H + 40]], '#ffe1cf', 2);
  head('perhaps still sending stripes to no one', 640, 112, on(t, 'to no one', 1), 26, ink, 'center');
  head('when it finally failed is unknown', 640, 590, on(t, 'no one knows', 1), 22, blush, 'center');
  tag('Venera 13, camera B · USSR Academy of Sciences / NSSDCA');
}
const openQuestion = photo('maat2', 0.5, 0.4, 'Maat Mons, 3-D view from radar, height exaggerated · NASA/JPL (PIA00106)', 1.04, 0.012, (t) => {
  topScrim();
  head('is the ground of Venus still moving today?', 640, 116, on(t, 'is the ground', 1), 32, ink, 'center', 'title');
});

// ── 27 The next mystery ────────────────────────────────────────────────────
function titanTease(t: number, g: number) {
  // Huygens' own frame of Titan's surface, full bleed, pushing slowly down toward the stones.
  black();
  framed(T.huygens, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.012 * t, 0.5, 0.3 + 0.014 * t);
  const side = c.createLinearGradient(0, 0, 700, 0);
  side.addColorStop(0, '#0d0a1ec8');
  side.addColorStop(1, '#0d0a1e00');
  c.fillStyle = side;
  c.fillRect(-40, -40, 740, H + 80);
  head('Next', 104, 300, ease(t, 0.6, 1.6), 22, muted, 'left', 'caps');
  head('The Only Photos Ever Taken', 104, 360, ease(t, 1, 2.2), 34, ink, 'left', 'title');
  head('on Titan’s Surface', 104, 404, ease(t, 1.2, 2.4), 34, ink, 'left', 'title');
  tag('Huygens on Titan, 14 January 2005 · ESA/NASA/JPL/University of Arizona (PIA07232)', 1);
  void g;
}
function credits(t: number) {
  black();
  framed(P.latona, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef2', '#0d0a1ec0', '#0d0a1e60']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Venera 9, 10, 13, 14 surface frames · USSR Academy of Sciences (IPPI/IKI) via NASA NSSDCA',
    'Magellan radar · NASA/JPL, USGS · Nyx Mons mosaic: USGS Astrogeology (Magellan left-look)',
    'Idunn: NASA/JPL-Caltech/ESA · Mariner 10: NASA/JPL-Caltech, Kevin M. Gill',
    'SDO (AIA, HMI) transit footage and Magellan globe · NASA Goddard Scientific Visualization Studio',
    'Parker Solar Probe WISPR · NASA/APL/NRL · Huygens · ESA/NASA/JPL/University of Arizona',
    'Landers, gauges, vent change, lava tube, maps and probe descent are schematic',
    'Facts: Siddiqi (NASA History), D. P. Mitchell, NSSDCA, Seiff 1985, Nature Comms 2026, Science 2023',
  ];
  head('The Last Photos From the Surface of Venus', 104, 180, ease(t, 0.2, 0.8), 38, ink, 'left', 'title');
  rows.forEach((r, i) => head(r, 106, 240 + i * 42, ease(t, 0.5 + i * 0.3, 1.2 + i * 0.3), 18, muted));
  head('Mysteries of the Sky', 106, 560, ease(t, 2, 3), 20, lilac, 'left', 'caps');
  tag('background: Latona Corona, Magellan 3-D view · NASA/JPL (PIA00268)');
}
function numHead(parts: [string, string, string], x: number, y: number, a: number, size: number, align: CanvasTextAlign, lit: boolean, color = ink, style: 'sans' | 'title' = 'sans', attached = false) {
  const k = a * clearing();
  if (k <= 0.01) return;
  const draw = () => {
    const px = size < 26 ? Math.round(size * 1.15) : size;
    c.save();
    c.font = style === 'title' ? px + 'px Georgia, serif' : '500 ' + px + 'px "Helvetica Neue", Arial, sans-serif';
    const ws = parts.map((p) => c.measureText(p).width),
      total = ws[0] + ws[1] + ws[2];
    c.restore();
    let left = align === 'left' ? x : align === 'center' ? x - total / 2 : x - total;
    left = Math.min(Math.max(left, 104), W - 104 - total);
    const yy = Math.min(Math.max(y, 84 + size), H - 84);
    c.save();
    c.globalAlpha *= Math.min(1, k);
    c.shadowColor = 'rgba(13,10,30,0.9)';
    c.shadowBlur = 14;
    text(parts[0], left, yy, size, color, 'left', style);
    text(parts[1], left + ws[0], yy, size, lit ? lime : color, 'left', style);
    text(parts[2], left + ws[0] + ws[1], yy, size, color, 'left', style);
    c.restore();
  };
  if (attached) draw();
  else hud(draw);
}
const spoken = (t: number, phrase: string) => t >= cue(phrase) - 0.2 && t < cue(phrase) + 1.8;
/** A photo window with a soft oval edge instead of a hard box, for photos over the dusk backdrop. */
const softCanvas = document.createElement('canvas');
softCanvas.width = W;
softCanvas.height = H;
function soft(img: HTMLCanvasElement, cx: number, cy: number, w: number, h: number, zoom: number, fx = 0.5, fy = 0.5, round = false) {
  const x = softCanvas.getContext('2d')!;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'source-over';
  x.clearRect(0, 0, W, H);
  const s = Math.max(w / img.width, h / img.height) * zoom,
    iw = img.width * s,
    ih = img.height * s;
  const ix = Math.min(cx - w / 2, Math.max(cx + w / 2 - iw, cx - fx * iw)),
    iy = Math.min(cy - h / 2, Math.max(cy + h / 2 - ih, cy - fy * ih));
  x.drawImage(img, ix, iy, iw, ih);
  x.globalCompositeOperation = 'destination-in';
  const r = Math.max(w, h) / 2;
  const m = x.createRadialGradient(cx, cy, r * (round ? 0.82 : 0.6), cx, cy, r * (round ? 0.99 : 1.0));
  m.addColorStop(0, '#000');
  m.addColorStop(1, '#0000');
  x.save();
  x.translate(cx, cy);
  x.scale(round ? 1 : w / Math.max(w, h), round ? 1 : h / Math.max(w, h));
  x.translate(-cx, -cy);
  x.fillStyle = m;
  x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  x.restore();
  c.drawImage(softCanvas, 0, 0);
}
function flashCook(t: number, g: number) {
  venusBg(g, 1.6);
  const gy = 600;
  c.fillStyle = grad(0, gy, 0, 160, ['#c46d65', '#63374a']);
  c.fillRect(-40, gy, W + 80, 200);
  for (let i = 0; i < 16; i++) {
    const x = 380 + i * 34,
      p = (t * 0.9 + hash(i)) % 1;
    c.globalAlpha = 0.5 * (1 - p);
    line(path((u) => [x + 10 * Math.sin(u * 9 + g * 5 + i), mix(gy - 40, gy - 380, p * u)], 20), '#ff9a7a', 2);
  }
  c.globalAlpha = 1;
  lander(640, gy + 4, 1.25 + 0.04 * t, { heat: 0.5 + 0.5 * ease(t, 0, 1.6) });
  text(`${Math.round(mix(380, 464, ease(t, 0, 1.2)))} °C`, 900, 280, 64, ink, 'left', 'title');
  head('why everything that lands there dies', 104, 112, ease(t, 0.05, 0.4), 30, ink, 'left', 'title');
  tag('schematic');
}
function flashGround(t: number) {
  black();
  soft(P.landslide, 640, 380, 1000, 560, 1.06 + 0.02 * t, 0.5, 0.5);
  head('a restless ground?', 104, 112, ease(t, 0.05, 0.4), 36, ink, 'left', 'title');
  head('the same slope in 1990 and in 1991: likely a landslide', 104, 160, ease(t, 0.3, 0.9), 20, blush);
  tag('Magellan radar, Aphrodite Terra, Nov 1990 and Jul 1991 · NASA/JPL (PIA00248)');
}
function touchdown14(t: number) {
  // The mid-film re-hook: a real landscape, a lander settling at raindrop speed, and the stake.
  black();
  framed(P.sif, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.016 * t, 0.5, 0.62);
  topScrim(240);
  const k = ease(t, 0.3, 4.5);
  c.save();
  c.globalAlpha = 0.95;
  lander(740, mix(160, 520, k), 0.5);
  c.restore();
  if (k < 1) {
    c.setLineDash([5, 7]);
    line([[740, mix(160, 520, k) - 150], [740, mix(160, 520, k) - 290]], '#ffe1cf88', 2);
    c.setLineDash([]);
  }
  numHead(['lander: about ', '7.5 m/s', ''], 870, 300, ease(t, 0.3, 1.2), 22, 'left', spoken(t, 'seven and a half'), ink, 'sans', true);
  label('a large raindrop: about 9 m/s', 870, 336, on(t, 'raindrop', 1), 20, muted, 'left');
  head('the last camera to reach the ground of Venus', 104, 112, ease(t, 0.4, 1.4), 30, ink, 'left', 'title');
  head('and nothing has photographed it from the ground since', 106, 156, ease(t, 1.4, 2.4), 20, blush);
  tag('Sif Mons (illustrative terrain, not the landing site), Magellan 3-D view · NASA/JPL (PIA00108) · lander schematic');
}
function twinMap(t: number, g: number) {
  // Approximate landing sites on a drawn globe: Venera 13 (7.5°S, 303.7°E) and Venera 14
  // (13.1°S, 310.2°E), about 1,000 km apart.
  black();
  stars(g, 70, 44, 0.2);
  const R = 300 + 10 * t * 0.2,
    cx = 640,
    cy = 400;
  globe('venus', cx, cy, R, { lon: 0.2 + 0.004 * t, lat: 0.05 });
  const pt = (lat: number, lon: number) => {
    const l0 = 306 * (Math.PI / 180),
      b0 = -6 * (Math.PI / 180),
      la = lat * (Math.PI / 180),
      lo = lon * (Math.PI / 180);
    return [cx + R * Math.cos(la) * Math.sin(lo - l0), cy - R * (Math.cos(b0) * Math.sin(la) - Math.sin(b0) * Math.cos(la) * Math.cos(lo - l0))] as [number, number];
  };
  const a = pt(-7.55, 303.69),
    b = pt(-13.05, 310.19);
  const k = ease(t, 0.3, 1.2);
  lensGlow(a[0], a[1], 40, '#ffe1cf', 0.8 * k);
  dot(a[0], a[1], 6, '#ffe1cf');
  label('Venera 13', a[0] - 16, a[1] - 18, k, 22, ink, 'right');
  const kb = ease(t, 0.8, 1.6);
  lensGlow(b[0], b[1], 40, '#ffe1cf', 0.8 * kb);
  dot(b[0], b[1], 6, '#ffe1cf');
  label('Venera 14', b[0] + 16, b[1] + 30, kb, 22, ink);
  c.setLineDash([6, 6]);
  line([a, b], `rgba(255,225,207,${kb})`, 2);
  c.setLineDash([]);
  numHead(['about ', '1,000 km', ' apart'], 640, 112, kb, 26, 'center', spoken(t, 'a thousand'));
  tag('positions approximate · globe: artist’s impression');
}
function flyby13(t: number, g: number) {
  // Schematic: Venera 13's relay was the flyby bus on an open (hyperbolic) path, racing away
  // past Venus; contact lasted until the relay flew out of range (NASA 2007, p. 59).
  venusBg(g, 0.8);
  const cx = 640,
    cy = 1180,
    R = 900;
  c.fillStyle = grad(0, 280, 0, 500, ['#873f40', '#2e1d2d']);
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.fill();
  const lx = 300,
    ly = cy - Math.sqrt(R * R - (lx - cx) ** 2);
  lander(lx, ly + 4, 0.45);
  const orbit = (u: number) => [mix(-80, 1360, u), 205 + 80 * Math.cosh((u - 0.35) * 2.4) - 80] as [number, number];
  const u = 0.38 + 0.55 * ease(t, 0, cue('out of range') + 1);
  c.setLineDash([8, 8]);
  line(path((s) => orbit(s), 60), '#c9b9dd55', 2);
  c.setLineDash([]);
  const [ox, oy] = orbit(u);
  const link = 1 - on(t, 'out of range', 0.8);
  for (let k = 0; k < 8; k++) {
    const p = (t * 0.8 + k / 8) % 1;
    c.globalAlpha = link * (1 - 0.6 * ease(t, 0, 8));
    dot(mix(lx, ox, p), mix(ly - 110 * 0.45, oy, p), 3, '#ffe1cf');
  }
  c.globalAlpha = 1;
  const sc = 1 - 0.5 * ease(t, 0, 10);
  lensGlow(ox, oy, 40 * sc, '#ffe1cf', 0.8);
  dot(ox, oy, 6 * sc, '#ffe1cf');
  label('flyby craft (relay)', Math.min(ox, 1040), oy - 28, 1 - ease(ox, 1120, 1240), 20, ink, 'center');
  head('the relay races away past Venus', 104, 112, on(t, 'flyby spacecraft', 0.8), 24, ink);
  head('contact lasts only until it flies out of range', 640, 590, on(t, 'out of range', 0.8), 24, coral, 'center');
  tag('schematic');
}
function sites(t: number, g: number) {
  // The only four places Venus has been photographed from the ground (drawn globe, approximate);
  // names sit outside the globe on leader lines.
  black();
  stars(g, 90, 111, 0.2);
  const R = 280 + 2 * t,
    cx = 820,
    cy = 400;
  globe('venus', cx, cy, R, { lon: 0.3 + 0.003 * t, lat: 0.1 });
  const pt = (lat: number, lon: number) => {
    const l0 = 300 * (Math.PI / 180),
      b0 = 8 * (Math.PI / 180),
      la = lat * (Math.PI / 180),
      lo = lon * (Math.PI / 180);
    return [cx + R * Math.cos(la) * Math.sin(lo - l0), cy - R * (Math.cos(b0) * Math.sin(la) - Math.sin(b0) * Math.cos(la) * Math.cos(lo - l0))] as [number, number];
  };
  const list: [string, number, number, number][] = [['Venera 9 · 1975', 31.01, 291.64, 250], ['Venera 10 · 1975', 15.42, 291.51, 330], ['Venera 13 · 1982', -7.55, 303.69, 430], ['Venera 14 · 1982', -13.05, 310.19, 510]];
  list.forEach(([s, la, lo, ly], i) => {
    const a = ease(t, 0.3 + i * 0.4, 1 + i * 0.4);
    const [x, y] = pt(la, lo);
    lensGlow(x, y, 36, '#ffe1cf', 0.8 * a);
    dot(x, y, 6, '#ffe1cf');
    const lx = 470;
    line([[x - 8, y], [lx + 10, ly - 7]], `rgba(255,225,207,${0.7 * a})`, 1.5);
    label(s, lx, ly, a, 22, ink, 'right');
  });
  head('every photo ever taken on the ground of Venus', 104, 112, ease(t, 0.5, 1.4), 26, ink, 'left', 'title');
  head('came from these four places', 106, 156, ease(t, 0.9, 1.8), 22, blush);
  tag('positions approximate · globe: artist’s impression');
  const fade = ease(t, cue('but far beyond') - 1.2, cue('but far beyond'));
  c.fillStyle = `rgba(13,10,30,${fade})`;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function clockInset(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  lensGlow(640, 360, 520, coralDeep, 0.35);
  const t32 = cue('thirtytwo minutes'),
    t127 = cue('twentyseven');
  const m = t < t32 ? 32 * ease(t, cue('the first was built'), t32 + 0.3) : mix(32, 127, ease(t, t127 - 1.2, t127 + 0.2));
  const x = 640,
    y = 360,
    r = 270;
  c.fillStyle = '#f0878f30';
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + tau * (32 / 127));
  c.closePath();
  c.fill();
  for (let k = 0; k <= 127; k++) {
    const a = -Math.PI / 2 + tau * (k / 127),
      major = k % 10 === 0 || k === 32 || k === 127,
      r0 = r - (major ? 40 : 18);
    line([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r, y + Math.sin(a) * r]], k <= m ? '#ffd9c9' : '#c9b9dd55', major ? 6 : 3);
  }
  c.strokeStyle = coral;
  c.lineWidth = 18;
  c.beginPath();
  c.arc(x, y, r + 22, -Math.PI / 2, -Math.PI / 2 + tau * (m / 127));
  c.stroke();
  const hand = -Math.PI / 2 + tau * (m / 127);
  line([[x, y], [x + Math.cos(hand) * (r - 56), y + Math.sin(hand) * (r - 56)]], '#ffe1cf', 8);
  const landed = m >= 126.9 && t < t127 + 1.8;
  text(String(Math.floor(m)), x, y + 60, 170, landed ? lime : ink, 'center', 'title');
  text('minutes on the surface', x, y + 130, 44, muted, 'center');
  text('Venera 13’s clock', 70, 92, 50, ink, 'left', 'title');
  const a32 = -Math.PI / 2 + tau * (32 / 127);
  text('32 min', x + Math.cos(a32) * (r + 56), y + Math.sin(a32) * (r + 56) - 8, 44, blush, 'left');
  text('design life', x + Math.cos(a32) * (r + 56), y + Math.sin(a32) * (r + 56) + 44, 40, blush, 'left');
  text('schematic clock', W - 40, H - 36, 36, muted, 'right');
  c.strokeStyle = '#ffe1cf';
  c.lineWidth = 10;
  c.strokeRect(5, 5, W - 10, H - 10);
  void g;
}
const base: Record<string, (t: number, g: number) => void> = {
  bigClock: clockScene(0, 127, 'twentyseven', 'built for 32 minutes · it kept talking for 127', [0.3, 3.9]),
  panoColor,
  v14First: (t) => v14First(t),
  scanBuild9: (t) => scanBuild9(t),
  flashCook,
  flashGround: (t) => flashGround(t),
  venusTitle: (t) => title(t),
  clockInset,
  lookHere: (t) => lookHere(t),
  scanGeom,
  coverPop,
  scanBuild: (t) => scanBuild(t),
  programs,
  colorTrue: (t) => colorTrue(t),
  skyFilter,
  chartCrop: (t) => chartCrop(t),
  balance: (t) => balance(t),
  drill,
  samplePath,
  oxideBars,
  micTrace,
  superRotation,
  dustRing: (t) => dustRing(t),
  clock32: (t, g) => bigDial(t, g, 26, 32.4, { spoken: '32', note: 'past its design life, still working', sweep: [0.2, Math.max(0.8, cue('32') + 0.05)], target: 32 }),
  gauges,
  twinApproach,
  rewind,
  marinerGlobe,
  sizeCompare,
  venera4,
  landerLine,
  venera7,
  v9Strip: (t) => v9Strip(t),
  v10Strip: (t) => v10Strip(t),
  durations,
  relay: relayScene('Venera 9 orbiter', 'flew out of view'),
  oven,
  depth,
  fluid,
  cloudDeck,
  albedo,
  hotter,
  greenhouse,
  thermos,
  clock60: clockScene(62, 68, '', 'Venera 13, still on the ground', [0.2, 3]),
  descent,
  touchdown14: (t) => touchdown14(t),
  twinMap,
  v14Probe: (t) => v14Probe(t),
  lensCap,
  payoff: (t) => payoff(t),
  radarDiagram,
  stripMap,
  magellanEnd: (t) => magellanEnd(t),
  eistlaPhoto,
  pancakePhoto,
  maatPhoto,
  craterMap,
  idunnPhoto,
  ventChange,
  sifPhoto,
  lookAngle,
  globeOrange,
  pitPlan,
  tubeSection,
  tubeExtent,
  wisprFirst,
  wisprSecond,
  glowDiagram,
  wisprLabels,
  wisprPair,
  phosphine,
  ppbChart,
  disputed,
  tempProfile,
  acidDrop,
  abstractCard,
  davinci: (t) => davinci(t),
  missions,
  budget,
  clock127: (t, g) => bigDial(t, g, 118, 127, { spoken: 'twentyseven', note: 'Venera 13’s signal fades', sweep: [0.1, 2.4], target: 127 }),
  signalNoise,
  flyby13,
  lastStripes: (t) => lastStripes(t),
  openQuestion,
  sites,
  titanTease,
  credits: (t) => credits(t),
};
// The countdown widget rides on top: always during Venera 13's own chapters, otherwise for
// the first seconds of each chapter. It never sits over the title, payoff or credits.
const noClock = new Set(['bigClock', 'clockInset', 'panoColor', 'v14First', 'flashCook', 'flashGround', 'venusTitle', 'clock32', 'clock60', 'clock127', 'payoff', 'credits', 'sites', 'titanTease', 'rewind', 'signalNoise', 'touchdown14', 'twinMap']);
const scenes: Record<string, (t: number, g: number) => void> = {};
for (const [k, fn] of Object.entries(base)) {
  scenes[k] = (t, g) => {
    if (shotCue.prev !== undefined && shotCue.key === shotCue.prev) outG = g;
    fn(t, g);
    if (noClock.has(k)) return;
    let ch = chapterStarts[0];
    for (const s of chapterStarts) if (s.at <= g + 0.01) ch = s;
    const since = g - ch.at;
    let a = 0;
    if (hudAlways.has(ch.n)) a = ease(since, 0.2, 1);
    else if (hudChapters.has(ch.n)) a = ease(since, 0.2, 1) * (1 - ease(since, 4.5, 5.5));
    if (k === 'scanGeom' || k === 'programs' || k === 'superRotation') a *= 0.0 + (1 - ease(since, 4.5, 5.5));
    if (a > 0.01) hud(() => clockWidget(g, a));
  };
}
void clamp;
void arrow;
arriveByMosaic([
  'lookHere', 'scanBuild', 'colorTrue', 'marinerGlobe', 'v9Strip', 'v10Strip', 'oven', 'superRotation', 'dustRing', 'touchdown14', 'v14Probe', 'payoff',
  'eistlaPhoto', 'pancakePhoto', 'maatPhoto', 'idunnPhoto', 'sifPhoto', 'globeOrange', 'wisprFirst', 'wisprSecond', 'disputed', 'lastStripes', 'openQuestion', 'sites',
]);
cutTo(['venusTitle', 'rewind', 'signalNoise', 'panoColor', 'v14First', 'flashCook', 'flashGround']);
lockCamera(['payoff', 'bigClock', 'v14First', 'clockInset']);
Object.assign(window, { venusFrame: episodeFrame(scenes) });
