// "The Galaxies That Spin Too Fast". Hubble, GALEX/NASA and Chandra images and the
// Vera Rubin photograph are real and palette-graded; curves, halos, simulations and
// detectors are schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot, contours } from './aurora-scenes.ts';
import { lime, hash, cue, on, dusk, globe, sphere, framed, framedPoint, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './dark-matter/words.json';
import andromedaUrl from './dark-matter/andromeda.jpg';
import bulletUrl from './dark-matter/bullet.jpg';
import ringUrl from './dark-matter/ring-cluster.jpg';
import comaUrl from './dark-matter/coma.jpg';
import abellUrl from './dark-matter/abell.jpg';
import rubinUrl from './dark-matter/rubin.jpg';
import milkyUrl from './aurora/milky-way.jpg';

setTimeline(words as [string, number][]);
const raw = {
  andromeda: load(andromedaUrl),
  bullet: load(bulletUrl),
  ring: load(ringUrl),
  coma: load(comaUrl),
  abell: load(abellUrl),
  rubin: load(rubinUrl),
  milky: load(milkyUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'earth'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, k === 'milky' ? 1.2 : k === 'rubin' ? 1.1 : 1.05);
  }),
});

// ── Shared: a rotating spiral of stars, and a rotation-curve plot ─────────
const starsGal = Array.from({ length: 1400 }, (_, i) => ({
  r: 0.04 + 0.96 * hash(i) ** 0.7,
  a: hash(i + 7) * tau,
  arm: i % 2,
  s: hash(i + 3),
}));
/** v(r): flat (dark halo) or Keplerian-like falling beyond the bright centre. */
const vFlat = (r: number) => 1 - Math.exp(-r / 0.12);
const vKep = (r: number) => (r < 0.25 ? vFlat(r) / vFlat(0.25) * 0.98 : 0.98 * Math.sqrt(0.25 / r));
function spiral(cx: number, cy: number, R: number, t: number, flat = 1, tilt = 0.45, rot = 0.3) {
  lensGlow(cx, cy, R * 0.5, '#ffd9c9', 0.6);
  for (const s of starsGal) {
    const v = mix(vKep(s.r), vFlat(s.r), flat);
    const ang = s.a + (v / Math.max(0.05, s.r)) * t * 0.25;
    // Two-armed pattern: a density wave fixed in shape.
    const armA = s.arm * Math.PI + Math.log(s.r + 0.05) * 2.4 + 0.2 * t;
    const near = Math.cos(2 * (ang - armA));
    if (near < 0.2 && s.s > 0.35) continue;
    const x = Math.cos(ang + rot) * s.r * R,
      y = Math.sin(ang + rot) * s.r * R * tilt;
    c.globalAlpha = 0.35 + 0.5 * s.s;
    dot(cx + x, cy + y, 0.8 + 1.4 * s.s * (1 - s.r * 0.5), s.s > 0.85 ? '#ffd9c9' : '#d6d0ff');
  }
  c.globalAlpha = 1;
}
function curveAxes(x0: number, y0: number, x1: number, y1: number, xl = 'distance from the centre →', yl = 'orbital speed') {
  line([[x0, y0], [x1, y0]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label(xl, x1, y0 + 34, 1, 18, muted, 'right');
  label(yl, x0 - 6, y1 - 14, 1, 18, muted);
}
function plotCurve(fn: (u: number) => number, x0: number, y0: number, x1: number, y1: number, draw: number, color: string, w = 2.5, dash = false) {
  if (dash) c.setLineDash([8, 8]);
  line(path((u) => [mix(x0, x1, u * draw), mix(y0, y1, fn(u * draw))], 160), color, w);
  c.setLineDash([]);
}

// ── 01 Opening ────────────────────────────────────────────────────────────
function openPlate(t: number, g: number) {
  const cream = c.createLinearGradient(0, 0, W, H);
  cream.addColorStop(0, '#efe7da');
  cream.addColorStop(1, '#ddd1c0');
  c.fillStyle = cream;
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.andromeda, 820, 360, 620, 600, 1.05 + 0.03 * t, 0.5, 0.5);
  const size = W / 16,
    fill = ease(t, 0.8, 4) * 0.3 + ease(t, 4.5, 9) * 0.7;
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
    cover(kind < 0.35 ? P.coma : kind < 0.7 ? P.abell : P.ring, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  void g;
}
function spinDemo(t: number, g: number, forceFlat = false) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#120f2c', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 140, 3, 1.5);
  const flat = forceFlat ? 1 : on(t, 'just as fast', 1.5);
  spiral(560, 360, 420, t, flat);
  // Speed arrows at three radii.
  [0.3, 0.6, 0.9].forEach((r, i) => {
    const v = mix(vKep(r), vFlat(r), flat);
    const x = 560 + r * 420,
      y = 360;
    arrow(x, y, x, y - 130 * v, i === 2 ? lime : '#ffd9c9', 3);
  });
  label(flat > 0.5 ? 'measured: just as fast far out' : 'expected: slower far out', 1000, 620, 1, 24, flat > 0.5 ? lime : ink, 'center');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.andromeda, 880, 360, 860, 820, 1.1 + 0.015 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Galaxies That', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('Spin Too Fast', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
}

// ── 02 Planets slow down outward ──────────────────────────────────────────
function planets(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 100, 5, 1);
  const cx = 420,
    cy = 380;
  globe('sun', cx, cy, 40, { lon: g * 0.1 });
  const list: [string, number, number, string][] = [
    ['Mercury', 70, 48, 'mercury'],
    ['Earth', 140, 30, 'the earth'],
    ['Neptune', 330, 5.4, 'neptune'],
  ];
  list.forEach(([name, r, v, ph], i) => {
    c.strokeStyle = '#c9b6ff33';
    c.beginPath();
    c.ellipse(cx, cy, r * 1.1, r * 0.8, 0, 0, tau);
    c.stroke();
    const a = (t * v) / (r * 0.6) + i;
    const x = cx + r * 1.1 * Math.cos(a),
      y = cy + r * 0.8 * Math.sin(a);
    sphere(x, y, i === 2 ? 10 : 7, ['#ffffff', i === 2 ? '#9aa6f0' : '#ffd2a8', '#3b3c9a']);
    const a2 = on(t, ph, 1);
    label(`${name} · ≈ ${v} km/s`, 900, 220 + i * 70, a2, 26, lime);
  });
}
function keplerCurve(t: number, g: number) {
  dusk(g, 0.4);
  const x0 = 200,
    y0 = 560,
    x1 = 1100,
    y1 = 160;
  curveAxes(x0, y0, x1, y1, 'distance from the Sun →');
  plotCurve((u) => Math.sqrt(0.04 / Math.max(0.04, u)), x0, y0, x1, y1, ease(t, 0.3, 3), '#ffd9c9');
  [[0.04, 'Mercury'], [0.1, 'Earth'], [0.9, 'Neptune']].forEach(([u, n], i) => {
    const x = mix(x0, x1, u as number),
      y = mix(y0, y1, Math.sqrt(0.04 / Math.max(0.04, u as number)));
    const a = ease(t, 1 + i * 0.6, 1.6 + i * 0.6);
    lensGlow(x, y, 16, '#ffd2a8', a);
    label(n as string, x + 14, y - 14, a, 20, ink);
  });
  label('falls steadily outward', 800, 300, ease(t, 2, 3), 24, ink);
}

