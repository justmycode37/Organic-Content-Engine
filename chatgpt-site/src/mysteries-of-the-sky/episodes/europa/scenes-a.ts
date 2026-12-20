// Chapters 01–11 (and 27, 28): the cold open, the cracked ice, tides, the
// magnetometer's flip test, the size of the ocean and the lake in the shell.
import { c, W, H } from '../stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush } from '../aurora-core.ts';
import { dot } from '../aurora-scenes.ts';
import { on, cue, framed, framedPoint, globe, sphere, chartStrip, arrow, hash, scrim } from '../sky-kit.ts';
import { P, lab, caption, tag, night, eGlobe, ePoint, lonFacing, wedge, chain, photo, ringAt, capA, iceLab, grad, line, lensGlow, type Link } from './kit.ts';
import { craft } from './craft.ts';

type Scene = (t: number, g: number) => void;
const water = ['#eef2ff', '#9fb4ff', '#4a5fc8', '#141a52'];
const dark = () => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
};
const io = ['#fff6d0', '#f0c878', '#c47a3a', '#3a1a10'];
const jup = (x: number, y: number, r: number, g: number) => globe('jupiter', x, y, r, { lon: g * 0.12, light: [-0.7, 0.25, 0.65] });

// ── 01 ────────────────────────────────────────────────────────────────────
function openPlate(t: number) {
  dark();
  framed(P.surface, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.012 * t, 0.5, 0.42);
  c.fillStyle = grad(0, H - 300, 0, 300, ['#0d0a1e00', '#0d0a1ee0']);
  c.fillRect(-40, H - 300, W + 80, 340);
  lab('Twice the water of all Earth’s oceans?', 104, 590, on(t, 'there may be twice', 1), 38, ink, 'left', 'title');
  lab('No one has seen it. No probe has touched it.', 104, 636, on(t, 'nobody has ever', 1), 22, muted);
}
function chainIntro(t: number, g: number) {
  night(g, 0.3);
  tag();
  eGlobe(640, 380, 330, { lon: lonFacing(200) + g * 0.02, a: 0.32, gain: 0.9 });
  lab('every clue is indirect', 640, 150, ease(t, 0.2, 1), 18, muted, 'center', 'caps');
  const spec: [string, string][] = [
    ['magnetic flip', 'a magnetic field that'],
    ['cracks', 'cracks'],
    ['salt', 'salt'],
    ['carbon', 'carbon'],
    ['vapour jets', 'and jets of'],
  ];
  const pulse = on(t, 'you will know how', 1) * (0.6 + 0.4 * Math.sin(g * 2.2));
  const links: Link[] = spec.map(([name, p]) => ({ name, a: on(t, p, 0.7), glow: pulse }));
  links[4].crack = on(t, 'which link broke', 1.8) * 0.75;
  links[4].note = on(t, 'may not exist', 1) > 0.5 ? 'may not exist' : '';
  chain(links, 640, 350, 830, g);
  lab('Which link broke this year?', 640, 600, on(t, 'which link broke', 1), 30, coral, 'center', 'title');
}
const launchFlash = photo('launchV', 0.5, 0.2, 'On its way to test the rest', 'Europa Clipper launch, 14 Oct 2024 · NASA', 1.03, 0.025);
function title(t: number) {
  dark();
  framed(P.galColor, 900, 360, 760, 720, 1.0 + 0.02 * t, 0.25, 0.5);
  c.fillStyle = grad(0, 0, W * 0.62, 0, ['#0d0a1ef8', '#0d0a1ec0', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.7, H + 80);
  lab('Mysteries of the Sky', 104, 230, ease(t, 0.2, 1), 20, muted, 'left', 'caps');
  lab('The Moon With', 104, 320, ease(t, 0.4, 1.3), 44, ink, 'left', 'title');
  lab('More Water', 100, 410, ease(t, 0.6, 1.6), 76, ink, 'left', 'title');
  lab('Than Earth', 100, 494, ease(t, 0.8, 1.8), 76, ink, 'left', 'title');
}

// ── 02 ────────────────────────────────────────────────────────────────────
function sizeCompare(t: number, g: number) {
  night(g, 0.35);
  tag('schematic (to scale)');
  lab('So why expect water here?', 104, 128, ease(t, 0.2, 1.1), 34, ink, 'left', 'title');
  eGlobe(400, 380, 205, { lon: lonFacing(180) + g * 0.05 });
  globe('moon', 880, 380, 228, { lon: g * 0.03, light: [-0.75, 0.3, 0.6] });
  const k = on(t, 'europa is slightly', 1.2);
  if (k > 0) {
    c.save();
    c.globalAlpha = k * 0.8;
    c.setLineDash([10, 8]);
    c.strokeStyle = '#fff4ea';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(880, 380, 205, 0, tau);
    c.stroke();
    c.restore();
  }
  lab('Europa · 3,122 km', 400, 636, ease(t, 0.6, 1.5), 22, ink, 'center');
  lab('our Moon · 3,474 km', 880, 636, k, 22, ink, 'center');
}
const jupiterPhoto = photo('jupiterVoy', 0.45, 0.45, '≈ 780 million km from the Sun', 'Jupiter, Io and Europa · Voyager 1, 13 Feb 1979 · NASA/JPL', 1.06, 0.02, (t, _g, pt) => {
  const [x, y] = pt(0.53, 0.465);
  ringAt(x, y, 34, ease(t, 0.6, 1.6));
  lab('Europa', x + 46, y + 8, ease(t, 0.9, 1.8), 22, ink);
  const [ix, iy] = pt(0.17, 0.44);
  ringAt(ix, iy, 34, ease(t, 1.4, 2.4), muted);
  lab('Io', ix + 46, iy + 8, ease(t, 1.6, 2.5), 22, muted);
});
function sunlight27(t: number, g: number) {
  night(g, 0.2, 90, 13);
  tag();
  globe('sun', 120, 360, 84, { lon: g * 0.05 });
  const k = ease(t, 0.2, 1.6);
  // the beam, widening with distance
  c.save();
  c.globalAlpha = 0.22 * k;
  c.fillStyle = grad(160, 0, 1000, 0, ['#ffe1cf', '#ffd9c9', '#f0878f00']);
  c.beginPath();
  c.moveTo(170, 336);
  c.lineTo(1160, 120);
  c.lineTo(1160, 600);
  c.lineTo(170, 384);
  c.fill();
  c.restore();
  // light packets streaming out
  for (let i = 0; i < 70; i++) {
    const u = (hash(i) + g * 0.12) % 1,
      v = hash(i + 50) - 0.5;
    const x = mix(180, 1150, u),
      y = 360 + v * mix(40, 470, u);
    dot(x, y, 2.2, '#fff4ea');
  }
  const sq = (x: number, y: number, s: number, n: number, bright: number) => {
    c.save();
    c.translate(x, y);
    c.transform(1, 0, -0.28, 1, 0, 0);
    c.fillStyle = `rgba(255,225,207,${bright})`;
    c.fillRect(-s / 2, -s / 2, s, s);
    c.strokeStyle = '#fff4eaa0';
    c.lineWidth = 1.5;
    const cell = s / n;
    for (let i = 0; i <= Math.ceil(n); i++) {
      const o = Math.min(s, i * cell) - s / 2;
      line([[o, -s / 2], [o, s / 2]], '#fff4ea80', 1.4);
      line([[-s / 2, o], [s / 2, o]], '#fff4ea80', 1.4);
    }
    c.restore();
  };
  const e = ease(t, 0.6, 1.6),
    j = on(t, 'about 27 times', 1.2);
  if (e > 0) {
    c.globalAlpha = e;
    sq(400, 360, 92, 1, 0.95);
    c.globalAlpha = 1;
    lab('Earth', 400, 470, e, 22, ink, 'center');
    lab('1 unit of sunlight', 400, 500, e, 18, muted, 'center');
  }
  if (j > 0) {
    c.globalAlpha = j;
    sq(980, 360, 92 * 5.2, 5.2, 0.13);
    c.globalAlpha = 1;
    lab('Jupiter and Europa', 980, 600, j, 22, ink, 'center');
    lab('the same light spread over 27 squares', 980, 636, j, 18, muted, 'center');
  }
  lab('≈ 1/27 the sunlight', 104, 590, on(t, 'weaker than on', 1), 30, ink, 'left', 'title');
}
function coldSurface(t: number, g: number) {
  dark();
  framed(P.chaos, W / 2, H / 2, W + 80, H + 80, 1.1 + 0.02 * t, 0.4, 0.45);
  c.fillStyle = '#1e1f5555';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.fillStyle = grad(0, H - 260, 0, 260, ['#0d0a1e00', '#0d0a1ed8']);
  c.fillRect(-40, H - 260, W + 80, 300);
  // thermometer
  const x = 1040,
    y0 = 150,
    y1 = 500,
    Y = (T: number) => mix(y0, y1, (20 - T) / 220);
  const k = on(t, 'the warmest ice', 2),
    T = mix(0, -130, k);
  lensGlow(x, Y(T), 120, '#a99cf0', 0.35 * capA());
  c.save();
  c.globalAlpha = capA();
  c.fillStyle = '#0d0a1ecc';
  c.beginPath();
  c.roundRect(x - 26, y0 - 26, 52, y1 - y0 + 60, 26);
  c.fill();
  c.fillStyle = grad(x, Y(T), 0, y1 - Y(T) + 40, ['#e9e6ff', '#a99cf0', '#6d5fc4']);
  c.fillRect(x - 12, Y(T), 24, y1 - Y(T) + 30);
  sphere(x, y1 + 46, 40, ['#ffffff', '#c9c4ff', '#6d5fc4', '#2a2160']);
  c.restore();
  c.save();
  c.globalAlpha = 0.75 * ease(t, 0.3, 1) * capA();
  c.fillStyle = '#0d0a1e';
  c.beginPath();
  c.roundRect(x - 190, y0 - 30, 150, y1 - y0 + 70, 18);
  c.fill();
  c.restore();
  for (const v of [0, -100, -130, -200]) {
    line([[x - 40, Y(v)], [x - 26, Y(v)]], '#fff4eac0', 2);
    lab(v === 0 ? '0 °C' : '−' + -v + ' °C', x - 52, Y(v) + 7, ease(t, 0.3, 1) * (v === -130 ? Math.max(0.5, k) : 0.8), v === -130 ? 24 : 18, v === -130 ? ink : muted, 'right');
  }
  caption(t, 'Even at noon: about −130 °C (≈ 140 K) at the warmest', 'chaos terrain · Galileo · NASA/JPL', 0.5);
}
function solidIce(t: number, g: number) {
  night(g, 0.3, 120, 17);
  tag();
  const x = 700,
    y = 380,
    R = 270;
  eGlobe(x, y, R, { lon: lonFacing(150) + g * 0.03 });
  const open = ease(t, 0.2, 1.8);
  wedge(
    x,
    y,
    R,
    [
      { f: 1, colors: ['#ffffff', '#e4e2ff', '#bdb8f0'] },
      { f: 0.92, colors: ['#d39a7a', '#9a5a52', '#5a2e44'] },
      { f: 0.42, colors: ['#e0d6e6', '#8a7f98', '#3a3450'] },
    ],
    -Math.PI / 2,
    -Math.PI / 2 + (Math.PI / 2) * open,
    open,
  );
  const a = ease(t, 1.2, 2.2);
  arrow(x + 322, y - 194, x + R * 0.72, y - R * 0.62, '#fff4eac0', 2.5);
  lab('water layer', x + 330, y - 200, a, 22, ink);
  lab('frozen solid?', x + 330, y - 172, a, 18, muted);
  lab('rock', x + R * 0.62, y - R * 0.18, a, 18, ink, 'center');
  lab('By every simple rule:', 104, 300, ease(t, 0.2, 1.2), 24, muted);
  lab('ice all the way', 104, 350, on(t, 'ice all the way', 1), 40, ink, 'left', 'title');
  lab('down', 104, 400, on(t, 'ice all the way', 1), 40, ink, 'left', 'title');
}
function voyagerPath(t: number, g: number) {
  night(g, 0.3, 140, 9);
  tag();
  const cx = 520,
    cy = 390,
    sq = 0.36;
  const orb = [130, 205, 320, 470];
  for (const r of orb) {
    c.beginPath();
    c.ellipse(cx, cy, r, r * sq, 0, 0, tau);
    c.strokeStyle = '#a99cf044';
    c.lineWidth = 2;
    c.stroke();
  }
  jup(cx, cy, 76, g);
  orb.forEach((r, i) => {
    const a = g * 0.9 * Math.pow(130 / r, 1.5) + i * 1.9;
    const x = cx + r * Math.cos(a),
      y = cy + r * sq * Math.sin(a);
    if (i === 1) eGlobe(x, y, 13, { glow: 0.6 });
    else sphere(x, y, i === 0 ? 11 : 15, i === 0 ? io : ['#ffffff', '#cfc6e0', '#6a6080', '#1a1630']);
  });
  const k = ease(t, 0.1, 3.3);
  const pts = Array.from({ length: 81 }, (_, i) => {
    const u = i / 80;
    return [mix(-60, 1340, u), 120 + 470 * u * u * 0.9 - 120 * Math.sin(u * Math.PI)] as [number, number];
  });
  const n = Math.max(2, Math.round(80 * k));
  line(pts.slice(0, n), '#fff4eae0', 3);
  const [hx, hy] = pts[n - 1];
  craft('voyager', hx, hy, 0.45, 0.4);
  lab('Voyager 2', hx + 30, hy - 40, ease(t, 0.5, 1.4), 22, ink);
  lab('July 1979 · only passing through', 104, 636, ease(t, 0.8, 1.8), 22, muted);
}

// ── 03 ────────────────────────────────────────────────────────────────────
const voyagerPhoto = photo('voyager', 0.62, 0.5, 'July 1979: Voyager 2 flies past', 'Europa from Voyager 2 · 9 July 1979 · NASA/JPL', 1.02, 0.02);
const linesTrace = photo('voyager', 0.75, 0.62, 'Bright, smooth — and wrapped in dark lines', 'Voyager 2 · NASA/JPL', 1.28, 0.03, (t, _g, pt) => {
  void pt;
  lab('thousands of km long', 104, 150, on(t, 'thousands of kilometres', 1), 26, ink, 'left', 'title');
});
const egg = Array.from({ length: 16 }, (_, i) => {
  let x = (hash(i * 3) - 0.5) * 300,
    y = (hash(i * 3 + 1) - 0.5) * 420,
    a = hash(i * 3 + 2) * tau;
  return Array.from({ length: 26 }, (_, j) => {
    a += (hash(i * 50 + j) - 0.5) * 0.9;
    x += Math.cos(a) * 22;
    y += Math.sin(a) * 22;
    return [x, y] as [number, number];
  });
});
function crackedEgg(t: number, g: number) {
  night(g, 0.4, 100, 19);
  tag('schematic');
  const x = 640,
    y = 372,
    rx = 238,
    ry = 300;
  lensGlow(x, y, 420, '#6d5fc4', 0.3);
  const gr = c.createRadialGradient(x - 90, y - 120, 20, x, y, ry * 1.05);
  gr.addColorStop(0, '#fff8f0');
  gr.addColorStop(0.45, '#e6d6e8');
  gr.addColorStop(0.85, '#7a6cb0');
  gr.addColorStop(1, '#2a2050');
  c.save();
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fillStyle = gr;
  c.fill();
  c.clip();
  const grow = ease(t, 0.2, 2.4),
    glue = ease(t, 1.6, 3.2);
  for (const pts of egg) {
    const n = Math.max(2, Math.round(pts.length * grow));
    const p = pts.slice(0, n).map(([a, b]) => [x + a, y + b] as [number, number]);
    line(p, '#2a1430e0', 9);
    if (glue > 0) {
      line(p.map(([a, b]) => [a + 4, b - 3] as [number, number]), `rgba(255,217,201,${0.9 * glue})`, 3);
      line(p.map(([a, b]) => [a - 4, b + 3] as [number, number]), `rgba(240,135,143,${0.9 * glue})`, 3);
    }
  }
  c.restore();
  lab('a giant egg, cracked', 104, 590, ease(t, 0.3, 1.2), 28, ink, 'left', 'title');
  lab('and glued back together', 104, 636, ease(t, 1.6, 2.5), 22, muted);
}
function craterCompare(t: number, g: number) {
  night(g, 0.3, 110, 23);
  tag();
  globe('moon', 340, 370, 220, { lon: 2.2 + g * 0.02, light: [-0.75, 0.3, 0.6] });
  const ex = 940,
    ey = 370,
    R = 220;
  eGlobe(ex, ey, R, { lon: lonFacing(210) + g * 0.03 });
  lab('our Moon: craters everywhere', 340, 620, on(t, 'our moon is covered', 1), 22, ink, 'center');
  lab('Europa: almost none', ex, 620, on(t, 'europa had almost', 1) * (1 - on(t, 'and on the scale', 0.6)), 22, ink, 'center');
  const w = on(t, 'something had been wiping', 3.5);
  if (w > 0 && w < 1) {
    c.save();
    c.beginPath();
    c.arc(ex, ey, R, 0, tau);
    c.clip();
    const bx = mix(ex - R - 80, ex + R + 80, w);
    c.fillStyle = grad(bx - 90, 0, 180, 0, ['#fff4ea00', '#fff4ea70', '#fff4ea00']);
    c.fillRect(bx - 90, ey - R, 180, 2 * R);
    c.restore();
  }
  lab('wiped clean — recently', ex, 620, on(t, 'and on the scale', 1), 24, coral, 'center');
  lab('What was missing?', 104, 130, ease(t, 0.2, 1), 30, ink, 'left', 'title');
}

// ── 04 ────────────────────────────────────────────────────────────────────
function resonance(t: number, g: number) {
  night(g, 0.35, 140, 11);
  tag(undefined, ease(t, 2, 3));
  const intro = ease(t, 1.6, 3.4),
    cx = 640,
    cy = 340,
    sq = 0.36;
  const radii = [170, 265, 415];
  const tm = Math.max(0, t - 2.2),
    w = tau / 9;
  const ang = [4, 2, 1].map((k) => -Math.PI / 2 + w * k * tm);
  radii.forEach((r, i) => {
    c.beginPath();
    c.ellipse(cx, cy, r, r * sq, 0, 0, tau);
    c.strokeStyle = `rgba(169,156,240,${0.3 * intro})`;
    c.lineWidth = 2;
    c.stroke();
    // trail
    const a1 = ang[i];
    const trail = Array.from({ length: 30 }, (_, j) => {
      const a = a1 - (j / 29) * 1.1;
      return [cx + r * Math.cos(a), cy + r * sq * Math.sin(a)] as [number, number];
    });
    c.globalAlpha = intro;
    line(trail, i === 1 ? '#fff4ea90' : '#c9b6ff70', 3);
    c.globalAlpha = 1;
  });
  jup(cx, cy, mix(230, 70, intro), g);
  if (intro > 0.01) {
    c.globalAlpha = intro;
    const pos = radii.map((r, i) => [cx + r * Math.cos(ang[i]), cy + r * sq * Math.sin(ang[i])]);
    sphere(pos[0][0], pos[0][1], 13, io);
    eGlobe(pos[1][0], pos[1][1], 17, { glow: 0.8 });
    sphere(pos[2][0], pos[2][1], 21, ['#ffffff', '#d6cbe0', '#6a6080', '#1a1630']);
    c.globalAlpha = 1;
    lab('Io', pos[0][0], pos[0][1] - 24, intro, 18, muted, 'center');
    lab('Europa', pos[1][0], pos[1][1] - 28, intro, 20, ink, 'center');
    lab('Ganymede', pos[2][0], pos[2][1] - 32, intro, 18, muted, 'center');
    lab('one orbit every 3.5 days', pos[1][0], pos[1][1] + 46, on(t, 'every three and a', 1) * (1 - on(t, 'locked in a', 1)), 18, ink, 'center');
  }
  lab('Ganymede ×1', 340, 620, on(t, 'for every orbit', 0.8), 30, ink, 'center', 'title');
  lab('Europa ×2', 640, 620, on(t, 'europa makes two', 0.8), 30, ink, 'center', 'title');
  lab('Io ×4', 940, 620, on(t, 'and io makes four', 0.8), 30, ink, 'center', 'title');
  lab('locked in a rhythm', 104, 150, on(t, 'locked in a', 1), 22, muted, 'left', 'caps');
}
function tidalFlex(t: number, g: number) {
  night(g, 0.35, 100, 27);
  tag('schematic · exaggerated');
  const ox = 360,
    oy = 380,
    a = 230,
    b = 168,
    e = Math.sqrt(1 - (b * b) / (a * a)),
    fx = ox - a * e;
  c.beginPath();
  c.ellipse(ox, oy, a, b, 0, 0, tau);
  c.strokeStyle = '#a99cf066';
  c.lineWidth = 2;
  c.stroke();
  jup(fx, oy, 52, g);
  // Kepler: mean anomaly → eccentric anomaly
  const M = (g * tau) / 6;
  let E = M;
  for (let i = 0; i < 6; i++) E = M + e * Math.sin(E);
  const ex = ox + a * Math.cos(E),
    ey = oy + b * Math.sin(E);
  const d = Math.hypot(ex - fx, ey - oy),
    dmin = a * (1 - e);
  const s = Math.pow(dmin / d, 2.2);
  eGlobe(ex, ey, 15, { glow: 0.8 });
  line([[fx, oy], [ex, ey]], `rgba(240,135,143,${0.25 + 0.5 * s})`, 1.5 + 3 * s);
  lab('closest: squeezed hardest', fx - 30, oy + b + 10, on(t, 'squeezes the moon', 1), 18, ink, 'left');
  lab('farther: relaxes', ox + a - 60, oy - b - 18, on(t, 'relaxes', 1), 18, muted, 'left');
  // the moon itself, flexing
  const big = 190,
    bx = 950,
    by = 370,
    st = 0.025 + 0.13 * s;
  const dir = Math.atan2(ey - oy, ex - fx);
  c.save();
  c.translate(bx, by);
  c.rotate(dir);
  c.scale(1 + st, 1 - st * 0.5);
  c.rotate(-dir);
  eGlobe(0, 0, big, { lon: lonFacing(0) + 0.3 });
  c.restore();
  const heat = on(t, 'that flexing over', 1.5);
  if (heat > 0) lensGlow(bx, by, big * (0.7 + 0.25 * s), '#f0878f', heat * (0.35 + 0.4 * s));
  const ux = Math.cos(dir),
    uy = Math.sin(dir),
    L = 40 + 90 * s;
  arrow(bx + ux * (big + 10), by + uy * (big + 10), bx + ux * (big + 10 + L), by + uy * (big + 10 + L), '#f0878fd0', 4);
  arrow(bx - ux * (big + 10), by - uy * (big + 10), bx - ux * (big + 10 + L), by - uy * (big + 10 + L), '#f0878fd0', 4);
  lab('the orbit stays slightly stretched', 104, 150, ease(t, 0.3, 1.2), 22, muted);
  lab('flexing → heat inside', bx, 636, heat, 26, coral, 'center', 'title');
}
const ioPhoto = photo('jupiterVoy', 0.2, 0.44, 'Io: flexed into the most volcanic world known', 'Io over Jupiter · Voyager 1, 13 Feb 1979 · NASA/JPL', 1.35, 0.03, (t, _g, pt) => {
  const [x, y] = pt(0.17, 0.44);
  ringAt(x, y, 46, ease(t, 0.4, 1.4));
  lab('Io', x + 58, y + 8, ease(t, 0.6, 1.5), 26, ink);
});
function gentler(t: number, g: number) {
  night(g, 0.4, 100, 29);
  tag();
  const p1 = 0.06 * Math.sin(g * 3),
    p2 = 0.018 * Math.sin(g * 3);
  c.save();
  c.translate(360, 350);
  c.scale(1 + p1, 1 - p1 / 2);
  lensGlow(0, 0, 230, '#f0878f', 0.35);
  sphere(0, 0, 165, io, -0.45, -0.4);
  c.restore();
  for (let i = 0; i < 18; i++) {
    const a = -2.6 + (i % 6) * 0.35,
      u = (hash(i) + g * 0.3) % 1;
    const x = 360 + Math.cos(a) * (170 + 70 * u),
      y = 350 + Math.sin(a) * (170 + 70 * u);
    c.globalAlpha = (1 - u) * 0.8;
    dot(x, y, 4 + 4 * u, '#ffd9c9');
  }
  c.globalAlpha = 1;
  c.save();
  c.translate(930, 350);
  c.scale(1 + p2, 1 - p2 / 2);
  eGlobe(0, 0, 165, { lon: lonFacing(40) });
  c.restore();
  arrow(130, 350, 130 - 60 - 600 * Math.abs(p1), 350, '#f0878fd0', 5);
  arrow(590, 350, 590 + 60 + 600 * Math.abs(p1), 350, '#f0878fd0', 5);
  arrow(745, 350, 745 - 30 - 600 * Math.abs(p2), 350, '#f0878f90', 3);
  arrow(1115, 350, 1115 + 30 + 600 * Math.abs(p2), 350, '#f0878f90', 3);
  lab('Io: flexed hard', 360, 600, ease(t, 0, 0.8), 26, ink, 'center', 'title');
  lab('Europa: a gentler version', 930, 600, ease(t, 0.3, 1.1), 26, ink, 'center', 'title');
}

// ── 05 ────────────────────────────────────────────────────────────────────
const galileoArrive = photo('galileoBay', 0.5, 0.42, '1995: Galileo arrives at Jupiter', 'Galileo in Atlantis’s payload bay before release · Oct 1989 · NASA', 1.03, 0.02);
const ridgesPhoto = photo('ridgesSru', 0.5, 0.5, 'Ridges that run in pairs across the plains', 'double ridges · Juno star-tracker camera, 2022 · NASA/JPL-Caltech/SwRI', 1.03, 0.02);
const chaosPhoto = photo('chaos', 0.5, 0.42, 'Chaos terrain: the crust broken into blocks', 'Conamara region · Galileo · NASA/JPL', 1.12, 0.02);
const raftsPhoto = photo('rafts', 0.45, 0.5, 'Conamara Chaos: slabs several km across', 'Galileo · NASA/JPL/University of Arizona', 1.15, 0.025, (t, g, pt) => {
  const k = on(t, 'have drifted and', 1.2);
  for (const [px, py] of [
    [0.33, 0.42],
    [0.6, 0.6],
  ]) {
    const [x, y] = pt(px, py);
    if (k <= 0) continue;
    c.save();
    c.globalAlpha = k * capA();
    c.beginPath();
    c.arc(x, y, 70, -2.4, -2.4 + 4.2 * k);
    c.strokeStyle = '#fff4ea';
    c.lineWidth = 3.5;
    c.stroke();
    const a = -2.4 + 4.2 * k;
    arrow(x + 70 * Math.cos(a - 0.2), y + 70 * Math.sin(a - 0.2), x + 70 * Math.cos(a), y + 70 * Math.sin(a), '#fff4ea', 3.5);
    c.restore();
  }
  lab('drifted and rotated', 104, 150, k, 24, ink, 'left', 'title');
  void g;
});
const seaIce = photo('seaIce', 0.5, 0.5, 'On Earth, sea ice breaks up like this when it floats on water', 'refrozen lead, Bellingshausen Sea, Antarctica · NASA/George Hale', 1.04, 0.02, (t) => {
  c.fillStyle = grad(0, 0, 0, 260, ['#0d0a1ed8', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 300);
  lab('suggestive — not proof', 640, 160, on(t, 'the pictures were', 1), 36, coral, 'center', 'title');
});

// ── 06 ────────────────────────────────────────────────────────────────────
function chainMag(t: number, g: number) {
  night(g, 0.3, 100, 37);
  tag();
  eGlobe(640, 380, 300, { lon: lonFacing(230) + g * 0.02, a: 0.3, gain: 0.9 });
  chain(
    [
      { name: 'cracks & chaos', a: 1, dim: 1, note: 'suggestive' },
      { name: 'magnetometer', a: ease(t, 0.5, 1.6), glow: ease(t, 1, 2.4), edge: false },
    ],
    640,
    350,
    330,
    g,
  );
  lab('The first real link', 640, 150, ease(t, 0.2, 1.1), 32, ink, 'center', 'title');
}
function galileoCraft(t: number, g: number) {
  night(g, 0.3, 120, 21);
  tag('schematic');
  const boom = ease(t, 1.5, 3.4);
  c.save();
  c.translate(420, 400);
  c.rotate(0.05 * Math.sin(g * 0.3));
  craft('galileo', 0, 0, 2.4, 0, 1, 0);
  // the long magnetometer boom
  const bx = 34 + 640 * boom,
    by = -24 - 110 * boom;
  line([[34, -24], [bx, by]], '#e8e0ff', 4);
  for (let i = 1; i < 12; i++) {
    const u = i / 12;
    if (u > boom) break;
    line([[mix(34, bx, u / boom) - 5, mix(-24, by, u / boom) - 6], [mix(34, bx, u / boom) + 5, mix(-24, by, u / boom) + 6]], '#c9b6ff', 2);
  }
  if (boom > 0.2) {
    lensGlow(bx, by, 90, '#ffe1cf', 0.6 * boom);
    c.beginPath();
    c.arc(bx, by, 40, 0, tau);
    c.fillStyle = '#0d0a1ed0';
    c.fill();
    c.strokeStyle = '#fff4ea';
    c.lineWidth = 3;
    c.stroke();
    const a = -1.2 + 0.25 * Math.sin(g * 2.3);
    arrow(bx - Math.cos(a) * 26, by - Math.sin(a) * 26, bx + Math.cos(a) * 30, by + Math.sin(a) * 30, coral, 4);
  }
  c.restore();
  lab('Galileo', 104, 150, ease(t, 0.2, 1), 22, muted, 'left', 'caps');
  lab('a magnetometer: a sensitive compass', 104, 590, ease(t, 0.3, 1.2), 26, ink);
  lab('on a long boom, away from the spacecraft', 104, 636, on(t, 'on a long boom', 1), 22, muted);
}
function fieldLines(cx: number, cy: number, r: number, tilt: number, Ls: number[], color: string, a = 1) {
  c.save();
  c.globalAlpha *= a;
  c.translate(cx, cy);
  c.rotate(tilt);
  for (const L of Ls)
    for (const side of [1, -1]) {
      const pts = Array.from({ length: 61 }, (_, i) => {
        const th = 0.12 + (i / 60) * (Math.PI - 0.24),
          rr = L * r * Math.sin(th) ** 2;
        return [side * rr * Math.sin(th), -rr * Math.cos(th)] as [number, number];
      });
      line(pts, color, 2);
    }
  c.restore();
}
function tiltedField(t: number, g: number) {
  night(g, 0.3, 100, 31);
  tag();
  const jx = 360,
    jy = 370,
    jr = 100,
    ph = (g * tau) / 7,
    tilt = 0.17 * Math.sin(ph);
  fieldLines(jx, jy, jr, tilt, [1.6, 2.3, 3.2, 4.4, 6.2], '#a99cf060');
  jup(jx, jy, jr, g * 3);
  c.save();
  c.translate(jx, jy);
  c.rotate(tilt);
  c.setLineDash([8, 8]);
  line([[0, -jr - 90], [0, jr + 90]], '#fff4ea90', 2);
  c.restore();
  lab('magnetic axis tilted ≈ 10°', jx, jy + jr + 130, on(t, 'and it is tilted', 1), 18, ink, 'center');
  const ex = 1000,
    ey = 370;
  eGlobe(ex, ey, 56, { lon: lonFacing(0) });
  const sw = Math.sin(ph) * 0.75;
  const ax = Math.sin(sw) * 120,
    ay = Math.cos(sw) * 120;
  arrow(ex - ax * 0.15 - 140, ey + ay * 0.5 - 60, ex - ax * 0.15 - 140 - ax * 0.9, ey - 60 + ay * 0.5 - ay, coral, 5);
  lab('Jupiter’s field at Europa', ex - 140, ey + 120, on(t, 'the field that washes', 1), 20, ink, 'center');
  lab('swings back and forth', ex - 140, ey + 150, on(t, 'the field that washes', 1), 18, muted, 'center');
  lab('about every 11 hours', 104, 636, on(t, 'every 11 hours', 1), 26, ink, 'left', 'title');
  lab('Jupiter’s magnetic field is enormous', 104, 150, ease(t, 0.2, 1), 22, muted);
}
function disturbance(t: number, g: number) {
  // r4: no invented magnetometer trace. Galileo leaves a trail of field-direction readings along its path;
  // near Europa they bend. Clearly schematic (direction only, not data).
  night(g, 0.3, 80, 41);
  tag('schematic: field direction, not data');
  const ex = 640,
    ey = 250;
  eGlobe(ex, ey, 120, { lon: lonFacing(100) + g * 0.03 });
  const pathY = (x: number) => 450 - 50 * Math.exp(-(((x - ex) / 260) ** 2));
  const u = ease(t, 0.1, 4.6);
  const cx = mix(150, 1130, u);
  c.setLineDash([6, 10]);
  const pts: [number, number][] = [];
  for (let x = 150; x <= 1130; x += 20) pts.push([x, pathY(x)]);
  line(pts, `rgba(255,244,234,${0.3 * ease(t, 0, 0.8)})`, 2);
  c.setLineDash([]);
  const blip = on(t, 'picked up a disturbance', 1.5);
  for (let x = 170; x < cx - 30; x += 58) {
    const w = Math.exp(-(((x - ex) / 130) ** 2)),
      bend = blip * w * (0.95 + 0.08 * Math.sin(g * 2 + x * 0.05)),
      y = pathY(x) + 52,
      ang = -bend * 1.1,
      L = 22;
    const col = w * blip > 0.3 ? coral : '#fff4ea';
    c.save();
    c.globalAlpha = Math.min(1, (cx - 30 - x) / 60) * capA();
    arrow(x - L * Math.cos(ang), y - L * Math.sin(ang), x + L * Math.cos(ang), y + L * Math.sin(ang), col, 3.5);
    c.restore();
  }
  craft('galileo', cx, pathY(cx), 0.45, 0.2);
  lab('field direction along Galileo’s path', 104, 572, ease(t, 0.3, 1.1), 18, muted, 'left', 'caps');
  lab('a disturbance', ex, 526, blip, 26, coral, 'center', 'title');
  lab('as if Europa had a field of its own', 104, 636, on(t, 'as if europa had', 1), 22, ink);
}

// ── 07 ────────────────────────────────────────────────────────────────────
function europaField(x: number, y: number, R: number, g: number, kind: 'permanent' | 'induced', m: number, a: number) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  fieldLines(x, y, R, m < 0 ? Math.PI : 0, [1.35, 1.85, 2.5], kind === 'permanent' ? '#c9b6ffa0' : `rgba(255,217,201,${0.25 + 0.6 * Math.abs(m)})`, kind === 'permanent' ? 1 : Math.abs(m));
  eGlobe(x, y, R, { lon: lonFacing(kind === 'permanent' ? 90 : 300) + g * 0.03 });
  if (kind === 'permanent') lensGlow(x, y, R * 0.55, '#f0878f', 0.55);
  else {
    c.beginPath();
    c.arc(x, y, R * 0.97, 0, tau);
    c.strokeStyle = `rgba(255,225,207,${0.5 + 0.3 * Math.sin(g * 3)})`;
    c.lineWidth = 5;
    c.stroke();
  }
  const s = kind === 'permanent' ? 1 : Math.sign(m) || 1;
  arrow(x, y + s * R * 0.75, x, y - s * R * 0.75, '#fff4ea', 5);
  c.restore();
}
function twoWays(t: number, g: number) {
  night(g, 0.3, 100, 43);
  tag();
  lab('Two ways to explain it', 640, 130, ease(t, 0.1, 1), 30, ink, 'center', 'title');
  const m = Math.sin((g * tau) / 6);
  europaField(330, 350, 125, g, 'permanent', 1, on(t, 'europa might have', 1));
  europaField(950, 350, 125, g, 'induced', m, on(t, 'or a layer that', 1));
  lab('1 · its own permanent field', 330, 590, on(t, 'europa might have', 1), 24, ink, 'center');
  lab('generated deep inside, like Earth’s', 330, 630, on(t, 'generated deep inside', 1), 18, muted, 'center');
  lab('2 · a conducting layer', 950, 590, on(t, 'or a layer that', 1), 24, ink, 'center');
  lab('its field follows Jupiter’s', 950, 630, on(t, 'producing an induced', 1), 18, muted, 'center');
}
function flipPredict(t: number, g: number) {
  night(g, 0.3, 100, 47);
  tag();
  lab('Opposite predictions', 640, 120, ease(t, 0.1, 1), 30, ink, 'center', 'title');
  const ph = (g * tau) / 6,
    m = Math.tanh(4 * Math.sin(ph));
  europaField(330, 270, 95, g, 'permanent', 1, 1);
  europaField(950, 270, 95, g, 'induced', -m, 1);
  // Jupiter's field at Europa, shared
  arrow(640, 270 - 60 * m, 640, 270 + 60 * m, coral, 6);
  lab('Jupiter’s field', 640, 370, 1, 18, coral, 'center');
  // traces
  const x0 = 180,
    x1 = 1100;
  const tr = (y: number, f: (u: number) => number, col: string, name: string, a: number) => {
    if (a <= 0.01) return;
    c.globalAlpha = a;
    line(Array.from({ length: 200 }, (_, i) => [mix(x0, x1, i / 199), y - 26 * f(i / 199)] as [number, number]), col, 3);
    c.globalAlpha = 1;
    lab(name, x0 - 12, y + 6, a, 18, col === coral ? coral : muted, 'right');
  };
  const J = (u: number) => Math.tanh(4 * Math.sin(ph - (1 - u) * 6));
  tr(450, J, coral, 'Jupiter', 1);
  tr(530, () => 1, '#c9b6ff', 'permanent', on(t, 'a permanent field keeps', 1));
  tr(610, (u) => -J(u), '#ffd9c9', 'induced', on(t, 'an induced one must', 1));
  lab('keeps its direction', 330, 400, on(t, 'a permanent field keeps', 1), 20, ink, 'center');
  lab('must flip', 950, 400, on(t, 'an induced one must', 1), 20, ink, 'center');
}
function galColorPhoto(t: number, g: number) {
  night(g, 0.2, 60, 49);
  framed(P.galColor, 640, 300, 1100, 520, 1.0 + 0.015 * t, 0.5, 0.5);
  caption(t, 'Kivelson’s team waited for the right flyby', 'Europa in natural and enhanced colour · Galileo · NASA/JPL/DLR');
}

// ── 08 ────────────────────────────────────────────────────────────────────
function flyby2000(t: number, g: number) {
  night(g, 0.3, 110, 53);
  tag('schematic · altitude to scale');
  const x = 520,
    y = 400,
    R = 230,
    alt = (351 / 1561) * R;
  eGlobe(x, y, R, { lon: lonFacing(170) + g * 0.02 });
  const pts = Array.from({ length: 101 }, (_, i) => {
    const s = i / 50 - 1,
      a = -1.15 + 0.95 * s,
      rr = R + alt + 380 * s * s;
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr] as [number, number];
  });
  c.setLineDash([8, 10]);
  line(pts, '#fff4ea50', 2);
  c.setLineDash([]);
  const k = ease(t, 0.2, 5.5),
    n = Math.max(2, Math.round(100 * k));
  line(pts.slice(0, n), '#fff4eae0', 3);
  craft('galileo', pts[n - 1][0], pts[n - 1][1], 0.42, 0.6);
  const ca = on(t, '351 kilometres', 1);
  const cxp = x + Math.cos(-1.15) * R,
    cyp = y + Math.sin(-1.15) * R;
  line([[cxp, cyp], [x + Math.cos(-1.15) * (R + alt), y + Math.sin(-1.15) * (R + alt)]], `rgba(240,135,143,${ca})`, 3);
  lab('351 km', cxp + 40, cyp - 50, ca, 30, ink, 'left', 'title');
  lab('3 January 2000', W - 104, 190, ease(t, 0.2, 1.1), 40, ink, 'right', 'title');
  lab('Galileo’s closest pass', W - 104, 230, ease(t, 0.6, 1.5), 20, muted, 'right');
}
function compass(cx: number, cy: number, r: number, ang: number, a = 1) {
  c.save();
  c.globalAlpha *= a;
  lensGlow(cx, cy, r * 1.4, '#6d5fc4', 0.35);
  const face = c.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 10, cx, cy, r);
  face.addColorStop(0, '#2a2160');
  face.addColorStop(1, '#100c26');
  c.fillStyle = face;
  c.beginPath();
  c.arc(cx, cy, r, 0, tau);
  c.fill();
  c.strokeStyle = '#c9b6ff';
  c.lineWidth = 5;
  c.stroke();
  for (let i = 0; i < 36; i++) {
    const q = (i / 36) * tau,
      l = i % 9 === 0 ? 22 : 10;
    line([[cx + Math.cos(q) * (r - 6), cy + Math.sin(q) * (r - 6)], [cx + Math.cos(q) * (r - 6 - l), cy + Math.sin(q) * (r - 6 - l)]], '#c9b6ff90', 2);
  }
  c.translate(cx, cy);
  c.rotate(ang);
  c.fillStyle = grad(0, -r * 0.8, 0, r * 0.8, ['#ffe1cf', coral, '#7a2f4a']);
  c.beginPath();
  c.moveTo(0, -r * 0.8);
  c.lineTo(14, 0);
  c.lineTo(0, 10);
  c.lineTo(-14, 0);
  c.fill();
  c.fillStyle = grad(0, 0, 0, r * 0.8, ['#c9b6ff', '#4b3f9a']);
  c.beginPath();
  c.moveTo(0, r * 0.8);
  c.lineTo(14, 0);
  c.lineTo(-14, 0);
  c.fill();
  sphere(0, 0, 12, ['#ffffff', '#c9b6ff', '#4b3f9a', '#1a1630']);
  c.restore();
}
function compassFlip(t: number, g: number) {
  night(g, 0.3, 100, 57);
  tag();
  const f = on(t, 'had flipped', 1.4),
    spring = f < 1 ? f : 1 + 0.06 * Math.sin((t - cue('had flipped')) * 8) * Math.exp(-(t - cue('had flipped') - 1.4) * 2);
  const rows: [number, string, number, number][] = [
    [250, 'earlier passes', 1, 1],
    [450, '3 January 2000', -1, ease(t, 0.3, 1.2)],
  ];
  for (const [y, name, s, a] of rows) {
    lab(name, 104, y - 50, a, 20, muted, 'left', 'caps');
    c.globalAlpha = a;
    arrow(140 + (s < 0 ? 200 : 0), y, 140 + (s < 0 ? 0 : 200), y, coral, 6);
    const shown = y === 250 ? 1 : f;
    c.globalAlpha = a * shown;
    arrow(400 + (s < 0 ? 0 : 200), y, 400 + (s < 0 ? 200 : 0), y, '#fff4ea', 6);
    c.globalAlpha = 1;
    lab('Jupiter', 240, y + 44, a, 18, coral, 'center');
    lab('Europa', 500, y + 44, a * shown, 18, ink, 'center');
  }
  compass(920, 360, 220, Math.PI / 2 + Math.PI * spring + 0.03 * Math.sin(g * 2));
  lab('Jupiter’s field: reversed', 920, 630, ease(t, 0.3, 1.2) * (1 - f), 24, coral, 'center');
  lab('Europa’s field flipped too', 920, 630, f, 26, ink, 'center', 'title');
  lab('just as an induced field should', 104, 636, on(t, 'just as an induced', 1), 20, muted);
}
// r4: a 3.5 s flash-forward inside the cold open — the 2000 compass flip, under "a magnetic field that flipped".
function flashFlip(t: number, g: number) {
  night(g, 0.3, 100, 58);
  tag('flash-forward · schematic');
  const f = on(t, 'field that flipped', 0.8),
    m = 1 - 2 * f;
  europaField(450, 330, 140, g, 'induced', m, ease(t, 0, 0.5));
  compass(1050, 330, 130, Math.PI / 2 + Math.PI * f + 0.03 * Math.sin(g * 2), ease(t, 0, 0.5));
  lab('Galileo · 3 January 2000', 104, 150, ease(t, 0.1, 0.7), 18, muted, 'left', 'caps');
  lab('Europa’s field flipped with Jupiter’s', 1050, 510, f, 22, ink, 'center');
  const row: [string, number, number][] = [
    ['magnetic flip', 104, ease(t, 0, 0.4)],
    ['cracks', 300, on(t, 'cracks', 0.4)],
  ];
  for (const [w, x, a] of row) {
    if (a <= 0.01) continue;
    c.save();
    c.globalAlpha = a * capA();
    c.beginPath();
    c.arc(x + 13, 582, 13, 0, tau);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.stroke();
    c.restore();
    lab(w, x + 36, 590, a, 21, ink);
  }
  lab('the 2000 magnetometer result, told later in this film · schematic', 104, 636, ease(t, 0.3, 1), 18, muted);
}
function conductors(t: number, g: number) {
  night(g, 0.25, 80, 59);
  tag();
  const items: [string, string, number][] = [
    ['ice', 'ice does not', 250],
    ['dry rock', 'neither does dry', 640],
    ['salty water', 'salty water does', 1030],
  ];
  items.forEach(([name, p, x], i) => {
    const a = i === 0 ? ease(t, 0, 0.8) : on(t, p, 0.8),
      lit = i === 2 ? on(t, p, 1) : 0;
    const ghost = ease(t, 0, 0.8) * (1 - a);
    if (ghost > 0.01) {
      c.save();
      c.globalAlpha = 0.45 * ghost * capA();
      c.setLineDash([8, 8]);
      c.strokeStyle = '#c9b6ff';
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(x - 140, 310, 280, 210, 24);
      c.stroke();
      c.beginPath();
      c.arc(x, 200, 34, 0, tau);
      c.stroke();
      c.setLineDash([]);
      c.restore();
      lab(name, x, 580, 0.4 * ghost, 26, muted, 'center', 'title');
    }
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha = a;
    const y = 400;
    c.fillStyle = '#0d0a1e';
    c.beginPath();
    c.roundRect(x - 140, y - 90, 280, 210, 24);
    c.fill();
    if (i === 0)
      for (let k = 0; k < 9; k++) {
        const bx = x - 105 + (k % 3) * 72,
          by = y - 60 + Math.floor(k / 3) * 58;
        c.fillStyle = grad(bx, by, 60, 50, ['#ffffff', '#d9d4ff', '#8f86d0']);
        c.beginPath();
        c.roundRect(bx, by, 62, 52, 8);
        c.fill();
      }
    else if (i === 1)
      for (let k = 0; k < 14; k++) {
        const bx = x - 110 + hash(k + 7) * 200,
          by = y - 60 + hash(k + 17) * 150;
        sphere(bx + 16, by + 12, 20 + 10 * hash(k), ['#e0b49a', '#a0645a', '#5a2e44', '#2a1428']);
      }
    else {
      c.fillStyle = grad(x, y - 70, 0, 180, ['#8fa4ff', '#3b4fb0', '#1a1f60']);
      c.beginPath();
      c.roundRect(x - 125, y - 70, 250, 175, 18);
      c.fill();
      for (let k = 0; k < 22; k++) dot(x - 110 + hash(k + 30) * 220, y - 55 + ((hash(k + 40) * 150 + g * 12 * (k % 2 ? 1 : -1)) % 150 + 150) % 150, 5, k % 2 ? '#ffd9c9' : '#e9e6ff');
    }
    // circuit and bulb
    line([[x - 90, y - 90], [x - 90, y - 190], [x - 30, y - 190]], '#c9b6ff', 3);
    line([[x + 90, y - 90], [x + 90, y - 190], [x + 30, y - 190]], '#c9b6ff', 3);
    if (lit > 0) {
      lensGlow(x, y - 200, 160, '#ffe1cf', lit);
      for (let k = 0; k < 6; k++) {
        const u = (g * 0.5 + k / 6) % 1;
        const px = u < 0.5 ? x - 90 : x + 90,
          py = y - 90 - 100 * Math.min(1, (u % 0.5) * 4);
        dot(px, py, 4, '#fff4ea');
      }
    }
    sphere(x, y - 200, 34, lit > 0 ? ['#ffffff', '#fff1c8', '#ffd9a8', '#c46d65'] : ['#8a80a8', '#4b4470', '#2a2448', '#120f26']);
    c.restore();
    lab(name, x, 580, a, 26, ink, 'center', 'title');
    lab(i === 2 ? 'conducts ✓' : 'barely conducts ✗', x, 620, a, 20, i === 2 ? ink : muted, 'center');
  });
}
function oceanShell(t: number, g: number) {
  night(g, 0.3, 110, 61);
  tag();
  const x = 500,
    y = 390,
    R = 250;
  eGlobe(x, y, R, { lon: lonFacing(140) + g * 0.025 });
  const open = ease(t, 0.1, 1.6);
  wedge(
    x,
    y,
    R,
    [
      { f: 1, colors: ['#ffffff', '#ece8ff'] },
      { f: 0.985, colors: ['#9fb4ff', '#6d7fe0', '#3b4fb0'] },
      { f: 0.92, colors: ['#d39a7a', '#9a5a52', '#5a2e44'] },
      { f: 0.42, colors: ['#e0d6e6', '#8a7f98', '#3a3450'] },
    ],
    -Math.PI / 2,
    -Math.PI / 2 + (Math.PI / 2) * open,
    open,
  );
  if (open > 0.5) lensGlow(x + R * 0.67, y - R * 0.67, 70, '#9fb4ff', 0.5 * open);
  const a = ease(t, 0.8, 1.8);
  arrow(x + 352, y - 206, x + R * 0.72, y - R * 0.68, '#fff4eac0', 2.5);
  lab('a global layer of salty water', x + 360, y - 200, a, 22, ink);
  lab('within ≈ 200 km of the surface', x + 360, y - 172, a, 18, muted);
  lab('thin ice shell on top', x + 360, y - 132, a, 18, muted);
  lab('rock', x + R * 0.55, y - R * 0.2, a, 18, ink, 'center');
  lab('metal core', x + R * 0.2, y - R * 0.04, a, 18, muted, 'center');
  lab('The best explanation', 104, 112, ease(t, 0.2, 1), 22, muted, 'left', 'caps');
  lab('still indirect evidence', 104, 636, on(t, 'kivelson herself', 1), 26, coral, 'left', 'title');
}

