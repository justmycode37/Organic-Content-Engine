// "The Visitor From Another Star". The ESO artist's view and deep VLT image of
// ʻOumuamua, Pan-STARRS1, Hubble's 2I/Borisov and 3I/ATLAS and Rubin Observatory
// are real images, palette-graded; orbits, light curves, shapes, pushes and
// populations are schematic (sizes and motions exaggerated).
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, at, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, dusk, globe, sphere, framed, label, stars, photoShot, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './oumuamua/words.json';
import artistUrl from './oumuamua/artist.jpg';
import deepUrl from './oumuamua/deep.jpg';
import ps1Url from './oumuamua/ps1.jpg';
import borisovUrl from './oumuamua/borisov.jpg';
import atlasUrl from './oumuamua/atlas.jpg';
import rubinUrl from './oumuamua/rubin.jpg';

setTimeline(words as [string, number][]);
const raw = { artist: load(artistUrl), deep: load(deepUrl), ps1: load(ps1Url), borisov: load(borisovUrl), atlas: load(atlasUrl), rubin: load(rubinUrl) };
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, k === 'ps1' || k === 'rubin' ? 1.1 : k === 'deep' ? 1.2 : 1.05);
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
function star(x: number, y: number, r: number, a = 1) {
  lensGlow(x, y, r * 4, '#ffe1cf', 0.5 * a);
  sphere(x, y, r, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
}
/** A dark, reddish elongated body; `spin` turns it, `tumble` tips it toward us. */
const bumps = Array.from({ length: 24 }, (_, i) => 0.86 + 0.22 * hash(i + 4));
function rock(x: number, y: number, len: number, wid: number, angle: number, tumble = 0, a = 1) {
  const L = len * (0.25 + 0.75 * Math.abs(Math.cos(tumble)));
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const q = (i / 24) * tau,
      b = bumps[i % 24];
    const px = Math.cos(q) * L * b,
      py = Math.sin(q) * wid * b;
    if (i) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  c.closePath();
  const g = c.createLinearGradient(-L, -wid, L * 0.4, wid);
  g.addColorStop(0, '#e2a68f');
  g.addColorStop(0.45, '#8a4a49');
  g.addColorStop(1, '#2a1520');
  c.fillStyle = g;
  c.fill();
  c.restore();
}
// Projected Solar System: x, y in the planets' plane (AU), z up out of it.
const tilt = 0.38;
const proj = (x: number, y: number, z: number, s: number, cx = 640, cy = 380): [number, number] => [cx + x * s, cy + y * s * tilt - z * s * 0.92];
function orbit(r: number, s: number, cx = 640, cy = 380, col = '#c9b6ff44') {
  c.strokeStyle = col;
  c.lineWidth = 1.3;
  c.beginPath();
  c.ellipse(cx, cy, r * s, r * s * tilt, 0, 0, tau);
  c.stroke();
}
// ʻOumuamua's hyperbola: q = 0.255 AU, e = 1.20, arriving from high above the plane.
const e = 1.2,
  pq = 0.255 * (1 + e),
  nuMax = Math.acos(-1 / e) * 0.86;
const hyp = (nu: number) => {
  const r = pq / (1 + e * Math.cos(nu)),
    xo = r * Math.cos(nu),
    yo = r * Math.sin(nu);
  const x = xo * Math.cos(0.9) - yo * 0.53 * Math.sin(0.9),
    y = xo * Math.sin(0.9) + yo * 0.53 * Math.cos(0.9);
  return [x, y, -yo * 0.85, r] as const;
};
// Kepler time table: dt ∝ r² dν, so the body races through perihelion.
const kt: [number, number][] = [];
{
  let T = 0;
  for (let i = 0; i <= 600; i++) {
    const nu = -nuMax + (2 * nuMax * i) / 600;
    kt.push([T, nu]);
    T += hyp(nu)[3] ** 2;
  }
  for (const k of kt) k[0] /= T;
}
const nuAt = (u: number) => {
  const lo = kt.findIndex(([T]) => T >= u);
  return lo <= 0 ? kt[lo < 0 ? 600 : 0][1] : mix(kt[lo - 1][1], kt[lo][1], (u - kt[lo - 1][0]) / (kt[lo][0] - kt[lo - 1][0]));
};
/** The flyby. `u` runs 0…1 along the path; trail drawn behind the body. */
function flybyView(u: number, g: number, s = 190, cx = 640, cy = 380, planets = true) {
  if (planets) {
    [[0.39, 'mercury'], [0.72, 'venus'], [1, 'earth'], [1.52, 'mars']].forEach(([r, b], i) => {
      orbit(r as number, s, cx, cy);
      const a = 0.4 + i * 1.7 + g * (0.25 / (r as number) ** 1.5);
      const [x, y] = proj((r as number) * Math.cos(a), (r as number) * Math.sin(a), 0, s, cx, cy);
      globe(b as 'earth', x, y, 4 + 2 * (i === 2 ? 1 : 0), { lon: g });
    });
  }
  globe('sun', cx, cy, 16, { lon: g * 0.05 });
  lensGlow(cx, cy, 60, '#ffe1cf', 0.6);
  const nu = nuAt(u);
  const pts = path((q) => {
    const [x, y, z] = hyp(-nuMax + (nu + nuMax) * q);
    return proj(x, y, z, s, cx, cy);
  }, 160);
  line(pts, '#f0878fbb', 2);
  const ahead = path((q) => {
    const [x, y, z] = hyp(nu + (nuMax - nu) * q);
    return proj(x, y, z, s, cx, cy);
  }, 80);
  c.setLineDash([5, 8]);
  line(ahead, '#f0878f44', 1.5);
  c.setLineDash([]);
  const [x, y, z] = hyp(nu);
  const [px, py] = proj(x, y, z, s, cx, cy);
  lensGlow(px, py, 14, '#ffd9c9', 0.9);
  dot(px, py, 3.5, '#fff4ea');
  return [px, py] as const;
}

// ── 01 Opening ────────────────────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.deep, 800, 360, 720, 420, 1.03 + 0.03 * t, 0.5, 0.5);
  label('19 October 2017', 110, 560, ease(t, 0.5, 1.5), 28, plateInk, 'left', 'title');
  label('a point of light, moving fast', 112, 600, ease(t, 1, 2), 20, plateInk);
  const size = W / 16,
    fill = ease(t, 2.5, 5.5) * 0.3 + ease(t, 6, 9.5) * 0.7;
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
    cover(kind < 0.4 ? P.artist : kind < 0.6 ? P.deep : kind < 0.8 ? P.borisov : P.atlas, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
}
function flyby(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 140, 3, 1);
  flybyView(lim(0.2 + t * 0.022, 0, 0.98), g);
  label('in from between the stars, once around the Sun, and out', 640, 660, ease(t, 1, 2), 22, ink, 'center');
}
function tumbleRock(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 220, 5, 0.5);
  lensGlow(1180, 120, 260, '#ffe1cf', 0.35);
  rock(640, 360, 230, 46, -0.3 + t * 0.05, t * 0.8);
  label('a strange shape', 640, 600, on(t, 'strange shape', 1), 22, ink, 'center');
  label('a motion nobody could fully explain', 640, 636, on(t, 'moved in a way', 1), 22, muted, 'center');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.artist, 860, 360, 900, 820, 1.08 + 0.015 * t, 0.55, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Visitor From', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('Another Star', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
}