// ── 03 What a galaxy should do ────────────────────────────────────────────
function andromedaLight(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.andromeda, 640, 330, W + 80, 600, 1.1 + 0.03 * t, 0.5, 0.5);
  scrim(260);
  // Brightness profile along the major axis.
  line(path((u) => [mix(140, 1140, u), 640 - 120 * Math.exp(-Math.abs(u - 0.5) / 0.08)], 200), '#ffd9c9', 2.5);
  label('light: concentrated at the centre', 640, 520, ease(t, 0.5, 1.5), 22, ink, 'center');
}
function expectCurve(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    y0 = 560,
    x1 = 1100,
    y1 = 160;
  curveAxes(x0, y0, x1, y1);
  plotCurve(vKep, x0, y0, x1, y1, ease(t, 0.3, 4), '#ffd9c9', 2.5, true);
  label('expected if mass follows light', 760, 330, ease(t, 1.5, 2.5), 24, ink);
}

// ── 20 Weighing with orbits ───────────────────────────────────────────────
function orbitEquation(t: number) {
  contours(t);
  lensGlow(640, 330, 420, '#873f40', 0.3);
  const gl: [string, number][] = [['M', 0], ['=', 1], ['v²', 2], ['r', 3], ['/', 4], ['G', 5]];
  gl.forEach(([s, i]) => {
    const a = ease(t, 0.3 + i * 0.35, 0.9 + i * 0.35);
    label(s, 330 + i * 120, 350 + 10 * (1 - a), a, 100, ink, 'center', 'italic');
  });
  label('mass inside the orbit', 330, 420, on(t, 'mass inside', 1), 20, muted, 'center');
  label('speed, squared', 570, 420, on(t, 'speed squared', 1), 20, muted, 'center');
  label('radius', 690, 450, on(t, 'the radius', 1), 20, muted, 'center');
  label('gravitational constant', 930, 420, on(t, 'gravitational constant', 1), 20, muted, 'center');
  label('the Sun, from the Earth’s year', 640, 560, on(t, 'mass of the sun', 1), 24, ink, 'center');
}
function massGrow(t: number, g: number) {
  dusk(g, 0.3);
  spiral(420, 380, 300, t, 1, 0.5);
  const k = ease(t, 0.5, 5);
  for (const [r, m, col] of [[0.4, 1, '#ffd9c9'], [0.8, 2, lime]] as [number, number, string][]) {
    c.strokeStyle = col;
    c.lineWidth = 2;
    c.setLineDash([6, 6]);
    c.beginPath();
    c.ellipse(420, 380, r * 300, r * 150, 0, 0, tau);
    c.stroke();
    c.setLineDash([]);
    const h = 120 * m * k;
    c.fillStyle = grad(0, 560 - h, 0, h, [col, col + '66']);
    c.fillRect(840 + (m - 1) * 160, 560 - h, 100, h);
    label(m === 1 ? 'radius r' : 'radius 2r', 890 + (m - 1) * 160, 600, 1, 20, ink, 'center');
  }
  label('same speed, twice the radius → twice the mass', 640, 120, on(t, 'mass inside must', 1), 24, lime, 'center');
}

