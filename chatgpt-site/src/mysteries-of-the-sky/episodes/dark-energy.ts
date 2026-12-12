// "The Universe That Sped Up". SN 1994D (Hubble), the Hubble Ultra Deep Field,
// portraits of Perlmutter, Schmidt, Riess, Einstein and Hubble, Planck's CMB map,
// DESI's galaxy map and Euclid's Perseus cluster are real images, palette-graded;
// expansion curves, light curves, Hubble diagrams and pies are schematic.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, dusk, sphere, framed, framedPoint, label, stars, photoShot, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './dark-energy/words.json';
import snUrl from './dark-energy/sn1994d.jpg';
import udfUrl from './dark-energy/udf.jpg';
import perlUrl from './dark-energy/perlmutter.jpg';
import schmidtUrl from './dark-energy/schmidt.jpg';
import riessUrl from './dark-energy/riess.jpg';
import cmbUrl from './dark-energy/cmb.jpg';
import desiUrl from './dark-energy/desi.jpg';
import euclidUrl from './dark-energy/euclid.jpg';
import einsteinUrl from './eclipse-1919/einstein.jpg';
import hubbleUrl from './leavitt/hubble.jpg';

setTimeline(words as [string, number][]);
const raw = {
  sn: load(snUrl),
  udf: load(udfUrl),
  perl: load(perlUrl),
  schmidt: load(schmidtUrl),
  riess: load(riessUrl),
  cmb: load(cmbUrl),
  desi: load(desiUrl),
  euclid: load(euclidUrl),
  einstein: load(einsteinUrl),
  hubble: load(hubbleUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
const portraits = ['perl', 'schmidt', 'riess', 'einstein', 'hubble'];
Object.assign(window, {
  motionAssetsReady: Promise.all(Object.values(raw).map((i) => i.decode())).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, portraits.includes(k) ? 1.1 : k === 'desi' ? 1.3 : 1.05);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const plateInk = '#2a1d3a';
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function galaxy(x: number, y: number, r: number, a = 1, rot = 0, hue = '#ffd9c9') {
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1, 0.45);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, '#fff4ea');
  g.addColorStop(0.25, hue);
  g.addColorStop(1, hue + '00');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  c.fill();
  c.restore();
}
function axes(x0: number, y0: number, x1: number, y1: number, xl: string, yl: string) {
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label(xl, x1, y1 + 32, 1, 18, muted, 'right');
  label(yl, x0 - 8, y0 - 14, 1, 18, muted, 'left');
}
/** Size of the universe against time; `bend` > 0 accelerates late, < 0 brakes. */
const sizeCurve = (u: number, bend: number) => u ** 0.67 * (1 + bend * Math.max(0, u - 0.55) ** 2 * 2.2);
function expansionPlot(t: number, opts: { draw: number; accel: number; marker?: number; showFates?: number }) {
  const x0 = 200,
    x1 = 1100,
    y0 = 140,
    y1 = 560;
  axes(x0, y0, x1, y1, 'time →', 'size of the universe');
  const X = (u: number) => mix(x0, x1, u),
    Y = (v: number) => mix(y1, y0, v / 1.35);
  if (opts.showFates) {
    c.globalAlpha = opts.showFates;
    line(path((u) => [X(u), Y(sizeCurve(u, -1.4) * (u > 0.8 ? 1 - (u - 0.8) * 0.9 : 1))], 120), '#a99cf0aa', 1.6);
    line(path((u) => [X(u), Y(sizeCurve(u, 0))], 120), '#c9b9ddaa', 1.6);
    label('falls back', X(1), Y(sizeCurve(1, -1.4) * 0.82) + 24, 1, 18, lilac, 'right');
    label('slows forever', X(1), Y(sizeCurve(1, 0)) + 4, 1, 18, muted, 'right');
    c.globalAlpha = 1;
  }
  const n = Math.floor(120 * opts.draw);
  const pts = path((u) => [X(u), Y(sizeCurve(u, opts.accel))], 120).slice(0, n + 1);
  line(pts, coral, 2.8);
  if (pts.length > 1) lensGlow(pts[pts.length - 1][0], pts[pts.length - 1][1], 14, '#ffd9c9', 0.8);
  if (opts.marker) {
    const xm = X(0.62);
    c.globalAlpha = opts.marker;
    c.setLineDash([5, 7]);
    line([[xm, y0], [xm, y1]], '#ddf65e88', 1.5);
    c.setLineDash([]);
    c.globalAlpha = 1;
    label('braking', mix(x0, xm, 0.5), y0 + 30, opts.marker, 20, lilac, 'center');
    label('speeding up', mix(xm, x1, 0.5), y0 + 30, opts.marker, 20, coral, 'center');
    label('switch ≈ 5–6 billion years ago', xm, y1 + 60, opts.marker, 22, lime, 'center');
  }
  void t;
}

// ── 01 Opening ────────────────────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.sn, 820, 360, 560, 560, 1.03 + 0.03 * t, 0.35, 0.6);
  label('1998', 110, 540, ease(t, 0.5, 1.5), 40, plateInk, 'left', 'title');
  label('two teams, exploding stars', 112, 586, ease(t, 1, 2), 22, plateInk);
  const size = W / 16,
    fill = ease(t, 3, 6) * 0.3 + ease(t, 6.5, 10) * 0.7;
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
    cover(kind < 0.4 ? P.udf : kind < 0.6 ? P.desi : kind < 0.8 ? P.euclid : P.sn, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
}
function opener(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 3, 1);
  const slow = 1 - on(t, 'it was speeding up', 1.5);
  c.globalAlpha = 0.25 + 0.75 * slow;
  expansionPlot(t, { draw: ease(t, 0.3, 6), accel: -0.6 });
  c.globalAlpha = 1;
  label('expected: slowing', 1100, 470, slow * ease(t, 2, 3), 20, lilac, 'right');
  if (slow < 1) {
    expansionPlot(t, { draw: 1 - slow, accel: 1 });
    label('found: speeding up', 1100, 150, 1 - slow, 24, coral, 'right');
  }
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.udf, 880, 360, 860, 820, 1.1 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Universe', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('That Sped Up', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
}

