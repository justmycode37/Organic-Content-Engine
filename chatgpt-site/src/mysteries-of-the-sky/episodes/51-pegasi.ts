// "The Planet That Should Not Exist". The ESO artist's view of 51 Pegasi b,
// Mayor & Queloz at La Silla, the OHP 1.93 m telescope, ALMA's HL Tauri and the
// HD 209458 illustration are real images, palette-graded; spectra, wobbles,
// orbits, disks and counts are schematic (motions exaggerated).
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, dusk, globe, sphere, framed, label, stars, photoShot, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './51-pegasi/words.json';
import artistUrl from './51-pegasi/artist.jpg';
import mqUrl from './51-pegasi/mayorqueloz.jpg';
import ohpUrl from './51-pegasi/ohp.jpg';
import hltauUrl from './51-pegasi/hltau.jpg';
import hdUrl from './51-pegasi/hd209458.jpg';

setTimeline(words as [string, number][]);
const raw = { artist: load(artistUrl), mq: load(mqUrl), ohp: load(ohpUrl), hltau: load(hltauUrl), hd: load(hdUrl) };
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'jupiter', 'mercury', 'earth', 'saturn'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, k === 'mq' || k === 'ohp' ? 1.1 : 1.05);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const plateInk = '#2a1d3a';
function creamPaper(x = -40, y = -40, w = W + 80, h = H + 80) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}
function star(x: number, y: number, r: number, a = 1) {
  lensGlow(x, y, r * 4, '#ffe1cf', 0.5 * a);
  sphere(x, y, r, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
}
/** A rainbow band crossed by absorption lines, shifted by `v` (−1…1). */
const lines = Array.from({ length: 46 }, (_, i) => ({ x: hash(i + 3), w: 1 + 3 * hash(i + 8) ** 3 }));
function spectrum(x: number, y: number, w: number, h: number, v: number, a = 1) {
  c.save();
  c.globalAlpha *= a;
  const g = c.createLinearGradient(x, 0, x + w, 0);
  ['#3b3c9a', '#6d5fc4', '#a99cf0', '#d6d0ff', '#ffe1cf', '#ffd9a8', '#f0878f', '#c46d65'].forEach((col, i, arr) => g.addColorStop(i / (arr.length - 1), col));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.fillStyle = '#0d0a1ecc';
  for (const l of lines) c.fillRect(x + (l.x * 0.94 + 0.03) * w + v * 14, y, l.w, h);
  c.restore();
}
function orbitRing(x: number, y: number, rx: number, ry: number, col = '#c9b6ff55', w = 1.5, dash = false) {
  c.strokeStyle = col;
  c.lineWidth = w;
  if (dash) c.setLineDash([6, 8]);
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.stroke();
  c.setLineDash([]);
}
function rvAxes(x0: number, y0: number, x1: number, y1: number, xl: string) {
  line([[x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]], '#c9b9dd55', 1);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label(xl, x1, y0 + 30, 1, 18, muted, 'right');
  label('toward us', x0 - 10, y0 - 6, 1, 16, muted, 'right');
  label('away', x0 - 10, y1 + 18, 1, 16, muted, 'right');
}

// ── 01 Opening ────────────────────────────────────────────────────────────
function openPlate(t: number, g: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.mq, 800, 360, 680, 500, 1.03 + 0.03 * t, 0.5, 0.45);
  label('Michel Mayor · Didier Queloz', 110, 600, ease(t, 0.5, 1.5), 26, plateInk, 'left', 'title');
  const size = W / 16,
    fill = ease(t, 1.5, 4.5) * 0.3 + ease(t, 5, 8.5) * 0.7;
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
    cover(kind < 0.35 ? P.artist : kind < 0.6 ? P.hltau : kind < 0.85 ? P.hd : P.ohp, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  void g;
}
function hotOrbit(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 3, 1);
  star(640, 360, 34);
  const merc = on(t, 'closer than mercury', 1.5);
  orbitRing(640, 360, 400, 230, `rgba(201,182,255,${0.5 * merc})`, 1.5, true);
  label('Mercury’s orbit', 1040, 360 + 250, merc, 18, muted, 'right');
  orbitRing(640, 360, 62, 36, '#ffd9a888', 1.5);
  const a = t * 1.5;
  globe('jupiter', 640 + 62 * Math.cos(a), 360 + 36 * Math.sin(a), 11, { lon: g });
  label('one lap every 4 days', 640, 140, on(t, 'once every four days', 1), 26, lime, 'center');
  label('≈ half of Jupiter’s mass', 640, 180, on(t, 'half as massive', 1), 22, ink, 'center');
}
function title(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.artist, 880, 360, 860, 820, 1.1 + 0.015 * t, 0.35, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Planet That', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('Should Not Exist', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
  void g;
}