// ── 02 Found on the way out ───────────────────────────────────────────────
const ps1Photo = photoShot(() => P.ps1, 0.5, 0.5, 'Pan-STARRS1 on Haleakalā, Maui', 1.04, 0.025);
function blinkFind(t: number, g: number) {
  c.fillStyle = '#0a0918';
  c.fillRect(-40, -40, W + 80, H + 80);
  // Four survey frames, the field fixed; one dot hops between them.
  const f = Math.floor(t * 1.2) % 4;
  for (let i = 0; i < 260; i++) {
    const x = 120 + hash(i) * 1040,
      y = 80 + hash(i + 1) * 520,
      r = 0.6 + 2.2 * hash(i + 2) ** 4;
    lensGlow(x, y, r * 5, '#ffe1cf', 0.35);
    dot(x, y, r, '#fff4ea');
  }
  const x = 560 + f * 34,
    y = 330 - f * 9;
  lensGlow(x, y, 12, '#ffd9c9', 0.9);
  dot(x, y, 2.4, '#ffffff');
  c.strokeStyle = coral;
  c.lineWidth = 1.5;
  c.globalAlpha = on(t, 'robert weryk', 1);
  c.beginPath();
  c.arc(x, y, 18, 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label(`frame ${f + 1} of 4`, 1160, 120, 1, 18, muted, 'right');
  label('Robert Weryk spots a moving dot', 120, 660, on(t, 'robert weryk', 1), 22, ink);
}
function passTimeline(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 180,
    x1 = 1100,
    y = 380;
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  const days = (d: number) => mix(x0, x1, d / 60); // day 0 = 1 September 2017
  const ev: [number, string, string, string][] = [
    [9, '9 Sep', 'closest to the Sun', 'closest pass by the sun'],
    [44, '14 Oct', 'closest to Earth · ≈ 60 × the Moon’s distance', 'it had passed earth'],
    [49, '19 Oct', 'discovered', 'by the time anyone'],
  ];
  ev.forEach(([d, dt, what, ph], i) => {
    const a = on(t, ph, 1);
    const x = days(d);
    c.globalAlpha = a;
    dot(x, y, 6, i === 2 ? lime : blush);
    c.globalAlpha = 1;
    label(dt, i === 1 ? x - 8 : i === 2 ? x + 8 : x, y + 40, a, 20, ink, i === 1 ? 'right' : i === 2 ? 'left' : 'center');
    label(what, i === 1 ? x - 8 : i === 2 ? x + 8 : x, i === 1 ? y - 60 : y - 28, a, 18, i === 2 ? lime : muted, i === 1 ? 'right' : i === 2 ? 'left' : 'center');
  });
  const prog = days(lim(ease(t, 0.5, 20) * 60, 0, 60));
  arrow(x0, y + 90, prog, y + 90, '#f0878f88', 2);
  label('already leaving', 1100, y + 140, on(t, 'it was leaving', 1), 24, coral, 'right');
}

// ── 03 An orbit with no return ────────────────────────────────────────────
function ellipses(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 7, 1);
  globe('sun', 640, 380, 16, { lon: g * 0.05 });
  lensGlow(640, 380, 60, '#ffe1cf', 0.6);
  [[0.9, 0.2, 0.3], [2.4, 0.6, 1.3], [5, 0.9, 2.2], [3.2, 0.75, 4.1]].forEach(([a, ecc, rot], i) => {
    const k = ease(t, 0.6 + i * 1.2, 1.6 + i * 1.2);
    const pts = path((u) => {
      const E = u * tau,
        x = a * (Math.cos(E) - ecc),
        y = a * Math.sqrt(1 - ecc * ecc) * Math.sin(E);
      return proj(x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot), 0, 75);
    }, 200);
    line(pts.slice(0, 1 + Math.floor(200 * k)), '#c9b6ff88', 1.5);
  });
  label('bound orbits: closed ellipses', 640, 120, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('a few nudged onto paths only just open', 640, 650, on(t, 'only just open', 1), 20, muted, 'center');
}
function hyperbola(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 9, 1);
  orbit(1, 150);
  flybyView(lim(0.05 + 0.04 * t, 0, 0.97), g, 150, 640, 380, false);
  label('an open path: a hyperbola', 640, 120, on(t, 'hyperbola', 1), 26, ink, 'center', 'title');
  label('never to return', 640, 650, on(t, 'never to return', 1), 22, coral, 'center');
}

