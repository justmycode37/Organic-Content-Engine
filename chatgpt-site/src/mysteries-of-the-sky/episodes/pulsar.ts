// "The Signal That Kept Star Time". Hubble, Webb, Chandra and Pioneer images
// are real and palette-graded; charts, beams, orbits and plots are schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot, contours } from './aurora-scenes.ts';
import { lime, hash, cue, on, dusk, globe, sphere, framed, framedPoint, arrow, label, stars, photoShot, chartStrip, scrim, grad, line, lensGlow } from './sky-kit.ts';
import words from './pulsar/words.json';
import bellUrl from './pulsar/bell.jpg';
import crabHubbleUrl from './pulsar/crab-hubble.jpg';
import crabWebbUrl from './pulsar/crab-webb.jpg';
import crabChandraUrl from './pulsar/crab-chandra.jpg';
import velaUrl from './pulsar/vela.jpg';
import plaqueUrl from './pulsar/plaque-map.jpg';
import milkyUrl from './aurora/milky-way.jpg';

setTimeline(words as [string, number][]);
const raw = {
  bell: load(bellUrl),
  crabHubble: load(crabHubbleUrl),
  crabWebb: load(crabWebbUrl),
  crabChandra: load(crabChandraUrl),
  vela: load(velaUrl),
  plaque: load(plaqueUrl),
  milky: load(milkyUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['earth', 'sun'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, k === 'plaque' ? 0.9 : k === 'bell' ? 1.12 : k === 'milky' ? 1.2 : 1.05);
  }),
});
const period = 1.3373;

// ── The neutron star: a dense sphere, a tilted magnetic axis, two beams ────
type V3 = [number, number, number];
function neutron(cx: number, cy: number, r: number, phase: number, o: { alpha?: number; tilt?: number; beams?: number; field?: number; L?: number } = {}) {
  const alpha = o.alpha ?? 0.75,
    tilt = o.tilt ?? 0.3,
    beams = o.beams ?? 1,
    field = o.field ?? 1,
    L = o.L ?? 420;
  const rot = (v: V3): V3 => [v[0], v[1] * Math.cos(tilt) - v[2] * Math.sin(tilt), v[1] * Math.sin(tilt) + v[2] * Math.cos(tilt)];
  const m: V3 = rot([Math.sin(alpha) * Math.cos(phase), Math.cos(alpha), Math.sin(alpha) * Math.sin(phase)]);
  const scr = (v: V3, s: number) => [cx + v[0] * s, cy - v[1] * s] as [number, number];
  // A perpendicular frame around the magnetic axis for the field loops.
  const e1: V3 = rot([Math.cos(alpha) * Math.cos(phase), -Math.sin(alpha), Math.cos(alpha) * Math.sin(phase)]);
  const e2: V3 = [m[1] * e1[2] - m[2] * e1[1], m[2] * e1[0] - m[0] * e1[2], m[0] * e1[1] - m[1] * e1[0]];
  const beam = (sgn: number, front: boolean) => {
    const d: V3 = [m[0] * sgn, m[1] * sgn, m[2] * sgn];
    if (front !== d[2] > 0) return;
    const tip = scr(d, L),
      base = scr(d, r);
    const len = Math.hypot(tip[0] - base[0], tip[1] - base[1]) + 1;
    const nx = -(tip[1] - base[1]) / len,
      ny = (tip[0] - base[0]) / len;
    const wid = 0.2 * L + 0.8 * L * Math.max(0, d[2]) ** 4;
    const gr = c.createLinearGradient(base[0], base[1], tip[0], tip[1]);
    gr.addColorStop(0, `rgba(255,241,220,${0.6 * beams})`);
    gr.addColorStop(0.4, `rgba(240,200,190,${0.22 * beams})`);
    gr.addColorStop(1, 'rgba(240,135,143,0)');
    c.fillStyle = gr;
    c.beginPath();
    c.moveTo(base[0], base[1]);
    c.lineTo(tip[0] + nx * wid * 0.22, tip[1] + ny * wid * 0.22);
    c.lineTo(tip[0] - nx * wid * 0.22, tip[1] - ny * wid * 0.22);
    c.fill();
  };
  const loops = (front: boolean) => {
    if (field <= 0) return;
    for (let k = 0; k < 6; k++) {
      const q = (k / 6) * tau,
        ex: V3 = [0, 1, 2].map((j) => e1[j] * Math.cos(q) + e2[j] * Math.sin(q)) as V3;
      for (const Lr of [2.2, 3.4]) {
        const pts: [number, number][] = [];
        let vis = 0;
        for (let i = 0; i <= 40; i++) {
          const th = 0.25 + (i / 40) * (Math.PI - 0.5),
            rr = Lr * Math.sin(th) ** 2;
          const v: V3 = [0, 1, 2].map((j) => rr * (Math.cos(th) * m[j] + Math.sin(th) * ex[j])) as V3;
          vis += v[2];
          pts.push(scr(v, r));
        }
        if (front !== vis > 0) continue;
        line(pts, `rgba(201,182,255,${(0.35 * field).toFixed(2)})`, 1.2);
      }
    }
  };
  beam(1, false);
  beam(-1, false);
  loops(false);
  lensGlow(cx, cy, r * 4, '#b9a9ff', 0.6);
  sphere(cx, cy, r, ['#ffffff', '#e2d6ff', '#8a7fe0', '#2b2a6e']);
  // Spin axis.
  const ax = rot([0, 1, 0]);
  line([scr(ax, r * 1.1), scr(ax, r * 2.6)], '#ffffff55', 1.5);
  line([scr([-ax[0], -ax[1], -ax[2]], r * 1.1), scr([-ax[0], -ax[1], -ax[2]], r * 2.6)], '#ffffff55', 1.5);
  loops(true);
  beam(1, true);
  beam(-1, true);
  // Toward the viewer: the flash we receive.
  const toward = Math.max(Math.exp(-(1 - m[2]) / 0.03), Math.exp(-(1 + m[2]) / 0.03));
  return toward * beams;
}
function pulseTrace(x0: number, x1: number, y: number, h: number, t: number, per: number, width = 0.03, noise = 0, color = '#ffd9c9') {
  line(
    path((u) => {
      const tt = t - 6 + u * 6,
        ph = (((tt / per) % 1) + 1) % 1,
        d = Math.min(ph, 1 - ph);
      return [mix(x0, x1, u), y - h * Math.exp(-((d / width) ** 2)) - noise * (hash(Math.floor(tt * 90)) - 0.5) * h];
    }, 500),
    color,
    2,
  );
}

