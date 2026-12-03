// "The Star That Sent Word Ahead". Hubble, Webb, Chandra and ALMA images are real
// and palette-graded; the star's interior, detectors, timelines and charts are schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, cue, on, dusk, globe, sphere, framed, framedPoint, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './sn1987a/words.json';
import fieldUrl from './sn1987a/field.jpg';
import hstUrl from './sn1987a/hst.jpg';
import hst20Url from './sn1987a/hst20.jpg';
import multiUrl from './sn1987a/multi.jpg';
import wideUrl from './sn1987a/wide.jpg';
import webbUrl from './sn1987a/webb.jpg';
import s1999Url from './sn1987a/s1999.jpg';
import s2000Url from './sn1987a/s2000.jpg';
import s2001Url from './sn1987a/s2001.jpg';
import milkyUrl from './aurora/milky-way.jpg';

setTimeline(words as [string, number][]);
const raw = {
  field: load(fieldUrl),
  hst: load(hstUrl),
  hst20: load(hst20Url),
  multi: load(multiUrl),
  wide: load(wideUrl),
  webb: load(webbUrl),
  s1999: load(s1999Url),
  s2000: load(s2000Url),
  s2001: load(s2001Url),
  milky: load(milkyUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['earth', 'sun'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, k === 'milky' ? 1.2 : k.startsWith('s') && k.length === 5 ? 0.95 : 1.05);
  }),
});
const neutrinoCol = '#c9e2ff';

// A stream of neutrinos: fine bright streaks along a direction.
function streaks(t: number, n: number, ang: number, speed = 900, color = neutrinoCol, alpha = 0.7, seed = 1) {
  const ux = Math.cos(ang),
    uy = Math.sin(ang);
  for (let i = 0; i < n; i++) {
    const off = (hash(i + seed) - 0.5) * 1800,
      along = ((hash(i * 3 + seed) * 2400 + t * speed) % 2400) - 1200;
    const x = W / 2 + ux * along - uy * off,
      y = H / 2 + uy * along + ux * off;
    line([[x - ux * 26, y - uy * 26], [x, y]], `rgba(201,226,255,${(alpha * (0.4 + 0.6 * hash(i + 9))).toFixed(2)})`, 1.4);
  }
  void color;
}
function cutaway(cx: number, cy: number, R: number, layers: [number, string, string][], t: number, visible = 1) {
  // Concentric layers of a star, built outward-in as they are named.
  for (const [f, col, name] of layers) {
    void name;
    const r = R * f;
    const g = c.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + '99');
    c.fillStyle = g;
    c.beginPath();
    c.arc(cx, cy, r, 0, tau);
    c.fill();
  }
  void t;
  void visible;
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
  framed(P.hst, 820, 360, 560, 560, 1.05 + 0.03 * t, 0.5, 0.5);
  const size = W / 16,
    fill = ease(t, 0.8, 4) * 0.3 + ease(t, 4.5, 9) * 0.7;
  for (let i = 0; i < 16 * 9; i++) {
    const a2 = hash(i * 3 + 7),
      kind = hash(i * 7 + 3);
    if (a2 > fill) continue;
    const qx = (i % 16) * size,
      qy = Math.floor(i / 16) * size,
      s = size * (0.55 + 0.45 * clamp((fill - a2) * 8));
    c.save();
    c.beginPath();
    c.rect(qx + (size - s) / 2, qy + (size - s) / 2, s, s);
    c.clip();
    cover(kind < 0.4 ? P.wide : kind < 0.7 ? P.webb : P.field, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  label('February 1987', 110, 600, (1 - fill) * ease(t, 0.3, 1.2), 36, '#2a1d3a', 'left', 'title');
  void g;
}
function neutrinoRain(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#120f2c', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 140, 3, 2);
  streaks(t, 220, 0.25, 700);
  globe('earth', 640, 380, 190, { lon: g * 0.2, lat: -0.2 });
  streaks(t, 120, 0.25, 700, neutrinoCol, 0.9, 77);
  // Three detectors catch a few flashes.
  const pts: [number, number][] = [[740, 300], [560, 330], [700, 420]];
  pts.forEach(([x, y], i) => {
    const f = Math.max(0, Math.sin(t * 2.2 + i * 2));
    lensGlow(x, y, 26 * f + 6, '#8ab4ff', 0.9);
  });
  label('three detectors, deep underground', 640, 640, on(t, 'three detectors', 1), 24, ink, 'center');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.webb, 880, 360, 860, 820, 1.05 + 0.015 * t, 0.5, 0.48);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Star That', 76, 378, ease(t, 0.7, 1.8), 76, ink, 'left', 'title');
  label('Sent Word Ahead', 76, 462, ease(t, 0.9, 2), 76, ink, 'left', 'title');
}