// ── 28 ────────────────────────────────────────────────────────────────────
function chainNow(t: number, g: number) {
  night(g, 0.3, 100, 67);
  tag();
  chain(
    [
      { name: 'cracks & chaos', a: 1, dim: 1 },
      { name: 'magnetometer', a: 1, glow: 0.7 + 0.3 * Math.sin(g * 2), edge: false },
    ],
    640,
    350,
    330,
    g,
  );
  lab('Ocean now — or long ago?', 640, 150, ease(t, 0.2, 1.1), 32, ink, 'center', 'title');
}
/** Thera/Thrace mosaic in a window: full-bleed crops would show its black mosaic edges or upscale it. */
function theraWindow(fx: number, fy: number, head: string, credit: string, extra?: (t: number, pt: (px: number, py: number) => [number, number]) => void) {
  return (t: number, g: number) => {
    night(g, 0.25, 60, 35);
    const z = 1.6 + 0.012 * t;
    framed(P.thera, 640, 320, 960, 420, z, fx, fy);
    extra?.(t, (px, py) => framedPoint(P.thera, 640, 320, 960, 420, z, fx, fy, px, py));
    caption(t, head, credit);
  };
}
const fossilOcean = theraWindow(0.6, 0.4, 'Formed over an ocean since frozen solid?', 'Thrace Macula and its plains · Galileo · NASA/JPL/University of Arizona', (t) => {
  lab('millions of years ago?', 104, 112, on(t, 'millions of years', 1), 26, ink, 'left', 'title');
});
function realTime(t: number, g: number) {
  night(g, 0.3, 90, 71);
  tag();
  const ph = (g * tau) / 5;
  eGlobe(230, 390, 120, { lon: lonFacing(60) + g * 0.03 });
  const m = Math.sin(ph);
  arrow(230, 390 + 90 * m, 230, 390 - 90 * m, '#fff4ea', 5);
  arrow(230 + 150, 250 - 50 * m, 230 + 150, 250 + 50 * m, coral, 5);
  const x0 = 470,
    x1 = 1160;
  const wave = (y: number, s: number, col: string) =>
    line(Array.from({ length: 220 }, (_, i) => {
      const u = i / 219;
      return [mix(x0, x1, u), y - s * 70 * Math.sin(ph - (1 - u) * 9)] as [number, number];
    }), col, 3.5);
  wave(260, -1, coral);
  wave(500, 1, '#fff4ea');
  line([[x1, 160], [x1, 600]], '#fff4ea50', 2);
  dot(x1, 260 + 70 * Math.sin(ph), 8, coral);
  dot(x1, 500 - 70 * Math.sin(ph), 8, '#fff4ea');
  lab('Jupiter’s field at Europa', x0, 170, ease(t, 0.2, 1), 20, coral);
  lab('Europa’s answer', x0, 610, ease(t, 0.6, 1.4), 20, ink);
  lab('A fossil cannot answer', 640, 112 + 20, ease(t, 0.2, 1.1), 30, ink, 'center', 'title');
  lab('— in real time', x0 + 200, 610, on(t, 'answering jupiter', 1), 20, ink);
}
function chainStrong(t: number, g: number) {
  night(g, 0.3, 100, 73);
  tag();
  eGlobe(640, 380, 300, { lon: lonFacing(260) + g * 0.02, a: 0.3, gain: 0.9 });
  chain(
    [
      { name: 'cracks', a: 1, dim: 1 },
      { name: 'chaos', a: 1, dim: 1 },
      { name: 'magnetometer', a: 1, glow: 0.8 + 0.2 * Math.sin(g * 2.4) + on(t, 'it is still', 1) },
    ],
    640,
    340,
    560,
    g,
  );
  lab('the only sign of an ocean now', 640, 150, on(t, 'the magnetometer was', 1), 26, ink, 'center', 'title');
  lab('still the strongest single link', 640, 620, on(t, 'it is still the', 1), 28, ink, 'center', 'title');
}