// ── 01 A portrait on cream, overtaken by tiles of the sky ─────────────────
function openPlate(t: number, g: number) {
  const cream = c.createLinearGradient(0, 0, W, H);
  cream.addColorStop(0, '#efe7da');
  cream.addColorStop(1, '#ddd1c0');
  c.fillStyle = cream;
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.bell, 900, 380, 440, 560, 1.02 + 0.02 * t, 0.45, 0.3);
  // Tiles of graded sky take over, slowly at first, then the whole frame.
  const size = W / 16,
    fill = ease(t, 0.3, 4) * 0.35 + ease(t, 4.5, 9) * 0.65;
  for (let i = 0; i < 16 * 9; i++) {
    const at2 = hash(i * 3 + 1),
      kind = hash(i * 7 + 2);
    if (at2 > fill) continue;
    const qx = (i % 16) * size,
      qy = Math.floor(i / 16) * size,
      age = clamp((fill - at2) * 8),
      s = size * (0.55 + 0.45 * age);
    c.save();
    c.beginPath();
    c.rect(qx + (size - s) / 2, qy + (size - s) / 2, s, s);
    c.clip();
    cover(kind < 0.4 ? P.crabWebb : kind < 0.7 ? P.milky : P.crabHubble, 1.2 + 0.02 * t, 0.3 + 0.4 * kind, 0.5);
    c.restore();
  }
  label('Cambridge, 1967', 90, 560, (1 - fill) * ease(t, 0.3, 1.2), 38, '#2a1d3a', 'left', 'title');
  void g;
}
// ── 01 ───────────────────────────────────────────────────────────────────
const scruff = (u: number, s: number) => {
  const x = u * 7 + s;
  let v = 0.25 * Math.sin(x * 1.7) * Math.sin(x * 0.31) + 0.15 * (hash(Math.floor(x * 40)) - 0.5);
  const k = x - 9;
  if (Math.abs(k) < 0.25) v += 0.9 * (hash(Math.floor(x * 80)) - 0.5) + 0.3;
  return v;
};
function chartRoll(t: number, g: number) {
  dusk(g, 0.6);
  const s = t * 0.55;
  c.save();
  c.translate(640, 380);
  c.rotate(-0.06);
  c.translate(-640, -380);
  chartStrip(60, 230, 1160, 300, (u) => scruff(u, s), s * 165);
  // The paper roll at the right, the pen at the left.
  c.fillStyle = grad(1180, 200, 80, 0, ['#d9cfc0', '#8a7a6a']);
  c.fillRect(1180, 210, 80, 340);
  c.restore();
  // Ring the scruff while it is in view.
  const sx = 60 + ((9 - s) / 7) * 1160;
  if (sx > 80 && sx < 1200) {
    const a = ease(t, 1, 2);
    c.globalAlpha = a;
    c.strokeStyle = coral;
    c.lineWidth = 2.5;
    c.beginPath();
    c.ellipse(sx, 380 + (640 - sx) * 0.06, 60, 110, 0, 0, tau);
    c.stroke();
    c.globalAlpha = 1;
    label('“scruff”', sx, 230 + (640 - sx) * 0.06, a, 26, coral, 'center', 'italic');
  }
  label('about 1 cm in over 100 m of chart', 80, 650, on(t, 'about a centimeter', 1), 24, lime);
}
function lighthouse(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#130f2c', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 160, 7, 3);
  lensGlow(640, 360, 600, '#3b3c9a', 0.35);
  const f = neutron(640, 360, 36, (t / period) * tau, { L: 760 });
  if (f > 0.02) lensGlow(640, 360, 900, '#fff4ea', 0.5 * f);
  pulseTrace(160, 1120, 640, 40, t, period, 0.03, 0);
}
function title(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.crabWebb, 860, 360, 980, 800, 1.05 + 0.012 * t, 0.5, 0.5);
  const flash = Math.exp(-((((t / 0.0337) % 1) - 0.5) ** 2) * 0) * 0;
  void flash;
  lensGlow(860, 360, 60 + 10 * Math.sin(t * 9), '#fff4ea', 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ee6', '#0d0a1e66', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Signal That', 76, 378, ease(t, 0.7, 1.8), 76, ink, 'left', 'title');
  label('Kept Star Time', 76, 462, ease(t, 0.9, 2), 76, ink, 'left', 'title');
  void g;
}

// ── 02 Jocelyn Bell and the field of wire ─────────────────────────────────
function bell(t: number, g: number) {
  dusk(g, 0.8);
  stars(g, 80, 21, 2);
  framed(P.bell, 820, 360, 560, 660, 1.02 + 0.015 * t, 0.45, 0.3);
  label('Cambridge, 1967', 90, 560, ease(t, 0.4, 1.3), 38, ink, 'left', 'title');
  label('Jocelyn Bell', 92, 608, ease(t, 0.7, 1.6), 28, '#d8c9e6', 'left', 'title');
  label('Antony Hewish, supervisor', 92, 646, on(t, 'her supervisor', 1), 22, muted);
}
function array(t: number, g: number) {
  dusk(g, 1.5);
  c.globalAlpha = 0.7;
  cover(P.milky, 1.2 + 0.01 * t, 0.5 + 0.004 * t, 0.3);
  c.globalAlpha = 1;
  const hz = c.createLinearGradient(0, 120, 0, 370);
  hz.addColorStop(0, '#c46d6500');
  hz.addColorStop(0.7, '#c46d6566');
  hz.addColorStop(1, '#ffd9c9aa');
  c.fillStyle = hz;
  c.fillRect(-40, 120, W + 80, 250);
  c.fillStyle = grad(0, 360, 0, 360, ['#2e1d2d', '#120c1c']);
  c.fillRect(-40, 360, W + 80, H);
  // Rows of posts and wires receding to the horizon, the camera gliding along.
  const glide = t * 0.35;
  for (let row = 0; row < 16; row++) {
    const z = 1 + row * 0.9 - (glide % 0.9);
    const y = 360 + 280 / z,
      s = 1 / z;
    c.globalAlpha = clamp(1.4 - z / 12);
    line([[-40, y - 60 * s], [W + 40, y - 60 * s]], '#ffd9c988', Math.max(0.6, 2 * s));
    for (let k = -12; k <= 12; k++) {
      const x = 640 + (k * 260) / z;
      if (x < -40 || x > W + 40) continue;
      line([[x, y], [x, y - 70 * s]], '#0b0716', Math.max(1.2, 6 * s));
      line([[x - 40 * s, y - 60 * s], [x + 40 * s, y - 60 * s]], '#ffd9c9aa', Math.max(0.8, 2.5 * s));
    }
  }
  c.globalAlpha = 1;
  // A quasar twinkling as the solar wind streams past.
  const q = on(t, 'quasars twinkling', 1);
  if (q > 0) {
    for (let i = 0; i < 30; i++) {
      const x = ((i * 53 + t * 120) % (W + 200)) - 100,
        y = 80 + 200 * hash(i);
      line([[x, y], [x - 40, y]], `rgba(255,217,201,${(0.25 * q).toFixed(2)})`, 1.5);
    }
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 7) * Math.sin(t * 3.1));
    lensGlow(900, 160, 50 * tw, '#fff4ea', q);
    dot(900, 160, 3, '#fff4ea');
    label('quasar, twinkling', 940, 150, q, 22, ink);
  }
  label('≈ 4 acres · 2,048 antennas', 80, 120, on(t, 'two thousand', 1), 26, lime);
  label('wavelength ≈ 3.7 m', 80, 160, on(t, 'four meters', 1), 24, lime);
}