// ── 04 Zwicky and the Coma Cluster ────────────────────────────────────────
function clusterSim(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 9, 1);
  const glow = on(t, 'unseen matter', 2);
  lensGlow(640, 360, 420, '#6d5fc4', 0.15 + 0.4 * glow);
  for (let i = 0; i < 90; i++) {
    const a = hash(i) * tau + t * (0.5 + hash(i + 3)),
      r = 60 + 260 * hash(i + 5),
      esc = i % 9 === 0 ? 1 - glow : 0;
    const rr = r + esc * t * 40;
    c.save();
    c.translate(640 + rr * Math.cos(a), 360 + rr * 0.6 * Math.sin(a));
    c.rotate(hash(i + 8) * 3);
    c.scale(1, 0.5);
    lensGlow(0, 0, 10 + 8 * hash(i + 2), hash(i + 4) > 0.5 ? '#ffd9c9' : '#d6d0ff', 0.9);
    c.restore();
  }
  label('far too fast for the visible mass', 640, 640, on(t, 'far too fast', 1), 24, ink, 'center');
  label('“dunkle Materie” · dark matter', 640, 100, on(t, 'dark matter', 1), 28, ink, 'center', 'italic');
}

// ── 05 Vera Rubin ─────────────────────────────────────────────────────────
function rubinPhoto(t: number, g: number) {
  dusk(g, 0.6);
  framed(P.rubin, 800, 360, 820, 640, 1.03 + 0.02 * t, 0.5, 0.45);
  label('Vera Rubin', 100, 560, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
  label('Carnegie Institution, Washington', 102, 604, on(t, 'carnegie', 1), 22, muted);
}
function doorSign(t: number, g: number) {
  dusk(g, 0.5);
  // A door with a plain figure; a paper skirt is added.
  c.fillStyle = grad(440, 120, 0, 520, ['#3b2a44', '#2a1d3a']);
  c.fillRect(440, 120, 400, 540);
  c.fillStyle = '#e9e2d6';
  const cx = 640,
    cy = 330;
  c.beginPath();
  c.arc(cx, cy - 90, 26, 0, tau);
  c.fill();
  c.fillRect(cx - 28, cy - 58, 56, 110);
  c.fillRect(cx - 26, cy + 52, 20, 90);
  c.fillRect(cx + 6, cy + 52, 20, 90);
  const k = on(t, 'paper skirt', 1);
  if (k > 0) {
    c.save();
    c.globalAlpha = k;
    c.translate(0, -20 * (1 - k));
    c.fillStyle = '#ffd9c9';
    c.beginPath();
    c.moveTo(cx - 30, cy + 20);
    c.lineTo(cx + 30, cy + 20);
    c.lineTo(cx + 62, cy + 110);
    c.lineTo(cx - 62, cy + 110);
    c.closePath();
    c.fill();
    c.restore();
  }
  label('Palomar Observatory, 1965', 640, 100, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
}

// ── 06 The spectrograph and the Doppler shift ─────────────────────────────
function spectrograph(t: number, g: number) {
  dusk(g, 0.4);
  // Faint light → image tube (amplified) → plate.
  const y = 360;
  for (let k = 0; k < 8; k++) {
    const f = (t * 0.4 + k / 8) % 1;
    lensGlow(mix(80, 420, f), y + 20 * Math.sin(k), 6, '#ffd9c9', 0.5);
  }
  c.fillStyle = grad(420, y - 80, 260, 160, ['#3b3c9a', '#6d5fc4']);
  c.fillRect(420, y - 80, 260, 160);
  lensGlow(550, y, 100, '#c9e2ff', 0.4 + 0.2 * Math.sin(t * 3));
  label('image tube', 550, y + 120, 1, 22, ink, 'center');
  for (let k = 0; k < 8; k++) {
    const f = (t * 0.4 + k / 8) % 1;
    lensGlow(mix(680, 900, f), y + 30 * Math.sin(k), 14, '#fff4ea', 0.8);
  }
  c.fillStyle = grad(900, y - 120, 260, 240, ['#e9e2d6', '#d9cfc0']);
  c.fillRect(900, y - 120, 260, 240);
  const dev = ease(t, 2, 6);
  c.fillStyle = `rgba(42,29,58,${(0.8 * dev).toFixed(2)})`;
  c.fillRect(1020, y - 110, 6, 220);
  label('photographic plate', 1030, y + 160, 1, 22, ink, 'center');
  label('hours instead of nights', 640, 140, on(t, 'few hours', 1), 26, lime, 'center');
}
function dopplerLine(t: number, g: number) {
  dusk(g, 0.4);
  const x0 = 200,
    x1 = 1080;
  const shift = Math.sin(t * 0.6);
  const b = c.createLinearGradient(x0, 0, x1, 0);
  ['#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffd9c9'].forEach((col, i) => b.addColorStop(i / 4, col));
  c.fillStyle = b;
  c.fillRect(x0, 300, x1 - x0, 80);
  const lx = 640 + 90 * shift;
  lensGlow(lx, 340, 40, '#fff4ea', 0.9);
  c.fillStyle = '#ffffff';
  c.fillRect(lx - 3, 300, 6, 80);
  c.setLineDash([5, 6]);
  line([[640, 280], [640, 400]], '#ffffff66', 1.5);
  c.setLineDash([]);
  label('hydrogen line, at rest', 640, 270, 1, 20, muted, 'center');
  label(shift < -0.2 ? 'moving toward us → bluer' : shift > 0.2 ? 'moving away → redder' : '', 640, 460, 1, 26, ink, 'center');
  // Source moving to and fro.
  sphere(640 + 160 * shift, 580, 20, ['#ffffff', '#d6d0ff', '#6d5fc4']);
  arrow(640 + 160 * shift, 580, 640 + 160 * shift + 60 * Math.cos(t * 0.6), 580, '#ffd9c9', 2);
}

// ── 07 Andromeda's two sides ──────────────────────────────────────────────
function andromedaTilt(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.andromeda, 640, 360, W + 80, H + 80, 1.2 + 0.02 * t, 0.5, 0.5);
  // The major axis as a slit, with approaching and receding sides.
  c.save();
  c.translate(640, 360);
  c.rotate(-0.62);
  c.setLineDash([8, 8]);
  line([[-520, 0], [520, 0]], '#ffffffaa', 1.5);
  c.setLineDash([]);
  const a = on(t, 'one side is', 1);
  if (a > 0) {
    for (let k = 0; k < 6; k++) {
      const f = (t * 0.4 + k / 6) % 1;
      lensGlow(-420 + 300 * f, -40, 14, '#9aa6f0', a * (1 - f));
      lensGlow(420 - 300 * f, 40, 14, coral, a * (1 - f));
    }
  }
  c.restore();
  label('toward us: bluer', 300, 600, on(t, 'toward blue', 1), 22, '#c9d6ff', 'center');
  label('away: redder', 980, 160, on(t, 'toward red', 1), 22, coral, 'center');
  label('Andromeda · ≈ 2.5 million light-years', 80, 650, ease(t, 0.5, 1.5), 22, muted);
}
function rotationBuild(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    y0 = 560,
    x1 = 1100,
    y1 = 160;
  curveAxes(x0, y0, x1, y1);
  const n = Math.floor(30 * ease(t, 0.3, 10));
  for (let i = 0; i < n; i++) {
    const u = 0.03 + i * 0.032;
    dot(mix(x0, x1, u), mix(y0, y1, vFlat(u) * 0.95) + 6 * (hash(i) - 0.5), 4, '#fff4ea');
  }
}

// ── 08 The flat curve; many galaxies ──────────────────────────────────────
function flatCurve(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    y0 = 560,
    x1 = 1100,
    y1 = 160;
  curveAxes(x0, y0, x1, y1);
  plotCurve(vKep, x0, y0, x1, y1, 1, '#ffd9c988', 2, true);
  label('expected', mix(x0, x1, 0.9), mix(y0, y1, vKep(0.9)) + 30, 1, 20, muted, 'center');
  for (let i = 0; i < 30; i++) {
    const u = 0.03 + i * 0.032;
    dot(mix(x0, x1, u), mix(y0, y1, vFlat(u) * 0.95) + 6 * (hash(i) - 0.5), 4, '#fff4ea');
  }
  const f = on(t, 'did not fall', 1.5);
  plotCurve((u) => vFlat(u) * 0.95, x0, y0, x1, y1, f, lime, 3);
  label('≈ 250 km/s, far out', 900, mix(y0, y1, 0.95) - 20, on(t, 'around 250', 1), 26, lime, 'center');
  label('Rubin & Ford, 1970', 200, 120, on(t, 'published their', 1), 24, ink, 'left', 'title');
}
function manyCurves(t: number, g: number) {
  dusk(g, 0.3);
  for (let i = 0; i < 12; i++) {
    const x = 120 + (i % 4) * 270,
      y = 150 + Math.floor(i / 4) * 170;
    const a = ease(t, 0.3 + i * 0.4, 0.9 + i * 0.4);
    if (a <= 0) continue;
    c.globalAlpha = a;
    c.save();
    c.translate(x + 110, y);
    c.scale(1, 0.4);
    lensGlow(0, -60, 50, '#d6d0ff', 0.4);
    c.restore();
    line([[x, y + 100], [x + 220, y + 100]], '#c9b9dd66', 1);
    const sc = 0.7 + 0.3 * hash(i);
    line(path((u) => [x + u * 220, y + 100 - 80 * sc * vFlat(u * (0.8 + 0.4 * hash(i + 2)))], 50), '#ffd9c9', 2);
    c.globalAlpha = 1;
  }
  label('spiral after spiral: flat', 640, 660, ease(t, 2, 3), 26, ink, 'center');
}

// ── 09 Radio hydrogen beyond the stars ────────────────────────────────────
function hiDisk(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 13, 1);
  const k = on(t, 'extends far beyond', 1.5);
  // Cold hydrogen disk, two to three times wider than the stars.
  c.save();
  c.translate(640, 330);
  c.scale(1, 0.4);
  const hi = c.createRadialGradient(0, 0, 40, 0, 0, 560 * (0.4 + 0.6 * k));
  hi.addColorStop(0, '#6d5fc455');
  hi.addColorStop(0.7, '#b073c433');
  hi.addColorStop(1, '#b073c400');
  c.fillStyle = hi;
  c.beginPath();
  c.arc(0, 0, 560, 0, tau);
  c.fill();
  c.restore();
  spiral(640, 330, 220, t, 1, 0.4, 0);
  label('cold hydrogen, seen at 21 cm', 1000, 170, k, 22, '#d8c9e6', 'center');
  const f = on(t, 'stayed flat', 1.5);
  const x0 = 220,
    x1 = 1060,
    y0 = 640;
  line([[x0, y0], [x1, y0]], '#c9b9dd66', 1);
  line(path((u) => [mix(x0, x1, u * f), y0 - 70 * vFlat(u * f * 3)], 80), lime, 2.5);
  label('still flat', x1, y0 - 80, f, 22, lime, 'right');
}