// ── 02 The plate and the southern sky ─────────────────────────────────────
function plate(t: number, g: number) {
  dusk(g, 0.5);
  // A glass plate developing: the star field appears, then one extra star.
  const dev = ease(t, 0.5, 6);
  c.save();
  c.translate(640, 350);
  c.rotate(-0.04 + 0.01 * Math.sin(t * 0.3));
  c.fillStyle = grad(-360, -240, 720, 480, ['#2b2a4e', '#1a1838']);
  c.fillRect(-360, -240, 720, 480);
  c.strokeStyle = '#c9b6e655';
  c.strokeRect(-360, -240, 720, 480);
  c.globalAlpha = dev;
  for (let i = 0; i < 260; i++) dot(-340 + hash(i) * 680, -220 + hash(i + 40) * 440, 0.6 + 2 * hash(i + 3) ** 4, '#e8e4ff');
  // The Cloud's glow on the plate.
  lensGlow(40, 20, 260, '#c9b6ff', 0.25 * dev);
  c.globalAlpha = 1;
  const nova = on(t, 'not been there', 1);
  if (nova > 0) {
    lensGlow(90, -30, 50, '#fff4ea', nova);
    dot(90, -30, 4, '#ffffff');
    c.strokeStyle = coral;
    c.lineWidth = 2;
    c.globalAlpha = nova;
    c.beginPath();
    c.arc(90, -30, 30 + 3 * Math.sin(t * 3), 0, tau);
    c.stroke();
    c.globalAlpha = 1;
  }
  c.restore();
  label('Las Campanas, Chile · 23–24 February 1987', 110, 640, ease(t, 0.4, 1.4), 26, ink, 'left', 'title');
}
function southSky(t: number, g: number) {
  dusk(g, 1.3);
  c.globalAlpha = 0.9;
  cover(P.milky, 1.2 + 0.01 * t, 0.55, 0.4);
  c.globalAlpha = 1;
  // The Large Magellanic Cloud as a soft patch, the new star bright beside it.
  lensGlow(880, 230, 160, '#e2d6ff', 0.55);
  lensGlow(840, 250, 90, '#ffd9c9', 0.35);
  const tw = 0.85 + 0.15 * Math.sin(t * 5);
  lensGlow(900, 215, 46 * tw, '#fff4ea', 0.95);
  dot(900, 215, 3.5, '#ffffff');
  label('Large Magellanic Cloud', 880, 120, ease(t, 0.5, 1.5), 22, ink, 'center');
  c.fillStyle = grad(0, 560, 0, 160, ['#2e1d2d', '#0b0716']);
  c.beginPath();
  c.moveTo(-40, 600);
  for (let x = -40; x <= W + 40; x += 30) c.lineTo(x, 560 - 60 * Math.exp(-(((x - 300) / 200) ** 2)) - 25 * Math.sin(x / 90));
  c.lineTo(W + 40, H + 40);
  c.lineTo(-40, H + 40);
  c.fill();
  // An observer's dome silhouette.
  c.fillStyle = '#0b0716';
  c.beginPath();
  c.arc(300, 500, 30, Math.PI, 0);
  c.fill();
}

// ── 03 The cloud next door ────────────────────────────────────────────────
function lmcDistance(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 9, 1);
  const rot = t * 0.015;
  const cx = 420,
    cy = 380;
  for (let i = 0; i < 1600; i++) {
    const arm = i % 2,
      r = 20 + 260 * hash(i) ** 0.8,
      th = arm * Math.PI + r / 60 + rot + 0.3 * (hash(i + 4) - 0.5);
    c.globalAlpha = 0.3 + 0.4 * hash(i + 2);
    dot(cx + r * Math.cos(th) * 1.3, cy + r * Math.sin(th) * 0.55, 1 + hash(i + 6), hash(i + 1) > 0.8 ? '#ffd9c9' : '#c9c6ff');
  }
  c.globalAlpha = 1;
  lensGlow(cx, cy, 110, '#ffd2a8', 0.6);
  label('Milky Way', cx, cy + 210, 1, 22, muted, 'center');
  // The Cloud, off to the side.
  const lx = 1040,
    ly = 250;
  for (let i = 0; i < 300; i++) dot(lx + (hash(i + 900) - 0.5) * 140, ly + (hash(i + 950) - 0.5) * 70, 1.1, '#e2d6ff');
  lensGlow(lx, ly, 90, '#c9b6ff', 0.5);
  label('Large Magellanic Cloud', lx, ly - 70, 1, 22, ink, 'center');
  const sx = cx + 120,
    sy = cy - 30;
  dot(sx, sy, 3, '#fff4ea');
  label('Sun', sx, sy + 26, 1, 18, muted, 'center');
  const d = on(t, 'about 160000', 1.5);
  if (d > 0) {
    line([[sx, sy], [mix(sx, lx, d), mix(sy, ly, d)]], lime, 2);
    label('≈ 160,000 light-years', (sx + lx) / 2, (sy + ly) / 2 - 20, d, 26, lime, 'center');
  }
}
function specks(t: number, g: number) {
  dusk(g, 0.3);
  // Distant galaxies, each with a faint supernova speck, versus one close and bright.
  for (let i = 0; i < 40; i++) {
    const x = 80 + hash(i) * 1120,
      y = 80 + hash(i + 20) * 520,
      r = 6 + 14 * hash(i + 5);
    c.save();
    c.translate(x, y);
    c.rotate(hash(i + 7) * 3);
    c.scale(1, 0.45);
    lensGlow(0, 0, r * 2, '#c9b6ff', 0.6);
    c.restore();
    if (hash(i + 13) > 0.6) dot(x + r * 0.4, y - r * 0.2, 1.2, '#fff4ea');
  }
  label('supernovae elsewhere: millions of light-years away', 640, 650, ease(t, 0.5, 1.5), 22, muted, 'center');
}
function timeline(t: number, g: number) {
  dusk(g, 0.4);
  const x0 = 140,
    x1 = 1140,
    y = 380;
  const X = (yr: number) => mix(x0, x1, (yr - 1550) / 470);
  line([[x0, y], [x1, y]], '#c9b9dd88', 1.5);
  for (const yr of [1600, 1700, 1800, 1900, 2000]) {
    line([[X(yr), y - 8], [X(yr), y + 8]], '#c9b9dd88', 1.5);
    label(String(yr), X(yr), y + 40, 1, 20, muted, 'center');
  }
  const k = ease(t, 0.5, 4);
  lensGlow(X(1604), y, 40, '#ffd2a8', 0.9);
  label('Kepler’s supernova, 1604', X(1604), y - 40, 1, 22, ink, 'center');
  line([[X(1604), y], [mix(X(1604), X(1987), k), y]], '#ffd2a8aa', 4);
  lensGlow(X(1987), y, 50 * k, '#fff4ea', k);
  label('1987A', X(1987), y - 40, k, 26, ink, 'center', 'title');
  label('383 years', (X(1604) + X(1987)) / 2, y + 90, on(t, 'brightest supernova', 1), 26, lime, 'center');
}