// ── 03 Three kinds of trace ───────────────────────────────────────────────
function chartTypes(t: number, g: number) {
  dusk(g, 0.4);
  const rows: [string, string, (u: number) => number][] = [
    ['twinkling source', 'twinkling sources', (u) => 0.7 * Math.sin(u * 40 + t * 2) * Math.exp(-(((u - 0.5) / 0.2) ** 2))],
    ['interference', 'interference from', (u) => (hash(Math.floor(u * 50 + t * 6)) > 0.85 ? 0.9 : 0.05) * (hash(Math.floor(u * 400)) - 0.3)],
    ['neither', 'looked like neither', (u) => scruff(u * 0.25 + 0.6, 17.4 - 0.1 * t * 0)],
  ];
  rows.forEach(([name, ph, fn], i) => {
    const a = on(t, ph, 1);
    if (a <= 0) return;
    c.globalAlpha = a;
    chartStrip(120 + 20 * (1 - a), 110 + i * 180, 780, 130, fn, t * 30);
    c.globalAlpha = 1;
    label(name, 930, 185 + i * 180, a, 24, i === 2 ? coral : ink);
  });
}
function skyPatch(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 220, 31, 1.5);
  // A grid of right ascension and declination with nightly scans.
  for (let k = 0; k < 9; k++) line(path((u) => [u * W, 120 + k * 60 + 18 * Math.sin(u * 3 + k * 0.4)], 60), '#c9b6ff22', 1);
  for (let k = 0; k < 12; k++) line(path((u) => [80 + k * 105 + 30 * Math.sin(u * 2), 80 + u * 520], 40), '#c9b6ff22', 1);
  const n = Math.min(6, Math.floor(t / 1.2) + 1);
  for (let i = 0; i < n; i++) {
    const a = ease(t, i * 1.2, i * 1.2 + 0.6);
    c.globalAlpha = a;
    c.strokeStyle = coral;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(760 + 6 * Math.sin(i * 2), 330 + 5 * Math.cos(i * 3), 14 + i * 9, 0, tau);
    c.stroke();
    c.globalAlpha = 1;
  }
  lensGlow(760, 330, 40, coral, 0.8);
  label('the same patch of sky, night after night', 760, 560, ease(t, 1.5, 2.5), 24, ink, 'center');
}

// ── 04 Star time ──────────────────────────────────────────────────────────
function sidereal(t: number, g: number) {
  dusk(g, 0.4);
  // Left: Earth around the Sun; a fixed star direction and the Sun direction.
  const cx = 330,
    cy = 360,
    R = 200;
  globe('sun', cx, cy, 34, { lon: g * 0.1 });
  c.strokeStyle = '#c9b6ff44';
  c.beginPath();
  c.ellipse(cx, cy, R, R * 0.9, 0, 0, tau);
  c.stroke();
  const day = t * 0.35,
    ang = -0.6 + day * 0.15;
  const ex = cx + R * Math.cos(ang),
    ey = cy + R * 0.9 * Math.sin(ang);
  globe('earth', ex, ey, 20, { lon: day * tau });
  arrow(ex, ey, ex - 110, ey - 120, '#c9b6ff', 2);
  label('to a star', ex - 120, ey - 130, 1, 20, muted, 'right');
  arrow(ex, ey, ex + (cx - ex) * 0.55, ey + (cy - ey) * 0.55, '#ffd2a8', 2);
  // Right: one chart strip per day, the blip arriving earlier each time.
  const x0 = 720,
    x1 = 1200;
  label('clock time', x0, 130, 1, 20, muted);
  for (let d = 0; d < 6; d++) {
    const a = ease(t, 1 + d * 1.6, 1.6 + d * 1.6);
    if (a <= 0) continue;
    const y = 180 + d * 72;
    line([[x0, y], [x1, y]], '#c9b9dd55', 1);
    const bx = mix(x0, x1, 0.75 - d * 0.075);
    c.globalAlpha = a;
    line(path((u) => [mix(bx - 30, bx + 30, u), y - 22 * Math.exp(-(((u - 0.5) / 0.12) ** 2)) * (0.6 + 0.4 * Math.sin(u * 30))], 60), coral, 2);
    label('day ' + (d + 1), x0 - 14, y + 6, a, 18, muted, 'right');
    c.globalAlpha = 1;
  }
  label('≈ 4 minutes earlier each day', 960, 640, on(t, 'four minutes', 1), 26, lime, 'center');
}

// ── 05 Waiting, then the fast chart ───────────────────────────────────────
function waitNights(t: number, g: number) {
  dusk(g, 1.2);
  // Sky wheeling by: nights passing fast.
  const spin = t * 0.9;
  for (let i = 0; i < 260; i++) {
    const r = 120 + hash(i) * 900,
      a = hash(i + 40) * tau + spin * 0.1;
    const x = 640 + r * Math.cos(a),
      y = -60 + r * Math.sin(a);
    if (y < -10 || y > 420) continue;
    line(path((u) => [640 + r * Math.cos(a - u * 0.08), -60 + r * Math.sin(a - u * 0.08)], 8), `rgba(232,228,255,${(0.3 + 0.4 * hash(i + 3)).toFixed(2)})`, 1.2);
    void x;
  }
  c.fillStyle = grad(0, 380, 0, 340, ['#1a1026', '#0b0818']);
  c.fillRect(-40, 400, W + 80, H);
  for (let k = 0; k < 30; k++) line([[k * 46, 400], [k * 46, 380]], '#3a2a44', 3);
  const nights = Math.floor(t * 1.6);
  label('night ' + (nights + 1), 1180, 640, 1, 30, ink, 'right', 'title');
}
function fastChart(t: number, g: number) {
  dusk(g, 0.4);
  const s = t * 120;
  chartStrip(80, 200, 1120, 260, (u) => {
    const tt = u * 9 + t * 0.8,
      ph = ((tt / period) % 1 + 1) % 1;
    return 0.9 * Math.exp(-(((ph - 0.5) / 0.012) ** 2)) + 0.06 * (hash(Math.floor(u * 900 + t * 50)) - 0.5);
  }, s);
  label('28 November 1967', 80, 140, ease(t, 0.3, 1.2), 32, ink, 'left', 'title');
  const a = on(t, 'a third', 0.8);
  if (a > 0) {
    // Bracket two consecutive pulses.
    const x0 = 80 + ((((0.5 * period - t * 0.8) % period) + period) % period) / 9 * 1120;
    c.globalAlpha = a;
    line([[x0, 500], [x0 + (period / 9) * 1120, 500]], lime, 2.5);
    c.globalAlpha = 1;
    label('1.337 s', x0 + (period / 18) * 1120, 540, a, 30, lime, 'center');
  }
  label('period 1.3373011 s', 80, 640, on(t, 'millionth', 1), 28, lime);
}