// ── 02 Galaxies flying apart ──────────────────────────────────────────────
function receding(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 160, 5, 0.3);
  const s = 1 + 0.02 * t;
  dot(640, 360, 4, '#ffffff');
  label('us', 640, 392, 1, 16, muted, 'center');
  for (let i = 0; i < 18; i++) {
    const a = hash(i) * tau,
      d = 120 + 300 * hash(i + 1);
    const x = 640 + Math.cos(a) * d * s,
      y = 360 + Math.sin(a) * d * 0.62 * s;
    galaxy(x, y, 16 + 10 * hash(i + 2), 1, a, d > 300 ? '#f0878f' : '#ffd9c9');
    const k = on(t, 'farther away it was', 1.5);
    arrow(x, y, x + Math.cos(a) * d * 0.25 * k, y + Math.sin(a) * d * 0.16 * k, '#f0878f99', 1.5);
  }
  label('light stretched toward red', 640, 110, on(t, 'stretched toward red', 1), 22, coral, 'center');
  label('farther → faster', 640, 650, on(t, 'farther away it was', 1), 22, ink, 'center');
}
function hubblePhoto(t: number, g: number) {
  dusk(g, 0.5);
  framed(P.hubble, 820, 360, 520, 660, 1.03 + 0.02 * t, 0.5, 0.35);
  label('Edwin Hubble', 100, 560, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
  label('1929: the farther, the faster', 102, 606, ease(t, 0.8, 1.7), 22, muted);
}
function loaf(t: number, g: number) {
  dusk(g, 0.35);
  const s = 0.75 + 0.35 * ease(t, 0.5, 14);
  c.fillStyle = grad(640 - 340 * s, 0, 680 * s, 0, ['#8a4a49', '#c46d65', '#8a4a49']);
  c.beginPath();
  c.ellipse(640, 380, 340 * s, 190 * s, 0, 0, tau);
  c.fill();
  for (let i = 0; i < 26; i++) {
    const a = hash(i) * tau,
      r = Math.sqrt(hash(i + 1)) * 0.88;
    const x = 640 + Math.cos(a) * r * 340 * s,
      y = 380 + Math.sin(a) * r * 190 * s;
    sphere(x, y, 9, ['#fff4ea', '#a99cf0', '#3b3c9a', '#1e1f55']);
  }
  label('space grows: every raisin sees the others move away', 640, 650, on(t, 'raisins', 1), 22, ink, 'center');
}

// ── 03 The brakes ─────────────────────────────────────────────────────────
function ballThrow(t: number, g: number) {
  dusk(g, 0.6);
  c.fillStyle = grad(0, 600, 0, 120, ['#2a1532', '#0d0a1e']);
  c.fillRect(-40, 600, W + 80, 160);
  const u = (t % 9) / 9;
  const y1 = 590 - 1600 * (u * 0.55 - u * u * 0.55),
    y2 = 590 - 900 * (1 - Math.exp(-u * 2.2)) - 40 * u;
  sphere(420, Math.min(590, y1), 18, ['#fff4ea', '#ffd9c9', '#c46d65', '#3b2448']);
  sphere(860, y2, 18, ['#fff4ea', '#d6d0ff', '#6d5fc4', '#1e1f55']);
  label('thrown gently: falls back', 420, 660, on(t, 'thrown gently', 1), 20, ink, 'center');
  label('fast enough: escapes, slowing forever', 860, 660, on(t, 'thrown fast enough', 1), 20, ink, 'center');
}
function fates(t: number, g: number) {
  dusk(g, 0.25);
  expansionPlot(t, { draw: 0, accel: 0, showFates: ease(t, 0.3, 2) });
  label('the rate of slowing reveals the fate', 640, 650, ease(t, 1, 2), 22, ink, 'center');
}

// ── 04 Looking back in time ───────────────────────────────────────────────
function lookBack(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 140, 7, 0.3);
  galaxy(160, 360, 40, 1, 0.4, '#f0878f');
  dot(1140, 360, 5, '#ffffff');
  label('us', 1140, 396, 1, 18, muted, 'center');
  const u = (t * 0.06) % 1;
  for (let k = 0; k < 4; k++) {
    const x = mix(220, 1120, (u + k / 4) % 1);
    lensGlow(x, 360, 10, '#ffd9c9', 0.8);
  }
  label('light that left billions of years ago', 640, 300, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('we see the galaxy as it was then', 640, 640, on(t, 'as they were long ago', 1), 22, muted, 'center');
  label('need: a known true brightness', 640, 600, on(t, 'whose true brightness', 1), 22, coral, 'center');
}

// ── 24 How far, and how stretched ─────────────────────────────────────────
function stretchWave(t: number, g: number) {
  dusk(g, 0.3);
  const s = 1 + 0.5 * on(t, 'stretched by half', 2.5);
  line(path((u) => [140 + u * 1000, 300 + 50 * Math.sin((u * 1000) / (40 * s) - t * 2)], 400), s > 1.1 ? coral : '#a99cf0', 2.5);
  label('distance: how faint it looks', 140, 470, on(t, 'its distance', 1), 24, ink);
  label('redshift: how stretched its light is', 140, 520, on(t, 'its redshift', 1), 24, ink);
  label('stretched by half → universe 1.5 × bigger since', 140, 590, on(t, 'stretched by half', 1), 24, lime);
}
function diagramAxes(t: number) {
  const x0 = 200,
    x1 = 1100,
    y0 = 150,
    y1 = 560;
  axes(x0, y0, x1, y1, 'how stretched (redshift) →', 'how far (faintness)');
  return { x0, x1, y0, y1 };
}
const sne = Array.from({ length: 42 }, (_, i) => {
  const z = (i < 18 ? 0.02 + 0.08 * hash(i) : 0.25 + 0.6 * hash(i + 3)) as number;
  return { z, n: (hash(i + 9) - 0.5) * 0.06 };
});
const dist = (z: number, acc: number) => z * (1 + 0.5 * (1 - 0.5 + acc * 0.55) * z) * 1.2;
function hubbleDiagram(t: number, g: number, mode: 'build' | 'result') {
  dusk(g, 0.25);
  const { x0, x1, y0, y1 } = diagramAxes(t);
  const X = (z: number) => mix(x0, x1, z / 0.9),
    Y = (d: number) => mix(y1, y0, d / 1.8);
  const curves: [number, string, string, string][] = [
    [-0.8, '#a99cf0', 'slowing', 'should have been closer'],
    [0, '#c9b9dd', 'no slowing', 'no slowing at all'],
    [1, coral, 'speeding up', 'fainter still'],
  ];
  if (mode === 'result')
    curves.forEach(([acc, col, name, ph]) => {
      const a = on(t, ph, 1.2);
      c.globalAlpha = a;
      line(path((u) => [X(u * 0.9), Y(dist(u * 0.9, acc))], 100), col, 2);
      c.globalAlpha = 1;
      label(name, X(0.9) + 6, Y(dist(0.9, acc)) + 6, a, 18, col);
    });
  sne.forEach((s, i) => {
    const a = mode === 'build' ? ease(t, 0.5 + i * 0.25, 1 + i * 0.25) : 1;
    const x = X(s.z),
      y = Y(dist(s.z, 1) + s.n);
    lensGlow(x, y, 10, '#ffd9c9', 0.6 * a);
    dot(x, y, 3.2 * a, blush);
  });
  if (mode === 'result') label('≈ 25% fainter than in a slowing universe', 640, 120, on(t, 'by about a quarter', 1), 24, lime, 'center');
  else label('each dot: one supernova', 640, 120, ease(t, 1, 2), 22, ink, 'center');
}

// ── 05 A standard candle ──────────────────────────────────────────────────
// The supernova sits at (0.24, 0.83) of the square frame: keep it in shot and ring it.
const snShot = photoShot(() => P.sn, 0, 0.75, 'Supernova 1994D (ringed) in galaxy NGC 4526 · NASA/ESA', 1.05, 0.02);
function snPhoto(t: number, g: number) {
  snShot(t);
  const [x, y] = framedPoint(P.sn, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.02 * t, 0, 0.75, 0.24, 0.83);
  const k = ease(t, 1.5, 2.5);
  c.strokeStyle = `rgba(196,109,101,${0.9 * k})`;
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(x, y, mix(90, 46, k), 0, tau);
  c.stroke();
  void g;
}
function candles(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 80, 11, 0.3);
  for (let i = 0; i < 4; i++) {
    const d = 1 + i * 1.2,
      x = 260 + i * 260,
      a = ease(t, 0.4 + i * 0.6, 1.2 + i * 0.6);
    lensGlow(x, 340, 80 / d, '#ffe1cf', 0.9 * a);
    sphere(x, 340, 16 / Math.sqrt(d), ['#ffffff', '#fffbe8', '#ffd9a8']);
    label(['near', 'farther', 'farther still', 'far'][i], x, 460, a, 18, muted, 'center');
  }
  label('same true brightness → faintness gives distance', 640, 620, on(t, 'standard candles', 1), 24, ink, 'center');
}