// ── 04 Inside a big star; 05 collapse and bounce ──────────────────────────
const onionLayers: [number, string, string, string][] = [
  [1, '#f0878f', 'hydrogen', 'hydrogen into'],
  [0.72, '#b073c4', 'helium', 'helium into'],
  [0.52, '#6d5fc4', 'carbon · oxygen', 'carbon and'],
  [0.34, '#3b3c9a', 'silicon', 'on up'],
  [0.18, '#9aa6b8', 'iron core', 'iron is'],
];
function onion(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 80, 11, 1);
  const cx = 520,
    cy = 370,
    R = 300 + 6 * Math.sin(t * 0.8);
  lensGlow(cx, cy, R * 1.3, '#f0878f', 0.35);
  // Quarter cut-away: the outer layers drawn whole, inner ones as revealed.
  onionLayers.forEach(([f, col, name, ph], i) => {
    const a = i === 0 ? 1 : on(t, ph, 1);
    if (a <= 0) return;
    const r = R * f * (0.85 + 0.15 * a);
    const gr = c.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.05, cx, cy, r);
    gr.addColorStop(0, col);
    gr.addColorStop(1, col + '88');
    c.fillStyle = gr;
    c.beginPath();
    c.arc(cx, cy, r, 0, tau);
    c.fill();
    label(name, cx + R * 0.95, cy - 200 + i * 60, a, 22, i === 4 ? blush : ink);
    line([[cx + r * 0.8, cy - r * 0.55], [cx + R * 0.93, cy - 206 + i * 60]], '#ffffff33', 1);
  });
  // The iron core swelling.
  const fe = on(t, 'the iron core', 2);
  const rc = R * 0.18 * (1 + 0.25 * fe + 0.03 * Math.sin(t * 4));
  if (fe > 0) {
    sphere(cx, cy, rc, ['#ffffff', '#cfd6e6', '#8a90a8', '#4a4e66']);
  }
  label('≈ 1.4 solar masses: support fails', cx, cy + R + 40 > 640 ? 640 : cy + R + 40, on(t, 'one and a half', 1), 26, lime, 'center');
}
function collapse(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 13, 1);
  const k = ease(t, 0.5, 4);
  const r = mix(170, 10, k ** 0.6);
  lensGlow(640, 360, 300 * k, '#c9e2ff', 0.7 * k);
  sphere(640, 360, r, ['#ffffff', '#cfd6e6', '#8a90a8', '#4a4e66']);
  // Infall arrows.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * tau;
    const f = ((t * 0.8 + i / 16) % 1) * (1 - k * 0.5);
    arrow(640 + Math.cos(a) * (r + 140 - 100 * f), 360 + Math.sin(a) * (r + 140 - 100 * f), 640 + Math.cos(a) * (r + 100 - 100 * f), 360 + Math.sin(a) * (r + 100 - 100 * f), '#ffd9c9aa', 2);
  }
  if (k > 0.6) streaks(t, 200, 0.4 + t * 0.1, 900, neutrinoCol, 0.6 * (k - 0.6) * 2.5);
  label('Earth-sized → ≈ 20 km', 640, 620, on(t, '20', 1), 28, lime, 'center');
  label('< 1 second', 640, 100, on(t, 'less than a second', 1), 28, lime, 'center');
}
function bounce(t: number, g: number) {
  dusk(g, 0.3);
  const cx = 640,
    cy = 360,
    R = 320;
  onionLayers.slice(0, 4).forEach(([f, col]) => {
    const r = R * f;
    const gr = c.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    gr.addColorStop(0, col + 'cc');
    gr.addColorStop(1, col + '55');
    c.fillStyle = gr;
    c.beginPath();
    c.arc(cx, cy, r, 0, tau);
    c.fill();
  });
  // The shock front pushing outward.
  const s = ease(t, 0.3, 14);
  const rs = mix(20, R, s);
  c.strokeStyle = '#fff4ea';
  c.lineWidth = 4;
  c.beginPath();
  for (let k = 0; k <= 80; k++) {
    const a = (k / 80) * tau,
      rr = rs * (1 + 0.05 * Math.sin(a * 7 + t * 3));
    k ? c.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)) : c.moveTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
  }
  c.stroke();
  lensGlow(cx, cy, rs, '#ffd9c9', 0.35);
  sphere(cx, cy, 8, ['#ffffff', '#cfd6e6', '#8a90a8']);
  streaks(t, 160, 0.3, 900, neutrinoCol, 0.5);
  label('neutron star', cx, cy + 34, 1, 20, ink, 'center');
  label('more energy than the Sun’s whole lifetime', 640, 650, on(t, 'entire lifetime', 1), 24, ink, 'center');
}

// ── 06 Neutrinos leave first ──────────────────────────────────────────────
function energyShare(t: number, g: number) {
  dusk(g, 0.3);
  const k = on(t, 'ninety-nine', 1.5) || on(t, '99', 1.5);
  const x0 = 200,
    w = 880,
    y = 320;
  c.fillStyle = grad(x0, y, w, 0, ['#8ab4ff', '#c9e2ff']);
  c.fillRect(x0, y, w * 0.99 * k, 70);
  c.fillStyle = '#f0878f';
  c.fillRect(x0 + w * 0.99 * k, y, w * 0.01 * k, 70);
  label('≈ 99% neutrinos', x0, y - 24, k, 30, lime);
  label('light and motion: ≈ 1%', x0 + w, y + 110, k, 22, coral, 'right');
  streaks(t, 120, 0, 600, neutrinoCol, 0.4);
}
function race(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 17, 1);
  // Two lanes: neutrinos leave at once; light only after the shock breaks out.
  const lanes: [string, number, string][] = [
    ['neutrinos', 0, neutrinoCol],
    ['light', 3, '#ffd9c9'],
  ];
  sphere(160, 360, 90, ['#fff4ea', '#ffd2a8', '#f0878f', '#63374a']);
  lanes.forEach(([name, delay, col], i) => {
    const y = 290 + i * 150;
    line([[260, y], [1180, y]], '#c9b9dd33', 1);
    const tt = t * 0.6 - delay;
    const x = 260 + Math.max(0, tt) * 140;
    if (tt > 0) {
      line([[260, y], [Math.min(x, 1180), y]], col + '88', 3);
      lensGlow(Math.min(x, 1180), y, 20, col, 0.9);
    }
    label(name, 260, y - 20, 1, 22, ink);
  });
  label('a head start of a few hours', 720, 620, on(t, 'head start', 1), 28, lime, 'center');
}