// ── 24 Weighing a path ────────────────────────────────────────────────────
function positions(t: number, g: number) {
  c.fillStyle = '#0a0918';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 200, 11, 0.3);
  const n = Math.floor(lim(t * 1.4, 0, 22));
  for (let i = 0; i < n; i++) {
    const u = i / 22,
      x = 200 + u * 880,
      y = 520 - 260 * u + 120 * u * u + (hash(i) - 0.5) * 6;
    lensGlow(x, y, 10, '#ffd9c9', 0.6);
    dot(x, y, 3, blush);
    label(`night ${i + 1}`, x, y + 26, i === n - 1 ? 1 : 0, 14, muted, 'center');
  }
  const k = on(t, 'pinned down', 1.5);
  c.globalAlpha = k;
  line(path((u) => [200 + u * 880, 520 - 260 * u + 120 * u * u], 100), '#f0878fcc', 2);
  c.globalAlpha = 1;
  label('each night: a position against the stars', 640, 110, ease(t, 0.5, 1.5), 22, ink, 'center');
}
function eccentricity(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 180,
    x1 = 1100,
    y = 420;
  const X = (v: number) => mix(x0, x1, v / 1.4);
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  for (const v of [0, 0.5, 1, 1.2]) {
    line([[X(v), y - 8], [X(v), y + 8]], '#c9b9dd', 1.5);
    label(v.toFixed(v === 1.2 ? 1 : v === 0.5 ? 1 : 0), X(v), y + 40, v === 1.2 ? 0 : 1, 18, muted, 'center');
  }
  // Shapes above the line: circle, ellipse, open curve.
  const shape = (cx: number, ecc: number, a: number) => {
    c.globalAlpha = a;
    if (ecc < 1) {
      c.strokeStyle = '#c9b6ff';
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(cx, 260, 60, 60 * Math.sqrt(1 - ecc * ecc), 0, 0, tau);
      c.stroke();
    } else line(path((u) => [cx + 50 - 70 * Math.cosh((u - 0.5) * 3) * 0.5, 260 + 60 * Math.sinh((u - 0.5) * 3) * 0.5], 60), coral, 2);
    c.globalAlpha = 1;
  };
  shape(X(0), 0, on(t, 'a circle has zero', 1));
  shape(X(0.6), 0.75, on(t, 'an ellipse', 1));
  shape(X(1.2), 1.2, on(t, 'above one', 1));
  label('open', X(1.2), 350, on(t, 'above one', 1), 18, coral, 'center');
  const k = on(t, 'came out at', 1);
  c.globalAlpha = k;
  lensGlow(X(1.2), y, 20, lime, 0.8);
  dot(X(1.2), y, 6, lime);
  c.globalAlpha = 1;
  label('ʻOumuamua: e ≈ 1.2', X(1.2), y + 80, k, 26, lime, 'center');
}

// ── 04 Too fast to stay ───────────────────────────────────────────────────
function speedFall(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 13, 1);
  // Reach perihelion (the speed peak) just as Titan says "eighty-eight", then carry on outward.
  let uPeri = 0.5;
  for (let q = 0, best = Infinity; q <= 1; q += 0.002) if (Math.abs(nuAt(q)) < best) [best, uPeri] = [Math.abs(nuAt(q)), q];
  const tp = Math.min(at('88 kilometers') + 0.8, 20);
  const u = t < tp ? uPeri * ease(t, 0.5, tp) : lim(uPeri + (t - tp) * 0.012, 0, 0.62);
  const [px, py] = flybyView(u, g, 210, 520, 360);
  const r = hyp(nuAt(u))[3];
  const v = Math.sqrt(26.3 ** 2 + (2 * 29.78 ** 2) / r);
  label(`${v.toFixed(0)} km/s`, px + 20, py - 18, 1, 22, lime);
  label('far out: ≈ 26 km/s', 1180, 160, on(t, '26 kilometers', 1), 24, lime, 'right');
  label('at the Sun: ≈ 88 km/s', 1180, 200, on(t, '88 kilometers', 1), 24, lime, 'right');
  label('gravity bends the path but cannot hold it', 640, 650, on(t, 'could not hold it', 1), 22, ink, 'center');
}