// ── 22 A star that reaches a limit ────────────────────────────────────────
function whiteDwarf(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 13, 1);
  const boom = on(t, 'runaway', 1.5);
  sphere(820, 330, 120, ['#ffe1cf', '#f0878f', '#873f40', '#2a1520']);
  label('companion star', 820, 490, 1 - boom, 18, muted, 'center');
  const wx = 440,
    wy = 360;
  for (let i = 0; i < 40; i++) {
    const u = ((t * 0.3 + i / 40) % 1),
      a = u * 5;
    const r = mix(300, 20, u);
    dot(wx + Math.cos(a) * r * 0.9 + (1 - u) * 100, wy + Math.sin(a) * r * 0.3 - (1 - u) * 20, 1.8, '#ffd9c9');
  }
  sphere(wx, wy, 14, ['#ffffff', '#e9e2ff', '#a99cf0']);
  label('white dwarf: Earth-sized', wx, wy + 60, ease(t, 0.5, 1.5), 18, ink, 'center');
  const m = mix(1.0, 1.4, ease(t, 2, 18));
  c.fillStyle = '#c9b9dd33';
  c.fillRect(160, 620, 400, 16);
  c.fillStyle = lime;
  c.fillRect(160, 620, 400 * ((m - 1) / 0.42), 16);
  line([[160 + 400 * (0.4 / 0.42), 610], [160 + 400 * (0.4 / 0.42), 646]], '#ffffff', 2);
  label(`${m.toFixed(2)} Suns`, 580, 636, on(t, 'mass a white dwarf', 1) || ease(t, 2, 3), 20, lime);
  label('limit ≈ 1.4', 160 + 400 * (0.4 / 0.42), 596, on(t, '14 times', 1), 18, ink, 'center');
  if (boom > 0) {
    lensGlow(wx, wy, 600 * boom, '#fffbe8', boom);
    lensGlow(wx, wy, 200 * boom, '#ffffff', boom);
  }
}

