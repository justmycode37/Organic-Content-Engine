// "Beyond Pluto". Every photograph of Pluto, Charon, Io and Arrokoth is a real
// New Horizons image (NASA/JHUAPL/SwRI); the launch photos are NASA/KSC, the team
// photo NASA/Bill Ingalls, the deep field NASA/ESA Hubble. The spacecraft view is
// an artist's impression and is labelled so. Diagrams (paths, convection, haze
// chemistry, the merger, light and dust charts) are schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, globe, sphere, framed, label, stars, photoShot, grad, line, lensGlow, arrow, scrim } from './sky-kit.ts';
import words from './new-horizons/words.json';
import plutoUrl from './new-horizons/pluto.jpg';
import plutoEnhUrl from './new-horizons/plutoEnh.jpg';
import approachUrl from './new-horizons/approach.jpg';
import sputnikUrl from './new-horizons/sputnik.jpg';
import shorelineUrl from './new-horizons/shoreline.jpg';
import sputnikGreyUrl from './new-horizons/sputnikGrey.jpg';
import panoramaUrl from './new-horizons/panorama.jpg';
import hazeUrl from './new-horizons/haze.jpg';
import crescentUrl from './new-horizons/crescent.jpg';
import charonUrl from './new-horizons/charon.jpg';
import mountainsUrl from './new-horizons/mountains.jpg';
import glaciersUrl from './new-horizons/glaciers.jpg';
import teamUrl from './new-horizons/team.jpg';
import ioUrl from './new-horizons/io.jpg';
import launchUrl from './new-horizons/launch.jpg';
import padUrl from './new-horizons/pad.jpg';
import arrokothUrl from './new-horizons/arrokoth.jpg';
import spacecraftUrl from './new-horizons/spacecraft.jpg';
import udfUrl from './new-horizons/udf.jpg';

setTimeline(words as [string, number][]);
const raw = {
  pluto: load(plutoUrl),
  plutoEnh: load(plutoEnhUrl),
  approach: load(approachUrl),
  sputnik: load(sputnikUrl),
  shoreline: load(shorelineUrl),
  sputnikGrey: load(sputnikGreyUrl),
  panorama: load(panoramaUrl),
  haze: load(hazeUrl),
  crescent: load(crescentUrl),
  charon: load(charonUrl),
  mountains: load(mountainsUrl),
  glaciers: load(glaciersUrl),
  team: load(teamUrl),
  io: load(ioUrl),
  launch: load(launchUrl),
  pad: load(padUrl),
  arrokoth: load(arrokothUrl),
  spacecraft: load(spacecraftUrl),
  udf: load(udfUrl),
};
const lift: Record<string, number> = { haze: 1.25, crescent: 1.35, panorama: 1.15, approach: 1.15, arrokoth: 1.45, io: 1.2, udf: 1.1 };
const P: Record<string, HTMLCanvasElement> = {};
/** Ungraded originals, for the moments when the narration makes a colour claim. */
const R: Record<string, HTMLCanvasElement> = {};
function toCanvas(img: HTMLImageElement) {
  const k = document.createElement('canvas');
  k.width = img.naturalWidth;
  k.height = img.naturalHeight;
  k.getContext('2d')!.drawImage(img, 0, 0);
  return k;
}
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, lift[k] ?? 1.05);
    P.arrokoth = keyBlack(P.arrokoth, raw.arrokoth);
    P.io = keyBlack(P.io, raw.io);
    R.haze = toCanvas(raw.haze);
    R.charon = toCanvas(raw.charon);
    R.arrokoth = keyBlack(toCanvas(raw.arrokoth), raw.arrokoth);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
/** Make the black sky around a photographed body transparent, so no box shows. */
function keyBlack(graded: HTMLCanvasElement, src: HTMLImageElement) {
  const k = document.createElement('canvas');
  k.width = graded.width;
  k.height = graded.height;
  const x = k.getContext('2d')!;
  x.drawImage(src, 0, 0);
  const m = x.getImageData(0, 0, k.width, k.height).data;
  x.drawImage(graded, 0, 0);
  const d = x.getImageData(0, 0, k.width, k.height);
  for (let i = 0; i < m.length; i += 4) d.data[i + 3] = 255 * clamp((Math.max(m[i], m[i + 1], m[i + 2]) - 16) / 26);
  x.putImageData(d, 0, 0);
  return k;
}
const plateInk = '#2a1d3a';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** Ramp in on a spoken phrase when it is in this shot's take, else at a fixed time. */
const onx = (t: number, phrase: string, at: number, d = 1) => (cue(phrase) < 1e3 ? on(t, phrase, d) : ease(t, at, at + d));
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function night(g: number, n = 160, seed = 3) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#120f2c', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, n, seed, 0.4);
}
// Where the round body sits inside each photograph: centre x, y and radius, as
// fractions of the image width (measured from the files).
const discs: Record<string, [number, number, number]> = {
  pluto: [0.505, 0.498, 0.433],
  plutoEnh: [0.4995, 0.4915, 0.43],
  charon: [0.488, 0.483, 0.399],
  approach: [0.518, 0.486, 0.242],
};
/** A real photographed body, clipped to its disc and placed at (x, y) with radius r. */
function body(key: string, x: number, y: number, r: number, a = 1) {
  const img = P[key],
    [ox, oy, or] = discs[key],
    s = r / (or * img.width);
  c.save();
  c.globalAlpha *= a;
  c.beginPath();
  c.arc(x, y, r * 1.01, 0, tau);
  c.clip();
  c.drawImage(img, x - ox * img.width * s, y - oy * img.height * s, img.width * s, img.height * s);
  c.restore();
}
/** Schematic New Horizons: a gold body, a white dish and the RTG boom. */
function craft(x: number, y: number, s: number, rot = 0, a = 1) {
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s * 1.8, s * 1.8);
  line([[0, 0], [-1.6, 0.9]], '#c9b9dd', 0.18);
  c.fillStyle = grad(-0.7, -0.5, 1.4, 1, ['#ffe1a8', '#c48a3a', '#6b4320']);
  c.beginPath();
  c.moveTo(-0.7, -0.35);
  c.lineTo(0.5, -0.5);
  c.lineTo(0.7, 0.4);
  c.lineTo(-0.5, 0.55);
  c.closePath();
  c.fill();
  c.fillStyle = grad(0.2, -1, 0.6, 1.2, ['#ffffff', '#c9c4e8']);
  c.beginPath();
  c.ellipse(0.55, -0.1, 0.32, 0.95, 0.15, 0, tau);
  c.fill();
  c.restore();
  lensGlow(x, y, 10 * s, '#ffe1cf', 0.25 * a);
}
function sunAt(x: number, y: number, r: number, g: number) {
  lensGlow(x, y, r * 4, '#ffe1cf', 0.55);
  globe('sun', x, y, r, { lon: g * 0.05 });
}
// A schematic Kuiper belt: a flattened ring of icy bodies around the Sun.
const belt = Array.from({ length: 900 }, (_, i) => ({ r: 39 + 10 * hash(i) + 4 * (hash(i + 3) - 0.5) ** 3 * 8, a: hash(i + 1) * tau, s: 0.6 + 1.4 * hash(i + 2) ** 3 }));
function kuiper(cx: number, cy: number, s: number, tilt: number, g: number, a = 1, extra = 0) {
  c.save();
  c.globalAlpha *= a;
  for (const [i, k] of belt.entries()) {
    const rr = k.r + (i % 3 === 0 ? extra * hash(i + 9) * 30 : 0),
      an = k.a + g * 0.004 * (45 / rr) ** 1.5;
    dot(cx + rr * s * Math.cos(an), cy + rr * s * tilt * Math.sin(an), k.s, i % 5 ? '#c9b6ff' : '#f0878f');
  }
  c.restore();
}
function orbitRing(r: number, s: number, cx: number, cy: number, tilt: number, col = '#c9b6ff44') {
  c.strokeStyle = col;
  c.lineWidth = 1.3;
  c.beginPath();
  c.ellipse(cx, cy, r * s, r * s * tilt, 0, 0, tau);
  c.stroke();
}
/** The two-lobed snowman, drawn schematically (lobes as flattened discs). */
function snowman(x: number, y: number, s: number, rot: number, gap = 0, a = 1) {
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  for (const [dx, rx, ry] of [[-0.62 - gap, 0.62, 0.5], [0.48 + gap, 0.45, 0.42]] as const) {
    const gr = c.createRadialGradient(dx * s - rx * s * 0.4, -ry * s * 0.4, 2, dx * s, 0, rx * s * 1.1);
    gr.addColorStop(0, '#f2b39a');
    gr.addColorStop(0.55, '#a5524a');
    gr.addColorStop(1, '#3a1a22');
    c.fillStyle = gr;
    c.beginPath();
    c.ellipse(dx * s, 0, rx * s, ry * s, 0, 0, tau);
    c.fill();
  }
  c.restore();
}

/** The real Arrokoth image (the snowman fills the frame), drawn `h` px tall, centred on (x, y). */
function arro(x: number, y: number, h: number, rot = 0, a = 1) {
  const img = P.arrokoth,
    w = (h * img.width) / img.height;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.drawImage(img, -w / 2, -h / 2, w, h);
  c.restore();
}

