// "The Hiss That Would Not Go Away". The Holmdel horn and COBE photographs and the
// COBE, WMAP and Planck maps are real (maps re-coloured by temperature); the
// fog, the stretching wave, the budget bars and all charts are schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot, contours } from './aurora-scenes.ts';
import { lime, hash, cue, on, dusk, globe, sphere, framed, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './cmb/words.json';
import hornUrl from './cmb/horn.jpg';
import hornInsideUrl from './cmb/horn-inside.jpg';
import cobeUrl from './cmb/cobe.jpg';
import dipoleUrl from './cmb/map-dipole.jpg';
import cobeMapUrl from './cmb/map-cobe.jpg';
import wmapUrl from './cmb/map-wmap.jpg';
import planckUrl from './cmb/map-planck.jpg';
import milkyUrl from './aurora/milky-way.jpg';

setTimeline(words as [string, number][]);
const raw = {
  horn: load(hornUrl),
  hornInside: load(hornInsideUrl),
  cobe: load(cobeUrl),
  dipole: load(dipoleUrl),
  cobeMap: load(cobeMapUrl),
  wmap: load(wmapUrl),
  planck: load(planckUrl),
  milky: load(milkyUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['earth', 'sun'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, k === 'horn' ? 1.05 : k === 'milky' ? 1.2 : k === 'hornInside' ? 1.3 : 1.0);
  }),
});

// ── Shared: the horn in silhouette, a meter, a map on an ellipse ──────────
function hornShape(x: number, y: number, s: number, aim: number, fill: string | CanvasGradient) {
  c.save();
  c.translate(x, y);
  c.rotate(aim);
  c.scale(s, s);
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(0, -6);
  c.lineTo(160, -70);
  c.quadraticCurveTo(175, 0, 160, 70);
  c.lineTo(0, 6);
  c.closePath();
  c.fill();
  c.fillRect(-40, -10, 44, 20);
  c.restore();
}
function meter(x: number, y: number, value: number, max: number, t: number, unit = 'K') {
  const w = 360;
  c.fillStyle = grad(x, y, w, 0, ['#1e1f55', '#3b3c9a', '#6d5fc4']);
  c.fillRect(x, y, w, 14);
  const v = value + 0.08 * Math.sin(t * 7) + 0.05 * Math.sin(t * 13);
  const px = x + (w * clamp(v / max)) | 0;
  lensGlow(px, y + 7, 26, lime, 0.8);
  line([[px, y - 10], [px, y + 24]], lime, 3);
  label(`≈ ${value.toFixed(1)} ${unit}`, px, y - 22, 1, 26, lime, 'center');
}
function mapOval(img: HTMLCanvasElement, cx: number, cy: number, w: number, zoom = 1, fx = 0.5, fy = 0.5) {
  framed(img, cx, cy, w, w / 2, zoom, fx, fy);
}