// ── 09 ────────────────────────────────────────────────────────────────────
/** Real Europa terrain behind a drawn overlay, dimmed so the overlay reads. */
function terrain(key: string, t: number, fx: number, fy: number, zoom: number, dim: number, credit: string) {
  dark();
  framed(P[key], W / 2, H / 2, W + 80, H + 80, zoom + 0.012 * t, fx, fy);
  c.fillStyle = `rgba(13,10,30,${dim})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  void credit;
}
const terrainCredit = (t: number, s: string) => lab(s, 104, 636, ease(t, 0.3, 1.2), 18, muted);
function layersCut(t: number, g: number) {
  terrain('rafts', t, 0.45, 0.5, 1.08, 0.5, '');
  void g;
  tag('schematic · depths to scale');
  const x0 = 140,
    x1 = 930,
    top = 170,
    k = 2.3;
  const Y = (km: number) => top + km * k;
  const reveal = ease(t, 0.1, 1.6);
  c.save();
  c.beginPath();
  c.rect(x0, 0, (x1 - x0) * reveal, H);
  c.clip();
  // rock
  c.fillStyle = grad(0, Y(150), 0, 200, ['#7a4a4a', '#3a1f30']);
  c.fillRect(x0, Y(160), x1 - x0, 40);
  // ocean
  const oc = c.createLinearGradient(0, Y(20), 0, Y(160));
  oc.addColorStop(0, '#6d7fe0');
  oc.addColorStop(1, '#1a1f60');
  c.fillStyle = oc;
  c.fillRect(x0, Y(20), x1 - x0, Y(160) - Y(20));
  for (let i = 0; i < 40; i++) {
    const xx = x0 + hash(i) * (x1 - x0),
      yy = Y(25) + hash(i + 5) * (Y(150) - Y(25));
    lensGlow(xx + 10 * Math.sin(g * 0.4 + i), yy, 30, '#9fb4ff', 0.2);
  }
  // seafloor uncertainty band (ocean 60–150 km deep below the shell)
  c.fillStyle = 'rgba(13,10,30,0.45)';
  c.fillRect(x0, Y(80), x1 - x0, Y(175) - Y(80));
  // ice
  c.fillStyle = grad(0, Y(0), 0, Y(25) - Y(0), ['#ffffff', '#d9d4ff', '#a9a0e8']);
  c.fillRect(x0, Y(0), x1 - x0, Y(15) - Y(0));
  c.fillStyle = 'rgba(217,212,255,0.55)';
  c.fillRect(x0, Y(15), x1 - x0, Y(25) - Y(15));
  c.restore();
  const a1 = on(t, 'most models put', 1),
    a2 = on(t, 'floating on an ocean', 1),
    a3 = on(t, 'earths oceans average', 1);
  lab('ice shell 15–25 km', x1 + 20, Y(14), a1, 20, ink);
  lab('ocean 60–150 km deep', x1 + 20, Y(70), a2, 20, ink);
  lab('sea floor somewhere here', x1 + 20, Y(125), a2, 18, muted);
  if (a3 > 0) {
    c.globalAlpha = a3;
    c.fillStyle = grad(0, top, 0, 9, ['#9fb4ff', '#4a5fc8']);
    c.fillRect(1056, 572, 120, 3.7 * k);
    c.fillStyle = '#7a4a4a';
    c.fillRect(1056, 572 + 3.7 * k, 120, 30);
    c.globalAlpha = 1;
    lab('Earth’s ocean: ≈ 3.7 km', 1176, 636, a3, 18, ink, 'right');
  }
  lab('How much water would that be?', 104, 112 + 10, ease(t, 0.1, 1), 22, muted);
  terrainCredit(t, 'backdrop: Conamara Chaos · Galileo · NASA/JPL/Univ. of Arizona');
}
function waterBalls(t: number, g: number) {
  dark();
  framed(P.surface, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.006 * t, 0.5, 0.45);
  // r4: one continuous real-image shot from "gather all of" to the chapter's hold; the moon brightens for the payoff
  c.fillStyle = `rgba(13,10,30,${0.55 - 0.2 * on(t, 'by nasas estimate', 1.5)})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  scrim(240);
  tag('balls to scale');
  const z = on(t, 'do the same for', 1.6);
  // Phase A: worlds to scale with their water gathered into balls
  const R = 250,
    eR = (R * 3122) / 12742,
    wE = (R * 1366) / 12742,
    wU = (R * 1721) / 12742;
  if (z < 1) {
    c.globalAlpha = 1 - z;
    globe('earth', 380, 380, R, { lon: g * 0.05 });
    eGlobe(960, 300, eR, { lon: lonFacing(180) + g * 0.05, a: on(t, 'do the same for', 0.8) });
    c.globalAlpha = 1;
  }
  const bx = mix(720, 420, z),
    by = mix(500, 340, z),
    br = mix(wE, 130, z);
  const ux = mix(1060, 860, z),
    uy = mix(380, 340, z),
    ur = mix(wU, (130 * 1721) / 1366, z);
  const a = on(t, 'gather all of', 1);
  c.globalAlpha = a;
  lensGlow(bx, by, br * 2, '#9fb4ff', 0.4);
  sphere(bx, by, br, water);
  c.globalAlpha = 1;
  lab('all of Earth’s ocean water', bx, by + br + 40, a * (z > 0.5 ? 1 : 0.9), 20, ink, 'center');
  lab('≈ 1,370 km across', bx, by + br + 68, on(t, '1370 kilometres', 1), 18, muted, 'center');
  const b = on(t, 'and the ball comes', 1);
  if (b > 0) {
    c.globalAlpha = b;
    c.setLineDash([6, 8]);
    for (const d of [1490, 1980]) {
      c.beginPath();
      c.arc(ux, uy, (ur * d) / 1721, 0, tau);
      c.strokeStyle = '#c9b6ff70';
      c.lineWidth = 2;
      c.stroke();
    }
    c.setLineDash([]);
    lensGlow(ux, uy, ur * 2, '#9fb4ff', 0.5);
    sphere(ux, uy, ur, water);
    c.globalAlpha = 1;
    lab('Europa’s ocean (estimate)', ux, uy + ur + 50, b, 20, ink, 'center');
    lab('≈ 1,700 km · range 1,500–2,000', ux, uy + ur + 78, b, 18, muted, 'center');
  }
  lab('≈ twice the water', 640, 150, on(t, 'roughly twice as', 1), 40, ink, 'center', 'title');
  const ca = ease(t, 0.3, 1.2);
  lab('Europa · Galileo · NASA/JPL-Caltech/SETI Institute', 104, 612, ca, 18, muted);
  lab('Earth: Solar System Scope (CC BY 4.0)', 104, 636, ca, 18, muted);
}