// ── 01 Cold open ──────────────────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.pluto, 820, 360, 600, 600, 1.08 + 0.03 * t, 0.505, 0.5);
  label('14 July 2015', 110, 540, ease(t, 0.4, 1.4), 30, plateInk, 'left', 'title');
  label('Pluto, from New Horizons', 112, 582, ease(t, 0.9, 1.9), 20, plateInk);
  const size = W / 16,
    fill = ease(t, 2, 3.8) * 0.3 + ease(t, 4, 6) * 0.7;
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
    cover(kind < 0.35 ? P.pluto : kind < 0.55 ? P.sputnik : kind < 0.75 ? P.panorama : kind < 0.9 ? P.charon : P.shoreline, 1.25 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  // The tiles settle into the full picture: Pluto, pushing in, with the speed.
  const k = ease(t, 6, 7.2);
  if (k > 0) {
    c.globalAlpha = k;
    c.fillStyle = '#07061a';
    c.fillRect(-40, -40, W + 80, H + 80);
    stars(t, 120, 5, 0.3);
    body('pluto', 640, 360, 300 + 6 * t);
    craft(mix(140, 1180, clamp((t - 6) / 8)), 140, 14, -0.3);
    c.globalAlpha = 1;
    label('≈ 14 km/s past Pluto', 1180, 640, Math.min(k, onx(t, 'fourteen kilometers', 7, 1)), 26, lime, 'right');
  }
}
function journeyLine(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 160,
    x1 = 1120,
    y = 380;
  const k = ease(t, 0.3, 4);
  line([[x0, y], [mix(x0, x1, k), y]], '#c9b9dd99', 3);
  for (let yr = 2006; yr <= 2015; yr++) {
    const x = mix(x0, x1, (yr - 2006) / 9.5);
    if (x > mix(x0, x1, k)) break;
    line([[x, y - 8], [x, y + 8]], '#c9b9dd', 1.5);
    label(String(yr), x, y + 40, 1, 20, muted, 'center');
  }
  craft(mix(x0, x1, k), y - 40, 12, 0);
  label('nine and a half years of travel', 640, 250, ease(t, 0.5, 1.5), 40, ink, 'center', 'title');
  // The flyby itself: a sliver at the far end of the line.
  const f = on(t, 'barely a day', 1);
  c.fillStyle = `rgba(240,135,143,${0.9 * f})`;
  c.fillRect(x1 - 3, y - 26, 6, 52);
  lensGlow(x1, y, 40, '#f0878f', 0.6 * f);
  label('the closest look: about one day', x1, y + 110, f, 30, coral, 'right');
}
function heartPush(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 100, 7, 0.2);
  // Push from the whole disc into the pale heart.
  const z = ease(t, 0, 9);
  const r = mix(300, 760, z);
  body('pluto', mix(640, 520, z), mix(360, 160, z), r);
  label('a world that should have been frozen and dead', 640, 650, ease(t, 0.6, 1.6) * (1 - ease(t, 7, 8)), 22, ink, 'center');
}
function outward(t: number, g: number) {
  night(g, 200, 9);
  // Pluto recedes at the left; the spacecraft heads right, into the belt.
  body('pluto', 260 - 12 * t, 400, Math.max(60, 190 - 6 * t));
  kuiper(1500, 380, 20, 0.5, g, ease(t, 0.5, 3));
  const x = 460 + t * 60;
  line([[300, 380], [x, 380 - (x - 300) * 0.12]], '#f0878f88', 1.5);
  craft(x, 380 - (x - 300) * 0.12, 16, 0);
  label('deeper into the dark', 640, 650, ease(t, 0.5, 1.5), 22, ink, 'center');
}
function arrokothFlash(t: number, g: number) {
  night(g, 160, 17);
  kuiper(640, 420, 9.5, 0.45, g, 0.7, 1);
  const a = ease(t, 0.1, 0.9);
  lensGlow(640, 360, 260, '#f0878f', 0.18 * a);
  arro(640, 350, 300 + 8 * t, -0.05 + 0.01 * t, a);
  label('1 January 2019 · far beyond Pluto', 640, 640, ease(t, 0.4, 1.2), 24, ink, 'center');
}
function edgeTease(t: number, g: number) {
  night(g, 140, 11);
  kuiper(640, 380, 10.5, 0.5, g, 1, ease(t, 1, 8));
  sunAt(640, 380, 12, g);
  // A faint dashed boundary that dissolves: the edge we assumed.
  c.setLineDash([6, 10]);
  orbitRing(50, 10.5, 640, 380, 0.5, `rgba(240,135,143,${0.7 * (1 - ease(t, 3, 8))})`);
  c.setLineDash([]);
  label('where does the Kuiper belt end?', 640, 650, ease(t, 0.6, 1.6), 26, ink, 'center', 'italic');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.plutoEnh, 860, 360, 900, 820, 1.08 + 0.015 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 300, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('Beyond Pluto', 76, 400, ease(t, 0.7, 1.8), 80, ink, 'left', 'title');
}

// ── 02 The fastest launch ever ────────────────────────────────────────────
const padPhoto = photoShot(() => P.pad, 0.5, 0.55, 'Atlas V and New Horizons, Cape Canaveral, January 2006 · NASA/KSC', 1.05, 0.05);
const launchPhoto = photoShot(() => P.launch, 0.5, 0.45, 'Launch, 19 January 2006 · NASA/KSC', 1.08, 0.03);
function moonRace(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 90, 13, 1);
  const ex = 200,
    ey = 380,
    mx = 1080;
  globe('earth', ex, ey, 80, { lon: g * 0.3 });
  globe('moon', mx, ey, 24, { lon: 0.5 });
  c.setLineDash([4, 8]);
  line([[ex, ey], [mx, ey]], '#c9b9dd55', 1.5);
  c.setLineDash([]);
  // Two racers to the Moon's distance: New Horizons and Apollo.
  const nh = clamp((t - 0.6) / 3),
    ap = clamp((t - 0.6) / 24);
  craft(mix(ex + 60, mx, nh), ey - 70, 10, 0);
  label('New Horizons: 9 hours', mix(ex + 60, mx, nh), ey - 104, ease(t, 0.6, 1.4), 20, ink, 'center');
  dot(mix(ex + 60, mx, ap), ey + 70, 5, blush);
  label('Apollo: 3 days', mix(ex + 60, mx, ap), ey + 110, on(t, 'apollo astronauts', 1), 20, muted, 'center');
  label('≈ 16 km/s relative to Earth', 640, 140, ease(t, 0.5, 1.5), 26, lime, 'center');
}
function rtg(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, 0, ['#2a1532', '#120f2c', '#07061a']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 80, 17, 0.5);
  sunAt(120, 380, 40, g);
  // Sunlight thinning with distance: brightness squares at Earth, Jupiter, Pluto.
  const pts: [number, string, number][] = [[1, 'Earth', 1], [5.2, 'Jupiter', 1 / 27], [33, 'Pluto', 1 / 1100]];
  pts.forEach(([au, n, f], i) => {
    const x = 260 + Math.log(au + 1) / Math.log(34) * 860,
      a = ease(t, 0.5 + i * 0.8, 1.5 + i * 0.8);
    const s = 60;
    c.fillStyle = `rgba(255,225,207,${a * (0.08 + 0.92 * f ** 0.35)})`;
    c.fillRect(x - s / 2, 300 - s / 2, s, s);
    label(n, x, 380, a, 20, ink, 'center');
    label(i === 0 ? 'full sunlight' : i === 1 ? '≈ 1/27' : '≈ 1/1,000', x, 410, a, 20, muted, 'center');
  });
  label('sunlight fades with distance', 640, 160, ease(t, 0.4, 1.4), 24, ink, 'center');
  const k = on(t, 'decaying plutonium', 1.5);
  lensGlow(1000, 560, 70, '#f0878f', 0.7 * k);
  sphere(1000, 560, 16 * k + 0.1, ['#fff4ea', '#ffd9c9', '#f0878f', '#873f40']);
  label('its own heat source: plutonium', 960, 570, k, 20, coral, 'right');
}