// ── 06 Ruling things out; the light-crossing size limit ───────────────────
function ruleOut(t: number, g: number) {
  dusk(g, 0.4);
  const items: [string, string][] = [
    ['equipment fault', 'second separate'],
    ['satellite or anything on Earth', 'fixed among'],
  ];
  items.forEach(([s, ph], i) => {
    const a = on(t, ph, 1);
    const y = 260 + i * 120;
    label(s, 360, y, ease(t, 0.3 + i * 0.4, 1 + i * 0.4), 34, ink, 'left', 'title');
    if (a > 0) {
      c.globalAlpha = a;
      line([[340, y - 12], [340 + 520 * a, y - 12]], coral, 3);
      c.globalAlpha = 1;
      label('ruled out', 920, y, a, 24, coral);
    }
  });
  // Two receivers echoing the same pulses.
  const twin = on(t, 'second separate', 1);
  if (twin > 0) {
    c.globalAlpha = twin;
    pulseTrace(360, 900, 520, 30, t, period, 0.03, 0.2, '#c9b6ff');
    pulseTrace(360, 900, 600, 30, t, period, 0.03, 0.2, '#c9b6ff');
    c.globalAlpha = 1;
  }
}
function lightCross(t: number, g: number) {
  dusk(g, 0.4);
  // A source of size D: light from its far side arrives later, smearing the pulse.
  const big = 1 - on(t, 'smaller than a few', 1);
  const D = mix(70, 300, big);
  sphere(380, 360, D / 2, ['#fff4ea', '#c9b6ff', '#6d5fc4', '#2b2a6e']);
  const f = (t * 0.6) % 1;
  for (let k = 0; k < 3; k++) {
    const x = 380 + D / 2 + f * 500 - k * D * 0.6;
    line([[x, 260], [x, 460]], `rgba(255,217,201,${(0.8 - k * 0.25).toFixed(2)})`, 3);
  }
  // The received pulse: width set by the crossing time.
  const w = 0.015 + 0.06 * big;
  line(path((u) => [mix(940, 1180, u), 420 - 120 * Math.exp(-(((u - 0.5) / w) ** 2))], 200), blush, 2.5);
  label('received pulse', 1060, 460, 1, 20, muted, 'center');
  label(big > 0.5 ? 'a large source smears the pulse' : 'a sharp pulse needs a small source', 640, 600, 1, 26, ink, 'center');
  label('size < a few thousand km', 640, 650, on(t, 'smaller than a few', 1), 28, lime, 'center');
}

// ── 07 Little green men; the search for orbital motion ────────────────────
function lgm(t: number, g: number) {
  dusk(g, 0.5);
  chartStrip(80, 180, 1120, 220, (u) => {
    const tt = u * 9 + t * 0.8,
      ph = ((tt / period) % 1 + 1) % 1;
    return 0.9 * Math.exp(-(((ph - 0.5) / 0.012) ** 2));
  }, t * 100);
  const a = on(t, 'labeled it', 1.2);
  c.save();
  c.globalAlpha = a;
  c.translate(820, 300);
  c.rotate(-0.08);
  c.font = 'italic 64px "Bradley Hand", "Segoe Script", cursive';
  c.fillStyle = '#3a2a6e';
  c.fillText('LGM-1', 0, 0);
  c.restore();
  label('“little green men”', 640, 520, on(t, 'little green', 1), 30, ink, 'center', 'italic');
}
function doppler(t: number, g: number) {
  dusk(g, 0.4);
  // A planet around a star would make arrival times swing early and late.
  const cx = 300,
    cy = 300;
  sphere(cx, cy, 30, ['#fff4ea', '#ffd2a8', '#f0878f', '#63374a']);
  const a = t * 1.1;
  c.strokeStyle = '#c9b6ff55';
  c.beginPath();
  c.ellipse(cx, cy, 160, 60, 0, 0, tau);
  c.stroke();
  const px = cx + 160 * Math.cos(a),
    py = cy + 60 * Math.sin(a);
  sphere(px, py, 12, ['#e2f0ff', '#8a9fe0', '#2b2a6e']);
  // Arrival time residual plot.
  const x0 = 620,
    x1 = 1180,
    y0 = 300;
  line([[x0, y0], [x1, y0]], '#c9b9dd66', 1.2);
  label('arrival time: early ↔ late', x0, 200, 1, 20, muted);
  const expect = 1 - on(t, 'timed the pulses', 1);
  if (expect > 0) {
    c.globalAlpha = expect;
    line(path((u) => [mix(x0, x1, u), y0 - 70 * Math.sin(u * 14 - t)], 200), '#c9b6ff', 2);
    label('expected, if on a planet', x1, 400, expect, 22, '#c9b6ff', 'right');
    c.globalAlpha = 1;
  }
  const seen = on(t, 'the only motion', 1);
  if (seen > 0) {
    const n = Math.floor(40 * ease(t, cue('timed the pulses'), cue('the only motion') + 1));
    for (let i = 0; i < n; i++) {
      const u = i / 39;
      dot(mix(x0, x1, u), y0 + 3 * (hash(i) - 0.5), 3.5, blush);
    }
    label('measured: only Earth’s own motion', x1, 400, seen, 24, ink, 'right');
  }
}

// ── 08 A second clock ─────────────────────────────────────────────────────
function twoClocks(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 180, 41, 1.5);
  lensGlow(300, 260, 50, coral, 0.8);
  dot(300, 260, 4, '#fff4ea');
  label('1.337 s', 300, 220, 1, 24, lime, 'center');
  const b = ease(t, 1, 2);
  lensGlow(980, 420, 50 * b, coral, 0.8);
  if (b > 0) dot(980, 420, 4, '#fff4ea');
  label('≈ 1.19 s', 980, 380, on(t, 'a fifth', 1), 24, lime, 'center');
  pulseTrace(120, 520, 330, 26, t, period, 0.04, 0, '#c9b6ff');
  pulseTrace(780, 1180, 500, 26, t * b, 1.188, 0.04, 0, '#c9b6ff');
  const more = on(t, 'two more', 1);
  [[620, 140], [760, 600]].forEach(([x, y]) => {
    lensGlow(x, y, 40 * more, coral, 0.7);
    if (more > 0) dot(x, y, 3, '#fff4ea');
  });
  label('Nature, February 1968', 80, 670, on(t, 'in february', 1), 26, ink, 'left', 'title');
}