// ── 01 A portrait of the horn on cream, overtaken by tiles of the sky ─────
function openPlate(t: number, g: number) {
  const cream = c.createLinearGradient(0, 0, W, H);
  cream.addColorStop(0, '#efe7da');
  cream.addColorStop(1, '#ddd1c0');
  c.fillStyle = cream;
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.horn, 820, 360, 760, 560, 1.02 + 0.02 * t, 0.5, 0.45);
  const size = W / 16,
    fill = ease(t, 0.5, 4) * 0.3 + ease(t, 4.5, 8) * 0.7;
  for (let i = 0; i < 16 * 9; i++) {
    const at2 = hash(i * 3 + 5),
      kind = hash(i * 7 + 9);
    if (at2 > fill) continue;
    const qx = (i % 16) * size,
      qy = Math.floor(i / 16) * size,
      age = clamp((fill - at2) * 8),
      s = size * (0.55 + 0.45 * age);
    c.save();
    c.beginPath();
    c.rect(qx + (size - s) / 2, qy + (size - s) / 2, s, s);
    c.clip();
    cover(kind < 0.5 ? P.planck : kind < 0.8 ? P.wmap : P.milky, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  label('Holmdel, New Jersey, 1964', 90, 600, (1 - fill) * ease(t, 0.3, 1.2), 34, '#2a1d3a', 'left', 'title');
  void g;
}
function pointing(t: number, g: number) {
  // Day and night cycle behind the horn as it points around the sky.
  const day = 0.5 + 0.5 * Math.sin(t * 0.7);
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, `rgb(${mix(13, 60, day) | 0},${mix(10, 55, day) | 0},${mix(30, 120, day) | 0})`);
  sky.addColorStop(1, `rgb(${mix(60, 196, day) | 0},${mix(30, 109, day) | 0},${mix(50, 101, day) | 0})`);
  c.fillStyle = sky;
  c.fillRect(-40, -40, W + 80, H + 80);
  c.globalAlpha = 1 - day;
  stars(g, 120, 5, 2);
  c.globalAlpha = 1;
  c.fillStyle = grad(0, 520, 0, 200, ['#2e1d2d', '#120c1c']);
  c.fillRect(-40, 540, W + 80, 220);
  const aim = -0.25 - 0.6 * (0.5 + 0.5 * Math.sin(t * 0.45));
  hornShape(380, 520, 1.6, aim, grad(380, 400, 300, 0, ['#0b0716', '#2b2038']));
  // The sky's hiss arriving from everywhere.
  for (let i = 0; i < 40; i++) {
    const a = -Math.PI * hash(i),
      f = (t * 0.4 + hash(i + 3)) % 1;
    lensGlow(380 + Math.cos(a) * 700 * (1 - f), 520 + Math.sin(a) * 600 * (1 - f), 8, '#ffd9c9', 0.35 * f);
  }
  meter(760, 300, 3.5, 6, t);
  label('the same hiss, every direction', 760, 380, ease(t, 1, 2), 24, ink);
  label(day > 0.5 ? 'day' : 'night', 760, 420, 1, 22, muted);
}
function shell(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#120f2c', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  // An annulus textured with the Planck sky, closing in around a tiny observer.
  const R = mix(640, 300, ease(t, 0, 8)),
    r = R - 90;
  c.save();
  c.beginPath();
  c.arc(640, 360, R, 0, tau);
  c.arc(640, 360, r, 0, tau, true);
  c.clip();
  c.translate(640, 360);
  c.rotate(t * 0.04);
  c.drawImage(P.planck, -R * 1.6, -R, R * 3.2, R * 2);
  c.restore();
  lensGlow(640, 360, R, '#6d5fc4', 0.2);
  for (let i = 0; i < 60; i++) {
    const a = hash(i) * tau,
      f = (t * 0.3 + hash(i + 7)) % 1,
      d = r * (1 - f);
    lensGlow(640 + Math.cos(a) * d, 360 + Math.sin(a) * d, 6, '#ffd9c9', 0.5 * f);
  }
  globe('earth', 640, 360, 14, { lon: g * 0.3 });
  label('≈ 400 photons in every cm³', 640, 640, on(t, 'four hundred', 1), 28, lime, 'center');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.planck, W / 2, H / 2, W + 80, H + 80, 1.15 + 0.012 * t, 0.55 + 0.004 * t, 0.5);
  c.fillStyle = grad(0, 0, W * 0.75, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.85, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Hiss That', 76, 378, ease(t, 0.7, 1.8), 76, ink, 'left', 'title');
  label('Would Not Go Away', 76, 462, ease(t, 0.9, 2), 76, ink, 'left', 'title');
}

// ── 02 The horn ───────────────────────────────────────────────────────────
function hornDiagram(t: number, g: number) {
  dusk(g, 0.8);
  c.fillStyle = grad(0, 520, 0, 200, ['#2e1d2d', '#120c1c']);
  c.fillRect(-40, 540, W + 80, 220);
  hornShape(420, 470, 2.6, -0.35, grad(420, 300, 400, 0, ['#6d5fc4', '#ffd9c9']));
  // Ground noise strikes the outside and bounces away; sky noise funnels in.
  for (let k = 0; k < 5; k++) {
    const f = (t * 0.35 + k / 5) % 1;
    const x = mix(1160, 820, f),
      y = mix(60 + k * 30, 260 + k * 22, f);
    lensGlow(x, y, 10, '#ffd9c9', 0.8 * (1 - f * 0.4));
  }
  for (let k = 0; k < 4; k++) {
    const f = (t * 0.35 + k / 4) % 1;
    const x = mix(560 + k * 60, 760 + k * 40, f),
      y = mix(700, 560 - 120 * Math.sin(f * Math.PI), f);
    lensGlow(x, y, 9, coral, 0.7 * (1 - f));
  }
  label('sky', 1100, 120, 1, 24, blush);
  label('ground noise, mostly rejected', 820, 650, on(t, 'ignoring radio', 1), 22, coral);
  label('6 m horn, 1959', 90, 160, ease(t, 0.3, 1.2), 26, ink, 'left', 'title');
}