// ── 23 Out of the glare ───────────────────────────────────────────────────
function fromAbove(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 180, 17, 0.5);
  // Vega high above the plane, the path dropping steeply in.
  const [vx, vy] = [300, 110];
  lensGlow(vx, vy, 26, '#d6d0ff', 0.9);
  dot(vx, vy, 3, '#ffffff');
  label('Vega · Lyra', vx + 20, vy + 6, on(t, 'vega', 1), 20, ink);
  orbit(1, 230, 640, 430);
  orbit(0.39, 230, 640, 430);
  globe('sun', 640, 430, 18, { lon: g * 0.05 });
  lensGlow(640, 430, 70, '#ffe1cf', 0.6);
  const u = lim(0.1 + 0.026 * t, 0, 0.75);
  flybyView(u, g, 230, 640, 430, false);
  // The glare: a soft bright wedge around the Sun as seen from Earth.
  const glare = on(t, 'daytime glare', 1.5);
  c.fillStyle = `rgba(255,225,207,${0.12 * glare})`;
  c.beginPath();
  c.ellipse(640, 360, 220, 170, 0, 0, tau);
  c.fill();
  label('hidden in the Sun’s glare', 640, 650, glare, 22, coral, 'center');
  label('from high above the planets’ plane', 1180, 120, on(t, 'high above', 1), 22, ink, 'right');
}

// ── 05 A messenger ────────────────────────────────────────────────────────
function nameCard(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 80, 19, 1);
  label('ʻOumuamua', 640, 300, ease(t, 0.4, 1.4), 96, ink, 'center', 'title');
  label('“a messenger from afar, arriving first”', 640, 370, on(t, 'it means', 1), 26, muted, 'center', 'italic');
  const steps: [string, string][] = [
    ['C/2017 U1 · comet?', 'cataloged as a comet'],
    ['A/2017 U1 · asteroid?', 'then as an asteroid'],
    ['1I · first interstellar object', 'official designation'],
  ];
  steps.forEach(([s, ph], i) => {
    const a = on(t, ph, 1),
      dim = i < 2 ? 1 - 0.6 * on(t, steps[i + 1][1], 1) : 1;
    label(s, 260 + i * 380, 520, a * dim, 24, i === 2 ? ink : muted, 'center');
    if (i < 2) arrow(380 + i * 380, 512, 410 + i * 380, 512, `rgba(201,185,221,${a})`, 2);
  });
}

// ── 06 Expected, in theory ────────────────────────────────────────────────
function ejection(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#1e1f55', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 80, 23, 1);
  const cx = 640,
    cy = 380;
  for (let r = 60; r < 420; r += 5) {
    c.strokeStyle = `rgba(169,156,240,${0.06})`;
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(cx, cy, r, r * 0.35, 0, 0, tau);
    c.stroke();
  }
  star(cx, cy, 22);
  const pa = t * 0.35;
  globe('jupiter', cx + 230 * Math.cos(pa), cy + 230 * 0.35 * Math.sin(pa), 16, { lon: g });
  // Bodies slung outward after close passes.
  for (let i = 0; i < 26; i++) {
    const t0 = hash(i) * 22,
      a0 = hash(i + 1) * tau,
      dt = t - t0;
    if (dt < 0) continue;
    const r = 230 + dt * (40 + 50 * hash(i + 2));
    const x = cx + r * Math.cos(a0),
      y = cy + r * 0.35 * Math.sin(a0) - dt * 4 * (hash(i + 3) - 0.5);
    lensGlow(x, y, 8, '#ffd9c9', 0.5);
    dot(x, y, 2, '#fff4ea');
  }
  label('young giant planets fling leftovers out of their systems', 640, 120, on(t, 'when planets form', 1), 22, ink, 'center');
}
function galaxyDrift(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 260, 29, 0.3);
  for (let i = 0; i < 160; i++) {
    const x = (hash(i) * W + t * 12 * (hash(i + 1) - 0.4)) % W,
      y = hash(i + 2) * H;
    dot(x, y, 1.6, '#f0878f');
  }
  label('the galaxy should be full of drifting fragments', 640, 650, ease(t, 0.5, 1.5), 22, ink, 'center');
}

// ── 07 A spinning sliver ──────────────────────────────────────────────────
const bright = (ph: number) => 0.55 + 0.45 * Math.cos(2 * ph) * (0.8 + 0.2 * Math.cos(ph * 0.37));
function lightCurve(t: number, g: number) {
  dusk(g, 0.3);
  const ph = t * 0.9;
  rock(300, 300, 150, 30, -0.2, ph);
  lensGlow(300, 300, 90 * bright(ph), '#ffe1cf', 0.18);
  const x0 = 540,
    x1 = 1120,
    y0 = 160,
    y1 = 460;
  line([[x0, y1], [x1, y1]], '#c9b9dd66', 1);
  line([[x0, y0], [x0, y1]], '#c9b9dd66', 1);
  label('brightness', x0 - 10, y0 - 14, 1, 16, muted, 'left');
  label('hours →', x1, y1 + 30, 1, 16, muted, 'right');
  const span = 14;
  const curve = path((u) => [mix(x0, x1, u), mix(y1, y0, bright(ph - (1 - u) * span))], 220);
  line(curve, '#ffe1cf', 2.2);
  dot(x1, mix(y1, y0, bright(ph)), 5, coral);
  label('≈ 10 × change in brightness', 1120, 520, on(t, 'factor of 10', 1), 24, lime, 'right');
  label('broad side, then narrow edge', 300, 460, on(t, 'broad side', 1), 20, ink, 'center');
  label('tumbling', 300, 500, on(t, 'tumbling', 1), 22, coral, 'center');
}