// ── 02 A star like the Sun ────────────────────────────────────────────────
function pegasusSky(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 240, 7, 0.5);
  // The Great Square and the neck of Pegasus; 51 Peg near the square's edge.
  const sq: [number, number][] = [[520, 220], [800, 240], [780, 480], [500, 470]];
  const neck: [number, number][] = [[500, 470], [380, 520], [290, 500], [200, 560]];
  c.globalAlpha = ease(t, 0.5, 1.8);
  line([...sq, sq[0]], '#c9b9dd66', 1.5);
  line(neck, '#c9b9dd66', 1.5);
  c.globalAlpha = 1;
  [...sq, ...neck.slice(1)].forEach(([x, y]) => {
    lensGlow(x, y, 14, '#ffe1cf', 0.7);
    dot(x, y, 2.6, '#fff4ea');
  });
  label('Pegasus', 650, 170, ease(t, 0.5, 1.5), 22, muted, 'center', 'caps');
  const k = on(t, '50 light years', 1);
  const [px, py] = [740, 400];
  lensGlow(px, py, 10, '#ffd9a8', 0.8);
  dot(px, py, 1.8, '#fff4ea');
  c.strokeStyle = coral;
  c.globalAlpha = k;
  c.beginPath();
  c.arc(px, py, 22 + 3 * Math.sin(t * 2), 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('51 Pegasi · ≈ 50 light-years', px + 34, py + 6, k, 22, ink);
  label('just visible to the naked eye', px + 34, py + 40, on(t, 'naked eye', 1), 18, muted);
}
function twinStars(t: number, g: number) {
  dusk(g, 0.35);
  globe('sun', 380, 360, 140, { lon: g * 0.05 });
  sphere(900, 360, 146, ['#fff4e0', '#ffd9a8', '#f0878f', '#63374a']);
  label('the Sun', 380, 560, 1, 24, ink, 'center');
  label('51 Pegasi', 900, 560, 1, 24, ink, 'center');
  label('a little older · a little cooler · about the same mass', 640, 640, on(t, 'a little older', 1), 22, muted, 'center');
}
function glare(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 120, 13, 0.5);
  lensGlow(560, 360, 420, '#ffe1cf', 0.85);
  sphere(560, 360, 30, ['#ffffff', '#fffbe8', '#ffe1cf']);
  const px = 560 + 160 * Math.cos(t * 0.5),
    py = 360 + 50 * Math.sin(t * 0.5);
  dot(px, py, 2, '#6d5fc4');
  c.strokeStyle = '#c9b9dd';
  c.globalAlpha = on(t, 'lost in their glare', 1);
  c.beginPath();
  c.arc(px, py, 14, 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('a planet: billions of times fainter', 900, 600, on(t, 'tiny and faint', 1), 22, ink);
}

// ── 03 The wobble ─────────────────────────────────────────────────────────
function wobble(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 17, 1);
  const cx = 640,
    cy = 360,
    a = t * 0.8,
    rp = 300,
    rs = 34;
  dot(cx, cy, 4, coral);
  label('centre of mass', cx + 110, cy - 70, on(t, 'shared center', 1), 18, coral);
  c.globalAlpha = on(t, 'shared center', 1);
  line([[cx + 4, cy - 4], [cx + 104, cy - 64]], coral, 1);
  c.globalAlpha = 1;
  orbitRing(cx, cy, rp, rp * 0.4, '#c9b6ff44');
  orbitRing(cx, cy, rs, rs * 0.4, '#ffd9a8aa', 2);
  globe('jupiter', cx + rp * Math.cos(a), cy + rp * 0.4 * Math.sin(a), 22, { lon: g });
  star(cx - rs * Math.cos(a), cy - rs * 0.4 * Math.sin(a), 60);
  label('the star moves too, in step', 640, 640, on(t, 'it does move', 1), 22, ink, 'center');
  label('time to repeat = the planet’s year', 640, 120, on(t, 'time it takes', 1), 22, lime, 'center');
}

// ── 22 Even the Sun wobbles ───────────────────────────────────────────────
function sunJupiter(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 19, 1);
  // Swing back and forth on the near side so Jupiter stays in frame, always opposite the Sun.
  const a = 0.35 * Math.sin(t * 0.3);
  const R = 150,
    off = R * 1.07;
  const bx = 460,
    by = 360;
  globe('sun', bx - off * Math.cos(a), by - off * 0.25 * Math.sin(a), R, { lon: g * 0.05 });
  c.strokeStyle = coral;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(bx, by, 8, 0, tau);
  c.stroke();
  label('centre of mass: just outside the Sun', bx + 20, by - 190, on(t, 'just outside', 1), 20, coral);
  globe('jupiter', bx + 560 * Math.cos(a), by + 560 * 0.25 * Math.sin(a), 30, { lon: g });
  label('Jupiter · 1/1000 of the Sun’s mass', 1180, 480, ease(t, 0.5, 1.5), 18, muted, 'right');
  label('≈ 12 m/s · every 12 years', 640, 640, on(t, '12 meters', 1), 26, lime, 'center');
}