// ── 06 Calibrating the candle ─────────────────────────────────────────────
function lightCurves(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 200,
    x1 = 1100,
    y0 = 150,
    y1 = 560;
  axes(x0, y0, x1, y1, 'days →', 'brightness');
  const fix = on(t, 'correct its peak', 3);
  [0.8, 0.9, 1, 1.1, 1.2].forEach((s, i) => {
    const peak = mix(s, 1, fix),
      width = mix(s, 1, fix);
    const curve = path((u) => {
      const d = u * 80 - 18;
      const b = d < 0 ? Math.exp(-((d / 9) ** 2)) : Math.exp(-d / (22 * width));
      return [mix(x0, x1, u), mix(y1, y0, (b * peak) / 1.3)];
    }, 160);
    line(curve, ['#a99cf0', '#c9b6ff', '#ffe1cf', '#ffd9c9', '#f0878f'][i], 2);
  });
  label('brighter ones fade more slowly', 1100, 120, on(t, 'brighter ones fade', 1), 22, ink, 'right');
  label('corrected: distance to ≈ 7%', 1100, 620, on(t, 'within about 7', 1), 24, lime, 'right');
}

// ── 07 Hunting exploding stars ────────────────────────────────────────────
function subtraction(t: number, g: number) {
  c.fillStyle = '#0a0918';
  c.fillRect(-40, -40, W + 80, H + 80);
  const panel = (px: number, extra: number, diff: boolean, a: number) => {
    c.save();
    c.globalAlpha *= a;
    c.fillStyle = '#07061a';
    c.fillRect(px, 200, 320, 320);
    c.strokeStyle = '#c9b9dd55';
    c.strokeRect(px, 200, 320, 320);
    for (let i = 0; i < 14; i++) {
      const x = px + 30 + hash(i) * 260,
        y = 230 + hash(i + 1) * 260;
      if (!diff) galaxy(x, y, 10 + 8 * hash(i + 2), 1, hash(i) * 3);
    }
    if (extra) {
      lensGlow(px + 30 + hash(4) * 260 + 8, 230 + hash(5) * 260 + 4, 16, '#ffffff', extra);
      dot(px + 30 + hash(4) * 260 + 8, 230 + hash(5) * 260 + 4, 3, '#ffffff');
    }
    c.restore();
  };
  panel(80, 0, false, ease(t, 0.3, 1));
  panel(480, 1, false, on(t, 'a few weeks later', 1));
  panel(880, 1, true, on(t, 'subtracted', 1));
  label('just after new moon', 240, 560, ease(t, 0.3, 1), 18, muted, 'center');
  label('a few weeks later', 640, 560, on(t, 'a few weeks later', 1), 18, muted, 'center');
  label('difference: something new', 1040, 560, on(t, 'subtracted', 1), 18, lime, 'center');
  label('−', 440, 370, on(t, 'subtracted', 1), 40, ink, 'center');
  label('=', 840, 370, on(t, 'subtracted', 1), 40, ink, 'center');
}
const udfPhoto = photoShot(() => P.udf, 0.5, 0.5, 'Hubble Ultra Deep Field · NASA, ESA', 1.05, 0.03);