// ── 03 Radio noise as a temperature; the noise budget ─────────────────────
function thermo(t: number, g: number) {
  dusk(g, 0.4);
  const T = mix(0.3, 1, 0.5 + 0.5 * Math.sin(t * 0.5));
  // Thermometer bar.
  c.fillStyle = grad(140, 600, 0, -440, ['#3b3c9a', '#b073c4', '#f0878f', '#ffe1cf']);
  c.fillRect(150, 600 - 440 * T, 30, 440 * T);
  c.strokeStyle = '#c9b9dd66';
  c.strokeRect(150, 160, 30, 440);
  label('warmer', 200, 180, 1, 20, muted);
  label('colder', 200, 600, 1, 20, muted);
  // Noise louder as it warms.
  line(path((u) => [mix(320, 1140, u), 380 + 120 * T * (hash(Math.floor(u * 300 + t * 40)) - 0.5) * 2], 300), '#e8e4ff', 1.5);
  label('radio noise grows with temperature', 730, 600, ease(t, 0.5, 1.5), 24, ink, 'center');
}
function budget(t: number, g: number) {
  dusk(g, 0.4);
  const x0 = 220,
    y0 = 560,
    sc = 60;
  const bars: [string, number, string][] = [
    ['atmosphere', 2.3, '#6d5fc4'],
    ['antenna', 0.9, '#b073c4'],
    ['left over', 3.5, lime],
  ];
  line([[160, y0], [940, y0]], '#c9b9dd88', 1.5);
  line(path((u) => [mix(160, 940, u), 200 + 8 * (hash(Math.floor(u * 300 + t * 30)) - 0.5)], 300), '#e8e4ff66', 1.2);
  label('the sky’s radio noise', 160, 180, ease(t, 0.3, 1.2), 20, muted);
  label('reference: liquid helium, ≈ 4 K above absolute zero', 220, 120, on(t, 'liquid helium', 1), 24, ink);
  let base = 0;
  bars.forEach(([name, v, col], i) => {
    const a = i < 2 ? on(t, 'accounting for', 1) : on(t, 'instead there', 1.2);
    if (a <= 0) return;
    const h = v * sc * a;
    c.fillStyle = grad(0, y0 - (base + h), 0, h, [col, col + '88']);
    c.fillRect(x0 + i * 220, y0 - base - h, 140, h);
    label(name, x0 + i * 220 + 70, y0 + 36, a, 22, ink, 'center');
    label(`${v} K`, x0 + i * 220 + 70, y0 - base - h - 14, a, 24, i === 2 ? lime : muted, 'center');
    if (i < 2) base += 0;
  });
  label('expected left over: almost nothing', 900, 300, on(t, 'expected almost', 1) * (1 - on(t, 'instead there', 1)), 24, muted);
}

// ── 04 Not the city, not the galaxy ───────────────────────────────────────
function suspects(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 120, 15, 1);
  // A strip of sky with the Milky Way band; the horn's beam steps across it.
  c.globalAlpha = 0.8;
  framed(P.milky, 640, 250, W + 80, 360, 1.1 + 0.01 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  const city = on(t, 'new york', 1),
    gal = on(t, 'milky way', 1),
    season = on(t, 'seasons', 1);
  // City glow on the horizon at left.
  lensGlow(160, 520, 260, '#f0878f', 0.5 * city);
  label('New York City', 160, 470, city, 22, coral, 'center');
  const spots = [
    [180, 420],
    [560, 250],
    [980, 180],
    [800, 380],
  ];
  const k = Math.floor(t / 2.4) % spots.length,
    [bx, by] = spots[k];
  c.strokeStyle = '#ffe1cf';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(bx, by, 46, 0, tau);
  c.stroke();
  label(gal > 0.5 ? 'Milky Way plane' : '', 560, 190, gal, 22, ink, 'center');
  label('summer · winter', 980, 120, season, 22, ink, 'center');
  meter(420, 620, 3.5, 6, t);
}