// ── 03 A planet that stopped being one ────────────────────────────────────
function iauVote(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 70, 19, 1);
  const names: ['mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune', number][] = [
    ['mercury', 8], ['venus', 13], ['earth', 14], ['mars', 10], ['jupiter', 40], ['saturn', 34], ['uranus', 22], ['neptune', 21],
  ];
  names.forEach(([n, r], i) => {
    const x = 110 + i * 125;
    globe(n, x, 340, 1.5 * r * ease(t, 0.2 + i * 0.15, 0.9 + i * 0.15) + 0.1, { lon: g * 0.2 });
  });
  const px = 110 + 8 * 125;
  body('pluto', px, 340, 10 * ease(t, 1.6, 2.4) + 0.1);
  const k = onx(t, 'out of the planets', 1.5, 1);
  c.strokeStyle = `rgba(240,135,143,${k})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(px, 340, 26, 0, tau);
  c.stroke();
  label('Pluto', px, 400, ease(t, 1.6, 2.4), 20, ink, 'center');
  label('August 2006: what is a planet?', 640, 150, ease(t, 0.4, 1.4), 26, ink, 'center', 'title');
  label('discovered 1930 · Clyde Tombaugh', px, 440, on(t, 'clyde tombaugh', 1), 20, muted, 'right');
}
function kuiperBelt(t: number, g: number) {
  night(g, 120, 23);
  const s = 6.4,
    tilt = 0.42;
  sunAt(640, 370, 8, g);
  [5.2, 9.5, 19.2, 30].forEach((r) => orbitRing(r, s, 640, 370, tilt));
  kuiper(640, 370, s, tilt, g * 6, ease(t, 0.5, 3));
  const pa = 2.2 + g * 0.002;
  body('pluto', 640 + 39.5 * s * Math.cos(pa), 370 + 39.5 * s * tilt * Math.sin(pa), 6);
  label('a dwarf planet in the Kuiper belt', 640, 120, ease(t, 0.5, 1.5), 26, ink, 'center', 'title');
  label('Neptune', 640 + 30 * s, 400, ease(t, 1, 2), 20, muted, 'center');
  label('icy bodies beyond Neptune (schematic)', 640, 650, ease(t, 2, 3), 20, muted, 'center');
}
function craftArt(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.spacecraft, 640, 360, W + 80, H + 80, 1.06 + 0.02 * t, 0.35, 0.5);
  scrim();
  label('New Horizons, an artist’s impression · NASA/JHUAPL/SwRI', 80, 670, ease(t, 0.5, 1.5), 20, muted);
  label('on board: a portion of Clyde Tombaugh’s ashes', 1180, 120, on(t, 'ashes', 1), 22, ink, 'right');
}

// ── 04 A slingshot and a long sleep ───────────────────────────────────────
function jupiterAssist(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 29, 1);
  globe('jupiter', 700, 420, 110, { lon: g * 0.3 });
  const u = lim(t / 14, 0, 1);
  // Incoming straight path, bent by Jupiter toward the upper right.
  const pathPts = path((q) => {
    const x = mix(80, 1220, q),
      y = 560 - 40 * q - 260 * clamp((q - 0.45) / 0.55) ** 1.4;
    return [x, y];
  }, 140);
  c.setLineDash([5, 9]);
  line(pathPts, '#f0878f44', 1.5);
  c.setLineDash([]);
  const n = Math.floor(140 * u);
  line(pathPts.slice(0, n + 1), '#f0878fcc', 2.2);
  const [x, y] = pathPts[n];
  craft(x, y, 11, -0.2 - 0.5 * clamp((u - 0.45) / 0.55));
  label('+ ≈ 14,000 km/h', 1180, 200, onx(t, 'added speed', 1.5), 26, lime, 'right');
  label('toward Pluto, three years sooner', 1180, 240, onx(t, 'three years off', 3), 20, ink, 'right');
  label('Jupiter, February 2007', 700, 600, ease(t, 0.5, 1.5), 20, muted, 'center');
}
function ioPhoto(t: number, g: number) {
  night(g, 100, 31);
  const sz = 520 + 8 * t;
  c.drawImage(P.io, 640 - sz / 2, 340 - sz / 2, sz, sz);
  label('Io, with the plume of the volcano Tvashtar · NASA/JHUAPL/SwRI', 640, 650, ease(t, 0.5, 1.5), 20, muted, 'center');
  const k = ease(t, 1.5, 2.5);
  c.strokeStyle = `rgba(240,135,143,${0.8 * k})`;
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(640 - sz / 2 + 0.47 * sz, 340 - sz / 2 + 0.08 * sz, 44, 0, tau);
  c.stroke();
  label('plume', 700, 110, k, 20, coral, 'left');
}
function hibernation(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 140,
    x1 = 1140,
    y = 380;
  const X = (yr: number) => mix(x0, x1, (yr - 2007) / 8);
  for (let yr = 2007; yr <= 2015; yr++) {
    line([[X(yr), y + 50], [X(yr), y + 60]], '#c9b9dd', 1.2);
    label(String(yr), X(yr), y + 88, 1, 20, muted, 'center');
  }
  const k = ease(t, 0.3, 4.5);
  for (let i = 0; i < 18; i++) {
    const a = 2007.4 + i * 0.41,
      b = a + 0.12 + 0.22 * hash(i + 5);
    if ((a - 2007) / 8 > k) break;
    c.fillStyle = grad(X(a), y - 40, 0, 80, ['#3b3c9a', '#6d5fc4']);
    c.fillRect(X(a), y - 30, Math.max(2, X(Math.min(b, 2007 + 8 * k)) - X(a)), 60);
  }
  label('asleep for about two thirds of the cruise', 640, 200, ease(t, 0.5, 1.5), 26, ink, 'center', 'title');
  label('18 separate hibernations', 640, 245, onx(t, 'slept through', 1.5), 20, muted, 'center');
  const zz = Math.sin(t * 2) * 0.5 + 0.5;
  craft(X(2007 + 8 * k), y - 70, 10, 0, 0.6 + 0.4 * zz);
}

// ── 05 Ten days to go ─────────────────────────────────────────────────────
function approachPhoto(t: number, g: number) {
  night(g, 120, 37);
  const r = mix(30, 230, ease(t, 0, 12));
  body('approach', 640, 350, r);
  label('Pluto growing on approach, July 2015 · NASA/JHUAPL/SwRI', 640, 650, ease(t, 0.5, 1.5), 20, muted, 'center');
}
function silence(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 80, 41, 1);
  globe('earth', 180, 380, 70, { lon: g * 0.3 });
  craft(1100, 380, 20, 0);
  // A signal pulse that stops.
  const lost = on(t, 'fell silent', 0.4);
  for (let i = 0; i < 8; i++) {
    const u = ((t * 0.35 + i / 8) % 1);
    if (lost > 0.5 && u > 0.05) continue;
    const x = mix(1060, 200, u);
    lensGlow(x, 380, 12, '#c9b6ff', 0.6);
  }
  label('4 July 2015: silence', 640, 150, lost, 28, coral, 'center', 'title');
  label('main computer overloaded → backup takes over', 640, 560, on(t, 'timing flaw', 1), 20, ink, 'center');
  label('≈ 4.5 hours each way', 640, 600, onx(t, 'every message', 9), 22, lime, 'center');
}
function recovery(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 80, 43, 1);
  globe('earth', 180, 380, 70, { lon: g * 0.3 });
  craft(1100, 380, 20, 0);
  for (let i = 0; i < 10; i++) {
    const u = (t * 0.35 + i / 10) % 1;
    lensGlow(mix(200, 1060, u), 380, 10, '#ddf65e', 0.5);
  }
  label('back on plan in three days', 640, 150, ease(t, 0.5, 1.5), 28, ink, 'center', 'title');
  label('no second chance', 640, 600, on(t, 'no second chance', 1), 24, coral, 'center');
}

// ── 06 A heart in the ice ─────────────────────────────────────────────────
function flybyGeom(t: number, g: number) {
  night(g, 160, 47);
  body('pluto', 560, 420, 170);
  // Charon farther off, small.
  body('charon', 1080, 180, 60);
  const u = lim(t / 18, 0, 1);
  const pts = path((q) => [mix(80, 1220, q), mix(120, 300, q) - 0 * q], 80);
  line(pts.slice(0, 1 + Math.floor(80 * u)), '#f0878fcc', 2);
  const [x, y] = pts[Math.floor(80 * u)];
  craft(x, y, 11, 0.15);
  // Closest approach marker.
  const k = ease(t, 2, 3);
  c.setLineDash([4, 6]);
  line([[560, 250], [560, 160]], `rgba(221,246,94,${k})`, 1.5);
  c.setLineDash([]);
  label('≈ 12,500 km above the surface', 600, 130, k, 22, lime, 'left');
  label('instruments busy, antenna turned away: no contact', 640, 650, onx(t, 'could not point', 3), 20, ink, 'center');
}
function signalHome(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 120, 53, 0.3);
  // A long silence, then one short pulse arriving at Earth.
  globe('earth', 1080, 380, 60, { lon: g * 0.3 });
  const u = ease(t, 0.5, 3.5);
  const x = mix(80, 1010, u);
  lensGlow(x, 380, 18, '#ddf65e', 0.8);
  line([[80, 380], [x, 380]], '#ddf65e55', 2);
  label('“the spacecraft had survived”', 560, 260, ease(t, 3.2, 4.2), 30, ink, 'center', 'italic');
}
const plutoReveal = photoShot(() => P.plutoEnh, 0.48, 0.55, 'Pluto in enhanced colour · NASA/JHUAPL/SwRI', 1.0, 0.025);

// ── 07 A glacier the size of a country ────────────────────────────────────
function sputnikPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.sputnik, 640, 360, W + 80, H + 80, 1.04 + 0.025 * t, 0.45, 0.45);
  scrim();
  c.fillStyle = grad(0, 0, 0, 300, ['#0d0a1ee8', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 340);
  label('Sputnik Planitia, the left half of the heart · NASA/JHUAPL/SwRI', 80, 670, ease(t, 0.5, 1.5), 20, muted);
  label('≈ 1,000 km across', 1180, 130, on(t, 'frozen nitrogen', 1), 26, lime, 'right');
  label('a basin of frozen nitrogen', 1180, 170, on(t, 'frozen nitrogen', 1), 22, ink, 'right');
  label('no impact craters found', 1180, 208, on(t, 'found none', 1), 22, ink, 'right');
  label('surface younger than ≈ 10 million years', 1180, 246, on(t, 'surface is young', 1), 22, ink, 'right');
}
function shorelinePhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.shoreline, 640, 360, W + 80, H + 80, 1.05 + 0.03 * t, 0.55, 0.82);
  scrim();
  label('cells tens of kilometres wide · NASA/JHUAPL/SwRI', 80, 670, ease(t, 0.5, 1.5), 20, muted);
}

// ── 08 Ice that boils very slowly (mechanism) ─────────────────────────────
// The real cells of Sputnik Planitia (PIA20198), with the slow overturn drawn
// on top: warm nitrogen ice welling up in each cell's middle, spreading out and
// sinking again along the troughs. Coordinates are in the 1280×720 crop.
const cellCrop = [741, 1087, 1482, 834];
const troughs: [number, number][][] = [
  [[320, 300], [360, 270], [460, 262], [560, 250], [640, 320], [720, 330], [800, 290], [900, 230], [1000, 190], [1120, 155], [1280, 160]],
  [[1120, 155], [1100, 80], [1080, 30]],
  [[705, 335], [710, 420], [705, 500], [690, 580], [670, 630], [645, 690], [635, 730]],
  [[670, 630], [720, 615], [800, 615], [900, 630], [1000, 645], [1100, 660], [1190, 660]],
];
const cells: [number, number, number, number][] = [
  [430, 520, 250, 200],
  [840, 120, 220, 95],
  [960, 430, 220, 170],
  [1210, 80, 80, 60],
];
function cellImage(z: number) {
  const img = P.shoreline,
    sx = img.width / 2223;
  c.save();
  c.translate(640, 360);
  c.scale(z, z);
  c.translate(-640, -360);
  c.drawImage(img, cellCrop[0] * sx, cellCrop[1] * sx, cellCrop[2] * sx, cellCrop[3] * sx, -2, -2, W + 4, H + 4);
}
function convection(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  cellImage(1.02 + 0.012 * t);
  const heat = onx(t, 'faintly warm', 3, 1.5),
    flow = onx(t, 'warmer ice rises', 10, 1.5),
    sink = onx(t, 'sinks again', 13, 1.5);
  c.fillStyle = `rgba(13,10,30,${0.2 + 0.2 * flow})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  // Troughs: where cold ice goes back down.
  troughs.forEach((tr, i) => {
    c.globalAlpha = 0.45 + 0.55 * sink;
    line(tr, '#140c26', 12);
    line(tr, `rgba(159,182,255,${0.35 + 0.65 * sink})`, 3.5);
    c.globalAlpha = 1;
    for (let k = 1; k < tr.length - 1; k += 2) {
      const [x, y] = tr[k];
      const u = (t * 0.6 + k * 0.37) % 1;
      c.globalAlpha = sink * Math.sin(Math.PI * u);
      dot(x, y, 4 + 10 * (1 - u), '#9fb6ff');
      c.globalAlpha = 1;
    }
  });
  // Each cell: a warm upwelling in the middle, grains drifting out to the edges.
  cells.forEach(([cx, cy, rx, ry], i) => {
    const warm = c.createRadialGradient(cx, cy, 0, cx, cy, 0.75 * Math.min(rx, ry));
    warm.addColorStop(0, `rgba(255,214,196,${0.7 * heat})`);
    warm.addColorStop(1, 'rgba(255,214,196,0)');
    c.fillStyle = warm;
    c.beginPath();
    c.ellipse(cx, cy, 0.75 * rx, 0.75 * ry, 0, 0, tau);
    c.fill();
    // Upwelling: rings spreading out from the middle of the cell.
    for (let q = 0; q < 2; q++) {
      const u = (t * 0.18 + q * 0.5 + i * 0.13) % 1;
      c.strokeStyle = `rgba(255,236,224,${0.8 * flow * (1 - u)})`;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(cx, cy, rx * 0.9 * u + 4, ry * 0.9 * u + 3, 0, 0, tau);
      c.stroke();
    }
    for (let j = 0; j < 34; j++) {
      const an = hash(j + i * 41) * tau,
        u = (hash(j * 3 + i) + t * 0.07) % 1,
        r = u * 0.95;
      const x = cx + Math.cos(an) * rx * r,
        y = cy + Math.sin(an) * ry * r;
      c.globalAlpha = flow * Math.sin(Math.PI * u) * 0.95;
      dot(x, y, 4.5 - 2 * u, u < 0.5 ? '#fff4ea' : '#c9b6ff');
    }
    c.globalAlpha = 1;
  });
  c.restore();
  c.fillStyle = grad(0, 0, 0, 220, ['#0d0a1ee0', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 260);
  scrim();
  label('the cells are the tops of slow convection', 640, 110, ease(t, 0.5, 1.5) * (1 - flow), 26, ink, 'center', 'title');
  label('warm ice rises in the middle, cold ice sinks at the troughs', 640, 110, flow, 24, ink, 'center');
  label('≈ centimetres per year', 640, 154, onx(t, 'moves only', 16), 24, lime, 'center');
  label('heat from below softens nitrogen ice several kilometres deep', 80, 592, heat, 20, coral);
  label('real cells, NASA/JHUAPL/SwRI · flow drawn schematically', 80, 664, ease(t, 1, 2), 20, muted);
}
function cellsPlan(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.sputnikGrey, 640, 360, W + 80, H + 80, 1.1 + 0.02 * t, 0.35, 0.45);
  scrim();
  // Craters fading as the surface overturns.
  const k = ease(t, 1, 9);
  for (let i = 0; i < 14; i++) {
    const x = 200 + hash(i) * 880,
      y = 150 + hash(i + 1) * 380,
      a = clamp(1 - k * 1.4 + hash(i + 2) * 0.4);
    c.strokeStyle = `rgba(240,135,143,${0.8 * a})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, 10 + 12 * hash(i + 3), 0, tau);
    c.stroke();
  }
  label('one overturn ≈ half a million years: craters erased', 80, 590, ease(t, 0.5, 1.5), 22, ink);
  label('≈ −230 °C, still churning', 80, 670, on(t, 'still churning', 1), 22, lime);
}

// ── 09 Mountains made of water ────────────────────────────────────────────
const mountainsPhoto = photoShot(() => P.mountains, 0.5, 0.5, 'Mountains of water ice at the heart’s edge · NASA/JHUAPL/SwRI', 1.04, 0.03);
// Real blocks of water ice adrift in the nitrogen plain (PIA19945, crop).
function icebergs(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const img = P.sputnikGrey,
    sx = img.width / 1500,
    z = 1.02 + 0.015 * t;
  c.save();
  c.translate(640, 360);
  c.scale(z, z);
  c.translate(-640, -360);
  c.drawImage(img, 0, 470 * sx, 700 * sx, 394 * sx, -2, -2, W + 4, H + 4);
  const rings: [number, number, number, number][] = [
    [155, 295, 100, 1.5],
    [300, 188, 34, 3],
    [405, 668, 62, 4],
    [1088, 540, 46, 5],
  ];
  rings.forEach(([x, y, r, at]) => {
    const a = ease(t, at, at + 0.8);
    c.globalAlpha = a;
    c.strokeStyle = '#ffd9c9';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(x, y, r * (1.15 - 0.15 * a) + 3 * Math.sin(t * 2 + x), 0, tau);
    c.stroke();
    c.globalAlpha = 1;
  });
  c.restore();
  c.fillStyle = grad(0, 0, 0, 220, ['#0d0a1ee0', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 260);
  scrim();
  label('blocks of water ice, adrift in the nitrogen plain', 640, 110, ease(t, 0.5, 1.5), 26, ink, 'center', 'title');
  label('water ice: hard as rock, lighter than nitrogen ice', 640, 152, ease(t, 1.5, 2.5), 22, ink, 'center');
  label('smooth plain: soft nitrogen ice', 1180, 400, ease(t, 2.5, 3.5), 22, ink, 'right');
  label('western edge of Sputnik Planitia · NASA/JHUAPL/SwRI', 80, 664, ease(t, 1, 2), 20, muted);
}
function shoreMountains(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.shoreline, 640, 360, W + 80, H + 80, 1.1 + 0.03 * t, 0.3 + 0.01 * t, 0.18);
  scrim();
  label('rugged water-ice mountains along the plain’s edge · NASA/JHUAPL/SwRI', 80, 670, ease(t, 0.5, 1.5), 20, muted);
}
const glaciersPhoto = photoShot(() => P.glaciers, 0.45, 0.5, 'Nitrogen glaciers flowing into the basin · NASA/JHUAPL/SwRI', 1.05, 0.03);

// ── 10 A blue sky ─────────────────────────────────────────────────────────
function panoramaPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.panorama, 640, 360, W + 80, H + 80, 1.0 + 0.02 * t, 0.3 + 0.012 * t, 0.5);
  scrim();
  label('Looking back at Pluto against the Sun · NASA/JHUAPL/SwRI', 80, 670, ease(t, 0.5, 1.5), 20, muted);
}
function hazePhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.haze, 640, 360, W + 80, H + 80, 1.04 + 0.02 * t, 0.5, 0.3);
  // The claim is about colour, so the grade gives way to the real colour.
  const tc = ease(t, 0.4, 2.6);
  c.globalAlpha = tc;
  framed(R.haze, 640, 360, W + 80, H + 80, 1.04 + 0.02 * t, 0.5, 0.3);
  c.globalAlpha = 1;
  scrim();
  label('Pluto’s haze, backlit by the Sun · NASA/JHUAPL/SwRI', 80, 670, ease(t, 0.5, 1.5) * (1 - tc), 20, muted);
  label('true colour (approximate) · NASA/JHUAPL/SwRI', 80, 670, tc, 22, ink);
  label('> 200 km high · about 20 layers', 640, 400, ease(t, 1, 2), 24, lime, 'center');
}
function hazeChem(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#1e1f55', '#3b3c9a']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 60, 67, 0.2);
  const ground = 600;
  c.fillStyle = grad(0, ground, 0, 160, ['#873f40', '#3a1a22']);
  c.fillRect(-40, ground, W + 80, 200);
  sunAt(80, 90, 30, g);
  // Sunlight rays into the upper atmosphere.
  for (let i = 0; i < 6; i++) {
    const y = 120 + i * 22,
      x = 160 + ((t * 140 + i * 70) % 380);
    arrow(x, y, x + 50, y + 18, '#ffe1cf77', 2);
  }
  // Molecules break and build particles that grow and fall.
  for (let i = 0; i < 70; i++) {
    const t0 = hash(i) * 20,
      dt = t - t0;
    if (dt < 0) continue;
    const x = 500 + hash(i + 1) * 740 + Math.sin(dt * 0.8 + i) * 10,
      y = 160 + dt * 22,
      r = 1.5 + Math.min(4, dt * 0.25);
    if (y > ground) continue;
    dot(x, y, r, y < 360 ? '#a9c4ff' : '#c46d65');
  }
  label('sunlight breaks methane and nitrogen', 560, 120, ease(t, 0.5, 1.5), 20, ink);
  label('tiny particles scatter blue light', 560, 330, onx(t, 'scatter blue', 5, 1), 20, '#a9c4ff');
  label('they settle: the ground stains red-brown', 640, 660, onx(t, 'coat the ground', 10, 1), 22, coral, 'center');
}

// ── 11 Pluto paints its moon ──────────────────────────────────────────────
function charonPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.charon, 640, 360, W + 80, H + 80, 1.0 + 0.04 * t, 0.49, 0.25);
  const tc = onx(t, 'red cap', 2.5, 2.2);
  c.globalAlpha = tc;
  framed(R.charon, 640, 360, W + 80, H + 80, 1.0 + 0.04 * t, 0.49, 0.25);
  c.globalAlpha = 1;
  scrim();
  label('Charon, Pluto’s largest moon · NASA/JHUAPL/SwRI', 80, 670, ease(t, 0.5, 1.5) * (1 - tc), 20, muted);
  label('enhanced colour: the red cap is real · NASA/JHUAPL/SwRI', 80, 670, tc, 22, ink);
  label('a dark red cap at the north pole', 1180, 120, onx(t, 'red cap', 2, 1), 26, ink, 'right');
}
function methaneBridge(t: number, g: number) {
  night(g, 120, 71);
  body('pluto', 360, 420, 170);
  body('charon', 920, 330, 90);
  // Escaping gas drifting across.
  for (let i = 0; i < 60; i++) {
    const u = (t * 0.06 + hash(i)) % 1,
      x = mix(500, 890, u),
      y = mix(340, 250, u) + Math.sin(u * 9 + i) * 26;
    c.globalAlpha = Math.sin(u * Math.PI) * ease(t, 0.5, 3);
    dot(x, y, 2, '#d6d0ff');
  }
  c.globalAlpha = 1;
  label('methane escaping from Pluto', 640, 150, ease(t, 0.5, 1.5), 22, ink, 'center');
  // The polar cap darkening.
  const k = onx(t, 'freezes onto', 10, 3);
  const red = c.createRadialGradient(920, 250, 4, 920, 255, 70);
  red.addColorStop(0, `rgba(135,63,64,${0.9 * k})`);
  red.addColorStop(1, 'rgba(135,63,64,0)');
  c.save();
  c.beginPath();
  c.arc(920, 330, 90, 0, tau);
  c.clip();
  c.fillStyle = red;
  c.fillRect(810, 200, 220, 140);
  c.restore();
  label('freezes in a century-long polar night', 900, 470, k, 20, muted, 'center');
  label('ultraviolet light turns it red', 900, 505, on(t, 'ultraviolet', 1), 20, coral, 'center');
}

// ── 12 Fifteen months of whispers ─────────────────────────────────────────
function downlink(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 73, 1);
  globe('earth', 1120, 200, 40, { lon: g * 0.3 });
  craft(140, 200, 12, 0);
  for (let i = 0; i < 30; i++) {
    const u = (t * 0.05 + i / 30) % 1;
    dot(mix(180, 1070, u), 200 + Math.sin(u * 30) * 3, 1.6, '#ddf65e');
  }
  label('a few thousand bits per second', 640, 140, ease(t, 0.5, 1.5), 22, lime, 'center');
  // Progress bar: July 2015 → October 2016.
  const x0 = 160,
    x1 = 1120,
    y = 470,
    k = ease(t, 1, 24);
  c.fillStyle = '#ffffff14';
  c.fillRect(x0, y - 16, x1 - x0, 32);
  c.fillStyle = grad(x0, 0, x1 - x0, 0, ['#6d5fc4', '#f0878f']);
  c.fillRect(x0, y - 16, (x1 - x0) * k, 32);
  label('July 2015', x0, y + 50, 1, 20, muted, 'left');
  label('October 2016', x1, y + 50, onx(t, 'october', 18, 1), 20, ink, 'right');
  label('flyby data received', 640, y - 40, ease(t, 1, 2), 20, muted, 'center');
}
function arrivals(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  const keys = ['approach', 'pluto', 'sputnik', 'charon', 'panorama', 'mountains', 'shoreline', 'glaciers', 'haze', 'sputnikGrey', 'crescent', 'plutoEnh'];
  const cols = 4,
    cw = 290,
    ch = 170;
  keys.forEach((k, i) => {
    const a = ease(t, 0.3 + i * 0.9, 1.1 + i * 0.9);
    if (a <= 0) return;
    const x = 205 + (i % cols) * cw,
      y = 130 + Math.floor(i / cols) * (ch + 20);
    c.globalAlpha = a;
    framed(P[k], x, y, cw - 16, ch, 1.1 + 0.01 * t, 0.5, 0.5);
    c.globalAlpha = 1;
  });
  label('the best pictures first, the rest over fifteen months', 640, 630, ease(t, 0.5, 1.5), 20, ink, 'center');
}

// ── 13 A target in the dark ───────────────────────────────────────────────
function hubbleSearch(t: number, g: number) {
  c.fillStyle = '#0a0918';
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 320; i++) {
    const x = 60 + hash(i + 2) * 1160,
      y = 60 + hash(i + 3) * 600,
      r = 0.6 + 2.2 * hash(i + 4) ** 4;
    lensGlow(x, y, r * 5, '#ffe1cf', 0.3);
    dot(x, y, r, '#fff4ea');
  }
  // Hubble's small field of view sweeping the search area, frame by frame.
  const sweep = (t * 0.06) % 1,
    fx = mix(120, 1000, sweep),
    fy = 120 + 300 * Math.abs(Math.sin(t * 0.21));
  c.strokeStyle = '#c9b9dd88';
  c.lineWidth = 1.5;
  c.strokeRect(fx, fy, 180, 180);
  label('Hubble field of view', fx, fy - 10, 0.8 * (1 - onx(t, 'faint candidates', 6)), 20, muted);
  const cands: [number, number, string][] = [[420, 300, ''], [760, 420, ''], [930, 250, 'reachable']];
  cands.forEach(([x, y, s], i) => {
    const a = onx(t, 'faint candidates', 6 + i);
    const f = Math.floor(t * 1.2) % 3;
    dot(x + f * 6, y - f * 2, 2.2, '#ffffff');
    c.strokeStyle = i === 2 ? `rgba(221,246,94,${a})` : `rgba(201,185,221,${a * 0.7})`;
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(x + 6, y - 2, 20, 0, tau);
    c.stroke();
    if (s) label('≈ 30 km wide', x + 30, y - 24, onx(t, 'perhaps', 9), 20, lime);
  });
  label('Hubble’s search, June 2014', 640, 110, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('ground telescopes found nothing reachable', 640, 640, ease(t, 1, 2) * (1 - onx(t, 'faint candidates', 6)), 20, muted, 'center');
}
function courseChange(t: number, g: number) {
  night(g, 140, 79);
  const s = 9,
    cx = 200,
    cy = 380;
  sunAt(cx, cy, 8, g);
  kuiper(cx, cy, s, 0.4, g * 4, 0.7);
  const k = ease(t, 0.5, 9);
  const old = path((q) => [cx + 33 * s + q * 700, cy - 10 - q * 100], 60);
  c.setLineDash([5, 8]);
  line(old, '#c9b9dd66', 1.5);
  c.setLineDash([]);
  const neu = path((q) => [cx + 33 * s + q * 700 * k, cy - 10 - q * k * 100 + q * q * k * 120], 60);
  line(neu, '#f0878fcc', 2.2);
  const end = neu[60];
  craft(end[0], end[1], 10, 0.1);
  lensGlow(cx + 33 * s + 700, cy - 110 + 120, 14, '#ffd9c9', 0.8);
  dot(cx + 33 * s + 700, cy + 10, 3, coral);
  label('engine burns, autumn 2015', 640, 140, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('the new target', cx + 33 * s + 700, cy + 50, ease(t, 1, 2), 20, coral, 'center');
}

// ── 17 A shadow on a star ─────────────────────────────────────────────────
function occultation(t: number, g: number) {
  dusk(g, 0.25);
  // Left: a line of telescopes; right: the star's brightness trace.
  const k = ease(t, 0.5, 6);
  for (let i = 0; i < 24; i++) {
    if (i / 24 > k) break;
    const x = 120 + (i % 6) * 60 + (Math.floor(i / 6) % 2) * 30,
      y = 220 + Math.floor(i / 6) * 70;
    c.fillStyle = '#c9b9dd';
    c.fillRect(x - 4, y - 10, 8, 14);
    line([[x, y - 10], [x + 8, y - 22]], '#c9b9dd', 2);
  }
  label('two dozen small telescopes, Argentina, 2017', 120, 150, ease(t, 0.5, 1.5), 20, ink);
  const shadow = onx(t, 'wink out', 14, 0.5),
    pass = cue('wink out') < 1e3 ? cue('wink out') : 14;
  // The shadow sweeping across the line.
  const sx = mix(60, 600, clamp((t - pass + 2) / 4));
  c.fillStyle = `rgba(13,10,30,${0.5 * shadow})`;
  c.beginPath();
  c.ellipse(sx, 330, 40, 160, 0.2, 0, tau);
  c.fill();
  // Brightness trace with a dip.
  const x0 = 680,
    x1 = 1180,
    y0 = 300;
  line([[x0, y0 + 120], [x1, y0 + 120]], '#c9b9dd55', 1);
  const dip = (u: number) => (Math.abs(u - 0.55) < 0.025 ? 1 : 0) * shadow;
  line(path((u) => [mix(x0, x1, u), y0 + 3 * Math.sin(u * 80 + t * 4) + 90 * dip(u)], 300), '#ffe1cf', 2);
  label('star brightness', x0, y0 - 30, ease(t, 1, 2), 20, muted);
  label('it winks out', mix(x0, x1, 0.55), y0 + 160, shadow, 20, coral, 'center');
}
// The 2017 occultation: each telescope saw the star along one line. Where the
// star blinked out, the line is broken, and the breaks trace the shadow.
function shapeGuess(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 83, 1);
  const cx = 640,
    cy = 360;
  // Silhouette used only to decide where each chord is broken (two lobes).
  const inside = (x: number, y: number) => {
    const a = ((x - (cx - 95)) / 95) ** 2 + ((y - cy + 6) / 78) ** 2 < 1;
    const b = ((x - (cx + 80)) / 118) ** 2 + ((y - cy - 4) / 98) ** 2 < 1;
    return a || b;
  };
  const rows = 11;
  for (let i = 0; i < rows; i++) {
    const y = 190 + i * 34,
      a = ease(t, 0.3 + i * 0.18, 1 + i * 0.18);
    const hit = i >= 3 && i <= 7;
    let x = 160;
    c.globalAlpha = a;
    while (x < 1120) {
      const gap = hit && inside(x, y) && onx(t, 'long and lumpy', 3, 1) > 0.5;
      if (!gap) line([[x, y], [x + 6, y]], hit ? '#ffe1cf' : '#c9b9dd88', hit ? 3 : 2);
      x += 8;
    }
    c.globalAlpha = 1;
  }
  const shape = onx(t, 'two bodies', 6, 1.5);
  c.globalAlpha = 0.6 * shape;
  c.strokeStyle = '#f0878f';
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(cx - 95, cy - 6, 95, 78, 0, 0, tau);
  c.stroke();
  c.beginPath();
  c.ellipse(cx + 80, cy + 4, 118, 98, 0, 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('each line: one telescope’s view of the star', 640, 120, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('five saw it blink out', 640, 572, onx(t, 'long and lumpy', 3, 1), 24, ink, 'center');
  label('long and lumpy, or two bodies close together?', 640, 612, shape, 22, coral, 'center');
  label('chords drawn schematically', 160, 650, ease(t, 1, 2), 20, muted);
}

// ── 14 New Year's Day, beyond Pluto ───────────────────────────────────────
function farOut(t: number, g: number) {
  night(g, 140, 89);
  const s = 9,
    cx = 180,
    cy = 380;
  sunAt(cx, cy, 8, g);
  [5.2, 9.5, 19.2, 30].forEach((r) => orbitRing(r, s, cx, cy, 0.4));
  kuiper(cx, cy, s, 0.4, g * 4, 0.6);
  const pa = 0.15;
  const ax = cx + 44 * s * Math.cos(pa),
    ay = cy + 44 * s * 0.4 * Math.sin(pa);
  const k = ease(t, 0.3, 4);
  line([[cx, cy], [mix(cx, ax, k), mix(cy, ay, k)]], '#ddf65e88', 1.5);
  craft(ax - 14, ay - 18, 10, 0.1);
  lensGlow(ax, ay, 12, '#ffd9c9', 0.8);
  label('1 January 2019', 640, 120, ease(t, 0.5, 1.5), 28, ink, 'center', 'title');
  label('≈ 6.5 billion km from the Sun', 640, 600, ease(t, 1.5, 2.5), 24, lime, 'center');
  label('closest approach ≈ 3,500 km · signals ≈ 6 hours', 640, 640, onx(t, 'its signals took', 6), 20, lime, 'center');
}
const teamPhoto = photoShot(() => P.team, 0.5, 0.45, 'The team, 1 January 2019 · NASA/Bill Ingalls', 1.04, 0.02);
function arrokothPhoto(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 60, 97, 0.2);
  // The banner image is wide; the snowman sits right of centre.
  arro(500, 350, 520 + 6 * t, 0);
  label('Arrokoth · NASA/JHUAPL/SwRI, processing R. Tkachenko', 80, 670, ease(t, 0.5, 1.5), 20, muted);
  label('two lobes, one narrow neck', 1180, 560, ease(t, 1, 2), 26, ink, 'right');
  label('“Arrokoth”: sky, in the Powhatan language', 1180, 600, on(t, 'powhatan', 1), 20, muted, 'right');
}

// ── 15 Two worlds that touched gently ─────────────────────────────────────
// The two lobes, cut from the real image, spiral in and touch.
const lobes: { c: [number, number]; clip: [number, number][] }[] = [
  { c: [430, 430], clip: [[0, 0], [905, 0], [900, 380], [780, 600], [640, 800], [640, 1302], [0, 1302]] },
  { c: [1230, 760], clip: [[905, 0], [1860, 0], [1860, 1302], [640, 1302], [640, 800], [780, 600], [900, 380]] },
];
function gentleMerge(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 101, 1);
  const img = P.arrokoth,
    k = ease(t, 0.3, 12),
    s = 360 / img.height,
    th = 3.2 * (1 - k) ** 1.3 + 0.015 * t,
    d = 1 + 1.4 * (1 - k) ** 1.2;
  const F = lobes.map((l) => [640 + (l.c[0] - img.width / 2) * s, 360 + (l.c[1] - img.height / 2) * s]);
  const M = [(F[0][0] + F[1][0]) / 2, (F[0][1] + F[1][1]) / 2];
  lobes.forEach((l, i) => {
    const vx = (F[i][0] - M[0]) * d,
      vy = (F[i][1] - M[1]) * d;
    const x = M[0] + vx * Math.cos(th) - vy * Math.sin(th),
      y = M[1] + vx * Math.sin(th) + vy * Math.cos(th);
    c.save();
    c.translate(x, y);
    c.rotate(th);
    c.scale(s, s);
    c.translate(-l.c[0], -l.c[1]);
    c.beginPath();
    l.clip.forEach(([px, py], j) => (j ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
    c.clip();
    c.drawImage(img, 0, 0);
    c.restore();
  });
  const touch = ease(t, 11.5, 12.5);
  lensGlow(M[0], M[1], 60, '#ffe1cf', 0.4 * touch * (1 - ease(t, 13, 15)));
  label('≈ 35 km long', 1120, 130, ease(t, 0.5, 1.5), 26, lime, 'right');
  label('they touched at about walking pace, or slower', 640, 610, onx(t, 'walking pace', 10), 24, ink, 'center');
  label('no fractures, no violent crash', 640, 650, onx(t, 'no fractures', 13), 22, muted, 'center');
  label('the two lobes of the real image, set in motion (schematic)', 160, 130, ease(t, 1, 2), 20, muted);
}
function arrokothPush(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 60, 103, 0.2);
  arro(640, 340, 480 + 12 * t, 0);
  label('unchanged for more than four billion years', 640, 660, ease(t, 0.5, 1.5), 22, ink, 'center');
}

// ── 18 How planets are born (mechanism) ───────────────────────────────────
function twoIdeas(t: number, g: number) {
  dusk(g, 0.3);
  // Left panel: hierarchical collisions. Right: a pebble cloud collapsing.
  c.fillStyle = '#ffffff08';
  c.fillRect(60, 170, 560, 420);
  c.fillRect(660, 170, 560, 420);
  const a1 = ease(t, 0.5, 1.5);
  label('idea 1: countless collisions', 340, 150, a1, 22, ink, 'center');
  for (let i = 0; i < 16; i++) {
    const ph = t * (0.8 + hash(i)) + i,
      x = 340 + Math.cos(ph) * (60 + 170 * hash(i + 1)),
      y = 380 + Math.sin(ph * 1.3) * (40 + 140 * hash(i + 2));
    c.globalAlpha = a1;
    dot(x, y, 4 + 8 * hash(i + 3), '#c9b9dd');
    if ((Math.floor(ph * 2) + i) % 7 === 0) lensGlow(x, y, 26, '#f0878f', 0.5);
  }
  c.globalAlpha = 1;
  const a2 = onx(t, 'in the other', 7, 1);
  label('idea 2: a pebble cloud collapses', 940, 150, a2, 22, ink, 'center');
  const col = ease(t, 9, 22);
  for (let i = 0; i < 160; i++) {
    const an = hash(i) * tau + t * 0.2,
      r0 = 30 + 170 * Math.sqrt(hash(i + 1)),
      r = r0 * (1 - 0.82 * col);
    const side = i % 2 ? 1 : -1;
    const x = 940 + Math.cos(an) * r + side * 40 * col,
      y = 380 + Math.sin(an) * r * 0.8;
    c.globalAlpha = a2;
    dot(x, y, 1.8, '#ffd9c9');
  }
  c.globalAlpha = a2 * col;
  snowman(940, 380, 34 * col + 0.1, 0);
  c.globalAlpha = 1;
  const ev = onx(t, 'point to the second', 20, 1);
  c.strokeStyle = `rgba(240,135,143,${ev})`;
  c.lineWidth = 3;
  c.strokeRect(660, 170, 560, 420);
  label('smooth surface · aligned lobes · matching colour', 940, 630, ev, 20, ink, 'center');
  label('schematic', 80, 630, 1, 20, muted);
}

// ── 19 Frozen since the beginning ─────────────────────────────────────────
function arrokothColor(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 60, 107, 0.2);
  arro(870, 380, 400 + 4 * t, 0);
  const tc = ease(t, 0.6, 3);
  if (tc > 0) {
    const img = R.arrokoth,
      h = 400 + 4 * t,
      w = (h * img.width) / img.height;
    c.globalAlpha = tc;
    c.drawImage(img, 870 - w / 2, 380 - h / 2, w, h);
    c.globalAlpha = 1;
  }
  label('the reddest object any spacecraft', 80, 140, ease(t, 0.5, 1.5), 26, ink);
  label('has visited in the outer Solar System', 80, 176, ease(t, 0.5, 1.5), 26, ink);
  label('frozen methanol', 80, 250, onx(t, 'frozen methanol', 5, 1), 24, coral);
  label('complex organic compounds', 80, 290, onx(t, 'organic compounds', 6, 1), 24, coral);
  label('no atmosphere, no inner warmth', 80, 360, onx(t, 'far too small', 11, 1), 22, muted);
  label('colour composite · NASA/JHUAPL/SwRI', 80, 664, tc, 20, muted);
}
function pair(t: number, g: number) {
  night(g, 100, 109);
  body('plutoEnh', 380, 360, 220);
  arro(940, 360, 360, 0);
  label('Pluto: still active', 380, 640, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('Arrokoth: the raw material', 940, 640, onx(t, 'the raw material', 5), 22, ink, 'center');
  label('not to scale', 1180, 100, 1, 20, muted, 'right');
}

// ── 20 How dark is space? ─────────────────────────────────────────────────
function zodiacal(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 220, 113, 0.2);
  // The inner Solar System's dust glow, fading as the spacecraft leaves.
  const out = ease(t, 6, 20);
  const glow = c.createRadialGradient(260, 380, 10, 260, 380, 560);
  glow.addColorStop(0, `rgba(255,225,207,${0.55 * (1 - 0.3 * out)})`);
  glow.addColorStop(0.5, `rgba(196,109,101,${0.18 * (1 - 0.3 * out)})`);
  glow.addColorStop(1, 'rgba(196,109,101,0)');
  c.fillStyle = glow;
  c.beginPath();
  c.ellipse(260, 380, 560, 150, 0, 0, tau);
  c.fill();
  sunAt(260, 380, 12, g);
  const x = mix(420, 1120, out);
  craft(x, 330, 11, 0);
  label('dust near the Sun makes the sky glow', 80, 140, ease(t, 0.5, 1.5), 22, ink);
  label('beyond ≈ 40 × Earth’s distance, the glow almost vanishes', 1180, 600, onx(t, 'almost disappears', 9, 1), 20, ink, 'right');
  label('sky ≈ 10 × darker than Hubble’s darkest', 1180, 640, onx(t, 'darkest sky', 13), 24, lime, 'right');
}
const udfPhoto = photoShot(() => P.udf, 0.5, 0.5, 'All the light of the galaxies: Hubble Ultra Deep Field · NASA, ESA', 1.05, 0.03);

// ── 21 Too much light, then just enough ───────────────────────────────────
function cobBars(t: number, g: number) {
  dusk(g, 0.3);
  const base = 560,
    sc = 17; // px per nW m⁻² sr⁻¹
  const x0 = 260;
  line([[x0 - 40, base], [1180, base]], '#c9b9dd88', 1.5);
  label('visible light of the whole sky beyond the galaxies we count, nW m⁻² sr⁻¹', 640, 640, ease(t, 0.5, 1.5), 20, muted, 'center');
  const bars: [string, number, number, string, string][] = [
    ['2021 measurement', 17.3, 4, '', '≈ 16–19'],
    ['known galaxies', 8.2, 1.2, 'known galaxies', '≈ 8'],
    ['2024 measurement', 11.2, 1.7, 'came back lower', '11.2 ± 1.7'],
  ];
  bars.forEach(([n, v, e, ph, s], i) => {
    const a = i === 0 ? ease(t, 0.8, 2) : i === 1 ? ease(t, 3, 4) : onx(t, ph, 12, 1.5);
    const x = x0 + i * 300,
      h = v * sc * a;
    c.fillStyle = grad(x, base - h, 0, h, i === 1 ? ['#a99cf0', '#3b3c9a'] : ['#ffd9c9', '#873f40']);
    c.fillRect(x, base - h, 150, h);
    c.globalAlpha = a;
    line([[x + 75, base - (v + e) * sc], [x + 75, base - (v - e) * sc]], '#ffffffaa', 2);
    c.globalAlpha = 1;
    label(n, x + 75, base + 34, a, 20, ink, 'center');
    label(s, x + 75, base - (v + e) * sc - 16, a, 22, lime, 'center');
  });
  const q = onx(t, 'something unknown', 6, 1);
  label('twice what galaxies explain?', 410, 112, q * (1 - ease(t, 14, 15)), 22, coral, 'center');
  const ans = onx(t, 'galaxies alone', 18, 1);
  label('2024: galaxies alone can account for it', 900, 150, ans, 22, ink, 'center');
}

// ── 22 The dust that did not thin out ─────────────────────────────────────
function dustChart(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    x1 = 1120,
    y0 = 180,
    y1 = 540;
  const X = (au: number) => mix(x0, x1, (au - 10) / 50);
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  for (const au of [10, 20, 30, 40, 50, 60]) label(String(au), X(au), y1 + 30, 1, 20, muted, 'center');
  label('distance from the Sun, × Earth’s', 640, y1 + 64, 1, 20, muted, 'center');
  label('dust hits', x0 - 10, y0 - 16, 1, 20, muted, 'left');
  // Model: rises into the belt, peaks near 42, then falls.
  const model = (au: number) => Math.exp(-(((au - 41) / 11) ** 2)) * 0.85 + 0.12;
  const k = ease(t, 0.5, 5);
  c.setLineDash([6, 8]);
  line(path((u) => [X(10 + 50 * u * k), mix(y1, y0, model(10 + 50 * u * k))], 120), '#c9b9dd', 2);
  c.setLineDash([]);
  label('expected: thinning beyond the belt', X(55), y1 - 70, ease(t, 3, 4), 20, muted, 'right');
  // Measurements: follow the model, then stay high from 45 to 55.
  const m = onx(t, 'it did not', 9, 1);
  for (let i = 0; i < 26; i++) {
    const au = 15 + i * 1.6;
    if (au > 55) break;
    const v = au < 45 ? model(au) + (hash(i) - 0.5) * 0.06 : 0.82 + (hash(i) - 0.5) * 0.08;
    const a = au < 45 ? ease(t, 5 + i * 0.12, 6 + i * 0.12) : m;
    c.globalAlpha = a;
    dot(X(au), mix(y1, y0, v), 5, au < 45 ? blush : lime);
    c.globalAlpha = 1;
  }
  label('measured: still high out to ≈ 55', x1 - 60, 330, m, 22, lime, 'right');
  label('student dust counter · curve shape schematic', x1 - 60, y0 - 16, 1, 20, muted, 'right');
}
function beltExtend(t: number, g: number) {
  night(g, 160, 127);
  const s = 5.4,
    cx = 640,
    cy = 380;
  sunAt(cx, cy, 7, g);
  orbitRing(30, s, cx, cy, 0.42);
  kuiper(cx, cy, s, 0.42, g * 4, 1, ease(t, 1, 10));
  c.setLineDash([6, 10]);
  orbitRing(80, s, cx, cy, 0.42, `rgba(240,135,143,${0.6 * ease(t, 3, 6)})`);
  c.setLineDash([]);
  for (let i = 0; i < 10; i++) {
    const an = hash(i + 50) * tau,
      r = 58 + 20 * hash(i + 51),
      a = ease(t, 2 + i * 0.3, 3 + i * 0.3);
    lensGlow(cx + r * s * Math.cos(an), cy + r * s * 0.42 * Math.sin(an), 10, '#ddf65e', 0.7 * a);
  }
  label('Subaru Telescope: candidates far beyond the known edge', 640, 110, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('the belt may reach 80 × Earth’s distance, or farther', 640, 630, Math.max(onx(t, 'stretch much farther', 7, 1), ease(t, 8, 9)), 22, ink, 'center');
}

// ── 23 Pluto, still changing ──────────────────────────────────────────────
// 2025: the haze as Pluto's thermostat. Sunlight in, heat radiated away.
function hazeCool(t: number, g: number) {
  night(g, 140, 151);
  const R0 = 760,
    cx = 640,
    cy = 360 + R0 - 150;
  body('plutoEnh', cx, cy, R0);
  // Layered haze above the limb.
  for (let i = 0; i < 9; i++) {
    c.strokeStyle = `rgba(159,182,255,${0.22 - i * 0.018})`;
    c.lineWidth = 7;
    c.beginPath();
    c.arc(cx, cy, R0 + 12 + i * 11, Math.PI * 1.2, Math.PI * 1.8);
    c.stroke();
  }
  const sun = ease(t, 0.5, 2),
    ir = onx(t, 'radiating heat', 9, 1.5);
  for (let i = 0; i < 4; i++) {
    const x = 160 + i * 70,
      u = (t * 0.5 + i * 0.25) % 1;
    c.globalAlpha = sun;
    arrow(x - 60 + 40 * u, 150 + 40 * u, x + 60 + 40 * u, 230 + 40 * u, '#ffe1cf', 2.5);
    c.globalAlpha = 1;
  }
  label('sunlight', 150, 140, sun, 22, ink);
  // Heat leaving the haze as infrared, drawn as wavy arrows.
  for (let i = 0; i < 5; i++) {
    const an = Math.PI * (1.35 + i * 0.075),
      r0 = R0 + 60,
      u = (t * 0.35 + i * 0.2) % 1,
      r1 = r0 + 40 + 120 * u;
    c.globalAlpha = ir * Math.sin(Math.PI * u);
    line(path((v) => {
      const r = mix(r0, r1, v),
        wob = 8 * Math.sin(v * 18 - t * 6);
      return [cx + r * Math.cos(an) - wob * Math.sin(an), cy + r * Math.sin(an) + wob * Math.cos(an)];
    }, 40), '#f0878f', 3);
    c.globalAlpha = 1;
  }
  label('the haze radiates heat away into space', 1180, 180, ir, 22, coral, 'right');
  // A thermometer that drops as the haze does its work.
  const th = onx(t, 'cooling', 10, 3);
  c.fillStyle = '#ffffff22';
  c.fillRect(1150, 260, 16, 200);
  c.fillStyle = grad(1150, 260, 0, 200, ['#f0878f', '#9fb6ff']);
  const lvl = 200 * (0.8 - 0.45 * th);
  c.fillRect(1150, 460 - lvl, 16, lvl);
  label('colder air', 1130, 460 - lvl, th, 20, ink, 'right');
  // The telescope that confirmed it.
  const jw = onx(t, 'james webb', 2, 1);
  for (let i = 0; i < 18; i++) {
    const ring = i < 6 ? 1 : 2,
      an = (i < 6 ? i / 6 : (i - 6) / 12) * tau + (ring === 2 ? Math.PI / 12 : 0),
      rr = ring * 17;
    const x = 1080 + rr * Math.cos(an),
      y = 90 + rr * Math.sin(an);
    c.globalAlpha = jw;
    c.fillStyle = '#e8c27a';
    c.beginPath();
    for (let k = 0; k < 6; k++) c.lineTo(x + 9 * Math.cos((k * tau) / 6), y + 9 * Math.sin((k * tau) / 6));
    c.fill();
    c.globalAlpha = 1;
  }
  label('2025 · James Webb Space Telescope', 1020, 96, jw, 22, ink, 'right');
  scrim();
  label('the haze controls Pluto’s climate', 640, 630, onx(t, 'controls its climate', 6, 1), 26, ink, 'center', 'title');
  label('schematic', 80, 664, 1, 20, muted);
}
function cracks(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.sputnikGrey, 640, 360, W + 80, H + 80, 1.15 + 0.02 * t, 0.55, 0.2);
  scrim();
  // Cracks opening, then liquid nitrogen welling up and spreading out.
  const cr: [number, number][][] = [
    [[300, 200], [345, 270], [330, 350], [380, 430], [360, 500]],
    [[700, 160], [690, 240], [745, 320], [730, 400]],
    [[980, 280], [940, 370], [965, 470], [930, 540]],
  ];
  cr.forEach((pts, i) => {
    const open = ease(t, 0.8 + i * 0.8, 3 + i * 0.8),
      n = Math.max(2, Math.ceil(pts.length * open));
    const seg = pts.slice(0, n);
    line(seg, '#1a0f2a', 10);
    line(seg, '#f0878f', 4);
    const well = onx(t, 'welling up', 9 + i * 0.6, 2);
    pts.forEach(([x, y], j) => {
      if (j >= n) return;
      lensGlow(x, y, 26 + 34 * well * (0.6 + 0.4 * Math.sin(t * 1.5 + j)), '#c9b6ff', 0.55 * well);
    });
    for (let j = 0; j < 14; j++) {
      const u = (hash(j + i * 17) + t * 0.12) % 1,
        p = Math.floor(u * (seg.length - 1)),
        f = u * (seg.length - 1) - p;
      if (p + 1 >= seg.length) continue;
      const x = mix(seg[p + 1][0], seg[p][0], f),
        y = mix(seg[p + 1][1], seg[p][1], f);
      c.globalAlpha = well;
      dot(x + 8 * Math.sin(j), y, 3, '#e6deff');
      c.globalAlpha = 1;
    }
  });
  label('2026: possible liquid nitrogen rising through cracks', 80, 600, ease(t, 0.5, 1.5), 24, ink);
  label('north edge of the heart · NASA/JHUAPL/SwRI · cracks and flow drawn schematically', 80, 650, ease(t, 1, 2), 20, muted);
}

// ── 24 Still awake out there ──────────────────────────────────────────────
function whereNow(t: number, g: number) {
  night(g, 160, 131);
  const s = 4.6,
    cx = 240,
    cy = 380;
  sunAt(cx, cy, 7, g);
  [5.2, 9.5, 19.2, 30].forEach((r) => orbitRing(r, s, cx, cy, 0.4));
  kuiper(cx, cy, s, 0.4, g * 3, 0.6);
  const au = mix(43, 64, ease(t, 0.5, 8));
  const x = cx + au * s * 2.0,
    y = cy - 40;
  line([[cx, cy], [x, y]], '#f0878f66', 1.5);
  const zz = 0.5 + 0.5 * Math.sin(t * 1.5);
  craft(x, y, 11, 0, on(t, 'woke up', 1) ? 1 : 0.5 + 0.3 * zz);
  label('August 2025 → June 2026: longest hibernation, woke healthy', 640, 120, ease(t, 0.5, 1.5), 20, ink, 'center');
  label('≈ 9.5 billion km from Earth', x, y - 40, onx(t, 'woke up', 6, 1), 24, lime, 'center');
  label('signals ≈ 9 hours', x, y + 50, onx(t, 'signals now take', 9), 22, lime, 'center');
  label('Congress kept it funded', 1180, 640, onx(t, 'congress', 3, 1), 20, muted, 'right');
}
function future(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 160,
    x1 = 1120,
    y = 380;
  const k = ease(t, 0.3, 6);
  line([[x0, y], [mix(x0, x1, k), y]], '#c9b9dd99', 3);
  const ev: [number, string, string, CanvasTextAlign][] = [
    [x0, 'now: still flying', '2026', 'left'],
    [620, 'leaving the Kuiper belt', '≈ end of the decade', 'center'],
    [x1, 'beyond 100 × Earth’s distance', 'power and fuel into the 2040s', 'right'],
  ];
  ev.forEach(([x, a, b, al], i) => {
    const v = ease(t, 0.5 + i * 2, 1.5 + i * 2);
    c.globalAlpha = v;
    dot(x, y, 9, i === 0 ? coral : blush);
    c.globalAlpha = 1;
    label(a, x, i === 1 ? y + 52 : y - 44, v, 24, ink, al);
    label(b, x, i === 1 ? y + 86 : y + 52, v, 20, muted, al);
  });
  craft(mix(x0, x1, k), y - 120, 16, 0);
}

// ── 25 The edge nobody has found ──────────────────────────────────────────
function triptych(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  const a1 = ease(t, 0.3, 1.2),
    a2 = onx(t, 'a sky dark', 5, 1),
    a3 = onx(t, 'and dust', 9, 1);
  c.globalAlpha = a1;
  arro(240, 330, 250 + 2 * t, 0.01 * t);
  c.globalAlpha = a2;
  framed(P.udf, 640, 330, 390, 500, 1.3 + 0.02 * t, 0.5, 0.5);
  c.globalAlpha = a3;
  c.fillStyle = grad(850, 80, 0, 500, ['#1e1f55', '#14123a']);
  c.fillRect(850, 80, 390, 500);
  for (let i = 0; i < 16; i++) dot(880 + i * 22, 520 - (i < 9 ? 300 * Math.exp(-(((i - 7) / 3.5) ** 2)) : 270), 7, i < 9 ? blush : lime);
  c.globalAlpha = 1;
  label('how planets began', 240, 630, a1, 24, ink, 'center');
  label('how dark space is', 640, 630, a2, 24, ink, 'center');
  label('dust that will not thin out', 1045, 630, a3, 24, ink, 'center');
}
function edgeQuestion(t: number, g: number) {
  night(g, 200, 137);
  // The spacecraft heading into a belt that either fades or carries on.
  for (let i = 0; i < 600; i++) {
    const x = hash(i + 300) * W,
      y = 200 + hash(i + 301) * 360,
      fade = 1 - clamp((x - 500) / 900) * (0.5 + 0.5 * Math.sin(t * 0.3));
    c.globalAlpha = fade;
    dot(x, y, 1.6 + hash(i + 302) * 2.2, i % 6 ? '#c9b6ff' : '#f0878f');
  }
  c.globalAlpha = 1;
  craft(200 + t * 22, 380, 18, 0);
  label('does the Kuiper belt end, or keep going?', 640, 140, ease(t, 0.5, 1.5), 26, ink, 'center', 'italic');
}
function plutoEnd(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.haze, 640, 360, W + 80, H + 80, 1.1 + 0.015 * t, 0.5, 0.25);
  scrim();
  label('the next mystery: where the Sun’s wind gives way', 80, 670, ease(t, 1, 2), 20, muted);
}

function credits(t: number) {
  cover(P.pluto, 1.2 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Pluto, Charon and Arrokoth images · NASA/JHUAPL/SwRI',
    'Launch photo · NASA/KSC · Team photo · NASA/Bill Ingalls',
    'Spacecraft illustration (artist’s impression) · NASA/JHUAPL/SwRI',
    'Hubble Ultra Deep Field · NASA, ESA',
    'Paths, convection flow, haze, merger, chords, light and dust charts are schematic',
  ];
  text('Beyond Pluto', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 19));
  text('Mysteries of the Sky', 82, 530, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  journeyLine,
  heartPush,
  outward,
  edgeTease,
  title: (t) => title(t),
  padPhoto,
  launchPhoto,
  moonRace,
  rtg,
  iauVote,
  kuiperBelt,
  craftArt: (t) => craftArt(t),
  jupiterAssist,
  ioPhoto,
  hibernation,
  approachPhoto,
  silence,
  recovery,
  flybyGeom,
  signalHome,
  plutoReveal,
  sputnikPhoto: (t) => sputnikPhoto(t),
  shorelinePhoto: (t) => shorelinePhoto(t),
  convection,
  cellsPlan,
  mountainsPhoto,
  shoreMountains: (t) => shoreMountains(t),
  icebergs,
  glaciersPhoto,
  panoramaPhoto: (t) => panoramaPhoto(t),
  hazePhoto: (t) => hazePhoto(t),
  hazeChem,
  charonPhoto: (t) => charonPhoto(t),
  methaneBridge,
  downlink,
  arrivals,
  hubbleSearch,
  courseChange,
  occultation,
  shapeGuess,
  farOut,
  teamPhoto,
  arrokothPhoto,
  gentleMerge,
  arrokothPush,
  twoIdeas,
  arrokothColor,
  pair,
  zodiacal,
  udfPhoto,
  cobBars,
  dustChart,
  beltExtend,
  hazeCool,
  arrokothFlash,
  cracks,
  whereNow,
  future,
  triptych,
  edgeQuestion,
  plutoEnd: (t) => plutoEnd(t),
  credits: (t) => credits(t),
};
arriveByMosaic(['title', 'padPhoto', 'approachPhoto', 'plutoReveal', 'sputnikPhoto', 'mountainsPhoto', 'panoramaPhoto', 'charonPhoto', 'arrokothPhoto', 'udfPhoto', 'hazeCool', 'plutoEnd']);
cutTo(['journeyLine']);
Object.assign(window, { newHorizonsFrame: episodeFrame(scenes) });