// ── 09 Dispersion: longer waves arrive later ──────────────────────────────
function dispersionTravel(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 51, 1);
  // A cloud of free electrons between the pulsar and Earth.
  for (let i = 0; i < 260; i++) {
    const x = 200 + hash(i) * 880 + 6 * Math.sin(g + i),
      y = 160 + hash(i + 9) * 400;
    c.globalAlpha = 0.35;
    dot(x, y, 1.4, '#c9b6ff');
  }
  c.globalAlpha = 1;
  label('free electrons between the stars', 640, 120, on(t, 'free electrons', 1), 22, muted, 'center');
  const f = (t * 0.12) % 1;
  // Short and long wavelengths start together and separate.
  const xs = mix(120, 1160, f),
    xl = mix(120, 1160, f * 0.82);
  line(path((u) => [xs - 120 + u * 120, 300 + 18 * Math.sin(u * 40)], 80), lilac, 2.5);
  line(path((u) => [xl - 120 + u * 120, 420 + 22 * Math.sin(u * 14)], 80), coral, 2.5);
  label('shorter waves', xs, 270, 1, 20, lilac, 'right');
  label('longer waves', xl, 470, on(t, 'longer wavelengths', 1), 20, coral, 'right');
  lensGlow(120, 360, 60, '#fff4ea', 0.6);
}
function sweep(t: number, g: number) {
  dusk(g, 0.3);
  // Frequency against arrival time: the dispersion curve.
  const x0 = 200,
    x1 = 1120,
    y0 = 140,
    y1 = 560;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label('arrival time →', x1, y1 + 40, 1, 20, muted, 'right');
  label('radio frequency', x0 - 10, y0 - 20, 1, 20, muted);
  for (let p = 0; p < 3; p++) {
    const draw = ease(t, 0.5 + p * 1.5, 3 + p * 1.5);
    line(path((u) => {
      const fr = 1 - u * draw,
        delay = 1 / (0.35 + fr) ** 2;
      return [x0 + 80 + p * 240 + delay * 90, mix(y0, y1, u * draw)];
    }, 60), p === 0 ? blush : '#c9b6ff', 2.5);
  }
  label('delay measures the electrons crossed', 640, 640, on(t, 'the size of that', 1), 24, ink, 'center');
}
function galaxyMap(t: number, g: number) {
  dusk(g, 0.3);
  const cx = 640,
    cy = 360,
    rot = t * 0.02;
  // A spiral galaxy, seen from above (schematic).
  for (let i = 0; i < 1800; i++) {
    const arm = i % 2,
      r = 20 + 300 * hash(i) ** 0.8,
      th = arm * Math.PI + r / 70 + rot + 0.3 * (hash(i + 4) - 0.5);
    c.globalAlpha = 0.3 + 0.4 * hash(i + 2);
    dot(cx + r * Math.cos(th) * 1.4, cy + r * Math.sin(th) * 0.8, 1 + hash(i + 6), hash(i + 1) > 0.8 ? '#ffd9c9' : '#c9c6ff');
  }
  c.globalAlpha = 1;
  lensGlow(cx, cy, 120, '#ffd2a8', 0.6);
  const sx = cx + 170 * 1.4 * Math.cos(1.2 + rot),
    sy = cy + 170 * 0.8 * Math.sin(1.2 + rot);
  lensGlow(sx, sy, 20, '#ffd2a8', 0.9);
  dot(sx, sy, 4, '#fff4ea');
  label('Sun', sx + 14, sy - 10, 1, 20, ink);
  const a = on(t, 'hundreds of', 1);
  c.globalAlpha = a;
  c.strokeStyle = coral;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(sx, sy, 26, 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('the first pulsar: hundreds of light-years away', 640, 660, a, 24, lime, 'center');
}

// ── 19 Folding: stacking one-period slices ────────────────────────────────
function folding(t: number, g: number) {
  dusk(g, 0.3);
  const rows = Math.min(48, Math.floor(ease(t, 2, 22) * 48));
  const x0 = 360,
    x1 = 920,
    top = 60;
  // A long noisy recording at the top, sliding left.
  label('a faint pulsar, buried in noise', 640, 40, ease(t, 0.3, 1.2) * (1 - ease(t, 3, 4)), 22, muted, 'center');
  const prof = (u: number) => Math.exp(-(((u - 0.45) / 0.025) ** 2)) + 0.4 * Math.exp(-(((u - 0.52) / 0.02) ** 2));
  for (let r = 0; r < rows; r++) {
    const y = top + 60 + r * 9;
    c.globalAlpha = 0.45 + 0.5 * (r / 48);
    line(path((u) => [mix(x0, x1, u), y - 5 * (0.25 * prof(u) + 1.3 * (hash(r * 400 + Math.floor(u * 160)) - 0.5))], 160), '#c9b6ff', 1);
  }
  c.globalAlpha = 1;
  // The running average sharpens as slices add up.
  const n = Math.max(1, rows);
  const avg = path((u) => [mix(x0, x1, u), 640 - 70 * prof(u) * Math.min(1, n / 20) - (24 / Math.sqrt(n)) * (hash(n * 7 + Math.floor(u * 160)) - 0.5)], 160);
  line(avg, blush, 2.5);
  label(`${n} slices added`, x1 + 30, 640, ease(t, 2, 3), 22, ink);
  label('the pulsar’s fingerprint', x1 + 30, 600, on(t, 'fingerprint', 1), 24, ink);
}

// ── 10 What can tick that fast ────────────────────────────────────────────
function options(t: number, g: number) {
  dusk(g, 0.4);
  const xs = [260, 640, 1020];
  // Pulsing (swelling), spinning (a spot), orbiting (two stars).
  const k = [on(t, 'swelling and', 0.8), on(t, 'or by spinning', 0.8), on(t, 'two stars', 0.8)];
  if (k[0] > 0) {
    c.globalAlpha = k[0];
    sphere(xs[0], 340, 70 + 14 * Math.sin(t * 3), ['#fff4ea', '#ffd2a8', '#f0878f', '#63374a']);
    label('pulsing', xs[0], 480, 1, 24, ink, 'center');
  }
  if (k[1] > 0) {
    c.globalAlpha = k[1];
    sphere(xs[1], 340, 70, ['#fff4ea', '#ffd2a8', '#f0878f', '#63374a']);
    const a = t * 2;
    if (Math.cos(a) > 0) lensGlow(xs[1] + 50 * Math.sin(a), 330, 20, '#fff4ea', Math.cos(a));
    label('spinning', xs[1], 480, 1, 24, ink, 'center');
  }
  if (k[2] > 0) {
    c.globalAlpha = k[2];
    const a = t * 1.5;
    sphere(xs[2] + 60 * Math.cos(a), 340 + 20 * Math.sin(a), 34, ['#fff4ea', '#ffd2a8', '#f0878f', '#63374a']);
    sphere(xs[2] - 60 * Math.cos(a), 340 - 20 * Math.sin(a), 34, ['#fff4ea', '#c9b6ff', '#6d5fc4', '#2b2a6e']);
    label('orbiting', xs[2], 480, 1, 24, ink, 'center');
  }
  c.globalAlpha = 1;
  label('faster clock → denser star', 640, 620, on(t, 'the denser', 1), 28, ink, 'center');
}
function sizes(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 80, 61, 1);
  // From an ordinary star down to an Earth-sized white dwarf.
  const z = ease(t, 1, 12);
  const sunR = mix(900, 3000, z);
  sphere(-sunR + 300, 360, sunR, ['#fff4ea', '#ffd2a8', '#f0878f', '#63374a'], 0.4, 0);
  const wd = mix(9, 30, z);
  sphere(800, 360, wd, ['#ffffff', '#e2e9ff', '#9aa6f0', '#2b2a6e']);
  label('white dwarf: the size of Earth', 800, 360 + wd + 40, on(t, 'white dwarf', 1), 24, ink, 'center');
  label('ordinary star', 120, 640, on(t, 'ordinary stars', 1), 24, ink);
  label('spinning once a second: near its limit', 800, 360 - wd - 30, on(t, 'near its limit', 1), 22, blush, 'center');
}