// ── 07 Detectors ──────────────────────────────────────────────────────────
function tankScene(t: number, g: number, superk = false) {
  dusk(g, 0.4);
  // Rock overhead, then a cylinder of water lined with light sensors.
  c.fillStyle = grad(0, 0, 0, 180, ['#2e1d2d', '#1a1026']);
  c.fillRect(-40, -40, W + 80, 200);
  for (let i = 0; i < 40; i++) dot(hash(i) * W, 20 + hash(i + 3) * 120, 2 + 4 * hash(i + 5), '#3a2a44');
  const cx = 640,
    top = 200,
    w = superk ? 520 : 380,
    h = 400;
  const water = c.createLinearGradient(0, top, 0, top + h);
  water.addColorStop(0, '#1e2a6e');
  water.addColorStop(1, '#0f1640');
  c.fillStyle = water;
  c.fillRect(cx - w / 2, top, w, h);
  c.save();
  c.translate(cx, top);
  c.scale(1, 0.18);
  c.fillStyle = '#3b4c9a';
  c.beginPath();
  c.arc(0, 0, w / 2, 0, tau);
  c.fill();
  c.restore();
  const cols = superk ? 26 : 18;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < 12; j++) {
      const x = cx - w / 2 + 12 + (i * (w - 24)) / (cols - 1),
        y = top + 20 + j * 32;
      dot(x, y, superk ? 3 : 4, '#c9a86a');
    }
  // Occasional flashes.
  const flashes = superk ? 14 : 2;
  for (let k = 0; k < flashes; k++) {
    const ph = (t * (superk ? 1.6 : 0.4) + hash(k)) % 1;
    if (ph < 0.25) {
      const x = cx - w / 2 + 30 + hash(k + Math.floor(t * 2)) * (w - 60),
        y = top + 40 + hash(k + 7 + Math.floor(t * 2)) * (h - 80);
      lensGlow(x, y, 50 * (1 - ph * 4), '#8ab4ff', 0.9);
    }
  }
  streaks(t, 60, Math.PI / 2 + 0.2, 500, neutrinoCol, 0.35);
}
function tank(t: number, g: number) {
  tankScene(t, g);
  label('Kamiokande, Japan · ≈ 3,000 tonnes of water', 640, 650, on(t, 'about 3000', 1), 24, lime, 'center');
  label('built to watch for proton decay', 640, 160 + 20, on(t, 'decay of protons', 1), 22, ink, 'center');
}
function detectorsGlobe(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 19, 1);
  globe('earth', 640, 380, 250, { lon: 1.4 + 0.06 * t, lat: 0.5 });
  const sites: [string, number, number][] = [
    ['Kamiokande, Japan', 860, 290],
    ['IMB, under Lake Erie', 380, 300],
    ['Baksan, Caucasus', 640, 210],
  ];
  sites.forEach(([n, x, y], i) => {
    const a = ease(t, 0.5 + i * 0.8, 1.2 + i * 0.8);
    lensGlow(x, y, 26, '#8ab4ff', a);
    dot(x, y, 4, '#ffffff');
    label(n, x, y - 22, a, 20, ink, 'center');
  });
}
function cherenkov(t: number, g: number) {
  dusk(g, 0.2);
  const water = c.createLinearGradient(0, 0, 0, H);
  water.addColorStop(0, '#1e2a6e');
  water.addColorStop(1, '#0b1030');
  c.fillStyle = water;
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 22; i++) for (let j = 0; j < 4; j++) dot(60 + i * 56, j < 2 ? 40 + j * 30 : 620 + (j - 2) * 30, 6, '#c9a86a');
  // A neutrino hits; a fast particle carves a cone of blue light.
  const f = (t % 6) / 6;
  const hx = 300,
    hy = 360;
  if (f < 0.2) {
    line([[-40, hy - 120 + f * 600], [hx, hy]], neutrinoCol, 1.5);
  } else {
    const d = (f - 0.2) * 900;
    const px = hx + d,
      py = hy;
    lensGlow(px, py, 12, '#ffffff', 1);
    c.fillStyle = grad(hx, 0, d, 0, ['#8ab4ff00', '#8ab4ff88']);
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px - d * 0.8, py - d * 0.65);
    c.lineTo(px - d * 0.8, py + d * 0.65);
    c.closePath();
    c.fill();
  }
  label('a faint flash of blue light', 640, 360, on(t, 'blue light', 1), 26, ink, 'center');
}