// ── 04 A barcode in starlight ─────────────────────────────────────────────
function barcode(t: number, g: number) {
  dusk(g, 0.3);
  const v = Math.sin(t * 0.9);
  const k = on(t, 'moves toward us', 1);
  star(640 + 0 * v, 200 - 0 * v, 46);
  arrow(640, 270, 640, 270 + 60 * v * k, v > 0 ? coral : '#a99cf0', 3);
  spectrum(160, 380, 960, 90, v * k);
  // Reference ticks: where the lines would sit at rest.
  c.globalAlpha = 0.6 * k;
  for (const l of lines.slice(0, 18)) line([[160 + (l.x * 0.94 + 0.03) * 960, 480], [160 + (l.x * 0.94 + 0.03) * 960, 496]], '#e9e2d6', 1.5);
  c.globalAlpha = 1;
  label(v * k < -0.3 ? 'toward us → bluer' : v * k > 0.3 ? 'away → redder' : 'at rest', 640, 560, k, 24, ink, 'center');
  label('dark lines: atoms absorbing colours', 640, 340, on(t, 'dark lines', 1), 20, muted, 'center');
}

// ── 05 An instrument for wobbles ──────────────────────────────────────────
function ohpPhoto(t: number, g: number) {
  dusk(g, 0.5);
  framed(P.ohp, 820, 360, 540, 700, 1.02 + 0.02 * t, 0.5, 0.4);
  label('ELODIE at Haute-Provence', 100, 500, ease(t, 0.4, 1.3), 36, ink, 'left', 'title');
  label('1.93 m telescope, southern France', 102, 548, ease(t, 0.8, 1.7), 22, muted);
}
function fibre(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 70, 23, 1);
  star(140, 220, 18);
  // Telescope → fibre → spectrograph; a lamp's fibre alongside.
  const flow = (t * 0.3) % 1;
  const fib = path((u) => [mix(180, 760, u), 230 + 120 * Math.sin(u * Math.PI) ** 2], 80);
  const lamp = path((u) => [mix(180, 760, u), 470 - 80 * Math.sin(u * Math.PI) ** 2], 80);
  line(fib, '#ffd9a8aa', 3);
  line(lamp, '#a99cf0aa', 3);
  lensGlow(...(fib[Math.floor(flow * 80)] as [number, number]), 12, '#ffe1cf', 0.9);
  lensGlow(...(lamp[Math.floor(flow * 80)] as [number, number]), 12, '#d6d0ff', 0.9 * on(t, 'second fiber', 1));
  sphere(140, 470, 14, ['#ffffff', '#d6d0ff', '#6d5fc4']);
  label('star', 140, 180, 1, 18, muted, 'center');
  label('reference lamp', 140, 520, on(t, 'reference lamp', 1), 18, muted, 'center');
  c.fillStyle = grad(760, 200, 0, 300, ['#3b2448', '#1e1f55']);
  c.fillRect(760, 200, 360, 300);
  spectrum(780, 280, 320, 40, Math.sin(t) * 0.3);
  spectrum(780, 360, 320, 40, 0, on(t, 'second fiber', 1));
  label('sealed, stable spectrograph', 940, 540, ease(t, 0.5, 1.5), 18, muted, 'center');
  label('≈ 13 m/s precision', 940, 160, on(t, '13 meters', 1), 26, lime, 'center');
}

// ── 06 Built for patience ─────────────────────────────────────────────────
function farGiants(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 29, 1);
  globe('sun', 200, 380, 34, { lon: g * 0.05 });
  [[180, 'jupiter', '12 years'], [300, 'saturn', '29 years']].forEach(([r, b, y], i) => {
    const rr = r as number;
    orbitRing(200, 380, rr * 3, rr * 1.0, '#c9b6ff44');
    const a = t * (0.12 / (i + 1)) + i;
    globe(b as 'jupiter', 200 + rr * 3 * Math.cos(a), 380 + rr * Math.sin(a), 18 + 4 * i, { lon: g });
    label(`${b === 'jupiter' ? 'Jupiter' : 'Saturn'} · ${y}`, 200 + rr * 3, 380 - rr - 14, ease(t, 0.5 + i, 1.5 + i), 20, ink, 'center');
  });
  label('giants far out, on decade-long orbits', 640, 640, on(t, 'giant planets lie', 1), 22, ink, 'center');
}
function survey(t: number, g: number) {
  dusk(g, 0.3);
  for (let i = 0; i < 142; i++) {
    const x = 180 + (i % 18) * 52,
      y = 170 + Math.floor(i / 18) * 52;
    const a = ease(t, 0.3 + i * 0.02, 0.8 + i * 0.02);
    lensGlow(x, y, 10, '#ffe1cf', 0.5 * a);
    dot(x, y, 2.4 * a, '#fff4ea');
  }
  label('≈ 140 Sun-like stars, watched for years', 640, 120, on(t, '140', 1) || ease(t, 1, 2), 24, ink, 'center');
  label('Michel Mayor & Didier Queloz', 640, 640, on(t, 'didier queloz', 1), 22, muted, 'center');
}