// ── 10 A halo nobody could see ────────────────────────────────────────────
function halo(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 17, 1);
  const k = on(t, 'huge roughly', 2);
  const R = 300 * (0.6 + 0.4 * k);
  const hg = c.createRadialGradient(640, 360, 20, 640, 360, R);
  hg.addColorStop(0, `rgba(109,95,196,${(0.45 * k).toFixed(2)})`);
  hg.addColorStop(1, 'rgba(109,95,196,0)');
  c.fillStyle = hg;
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 160; i++) {
    const a = hash(i) * tau + t * 0.05,
      r = R * Math.sqrt(hash(i + 3));
    c.globalAlpha = 0.25 * k;
    dot(640 + r * Math.cos(a), 360 + r * Math.sin(a), 1.4, '#b9a9ff');
  }
  c.globalAlpha = 1;
  spiral(640, 360, 200, t, 1, 0.35, 0.2);
  label('several times the mass of the stars', 640, 650, on(t, 'outweighing them', 1), 26, lime, 'center');
}
function stability(t: number, g: number) {
  dusk(g, 0.3);
  // Left: a bare disk buckles into a bar; right: with a halo it stays calm.
  const bar = ease(t, 1, 8);
  c.save();
  c.translate(340, 360);
  c.rotate(t * 0.3);
  c.scale(1 + 0.8 * bar, 1 - 0.55 * bar);
  for (let i = 0; i < 500; i++) {
    const a = hash(i) * tau,
      r = 150 * Math.sqrt(hash(i + 2));
    dot(r * Math.cos(a), r * Math.sin(a) * 0.5, 1.2, '#d6d0ff');
  }
  c.restore();
  label('disk alone: unstable', 340, 600, 1, 22, ink, 'center');
  lensGlow(940, 360, 260, '#6d5fc4', 0.4);
  spiral(940, 360, 160, t, 1, 0.5, 0);
  label('with a heavy halo: steady', 940, 600, 1, 22, ink, 'center');
}