// ── 10 ────────────────────────────────────────────────────────────────────
const twiceReal = photo('surface', 0.5, 0.45, '≈ twice the water of all Earth’s oceans', 'Europa · Galileo · NASA/JPL-Caltech/SETI Institute', 1.04, 0.02, (t) => {
  // the payoff over the real moon: the two water balls, small, to scale
  const a = ease(t, 0.3, 1.1) * capA(),
    r0 = 46,
    r1 = r0 * Math.cbrt(2);
  c.save();
  c.globalAlpha = a;
  sphere(920, 170, r0, water);
  sphere(1090, 170, r1, water);
  c.restore();
  lab('Earth’s oceans', 920, 170 + r1 + 30, a, 18, ink, 'center');
  lab('Europa’s ocean', 1090, 170 + r1 + 30, a, 18, ink, 'center');
  lab('(NASA estimate)', 1090, 170 + r1 + 52, a, 18, muted, 'center');
});
const galileoYears = photo('galileoBay', 0.45, 0.3, 'Almost eight years orbiting Jupiter', 'Galileo before release from Atlantis · 1989 · NASA', 1.2, -0.015);
function contamination(t: number, g: number) {
  night(g, 0.3, 100, 89);
  tag();
  eGlobe(900, 410, 270, { lon: lonFacing(200) + g * 0.02 });
  const u = ease(t, 0.2, 5.5);
  const cx = mix(170, 560, u),
    cy = mix(170, 300, u);
  c.setLineDash([8, 10]);
  line([[170, 170], [700, 340]], '#fff4ea50', 2);
  c.setLineDash([]);
  craft('galileo', cx, cy, 0.75, 0.5);
  const b = on(t, 'earth bacteria', 1);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * tau + g * 0.3,
      rr = 70 + 12 * Math.sin(g + i);
    c.save();
    c.globalAlpha = b;
    c.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    c.rotate(a + g * 0.5);
    c.fillStyle = grad(-10, -4, 20, 8, ['#ffd9c9', '#f0878f']);
    c.beginPath();
    c.roundRect(-11, -4, 22, 8, 4);
    c.fill();
    c.restore();
  }
  lab('What if it crashed onto Europa?', 104, 150, ease(t, 0.2, 1), 24, ink);
  lab('Earth microbes could survive on board', 104, 590, b, 24, ink);
  lab('and land on a world that might have its own life', 104, 636, on(t, 'land on a world', 1), 20, muted);
}
function plunge(t: number, g: number) {
  night(g, 0.3, 100, 97);
  tag();
  jup(850, 430, 300, g);
  eGlobe(150, 330, 42, { lon: lonFacing(0) });
  lab('Europa', 150, 400, 1 - on(t, 'a spacecraft was destroyed', 0.6), 18, muted, 'center');
  const pts = Array.from({ length: 81 }, (_, i) => {
    const u = i / 80;
    return [mix(150, 640, u), 120 + 250 * u * u] as [number, number];
  });
  const k = ease(t, 0.1, cue('where it burned') + 0.2),
    n = Math.max(2, Math.round(80 * k));
  line(pts.slice(0, n), '#fff4eac0', 3);
  const burn = on(t, 'where it burned', 0.6);
  if (burn < 1) craft('galileo', pts[n - 1][0], pts[n - 1][1], 0.5, 0.9, 1 - burn);
  if (burn > 0) {
    const f = Math.exp(-(t - cue('where it burned')) * 0.8);
    lensGlow(640, 370, 220, '#ffe1cf', burn * f);
    lensGlow(640, 370, 90, '#ffffff', burn * f);
  }
  lab('September 2003: steered into Jupiter', 104, 590, ease(t, 0.2, 1.1), 26, ink, 'left', 'title');
  lab('destroyed on purpose, to protect the ocean', 104, 636, on(t, 'a spacecraft was destroyed', 1), 22, ink);
}