// ── 08 Thirteen seconds ───────────────────────────────────────────────────
function events(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 260,
    x1 = 1140;
  const rows: [string, number, string][] = [
    ['Kamiokande', 11, 'eleven'],
    ['IMB', 8, 'imb recorded'],
    ['Baksan', 5, 'baksan'],
  ];
  label('seconds after 07:35:35 UT, 23 February 1987', 640, 110, ease(t, 0.3, 1.2), 22, muted, 'center');
  for (let s = 0; s <= 13; s += 1) label(String(s), mix(x0, x1, s / 13), 560, 1, 16, muted, 'center');
  rows.forEach(([name, n, ph], i) => {
    const y = 220 + i * 110;
    line([[x0, y], [x1, y]], '#c9b9dd44', 1);
    label(name, x0 - 20, y + 6, 1, 22, ink, 'right');
    const start = cue(ph) < 1e3 ? cue(ph) : 2 + i * 3;
    for (let k = 0; k < n; k++) {
      const tk = (k === 0 ? 0 : 13 * hash(k * 7 + i * 31) ** 1.6) * (i === 1 ? 0.45 : 1);
      const a = ease(t, start + k * 0.25, start + k * 0.25 + 0.4);
      if (a <= 0) continue;
      const x = mix(x0, x1, tk / 13);
      lensGlow(x, y, 22, '#8ab4ff', a);
      dot(x, y, 4, '#ffffff');
    }
    label(String(n), x1 + 30, y + 8, ease(t, start + n * 0.25, start + n * 0.25 + 0.5), 28, lime);
  });
}
function arrival(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 140,
    x1 = 1140,
    y = 360;
  const X = (h: number) => mix(x0, x1, (h - 6) / 6);
  line([[x0, y], [x1, y]], '#c9b9dd88', 1.5);
  for (let h = 6; h <= 12; h++) label(`${String(h).padStart(2, '0')}:00`, X(h), y + 40, 1, 18, muted, 'center');
  lensGlow(X(7.59), y, 40, '#8ab4ff', 0.9);
  label('neutrinos 07:35', X(7.59), y - 40, 1, 22, ink, 'center');
  const k = ease(t, 0.5, 4);
  line([[X(7.59), y + 2], [mix(X(7.59), X(10.67), k), y + 2]], '#ffd9c9aa', 4);
  lensGlow(X(10.67), y, 40 * k, '#fff4ea', k);
  label('first light on photographs ≈ 10:40', X(10.67), y - 40, k, 22, ink, 'center');
  label('≈ 3 hours ahead', (X(7.59) + X(10.67)) / 2, y + 100, on(t, 'three hours', 1), 28, lime, 'center');
}

// ── 09 Countless neutrinos; matching the theory ──────────────────────────
function flux(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#120f2c', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  streaks(t, 520, -0.15, 1200, neutrinoCol, 0.5);
  globe('earth', 640, 360, 150, { lon: g * 0.2 });
  streaks(t, 200, -0.15, 1200, neutrinoCol, 0.7, 50);
  label('≈ 10⁵⁸ neutrinos released', 640, 120, on(t, '10 to the', 1), 30, lime, 'center');
  label('trillions through every person', 640, 640, on(t, 'trillions', 1), 24, ink, 'center');
}
function theoryMatch(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 200,
    x1 = 1080,
    y0 = 560;
  line([[x0, y0], [x1, y0]], '#c9b9dd88', 1.5);
  label('neutrino energy →', x1, y0 + 40, 1, 20, muted, 'right');
  const curve = (u: number) => u ** 2 * Math.exp(-u * 4) * 34;
  const d = ease(t, 0.3, 3);
  line(path((u) => [mix(x0, x1, u * d), y0 - 300 * curve(u * d)], 120), '#c9b6ff', 2.5);
  label('core-collapse theory', 760, 260, d, 22, '#c9b6ff');
  const n = Math.floor(24 * ease(t, 1.5, 6));
  for (let i = 0; i < n; i++) {
    const u = 0.15 + 0.6 * hash(i * 13);
    lensGlow(mix(x0, x1, u), y0 - 300 * curve(u) + (hash(i) - 0.5) * 40, 10, '#8ab4ff', 0.8);
    dot(mix(x0, x1, u), y0 - 300 * curve(u) + (hash(i) - 0.5) * 40, 3, '#ffffff');
  }
  label('the two dozen detected', 760, 300, ease(t, 2, 3), 22, ink);
}

// ── 10 The wrong kind of star ─────────────────────────────────────────────
function progenitor(t: number, g: number) {
  dusk(g, 0.3);
  const z = 1.4 + 0.04 * t;
  framed(P.field, W / 2, H / 2, W + 80, H + 80, z, 0.47, 0.5);
  scrim();
  const [x, y] = framedPoint(P.field, W / 2, H / 2, W + 80, H + 80, z, 0.47, 0.5, 0.47, 0.5);
  c.strokeStyle = coral;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, 40 + 3 * Math.sin(t * 3), 0, tau);
  c.stroke();
  label('Sanduleak −69° 202', x + 50, y - 40, on(t, 'sanduleak', 1), 26, ink, 'left', 'title');
  label('≈ 20 solar masses', x + 50, y - 6, on(t, '20', 1), 24, lime);
}
function redBlue(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 23, 1);
  const k = ease(t, cue('blue super giant') - 0.5, cue('blue super giant') + 2);
  // Expected: a swollen red supergiant. Found: a compact blue one.
  const R = mix(250, 70, k);
  lensGlow(640, 360, R * 1.6, k > 0.5 ? '#9aa6f0' : '#f0878f', 0.5);
  sphere(640, 360, R, k > 0.5 ? ['#ffffff', '#c9d6ff', '#6d7fe0', '#1e2a6e'] : ['#ffe1cf', '#f0878f', '#873f40', '#2e1d2d']);
  label(k > 0.5 ? 'found: a blue supergiant' : 'expected: a red supergiant', 640, 660, 1, 26, ink, 'center');
  // A companion spiralling in, for the merger idea.
  const m = on(t, 'merging', 1.5);
  if (m > 0) {
    const a = t * 2,
      r = mix(260, 80, m);
    sphere(640 + r * Math.cos(a), 360 + r * 0.4 * Math.sin(a), 20, ['#fff4ea', '#ffd2a8', '#f0878f']);
  }
}