// ── 08 Cigar or pancake ───────────────────────────────────────────────────
function shapes(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 31, 1);
  rock(380, 330, 200, 34, -0.15, t * 0.5);
  label('a long cigar', 380, 520, ease(t, 0.5, 1.5), 24, ink, 'center');
  const k = on(t, 'pancakelike', 1.2);
  c.save();
  c.globalAlpha = k;
  c.translate(900, 330);
  const s = Math.cos(t * 0.5);
  c.scale(1, 0.15 + 0.85 * Math.abs(s));
  const gr = c.createRadialGradient(-50, -40, 10, 0, 0, 170);
  gr.addColorStop(0, '#e2a68f');
  gr.addColorStop(0.6, '#8a4a49');
  gr.addColorStop(1, '#2a1520');
  c.fillStyle = gr;
  c.beginPath();
  c.arc(0, 0, 160, 0, tau);
  c.fill();
  c.restore();
  label('or a flat disk', 900, 520, k, 24, ink, 'center');
  label('a few hundred metres across at most', 640, 640, on(t, 'few hundred', 1), 24, lime, 'center');
}
const artistPhoto = photoShot(() => P.artist, 0.55, 0.5, 'ʻOumuamua, an artist’s impression · ESO/M. Kornmesser', 1.05, 0.03);

// ── 09 Red and quiet ──────────────────────────────────────────────────────
function quiet(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 37, 1);
  globe('sun', 120, 360, 40, { lon: g * 0.05 });
  lensGlow(120, 360, 140, '#ffe1cf', 0.6);
  // A normal comet: coma and tail away from the Sun.
  const ca = on(t, 'a comet passing', 1);
  c.globalAlpha = ca;
  const tail = c.createLinearGradient(520, 220, 1000, 140);
  tail.addColorStop(0, '#d6d0ffaa');
  tail.addColorStop(1, '#d6d0ff00');
  c.fillStyle = tail;
  c.beginPath();
  c.moveTo(520, 210);
  c.lineTo(1000, 120);
  c.lineTo(1010, 190);
  c.closePath();
  c.fill();
  lensGlow(520, 220, 40, '#d6d0ff', 0.8);
  c.globalAlpha = 1;
  label('a comet: gas, dust, a tail', 520, 290, ca, 20, muted, 'center');
  rock(560, 480, 70, 14, 0.2, t * 0.9);
  label('ʻOumuamua: no dust, no gas seen', 560, 580, on(t, 'no dust at all', 1), 22, ink, 'center');
  label('slightly red', 760, 480, on(t, 'slightly red', 1), 20, coral);
  label('Spitzer: no glow of carbon dioxide', 1180, 650, on(t, 'spitzer', 1), 20, muted, 'right');
}

// ── 10 The last look ──────────────────────────────────────────────────────
const deepPhoto = photoShot(() => P.deep, 0.5, 0.5, 'ʻOumuamua at centre, stars trailed · ESO/K. Meech et al.', 1.05, 0.02);
function outbound(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 160, 41, 0.5);
  const s = 13;
  globe('sun', 160, 380, 10, { lon: g * 0.05 });
  [[1, 'Earth'], [5.2, 'Jupiter'], [9.5, 'Saturn'], [19.2, 'Uranus'], [30, 'Neptune']].forEach(([r, n]) => {
    c.strokeStyle = '#c9b6ff33';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(160, 380, (r as number) * s * 2.4, (r as number) * s * 2.4 * tilt, 0, -1, 1);
    c.stroke();
    label(n as string, 160 + (r as number) * s * 2.4, 380 + 24, 1, 14, muted, 'center');
  });
  const yr = mix(2018, 2026, ease(t, 0.5, 18));
  const r = 2 + (yr - 2018) * 5.6;
  const x = 160 + r * s * 2.4;
  lensGlow(x, 360, 10, '#ffd9c9', 0.8);
  dot(x, 360, 2.5, '#fff4ea');
  label(String(Math.floor(yr)), x, 330, 1, 20, ink, 'center');
  label('Hubble’s last look: January 2018', 640, 120, on(t, 'january 2018', 1), 22, ink, 'center');
}