// ── 11 The Milky Way; 22 dwarfs ───────────────────────────────────────────
function mwOrbit(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.milky, 640, 360, W + 80, H + 80, 1.15 + 0.02 * t, 0.5, 0.5);
  scrim(260);
  label('Sun: ≈ 230 km/s', 100, 560, ease(t, 2, 3), 30, lime);
  label('one lap ≈ 230 million years', 100, 604, on(t, 'million years', 1), 26, lime);
  void g;
}
function dwarfs(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 19, 1);
  spiral(420, 380, 200, t, 1, 0.45, 0.2);
  // Faint dwarfs orbiting; one magnified.
  for (let k = 0; k < 8; k++) {
    const a = k * 0.8 + t * 0.05,
      r = 250 + 40 * hash(k);
    lensGlow(420 + r * Math.cos(a), 380 + r * 0.6 * Math.sin(a), 12, '#d6d0ff', 0.6);
  }
  const z = on(t, 'stars inside them', 1.2);
  if (z > 0) {
    c.globalAlpha = z;
    lensGlow(960, 340, 200, '#6d5fc4', 0.5);
    c.strokeStyle = '#c9b6ff66';
    c.beginPath();
    c.arc(960, 340, 180, 0, tau);
    c.stroke();
    for (let i = 0; i < 40; i++) {
      const a = hash(i) * tau + t * (1.5 + hash(i + 2)),
        r = 140 * Math.sqrt(hash(i + 4));
      dot(960 + r * Math.cos(a), 340 + r * Math.sin(a), 2.2, '#fff4ea');
    }
    c.globalAlpha = 1;
  }
  label('a few thousand stars, moving far too fast', 960, 570, z, 22, ink, 'center');
  label('needs hundreds × more mass than its stars', 960, 610, on(t, 'hundreds of times', 1), 24, lime, 'center');
}