// ── 07 Too fast to be real ────────────────────────────────────────────────
const rvObs = Array.from({ length: 40 }, (_, i) => {
  const d = hash(i + 50) * 16;
  return { d, v: Math.sin((d / 4.23) * tau) + (hash(i + 80) - 0.5) * 0.25 };
});
function rvCurve(t: number, g: number, predict = false) {
  dusk(g, 0.3);
  const x0 = 200,
    x1 = 1100,
    y0 = 200,
    y1 = 520;
  rvAxes(x0, y0, x1, y1, 'days →');
  const ym = (y0 + y1) / 2;
  rvObs.forEach((o, i) => {
    const a = predict ? 1 : ease(t, 0.3 + i * 0.12, 0.6 + i * 0.12);
    const x = mix(x0, x1, o.d / 16),
      y = ym - o.v * 130;
    c.globalAlpha = a;
    lensGlow(x, y, 12, '#ffd9c9', 0.6);
    dot(x, y, 3.4, blush);
    c.globalAlpha = 1;
  });
  const k = predict ? 1 : on(t, 'repeated every four days', 1.8);
  c.globalAlpha = k;
  line(path((u) => [mix(x0, x1, u), ym - Math.sin(((u * 16) / 4.23) * tau) * 130], 200), coral, 2.2);
  c.globalAlpha = 1;
  label('± ≈ 59 m/s', 1120, y0 - 20, on(t, '60 meters', 1) || k, 24, lime, 'right');
  label('period 4.23 days', 1120, y1 + 60, k, 24, lime, 'right');
  if (!predict) label('an instrument error?', 400, 600, on(t, 'something was wrong', 1), 22, coral);
}
function seasonCheck(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 160,
    x1 = 1120,
    y0 = 220,
    y1 = 500,
    ym = (y0 + y1) / 2;
  rvAxes(x0, y0, x1, y1, 'nights →');
  // Predicted rhythm runs ahead through the gap when the star is set.
  c.setLineDash([6, 8]);
  line(path((u) => [mix(x0, x1, u), ym - Math.sin(u * 7 * tau) * 110], 300), '#c9b9dd88', 1.5);
  c.setLineDash([]);
  c.fillStyle = grad(420, y0 - 30, 400, 0, ['#0d0a1e00', '#0d0a1ecc', '#0d0a1e00']);
  c.fillRect(420, y0 - 30, 400, y1 - y0 + 60);
  label('star set for the season', 620, y0 - 40, ease(t, 0.5, 1.5), 18, muted, 'center');
  const k = on(t, 'when the star rose again', 1.5) || on(t, 'july 1995', 1.5);
  for (let i = 0; i < 8; i++) {
    const u = 0.78 + i * 0.025;
    const a = ease(k * 8, i, i + 1);
    c.globalAlpha = a;
    lensGlow(mix(x0, x1, u), ym - Math.sin(u * 7 * tau) * 110, 14, lime, 0.7);
    dot(mix(x0, x1, u), ym - Math.sin(u * 7 * tau) * 110, 3.5, '#ffffff');
    c.globalAlpha = 1;
  }
  label('July 1995: exactly on the prediction', 1120, y1 + 70, on(t, 'exactly where', 1), 24, lime, 'right');
}

// ── 09 A world in the furnace ─────────────────────────────────────────────
function furnace(t: number, g: number) {
  dusk(g, 0.4);
  star(380, 360, 80);
  const a = t * 1.2;
  const x = 380 + 150 * Math.cos(a),
    y = 360 + 50 * Math.sin(a);
  lensGlow(x, y, 40, '#f0878f', 0.5);
  globe('jupiter', x, y, 20, { lon: g, light: [-Math.cos(a), -0.1, 0.5] });
  const rows: [string, string][] = [
    ['year: 4.23 days', 'its year was'],
    ['≈ 8 million km from its star', '8 million'],
    ['≥ about half a Jupiter', 'half that of jupiter'],
    ['≈ 1,000 °C', 'a thousand degrees'],
  ];
  rows.forEach(([s, ph], i) => label(s, 760, 230 + i * 70, on(t, ph, 1), 26, i === 2 ? ink : lime));
  label('a hot Jupiter', 760, 560, on(t, 'hot jupiter', 1), 30, ink, 'left', 'title');
}
const artistPhoto = photoShot(() => P.artist, 0.35, 0.5, '51 Pegasi b, a hot Jupiter · artist’s impression · ESO/M. Kornmesser', 1.05, 0.03);