// ── 08 Two teams ──────────────────────────────────────────────────────────
function portrait(key: string, name: string, line1: string, fy = 0.3, line2 = '') {
  return (t: number, g: number) => {
    dusk(g, 0.5);
    framed(P[key], 820, 360, 500, 660, 1.03 + 0.02 * t, 0.5, fy);
    label(name, 100, line2 ? 530 : 560, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
    label(line1, 102, line2 ? 576 : 606, ease(t, 0.8, 1.7), 22, muted);
    if (line2) label(line2, 102, 606, ease(t, 0.8, 1.7), 22, muted);
  };
}
const perlPhoto = portrait('perl', 'Saul Perlmutter', 'Supernova Cosmology Project · Berkeley', 0.25);
const schmidtPhoto = portrait('schmidt', 'Brian Schmidt', 'High-Z Supernova Search Team · Australia', 0.3);
const riessPhoto = portrait('riess', 'Adam Riess', 'led the High-Z team’s key analysis', 0.3);

// ── 10 Looking for mistakes ───────────────────────────────────────────────
function dustCheck(t: number, g: number) {
  dusk(g, 0.25);
  star(220, 360, 30);
  c.fillStyle = 'rgba(135,63,64,0.35)';
  for (let i = 0; i < 60; i++) {
    c.beginPath();
    c.arc(520 + hash(i) * 200, 260 + hash(i + 1) * 200, 6 + 14 * hash(i + 2), 0, tau);
    c.fill();
  }
  label('dust?', 620, 220, ease(t, 0.5, 1.5), 24, ink, 'center');
  const k = on(t, 'did not look reddened', 1.5);
  label('dust would dim AND redden', 1080, 320, on(t, 'dust also makes', 1), 22, coral, 'right');
  label('the supernovae were not reddened', 1080, 380, k, 22, lime, 'right');
  label('distant ones different? same spectra, same light curves', 640, 640, on(t, 'spectra and light curves', 1), 20, muted, 'center');
}
function star(x: number, y: number, r: number) {
  lensGlow(x, y, r * 4, '#ffe1cf', 0.6);
  sphere(x, y, r, ['#ffffff', '#fffbe8', '#ffd9a8', '#c46d65']);
}

// ── 11 Speeding up ────────────────────────────────────────────────────────
function speedingUp(t: number, g: number) {
  dusk(g, 0.25);
  expansionPlot(t, { draw: ease(t, 0.3, 10), accel: 1 });
  label('Science: breakthrough of the year, 1998', 640, 650, on(t, 'breakthrough of the year', 1), 22, ink, 'center');
}
function darkWord(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 160, 17, 0.3);
  label('dark energy', 640, 380, ease(t, 0.3, 1.6), 96, ink, 'center', 'title');
  label('a name for what we do not know', 640, 450, ease(t, 1.5, 2.5), 24, muted, 'center', 'italic');
}