// ── 11 An unexplained push ────────────────────────────────────────────────
function pushPath(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 43, 1);
  globe('sun', 180, 520, 30, { lon: g * 0.05 });
  lensGlow(180, 520, 110, '#ffe1cf', 0.6);
  const k = ease(t, 0.5, 16);
  const grav = path((u) => [220 + u * 860 * k, 470 - u * 280 * k], 80);
  const real = path((u) => [220 + u * 860 * k, 470 - u * 280 * k - 70 * (u * k) ** 1.6 * on(t, 'pushed very slightly', 3)], 80);
  c.setLineDash([6, 8]);
  line(grav, '#c9b9dd', 1.8);
  c.setLineDash([]);
  line(real, coral, 2.4);
  const end = real[real.length - 1];
  lensGlow(end[0], end[1], 12, '#ffd9c9', 0.9);
  dot(end[0], end[1], 3, '#fff4ea');
  label('gravity alone', grav[grav.length - 1][0], grav[grav.length - 1][1] + 30, ease(t, 2, 3), 18, muted, 'center');
  label('observed', end[0], end[1] - 22, on(t, 'pushed very slightly', 1), 18, coral, 'center');
  label('< 1/1000 of the Sun’s pull · fading with distance', 640, 650, on(t, 'less than a thousandth', 1), 22, lime, 'center');
  label('offset exaggerated', 1180, 560, 1, 16, muted, 'right');
}

// ── 12 Not like a comet ───────────────────────────────────────────────────
function cometJets(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 47, 1);
  // Left: a comet nucleus with jets, spinning up. Right: ʻOumuamua, steady.
  const spin = t * (0.6 + 0.08 * t);
  rock(340, 360, 60, 40, spin, 0);
  for (let j = 0; j < 3; j++) {
    const a = spin + j * 2.1;
    const gr = c.createLinearGradient(340, 360, 340 + 180 * Math.cos(a), 360 + 180 * Math.sin(a));
    gr.addColorStop(0, '#d6d0ffcc');
    gr.addColorStop(1, '#d6d0ff00');
    c.strokeStyle = gr;
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(340 + 40 * Math.cos(a), 360 + 40 * Math.sin(a));
    c.lineTo(340 + 180 * Math.cos(a), 360 + 180 * Math.sin(a));
    c.stroke();
  }
  label('a comet: gas jets push it and change its spin', 340, 600, ease(t, 0.5, 1.5), 20, muted, 'center');
  rock(940, 360, 130, 26, -0.2, t * 0.8);
  label('ʻOumuamua: no gas seen · spin barely changed', 940, 600, on(t, 'none was seen', 1), 20, ink, 'center');
}

// ── 13 A light sail? ──────────────────────────────────────────────────────
function sail(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 53, 1);
  globe('sun', 120, 360, 50, { lon: g * 0.05 });
  lensGlow(120, 360, 180, '#ffe1cf', 0.6);
  for (let i = 0; i < 9; i++) {
    const y = 200 + i * 40,
      x = 260 + ((t * 160 + i * 60) % 420);
    arrow(x, y, x + 50, y, '#ffe1cf88', 2);
  }
  // An edge-on thin sheet, slowly turning.
  const ang = Math.sin(t * 0.4) * 0.5;
  c.save();
  c.translate(880, 360);
  c.rotate(ang);
  c.fillStyle = grad(-6, -160, 12, 0, ['#e2a68f', '#8a4a49']);
  c.fillRect(-3, -160, 6, 320);
  c.restore();
  label('a sheet < 1 mm thick, pushed by sunlight', 880, 600, on(t, 'thin sheet', 1), 22, ink, 'center');
  label('artificial? nothing in the data required it', 880, 640, on(t, 'unconvincing', 1), 20, muted, 'center');
}

// ── 14 Exotic ices ────────────────────────────────────────────────────────
function ices(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 59, 1);
  sphere(360, 340, 110, ['#ffffff', '#d6d0ff', '#6d5fc4', '#1e1f55']);
  label('frozen hydrogen?', 360, 520, on(t, 'frozen hydrogen', 1), 24, ink, 'center');
  const k = on(t, 'frozen nitrogen', 1.2);
  c.globalAlpha = k;
  globe('mercury', 920, 300, 120, { lon: 2, light: [-0.7, -0.3, 0.6] });
  c.globalAlpha = 1;
  // A chip knocked off the surface.
  const fly = on(t, 'knocked off', 3);
  rock(920 - 200 * fly, 440 + 60 * fly, 26, 10, 0.4 + t, 0, k);
  label('a nitrogen-ice chip from a Pluto-like world?', 920, 560, k, 22, ink, 'center');
  label('each with problems of its own', 640, 650, on(t, 'problems of its own', 1), 20, muted, 'center');
}