// ── 05 The pigeons ────────────────────────────────────────────────────────
function hornInside(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.hornInside, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.03 * t, 0.4, 0.5);
  scrim();
  // Two pigeons flutter out of the mouth of the horn.
  const f = ease(t, cue('sent away') - 0.3, cue('sent away') + 3);
  for (let k = 0; k < 2; k++) {
    const x = mix(520 + k * 60, 1300, f),
      y = mix(360 + k * 30, 80 - k * 40, f) + 10 * Math.sin(t * 9 + k);
    if (f > 0 && f < 1) {
      c.fillStyle = '#e9e2d6';
      c.beginPath();
      c.ellipse(x, y, 10, 5, -0.3, 0, tau);
      c.fill();
      c.beginPath();
      c.moveTo(x - 4, y);
      c.lineTo(x - 2, y - 14 * Math.abs(Math.sin(t * 12 + k)));
      c.lineTo(x + 6, y);
      c.fill();
    }
  }
  label('inside the horn today', 80, 640, ease(t, 0.5, 1.5), 22, muted);
}
function steady(t: number, g: number) {
  dusk(g, 0.5);
  label('after cleaning, taping and re-checking', 640, 200, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
  meter(460, 380, 3.5, 6, t);
  line(path((u) => [mix(200, 1080, u), 520 + 6 * (hash(Math.floor(u * 400 + t * 30)) - 0.5)], 400), '#e8e4ff', 1.4);
  label('unchanged', 640, 590, ease(t, 1, 2), 24, muted, 'center');
}

// ── 06 Princeton ──────────────────────────────────────────────────────────
function njMap(t: number, g: number) {
  dusk(g, 0.5);
  // A schematic map: Holmdel near the coast, Princeton inland.
  c.fillStyle = grad(0, 0, W, H, ['#1e1f55', '#2b2a6e']);
  c.beginPath();
  c.moveTo(200, 80);
  for (let k = 0; k <= 20; k++) c.lineTo(820 + 60 * Math.sin(k * 0.9), 80 + k * 30);
  c.lineTo(200, 680);
  c.fill();
  const hx = 760,
    hy = 360,
    px = 380,
    py = 420;
  lensGlow(hx, hy, 30, coral, 0.9);
  dot(hx, hy, 5, '#fff4ea');
  label('Holmdel', hx + 20, hy - 10, 1, 24, ink);
  lensGlow(px, py, 30, lilac, 0.9);
  dot(px, py, 5, '#fff4ea');
  label('Princeton', px - 20, py + 40, 1, 24, ink, 'right');
  const call = on(t, 'penzias called', 2);
  if (call > 0) {
    line(path((u) => [mix(hx, px, u * call), mix(hy, py, u * call) - 60 * Math.sin(Math.PI * u * call)], 60), blush, 2);
  }
  label('≈ 50 km', (hx + px) / 2, 300, on(t, 'fifty', 1), 26, lime, 'center');
  label('Dicke · Peebles · Wilkinson · Roll', 380, 520, on(t, 'robert dicke', 1), 22, muted, 'center');
}
function scooped(t: number, g: number) {
  contours(t);
  lensGlow(640, 360, 420, '#873f40', 0.3);
  label('“Boys, we’ve been scooped.”', 640, 370, ease(t, 0.3, 1.4), 54, ink, 'center', 'italic');
  label('Robert Dicke, as his team remembers it', 640, 440, ease(t, 1, 2), 22, muted, 'center');
  void g;
}

// ── 07 Two papers; an earlier prediction ──────────────────────────────────
function papers(t: number, g: number) {
  dusk(g, 0.5);
  const card = (x: number, a: number, head: string, lines: string[]) => {
    if (a <= 0) return;
    c.save();
    c.globalAlpha = a;
    c.translate(x, 360 + 20 * (1 - a));
    c.rotate(x < 640 ? -0.03 : 0.025);
    c.fillStyle = grad(-200, -240, 0, 480, ['#efe7da', '#ddd1c0']);
    c.fillRect(-200, -240, 400, 480);
    c.restore();
    c.save();
    c.globalAlpha = a;
    text(head, x - 170, 180, 18, '#2a1d3a', 'left', 'title');
    lines.forEach((l, i) => text(l, x - 170, 220 + i * 26, 16, '#4a3b58', 'left', 'italic'));
    for (let i = 0; i < 9; i++) line([[x - 170, 340 + i * 22], [x + 150 - 40 * hash(i + x), 340 + i * 22]], '#8a7a6a55', 2);
    c.restore();
  };
  card(420, ease(t, 0.3, 1.2), 'Penzias & Wilson, 1965', ['A Measurement of Excess', 'Antenna Temperature', 'at 4080 Mc/s']);
  card(860, on(t, 'the princeton paper', 1), 'Dicke, Peebles, Roll', ['& Wilkinson, 1965', 'Cosmic Black-Body', 'Radiation']);
}
function alpher(t: number, g: number) {
  dusk(g, 0.5);
  const x0 = 300,
    y0 = 560;
  const bars: [string, number, string, string][] = [
    ['Alpher & Herman, 1948 (predicted)', 5, '#b073c4', ''],
    ['Penzias & Wilson, 1965 (measured)', 3.5, lime, ''],
  ];
  bars.forEach(([name, v, col], i) => {
    const a = ease(t, 0.5 + i * 1.5, 1.5 + i * 1.5),
      h = v * 70 * a;
    c.fillStyle = grad(0, y0 - h, 0, h, [col, col + '66']);
    c.fillRect(x0 + i * 500, y0 - h, 160, h);
    label(`≈ ${v} K`, x0 + i * 500 + 80, y0 - h - 16, a, 26, i ? lime : ink, 'center');
    label(name, x0 + i * 500 + 80, y0 + 40, a, 20, muted, 'center');
  });
  label('Nobel Prize, 1978', 1180, 160, on(t, 'nobel prize', 1), 28, ink, 'right', 'title');
}

// ── 19 Cyanogen in 1941 ───────────────────────────────────────────────────
function cyanogen(t: number, g: number) {
  dusk(g, 0.4);
  // A starlight spectrum with two faint absorption lines.
  const x0 = 140,
    x1 = 760,
    y = 300;
  const band = c.createLinearGradient(x0, 0, x1, 0);
  ['#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffd9c9'].forEach((col, i) => band.addColorStop(i / 4, col));
  c.fillStyle = band;
  c.fillRect(x0, y - 40, x1 - x0, 80);
  const lines2 = on(t, 'absorption lines', 1);
  for (const [u, strength] of [[0.42, 1], [0.47, 0.35]] as const) {
    c.globalAlpha = lines2 * strength;
    c.fillStyle = '#0d0a1e';
    c.fillRect(mix(x0, x1, u) - 3, y - 40, 6, 80);
  }
  c.globalAlpha = 1;
  label('starlight', x0, y - 60, 1, 22, muted);
  label('cyanogen (CN) lines', mix(x0, x1, 0.44), y + 80, lines2, 22, ink, 'center');
  // Two energy levels: the upper one partly filled, as if warmed.
  const lx = 900;
  line([[lx, 460], [lx + 220, 460]], '#e8e4ff', 3);
  line([[lx, 340], [lx + 220, 340]], '#e8e4ff', 3);
  const warm = on(t, 'gently warmed', 1);
  for (let k = 0; k < 9; k++) dot(lx + 20 + k * 22, 450 - 2 * Math.sin(t * 3 + k), 6, '#c9b6ff');
  for (let k = 0; k < Math.round(4 * warm); k++) dot(lx + 40 + k * 40, 330 - 2 * Math.sin(t * 3 + k), 6, coral);
  label('excited by ≈ 2.3 K radiation', lx + 110, 280, on(t, 'mckellar', 1), 24, lime, 'center');
  label('1941', 90, 660, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
}

// ── 08 A fog that cleared ─────────────────────────────────────────────────
const parts = Array.from({ length: 70 }, (_, i) => ({ x: hash(i) * W, y: 120 + hash(i + 3) * 480, p: hash(i + 9) }));
function fog(t: number, g: number) {
  // Hot, glowing plasma, then clear.
  const clear = ease(t, cue('electrons settled') - 0.5, cue('electrons settled') + 3);
  const hot = c.createLinearGradient(0, 0, W, H);
  hot.addColorStop(0, `rgba(240,135,143,${0.9 * (1 - clear)})`);
  hot.addColorStop(1, `rgba(255,217,201,${0.9 * (1 - clear)})`);
  dusk(g, 0.3);
  c.fillStyle = hot;
  c.fillRect(-40, -40, W + 80, H + 80);
  for (const q of parts) {
    // Nuclei with electrons that drift free, then settle into orbit.
    const nx = q.x + 20 * Math.sin(t * 0.7 + q.p * 9),
      ny = q.y + 16 * Math.cos(t * 0.6 + q.p * 7);
    sphere(nx, ny, 7, ['#fff4ea', '#ffd2a8', '#f0878f', '#63374a']);
    const a = t * 3 + q.p * tau,
      fr = mix(60, 16, clear);
    const ex = nx + fr * Math.cos(a) + (1 - clear) * 40 * Math.sin(t * 2 + q.p * 20),
      ey = ny + fr * Math.sin(a) * 0.6;
    dot(ex, ey, 2.5, '#c9e2ff');
    if (clear > 0.5) {
      c.strokeStyle = 'rgba(201,182,255,0.25)';
      c.beginPath();
      c.ellipse(nx, ny, 16, 10, 0, 0, tau);
      c.stroke();
    }
  }
  // Light: zig-zag while foggy, straight once clear.
  for (let k = 0; k < 6; k++) {
    const f = (t * 0.18 + k / 6) % 1,
      y0 = 150 + k * 80;
    const pts = path((u) => {
      const x = mix(-40, W + 40, u * f);
      return [x, y0 + (1 - clear) * 60 * Math.sin(u * 40 + k) * Math.sin(u * 7)];
    }, 160);
    line(pts, `rgba(255,241,220,${(0.5 + 0.4 * clear).toFixed(2)})`, 2);
  }
  label('≈ 380,000 years after the beginning', 640, 640, on(t, 'three hundred', 1), 26, lime, 'center');
  label('≈ 3,000 °', 640, 590, on(t, 'three thousand', 1), 24, lime, 'center');
}

// ── 09 Stretched by expansion; where the glow peaks ───────────────────────
function stretch(t: number, g: number) {
  dusk(g, 0.4);
  const s = 1 + 6 * ease(t, 0.5, 20);
  // A grid of space spreading apart with the wave.
  for (let k = -12; k <= 12; k++) {
    const x = 640 + k * 50 * s;
    if (x < -40 || x > W + 40) continue;
    line([[x, 140], [x, 560]], '#c9b6ff22', 1);
  }
  line(path((u) => {
    const x = mix(-40, W + 40, u);
    return [x, 350 + 80 * Math.sin(((x - 640) / (40 * s)) * tau - t * 2)];
  }, 600), mix(0, 1, ease(t, 0, 20)) > 0.5 ? coral : '#ffd9c9', 3);
  label(`stretched ×${Math.round(1 + 1099 * ease(t, 0.5, 20) ** 3)}`, 640, 120, on(t, 'eleven hundred', 1), 28, lime, 'center');
  label('3,000 ° glow → < 3 ° microwaves', 640, 640, on(t, 'what started', 1), 24, ink, 'center');
}
function bands(t: number, g: number) {
  dusk(g, 0.4);
  const x0 = 120,
    x1 = 1160,
    y = 360;
  const names: [string, number][] = [
    ['radio', 0.08],
    ['microwave', 0.32],
    ['infrared', 0.6],
    ['visible', 0.84],
  ];
  const b = c.createLinearGradient(x0, 0, x1, 0);
  ['#1e1f55', '#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffe1cf'].forEach((col, i) => b.addColorStop(i / 5, col));
  c.fillStyle = b;
  c.fillRect(x0, y - 30, x1 - x0, 60);
  names.forEach(([n, u]) => label(n, mix(x0, x1, u), y + 70, 1, 22, ink, 'center'));
  const px = mix(x0, x1, 0.45);
  const a = ease(t, 0.5, 1.5);
  line(path((u) => {
    const x = mix(x0, x1, u),
      d = (u - 0.45) / 0.12;
    return [x, y - 60 - 130 * Math.exp(-d * d) * (d > 0 ? 1 : 1.2)];
  }, 200), blush, 2.5 * a);
  lensGlow(px, y - 190, 30, lime, a);
  label('peak ≈ 1 mm', px, y - 210, a, 26, lime, 'center');
}

// ── 10 The shell, and old TV static ───────────────────────────────────────
function tv(t: number, g: number) {
  dusk(g, 0.5);
  const x = 340,
    y = 150,
    w = 600,
    h = 420;
  c.fillStyle = grad(x - 30, y - 30, 0, h + 60, ['#3a2a44', '#1a1026']);
  c.fillRect(x - 30, y - 30, w + 60, h + 60);
  const cell = 6;
  for (let i = 0; i < w / cell; i++)
    for (let j = 0; j < h / cell; j++) {
      const v = hash(i * 977 + j * 131 + Math.floor(t * 24) * 7);
      const cmb = hash(i * 31 + j * 17) < 0.012;
      c.fillStyle = cmb ? lime : `rgba(232,228,255,${(0.15 + 0.7 * v).toFixed(2)})`;
      c.fillRect(x + i * cell, y + j * cell, cell, cell);
    }
  label('≈ 1% of the static: the cosmic background', 640, 640, on(t, 'roughly one', 1), 26, lime, 'center');
}

// ── 11 / 12 The blackbody curve and COBE ──────────────────────────────────
const planckCurve = (u: number) => {
  // Brightness against frequency for 2.725 K (schematic axes).
  const x = 0.05 + u * 10;
  return x ** 3 / (Math.exp(x) - 1) / 1.42;
};
function blackbody(t: number, g: number, points = 0) {
  dusk(g, 0.4);
  const x0 = 180,
    x1 = 1100,
    y0 = 560,
    hgt = 360;
  line([[x0, y0], [x1, y0]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y0 - hgt - 20]], '#c9b9dd88', 1.5);
  label('brightness', x0 - 10, y0 - hgt - 40, 1, 20, muted);
  label('frequency →', x1, y0 + 36, 1, 20, muted, 'right');
  const draw = ease(t, 0.3, 4);
  line(path((u) => [mix(x0, x1, u * draw), y0 - hgt * planckCurve(u * draw)], 200), '#c9b6ff', 2.5);
  if (points > 0) {
    const n = Math.floor(34 * points);
    for (let i = 0; i < n; i++) {
      const u = 0.04 + i * 0.026;
      const [x, y] = [mix(x0, x1, u), y0 - hgt * planckCurve(u)];
      lensGlow(x, y, 12, lime, 0.6);
      dot(x, y, 3.5, lime);
    }
  }
}
function blackbodyIntro(t: number, g: number) {
  blackbody(t, g, 0);
  label('a blackbody curve', 800, 200, on(t, 'blackbody', 1), 26, ink);
}
function firas(t: number, g: number) {
  blackbody(t + 4, g, ease(t, 0.5, 6));
  label('COBE data, January 1990', 800, 200, ease(t, 0.5, 1.5), 26, ink, 'left', 'title');
  label('standing ovation', 800, 240, on(t, 'standing ovation', 1), 22, muted);
}
function temp2725(t: number, g: number) {
  blackbody(t + 4, g, 1);
  label('2.725 K', 820, 260, ease(t, 0.3, 1.2), 64, lime, 'left', 'title');
  label('John Mather · Nobel Prize 2006', 820, 320, on(t, 'john mather', 1), 22, muted);
}

// ── 13 The dipole: our motion ─────────────────────────────────────────────
function dipoleMap(t: number, g: number) {
  dusk(g, 0.3);
  mapOval(P.dipole, 640, 330, 1000, 1.02 + 0.01 * t);
  label('warmer', 900, 170, on(t, 'slightly warmer', 1), 24, blush, 'center');
  label('cooler', 380, 520, on(t, 'slightly cooler', 1), 24, lilac, 'center');
  label('± 1 part in 1,000', 640, 640, on(t, 'one part in', 1), 26, lime, 'center');
  label('COBE map, before our motion is removed', 80, 590, ease(t, 0.5, 1.5), 20, muted);
}
function motion(t: number, g: number) {
  dusk(g, 0.3);
  // The Sun moving right through a sea of background photons.
  for (let i = 0; i < 140; i++) {
    const x = ((hash(i) * (W + 200) - t * 120) % (W + 200) + W + 200) % (W + 200) - 100,
      y = hash(i + 5) * H;
    const ahead = x > 640;
    lensGlow(x, y, 8, ahead ? lilac : coral, 0.5);
  }
  globe('sun', 640, 360, 40, { lon: g * 0.1 });
  arrow(700, 360, 900, 360, '#ffe1cf', 4);
  label('≈ 370 km/s', 800, 330, on(t, 'three hundred and seventy', 1), 28, lime, 'center');
  label('ahead: blueshifted', 1060, 200, on(t, 'blueshifted', 1), 22, lilac, 'center');
  label('behind: redshifted', 220, 200, on(t, 'redshifted', 1), 22, coral, 'center');
}

// ── 14 Ripples and the growth of structure ────────────────────────────────
function cobeMap(t: number, g: number) {
  dusk(g, 0.3);
  mapOval(P.cobeMap, 640, 330, 1000, 1.02 + 0.012 * t);
  label('1 part in 100,000', 640, 640, on(t, 'hundred thousand', 1), 28, lime, 'center');
  label('COBE, 1992', 80, 650, ease(t, 0.5, 1.5), 22, muted);
}
function growth(t: number, g: number) {
  dusk(g, 0.3);
  // Slight overdensities pulled together into a web of clumps.
  const k = ease(t, 0.5, 14);
  for (let i = 0; i < 900; i++) {
    const x0 = hash(i) * W,
      y0 = hash(i + 1) * H;
    const cx = (Math.round(x0 / 180) + 0.3 * Math.sin(Math.round(y0 / 180))) * 180,
      cy = (Math.round(y0 / 180) + 0.3 * Math.cos(Math.round(x0 / 180))) * 180;
    const x = mix(x0, cx + (x0 - cx) * 0.15, k),
      y = mix(y0, cy + (y0 - cy) * 0.15, k);
    c.globalAlpha = 0.4 + 0.5 * k;
    dot(x, y, 1.6, hash(i + 4) > 0.8 ? '#ffd9c9' : '#c9c6ff');
  }
  c.globalAlpha = 1;
  if (k > 0.7) for (let i = 0; i < 20; i++) lensGlow(hash(i * 5) * W, hash(i * 5 + 1) * H, 40, '#ffd2a8', 0.2 * k);
  label('gravity gathers the denser regions', 640, 650, ease(t, 1, 2), 24, ink, 'center');
}

// ── 20 Cleaning the sky ───────────────────────────────────────────────────
function foreground(t: number, g: number) {
  dusk(g, 0.3);
  const clean = ease(t, cue('what was left') - 0.3, cue('what was left') + 2);
  mapOval(P.wmap, 640, 300, 960, 1.02 + 0.01 * t);
  // The galaxy's glow as a band across the map, fading as it is removed.
  const band = c.createLinearGradient(0, 260, 0, 340);
  band.addColorStop(0, 'rgba(255,217,201,0)');
  band.addColorStop(0.5, `rgba(255,217,201,${(0.75 * (1 - clean)).toFixed(2)})`);
  band.addColorStop(1, 'rgba(255,217,201,0)');
  c.fillStyle = band;
  c.fillRect(160, 260, 960, 80);
  const freqs = ['23', '33', '41', '61', '94 GHz'];
  freqs.forEach((f, i) => {
    const a = on(t, 'many different', 1) * (1 - clean);
    label(f, 260 + i * 190, 600, a, 22, ink, 'center');
    c.globalAlpha = a;
    c.fillStyle = grad(200 + i * 190, 560, 120, 0, ['#3b3c9a', '#b073c4']);
    c.fillRect(200 + i * 190, 540, 120, 12);
    c.globalAlpha = 1;
  });
  label('the galaxy’s glow', 640, 215, on(t, 'our own galaxy', 1) * (1 - clean), 22, blush, 'center');
  label('WMAP', 80, 650, ease(t, 0.5, 1.5), 22, muted);
}

// ── 15 Sound in the early universe ────────────────────────────────────────
function planckMap(t: number, g: number) {
  dusk(g, 0.3);
  const z = 1.0 + 0.05 * t + 9 * ease(t, cue('one degree') - 2.5, cue('one degree') + 0.5);
  framed(P.planck, 640, 340, 1100, 560, z, 0.6, 0.45);
  const a = on(t, 'one degree', 1);
  // The favourite spot size against the full Moon, at the map's scale.
  const deg = (1100 * z) / 360;
  c.globalAlpha = a;
  c.strokeStyle = lime;
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(760, 320, deg * 2.2, 0, tau);
  c.stroke();
  c.strokeStyle = '#ffe1cf';
  c.beginPath();
  c.arc(900, 320, deg * 1.1, 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('≈ 1° spots', 760, 320 - deg * 2.2 - 14, a, 24, lime, 'center');
  label('full Moon', 900, 320 - deg * 1.1 - 14, on(t, 'full moon', 1), 20, ink, 'center');
  label('Planck · ESA', 80, 660, ease(t, 0.5, 1.5), 22, muted);
  void scrim;
}
function acoustic(t: number, g: number) {
  dusk(g, 0.3);
  // Ripples spreading from many seeds, then frozen in place.
  const freeze = ease(t, cue('froze in place') - 0.3, cue('froze in place') + 0.6);
  const tt = Math.min(t, cue('froze in place') + 0.3);
  for (let s = 0; s < 14; s++) {
    const sx = hash(s) * W,
      sy = hash(s + 9) * H;
    for (let k = 0; k < 4; k++) {
      const r = ((tt * 40 + k * 50) % 200) + 10;
      c.strokeStyle = `rgba(201,182,255,${(0.4 * (1 - r / 210)).toFixed(2)})`;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(sx, sy, r, 0, tau);
      c.stroke();
    }
  }
  if (freeze > 0) {
    c.globalAlpha = 0.5 * freeze;
    framed(P.planck, 640, 360, W, H, 1.6, 0.5, 0.5);
    c.globalAlpha = 1;
  }
  label('pressure waves in the early fog', 640, 650, ease(t, 1, 2), 24, ink, 'center');
}

// ── 17 The recipe ─────────────────────────────────────────────────────────
function pie(t: number, g: number) {
  dusk(g, 0.4);
  const cx = 480,
    cy = 360,
    R = 210;
  const parts2: [number, string, string, string][] = [
    [0.05, '#ffe1cf', 'ordinary matter ≈ 5%', 'five percent'],
    [0.27, '#b073c4', 'dark matter ≈ 27%', 'a quarter'],
    [0.68, '#3b3c9a', 'dark energy ≈ 68%', 'the rest'],
  ];
  // The whole disc is there from the start, faint; each share lights up on its word.
  sphere(cx, cy, R * 0.92, ['#2b2a6e', '#1e1f55', '#120f2c']);
  for (let k = 0; k < 40; k++) lensGlow(cx + R * 0.7 * Math.cos(k + t * 0.2), cy + R * 0.7 * Math.sin(k * 1.3 + t * 0.15), 20, '#6d5fc4', 0.2);
  let a0 = -Math.PI / 2 + 0.05 * Math.sin(t * 0.3);
  parts2.forEach(([f, col, name, ph], i) => {
    const a = on(t, ph, 1.2);
    if (a <= 0) {
      a0 += f * tau;
      return;
    }
    c.fillStyle = grad(cx - R, cy - R, 2 * R, 2 * R, [col, col + 'aa']);
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, R * (0.9 + 0.1 * a), a0, a0 + f * tau * a);
    c.closePath();
    c.fill();
    a0 += f * tau;
    label(name, 760, 260 + i * 60, a, 28, lime);
  });
  label('age ≈ 13.8 billion years', 760, 480, on(t, 'thirteen point', 1), 30, lime);
}

// ── 21 The edge of sight ──────────────────────────────────────────────────
function edge(t: number, g: number) {
  dusk(g, 0.3);
  // Looking back in time from left (now) to right; the opaque fog is a wall.
  const wall = 1000;
  c.fillStyle = grad(wall, 0, 280, 0, ['#f0878fcc', '#ffd9c9']);
  c.fillRect(wall, -40, 320, H + 80);
  label('the fog', 1110, 120, 1, 22, '#2a1d3a', 'center');
  globe('earth', 120, 360, 22, { lon: g * 0.3 });
  for (let k = 0; k < 5; k++) {
    const f = (t * 0.2 + k / 5) % 1;
    lensGlow(mix(wall, 140, f), 260 + k * 50, 10, '#ffe1cf', 0.8);
  }
  const beyond = on(t, 'different messengers', 1);
  if (beyond > 0) {
    for (let k = 0; k < 3; k++) {
      const f = (t * 0.25 + k / 3) % 1;
      line(path((u) => [mix(1260, 140, f) + u * 80, 560 + 10 * Math.sin(u * 20)], 30), lilac, 2 * beyond);
    }
    label('neutrinos, gravitational waves', 640, 620, beyond, 22, lilac, 'center');
  }
  label('farthest light we can ever see', 560, 200, ease(t, 1, 2), 26, ink, 'center');
}

function credits(t: number) {
  cover(P.planck, 1.4 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ee8', '#0d0a1ea0', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Holmdel horn · NASA (public domain) · interior: Wikimedia, CC BY-SA 4.0',
    'COBE photograph and maps · NASA / GSFC · WMAP map · NASA / WMAP Science Team',
    'Planck map · ESA and the Planck Collaboration · CC BY 4.0',
    'Maps re-coloured by temperature; fog, charts and diagrams are schematic',
  ];
  text('The Hiss That Would Not Go Away', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 280 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 21));
  text('Mysteries of the Sky', 82, 520, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate,
  pointing,
  shell,
  title: (t) => title(t),
  hornPhoto: photoShot(() => P.horn, 0.55, 0.45, 'Holmdel horn antenna · NASA', 1.02, 0.025),
  hornDiagram,
  thermo,
  budget,
  suspects,
  hornInside: (t) => hornInside(t),
  steady,
  njMap,
  scooped,
  papers,
  alpher,
  cyanogen,
  fog,
  stretch,
  bands,
  tv,
  blackbodyIntro,
  cobePhoto: photoShot(() => P.cobe, 0.5, 0.35, 'COBE in the clean room · NASA', 1.02, 0.03),
  firas,
  temp2725,
  dipoleMap,
  motion,
  cobeMap,
  growth,
  foreground,
  planckMap,
  acoustic,
  pie,
  edge,
  credits: (t) => credits(t),
};
arriveByMosaic(['title', 'hornPhoto', 'cobeMap', 'planckMap']);
cutTo(['scooped', 'temp2725']);
Object.assign(window, { cmbFrame: episodeFrame(scenes) });