// ── 12 Einstein's constant ────────────────────────────────────────────────
const einsteinPhoto = portrait('einstein', 'Albert Einstein', '1917: a constant to hold', 0.3, 'the universe still');
function lambdaEq(t: number, g: number) {
  dusk(g, 0.3);
  const k = on(t, 'dropped it', 1),
    back = on(t, 'eighty years later', 1);
  text('G  +  Λ g  =  8πG T / c⁴', 640, 360, 64, ink, 'center', 'title');
  c.strokeStyle = `rgba(240,135,143,${k * (1 - back)})`;
  c.lineWidth = 4;
  line([[560, 330], [700, 380]], `rgba(240,135,143,${k * (1 - back)})`, 4);
  lensGlow(640, 345, 120, '#ddf65e', 0.25 * back);
  label('Λ: the cosmological constant', 640, 470, ease(t, 0.5, 1.5), 22, muted, 'center');
  label('“his biggest blunder”?', 640, 540, k * (1 - back), 24, coral, 'center', 'italic');
  label('exactly what the supernovae needed', 640, 540, back, 24, ink, 'center');
}

// ── 13 The energy of empty space ──────────────────────────────────────────
function densityBoxes(t: number, g: number) {
  dusk(g, 0.25);
  const s = 0.6 + 0.6 * ease(t, 1, 20);
  const box = (cx: number, title: string, dots: boolean) => {
    const w = 300 * s;
    c.fillStyle = dots ? '#1e1f5544' : '#6d5fc455';
    c.fillRect(cx - w / 2, 360 - w / 2, w, w);
    c.strokeStyle = '#c9b9dd88';
    c.lineWidth = 1.5;
    c.strokeRect(cx - w / 2, 360 - w / 2, w, w);
    if (dots)
      for (let i = 0; i < 40; i++) dot(cx + (hash(i) - 0.5) * 280 * s, 360 + (hash(i + 1) - 0.5) * 280 * s, 3, '#ffd9c9');
    label(title, cx, 120, 1, 22, ink, 'center');
  };
  box(360, 'matter: thins out', true);
  box(920, 'dark energy: stays the same', false);
  label('each new piece of space brings the same energy', 640, 660, on(t, 'each new piece', 1), 22, lime, 'center');
}

// ── 14 The worst prediction ───────────────────────────────────────────────
function vacuumFoam(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 120; i++) {
    const life = (t * 0.8 + hash(i) * 3) % 3,
      a = Math.sin((life / 3) * Math.PI);
    const x = hash(i + 1) * W,
      y = hash(i + 2) * H,
      d = 6 + life * 4;
    c.globalAlpha = a;
    dot(x - d, y, 2.4, '#d6d0ff');
    dot(x + d, y, 2.4, '#f0878f');
    c.globalAlpha = 1;
  }
  label('empty space is never quite empty', 640, 650, on(t, 'never completely empty', 1), 22, ink, 'center');
}
function bigNumber(t: number, g: number) {
  dusk(g, 0.3);
  // One number: a 1 followed by up to 120 zeros, wrapped over three rows, with a running exponent.
  const n = Math.floor(ease(t, 0.5, 6) * 120);
  const digits = '1' + '0'.repeat(n);
  for (let r = 0; r < 3; r++) {
    const row = digits.slice(r * 41, (r + 1) * 41);
    if (row) label(row, 640, 250 + r * 50, 1, 40, ink, 'center', 'title');
  }
  label('10' + [...String(n)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''), 640, 440, ease(t, 0.5, 1), 34, muted, 'center', 'title');
  label('predicted ÷ measured: up to ≈ 10¹²⁰', 640, 520, on(t, '120 zeros', 1) || ease(t, 6, 7), 26, lime, 'center');
  label('“the worst prediction in physics”', 640, 580, on(t, 'worst prediction', 1), 22, coral, 'center', 'italic');
}