// ── 12 Lensing; 13 the Bullet Cluster ─────────────────────────────────────
function lensing(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 23, 1);
  // Side view: background galaxy, cluster mass, observer.
  const sx = 120,
    mx = 620,
    ox = 1160,
    y = 360;
  lensGlow(sx, y, 26, '#ffd9c9', 0.9);
  lensGlow(mx, y, 140, '#6d5fc4', 0.6);
  for (let k = 0; k < 7; k++) lensGlow(mx + (hash(k) - 0.5) * 120, y + (hash(k + 3) - 0.5) * 100, 10, '#d6d0ff', 0.8);
  globe('earth', ox, y, 14, { lon: g * 0.3 });
  const f = (t * 0.3) % 1;
  for (const s of [-1, 1]) {
    const pts = path((u) => {
      const x = mix(sx, ox, u);
      const bend = 90 * Math.sin(Math.PI * u) ** 0.8;
      return [x, y + s * bend];
    }, 80);
    line(pts, '#ffd9c988', 2);
    const p = pts[Math.floor(f * 80)];
    lensGlow(p[0], p[1], 10, '#fff4ea', 0.9);
  }
  label('mass bends light', mx, 160, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('whether it shines or not', mx, 600, on(t, 'shines or not', 1), 22, '#d8c9e6', 'center');
}
function bulletSim(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 29, 1);
  // Two clusters pass through each other: gas slows (coral), mass passes (lilac).
  const p = ease(t, 0.5, 12);
  const dx = mix(-380, 280, p),
    gasDx = mix(-380, 80, Math.min(1, p * 1.3)) * (1 - 0.3 * p);
  for (const s of [-1, 1]) {
    const mx = 640 + s * dx,
      gx = 640 + s * gasDx * 0.9;
    lensGlow(mx, 360, 170, '#6d5fc4', 0.55);
    c.strokeStyle = '#b9a9ff88';
    for (let k = 1; k <= 3; k++) {
      c.beginPath();
      c.ellipse(mx, 360, 50 * k, 40 * k, 0, 0, tau);
      c.stroke();
    }
    lensGlow(gx, 360, 110, coral, 0.7);
    for (let k = 0; k < 8; k++) lensGlow(mx + (hash(k + (s > 0 ? 9 : 0)) - 0.5) * 120, 360 + (hash(k + 4) - 0.5) * 120, 8, '#ffe1cf', 0.9);
  }
  label('hot gas (X-rays)', 640, 220, on(t, 'hot gas', 1), 22, coral, 'center');
  label('most of the mass (lensing)', 640, 560, on(t, 'most of the mass', 1), 22, '#c9b6ff', 'center');
}

// ── 14 What is it? ────────────────────────────────────────────────────────
function candidates(t: number, g: number) {
  dusk(g, 0.4);
  const rows: [string, string][] = [
    ['ordinary gas or dust', 'ordinary gas'],
    ['faint stars or black holes', 'faint stars'],
  ];
  rows.forEach(([s, ph], i) => {
    const a = on(t, ph, 1);
    const y = 240 + i * 110;
    label(s, 260, y, a, 34, ink, 'left', 'title');
    const x = on(t, ph, 3);
    if (x > 0.5) line([[240, y - 12], [240 + 640 * (x - 0.5) * 2, y - 12]], coral, 3);
  });
  const r = on(t, 'five to one', 1);
  if (r > 0) {
    for (let k = 0; k < 6; k++) sphere(320 + k * 110, 520, 30, k < 5 ? ['#c9b6ff', '#6d5fc4', '#1e1f55'] : ['#ffffff', '#ffd9c9', '#f0878f']);
    label('dark matter ≈ 5 × ordinary matter', 640, 620, r, 28, lime, 'center');
  }
}
function particles(t: number, g: number) {
  dusk(g, 0.4);
  // A silhouette of a person with faint particles streaming through.
  c.fillStyle = grad(560, 180, 160, 460, ['#3b2a44', '#2a1d3a']);
  c.beginPath();
  c.arc(640, 220, 46, 0, tau);
  c.fill();
  c.beginPath();
  c.moveTo(560, 290);
  c.lineTo(720, 290);
  c.lineTo(740, 560);
  c.lineTo(540, 560);
  c.closePath();
  c.fill();
  for (let i = 0; i < 160; i++) {
    const f = (t * 0.35 + hash(i)) % 1,
      y = hash(i + 3) * H;
    const x = mix(-40, W + 40, f);
    lensGlow(x, y, 4, '#b9a9ff', 0.6);
  }
  label('feels gravity, barely touches light or atoms', 640, 640, ease(t, 0.5, 1.5), 24, ink, 'center');
}

