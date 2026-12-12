// "The Eclipse That Bent Starlight". The 1919 eclipse plates, the Sobral
// instruments, the Eddington and Einstein portraits, the 2017 corona, the
// Einstein Cross and Gaia's sky are real and palette-graded; rays, grids,
// orbits, plates, maps and number lines are schematic (shifts exaggerated).
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, dusk, globe, sphere, framed, framedPoint, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './eclipse-1919/words.json';
import plateUrl from './eclipse-1919/plate1919.jpg';
import positiveUrl from './eclipse-1919/positive1919.jpg';
import eddingtonUrl from './eclipse-1919/eddington.jpg';
import einsteinUrl from './eclipse-1919/einstein.jpg';
import sobralUrl from './eclipse-1919/sobral.jpg';
import crossUrl from './eclipse-1919/cross.jpg';
import gaiaUrl from './eclipse-1919/gaia.jpg';
import coronaUrl from './eclipse-1919/corona.jpg';
import earthUrl from '../planet-textures/earth_daymap.jpg';

setTimeline(words as [string, number][]);
const raw = {
  plate: load(plateUrl),
  positive: load(positiveUrl),
  eddington: load(eddingtonUrl),
  einstein: load(einsteinUrl),
  sobral: load(sobralUrl),
  cross: load(crossUrl),
  gaia: load(gaiaUrl),
  corona: load(coronaUrl),
  earth: load(earthUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'mercury', 'earth', 'venus', 'saturn'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) {
      if (k === 'plate') {
        const cv = document.createElement('canvas');
        cv.width = img.width;
        cv.height = img.height;
        cv.getContext('2d')!.drawImage(img, 0, 0);
        P[k] = cv;
      } else P[k] = grade(img, false, k === 'eddington' || k === 'einstein' || k === 'sobral' ? 1.1 : k === 'gaia' ? 1.25 : 1.05);
    }
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const cream = '#e9e2d6',
  plateInk = '#2a1d3a';
function creamPaper(x = -40, y = -40, w = W + 80, h = H + 80) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}
function skyFill(dark = 1) {
  c.fillStyle = grad(0, 0, 0, H, [mix(0, 1, dark) > 0.5 ? '#07061a' : '#3b3c9a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
}
/** Eclipsed Sun: black Moon disk, soft corona streamers. */
function eclipsedSun(x: number, y: number, r: number, a = 1, g = 0) {
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * tau + 0.2 * Math.sin(i * 3.1),
      len = r * (1.2 + 1.6 * hash(i + 2));
    c.save();
    c.globalAlpha = a * 0.22;
    c.translate(x, y);
    c.rotate(ang + 0.01 * Math.sin(g * 0.3 + i));
    const gr = c.createLinearGradient(r * 0.9, 0, r + len, 0);
    gr.addColorStop(0, '#fff4ea');
    gr.addColorStop(1, '#fff4ea00');
    c.fillStyle = gr;
    c.beginPath();
    c.moveTo(r * 0.9, -r * 0.18);
    c.quadraticCurveTo(r + len * 0.5, 0, r + len, 0);
    c.quadraticCurveTo(r + len * 0.5, 0, r * 0.9, r * 0.18);
    c.fill();
    c.restore();
  }
  lensGlow(x, y, r * 2.4, '#ffe1cf', 0.55 * a);
  c.fillStyle = '#050412';
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
  c.strokeStyle = `rgba(255,244,234,${0.8 * a})`;
  c.lineWidth = 1.5;
  c.stroke();
}
/** Field stars around the Sun; `shift` pushes them outward (∝ 1/r), exaggerated. */
const field = Array.from({ length: 13 }, (_, i) => {
  const a = hash(i + 4) * tau,
    r = 110 + 230 * hash(i + 9);
  return { a, r };
});
function fieldStars(x: number, y: number, rs: number, shift: number, a = 1, ghosts = 0) {
  field.forEach((s) => {
    const k = (rs * rs * 2.2) / s.r;
    const px = x + Math.cos(s.a) * s.r,
      py = y + Math.sin(s.a) * s.r;
    const qx = x + Math.cos(s.a) * (s.r + k * shift),
      qy = y + Math.sin(s.a) * (s.r + k * shift);
    if (ghosts > 0) {
      c.strokeStyle = `rgba(201,185,221,${0.6 * ghosts * a})`;
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(px, py, 7, 0, tau);
      c.stroke();
    }
    if (shift > 0.05 && ghosts > 0) {
      c.globalAlpha = a * ghosts;
      arrow(px, py, qx, qy, coral, 1.6);
      c.globalAlpha = 1;
    }
    c.globalAlpha = a;
    lensGlow(qx, qy, 10, '#ffe1cf', 0.6);
    dot(qx, qy, 2.4, '#fff4ea');
    c.globalAlpha = 1;
  });
}
function axisLine(x0: number, x1: number, y: number, lo: number, hi: number, step: number, unit: string) {
  line([[x0, y], [x1, y]], '#c9b9dd88', 1.5);
  for (let v = lo; v <= hi + 1e-6; v += step) {
    const x = mix(x0, x1, (v - lo) / (hi - lo));
    line([[x, y - 8], [x, y + 8]], '#c9b9dd88', 1.5);
    label(v.toFixed(1), x, y + 34, 1, 16, muted, 'center');
  }
  label(unit, x1, y + 64, 1, 16, muted, 'right');
}

// ── 01 Opening ────────────────────────────────────────────────────────────
function openPlate(t: number, g: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.plate, 820, 360, 520, 620, 1.03 + 0.03 * t, 0.5, 0.45);
  label('29 May 1919', 110, 600, ease(t, 0.5, 1.5), 26, plateInk, 'left', 'title');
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
    cover(kind < 0.3 ? P.corona : kind < 0.55 ? P.positive : kind < 0.8 ? P.gaia : P.cross, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  void g;
}
function eclipseSim(t: number, g: number) {
  const cover1 = ease(t, 0, 4.5);
  const dark = cover1;
  c.fillStyle = grad(0, 0, 0, H, [mix(0.3, 0, dark) > 0.15 ? '#3b3c9a' : '#07061a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 140, 3, 0.5);
  const x = 640,
    y = 340,
    r = 62;
  // Before totality: the bright disk; the Moon slides across.
  if (cover1 < 1) {
    lensGlow(x, y, r * 5, '#ffe1cf', 0.9 * (1 - cover1));
    sphere(x, y, r, ['#fffbe8', '#ffe1cf', '#f0878f']);
  }
  const mx = mix(x - 2.2 * r, x, cover1);
  if (cover1 < 1) {
    c.fillStyle = '#050412';
    c.beginPath();
    c.arc(mx, y, r * 1.02, 0, tau);
    c.fill();
  } else eclipsedSun(x, y, r, 1, g);
  const shift = on(t, 'pushed outward', 2);
  fieldStars(x, y, r, shift * 1.0, ease(t, 4, 5.5), on(t, 'slightly out of place', 1));
  label('stars appear in darkness', 640, 596, ease(t, 4.5, 5.5) * (1 - shift), 22, muted, 'center');
  label('pushed outward · shift exaggerated', 640, 596, shift, 22, coral, 'center');
  label('or exactly where Newton expects?', 640, 636, on(t, 'newtons picture', 1), 20, ink, 'center');
}
function title(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.corona, 880, 360, 860, 820, 1.1 + 0.015 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Eclipse That', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('Bent Starlight', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
  void g;
}

// ── 02 Does light fall? ───────────────────────────────────────────────────
function lightFall(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 90, 5, 1);
  sphere(640, 420, 90, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
  lensGlow(640, 420, 260, '#ffd9a8', 0.35);
  // Light as particles streaming past the Sun, each nudged toward it.
  const bend = on(t, 'pull on them', 2);
  for (let k = 0; k < 7; k++) {
    const y0 = 220 + k * 14;
    const pts = path((u) => {
      const x = mix(-40, W + 40, u);
      const dx = x - 640;
      return [x, y0 + bend * 26 * (1 / (1 + Math.exp(-dx / 60)))];
    }, 120);
    c.globalAlpha = 0.25;
    line(pts, '#ffe1cf', 1);
    c.globalAlpha = 1;
    const u = ((t * 0.12 + k * 0.13) % 1);
    const [px, py] = pts[Math.floor(u * 120)];
    lensGlow(px, py, 10, '#fff4ea', 0.8);
  }
  label('Isaac Newton: do bodies act upon light?', 640, 110, ease(t, 0.5, 1.5), 24, ink, 'center', 'italic');
  label('if light is particles, gravity should pull them', 640, 640, on(t, 'tiny particles', 1), 22, muted, 'center');
}
function soldner(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 70, 7, 1);
  sphere(420, 400, 80, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
  const draw = ease(t, 0.3, 3);
  const ray = path((u) => [mix(-40, 1240, u * draw), 318 + 40 * Math.max(0, (mix(-40, 1240, u * draw) - 420) / 820)], 100);
  line(ray, '#ffe1cf', 2.5);
  c.setLineDash([6, 8]);
  line([[420, 318], [1240, 318]], '#c9b9dd77', 1.5);
  c.setLineDash([]);
  label('grazing ray', 160, 300, ease(t, 0.5, 1.5), 20, muted);
  label('≈ 0.84″ · Soldner, 1801', 900, 290, on(t, 'his answer', 1), 26, lime);
  label('under one arcsecond: 1/3,000 of a degree', 900, 420, on(t, 'under one arc', 1), 20, ink);
  label('angle exaggerated', 1180, 650, ease(t, 1, 2), 16, muted, 'right');
}

// ── 03 Einstein's number ──────────────────────────────────────────────────
function einsteinPhoto(t: number, g: number) {
  dusk(g, 0.6);
  framed(P.einstein, 860, 360, 560, 680, 1.03 + 0.02 * t, 0.5, 0.3);
  label('Albert Einstein', 100, 500, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
  label('1911: gravity ≈ acceleration', 102, 548, on(t, 'in 1911', 1), 22, muted);
  label('1915: general relativity', 102, 584, on(t, 'november 1915', 1), 22, ink);
}
function twoPredictions(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 70, 9, 1);
  sphere(360, 400, 80, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
  const a = ease(t, 0.2, 2.5),
    b = on(t, '175', 2.5);
  const ray = (k: number, d: number) => path((u) => {
    const x = mix(-40, 1240, u * d);
    return [x, 318 + k * Math.max(0, (x - 360) / 880)];
  }, 100);
  c.setLineDash([8, 8]);
  line(ray(36, a), '#c9b9dd', 2);
  c.setLineDash([]);
  line(ray(72, b), lime, 2.8);
  label('old value ≈ 0.87″', 1000, 330, a, 22, ink);
  label('Einstein 1915: 1.75″', 1000, 410, b, 28, lime);
  label('twice as large', 1000, 450, on(t, 'twice as large', 1), 20, muted);
  label('angles exaggerated', 1180, 650, 1, 16, muted, 'right');
}

// ── 22 Why twice as much: curved space ────────────────────────────────────
function warpGrid(cx: number, cy: number, depth: number, t: number, colour = '#a99cf0') {
  const proj = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    const dip = -depth * 140 / (1 + (r / 120) ** 2);
    return [cx + x, cy + z * 0.32 - dip] as [number, number];
  };
  c.globalAlpha = 0.6;
  for (let i = -8; i <= 8; i++) {
    line(path((u) => proj(mix(-640, 640, u), i * 50), 80), colour + '88', 1.2);
    line(path((u) => proj(i * 80, mix(-400, 400, u)), 80), colour + '88', 1.2);
  }
  c.globalAlpha = 1;
  void t;
  return proj;
}
function curvedSpace(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 80, 13, 1);
  const depth = ease(t, 0.5, 3.5);
  const proj = warpGrid(640, 330, depth, t);
  const [sx, sy] = proj(0, 0);
  sphere(sx, sy - 40, 46, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
  lensGlow(sx, sy - 40, 140, '#ffd9a8', 0.35);
  // The light ray follows the straightest path on the curved sheet.
  const k = on(t, 'straightest path', 2);
  const pts = path((u) => {
    const x = mix(-640, 640, u);
    const z = -150 + 60 * depth * Math.exp(-((x / 260) ** 2));
    return proj(x, z);
  }, 120);
  line(pts.slice(0, 1 + Math.floor(120 * k)), '#fff4ea', 2.6);
  const half = on(t, 'half of the bending', 1.5),
    other = on(t, 'the other half', 1.5);
  c.fillStyle = grad(860, 560, 160, 0, [lilac, lilac + '88']);
  c.fillRect(860, 560, 160 * half, 26);
  c.fillStyle = grad(1020, 560, 160, 0, [lime, lime + '88']);
  c.fillRect(1020, 560, 160 * other, 26);
  label('time runs differently', 900, 620, half, 18, ink, 'center');
  label('space is curved', 1120, 620, other, 18, lime, 'center');
  label('mass curves space and time', 640, 100, on(t, 'mass curves', 1), 26, ink, 'center', 'title');
}

// ── 17 Mercury ────────────────────────────────────────────────────────────
function mercuryOrbit(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 17, 1);
  globe('sun', 600, 360, 40, { lon: g * 0.1 });
  const prec = ease(t, 2, 16) * 0.9; // exaggerated
  for (let k = 0; k <= 6; k++) {
    const rot = (prec * k) / 6;
    c.save();
    c.translate(600, 360);
    c.rotate(rot);
    c.strokeStyle = `rgba(201,182,255,${k === 6 ? 0.7 : 0.15})`;
    c.lineWidth = k === 6 ? 2 : 1;
    c.beginPath();
    c.ellipse(60, 0, 300, 230, 0, 0, tau);
    c.stroke();
    c.restore();
  }
  const ang = t * 0.9;
  const ex = 60 + 300 * Math.cos(ang),
    ey = 230 * Math.sin(ang);
  const x = 600 + ex * Math.cos(prec) - ey * Math.sin(prec),
    y = 360 + ex * Math.sin(prec) + ey * Math.cos(prec);
  globe('mercury', x, y, 14, { lon: g * 0.2 });
  const peri = [600 + 360 * Math.cos(prec), 360 + 360 * Math.sin(prec)];
  dot(peri[0], peri[1], 5, coral);
  label('closest point creeps around (exaggerated)', 640, 650, on(t, 'creeps around', 1), 22, ink, 'center');
  label('43″ per century unexplained', 1000, 140, on(t, '43 arc seconds', 1), 26, lime);
  label('Vulcan?', 470, 300, on(t, 'vulcan', 1) * (1 - on(t, 'out came', 1)), 22, muted, 'center', 'italic');
  label('Einstein: exactly 43″', 1000, 190, on(t, 'out came', 1), 26, lime);
}

// ── 04 How small is that? ─────────────────────────────────────────────────
function coinScale(t: number, g: number) {
  dusk(g, 0.4);
  // A coin seen from almost three kilometres.
  const k = ease(t, 0.5, 2.5);
  line([[160, 360], [mix(160, 1100, k), 360]], '#c9b9dd88', 1.5);
  sphere(160, 360, 26, ['#ffe1cf', '#c46d65', '#63374a']);
  label('your eye', 160, 420, 1, 18, muted, 'center');
  lensGlow(1100, 360, 16, '#ffd9a8', 0.6 * k);
  sphere(1100, 360, 6, ['#fff4ea', '#ffd9a8', '#873f40']);
  label('a coin', 1100, 400, k, 18, ink, 'center');
  label('≈ 3 km', 640, 340, k, 26, lime, 'center');
  label('1.75″ is the coin’s width from here', 640, 140, ease(t, 0.8, 1.8), 24, ink, 'center');
}
function shiftField(t: number, g: number) {
  skyFill(1);
  stars(g, 120, 25, 0.5);
  eclipsedSun(640, 360, 50, 1, g);
  fieldStars(640, 360, 50, 1.4 * ease(t, 0.5, 3), 1, 1);
  label('farther from the Sun → smaller shift · exaggerated', 640, 590, ease(t, 0.8, 1.8), 20, muted, 'center');
  label('largest shifts: a few hundredths of a millimetre', 640, 670, on(t, 'few hundredths', 1), 22, lime, 'center');
}

// ── 05 Why it needs an eclipse ────────────────────────────────────────────
function glareSky(t: number, g: number) {
  const tot = on(t, 'total solar eclipse', 3);
  c.fillStyle = grad(0, 0, 0, H, [tot > 0.5 ? '#07061a' : '#6d5fc4', tot > 0.5 ? '#14123a' : '#b073c4', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  c.fillStyle = `rgba(7,6,26,${tot})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 140, 29, 0.5);
  lensGlow(640, 360, 520, '#fff4ea', 0.9 * (1 - tot));
  if (tot < 0.98) sphere(640, 360, 60, ['#ffffff', '#fffbe8', '#ffe1cf']);
  if (tot > 0.02) {
    c.globalAlpha = tot;
    eclipsedSun(640, 360, 60, tot, g);
    c.globalAlpha = 1;
  }
  fieldStars(640, 360, 60, 0, tot);
  label('stars near the Sun are lost in its glare', 640, 650, on(t, 'drowned out', 1) * (1 - tot), 22, ink, 'center');
  label('a few minutes of darkness', 640, 650, tot, 22, ink, 'center');
}
function twoPlates(t: number, g: number) {
  dusk(g, 0.35);
  for (const [x, shift, n, k] of [[340, 1, 'during the eclipse', ease(t, 0.3, 1.3)], [940, 0, 'months later, at night', on(t, 'months later', 1)]] as [number, number, string, number][]) {
    c.save();
    c.globalAlpha = k;
    creamPaper(x - 250, 140, 500, 420);
    if (shift) {
      c.fillStyle = '#c9bfb0';
      c.beginPath();
      c.arc(x, 350, 46, 0, tau);
      c.fill();
    }
    // Same star field on both plates; near the Sun the eclipse plate's stars sit slightly farther out (exaggerated).
    const cmp = on(t, 'compare the two', 1);
    field.forEach((s) => {
      const kk = shift ? ((46 * 46 * 2.2) / s.r) * 0.8 : 0;
      if (shift && cmp > 0) {
        c.strokeStyle = `rgba(99,55,74,${0.7 * cmp})`;
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(x + Math.cos(s.a) * s.r * 0.6, 350 + Math.sin(s.a) * s.r * 0.6, 6, 0, tau);
        c.stroke();
      }
      dot(x + Math.cos(s.a) * (s.r * 0.6 + kk * 0.6), 350 + Math.sin(s.a) * (s.r * 0.6 + kk * 0.6), 2.6, plateInk);
    });
    c.restore();
    label(n, x, 600, k, 22, ink, 'center');
  }
  label('compare: pushed outward?', 640, 660, on(t, 'compare the two', 1), 22, coral, 'center');
}

// ── 06 The perfect eclipse ────────────────────────────────────────────────
function hyades(t: number, g: number) {
  skyFill(1);
  stars(g, 220, 31, 0.5);
  // The Hyades' V around the darkened Sun, with Aldebaran.
  const v: [number, number][] = [[460, 200], [560, 330], [640, 410], [720, 330], [820, 210], [600, 260], [690, 250]];
  const k = on(t, 'hyades', 1.5);
  v.forEach(([x, y], i) => {
    lensGlow(x, y, 16, i === 4 ? '#ffb38a' : '#ffe1cf', 0.7 * k + 0.2);
    dot(x, y, 2.6, '#fff4ea');
  });
  eclipsedSun(640, 330, 40, 1, g);
  label('the Hyades, in Taurus', 640, 120, k, 24, ink, 'center');
  label('29 May 1919 · totality over 5 minutes', 640, 590, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('Frank Dyson, Astronomer Royal', 640, 660, on(t, 'astronomer royal', 1), 20, muted, 'center');
}

// ── 07 Science across a war ───────────────────────────────────────────────
function timeline(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 160,
    x1 = 1120,
    y = 380;
  line([[x0, y], [mix(x0, x1, ease(t, 0.2, 2)), y]], '#c9b9dd', 2);
  const ev: [number, string, string, string][] = [
    [1914, 'Freundlich’s team detained in Crimea', 'crimea', 'top'],
    [1917, 'Dyson’s plan for 1919', 'in britain', 'bot'],
    [1918, 'Eddington, a Quaker, exempted', 'refused to fight', 'top'],
    [1919, 'the eclipse', 'refused to fight', 'bot'],
  ];
  ev.forEach(([yr, s, cue1, side]) => {
    const x = mix(x0, x1, (yr - 1913.5) / 6);
    const a = on(t, cue1, 1);
    dot(x, y, 6, a > 0.5 ? coral : '#c9b9dd');
    label(String(yr), x, y + 40, 1, 20, muted, 'center');
    label(s, x, side === 'top' ? y - 40 : y + 90, a, 20, ink, 'center');
  });
}
function eddingtonPhoto(t: number, g: number) {
  dusk(g, 0.6);
  framed(P.eddington, 860, 360, 560, 680, 1.03 + 0.02 * t, 0.5, 0.3);
  label('Arthur Eddington', 100, 500, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
  label('Quaker · refused to fight', 102, 548, ease(t, 0.8, 1.8), 22, muted);
  label('exempt on condition he lead the expedition', 102, 586, on(t, 'on condition', 1), 20, ink);
}

// ── 08 Two expeditions: a graded map of the Atlantic ──────────────────────
function atlantic(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  // Equirectangular crop: longitude −75…+25, latitude +62…−20.
  const L0 = -75,
    L1 = 25,
    B0 = 62,
    B1 = -20;
  const img = P.earth,
    sx = ((L0 + 180) / 360) * img.width,
    sw = ((L1 - L0) / 360) * img.width,
    sy = ((90 - B0) / 180) * img.height,
    sh = ((B0 - B1) / 180) * img.height;
  const z = 1 + 0.01 * t;
  c.save();
  c.translate(640, 360);
  c.scale(z, z);
  c.translate(-640, -360);
  c.drawImage(img, sx, sy, sw, sh, 40, 0, 1200, 720 * 1.0);
  const X = (lon: number) => 40 + ((lon - L0) / (L1 - L0)) * 1200,
    Y = (lat: number) => ((B0 - lat) / (B0 - B1)) * 720;
  const sites: [string, number, number, string][] = [
    ['Liverpool', 53.4, -3.0, 'set out from britain'],
    ['Sobral, Brazil', -3.7, -40.35, 'sobral'],
    ['Príncipe', 1.6, 7.4, 'principe'],
  ];
  const go = on(t, 'two teams set out', 2.5);
  for (const [n, lat, lon, cue1] of sites) {
    const a = n === 'Liverpool' ? on(t, cue1, 1) || ease(t, 0.5, 1.5) : on(t, cue1, 1);
    lensGlow(X(lon), Y(lat), 22, n === 'Liverpool' ? '#c9b9dd' : coral, 0.8 * a);
    dot(X(lon), Y(lat), 5, n === 'Liverpool' ? ink : coral);
    label(n, X(lon) + (n === 'Príncipe' ? 16 : -16), Y(lat) - 18, a, 22, ink, n === 'Príncipe' ? 'left' : 'right');
    if (n !== 'Liverpool') {
      const pts = path((u) => [mix(X(-3), X(lon), u) - 60 * Math.sin(u * Math.PI), mix(Y(53.4), Y(lat), u)], 60);
      c.setLineDash([6, 8]);
      line(pts.slice(0, 1 + Math.floor(60 * go)), '#ffe1cf99', 2);
      c.setLineDash([]);
    }
  }
  c.restore();
  scrim(160);
  label('March 1919 · two sites double the chance of clear skies', 640, 670, on(t, 'doubled the chance', 1), 22, ink, 'center');
  void g;
}

// ── 09 Clouds over Príncipe ───────────────────────────────────────────────
function principeClouds(t: number, g: number) {
  skyFill(1);
  stars(g, 60, 37, 0.5);
  eclipsedSun(640, 300, 46, 0.8, g);
  // Drifting cloud banks.
  for (let i = 0; i < 26; i++) {
    const x = ((hash(i) * 1700 + t * (14 + 10 * hash(i + 1))) % 1700) - 200,
      y = 150 + hash(i + 2) * 320;
    c.save();
    c.translate(x, y);
    c.scale(2.6, 0.7);
    lensGlow(0, 0, 70, '#2a2348', 0.85);
    c.restore();
  }
  const n = Math.min(16, Math.floor(16 * ease(t, 2, 16)));
  for (let i = 0; i < 16; i++) {
    const ok = i === 9 || i === 13;
    c.fillStyle = i < n ? (ok ? '#e9e2d6' : '#6d5f80') : '#2a2348';
    c.fillRect(250 + i * 50, 560, 40, 30);
  }
  label(`${n} plates`, 640, 540, ease(t, 2, 3), 22, lime, 'center');
  label('only a couple show stars', 640, 625, on(t, 'only a couple', 1), 20, ink, 'center');
  const tg = on(t, 'sent a telegram', 1.5);
  c.globalAlpha = tg;
  creamPaper(860, 80, 340, 110);
  c.globalAlpha = 1;
  text('THROUGH CLOUD.', 880, 125, 26, tg > 0.5 ? plateInk : '#0000', 'left', 'caps');
  text('HOPEFUL.', 880, 165, 26, tg > 0.5 ? plateInk : '#0000', 'left', 'caps');
}

// ── 10 Clear skies in Sobral ──────────────────────────────────────────────
const sobralPhoto = photoShot(() => P.sobral, 0.5, 0.5, 'eclipse instruments at Sobral, 1919', 1.02, 0.03);
function mirrorWarp(t: number, g: number) {
  dusk(g, 0.35);
  const bulge = on(t, 'warmed that mirror', 3);
  // Sunlight → flat mirror → fixed lens → plate.
  globe('sun', 130, 140, 30, { lon: g * 0.1 });
  line([[160, 160], [420, 380]], '#ffe1cf88', 2);
  c.save();
  c.translate(440, 400);
  c.rotate(-0.6);
  c.fillStyle = grad(-80, 0, 160, 0, ['#a99cf0', '#e9e2d6', '#a99cf0']);
  c.beginPath();
  c.moveTo(-80, 0);
  c.quadraticCurveTo(0, -24 * bulge, 80, 0);
  c.lineTo(80, 10);
  c.lineTo(-80, 10);
  c.fill();
  c.restore();
  line([[460, 380], [880, 380]], '#ffe1cf88', 2);
  c.fillStyle = grad(880, 330, 20, 0, ['#d6d0ff', '#6d5fc4']);
  c.fillRect(880, 330, 20, 100);
  // Star image on the plate.
  const blur = 4 + 26 * bulge;
  lensGlow(1080, 380, blur, '#ffe1cf', 0.9);
  dot(1080, 380, Math.max(0.5, 4 - 3 * bulge), '#fff4ea');
  label('flat mirror (coelostat)', 440, 470, ease(t, 0.4, 1.3), 18, muted, 'center');
  label('lens', 890, 460, ease(t, 0.6, 1.5), 18, muted, 'center');
  label('star image', 1080, 460, ease(t, 0.8, 1.7), 18, muted, 'center');
  label('warmed by the Sun → images blurred', 640, 620, bulge, 22, coral, 'center');
}
function sharpBlur(t: number, g: number) {
  dusk(g, 0.35);
  for (const [cx, sharp, n] of [[380, 0, 'main astrograph · blurred'], [900, 1, '10 cm lens · sharp']] as [number, number, string][]) {
    c.save();
    creamPaper(cx - 210, 170, 420, 340);
    c.restore();
    field.slice(0, 8).forEach((s, i) => {
      const x = cx + Math.cos(s.a) * s.r * 0.55,
        y = 340 + Math.sin(s.a) * s.r * 0.45;
      if (sharp) dot(x, y, 2.4, plateInk);
      else {
        c.save();
        c.translate(x, y);
        c.scale(1.8, 0.8);
        c.rotate(0.3 * i);
        lensGlow(0, 0, 9, '#2a1d3a', 0.7);
        c.restore();
      }
    });
    label(n, cx, 560, on(t, sharp ? 'a smaller second' : 'blurred and distorted', 1) || ease(t, 0.5, 1.5), 22, sharp ? lime : ink, 'center');
  }
}

// ── 11 Comparing the plates ───────────────────────────────────────────────
function measure(t: number, g: number) {
  dusk(g, 0.3);
  creamPaper(240, 120, 800, 480);
  const sx = mix(420, 860, (Math.sin(t * 0.35) + 1) / 2),
    sy = 360 + 80 * Math.sin(t * 0.22);
  field.forEach((s) => {
    const x = 640 + Math.cos(s.a) * s.r,
      y = 360 + Math.sin(s.a) * s.r * 0.7;
    if (x < 260 || x > 1020 || y < 140 || y > 580) return;
    dot(x, y, 2.6, plateInk);
    c.strokeStyle = '#873f4088';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(x + 2, y, 6, 0, tau);
    c.stroke();
  });
  // A measuring crosshair travelling over the plate.
  line([[sx - 40, sy], [sx + 40, sy]], coral, 1.5);
  line([[sx, sy - 40], [sx, sy + 40]], coral, 1.5);
  c.strokeStyle = coral;
  c.beginPath();
  c.arc(sx, sy, 26, 0, tau);
  c.stroke();
  label('eclipse plate over night plate', 640, 90, ease(t, 0.4, 1.3), 22, ink, 'center');
  label('to a few thousandths of a millimetre', 640, 650, on(t, 'few thousandths', 1), 22, lime, 'center');
}

// ── 12 Three answers ──────────────────────────────────────────────────────
function results(t: number, g: number, extra = false) {
  dusk(g, 0.3);
  const x0 = 180,
    x1 = 1100;
  const X = (v: number) => mix(x0, x1, v / 2.5);
  axisLine(x0, x1, 520, 0, 2.5, 0.5, 'deflection at the Sun’s edge (arcseconds)');
  c.setLineDash([6, 8]);
  line([[X(0.87), 160], [X(0.87), 520]], '#c9b9dd88', 1.5);
  line([[X(1.75), 160], [X(1.75), 520]], '#ffe1cf88', 1.5);
  c.setLineDash([]);
  label('0.87 · old', X(0.87), 150, 1, 18, muted, 'center');
  label('1.75 · Einstein', X(1.75), 150, 1, 18, ink, 'center');
  const rows: [number, number, string, string, number][] = [
    [1.98, 0.12, 'Sobral 10 cm lens', '198', 250],
    [1.61, 0.3, 'Príncipe', '161', 320],
    [0.93, 0, 'Sobral astrograph · set aside', 'lower value', 390],
  ];
  rows.forEach(([v, e, n, cue1, y]) => {
    const a = extra ? 1 : on(t, cue1, 1);
    const col = v < 1.2 ? '#8f80a8' : lime;
    c.globalAlpha = a;
    if (e) line([[X(v - e), y], [X(v + e), y]], col, 3);
    dot(X(v), y, 7, col);
    c.globalAlpha = 1;
    label(`${v.toFixed(2)} · ${n}`, X(v) + 18, y - 14, a, 20, v < 1.2 ? muted : ink);
  });
  if (extra) {
    const a1 = on(t, '172', 1),
      a2 = on(t, 'still favored', 1);
    c.globalAlpha = a1;
    line([[X(1.61), 450], [X(1.83), 450]], lime, 3);
    dot(X(1.72), 450, 7, lime);
    c.globalAlpha = 1;
    label('1.72 · Australia, 1922', X(1.72) + 18, 436, a1, 20, ink);
    label('1979 remeasure: still Einstein', 640, 640, a2, 22, coral, 'center');
  }
}

// ── 13 The announcement ───────────────────────────────────────────────────
const positivePhoto = photoShot(() => P.positive, 0.5, 0.5, 'the eclipse of 29 May 1919', 1.05, 0.03);
function thomson(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.positive, 980, 360, 440, 520, 1.08 + 0.02 * t, 0.5, 0.5);
  label('6 November 1919 · London', 100, 210, ease(t, 0.3, 1.2), 24, muted);
  text('“one of the greatest', 100, 330, 40, ink, 'left', 'italic');
  c.globalAlpha = ease(t, 1, 2.5);
  text('achievements in the history', 100, 385, 40, ink, 'left', 'italic');
  text('of human thought”', 100, 440, 40, ink, 'left', 'italic');
  c.globalAlpha = 1;
  label('— J. J. Thomson, President of the Royal Society', 102, 500, ease(t, 2, 3), 20, muted);
}

// ── 14 Overnight fame ─────────────────────────────────────────────────────
function newspaper(t: number, g: number, nyt = false) {
  dusk(g, 0.5);
  c.save();
  c.translate(640, 380);
  c.rotate(nyt ? 0.03 : -0.03);
  const s = 0.94 + 0.03 * ease(t, 0, 6);
  c.scale(s, s);
  creamPaper(-360, -280, 720, 560);
  text(nyt ? 'The New York Times' : 'The Times', 0, -220, 34, plateInk, 'center', 'title');
  line([[-330, -195], [330, -195]], plateInk, 1.5);
  const heads = nyt ? ['LIGHTS ALL ASKEW', 'IN THE HEAVENS'] : ['REVOLUTION IN SCIENCE', 'NEW THEORY OF THE UNIVERSE', 'NEWTONIAN IDEAS OVERTHROWN'];
  heads.forEach((h, i) => {
    c.globalAlpha = ease(t, 0.3 + i * 0.6, 1 + i * 0.6);
    text(h, 0, -140 + i * 52, i === 0 ? 34 : 26, plateInk, 'center', 'caps');
  });
  c.globalAlpha = 1;
  for (let col = 0; col < 3; col++)
    for (let r = 0; r < 9; r++) line([[-320 + col * 220, 40 + r * 22], [-140 + col * 220 - 30 * hash(r + col), 40 + r * 22]], '#5a4a6a66', 1.5);
  c.restore();
  label(nyt ? '10 November 1919' : '7 November 1919', 640, 690, ease(t, 0.5, 1.5), 20, muted, 'center');
}
function einsteinFame(t: number, g: number) {
  dusk(g, 0.6);
  framed(P.einstein, 420, 360, 560, 680, 1.06 + 0.02 * t, 0.5, 0.3);
  const q = on(t, 'sorry for the dear lord', 1.2);
  text('“Then I would have felt', 760, 320, 34, ink, 'left', 'italic');
  c.globalAlpha = q;
  text('sorry for the dear Lord.', 760, 370, 34, ink, 'left', 'italic');
  text('The theory is correct.”', 760, 420, 34, ink, 'left', 'italic');
  c.globalAlpha = 1;
  label('as recalled by a student', 762, 470, q, 18, muted);
}

// ── 18 Bending radio waves ────────────────────────────────────────────────
function quasarRadio(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#3b3c9a', '#6d5fc4', '#b073c4']);
  c.fillRect(-40, -40, W + 80, H + 80);
  // Daytime sky: the Sun moves toward a quasar's position.
  const sx = mix(260, 700, ease(t, 0.5, 18));
  lensGlow(sx, 220, 200, '#fff4ea', 0.7);
  sphere(sx, 220, 38, ['#ffffff', '#fffbe8', '#ffe1cf']);
  const qx = 820,
    qy = 220;
  const push = Math.max(0, 1 - (qx - sx) / 560) ** 2 * 18;
  c.strokeStyle = '#ffffff99';
  c.setLineDash([4, 6]);
  c.beginPath();
  c.arc(qx, qy, 10, 0, tau);
  c.stroke();
  c.setLineDash([]);
  lensGlow(qx + push, qy, 16, lime, 0.9);
  dot(qx + push, qy, 3, '#ffffff');
  label('quasar', qx + 30, qy - 26, ease(t, 0.5, 1.5), 20, ink);
  // Radio dishes on the ground.
  c.fillStyle = grad(0, 540, 0, 180, ['#2a1532', '#0d0a1e']);
  c.fillRect(-40, 540, W + 80, 220);
  for (let i = 0; i < 4; i++) {
    const x = 200 + i * 300;
    c.strokeStyle = '#e9e2d6';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(x, 540, 50, Math.PI * 1.05 + 0.2, Math.PI * 1.95 + 0.2);
    c.stroke();
    line([[x, 540], [x, 600]], '#e9e2d6', 4);
  }
  label('radio telescopes thousands of km apart', 640, 660, on(t, 'linked together', 1), 22, ink, 'center');
  label('agrees with Einstein to 1 part in 10,000', 640, 120, on(t, 'one part in 10000', 1), 24, lime, 'center');
}

// ── 23 Light that runs late ───────────────────────────────────────────────
function shapiro(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 43, 1);
  globe('sun', 640, 360, 50, { lon: g * 0.1 });
  globe('earth', 170, 360, 26, { lon: g * 0.2 });
  const cassini = on(t, 'cassini', 1.5);
  if (cassini < 0.5) globe('venus', 1110, 360, 22, { lon: 0 });
  else globe('saturn', 1110, 360, 34, { lon: 0 });
  // The signal's path bows around the Sun and arrives late.
  const pts = path((u) => [mix(200, 1080, u), 360 - 80 * Math.exp(-(((mix(200, 1080, u) - 640) / 160) ** 2))], 120);
  c.setLineDash([2, 10]);
  line(pts, '#c9b9dd66', 1.5);
  c.setLineDash([]);
  const u = (t * 0.18) % 1;
  const [px, py] = pts[Math.floor(u * 120)];
  lensGlow(px, py, 18, '#ffe1cf', 0.9);
  label('radar echo · up to ≈ 200 μs late', 640, 200, on(t, 'came back late', 1), 24, lime, 'center');
  label('Cassini, 2003: 1 part in 100,000', 640, 620, cassini, 24, lime, 'center');
  label('Irwin Shapiro, 1964', 110, 660, ease(t, 0.4, 1.3), 20, muted);
}

// ── 19 Gaia ───────────────────────────────────────────────────────────────
function gaiaSky(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.gaia, 640, 360, W + 80, H + 80, 1.12 + 0.02 * t, 0.5, 0.5);
  const k = on(t, 'entire sky', 2);
  const sx = 330,
    sy = 300;
  for (let i = 0; i < 90; i++) {
    const x = hash(i + 3) * W,
      y = hash(i + 5) * H,
      r = Math.hypot(x - sx, y - sy) + 30;
    const len = (k * 2600) / r;
    const a = Math.atan2(y - sy, x - sx);
    c.globalAlpha = 0.7 * k;
    arrow(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, '#ffe1cf', 1.2);
  }
  c.globalAlpha = 1;
  lensGlow(sx, sy, 40, '#fff4ea', 0.8 * k);
  label('Sun', sx, sy - 50, k, 20, ink, 'center');
  scrim();
  label('Gaia’s sky · ESA/Gaia/DPAC', 80, 670, ease(t, 0.5, 1.5), 20, muted);
  label('≈ 0.004″ even 90° from the Sun', 1200, 670, on(t, '90 degrees', 1), 22, lime, 'right');
}

// ── 20 Lenses in deep space ───────────────────────────────────────────────
const crossPhoto = photoShot(() => P.cross, 0.5, 0.5, 'the Einstein Cross: four images of one distant quasar · Hubble', 1.0, 0.03);
function ringSim(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#120f2c', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 100, 47, 0.5);
  const align = ease(t, 0.5, 8);
  const off = mix(160, 0, align);
  // The lens galaxy and the distorted image of the background galaxy.
  lensGlow(640, 360, 70, '#ffd9a8', 0.85);
  const R = 120;
  for (let i = 0; i < 260; i++) {
    const a = (i / 260) * tau;
    const d = Math.hypot(Math.cos(a) * R - off, Math.sin(a) * R);
    const bright = Math.exp(-((d - R * 0.35) ** 2) / 1200) + 0.9 * align;
    const w = clamp(bright * (0.6 + 0.4 * Math.exp(-Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - Math.PI) * (1 - align) * 1.5)));
    c.globalAlpha = w * (off > 1 ? (Math.cos(a) < 0 ? 1 : 0.35) : 1);
    lensGlow(640 + Math.cos(a) * R, 360 + Math.sin(a) * R, 10, '#a99cf0', 0.8);
  }
  c.globalAlpha = 1;
  label('arcs', 400, 200, ease(t, 1, 2) * (1 - align), 22, ink, 'center');
  label('an Einstein ring', 640, 580, align > 0.95 ? 1 : 0, 26, ink, 'center', 'title');
  label('weigh galaxies · map dark matter · magnify the early universe', 640, 640, on(t, 'weigh galaxies', 1), 20, muted, 'center');
}

// ── 21 Closing ────────────────────────────────────────────────────────────
function plateEnd(t: number, g: number) {
  creamPaper();
  framed(P.plate, 640, 360, 560, 660, 1.05 + 0.05 * t, 0.5, 0.45);
  label('a shift smaller than', 950, 330, on(t, 'width of a hair', 1), 24, plateInk);
  label('the width of a hair', 950, 366, on(t, 'width of a hair', 1), 24, plateInk);
  void g;
}
function gridEnd(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 80, 51, 1);
  const proj = warpGrid(640, 330, 1, t, '#c9b6ff');
  const [sx, sy] = proj(0, 0);
  sphere(sx, sy - 40, 46, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
  for (let k = 0; k < 3; k++) {
    const pts = path((u) => {
      const x = mix(-640, 640, u);
      return proj(x, -220 + k * 70 + 70 * Math.exp(-((x / 260) ** 2)));
    }, 120);
    const d = ease(t, 0.5 + k * 0.8, 4 + k * 0.8);
    line(pts.slice(0, 1 + Math.floor(120 * d)), '#fff4ea', 2);
  }
}
const coronaEnd = photoShot(() => P.corona, 0.5, 0.5, 'total solar eclipse, 2017 · NASA', 1.15, 0.025);

function credits(t: number) {
  cover(P.corona, 1.2 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    '1919 eclipse plates; Sobral instruments · Dyson, Eddington & Davidson 1920 (public domain)',
    'Arthur Eddington; Albert Einstein (F. Schmutzer, 1921) · public domain',
    'Corona 2017 · NASA/Carla Thomas · Einstein Cross · NASA, ESA, STScI',
    'Gaia all-sky map · ESA/Gaia/DPAC, CC BY 4.0 · Earth and planets · NASA maps',
    'Rays, grids, orbits, maps and number lines are schematic; shifts exaggerated',
  ];
  text('The Eclipse That Bent Starlight', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 19));
  text('Mysteries of the Sky', 82, 530, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate,
  eclipseSim,
  title,
  lightFall,
  soldner,
  einsteinPhoto,
  twoPredictions,
  curvedSpace,
  mercuryOrbit,
  coinScale,
  shiftField,
  glareSky,
  twoPlates,
  hyades,
  timeline,
  eddingtonPhoto,
  atlantic,
  principeClouds,
  sobralPhoto,
  mirrorWarp,
  sharpBlur,
  measure,
  results: (t, g) => results(t, g),
  rechecks: (t, g) => results(t, g, true),
  positivePhoto,
  thomson,
  times: (t, g) => newspaper(t, g),
  nyt: (t, g) => newspaper(t, g, true),
  einsteinFame,
  quasarRadio,
  shapiro,
  gaiaSky,
  crossPhoto,
  ringSim,
  plateEnd,
  gridEnd,
  coronaEnd,
  credits: (t) => credits(t),
};
void framedPoint;
void blush;
void cream;
arriveByMosaic(['title', 'sobralPhoto', 'positivePhoto', 'crossPhoto', 'coronaEnd', 'gaiaSky']);
cutTo(['eclipseSim']);
Object.assign(window, { eclipseFrame: episodeFrame(scenes) });