// ── 15 A ruler in the sky ─────────────────────────────────────────────────
function baoRings(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 60, 19, 0.3);
  const R = 150;
  const centres: [number, number][] = [[360, 300], [820, 420], [1040, 220], [560, 520]];
  for (let i = 0; i < 260; i++) {
    const [cx, cy] = centres[i % 4];
    const ring = hash(i + 7) > 0.35;
    const a = hash(i) * tau,
      r = ring ? R * (0.95 + 0.1 * hash(i + 1)) : R * 1.6 * hash(i + 2);
    galaxy(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5, 0.8, a);
  }
  const k = on(t, 'ruler printed', 1.5);
  centres.forEach(([cx, cy]) => {
    c.strokeStyle = `rgba(221,246,94,${0.6 * k})`;
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(cx, cy, R, 0, tau);
    c.stroke();
  });
  label('≈ 500 million light-years', 640, 650, k, 24, lime, 'center');
  label('frozen sound waves from the early universe', 640, 110, on(t, 'sound waves', 1), 22, ink, 'center');
}
const desiPhoto = photoShot(() => P.desi, 0.5, 0.55, 'A slice of DESI’s 3D map of galaxies · DESI/NOIRLab', 1.05, 0.03);

// ── 17 The cosmic recipe ──────────────────────────────────────────────────
const cmbPhoto = photoShot(() => P.cmb, 0.5, 0.5, 'The cosmic microwave background · ESA/Planck', 1.08, 0.03);
function pie(t: number, g: number) {
  dusk(g, 0.3);
  const parts: [number, string, string, string][] = [
    [0.05, '#ffd9c9', 'ordinary matter ≈ 5%', '5 ordinary'],
    [0.27, '#a99cf0', 'dark matter ≈ 27%', '27'],
    [0.68, '#3b3c9a', 'dark energy ≈ 68%', '68'],
  ];
  let a0 = -Math.PI / 2;
  parts.forEach(([f, col, name, ph], i) => {
    const a = on(t, ph, 1.2);
    const a1 = a0 + f * tau * a;
    c.fillStyle = grad(360, 220, 0, 300, [col, col + 'aa']);
    c.beginPath();
    c.moveTo(380, 360);
    c.arc(380, 360, 220, a0, a1);
    c.closePath();
    c.fill();
    a0 += f * tau;
    label(name, 700, 280 + i * 70, a, 30, i === 2 ? lime : ink);
  });
}

// ── 25 Not dark matter ────────────────────────────────────────────────────
function clumpVsSmooth(t: number, g: number) {
  dusk(g, 0.25);
  c.save();
  c.beginPath();
  c.rect(80, 160, 520, 400);
  c.clip();
  for (let i = 0; i < 500; i++) {
    const cl = i % 5,
      [cx, cy] = [[200, 260], [420, 220], [330, 420], [520, 470], [160, 480]][cl];
    const r = 70 * Math.sqrt(hash(i)) * (1 - 0.5 * ease(t, 1, 15)),
      a = hash(i + 1) * tau;
    dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.6, '#a99cf0');
  }
  c.restore();
  c.fillStyle = grad(680, 160, 520, 0, ['#3b3c9a88', '#6d5fc488']);
  c.fillRect(680, 160, 520, 400);
  label('dark matter: pulls, clumps', 340, 610, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('dark energy: smooth, drives expansion', 940, 610, on(t, 'does not clump', 1), 22, ink, 'center');
  label('both “dark”: seen only by what they do', 640, 120, on(t, 'only from what they do', 1), 22, muted, 'center');
}

// ── 18 When it began ──────────────────────────────────────────────────────
function turnover(t: number, g: number) {
  dusk(g, 0.25);
  expansionPlot(t, { draw: 1, accel: 1, marker: on(t, '5 or 6 billion', 1.2) });
  label('Hubble: supernovae from more than 8 billion years ago', 640, 650, on(t, 'more than 8 billion', 1), 20, ink, 'center');
}

// ── 19 The prize ──────────────────────────────────────────────────────────
function nobel(t: number, g: number) {
  dusk(g, 0.5);
  (['perl', 'schmidt', 'riess'] as const).forEach((k, i) => {
    const a = ease(t, 0.4 + i * 0.5, 1.4 + i * 0.5);
    c.globalAlpha = a;
    framed(P[k], 260 + i * 380, 330, 320, 420, 1.04 + 0.01 * t, 0.5, 0.3);
    c.globalAlpha = 1;
  });
  label('Nobel Prize in Physics, 2011', 640, 590, ease(t, 0.5, 1.5), 32, ink, 'center', 'title');
  label('Perlmutter · Schmidt · Riess', 640, 636, ease(t, 1, 2), 22, muted, 'center');
}