// ── 11 Collapse to a neutron star ─────────────────────────────────────────
function collapse(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 120, 71, 2);
  const k = ease(t, 0.5, 9);
  const r = mix(220, 18, k);
  lensGlow(640, 360, r * 3, '#ffd2a8', 0.5 * (1 - k) + 0.2);
  sphere(640, 360, r, k < 0.7 ? ['#fff4ea', '#ffd2a8', '#f0878f', '#63374a'] : ['#ffffff', '#e2d6ff', '#8a7fe0', '#2b2a6e']);
  // Spin lines speed up as it shrinks.
  const spin = t * (0.5 + 12 * k * k);
  for (let i = 0; i < 4; i++) {
    c.strokeStyle = '#ffffff44';
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(640, 360, r * 1.4, r * 0.4, 0, spin + i * 1.5, spin + i * 1.5 + 1);
    c.stroke();
  }
  label('≈ 20 km across', 640, 450, on(t, 'twenty kilometers', 1), 28, lime, 'center');
  label('more mass than the Sun', 640, 490, on(t, 'more mass', 1), 24, ink, 'center');
  label('1 teaspoon ≈ 1 billion tonnes', 640, 600, on(t, 'a teaspoon', 1), 28, lime, 'center');
}
function beamDetail(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 81, 2);
  const f = neutron(520, 340, 46, (t / 2.4) * tau, { L: 520, tilt: 0.45, alpha: 0.7, field: 1 });
  // Earth's line of sight off to the viewer: show the pulse it receives.
  if (f > 0.02) lensGlow(520, 340, 700, '#fff4ea', 0.45 * f);
  label('magnetic poles', 900, 160, on(t, 'magnetic poles', 1), 22, ink);
  label('spin axis', 520, 70, on(t, 'spin axis', 1), 22, muted, 'center');
  pulseTrace(780, 1160, 600, 40, t, 2.4, 0.03, 0);
  label('pulse seen from Earth', 970, 640, on(t, 'crosses the earth', 1), 20, blush, 'center');
}
function manyBeams(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 140, 91, 1);
  const spots: [number, number, number][] = [
    [220, 200, 0.8],
    [460, 520, 1.6],
    [820, 180, 0.4],
    [1040, 500, 1.1],
    [640, 360, 0.9],
  ];
  spots.forEach(([x, y, p], i) => {
    const f = neutron(x, y, 10, (t / p) * tau + i, { L: 170, tilt: 0.2 + 0.3 * hash(i), alpha: 0.5 + 0.5 * hash(i + 3), field: 0.4, beams: i === 4 ? 1 : 0.6 });
    if (i === 4 && f > 0.02) lensGlow(x, y, 200, '#fff4ea', f);
  });
  label('only beams that sweep across Earth are seen', 640, 660, ease(t, 1, 2), 24, ink, 'center');
}

// ── 13 The Crab ───────────────────────────────────────────────────────────
function crabChandra(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.0 + 0.06 * t;
  framed(P.crabChandra, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5);
  const [px, py] = framedPoint(P.crabChandra, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5, 0.495, 0.52);
  // About thirty flashes a second, shown slowed down.
  const flash = Math.abs(Math.sin(t * 6));
  lensGlow(px, py, 40 + 30 * flash, '#fff4ea', 0.4 + 0.5 * flash);
  scrim();
  label('≈ 30 flashes per second', 80, 590, on(t, '30', 1), 30, lime);
  label('Crab Nebula · Chandra X-ray + Hubble', 80, 640, ease(t, 0.5, 1.5), 22, muted);
  void g;
}
function crabWebb(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.crabWebb, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.02 * t, 0.5, 0.5);
  // Energy flowing out from the slowing star into the glowing cloud.
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * tau,
      f = (t * 0.25 + hash(i)) % 1;
    lensGlow(640 + Math.cos(a) * 320 * f, 360 + Math.sin(a) * 220 * f, 24, '#ffd2a8', 0.4 * (1 - f));
  }
  scrim();
  label('spin energy lost ≈ energy the nebula radiates', 80, 590, on(t, 'matches', 1), 26, ink);
  label('Crab Nebula · Webb', 80, 640, ease(t, 0.5, 1.5), 20, muted);
  void g;
}

// ── 20 Pulsars as sound ───────────────────────────────────────────────────
function sound(t: number, g: number) {
  dusk(g, 0.3);
  c.globalAlpha = 0.25;
  framed(P.vela, 640, 360, W, H, 1.1 + 0.02 * t, 0.4, 0.5);
  c.globalAlpha = 1;
  const rows: [string, string, number][] = [
    ['first pulsar · 0.75 ticks/s', 'first pulsar', period],
    ['Vela · 11 per second', 'the vela', 1 / 11],
    ['Crab · 30 per second', 'the crab', 1 / 30],
    ['fastest · hundreds per second', 'the fastest', 1 / 400],
  ];
  rows.forEach(([name, ph, p], i) => {
    const a = on(t, ph, 0.8);
    if (a <= 0) return;
    const y = 180 + i * 125;
    c.globalAlpha = a;
    line(path((u) => {
      const tt = t * 0.5 + u * 2,
        ph2 = ((tt / p) % 1 + 1) % 1,
        d = Math.min(ph2, 1 - ph2);
      return [mix(120, 780, u), y - 40 * Math.exp(-((d / 0.08) ** 2))];
    }, 900), i === 3 ? blush : '#e8e4ff', 1.6);
    c.globalAlpha = 1;
    label(name, 810, y - 4, a, 24, ink);
  });
}