// ── 11 Powered by cobalt ──────────────────────────────────────────────────
function lightCurve(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 180,
    x1 = 1100,
    y0 = 560,
    y1 = 140;
  line([[x0, y0], [x1, y0]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label('brightness (log scale)', x0 - 10, y1 - 20, 1, 20, muted);
  label('days after the explosion →', x1, y0 + 40, 1, 20, muted, 'right');
  for (const d of [100, 200, 300, 400, 500]) label(String(d), mix(x0, x1, d / 550), y0 + 22, 1, 16, muted, 'center');
  const curve = (d: number) => (d < 85 ? 0.4 + 0.6 * Math.sin((d / 85) * Math.PI / 2) : 1 - ((d - 85) / 77) * 0.12);
  const draw = ease(t, 0.3, 6);
  const n = Math.floor(80 * draw);
  for (let i = 0; i < n; i++) {
    const d = 5 + i * 6.8;
    dot(mix(x0, x1, d / 550), mix(y0, y1, clamp(curve(d))) + 3 * (hash(i) - 0.5), 3.5, '#e8e4ff');
  }
  const half = on(t, 'seventy-seven', 1) || on(t, '77', 1);
  if (half > 0) {
    line([[mix(x0, x1, 150 / 550), mix(y0, y1, curve(150))], [mix(x0, x1, 450 / 550), mix(y0, y1, curve(450))]], lime, 2.5);
    label('halves every ≈ 77 days', mix(x0, x1, 300 / 550), mix(y0, y1, curve(300)) - 30, half, 26, lime, 'center');
  }
}
function decayChain(t: number, g: number) {
  dusk(g, 0.3);
  const nodes: [string, string, number, string][] = [
    ['nickel-56', '#f0878f', 260, ''],
    ['cobalt-56', '#b073c4', 640, 'into radioactive'],
    ['iron-56', '#cfd6e6', 1020, 'cobalt decays'],
  ];
  nodes.forEach(([n, col, x, ph], i) => {
    const a = ph ? on(t, ph, 1) : 1;
    if (a <= 0) return;
    lensGlow(x, 340, 90, col, 0.5 * a);
    for (let k = 0; k < 14; k++) {
      const ang = k * 2.4,
        r = 10 + 30 * Math.sqrt(k / 14);
      sphere(x + r * Math.cos(ang + t * 0.3), 340 + r * Math.sin(ang + t * 0.3), 11, [ '#ffffff', col, col + '99']);
    }
    label(n, x, 450, a, 26, ink, 'center', 'title');
    if (i > 0) arrow(nodes[i - 1][2] + 80, 340, x - 80, 340, '#ffd9c9', 3);
  });
  label('6 days', 450, 310, on(t, 'within days', 1), 22, lime, 'center');
  label('77 days', 830, 310, on(t, 'cobalt decays', 1), 22, lime, 'center');
  // Gamma rays flying off the cobalt.
  const gam = on(t, 'gamma rays', 1);
  for (let k = 0; k < 6; k++) {
    const f = (t * 0.7 + k / 6) % 1,
      a = (k / 6) * tau;
    if (gam > 0) line(path((u) => [640 + Math.cos(a) * (80 + 260 * f * u), 340 + Math.sin(a) * (80 + 260 * f * u) + 6 * Math.sin(u * 30)], 30), `rgba(221,246,94,${(0.7 * gam * (1 - f)).toFixed(2)})`, 2);
  }
  label('gamma rays detected', 640, 620, gam, 24, ink, 'center');
}

// ── 12 Where iron comes from ──────────────────────────────────────────────
function ironSeed(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 29, 2);
  const s = ease(t, 0.3, 10);
  for (let i = 0; i < 400; i++) {
    const a = hash(i) * tau,
      r = s * 520 * (0.3 + 0.7 * hash(i + 3));
    c.globalAlpha = 0.6 * (1 - s * 0.5);
    dot(640 + Math.cos(a) * r * 1.3, 360 + Math.sin(a) * r * 0.7, 1.6, hash(i + 5) > 0.5 ? '#cfd6e6' : '#ffd9c9');
  }
  c.globalAlpha = 1;
  lensGlow(640, 360, 120 * (1 - s) + 20, '#fff4ea', 0.8);
  label('several % of a Sun’s mass in iron', 640, 640, on(t, 'several percent', 1), 26, lime, 'center');
}
function earthCore(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 31, 1);
  globe('earth', 640, 360, 230, { lon: g * 0.15, lat: 0.2 });
  // A cut-away wedge showing the iron core.
  c.save();
  c.beginPath();
  c.moveTo(640, 360);
  c.arc(640, 360, 232, -0.2, 0.9);
  c.closePath();
  c.clip();
  sphere(640, 360, 232, ['#ffd2a8', '#f0878f', '#873f40']);
  sphere(640, 360, 125, ['#ffffff', '#cfd6e6', '#8a90a8']);
  c.restore();
  label('iron core', 900, 420, on(t, 'iron in the', 1), 24, ink);
  label('…and in your blood', 900, 460, on(t, 'blood', 1), 22, '#d8c9e6');
}