// ── 20 Is it changing? ────────────────────────────────────────────────────
function wChart(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 220,
    x1 = 1080,
    y0 = 170,
    y1 = 540;
  axes(x0, y0, x1, y1, 'cosmic time → today', 'strength of dark energy');
  const Y = (v: number) => mix(y1, y0, v);
  line([[x0, Y(0.6)], [x1, Y(0.6)]], '#c9b9dd', 2);
  label('cosmological constant: never changes', x0 + 10, Y(0.6) - 14, 1, 18, muted);
  const k = on(t, 'weakening over time', 2.5);
  c.globalAlpha = k;
  line(path((u) => [mix(x0, x1, u * k), Y(0.6 + 0.25 * Math.sin(u * 2.2) * (u < 0.7 ? 1 : 1 - (u - 0.7) * 2.5))], 100), coral, 2.6);
  c.globalAlpha = 1;
  label('DESI hint: weakening lately', x1, Y(0.4) + 50, k, 22, coral, 'right');
  label('not yet certain', x1, Y(0.4) + 86, on(t, 'not yet certain', 1), 20, muted, 'right');
}

// ── 23 The view ahead ─────────────────────────────────────────────────────
function futureFade(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  const f = ease(t, 1, 24);
  galaxy(640, 360, 60 + 30 * f, 1, 0.3, '#ffd9c9');
  for (let i = 0; i < 40; i++) {
    const a = hash(i) * tau,
      d = 160 + 360 * hash(i + 1);
    const s = 1 + f * (1 + 2 * hash(i + 2));
    const fade = clamp(1 - f * (0.6 + hash(i + 3)) * 1.4);
    galaxy(640 + Math.cos(a) * d * s, 360 + Math.sin(a) * d * 0.6 * s, 14, fade, a, '#f0878f');
  }
  label('distant galaxies slip out of view', 640, 110, on(t, 'fade from view', 1), 22, ink, 'center');
  label('one merged galaxy, surrounded by darkness', 640, 650, on(t, 'surrounded by darkness', 1), 22, muted, 'center');
}

// ── 21 Lucky timing ───────────────────────────────────────────────────────
const euclidPhoto = photoShot(() => P.euclid, 0.5, 0.5, 'Perseus galaxy cluster · ESA/Euclid', 1.04, 0.03);
const udfEnd = photoShot(() => P.udf, 0.5, 0.5, 'Hubble Ultra Deep Field', 1.15, 0.02);

function credits(t: number) {
  cover(P.udf, 1.2 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'SN 1994D · NASA/ESA, High-Z Supernova Search Team · Hubble Ultra Deep Field · NASA, ESA',
    'Perlmutter · Christopher Michel/LBNL, CC BY-SA 4.0 · Schmidt · CC BY-SA 3.0 · Riess · STScI',
    'Planck CMB · ESA/Planck, CC BY 4.0 · DESI map · DESI/NOIRLab, CC BY 4.0',
    'Perseus cluster · ESA/Euclid, CC BY-SA 3.0 IGO · Einstein, Hubble · public domain',
    'Expansion curves, light curves, Hubble diagrams and the pie are schematic',
  ];
  text('The Universe That Sped Up', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 18));
  text('Mysteries of the Sky', 82, 530, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  opener,
  title: (t) => title(t),
  receding,
  hubblePhoto,
  loaf,
  ballThrow,
  fates,
  lookBack,
  stretchWave,
  hubbleBuild: (t, g) => hubbleDiagram(t, g, 'build'),
  hubbleResult: (t, g) => hubbleDiagram(t, g, 'result'),
  snPhoto,
  candles,
  whiteDwarf,
  lightCurves,
  subtraction,
  udfPhoto,
  perlPhoto,
  schmidtPhoto,
  riessPhoto,
  dustCheck,
  speedingUp,
  darkWord,
  einsteinPhoto,
  lambdaEq,
  densityBoxes,
  vacuumFoam,
  bigNumber,
  baoRings,
  desiPhoto,
  cmbPhoto,
  pie,
  clumpVsSmooth,
  turnover,
  nobel,
  wChart,
  futureFade,
  euclidPhoto,
  udfEnd,
  credits: (t) => credits(t),
};
void mix;
arriveByMosaic(['title', 'hubblePhoto', 'snPhoto', 'udfPhoto', 'perlPhoto', 'einsteinPhoto', 'desiPhoto', 'cmbPhoto', 'nobel', 'euclidPhoto', 'udfEnd']);
cutTo(['opener']);
Object.assign(window, { darkEnergyFrame: episodeFrame(scenes) });