// ── 21 The cosmic web ─────────────────────────────────────────────────────
const webNodes = Array.from({ length: 14 }, (_, i) => [140 + hash(i * 3) * 1000, 100 + hash(i * 3 + 1) * 520] as [number, number]);
function cosmicWeb(t: number, g: number) {
  dusk(g, 0.2);
  const k = ease(t, 0.5, 18);
  for (let i = 0; i < 1600; i++) {
    const x0 = hash(i * 5) * W,
      y0 = hash(i * 5 + 1) * H;
    // Pull toward the nearest node, or onto the filament between two nodes.
    let best = 1e9,
      tx = x0,
      ty = y0;
    for (let a = 0; a < webNodes.length; a++) {
      const [nx, ny] = webNodes[a],
        [mx, my] = webNodes[(a + 3) % webNodes.length];
      const dx = mx - nx,
        dy = my - ny,
        L2 = dx * dx + dy * dy;
      const u = clamp(((x0 - nx) * dx + (y0 - ny) * dy) / L2);
      const px = nx + u * dx,
        py = ny + u * dy,
        d = (x0 - px) ** 2 + (y0 - py) ** 2;
      if (d < best) {
        best = d;
        tx = px + (hash(i + 9) - 0.5) * 14;
        ty = py + (hash(i + 11) - 0.5) * 14;
      }
    }
    const x = mix(x0, tx, k * 0.95),
      y = mix(y0, ty, k * 0.95);
    c.globalAlpha = 0.25 + 0.5 * k;
    dot(x, y, 1.3, hash(i + 2) > 0.85 ? '#ffd9c9' : '#c9c6ff');
  }
  c.globalAlpha = 1;
  if (k > 0.6) webNodes.forEach(([x, y]) => lensGlow(x, y, 30, '#ffd2a8', 0.5 * (k - 0.6) * 2.5));
  label('galaxies form in the dense knots', 640, 650, on(t, 'dense knots', 1), 24, ink, 'center');
}
function ripples(t: number, g: number) {
  dusk(g, 0.2);
  // An almost smooth early universe: faint mottling.
  for (let i = 0; i < 260; i++) {
    const v = hash(i + 3);
    lensGlow(hash(i) * W + 10 * Math.sin(t * 0.3 + i), hash(i + 1) * H, 60 + 50 * hash(i + 2), v > 0.5 ? '#f0878f' : '#6d5fc4', 0.08 + 0.06 * Math.sin(t * 0.5 + i));
  }
  label('1 part in 100,000', 640, 360, on(t, 'one part in', 1) || on(t, '100000', 1), 34, lime, 'center');
}

// ── 15 Underground xenon ──────────────────────────────────────────────────
function xenon(t: number, g: number) {
  dusk(g, 0.3);
  c.fillStyle = grad(0, 0, 0, 200, ['#2e1d2d', '#1a1026']);
  c.fillRect(-40, -40, W + 80, 220);
  // Cosmic rays stopped in the rock.
  for (let k = 0; k < 5; k++) {
    const f = (t * 0.6 + k / 5) % 1;
    line([[200 + k * 220, -20], [200 + k * 220 + 20 * f, -20 + 180 * f]], '#ffd9c9aa', 2);
  }
  const cx = 640,
    top = 240,
    w = 360,
    h = 360;
  c.fillStyle = grad(cx - w / 2, top, 0, h, ['#3b4c9a', '#1e2a6e']);
  c.fillRect(cx - w / 2, top, w, h);
  for (let i = 0; i < 12; i++) {
    dot(cx - w / 2 + 20 + i * 29, top + 10, 8, '#c9a86a');
    dot(cx - w / 2 + 20 + i * 29, top + h - 10, 8, '#c9a86a');
  }
  label('liquid xenon', cx, top + h / 2, 1, 24, ink, 'center');
  label('signals so far: 0', 1000, 400, on(t, 'so far', 1), 30, lime, 'center');
}