// ── 11 ────────────────────────────────────────────────────────────────────
const theraPhoto = theraWindow(0.42, 0.47, '2011: Thera Macula', 'Galileo · NASA/JPL/University of Arizona', (t, pt) => {
  const [x, y] = pt(0.39, 0.4);
  ringAt(x, y, 110, on(t, 'a jumble of', 1.2));
  lab('Britney Schmidt and colleagues', 104, 112, on(t, 'britney schmidt', 1), 22, ink);
  lab('broken ice, lower than the plains around it', 104, 146, on(t, 'sits lower than', 1), 20, muted);
});
function lensSection(t: number, g: number) {
  night(g, 0.25, 60, 101);
  tag();
  const top = 200,
    bot = 540,
    x0 = 104,
    x1 = W - 104;
  const sag = on(t, 'they argued that', 1.5);
  const surf = (x: number) => top + 6 * Math.sin(x * 0.03) + 34 * sag * Math.exp(-(((x - 640) / 190) ** 2));
  c.fillStyle = grad(0, top, 0, bot - top, ['#ffffff', '#d9d4ff', '#8f86d0']);
  c.beginPath();
  c.moveTo(x0, bot);
  for (let x = x0; x <= x1; x += 8) c.lineTo(x, surf(x));
  c.lineTo(x1, bot);
  c.fill();
  // broken blocks over the lens
  for (let i = 0; i < 9; i++) {
    const bx = 470 + i * 40,
      by = surf(bx) - 8;
    c.save();
    c.translate(bx, by);
    c.rotate((hash(i) - 0.5) * 0.6 * sag);
    c.fillStyle = grad(-16, -10, 32, 20, ['#ffffff', '#b9b0e8']);
    c.fillRect(-17, -10, 34, 20);
    c.restore();
  }
  // ocean below
  c.fillStyle = grad(0, bot, 0, 160, ['#6d7fe0', '#141a52']);
  c.fillRect(x0, bot, x1 - x0, 140);
  const lensA = on(t, 'a lens of liquid', 1);
  lensGlow(640, 290, 260, '#9fb4ff', 0.6 * lensA);
  c.globalAlpha = lensA;
  c.fillStyle = grad(0, 260, 0, 60, ['#c9d4ff', '#6d7fe0', '#3b4fb0']);
  c.beginPath();
  c.ellipse(640, 292, 200, 30, 0, 0, tau);
  c.fill();
  c.globalAlpha = 1;
  lab('a lens of liquid water, a few km down', 640, 180 - 30, lensA, 24, ink, 'center');
  iceLab('about as much water as the Great Lakes', 640, 380, on(t, 'great lakes', 1), 22);
  lab('ocean: much deeper', 640, 600, ease(t, 0.5, 1.5), 22, muted, 'center');
  const r = on(t, 'if they are right', 1);
  if (r > 0) {
    arrow(1060, surf(1060) + 6, 1060, 280, `rgba(255,244,234,${r})`, 3);
    arrow(1140, surf(1140) + 6, 1140, bot - 4, `rgba(255,244,234,${r})`, 3);
    iceLab('lens', 1060, 305, r, 18);
    lab('ocean', 1140, bot + 34, r, 18, ink, 'center');
  }
}