// ── 23 Why "at least" ─────────────────────────────────────────────────────
function inclination(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 31, 1);
  const tilt = mix(0.08, 0.8, on(t, 'if the orbit is tilted', 3));
  const cx = 520,
    cy = 360;
  orbitRing(cx, cy, 280, 280 * tilt, '#c9b6ff66', 1.5);
  const a = t * 0.9;
  globe('jupiter', cx + 280 * Math.cos(a), cy + 280 * tilt * Math.sin(a), 16, { lon: g });
  star(cx, cy, 40);
  // Eye on the right, looking along the line of sight.
  label('the orbit as seen from Earth', 1180, 200, 1, 18, muted, 'right');
  const vis = Math.sqrt(1 - tilt * tilt);
  c.fillStyle = lime;
  c.fillRect(960, 600 - 140 * vis, 40, 140 * vis);
  c.fillStyle = '#c9b9dd55';
  c.fillRect(1080, 460, 40, 140);
  label('measured wobble', 980, 630, 1, 16, muted, 'center');
  label('true', 1100, 630, 1, 16, muted, 'center');
  label('edge-on: full speed', 520, 120, 1 - ease(tilt, 0.3, 0.5), 24, ink, 'center');
  label('tilted: wobble looks smaller → minimum mass', 520, 120, ease(tilt, 0.3, 0.5), 24, ink, 'center');
}

// ── 10 The announcement ───────────────────────────────────────────────────
function mqPhoto(t: number, g: number) {
  dusk(g, 0.5);
  framed(P.mq, 760, 360, 820, 600, 1.03 + 0.02 * t, 0.5, 0.4);
  label('Didier Queloz and Michel Mayor', 80, 596, ease(t, 0.4, 1.3), 28, ink, 'left', 'title');
  label('announced in Florence, 6 October 1995 · photo: ESO', 82, 636, on(t, 'october', 1) || ease(t, 1, 2), 20, muted);
}
function confirm(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    x1 = 1100,
    y0 = 220,
    y1 = 500,
    ym = (y0 + y1) / 2;
  rvAxes(x0, y0, x1, y1, 'phase over 4.23 days →');
  line(path((u) => [mix(x0, x1, u), ym - Math.sin(u * tau) * 120], 100), coral, 2);
  for (let i = 0; i < 22; i++) {
    const u = hash(i + 7),
      v = Math.sin(u * tau) + (hash(i + 9) - 0.5) * 0.2;
    lensGlow(mix(x0, x1, u), ym - v * 120, 10, '#ffd9c9', 0.5);
    dot(mix(x0, x1, u), ym - v * 120, 3, blush);
  }
  const k = on(t, 'within days', 1.5);
  for (let i = 0; i < 16; i++) {
    const u = hash(i + 40),
      v = Math.sin(u * tau) + (hash(i + 41) - 0.5) * 0.12;
    c.globalAlpha = ease(k * 16, i, i + 1);
    lensGlow(mix(x0, x1, u), ym - v * 120, 12, '#a99cf0', 0.7);
    dot(mix(x0, x1, u), ym - v * 120, 3.4, '#d6d0ff');
    c.globalAlpha = 1;
  }
  label('Geneva · ELODIE', 230, 150, 1, 20, blush);
  label('Lick · Marcy & Butler', 230, 180, k, 20, '#d6d0ff');
  label('confirmed', 1100, 150, on(t, 'confirmed', 1), 28, lime, 'right', 'title');
}