// ── 17 Or different gravity ───────────────────────────────────────────────
function mond(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    y0 = 520,
    x1 = 760,
    y1 = 180;
  curveAxes(x0, y0, x1, y1);
  for (let i = 0; i < 18; i++) {
    const u = 0.04 + i * 0.053;
    dot(mix(x0, x1, u), mix(y0, y1, vFlat(u) * 0.9), 3.5, '#fff4ea');
  }
  plotCurve((u) => vFlat(u) * 0.9, x0, y0, x1, y1, ease(t, 0.5, 3), '#c9b6ff');
  plotCurve((u) => vFlat(u) * 0.88 + 0.01, x0, y0, x1, y1, on(t, 'predicts flat', 2), coral, 2, true);
  label('dark matter halo', 780, 260, 1, 20, '#c9b6ff');
  label('modified gravity', 780, 300, on(t, 'predicts flat', 1), 20, coral);
  const s = on(t, 'struggles', 1);
  ['clusters', 'lensing', 'early universe'].forEach((n, i) => {
    label(n, 820, 420 + i * 52, s, 22, ink);
    label('halo fits · modified gravity struggles', 820, 442 + i * 52, s, 16, muted);
  });
}

// ── 18 The Rubin Observatory; weak lensing ────────────────────────────────
function weakLensing(t: number, g: number) {
  dusk(g, 0.3);
  // Background galaxies, slightly stretched around an unseen mass.
  const k = on(t, 'subtly bent', 1.5);
  lensGlow(640, 360, 200, '#6d5fc4', 0.4 * k);
  for (let i = 0; i < 220; i++) {
    const x = hash(i) * W,
      y = hash(i + 50) * H;
    const dx = x - 640,
      dy = y - 360,
      r = Math.hypot(dx, dy) + 1;
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    const e = 0.15 + 0.5 * k * Math.exp(-r / 300);
    c.save();
    c.translate(x, y);
    c.rotate(mix(hash(i + 7) * 3, ang, k));
    c.scale(1 + e, 1 - e * 0.6);
    lensGlow(0, 0, 7, hash(i + 3) > 0.5 ? '#ffd9c9' : '#d6d0ff', 0.8);
    c.restore();
  }
  label('Vera C. Rubin Observatory · first images 2025', 640, 100, ease(t, 0.5, 1.5), 24, ink, 'center', 'title');
  label('largest digital camera for astronomy', 640, 650, on(t, 'largest digital', 1), 22, '#d8c9e6', 'center');
}

function credits(t: number) {
  cover(P.andromeda, 1.2 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Andromeda · NASA/JPL-Caltech · Coma, Abell 1689, CL0024 · NASA, ESA (Hubble)',
    'Bullet Cluster · NASA/CXC/CfA, NASA/STScI, ESO WFI, Magellan',
    'Vera Rubin measuring spectra · Carnegie Institution / NOIRLab · CC BY 4.0',
    'Curves, halos, simulations and detectors are schematic',
  ];
  text('The Galaxies That Spin Too Fast', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 280 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 21));
  text('Mysteries of the Sky', 82, 520, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate,
  spinDemo,
  title: (t) => title(t),
  planets,
  keplerCurve,
  andromedaLight,
  expectCurve,
  orbitEquation: (t) => orbitEquation(t),
  massGrow,
  comaPhoto: photoShot(() => P.coma, 0.5, 0.5, 'Coma Cluster · Hubble', 1.0, 0.04),
  clusterSim,
  rubinPhoto,
  doorSign,
  spectrograph,
  dopplerLine,
  andromedaTilt,
  rotationBuild,
  flatCurve,
  manyCurves,
  hiDisk,
  halo,
  stability,
  mwOrbit,
  dwarfs,
  lensing,
  abellPhoto: photoShot(() => P.abell, 0.5, 0.5, 'Abell 1689: arcs of lensed galaxies · Hubble', 1.0, 0.04),
  bulletSim,
  bulletPhoto: photoShot(() => P.bullet, 0.5, 0.5, 'Bullet Cluster: gas (pink) and mass (blue) · Chandra, Hubble', 1.0, 0.03),
  candidates,
  particles,
  ripples,
  cosmicWeb,
  xenon,
  mond,
  weakLensing,
  ringPhoto: photoShot(() => P.ring, 0.5, 0.5, 'a ring of dark matter in cluster CL0024 · Hubble', 1.0, 0.03),
  spinFlat: (t, g) => spinDemo(t, g, true),
  andromedaEnd: photoShot(() => P.andromeda, 0.5, 0.5, 'Andromeda', 1.1, 0.03),
  credits: (t) => credits(t),
};
void framedPoint;
void blush;
arriveByMosaic(['title', 'comaPhoto', 'abellPhoto', 'bulletPhoto', 'ringPhoto']);
cutTo(['orbitEquation', 'doorSign']);
Object.assign(window, { darkMatterFrame: episodeFrame(scenes) });