// ── 27 ────────────────────────────────────────────────────────────────────
const greenlandPhoto = photo('greenland', 0.5, 0.5, '2022: a double ridge in Greenland', 'Greenland ice sheet (not the studied ridge) · NASA Operation IceBridge', 1.06, 0.02, (t) => {
  lab('Riley Culberg’s team', 104, 150, on(t, 'riley culbergs team', 1), 24, ink, 'left', 'title');
});
function ridgesEcho(t: number, g: number) {
  // Galileo's double ridges (PIA01641), windowed inside the mosaic's clean centre so no black margins show.
  // r4: PIA01641 at 1.5 source px per screen px (sharp), inside the mosaic's clean centre. The only larger
  // double-ridge frames on hand are PIA26332 crops, already on screen twice.
  night(g, 0.25, 60, 37);
  framed(P.ridges, 640, 320, 600, 367, 1.545 + 0.008 * t, 0.5, 0.488);
  caption(t, 'A small copy of Europa’s paired ridges', 'double ridges on Europa · Galileo · NASA/JPL/DLR');
}
function sillSection(t: number, g: number) {
  night(g, 0.25, 60, 103);
  tag();
  const top = 300,
    bot = 600;
  const push = on(t, 'as the water refroze', 2.5);
  const surf = (x: number) => top + 4 * Math.sin(x * 0.02) - 46 * push * (Math.exp(-(((x - 560) / 46) ** 2)) + Math.exp(-(((x - 720) / 46) ** 2)));
  c.fillStyle = grad(0, top - 50, 0, bot - top, ['#ffffff', '#d9d4ff', '#7f76c0']);
  c.beginPath();
  c.moveTo(60, bot);
  for (let x = 60; x <= W - 60; x += 6) c.lineTo(x, surf(x));
  c.lineTo(W - 60, bot);
  c.fill();
  c.fillStyle = grad(0, bot, 0, 120, ['#5a3a3a', '#2a1428']);
  c.fillRect(60, bot, W - 120, 120);
  const sill = on(t, 'a pocket of water', 1);
  const fz = on(t, 'as the water refroze', 3);
  c.globalAlpha = sill;
  lensGlow(640, 420, 230, '#9fb4ff', 0.5 * (1 - 0.6 * fz));
  c.fillStyle = grad(0, 395, 0, 50, ['#c9d4ff', '#6d7fe0', '#3b4fb0']);
  c.beginPath();
  c.ellipse(640, 420, 180 * (1 - 0.35 * fz), 26 * (1 - 0.3 * fz), 0, 0, tau);
  c.fill();
  c.globalAlpha = 1;
  // radar plane and pulses
  craft('plane', 430 + 50 * t, 150, 0.6, 0);
  const ra = ease(t, 0, 0.8);
  for (let i = 0; i < 4; i++) {
    const u = (g * 0.6 + i / 4) % 1;
    c.beginPath();
    c.arc(430 + 50 * t, 150, 40 + 300 * u, 0.6, Math.PI - 0.6);
    c.strokeStyle = `rgba(201,182,255,${(1 - u) * 0.6 * ra})`;
    c.lineWidth = 2;
    c.stroke();
  }
  lab('radar from the air', 104, 130, ra, 20, muted);
  iceLab('a pocket of water inside the ice', 640, 500, sill, 22);
  lab('refreezing → twin crests (inferred)', 640, 230, push, 26, ink, 'center', 'title');
}
const pockets = Array.from({ length: 34 }, (_, i) => [(hash(i + 300) - 0.5) * 140, hash(i + 400) * 360, hash(i + 500)] as [number, number, number]);
function pocketsGlobe(t: number, g: number) {
  night(g, 0.3, 120, 107);
  tag('speculative · schematic');
  const o = { lon: lonFacing(200) + g * 0.05 },
    x = 640,
    y = 370,
    R = 270;
  eGlobe(x, y, R, o);
  pockets.forEach(([lat, lon, d], i) => {
    const [px, py, z] = ePoint(x, y, R, o, lat, lon);
    const a = ease(t, 0.3 + d * 2.5, 0.9 + d * 2.5) * clamp(z * 3);
    if (a <= 0) return;
    lensGlow(px, py, 26, '#9fb4ff', a * (0.6 + 0.3 * Math.sin(g * 2 + i)));
    dot(px, py, 3.5, '#e9f0ff');
  });
  lab('shallow pockets of water, all across the moon?', 640, 636, ease(t, 0.5, 1.4), 24, ink, 'center');
}

export const scenesA: Record<string, Scene> = {
  twiceReal,
  flashFlip,
  openPlate: (t) => openPlate(t),
  chainIntro,
  launchFlash,
  title: (t) => title(t),
  sizeCompare,
  jupiterPhoto,
  sunlight27,
  coldSurface,
  solidIce,
  voyagerPath,
  voyagerPhoto,
  linesTrace,
  crackedEgg,
  craterCompare,
  resonance,
  tidalFlex,
  ioPhoto,
  gentler,
  galileoArrive,
  ridgesPhoto,
  chaosPhoto,
  raftsPhoto,
  seaIce,
  chainMag,
  galileoCraft,
  tiltedField,
  disturbance,
  twoWays,
  flipPredict,
  galColorPhoto,
  flyby2000,
  compassFlip,
  conductors,
  oceanShell,
  chainNow,
  fossilOcean,
  realTime,
  chainStrong,
  layersCut,
  waterBalls,
  galileoYears,
  contamination,
  plunge,
  theraPhoto,
  lensSection,
  greenlandPhoto,
  ridgesEcho,
  sillSection,
  pocketsGlobe,
};
export { compass, fieldLines, europaField, jup, water, io, dark };
void lilac;
void blush;