// ── 11 Where giants should be born ────────────────────────────────────────
const hltauPhoto = photoShot(() => P.hltau, 0.5, 0.5, 'HL Tauri’s planet-forming disk · ALMA (ESO/NAOJ/NRAO)', 1.05, 0.03);
function snowLine(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#1e1f55', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  // Disk seen at a tilt; warm inside, icy outside.
  for (let r = 40; r < 560; r += 4) {
    const hot = r < 220;
    c.strokeStyle = hot ? `rgba(240,135,143,${0.12})` : `rgba(169,156,240,${0.1})`;
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(640, 380, r, r * 0.32, 0, 0, tau);
    c.stroke();
  }
  star(640, 380, 26);
  const k = on(t, 'snow line', 1.5);
  c.setLineDash([8, 8]);
  orbitRing(640, 380, 220, 70, `rgba(255,255,255,${0.8 * k})`, 2);
  c.setLineDash([]);
  label('snow line', 860, 300, k, 22, ink);
  label('too hot for ice', 640, 470, on(t, 'too hot for ice', 1), 18, coral, 'center');
  const grow = on(t, 'cores can grow', 3);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.1 + t * 0.05,
      r = 300 + 80 * (i % 3);
    sphere(640 + r * Math.cos(a), 380 + r * 0.32 * Math.sin(a), 3 + 12 * grow * (i % 2 ? 1 : 0.6), ['#ffffff', '#d6d0ff', '#6d5fc4']);
  }
  const x = on(t, 'could not have formed', 1);
  orbitRing(640, 380, 50, 16, `rgba(221,246,94,${x})`, 2);
  label('51 Pegasi b’s orbit', 640, 560, x, 22, lime, 'center');
}

// ── 12 Planets on the move ────────────────────────────────────────────────
function migration(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#1e1f55', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 60, 37, 1);
  const r = mix(330, 70, ease(t, 2, 18));
  const a = t * (30 / r);
  // Disk particles with a spiral wake trailing the planet.
  for (let i = 0; i < 900; i++) {
    const rr = 60 + 460 * hash(i),
      aa = hash(i + 1) * tau + t * (8 / rr);
    const wake = Math.exp(-(((rr - r) / 60) ** 2)) * Math.cos(2 * (aa - a) - Math.log(rr / r) * 6);
    c.globalAlpha = 0.25 + 0.4 * Math.max(0, wake);
    dot(640 + rr * Math.cos(aa), 380 + rr * 0.42 * Math.sin(aa), 1.4, wake > 0.3 ? '#ffd9c9' : '#a99cf0');
  }
  c.globalAlpha = 1;
  star(640, 380, 24);
  globe('jupiter', 640 + r * Math.cos(a), 380 + r * 0.42 * Math.sin(a), 14, { lon: g });
  label('spiral waves drain the orbit → inward', 640, 120, on(t, 'spiral waves', 1), 24, ink, 'center');
  label('stopped near the star', 640, 650, on(t, 'stops the fall', 1), 22, coral, 'center');
}

// ── 13 A brief challenge ──────────────────────────────────────────────────
function lineShape(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 240,
    x1 = 1040,
    y = 470;
  line([[x0, y - 220], [x1, y - 220]], '#c9b9dd55', 1);
  const v = Math.sin(t * 0.9);
  const k = on(t, 'did not', 1.5);
  const skew = (1 - k) * on(t, 'pulsating', 1);
  const prof = (u: number) => {
    const xx = (u - 0.5 - v * 0.05) / (0.08 * (1 + 0.4 * skew * Math.sign(u - 0.5)));
    return Math.exp(-xx * xx);
  };
  line(path((u) => [mix(x0, x1, u), y - 220 + 200 * prof(u)], 200), '#ffe1cf', 2.5);
  label('one spectral line, up close', 640, 140, ease(t, 0.5, 1.5), 22, muted, 'center');
  label('pulsation would change its shape', 640, 600, skew, 22, coral, 'center');
  label('it shifts as a whole: a real pull', 640, 600, k, 22, lime, 'center');
}

// ── 14 The flood ──────────────────────────────────────────────────────────
function flood(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 120, 41, 0.5);
  const yr = Math.floor(mix(1995, 2025, ease(t, 0.5, 22)));
  // Approximate confirmed-planet totals (NASA Exoplanet Archive), interpolated between years.
  const knots: [number, number][] = [[1995, 1], [1999, 28], [2002, 100], [2005, 170], [2007, 260], [2010, 500], [2014, 1800], [2016, 3400], [2020, 4300], [2025, 6000]];
  const k1 = knots.findIndex(([y]) => y >= yr),
    [ya, na] = knots[Math.max(0, k1 - 1)],
    [yb, nb] = knots[Math.max(0, k1)];
  const n = Math.round(yb === ya ? nb : mix(na, nb, (yr - ya) / (yb - ya)));
  for (let i = 0; i < Math.min(n, 1400); i++) {
    const x = hash(i + 3) * W,
      y = 100 + hash(i + 5) * 480;
    lensGlow(x, y, 6, i % 3 ? '#a99cf0' : '#ffd9c9', 0.6);
  }
  label(String(yr), 640, 330, 1, 90, ink, 'center', 'title');
  label(n === 1 ? '1 planet around a Sun-like star' : `${n.toLocaleString('en-US')} planets known`, 640, 400, 1, 30, lime, 'center');
  label('1996: 47 Ursae Majoris · 70 Virginis', 640, 636, on(t, '47 ursae', 1) * (1 - ease(t, 12, 13)), 20, muted, 'center');
}