// ── 21 Glitches ───────────────────────────────────────────────────────────
function glitch(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 160,
    x1 = 1120,
    y0 = 200,
    y1 = 560;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label('spin rate', x0 - 10, y0 - 20, 1, 20, muted);
  label('time →', x1, y1 + 36, 1, 20, muted, 'right');
  const draw = ease(t, 0.5, 9),
    gx = 0.55;
  const f = (u: number) => {
    let v = 0.7 - 0.4 * u;
    if (u > gx) v += 0.22 * (0.4 + 0.6 * Math.exp(-(u - gx) / 0.06));
    return v;
  };
  line(path((u) => [mix(x0, x1, u * draw), mix(y1, y0, f(u * draw))], 300), '#e8e4ff', 2.5);
  const at2 = on(t, 'sped up', 1);
  if (draw > gx && at2 > 0) {
    const x = mix(x0, x1, gx);
    lensGlow(x, mix(y1, y0, f(gx + 0.001)), 40, lime, at2);
    label('glitch: +2 parts per million', x + 20, y0 - 10, at2, 26, lime);
    label('(size exaggerated)', x + 20, y0 + 22, at2, 18, muted);
  }
  label('Vela pulsar · 1969', 80, 660, ease(t, 0.5, 1.5), 26, ink, 'left', 'title');
}
function interior(t: number, g: number) {
  dusk(g, 0.3);
  const cx = 640,
    cy = 360,
    R = 260;
  sphere(cx, cy, R, ['#e2d6ff', '#8a7fe0', '#3b3c9a', '#1e1f55']);
  // Crust as a ring; inner superfluid with whirling vortices.
  c.strokeStyle = '#ffe1cf';
  c.lineWidth = 16;
  c.beginPath();
  c.arc(cx, cy, R - 8, 0, tau);
  c.stroke();
  const kick = on(t, 'catches hold', 1);
  for (let i = 0; i < 40; i++) {
    const r = 30 + 200 * hash(i),
      a = hash(i + 5) * tau + t * (0.9 - 0.4 * kick);
    const x = cx + r * Math.cos(a),
      y = cy + r * Math.sin(a);
    c.strokeStyle = '#ffffff55';
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(x, y, 8, t * 4 + i, t * 4 + i + 4.5);
    c.stroke();
  }
  // Crust markers turning, jolting faster when the interior catches it.
  const crustA = t * 0.5 + 0.6 * kick;
  for (let k = 0; k < 8; k++) dot(cx + (R - 8) * Math.cos(crustA + (k * tau) / 8), cy + (R - 8) * Math.sin(crustA + (k * tau) / 8), 5, '#63374a');
  label('crust', cx + R + 30, cy - 40, 1, 22, ink);
  label('superfluid interior', cx + R + 30, cy + 10, on(t, 'superfluid', 1), 22, ink);
  if (kick > 0) lensGlow(cx, cy, R * 1.3, coral, 0.25 * kick * Math.exp(-Math.max(0, t - cue('catches hold')) * 0.8));
}

// ── 14 Millisecond pulsars and the Hulse–Taylor binary ────────────────────
function msp(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 101, 3);
  const f = neutron(640, 340, 34, t * 14, { L: 600, beams: 0.8 });
  if (f > 0.02) lensGlow(640, 340, 500, '#fff4ea', 0.25 * f);
  label('up to 716 turns per second', 640, 640, on(t, 'hundreds of times', 1), 30, lime, 'center');
}
function binary(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 111, 1);
  const shrink = 1 - 0.25 * ease(t, 2, 20);
  const a = t * 1.6;
  // Ripples spreading from the pair.
  for (let k = 0; k < 6; k++) {
    const r = ((t * 60 + k * 90) % 540) + 40;
    c.strokeStyle = `rgba(201,182,255,${(0.35 * (1 - r / 580)).toFixed(2)})`;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(640, 360, r * 1.4, r * 0.6, 0, 0, tau);
    c.stroke();
  }
  const R = 150 * shrink;
  neutron(640 + R * Math.cos(a), 360 + R * 0.4 * Math.sin(a), 14, t * 9, { L: 220, field: 0.3 });
  sphere(640 - R * Math.cos(a), 360 - R * 0.4 * Math.sin(a), 14, ['#ffffff', '#e2d6ff', '#8a7fe0', '#2b2a6e']);
  label('Russell Hulse & Joseph Taylor · 1974', 80, 660, ease(t, 0.5, 1.5), 26, ink, 'left', 'title');
}
function decay(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 160,
    x1 = 1120,
    y0 = 160,
    y1 = 520;
  line([[x0, y0], [x1, y0]], '#c9b9dd88', 1.5);
  label('orbit shrinking →', x0, y1 + 50, 1, 20, muted);
  const curve = (u: number) => [mix(x0, x1, u), mix(y0, y1, u * u)] as [number, number];
  line(path(curve, 120), '#c9b6ff', 2);
  label('Einstein’s prediction', x1 - 20, y1 + 10, 1, 22, '#c9b6ff', 'right');
  const n = Math.floor(30 * ease(t, 0.5, 8));
  for (let i = 0; i < n; i++) {
    const [x, y] = curve(i / 30 + 0.01);
    dot(x, y + 3 * (hash(i) - 0.5), 4, lime);
  }
  label('measured', 300, 300, ease(t, 2, 3), 24, ink);
  label('Nobel Prize, 1993', 80, 660, on(t, 'nobel prize', 1), 26, ink, 'left', 'title');
}