// ── 15 Hydrogen in the ice ────────────────────────────────────────────────
function hydrogenIce(t: number, g: number) {
  dusk(g, 0.3);
  // A slab of icy surface, cosmic rays striking, H₂ trapped then released.
  c.fillStyle = grad(0, 420, 0, 300, ['#a99cf0', '#3b3c9a', '#1e1f55']);
  c.fillRect(-40, 420, W + 80, 340);
  for (let i = 0; i < 14; i++) {
    const tt = (t * 0.6 + hash(i) * 6) % 6,
      x = 120 + hash(i + 1) * 1040;
    if (tt < 1) line([[x - 160 * (1 - tt), 80 + 340 * tt], [x - 160 * (1 - tt) + 30, 80 + 340 * tt - 70]], '#d6d0ff99', 1.5);
  }
  label('cosmic rays split water in the ice', 640, 110, on(t, 'cosmic rays', 1), 22, ink, 'center');
  const trapped = ease(t, 2, 10);
  const warm = on(t, 'warmed up', 3);
  for (let i = 0; i < 80; i++) {
    if (hash(i + 30) > trapped) continue;
    const x = 80 + hash(i + 31) * 1120,
      y0 = 460 + hash(i + 32) * 220;
    const rise = warm * (80 + 300 * hash(i + 33)) * clamp((t - (5 + hash(i) * 3)) / 5);
    dot(x + rise * 0.1, y0 - Math.max(0, rise), 2.4, rise > 40 ? lime : '#ffffff');
  }
  label('hydrogen trapped in the ice', 640, 720 - 60, trapped * (1 - warm), 20, muted, 'center');
  label('warmed by the Sun: hydrogen escapes, almost invisibly', 640, 380, warm, 22, lime, 'center');
  label('the leading explanation', 1180, 160, on(t, 'most likely', 1), 22, ink, 'right');
}

// ── 22 Where did it come from? ────────────────────────────────────────────
function traceBack(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 120, 61, 0.3);
  const back = ease(t, 0.5, 16);
  for (let i = 0; i < 40; i++) {
    const x = hash(i) * W,
      y = 80 + hash(i + 1) * 540;
    const dx = (hash(i + 2) - 0.5) * 300 * back,
      dy = (hash(i + 3) - 0.5) * 200 * back;
    line([[x, y], [x + dx, y + dy]], '#ffe1cf22', 1);
    lensGlow(x + dx, y + dy, 9, '#ffe1cf', 0.6);
    dot(x + dx, y + dy, 2, '#fff4ea');
  }
  line([[640, 380], [640 - 520 * back, 380 - 200 * back]], '#f0878fcc', 2);
  dot(640, 380, 4, coral);
  label('running the path backward', 640, 110, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('no convincing home star', 640, 598, on(t, 'no convincing match', 1), 22, coral, 'center');
  label('moving like the average nearby star', 640, 636, on(t, 'average motion', 1), 20, muted, 'center');
}

// ── 17–18 Later visitors ──────────────────────────────────────────────────
const borisovPhoto = photoShot(() => P.borisov, 0.5, 0.5, '2I/Borisov, an interstellar comet · NASA, ESA, D. Jewitt', 1.05, 0.03);
const atlasPhoto = photoShot(() => P.atlas, 0.5, 0.5, '3I/ATLAS, July 2025 · NASA, ESA, D. Jewitt', 1.05, 0.03);
function speeds(t: number, g: number) {
  dusk(g, 0.3);
  const rows: [string, number, string][] = [
    ['1I ʻOumuamua', 26, 'ʻoumuamua had been'],
    ['2I Borisov', 32, 'ʻoumuamua had been'],
    ['3I/ATLAS', 58, 'close to 60'],
  ];
  rows.forEach(([n, v, ph], i) => {
    const a = i < 2 ? ease(t, 0.4 + i * 0.4, 1.4 + i * 0.4) : on(t, ph, 1);
    const y = 260 + i * 110;
    c.fillStyle = grad(320, y, 700, 0, i === 2 ? ['#f0878f', '#ffd9c9'] : ['#6d5fc4', '#a99cf0']);
    c.fillRect(320, y - 18, (v / 60) * 700 * a, 36);
    label(n, 300, y + 8, a, 22, ink, 'right');
    label(`≈ ${v} km/s`, 330 + (v / 60) * 700 * a, y + 8, a, 22, lime);
  });
  label('speed before falling toward the Sun', 640, 140, 1, 22, muted, 'center');
}

// ── 19 How many are out there? ────────────────────────────────────────────
function population(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 100, 67, 0.3);
  globe('sun', 640, 380, 8, { lon: g * 0.05 });
  const s = 9.5;
  orbit(1, s * 3, 640, 380, '#c9b6ff88');
  const k = on(t, 'within the orbit of neptune', 4);
  orbit(30, s * 1.75, 640, 380, `rgba(201,182,255,${0.5 * k + 0.1})`);
  const one = on(t, 'inside the orbit of the earth', 1);
  lensGlow(640 + 20, 380 - 2, 10, lime, one);
  dot(640 + 20, 380 - 2, 2.4 * one, lime);
  for (let i = 0; i < 1600 * k; i++) {
    const r = Math.sqrt(hash(i)) * 30 * s * 1.75,
      a = hash(i + 1) * tau;
    dot(640 + r * Math.cos(a), 380 + r * Math.sin(a) * tilt, 1.1, '#f0878f');
  }
  label('≈ 1 inside Earth’s orbit at any moment', 640, 110, one, 22, lime, 'center');
  label('thousands within Neptune’s', 640, 650, k, 22, ink, 'center');
}
const rubinPhoto = photoShot(() => P.rubin, 0.5, 0.45, 'Vera C. Rubin Observatory, Cerro Pachón, Chile', 1.04, 0.02);