// ── 13/14 Rings and a ruler ───────────────────────────────────────────────
function hourglass(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 37, 1);
  const tilt = 0.6 + 0.15 * Math.sin(t * 0.2),
    spin = t * 0.15;
  const ring = (y: number, r: number, col: string, a: number) => {
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = col;
    c.lineWidth = 6;
    c.shadowColor = col;
    c.shadowBlur = 18;
    c.beginPath();
    c.ellipse(640 + Math.sin(spin) * y * 0.2, 360 - y * Math.cos(tilt), r, r * Math.sin(tilt) * 0.9, 0.3, 0, tau);
    c.stroke();
    c.restore();
  };
  ring(130, 230, '#f0878f', 0.85);
  ring(-130, 230, '#f0878f', 0.85);
  ring(0, 140, '#ffd9c9', 1);
  lensGlow(640, 360, 30, '#fff4ea', 0.9);
  label('gas shed thousands of years earlier', 640, 650, on(t, 'thousands of years', 1), 24, ink, 'center');
  const fl = on(t, 'first flash', 1);
  if (fl > 0) {
    const r = (Math.max(0, t - cue('first flash')) * 120) % 300 + 1;
    c.strokeStyle = `rgba(201,226,255,${(0.6 * (1 - r / 300)).toFixed(2)})`;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(640, 360, r, 0, tau);
    c.stroke();
  }
}
function ruler(t: number, g: number) {
  dusk(g, 0.3);
  // Side view: the ring, tilted; light reaches the near side first.
  const cx = 460,
    cy = 360;
  c.strokeStyle = '#ffd9c9';
  c.lineWidth = 5;
  c.beginPath();
  c.ellipse(cx, cy, 200, 70, 0, 0, tau);
  c.stroke();
  lensGlow(cx, cy, 30, '#fff4ea', 0.9);
  const near = on(t, 'near side', 1),
    far = on(t, 'far side', 1);
  lensGlow(cx, cy + 70, 40 * near, '#fff4ea', near);
  lensGlow(cx, cy - 70, 40 * far, '#fff4ea', far);
  label('to Earth ↓', cx, cy + 160, 1, 20, muted, 'center');
  label('near side lights first', cx + 230, cy + 80, near, 20, ink);
  label('far side later', cx + 230, cy - 70, far, 20, ink);
  // Delay → size; angle → distance.
  const d = on(t, 'comparing the two', 1.2);
  label('delay → true size · angle → distance', 900, 150, on(t, 'known speed', 1), 22, ink, 'center');
  label('≈ 168,000 light-years ± 5%', 900, 200, d, 30, lime, 'center');
}

// ── 21 Light echoes ───────────────────────────────────────────────────────
function echoGeometry(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 41, 1);
  // Side view: supernova left, Earth far right, dust sheets between.
  const sx = 180,
    sy = 360,
    ex = 1140;
  lensGlow(sx, sy, 40, '#fff4ea', 0.9);
  globe('earth', ex, sy, 16, { lon: g * 0.3 });
  for (const x of [520, 720]) {
    c.fillStyle = grad(x - 20, 0, 40, 0, ['#b073c400', '#b073c455', '#b073c400']);
    c.fillRect(x - 20, 100, 40, 520);
  }
  label('dust sheets', 620, 90 + 20, on(t, 'sheets of dust', 1), 22, ink, 'center');
  line([[sx, sy], [ex, sy]], '#ffd9c988', 2);
  const f = (t * 0.25) % 1;
  for (const [x, yy] of [[520, 180], [720, 140]] as [number, number][]) {
    const p1 = f * 2,
      p2 = Math.max(0, f * 2 - 1);
    line([[sx, sy], [mix(sx, x, Math.min(1, p1)), mix(sy, yy, Math.min(1, p1))]], '#ffd9c966', 1.5);
    if (p2 > 0) line([[x, yy], [mix(x, ex, p2), mix(yy, sy, p2)]], '#ffd9c966', 1.5);
  }
  label('longer path → arrives later', 640, 640, on(t, 'path was longer', 1), 24, ink, 'center');
}
function echoRings(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.wide, W / 2, H / 2, W + 80, H + 80, 1.3 + 0.02 * t, 0.45, 0.45);
  c.fillStyle = '#0d0a1e88';
  c.fillRect(-40, -40, W + 80, H + 80);
  const cx = 640,
    cy = 360;
  lensGlow(cx, cy, 20, '#fff4ea', 0.9);
  for (const [r0, rate] of [[60, 14], [110, 9]]) {
    const r = r0 + rate * t;
    c.strokeStyle = 'rgba(255,217,201,0.6)';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(cx, cy, r, 0, tau);
    c.stroke();
  }
  label('light echoes (schematic)', 640, 650, ease(t, 0.5, 1.5), 22, muted, 'center');
}

// ── 15 Hot spots ──────────────────────────────────────────────────────────
function shockRing(t: number, g: number) {
  dusk(g, 0.3);
  c.save();
  c.translate(640, 360);
  c.scale(1, 0.75);
  c.strokeStyle = '#ffd9c9';
  c.lineWidth = 10;
  c.beginPath();
  c.arc(0, 0, 230, 0, tau);
  c.stroke();
  const s = ease(t, 0.3, 12);
  lensGlow(0, 0, 230 * s, '#c9b6ff', 0.4);
  c.strokeStyle = '#c9e2ff';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, 230 * s, 0, tau);
  c.stroke();
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * tau,
      on2 = ease(s, 0.85 + 0.12 * hash(k), 0.95 + 0.12 * hash(k));
    lensGlow(230 * Math.cos(a), 230 * Math.sin(a), 28 * on2, '#fff4ea', on2);
  }
  c.restore();
  label('thousands of km/s', 640, 640, on(t, 'thousands of kilometres', 1) || on(t, 'thousands of kilometers', 1), 26, lime, 'center');
}
function hotspotSeq(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const imgs = [P.s1999, P.s2000, P.s2001, P.hst],
    dates = ['1999', '2000', '2001', '2011'];
  const k = Math.min(3, Math.floor(t / 2.6)),
    f = t - k * 2.6;
  const zoom = (i: number) => (i === 3 ? 2.9 : 1.05) + 0.02 * t;
  if (k > 0 && f < 0.7) framed(imgs[k - 1], W / 2, H / 2, 900, 700, zoom(k - 1), 0.5, 0.5);
  c.globalAlpha = k > 0 ? ease(f, 0, 0.7) : 1;
  framed(imgs[k], W / 2, H / 2, 900, 700, zoom(k), 0.5, 0.5);
  c.globalAlpha = 1;
  label(dates[k], 1040, 600, 1, 34, ink, 'left', 'title');
  label('Hubble', 1040, 640, 1, 20, muted);
}