// ── 15 A shadow on a star ─────────────────────────────────────────────────
function transit(t: number, g: number) {
  dusk(g, 0.3);
  const cx = 640,
    cy = 240,
    R = 130;
  sphere(cx, cy, R, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
  const u = ((t * 0.08) % 1.4) - 0.2;
  const px = mix(cx - R - 60, cx + R + 60, u),
    py = cy + 30;
  c.fillStyle = '#0d0a1e';
  c.beginPath();
  c.arc(px, py, 16, 0, tau);
  c.fill();
  // The light curve.
  const x0 = 220,
    x1 = 1060,
    y0 = 520;
  const depth = (p: number) => {
    const d = Math.abs(mix(cx - R - 60, cx + R + 60, p) - cx);
    return d < R ? 1 : 0;
  };
  line(path((q) => [mix(x0, x1, q), y0 + 46 * depth(q * 1.4 - 0.2)], 300), '#ffe1cf', 2);
  dot(mix(x0, x1, (u + 0.2) / 1.4), y0 + 46 * depth(u), 5, coral);
  label('starlight', x0, y0 - 20, 1, 16, muted);
  label('≈ 1.5% dip every 3.5 days', 1060, y0 + 100, on(t, '1 of its light', 1), 22, lime, 'right');
  label('size + mass → density: a puffed-up gas giant', 220, 660, on(t, 'density', 1), 20, ink);
}
const hdPhoto = photoShot(() => P.hd, 0.5, 0.5, 'HD 209458 b, illustration · sodium found in its air (Hubble, 2001)', 1.05, 0.03);

// ── 17 Earlier hints ──────────────────────────────────────────────────────
function pulsarPlanets(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 160, 43, 0.5);
  const b = t * 2.2;
  for (const s of [1, -1]) {
    c.save();
    c.translate(640, 360);
    c.rotate(b + (s > 0 ? 0 : Math.PI));
    c.fillStyle = grad(0, -20, 600, 0, ['#d6d0ffaa', '#d6d0ff00']);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(600, -40);
    c.lineTo(600, 40);
    c.fill();
    c.restore();
  }
  lensGlow(640, 360, 30, '#ffffff', 0.9);
  [[90, 0.9], [150, 0.6], [200, 0.45]].forEach(([r, w], i) => {
    orbitRing(640, 360, r, r * 0.4, '#c9b6ff44');
    const a = t * w + i * 2;
    sphere(640 + r * Math.cos(a), 360 + r * 0.4 * Math.sin(a), 6 + i, ['#ffe1cf', '#c46d65', '#3b2448']);
  });
  label('1992 · planets around a pulsar', 640, 590, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('Wolszczan & Frail', 640, 632, ease(t, 1, 2), 18, muted, 'center');
}
function gammaCep(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 47, 1);
  star(560, 360, 50);
  const a = t * 0.4;
  globe('jupiter', 560 + 260 * Math.cos(a), 360 + 90 * Math.sin(a), 14, { lon: g });
  c.globalAlpha = 0.5;
  orbitRing(560, 360, 260, 90, '#c9b6ff', 1.5, true);
  c.globalAlpha = 1;
  label('1988 · a hint around Gamma Cephei', 640, 120, ease(t, 0.4, 1.4), 24, ink, 'center');
  label('too uncertain to claim · confirmed 2003', 640, 590, on(t, 'too uncertain', 1), 20, muted, 'center');
  label('51 Peg b: first clear planet of a Sun-like star', 640, 632, on(t, 'first clear planet', 1), 22, lime, 'center');
}

// ── 18 Thousands of worlds ────────────────────────────────────────────────
function kepler(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 600; i++) {
    const x = hash(i) * W,
      y = hash(i + 1) * H;
    const dip = hash(i + 2) > 0.92 && Math.sin(t * (0.5 + hash(i + 3)) + i) > 0.95 ? 0.35 : 1;
    lensGlow(x, y, 5, '#ffe1cf', 0.5 * dip);
    dot(x, y, 1.2 * dip, '#fff4ea');
  }
  c.fillStyle = grad(0, 520, 0, 200, ['#07061a00', '#07061ae0']);
  c.fillRect(-40, 520, W + 80, 240);
  label('Kepler · ≈ 150,000 stars watched', 640, 556, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('more than 6,000 planets confirmed', 640, 596, on(t, '6000', 1), 26, lime, 'center');
  label('hot Jupiters: about 1 Sun-like star in 100', 640, 636, on(t, 'one sunlike star', 1), 22, ink, 'center');
}