// ── 15 A detector as big as the galaxy ────────────────────────────────────
function pta(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 121, 1);
  const cx = 640,
    cy = 360;
  globe('earth', cx, cy, 22, { lon: g * 0.3 });
  const wave = ease(t, cue('very long') - 0.3, cue('very long') + 1);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * tau + 0.2 * hash(i),
      r = 220 + 120 * hash(i + 3);
    const x = cx + r * Math.cos(a) * 1.5,
      y = cy + r * Math.sin(a) * 0.8;
    line([[cx, cy], [x, y]], '#c9b6ff22', 1);
    const late = Math.sin(a * 2 - t * 1.2) * wave;
    lensGlow(x, y, 16 + 6 * Math.abs(late), late > 0 ? coral : '#c9b6ff', 0.7);
    dot(x, y, 3, '#fff4ea');
  }
  // The wave itself: stretching bands sweeping through.
  if (wave > 0) {
    for (let k = 0; k < 6; k++) {
      const x = ((t * 80 + k * 260) % (W + 400)) - 200;
      c.globalAlpha = 0.12 * wave;
      c.fillStyle = grad(x - 100, 0, 200, 0, ['#c9b6ff00', '#c9b6ff', '#c9b6ff00']);
      c.fillRect(x - 100, -40, 200, H + 80);
    }
    c.globalAlpha = 1;
  }
  label('early', 900, 600, on(t, 'early and', 1), 22, '#c9b6ff');
  label('late', 990, 600, on(t, 'early and', 1), 22, coral);
  label('by ≈ 10⁻⁷ s', 1060, 600, on(t, 'tenmillionth', 1), 24, lime);
}
function hd(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 180,
    x1 = 1100,
    ym = 380;
  line([[x0, ym], [x1, ym]], '#c9b9dd66', 1.2);
  label('angle between two pulsars on the sky →', x1, 560, 1, 20, muted, 'right');
  label('how their timing shifts match', x0, 140, 1, 20, muted);
  // The Hellings–Downs curve.
  const hdc = (th: number) => {
    const x = (1 - Math.cos(th)) / 2;
    return 1.5 * x * Math.log(Math.max(x, 1e-6)) - x / 4 + 0.5;
  };
  const draw = ease(t, 0.5, 5);
  line(path((u) => [mix(x0, x1, u * draw), ym - 300 * hdc(u * draw * Math.PI)], 200), '#c9b6ff', 2.5);
  const n = Math.floor(14 * ease(t, 2, 8));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / 14;
    dot(mix(x0, x1, u), ym - 300 * hdc(u * Math.PI) + 26 * (hash(i) - 0.5), 4, lime);
  }
  label('the pattern a gravitational-wave hum predicts', 640, 610, ease(t, 1, 2), 24, '#c9b6ff', 'center');
  label('pulsar timing arrays · 2023', 80, 690, ease(t, 0.5, 1.5), 20, muted);
}

// ── 22 The pulsar map on the Pioneer plaque ───────────────────────────────
function plaque(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.plaque, W / 2, H / 2, 1000, H + 40, 1.05 + 0.03 * t, 0.5, 0.52);
  scrim();
  label('Pioneer 10 plaque · 1972', 80, 670, ease(t, 0.5, 1.5), 22, muted);
}
function plaqueDiagram(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 131, 1);
  const cx = 560,
    cy = 380;
  lensGlow(cx, cy, 40, '#ffd2a8', 0.9);
  dot(cx, cy, 5, '#fff4ea');
  label('Sun', cx - 14, cy + 30, 1, 20, ink, 'right');
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * tau + 0.3 * hash(i),
      L = 120 + 360 * hash(i + 5);
    const d = ease(t, 0.3 + i * 0.25, 1 + i * 0.25);
    const x = cx + Math.cos(a) * L * d,
      y = cy + Math.sin(a) * L * d * 0.75;
    line([[cx, cy], [x, y]], '#c9b6ffaa', 1.5);
    // Binary ticks: the period, written in ones and zeros.
    for (let b = 0; b < 8; b++) {
      const u = 0.55 + b * 0.05;
      if (u > d) break;
      const bx = cx + Math.cos(a) * L * u,
        by = cy + Math.sin(a) * L * u * 0.75;
      const one = hash(i * 9 + b) > 0.5;
      line([[bx - Math.sin(a) * (one ? 7 : 3), by + Math.cos(a) * (one ? 7 : 3)], [bx + Math.sin(a) * (one ? 7 : 3), by - Math.cos(a) * (one ? 7 : 3)]], one ? blush : '#c9b6ff', 1.5);
    }
  }
  label('periods slow at known rates: a date stamp', 640, 640, on(t, 'date stamp', 1), 24, ink, 'center');
}

// ── 17 / 18 The prize; the end ────────────────────────────────────────────
function prize(t: number, g: number) {
  dusk(g, 0.6);
  framed(P.bell, 900, 360, 520, 640, 1.08 + 0.01 * t, 0.45, 0.3);
  const rows: [string, string, string][] = [
    ['1967', 'pulsars discovered', ''],
    ['1974', 'Nobel Prize: Hewish and Ryle', 'nobel prize'],
    ['2018', 'Breakthrough Prize: Bell', 'breakthrough'],
  ];
  rows.forEach(([yr, s2, ph], i) => {
    const a = ph ? on(t, ph, 1) : ease(t, 0.3, 1.2);
    const y = 250 + i * 80;
    if (a > 0) dot(110, y - 8, 6, coral);
    label(yr, 134, y, a, 30, ink, 'left', 'title');
    label(s2, 220, y, a, 24, '#d8c9e6');
  });
  label('$3 million, given away', 110, 520, on(t, 'gave all', 1), 30, lime);
}
function credits(t: number) {
  cover(P.crabHubble, 1.3 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ee8', '#0d0a1ea0', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Crab Nebula · NASA, ESA, J. Hester, A. Loll (Hubble) · NASA, ESA, CSA, STScI (Webb) · CC BY 4.0',
    'Chandra images · NASA / CXC · Pioneer plaque · NASA',
    'Jocelyn Bell, 1967 · Roger W. Haworth · CC BY-SA 2.0',
    'Charts, beams, orbits and plots are schematic, not to scale',
  ];
  text('The Signal That Kept Star Time', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 280 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 21));
  text('Mysteries of the Sky', 82, 520, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate,
  chartRoll,
  lighthouse,
  title,
  bell,
  array,
  chartTypes,
  skyPatch,
  sidereal,
  waitNights,
  fastChart,
  ruleOut,
  lightCross,
  lgm,
  doppler,
  twoClocks,
  dispersionTravel,
  sweep,
  galaxyMap,
  folding,
  options,
  sizes,
  collapse,
  beamDetail,
  manyBeams,
  crabHubble: photoShot(() => P.crabHubble, 0.5, 0.5, 'Crab Nebula · Hubble', 1.0, 0.025),
  crabChandra,
  crabWebb,
  sound,
  glitch,
  interior,
  msp,
  binary,
  decay,
  pta,
  hd,
  plaque,
  plaqueDiagram,
  prize,
  credits: (t) => credits(t),
};
void blush;
void contours;
void text;
arriveByMosaic(['title', 'crabHubble', 'plaque', 'chartRoll']);
cutTo(['fastChart', 'crabChandra']);
Object.assign(window, { pulsarFrame: episodeFrame(scenes) });