// ── 17 The missing neutron star ───────────────────────────────────────────
function webbZoom(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.0 + 1.2 * ease(t, 0.5, 12);
  framed(P.webb, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.48);
  scrim();
  const glow = on(t, 'glowing in a way', 1.5);
  const [x, y] = framedPoint(P.webb, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.48, 0.5, 0.48);
  lensGlow(x, y, 60 * glow, lime, 0.7 * glow);
  label('Webb · 2024: a likely neutron star at the centre', 80, 630, on(t, 'neutron star', 1), 24, ink);
  void g;
}

// ── 18/19 The next one ────────────────────────────────────────────────────
function galaxyRate(t: number, g: number) {
  dusk(g, 0.3);
  c.globalAlpha = 0.9;
  framed(P.milky, W / 2, H / 2, W + 80, H + 80, 1.1 + 0.01 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  // Hidden explosions behind dust.
  for (let k = 0; k < 5; k++) {
    const f = ((t * 0.3 + k / 5) % 1),
      x = 200 + k * 220,
      y = 360 + 40 * Math.sin(k * 2);
    lensGlow(x, y, 50 * Math.sin(f * Math.PI), '#ffd9c9', 0.35);
  }
  label('≈ 2 per century in our galaxy, mostly hidden by dust', 640, 640, on(t, 'couple of times', 1), 24, lime, 'center');
}
function snews(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 43, 1);
  globe('earth', 640, 380, 240, { lon: 0.8 + 0.05 * t, lat: 0.4 });
  const sites: [number, number][] = [[520, 300], [820, 280], [700, 420], [600, 470], [760, 360]];
  sites.forEach(([x, y], i) => {
    lensGlow(x, y, 22, '#8ab4ff', 0.9);
    dot(x, y, 3.5, '#fff');
    sites.slice(i + 1).forEach(([x2, y2]) => {
      const f = (t * 0.5 + i * 0.2) % 1;
      line([[x, y], [mix(x, x2, f), mix(y, y2, f)]], '#c9b6ff66', 1.2);
    });
  });
  const alert = on(t, 'send out an alert', 1);
  if (alert > 0) for (let k = 0; k < 3; k++) {
    const r = ((t * 120 + k * 120) % 360) + 260;
    c.strokeStyle = `rgba(255,217,201,${(0.5 * alert * (1 - (r - 260) / 360)).toFixed(2)})`;
    c.beginPath();
    c.arc(640, 380, r, 0, tau);
    c.stroke();
  }
  label('Supernova Early Warning System', 640, 100, on(t, 'early warning', 1), 26, ink, 'center', 'title');
}
function superK(t: number, g: number) {
  tankScene(t, g, true);
  label('Super-Kamiokande · ≈ 50,000 tonnes', 640, 650, on(t, '50000', 1) || on(t, 'super-kamiokande', 1) || ease(t, 1, 2), 26, lime, 'center');
  label('thousands of flashes', 640, 170, on(t, 'thousands', 1), 22, ink, 'center');
}

// ── 20 Ending ─────────────────────────────────────────────────────────────
function crossing(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#120f2c', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 180, 47, 4);
  // From the explosion at left to the Earth at right.
  lensGlow(120, 360, 120, '#ffd9c9', 0.6);
  globe('earth', 1120, 360, 60, { lon: g * 0.2 });
  for (let i = 0; i < 24; i++) {
    const f = (t * 0.12 + hash(i)) % 1,
      y = 360 + (hash(i + 4) - 0.5) * 120 * (1 - f);
    const x = mix(120, 1250, f);
    line([[x - 30, y], [x, y]], neutrinoCol, 1.6);
    if (Math.abs(x - 1120) < 20 && hash(i + 9) > 0.7) lensGlow(1120, 360, 40, '#8ab4ff', 0.9);
  }
  label('≈ 24 neutrinos caught', 1120, 470, on(t, 'two dozen', 1), 26, lime, 'center');
}
function credits(t: number) {
  cover(P.wide, 1.2 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Hubble images · NASA, ESA (CC BY 4.0) · Webb image · NASA, ESA, CSA, STScI',
    'Multiwavelength view · NASA, ESA, ALMA, Chandra',
    'Star interior, detectors, timelines and charts are schematic',
  ];
  text('The Star That Sent Word Ahead', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 280 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 21));
  text('Mysteries of the Sky', 82, 480, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate,
  neutrinoRain,
  title: (t) => title(t),
  plate,
  southSky,
  lmcDistance,
  specks,
  timeline,
  fieldPhoto: photoShot(() => P.field, 0.5, 0.5, 'SN 1987A in the Large Magellanic Cloud · Hubble', 1.05, 0.03),
  onion,
  collapse,
  bounce,
  energyShare,
  race,
  tank,
  detectorsGlobe,
  cherenkov,
  events,
  arrival,
  flux,
  theoryMatch,
  progenitor,
  redBlue,
  lightCurve,
  decayChain,
  ironSeed,
  earthCore,
  hstPhoto: photoShot(() => P.hst20, 0.5, 0.5, 'SN 1987A and its rings · Hubble', 1.05, 0.03),
  hourglass,
  ruler,
  echoGeometry,
  echoRings,
  shockRing,
  hotspotSeq: (t) => hotspotSeq(t),
  webbEnd: photoShot(() => P.webb, 0.5, 0.48, 'SN 1987A · Webb', 1.1, 0.03),
  debris: photoShot(() => P.multi, 0.5, 0.5, 'Hubble, Chandra and ALMA', 1.0, 0.04),
  webbZoom,
  galaxyRate,
  snews,
  superK,
  crossing,
  credits: (t) => credits(t),
};
void cutaway;
void blush;
arriveByMosaic(['title', 'fieldPhoto', 'hstPhoto', 'hotspotSeq', 'debris']);
cutTo(['events', 'flux']);
Object.assign(window, { sn1987aFrame: episodeFrame(scenes) });