// ── 25 Pieces of other worlds ─────────────────────────────────────────────
function otherWorlds(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 140, 71, 0.3);
  star(640, 380, 16);
  const sys: [number, number][] = [[160, 140], [1120, 150], [180, 620], [1110, 600], [400, 90]];
  sys.forEach(([x, y], i) => {
    lensGlow(x, y, 18, i % 2 ? '#d6d0ff' : '#ffd9a8', 0.8);
    for (let j = 0; j < 3; j++) {
      const u = ((t * 0.05 + j / 3 + hash(i) * 0.3) % 1) * ease(t, 0.5 + i * 0.4, 2 + i * 0.4);
      const px = mix(x, 640, u),
        py = mix(y, 380, u) + Math.sin(u * 6 + i) * 20;
      lensGlow(px, py, 10, i % 2 ? '#d6d0ff' : '#ffd9c9', 0.7);
      sphere(px, py, 4, i % 2 ? ['#fff4ea', '#a99cf0', '#3b3c9a'] : ['#fff4ea', '#ffd9c9', '#8a4a49']);
    }
  });
  label('fragments of other planetary systems, delivered to us', 640, 660, on(t, 'pieces of other', 1), 22, ink, 'center');
}

// ── 20 The chase ──────────────────────────────────────────────────────────
function intercept(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 73, 1);
  globe('sun', 160, 380, 26, { lon: g * 0.05 });
  globe('earth', 520, 380, 20, { lon: g });
  const L2 = [600, 380];
  const wait = 1 - on(t, 'then fly to meet', 1);
  const go = on(t, 'then fly to meet', 8);
  const ship = [L2[0] + 380 * go, L2[1] - 160 * go * (2 - go)];
  label('waiting near Earth', 600, 450, wait * ease(t, 1, 2), 18, muted, 'center');
  dot(ship[0] + 3 * Math.sin(t * 2) * wait, ship[1], 4, '#ffffff');
  lensGlow(ship[0], ship[1], 10, '#ffffff', 0.6);
  const target = [1100 - 120 * go, 120 + 200 * go];
  line([[1180, 40], [target[0], target[1]]], '#d6d0ff66', 1.5);
  lensGlow(target[0], target[1], 16, '#d6d0ff', 0.8 * ease(t, 2, 3));
  label('Comet Interceptor (ESA)', 640, 120, on(t, 'comet interceptor', 1), 26, ink, 'center', 'title');
  label('a visitor from another star?', 1100, 600, on(t, 'if we are lucky', 1), 22, coral, 'right');
}

// ── 21 Messenger ──────────────────────────────────────────────────────────
function towardPegasus(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 240, 79, 0.5);
  const sq: [number, number][] = [[760, 200], [1020, 220], [1000, 440], [740, 430]];
  c.globalAlpha = ease(t, 0.5, 1.8) * 0.8;
  line([...sq, sq[0]], '#c9b9dd66', 1.5);
  c.globalAlpha = 1;
  sq.forEach(([x, y]) => {
    lensGlow(x, y, 14, '#ffe1cf', 0.7);
    dot(x, y, 2.6, '#fff4ea');
  });
  label('Pegasus', 880, 170, ease(t, 0.5, 1.5), 22, muted, 'center', 'caps');
  const u = ease(t, 0, 30);
  const x = mix(260, 860, u),
    y = mix(560, 330, u);
  line([[200, 600], [x, y]], '#f0878f55', 1.5);
  rock(x, y, 70 * (1 - 0.6 * u), 15 * (1 - 0.6 * u), -0.4, t * 0.8);
  label('heading toward Pegasus, never to return', 640, 650, on(t, 'pegasus', 1), 22, ink, 'center');
}
const artistEnd = photoShot(() => P.artist, 0.6, 0.5, 'ʻOumuamua', 1.12, 0.02);

function credits(t: number) {
  cover(P.artist, 1.2 + 0.01 * t, 0.55, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'ʻOumuamua illustration · ESO/M. Kornmesser, CC BY 4.0',
    'Deep image of ʻOumuamua · ESO/K. Meech et al., CC BY 4.0',
    'Pan-STARRS1 · PS1 Science Consortium · 2I/Borisov, 3I/ATLAS · NASA, ESA, D. Jewitt',
    'Rubin Observatory · NSF–DOE Vera C. Rubin Observatory, CC BY 4.0',
    'Orbits, light curves, shapes, pushes and counts are schematic; motions exaggerated',
  ];
  text('The Visitor From Another Star', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 19));
  text('Mysteries of the Sky', 82, 530, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  flyby,
  tumbleRock,
  title: (t) => title(t),
  ps1Photo,
  blinkFind,
  passTimeline,
  ellipses,
  hyperbola,
  positions,
  eccentricity,
  speedFall,
  fromAbove,
  nameCard,
  ejection,
  galaxyDrift,
  lightCurve,
  shapes,
  artistPhoto,
  quiet,
  deepPhoto,
  outbound,
  pushPath,
  cometJets,
  sail,
  ices,
  hydrogenIce,
  traceBack,
  borisovPhoto,
  atlasPhoto,
  speeds,
  population,
  rubinPhoto,
  otherWorlds,
  intercept,
  towardPegasus,
  artistEnd,
  credits: (t) => credits(t),
};
arriveByMosaic(['title', 'ps1Photo', 'artistPhoto', 'deepPhoto', 'borisovPhoto', 'atlasPhoto', 'rubinPhoto', 'artistEnd']);
cutTo(['flyby']);
Object.assign(window, { oumuamuaFrame: episodeFrame(scenes) });