// ── 19 The prize ──────────────────────────────────────────────────────────
function prize(t: number, g: number) {
  dusk(g, 0.5);
  framed(P.mq, 760, 360, 820, 600, 1.08 + 0.02 * t, 0.5, 0.4);
  label('Nobel Prize in Physics, 2019', 80, 590, ease(t, 0.4, 1.3), 30, ink, 'left', 'title');
  label('shared with James Peebles', 82, 632, on(t, 'james peebles', 1), 20, muted);
}

// ── 20 Dimidium ───────────────────────────────────────────────────────────
function dimidium(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 53, 1);
  star(150, 360, 70);
  const spin = 0.4;
  globe('jupiter', 760, 360, 190, { lon: spin, light: [-1, 0, 0.25] });
  lensGlow(560, 360, 120, '#f0878f', 0.35);
  label('Dimidium', 760, 120, ease(t, 0.4, 1.3), 40, ink, 'center', 'title');
  label('Latin: “half”', 760, 160, on(t, 'latin for half', 1), 20, muted, 'center');
  label('permanent day', 560, 600, on(t, 'permanent day', 1), 20, coral, 'center');
  label('permanent night', 980, 600, on(t, 'permanent night', 1), 20, lilac, 'center');
  label('reflected light · water vapour', 760, 660, on(t, 'water vapor', 1), 22, ink, 'center');
}

// ── 21 Closing ────────────────────────────────────────────────────────────
function closingWobble(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 59, 1);
  const v = Math.sin(t * 1.4);
  star(640 + 10 * v, 220, 40);
  spectrum(200, 380, 880, 70, v);
  label('the first planet broke the picture at once', 640, 560, on(t, 'broke that picture', 1), 22, ink, 'center');
}
function manySystems(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 100, 61, 0.5);
  for (let s = 0; s < 9; s++) {
    const cx = 200 + (s % 3) * 440,
      cy = 140 + Math.floor(s / 3) * 220;
    const a2 = ease(t, 0.3 + s * 0.3, 1 + s * 0.3);
    c.globalAlpha = a2;
    lensGlow(cx, cy, 14, '#ffe1cf', 0.8);
    for (let p = 0; p < 1 + (s % 4); p++) {
      const r = 20 + p * 22 + 30 * hash(s * 7 + p),
        e = 0.3 + 0.2 * hash(s + p);
      orbitRing(cx, cy, r, r * e, '#c9b6ff66', 1.2);
      const a = t * (2 / Math.sqrt(r)) + hash(s + p * 3) * 6;
      sphere(cx + r * Math.cos(a), cy + r * e * Math.sin(a), 3.5 + 4 * hash(s + p + 9), hash(p + s) > 0.5 ? ['#fff4ea', '#ffd9c9', '#c46d65'] : ['#fff4ea', '#a99cf0', '#3b3c9a']);
    }
    c.globalAlpha = 1;
  }
}
const artistEnd = photoShot(() => P.artist, 0.3, 0.5, '51 Pegasi b', 1.12, 0.02);

function credits(t: number) {
  cover(P.artist, 1.2 + 0.01 * t, 0.35, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    '51 Pegasi b illustration · ESO/M. Kornmesser/Nick Risinger, CC BY 4.0',
    'Didier Queloz and Michel Mayor at La Silla · ESO, CC BY 4.0',
    'OHP 1.93 m telescope · Wikimedia Commons, CC BY-SA 3.0',
    'HL Tauri · ALMA (ESO/NAOJ/NRAO), CC BY 4.0 · HD 209458 b · NASA/ESA',
    'Spectra, wobbles, orbits, disks and counts are schematic; motions exaggerated',
  ];
  text('The Planet That Should Not Exist', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 19));
  text('Mysteries of the Sky', 82, 530, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate,
  hotOrbit,
  title,
  pegasusSky,
  twinStars,
  glare,
  wobble: (t, g) => wobble(t, g),
  sunJupiter,
  barcode,
  ohpPhoto,
  fibre,
  farGiants,
  survey,
  rvCurve: (t, g) => rvCurve(t, g),
  seasonCheck,
  furnace,
  artistPhoto,
  inclination,
  mqPhoto,
  confirm,
  hltauPhoto,
  snowLine,
  migration,
  lineShape,
  flood,
  transit,
  hdPhoto,
  pulsarPlanets,
  gammaCep,
  kepler,
  prize,
  dimidium,
  closingWobble,
  manySystems,
  artistEnd,
  credits: (t) => credits(t),
};
void mix;
arriveByMosaic(['title', 'ohpPhoto', 'artistPhoto', 'mqPhoto', 'hltauPhoto', 'hdPhoto', 'artistEnd']);
cutTo(['hotOrbit']);
Object.assign(window, { pegasiFrame: episodeFrame(scenes) });
