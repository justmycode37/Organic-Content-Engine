// "The Universe Is Expanding at Two Different Speeds" (the Hubble tension).
// NGC 5584, NGC 5468, the Hubble and Webb pixels of one Cepheid field, NGC 4258,
// the lensed quasars, NGC 4993, LIGO Hanford, Webb's mirror, launch and first view
// from space, Planck, its CMB map, ACT, SPT, the Mayall telescope, Gaia's sky,
// RS Puppis, SN 1994D, the Ultra Deep Field, DESI's map and the portraits are real
// images, palette-graded; ladders, number lines and mechanism diagrams are
// schematic. Chartreuse marks measured expansion-rate values only.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, dusk, sphere, framed, label, stars, photoShot, grad, line, lensGlow, arrow, scrim } from './sky-kit.ts';
import words from './hubble-tension/words.json';
import n5584Url from './hubble-tension/ngc5584.jpg';
import n5468Url from './hubble-tension/ngc5468.jpg';
import hstFieldUrl from './hubble-tension/hst-field.jpg';
import jwstFieldUrl from './hubble-tension/jwst-field.jpg';
import launchUrl from './hubble-tension/launch.jpg';
import webbSpaceUrl from './hubble-tension/webbspace.jpg';
import sptUrl from './hubble-tension/spt.jpg';
import actUrl from './hubble-tension/act.jpg';
import mayallUrl from './hubble-tension/mayall.jpg';
import planckUrl from './hubble-tension/planck.jpg';
import m106Url from './hubble-tension/m106b.jpg';
import lensesUrl from './hubble-tension/lenses.jpg';
import kilonovaUrl from './hubble-tension/kilonova.jpg';
import jwstUrl from './hubble-tension/jwst.jpg';
import freedmanUrl from './hubble-tension/freedman.jpg';
import ligoUrl from './hubble-tension/ligo.jpg';
import cmbUrl from './cmb/map-planck.jpg';
import gaiaUrl from './eclipse-1919/gaia.jpg';
import rspupUrl from './leavitt/rspup.jpg';
import hubbleUrl from './leavitt/hubble.jpg';
import riessUrl from './dark-energy/riess.jpg';
import snUrl from './dark-energy/sn1994d.jpg';
import udfUrl from './dark-energy/udf.jpg';
import desiUrl from './dark-energy/desi.jpg';

setTimeline(words as [string, number][]);
const raw = {
  n5584: load(n5584Url),
  n5468: load(n5468Url),
  hstField: load(hstFieldUrl),
  jwstField: load(jwstFieldUrl),
  launch: load(launchUrl),
  webbSpace: load(webbSpaceUrl),
  spt: load(sptUrl),
  act: load(actUrl),
  mayall: load(mayallUrl),
  planck: load(planckUrl),
  m106: load(m106Url),
  lenses: load(lensesUrl),
  kilonova: load(kilonovaUrl),
  jwst: load(jwstUrl),
  freedman: load(freedmanUrl),
  ligo: load(ligoUrl),
  cmb: load(cmbUrl),
  gaia: load(gaiaUrl),
  rspup: load(rspupUrl),
  hubble: load(hubbleUrl),
  riess: load(riessUrl),
  sn: load(snUrl),
  udf: load(udfUrl),
  desi: load(desiUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
const portraits = ['freedman', 'hubble', 'riess', 'jwst', 'ligo', 'launch', 'webbSpace', 'spt', 'act', 'mayall', 'planck'];
Object.assign(window, {
  motionAssetsReady: Promise.all(Object.values(raw).map((i) => i.decode())).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, portraits.includes(k) ? 1.1 : k === 'desi' ? 1.3 : k === 'cmb' ? 0.95 : 1.05);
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
function night(g: number, n = 120, seed = 3) {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#120d26']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, n, seed, 0.3);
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
  line([[x0, y1], [x1, y1]], '#c9b9dd99', 2.2);
  line([[x0, y0], [x0, y1]], '#c9b9dd99', 2.2);
  label(xl, x1, y1 + 66, 1, 21, muted, 'right');
  label(yl, x0 - 8, y0 - 16, 1, 21, muted, 'left');
}
function star(x: number, y: number, r: number, hot = false) {
  lensGlow(x, y, r * 4, hot ? '#d6d0ff' : '#ffe1cf', 0.6);
  sphere(x, y, r, hot ? ['#ffffff', '#e9e2ff', '#a99cf0', '#3b3c9a'] : ['#ffffff', '#fffbe8', '#ffd9a8', '#c46d65']);
}
function portrait(key: string, name: string, line1: string, fy = 0.3) {
  return (t: number, g: number) => {
    dusk(g, 0.5);
    framed(P[key], 860, 360, 500, 660, 1.03 + 0.02 * t, 0.5, fy);
    label(name, 110, 540, ease(t, 0.4, 1.3), 42, ink, 'left', 'title');
    label(line1, 112, 590, ease(t, 0.8, 1.7), 22, muted);
  };
}
/** A measured value as a big chartreuse number beside a real image. */
function valueCard(key: () => string, big: string, pm: string, who: string, note = '', fy = 0.5) {
  return (t: number, g: number) => {
    dusk(g, 0.35);
    framed(P[key()], 900, 360, 620, 720, 1.05 + 0.02 * t, 0.5, fy);
    c.fillStyle = grad(0, 0, W * 0.62, 0, ['#0d0a1ef8', '#0d0a1ec0', '#0d0a1e00']);
    c.fillRect(-40, -40, W * 0.7, H + 80);
    label(who, 110, 210, ease(t, 0.2, 1), 18, muted, 'left', 'caps');
    const k = ease(t, 0.5, 1.6);
    label(big, 104, 370, k, 132, lime, 'left', 'title');
    label(pm, 112, 440, ease(t, 1, 2), 40, lime, 'left', 'title');
    label('km/s per megaparsec', 112, 500, ease(t, 1.2, 2.2), 22, muted);
    if (note) label(note, 112, 590, ease(t, 2, 3), 22, ink);
  };
}
type Row = { name: string; v: number; lo: number; hi: number; a: number; dim?: boolean; tag?: string };
/** Measured values with their error bars on a common Hubble-constant axis. */
function numberLine(rows: Row[], o: { lo?: number; hi?: number; y0?: number; dy?: number; bands?: [number, number, string, number][] } = {}) {
  const lo = o.lo ?? 62,
    hi = o.hi ?? 78,
    x0 = 420,
    x1 = 1140,
    y0 = o.y0 ?? 190,
    dy = o.dy ?? 82;
  const X = (v: number) => mix(x0, x1, (v - lo) / (hi - lo));
  const yb = y0 + dy * rows.length;
  for (const [a, b, col, al] of o.bands ?? []) {
    if (al <= 0) continue;
    c.globalAlpha = al;
    c.fillStyle = grad(0, y0 - 50, 0, yb, [col + '00', col + '40', col + '00']);
    c.fillRect(X(a), y0 - 50, X(b) - X(a), yb - y0 + 50);
    c.globalAlpha = 1;
  }
  line([[x0, yb], [x1, yb]], '#c9b9dd99', 2.2);
  for (let v = Math.ceil(lo / 2) * 2; v <= hi; v += 2) {
    line([[X(v), yb], [X(v), yb + 9]], '#c9b9dd99', 2.2);
    label(String(v), X(v), yb + 38, 1, 19, muted, 'center');
  }
  label('km/s per megaparsec', x1, yb + 74, 1, 18, muted, 'right');
  rows.forEach((r, i) => {
    if (r.a <= 0.01) return;
    const y = y0 + dy * i;
    c.save();
    c.globalAlpha = r.a * (r.dim ? 0.45 : 1);
    const w = r.dim ? 2.4 : 3.6;
    line([[X(r.lo), y], [X(r.hi), y]], lime, w);
    line([[X(r.lo), y - 9], [X(r.lo), y + 9]], lime, w);
    line([[X(r.hi), y - 9], [X(r.hi), y + 9]], lime, w);
    lensGlow(X(r.v), y, 22, '#ddf65e', 0.5);
    dot(X(r.v), y, 8, lime);
    c.restore();
    label(r.name, x0 - 30, y + 8, r.a, 23, r.dim ? muted : ink, 'right');
    label(r.tag ?? r.v.toFixed(r.v % 1 ? (String(r.v).split('.')[1].length > 1 ? 2 : 1) : 0), X(r.hi) + 16, y + 8, r.a * (r.dim ? 0.6 : 1), 23, lime);
  });
  return X;
}

// ── 01 Two numbers, one universe ──────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.n5584, 820, 360, 600, 600, 1.03 + 0.03 * t, 0.5, 0.5);
  label('NGC 5584', 110, 520, ease(t, 0.5, 1.5), 44, plateInk, 'left', 'title');
  label('72 million light-years away', 112, 570, ease(t, 1, 2), 22, plateInk);
  const size = W / 16,
    fill = ease(t, 3, 5.5) * 0.3 + ease(t, 5.5, 7.5) * 0.7;
  const zoom = 1.12 + 0.02 * t;
  for (let i = 0; i < 16 * 9; i++) {
    const a2 = hash(i * 3 + 11),
      kind = hash(i * 7 + 5);
    if (a2 > fill) continue;
    const qx = (i % 16) * size,
      qy = Math.floor(i / 16) * size,
      sz = size * (0.55 + 0.45 * clamp((fill - a2) * 8));
    // every tile settles onto the same full-frame galaxy, so the mosaic resolves into one picture
    const settled = t > 7.4 + 1.2 * hash(i * 5 + 2);
    c.save();
    c.beginPath();
    c.rect(qx + (size - sz) / 2, qy + (size - sz) / 2, sz, sz);
    c.clip();
    if (settled) cover(P.n5584, zoom, 0.5, 0.5);
    else cover(kind < 0.45 ? P.n5584 : kind < 0.65 ? P.n5468 : kind < 0.85 ? P.cmb : P.lenses, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  // the thumbnail: 67 ≠ 73 over the galaxy
  const k = ease(t, 8.4, 9.4);
  if (k > 0) {
    c.globalAlpha = k;
    c.fillStyle = grad(0, 0, 0, H, ['#0d0a1e00', '#0d0a1ea0', '#0d0a1e00']);
    c.fillRect(-40, 160, W + 80, 400);
    c.globalAlpha = 1;
    label('67', 420, 410, k, 170, lime, 'center', 'title');
    label('≠', 640, 400, ease(t, 8.9, 9.8), 150, ink, 'center', 'title');
    label('73', 860, 410, k, 170, lime, 'center', 'title');
  }
}
function bigOver(key: string, num: string, line1: string, fx = 0.5, fy = 0.5, zoom = 1.08) {
  return (t: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    framed(P[key], W / 2, H / 2, W + 80, H + 80, zoom + 0.03 * t, fx, fy);
    c.fillStyle = grad(0, 0, W * 0.55, 0, ['#0d0a1ee0', '#0d0a1e80', '#0d0a1e00']);
    c.fillRect(-40, -40, W * 0.6, H + 80);
    label(num, 110, 400, ease(t, 0.3, 1.2), 150, lime, 'left', 'title');
    label(line1, 116, 470, ease(t, 0.8, 1.6), 24, ink);
  };
}
const galaxy73 = bigOver('n5584', '≈ 73', 'measured from nearby galaxies', 0.6, 0.5, 1.15);
const cmb67 = bigOver('cmb', '≈ 67', 'predicted from the oldest light', 0.5, 0.5, 1.6);
function twoNumbers(t: number, g: number) {
  dusk(g, 0.3);
  const a = 1;
  c.globalAlpha = a;
  framed(P.n5584, 340, 300, 460, 400, 1.1 + 0.02 * t, 0.5, 0.5);
  framed(P.cmb, 940, 300, 460, 400, 1.8 + 0.03 * t, 0.45, 0.5);
  c.globalAlpha = 1;
  label('73', 340, 600, ease(t, 0, 0.6), 96, lime, 'center', 'title');
  label('67', 940, 600, ease(t, 0.2, 0.8), 96, lime, 'center', 'title');
  label('≠', 640, 590, ease(t, 1.5, 2.5) * (0.75 + 0.25 * Math.sin(g * 2)), 110, coral, 'center', 'title');
  label('nearby galaxies', 340, 140, a, 20, muted, 'center', 'caps');
  label('the early universe', 940, 140, a, 20, muted, 'center', 'caps');
}
const webbMirror = photoShot(() => P.jwst, 0.5, 0.45, 'Webb’s 6.5-metre mirror in testing · NASA/Chris Gunn', 1.05, 0.03);
const webbN5584 = photoShot(() => P.n5584, 0.42, 0.45, 'NGC 5584 seen by Webb and Hubble · NASA, ESA, CSA, A. Riess (JHU/STScI)', 1.5, 0.04);
function gapQuestion(t: number, g: number) {
  dusk(g, 0.25);
  const X = numberLine(
    [
      { name: 'early universe', v: 67.4, lo: 66.9, hi: 67.9, a: ease(t, 0.3, 1.2) },
      { name: 'nearby galaxies', v: 73.04, lo: 72.0, hi: 74.08, a: ease(t, 0.8, 1.7) },
    ],
    { y0: 260, dy: 120 },
  );
  label('?', X(70.2), 350, ease(t, 1.5, 2.5) * (0.85 + 0.15 * Math.sin(g * 1.6)), 120, ink, 'center', 'title');
  label('why does the gap refuse to close?', 640, 140, on(t, 'refuses to close', 1), 24, ink, 'center');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.n5468, 900, 360, 820, 820, 1.08 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 250, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The universe is expanding at', 80, 320, ease(t, 0.6, 1.5), 28, ink, 'left');
  label('Two Different', 76, 410, ease(t, 0.8, 1.9), 72, ink, 'left', 'title');
  label('Speeds', 76, 494, ease(t, 1, 2.1), 72, ink, 'left', 'title');
}

// ── 02 The number that sets the scale ─────────────────────────────────────
function expansion(t: number, g: number) {
  night(g, 140, 5);
  const s = 0.8 + 0.25 * ease(t, 0.5, 12);
  c.strokeStyle = '#a99cf026';
  c.lineWidth = 1;
  for (let i = -6; i <= 6; i++) {
    line([[640 + i * 110 * s, -40], [640 + i * 110 * s, H + 40]], '#a99cf022', 1);
    line([[-40, 360 + i * 110 * s], [W + 40, 360 + i * 110 * s]], '#a99cf022', 1);
  }
  dot(640, 360, 5, '#ffffff');
  lensGlow(640, 360, 24, '#ffffff', 0.5);
  label('us', 640, 398, 1, 16, muted, 'center');
  const k = on(t, 'the farther away', 1.5);
  for (let i = 0; i < 22; i++) {
    const gx = Math.round((hash(i) - 0.5) * 10),
      gy = Math.round((hash(i + 40) - 0.5) * 6);
    if (!gx && !gy) continue;
    const x = 640 + gx * 110 * s + 18 * (hash(i + 2) - 0.5),
      y = 360 + gy * 110 * s + 18 * (hash(i + 3) - 0.5);
    galaxy(x, y, 18 + 8 * hash(i + 4), 1, hash(i) * 3, Math.hypot(gx, gy) > 3 ? '#f0878f' : '#ffd9c9');
    arrow(x, y, x + (x - 640) * 0.22 * k, y + (y - 360) * 0.22 * k, '#f0878fa0', 1.6);
  }
  label('space itself stretches', 640, 120, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('farther → faster', 640, 636, k, 24, ink, 'center');
}
function unitCard(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 220,
    x1 = 1080,
    y0 = 170,
    y1 = 560;
  axes(x0, y0, x1, y1, 'distance (megaparsecs) →', 'speed away (km/s)');
  const X = (d: number) => mix(x0, x1, d / 11),
    Y = (v: number) => mix(y1, y0, v / 800);
  for (let d = 0; d <= 10; d += 2) label(String(d), X(d), y1 + 28, 1, 15, muted, 'center');
  const k = ease(t, 0.5, 4);
  line([[X(0), Y(0)], [X(10.6 * k), Y(70 * 10.6 * k)]], coral, 2.6);
  const a1 = on(t, 'megaparsec away moves', 1),
    a2 = on(t, 'megaparsecs away at', 1);
  if (a1 > 0) {
    c.globalAlpha = a1;
    line([[X(1), y1], [X(1), Y(70)]], '#c9b9dd88', 1);
    galaxy(X(1), Y(70), 16, 1, 0.3);
    c.globalAlpha = 1;
    label('1 Mpc → 70 km/s', X(1) + 20, Y(70) - 20, a1, 20, ink);
  }
  if (a2 > 0) {
    c.globalAlpha = a2;
    line([[X(10), y1], [X(10), Y(700)]], '#c9b9dd88', 1);
    galaxy(X(10), Y(700), 16, 1, 0.3, '#f0878f');
    c.globalAlpha = 1;
    label('10 Mpc → 700 km/s', X(10) - 20, Y(700) - 24, a2, 20, ink, 'right');
  }
  label('Hubble constant = extra speed per megaparsec', 640, 120, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('1 megaparsec ≈ 3.26 million light-years', x1, 500, on(t, 'which is about', 1), 20, muted, 'right');
  label('tied to the size and age of the universe', 300, 250, on(t, 'that single number', 1), 22, coral, 'left');
}

// ── 03 Fifty or a hundred ─────────────────────────────────────────────────
const hubblePortrait = portrait('hubble', 'Edwin Hubble', '1929: about 500, far too high', 0.35);
function historyChart(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 220,
    x1 = 1080,
    y0 = 160,
    y1 = 560;
  axes(x0, y0, x1, y1, 'year →', 'Hubble constant');
  const X = (yr: number) => mix(x0, x1, (yr - 1920) / 105),
    Y = (v: number) => mix(y1, y0, (Math.log10(v) - Math.log10(30)) / (Math.log10(700) - Math.log10(30)));
  [1930, 1960, 1990, 2020].forEach((yr) => label(String(yr), X(yr), y1 + 30, 1, 15, muted, 'center'));
  [50, 100, 200, 500].forEach((v) => label(String(v), x0 - 12, Y(v) + 6, 1, 14, muted, 'right'));
  label('(log scale)', x0 + 10, y0 + 10, 1, 14, muted);
  const a0 = ease(t, 0.3, 1.2);
  lensGlow(X(1929), Y(500), 30, '#ddf65e', 0.5 * a0);
  dot(X(1929), Y(500), 7 * a0, lime);
  label('≈ 500', X(1929) + 18, Y(500) + 6, a0, 20, lime);
  const a1 = on(t, 'for decades', 1.2) || ease(t, 1, 2);
  c.setLineDash([6, 8]);
  c.globalAlpha = a1 * (0.55 + 0.2 * Math.sin(g * 2));
  line([[X(1955), Y(50)], [X(1995), Y(50)]], lime, 2);
  line([[X(1955), Y(100)], [X(1995), Y(100)]], lime, 2);
  c.setLineDash([]);
  c.globalAlpha = 1;
  label('≈ 50', X(1953), Y(50) + 6, a1, 20, lime, 'right');
  label('≈ 100', X(1953), Y(100) + 6, a1, 20, lime, 'right');
  // schematic: estimates swinging between the two camps, year by year
  const k1 = (on(t, 'astronomers argued', 5) || ease(t, 1, 6)) * 13;
  const swing: [number, number][] = [];
  for (let i = 0; i <= Math.min(13, k1); i++) {
    const yr = 1956 + i * 3,
      v = (i % 2 ? 96 : 52) * (1 + 0.06 * (hash(i + 400) - 0.5));
    swing.push([X(yr), Y(v)]);
  }
  if (swing.length > 1) line(swing, '#ffe1cfaa', 1.8);
  swing.forEach(([x, y], i) => dot(x, y, i === swing.length - 1 ? 5 : 3.2, blush));
  label('decades of argument', X(1975), Y(160), a1, 22, ink, 'center');
  const a2 = on(t, 'using the hubble space', 1);
  line([[X(2001), Y(64)], [X(2001), Y(80)]], lime, 3 * a2);
  lensGlow(X(2001), Y(72), 30, '#ddf65e', 0.5 * a2);
  dot(X(2001), Y(72), 7 * a2, lime);
  label('2001: 72 ± 8', X(2001) + 20, Y(72) + 8, a2, 22, lime, 'left');
}
const freedmanPhoto = portrait('freedman', 'Wendy Freedman', 'led the Hubble Key Project', 0.3);

// ── 04 Two roads to one number ────────────────────────────────────────────
function twoRoads(t: number, g: number) {
  dusk(g, 0.3);
  const aL = ease(t, 0.2, 1.4),
    aR = aL,
    aM = on(t, 'both roads must', 1.2),
    slide = 60 * (1 - ease(t, 0.2, 2));
  // left road: nearby galaxies
  c.globalAlpha = aL * (0.55 + 0.45 * (on(t, 'the first is direct', 1) || ease(t, 4, 5)));
  framed(P.n5584, 300 - slide, 250, 440, 330, 1.15 + 0.02 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  label('nearby galaxies', 300, 450, aL, 24, ink, 'center');
  label('measure distances and speeds', 300, 486, on(t, 'measure the distances', 1), 18, muted, 'center');
  const pl = path((u) => [mix(300, 640, u), mix(510, 610, u * u)], 60).slice(0, Math.floor(60 * on(t, 'how fast they are', 2.5)) + 1);
  line(pl, coral, 3);
  // right road: the baby picture, the model
  c.globalAlpha = aR * (0.55 + 0.45 * (on(t, 'the second is indirect', 1) || ease(t, 11, 12)));
  framed(P.cmb, 980 + slide, 250, 440, 330, 1.9 + 0.03 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  label('the baby universe', 980, 450, aR, 24, ink, 'center');
  label('ingredients → standard model', 980, 486, on(t, 'work out its ingredients', 1), 18, muted, 'center');
  const pr = path((u) => [mix(980, 640, u), mix(510, 610, u * u)], 60).slice(0, Math.floor(60 * on(t, 'almost fourteen billion', 2.5)) + 1);
  line(pr, lilac, 3);
  lensGlow(640, 610, 60, '#ffe1cf', aM * (0.6 + 0.3 * Math.sin(g * 2)));
  label('measured today', 420, 600, on(t, 'how fast they are', 1), 18, coral, 'center');
  label('predicted for today', 860, 600, on(t, 'almost fourteen billion', 1), 18, lilac, 'center');
  label('same answer?', 640, 560, aM, 26, ink, 'center');
}

// ── 05 Triangles in the sky · the ladder ──────────────────────────────────
function ladder(rung: number) {
  return (t: number, g: number) => {
    dusk(g, 0.3);
    stars(g, 60, 21, 0.3);
    const rungs: [string, string, string][] = [
      ['geometry', 'parallax · eclipsing stars · masers', 'up to ≈ 25 million ly'],
      ['Cepheids', 'pulsing stars, in the same galaxies', 'to ≈ 130 million ly'],
      ['type Ia supernovae', 'exploding stars', 'billions of ly'],
    ];
    const lx = (u: number) => mix(250, 560, u),
      ly = (u: number) => mix(600, 140, u);
    line([[lx(0) - 50, ly(0)], [lx(1.05) - 50, ly(1.05)]], '#c9b9dd77', 3);
    line([[lx(0) + 50, ly(0)], [lx(1.05) + 50, ly(1.05)]], '#c9b9dd77', 3);
    rungs.forEach(([name, sub, reach], i) => {
      const u = 0.12 + i * 0.32,
        a = rung === 0 ? ease(t, 0.4 + i * 0.8, 1.2 + i * 0.8) : 1,
        hi = rung === 0 || rung === i + 1;
      const x = lx(u),
        y = ly(u);
      line([[x - 50, y], [x + 50, y]], hi ? '#ffe1cf' : '#c9b9dd55', hi ? 5 : 3);
      if (hi && rung) lensGlow(x, y, 80, '#ffe1cf', 0.3 + 0.1 * Math.sin(g * 2));
      label(name, x + 90, y - 4, a * (hi ? 1 : 0.45), 28, hi ? ink : muted, 'left', 'title');
      label(sub, x + 92, y + 30, a * (hi ? 1 : 0.4), 18, muted);
      label(reach, 1150, y + 8, a * (hi ? 1 : 0.4), 18, lilac, 'right');
    });
    if (rung === 3)
      for (let i = 0; i < 24; i++) {
        const a = on(t, 'only a few dozen', 0.3 + i * 0.06) || ease(t, 4 + i * 0.08, 4.5 + i * 0.08);
        const gx = 700 + (i % 12) * 38,
          gy = 582 + Math.floor(i / 12) * 34;
        lensGlow(gx, gy, 14, '#ffd9c9', 0.7 * a);
        dot(gx, gy, 3.4 * a, blush);
      }
    label('the expansion rate', lx(1.08), ly(1.08) - 10, rung === 0 ? ease(t, 3, 4) : 0.6, 22, coral, 'center');
    label('THE DISTANCE LADDER', 110, 636, 0.8, 16, muted, 'left', 'caps');
  };
}
function parallax(t: number, g: number) {
  night(g, 160, 9);
  const sx = 640,
    sy = 540;
  c.strokeStyle = '#c9b9dd55';
  c.lineWidth = 1.5;
  c.beginPath();
  c.ellipse(sx, sy, 260, 70, 0, 0, tau);
  c.stroke();
  star(sx, sy, 16);
  const a = Math.sin(t * 0.7);
  const ex = sx + 260 * a,
    ey = sy + 70 * Math.cos(t * 0.7);
  sphere(ex, ey, 9, ['#e9f3ff', '#7fa6e0', '#2b4b8a', '#0d1a33']);
  const nx = 640,
    ny = 220;
  // background stars and the near star's shift against them
  for (let i = 0; i < 9; i++) dot(380 + i * 65, 110 + 18 * hash(i), 2.2, '#e8e4ff');
  const shift = -a * 70;
  line([[ex, ey], [nx, ny]], '#ffd9c988', 1.4);
  line([[nx, ny], [nx + (nx - ex) * 0.4, ny + (ny - ey) * 0.4]], '#ffd9c944', 1.2);
  star(nx, ny, 9, true);
  dot(nx + shift, 110, 5, coral);
  label('where the near star appears', nx + shift, 92, ease(t, 1, 2), 16, coral, 'center');
  label('Earth’s orbit', sx + 280, sy + 50, ease(t, 0.5, 1.5), 18, muted, 'left');
  label('parallax: distance from triangles', 110, 360, on(t, 'called parallax', 1), 26, ink, 'left');
  label('no assumptions about the star', 112, 400, on(t, 'no assumptions', 1), 20, muted, 'left');
}
const gaiaPhoto = photoShot(() => P.gaia, 0.5, 0.25, 'Gaia’s map of more than a billion stars · ESA/Gaia/DPAC', 1.3, 0.02);
const rsPup = photoShot(() => P.rspup, 0.5, 0.5, 'RS Puppis, a Cepheid in our own galaxy · NASA, ESA, Hubble Heritage', 1.05, 0.03);

// ── 06 A galaxy with a ruler ──────────────────────────────────────────────
function eclipsing(t: number, g: number) {
  night(g, 120, 13);
  const ph = t * 0.9;
  const cx = 640,
    cy = 260;
  const x1 = cx + 170 * Math.cos(ph),
    z1 = Math.sin(ph);
  const x2 = cx - 120 * Math.cos(ph);
  const back = z1 > 0;
  const draw1 = () => star(x1, cy + 20 * Math.sin(ph), 34, true);
  const draw2 = () => star(x2, cy - 14 * Math.sin(ph), 48);
  if (back) {
    draw1();
    draw2();
  } else {
    draw2();
    draw1();
  }
  // light curve with two eclipses per orbit
  const x0 = 220,
    xr = 1060,
    yb = 520;
  const curve = path((u) => {
    const p = (u * 3 * tau + ph) % tau;
    const d1 = Math.exp(-((((p - Math.PI / 2 + tau) % tau) - Math.PI) ** 2) * 18);
    const d2 = Math.exp(-((((p + Math.PI / 2) % tau) - Math.PI) ** 2) * 18);
    return [mix(x0, xr, u), yb - 70 + 60 * d1 + 30 * d2];
  }, 300);
  line(curve, blush, 2);
  label('brightness over time', x0, yb + 40, ease(t, 0.5, 1.5), 18, muted);
  label('Large Magellanic Cloud: stars that eclipse each other', 640, 110, ease(t, 0.3, 1.2), 22, ink, 'center');
  label('eclipse timing → true sizes → distance to ≈ 1%', 640, 636, on(t, 'reveals their true', 1), 22, ink, 'center');
}
const m106Photo = photoShot(() => P.m106, 0.5, 0.5, 'NGC 4258 · Chandra, Hubble and Webb · NASA, ESA, CSA, CXC', 1.05, 0.03);
/** NGC 4258's maser disc, after the VLBA maps: a thin, slightly warped disc seen almost edge-on,
 * high-velocity masers along the midline at the tangent points, systemic masers on the near
 * edge in front of the black hole. Schematic geometry; not to scale in thickness. */
function maserDisk(t: number, g: number) {
  night(g, 100, 17);
  const cx = 640,
    cy = 330,
    R0 = 170,
    R1 = 470,
    inc = 0.12; // ≈ 83° inclination: the disc is seen nearly edge-on
  // the warp: outer rings tilt a little, so the line of masers bows into a gentle S
  const warp = (r: number) => 0.1 * ((r - R0) / (R1 - R0)) ** 1.6;
  const P = (r: number, a: number): [number, number] => {
    const x = Math.cos(a) * r,
      y = Math.sin(a) * r * inc,
      w = warp(r);
    return [cx + x * Math.cos(w) - y * Math.sin(w), cy + x * Math.sin(w) + y * Math.cos(w)];
  };
  const spin = (r: number) => t * 0.5 * (R0 / r) ** 1.5; // Keplerian: inner rings turn faster
  lensGlow(cx, cy, 120, '#6d5fc4', 0.45);
  // the thin disc as a stack of rings: far half first, then the black hole, then the near half
  const ring = (r: number, near: boolean) => {
    const pts = path((u) => P(r, near ? u * Math.PI : Math.PI + u * Math.PI), 90);
    line(pts, near ? '#c9b6ff40' : '#c9b6ff22', 1.4);
  };
  for (let r = R0; r <= R1; r += 20) ring(r, false);
  sphere(cx, cy, 11, ['#000000', '#0d0a1e', '#2a1d3a', '#000000']);
  lensGlow(cx, cy, 26, '#ffe1cf', 0.35);
  for (let r = R0; r <= R1; r += 20) ring(r, true);
  label('black hole', cx, cy - 46, ease(t, 0.5, 1.5), 18, muted, 'center');
  // high-velocity masers: where the orbit runs along our line of sight (the tangent points)
  const av = on(t, 'measuring their speeds', 1) || ease(t, 1.5, 2.5);
  for (let i = 0; i < 9; i++) {
    const r = R0 + (R1 - R0) * (i / 8) * (0.9 + 0.1 * hash(i + 60)),
      jit = (hash(i + 61) - 0.5) * 0.05;
    for (const side of [0, Math.PI]) {
      const [x, y] = P(r, side + jit);
      const col = side ? '#a99cf0' : coral;
      const a = av * ease(t, 0.8 + i * 0.12, 1.4 + i * 0.12) * (0.75 + 0.25 * Math.sin(g * 3 + i * 1.7 + side));
      lensGlow(x, y, 26, col, 0.85 * a);
      dot(x, y, 3.6 * a, '#ffffff');
    }
  }
  // systemic masers: on the near edge, in front of the black hole, drifting as the disc turns
  const as = on(t, 'how their motion changes', 1) || ease(t, 2, 3);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI / 2 + (i - 2.5) * 0.07 + ((spin(R0) + i * 0.013) % 0.42) - 0.21;
    const [x, y] = P(R0, a0);
    lensGlow(x, y, 22, '#ffe1cf', 0.8 * as);
    dot(x, y, 3.2 * as, '#ffffff');
  }
  label('approaching', P(R1, Math.PI)[0] + 30, cy + 70, av, 20, lilac, 'left');
  label('receding', P(R1, 0)[0] - 30, cy + 70, av, 20, coral, 'right');
  label('drifting across the front', cx, cy + 88, as, 18, ink, 'center');
  label('water masers around the black hole', 640, 130, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('distance ≈ 25 million light-years · ± ≈ 1.5%', 640, 590, on(t, 'pure geometry', 1), 26, ink, 'center');
  label('schematic, after radio maps of NGC 4258', 1176, 636, 0.7, 15, muted, 'right', 'caps');
}

// ── 07 Stars that keep time ───────────────────────────────────────────────
function plRelation(t: number, g: number) {
  dusk(g, 0.3);
  const pulse = (p: number) => 0.5 + 0.5 * Math.sin((t * tau) / p);
  const r1 = 22 + 8 * pulse(1.2),
    r2 = 34 + 12 * pulse(3.2);
  star(200, 280, r1);
  star(200, 470, r2);
  label('fast pulse', 270, 286, 1, 18, muted);
  label('slow pulse', 270, 476, 1, 18, muted);
  const x0 = 560,
    x1 = 1100,
    y0 = 170,
    y1 = 540;
  axes(x0, y0, x1, y1, 'pulse period (days) →', 'true brightness');
  const k = ease(t, 0.5, 5);
  for (let i = 0; i < 26; i++) {
    const u = hash(i + 30);
    if (u > k) continue;
    dot(mix(x0 + 30, x1 - 30, u), mix(y1 - 30, y0 + 30, u) + (hash(i + 31) - 0.5) * 26, 4, blush);
  }
  line([[x0 + 20, y1 - 22], [x1 - 20, y0 + 22]], '#ffd9c999', 2);
  label('slower pulse → brighter star', 830, 120, on(t, 'the slower a', 1), 22, ink, 'center');
  label('Henrietta Leavitt, 1912', 110, 600, on(t, 'henrietta leavitt', 1), 22, coral, 'left', 'italic');
}
const ngc5584Hosts = photoShot(() => P.n5584, 0.45, 0.5, 'NGC 5584: Cepheids and a type Ia supernova host · NASA, ESA, CSA, A. Riess', 1.25, 0.03);

// ── 08 The exploding rung ─────────────────────────────────────────────────
const snPhoto = photoShot(() => P.sn, 0.3, 0.88, 'Supernova 1994D, lower left, in NGC 4526 · NASA/ESA', 1.08, 0.02);
function hubbleFlow(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 220,
    x1 = 1080,
    y0 = 170,
    y1 = 560;
  axes(x0, y0, x1, y1, 'distance (from supernovae) →', 'speed away (from redshift)');
  for (let i = 0; i < 140; i++) {
    const a = ease(t, 0.3 + i * 0.05, 0.8 + i * 0.05);
    if (a <= 0) continue;
    const u = 0.08 + 0.9 * hash(i + 50) ** 0.8;
    const x = mix(x0, x1, u),
      y = mix(y1, y0, u * 0.92) + (hash(i + 51) - 0.5) * 22;
    lensGlow(x, y, 8, '#ffd9c9', 0.5 * a);
    dot(x, y, 2.6 * a, blush);
  }
  const k = ease(t, 6, 9);
  line([[x0, y1], [mix(x0, x1, k), mix(y1, y1 - (y1 - y0) * 0.92, k)]], coral, 2.6);
  label('hundreds of distant supernovae', 640, 120, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('the slope is the expansion rate', 1060, 600, k, 22, coral, 'right');
}

// ── 09 Seventy-three ──────────────────────────────────────────────────────
const riessPhoto = portrait('riess', 'Adam Riess', 'leads the SH0ES team · Nobel Prize 2011', 0.3);
const result73 = valueCard(() => 'n5584', '73.04', '± 1.04', 'SH0ES · 2022', 'Cepheids in the hosts of 42 supernovae');
function mismatch(t: number, g: number) {
  dusk(g, 0.25);
  numberLine(
    [
      { name: 'SH0ES 2022', v: 73.04, lo: 72.0, hi: 74.08, a: 1 },
      { name: 'prediction', v: 67.4, lo: 66.9, hi: 67.9, a: ease(t, 0.6, 1.6) },
    ],
    { y0: 270, dy: 120 },
  );
  label('it did not match', 640, 150, ease(t, 0.5, 1.5), 26, coral, 'center');
}

// ── 10 The baby picture ───────────────────────────────────────────────────
function cmbTime(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 160,
    x1 = 1120,
    y = 380;
  const X = (u: number) => mix(x0, x1, u);
  // a glowing fog that clears at the release of the light
  c.fillStyle = grad(x0, 0, X(0.2) - x0, 0, ['#ffe1cfcc', '#f0878f88', '#63374a00']);
  c.fillRect(x0, y - 120, X(0.2) - x0, 240);
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  label('Big Bang', x0, y + 50, ease(t, 0.3, 1), 20, ink, 'center');
  const a = on(t, 'cooled enough', 1) || ease(t, 2, 3);
  line([[X(0.2), y - 20], [X(0.2), y + 20]], '#ffe1cf', 3);
  label('≈ 380,000 years: light travels freely', X(0.2), y - 150, a, 22, ink, 'left');
  label('today', x1, y + 50, ease(t, 0.6, 1.4), 20, ink, 'center');
  const k = on(t, 'still fills space', 3);
  for (let i = 0; i < 5; i++) {
    const u = 0.2 + 0.8 * clamp(k - i * 0.12);
    if (u <= 0.2) continue;
    line(path((v) => [X(0.2) + (X(u) - X(0.2)) * v, y + 60 + 16 * Math.sin(v * (40 - i * 6) - t * 3)], 200), '#a99cf0aa', 1.6);
  }
  label('stretched into microwaves', 900, y + 140, k, 22, lilac, 'center');
}
const planckPhoto = photoShot(() => P.planck, 0.5, 0.46, 'The Planck spacecraft · artist’s concept · ESA/NASA/JPL-Caltech', 1.04, 0.03);
function cmbSpots(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.cmb, W / 2, H / 2, W + 80, H + 80, 3 + 0.06 * t, 0.42, 0.5);
  scrim(260);
  [[420, 300, 56], [760, 220, 40], [900, 430, 62]].forEach(([x, y, r], i) => {
    const a = ease(t, 0.8 + i * 0.5, 1.6 + i * 0.5);
    c.strokeStyle = `rgba(244,236,246,${0.7 * a})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.stroke();
  });
  label('hot and cold spots differ by ≈ 1 part in 100,000', 80, 590, on(t, 'one part in', 1) || ease(t, 2, 3), 22, ink);
  label('hidden in the spots: a ruler', 80, 632, on(t, 'hidden in those', 1), 22, ink);
}

// ── 11 A ruler made of sound ──────────────────────────────────────────────
function soundRings(t: number, g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#3a1830', '#5a2a3c', '#2a1530']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const frozen = on(t, 'froze them in', 1.5);
  const grow = t * 30;
  const seeds: [number, number][] = [[300, 260], [700, 420], [1000, 240], [480, 560], [940, 580]];
  seeds.forEach(([x, y], i) => {
    const r = Math.min(170, 20 + grow * (0.9 + 0.1 * hash(i)));
    lensGlow(x, y, 18, '#ffe1cf', 0.8);
    c.strokeStyle = frozen > 0.5 ? 'rgba(255,244,234,0.85)' : 'rgba(255,217,201,0.55)';
    c.lineWidth = frozen > 0.5 ? 3 : 2;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.stroke();
  });
  for (let i = 0; i < 200; i++) dot(hash(i) * W, hash(i + 9) * H, 1.4, '#ffd9c944');
  label('sound waves in the young universe', 640, 120, ease(t, 0.3, 1.2), 24, ink, 'center');
  label('the distance they travelled sets the size of the spots', 640, 636, on(t, 'sets the typical', 1), 22, ink, 'center');
}
function angleRuler(t: number, g: number) {
  night(g, 120, 23);
  const ox = 180,
    oy = 380;
  sphere(ox, oy, 14, ['#e9f3ff', '#7fa6e0', '#2b4b8a', '#0d1a33']);
  label('us', ox, oy + 44, 1, 18, muted, 'center');
  const far = mix(1060, 1080, Math.sin(t * 0.3) * 0.5 + 0.5),
    half = 120;
  c.globalAlpha = 0.9;
  framed(P.cmb, far, oy, 60, half * 2, 3, 0.4, 0.5);
  c.globalAlpha = 1;
  line([[ox, oy], [far, oy - half]], '#ffd9c999', 1.6);
  line([[ox, oy], [far, oy + half]], '#ffd9c999', 1.6);
  c.strokeStyle = coral;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(ox, oy, 120, -Math.atan2(half, far - ox), Math.atan2(half, far - ox));
  c.stroke();
  label('how big it looks', ox + 150, oy - 40, ease(t, 0.8, 1.8), 18, coral);
  label('how big it really is', far - 40, oy - half - 24, on(t, 'how big they really', 1), 18, ink, 'right');
  label('→ how much the universe has grown', 640, 620, on(t, 'reveals how the', 1), 24, ink, 'center');
}
const result674 = valueCard(() => 'cmb', '67.4', '± 0.5', 'Planck 2018 + standard model', 'the predicted expansion rate today');

// ── 12 One in three and a half million ────────────────────────────────────
function gapChart(t: number, g: number) {
  dusk(g, 0.25);
  const X = numberLine(
    [
      { name: 'Planck prediction', v: 67.4, lo: 66.9, hi: 67.9, a: ease(t, 0.2, 1) },
      { name: 'SH0ES measurement', v: 73.04, lo: 72.0, hi: 74.08, a: ease(t, 0.5, 1.3) },
    ],
    { y0: 270, dy: 120 },
  );
  const k = on(t, 'the difference is', 1);
  c.globalAlpha = k;
  arrow(X(67.6), 200, X(72.9), 200, '#ffe1cfc0', 2.5);
  c.globalAlpha = 1;
  label('≈ 8% apart', (X(67.4) + X(73.04)) / 2, 180, k, 26, ink, 'center');
  label('far larger than either uncertainty', 640, 620, on(t, 'far larger than', 1), 22, ink, 'center');
}
/** The normal curve with its far tail magnified. mode 5: the 2022 beat; mode 7: the same curve,
 * the marker sliding from 5σ to 7σ. Tail areas are one-sided: P(>5σ) ≈ 1/3.5 million,
 * P(>7σ) ≈ 1/780 billion. */
function sigmaScene(mode: 5 | 7) {
  return (t: number, g: number) => {
    dusk(g, 0.25);
    const x0 = 120,
      x1 = 1160,
      yb = 560,
      lo = -4,
      hi = 8;
    const X = (s: number) => mix(x0, x1, (s - lo) / (hi - lo)),
      phi = (s: number) => Math.exp(-(s * s) / 2),
      Y = (s: number) => yb - 300 * phi(s);
    const draw = mode === 5 ? ease(t, 0.2, 2.2) : 1;
    line(path((u) => [X(lo + (hi - lo) * u * draw), Y(lo + (hi - lo) * u * draw)], 400), blush, 3);
    line([[x0, yb], [x1, yb]], '#c9b9dd99', 2);
    for (let s = -3; s <= 7; s++) {
      line([[X(s), yb], [X(s), yb + 9]], '#c9b9dd99', 2);
      label(s + 'σ', X(s), yb + 38, 1, 20, s === 5 || s === 7 ? ink : muted, 'center');
    }
    const one = mode === 5 ? on(t, 'one sigma', 1) || ease(t, 2.5, 3.5) : 0.6;
    c.globalAlpha = one;
    c.fillStyle = 'rgba(169,156,240,0.28)';
    c.beginPath();
    c.moveTo(X(-1), yb);
    path((u) => [X(-1 + 2 * u), Y(-1 + 2 * u)], 60).forEach(([x, y]) => c.lineTo(x, y));
    c.lineTo(X(1), yb);
    c.fill();
    c.globalAlpha = 1;
    label('ordinary noise', X(0), Y(0) - 22, one, 22, lilac, 'center');
    // the marker: 5σ, or sliding from 5σ to 7σ
    const slide = mode === 7 ? ease(t, 0.9, 3) : 0;
    const m = 5 + 2 * slide;
    const am = mode === 5 ? on(t, 'five sigma', 1) || ease(t, 5, 6) : 1;
    c.globalAlpha = am;
    line([[X(m), yb - 190], [X(m), yb]], coral, 2.4);
    c.globalAlpha = 1;
    lensGlow(X(m), yb - 2, 36, '#f0878f', am * (0.5 + 0.25 * Math.sin(g * 3)));
    // magnifier: the tail beyond the marker, scaled up until the sliver is visible
    const zx0 = 700,
      zx1 = 1160,
      zy0 = 100,
      zy1 = 290;
    const az = mode === 5 ? on(t, 'chance of a', 1.2) || ease(t, 8, 9) : 1;
    if (az > 0) {
      c.globalAlpha = az;
      c.fillStyle = '#0d0a1ee0';
      c.fillRect(zx0, zy0, zx1 - zx0, zy1 - zy0);
      c.strokeStyle = '#c9b9dd88';
      c.lineWidth = 1.5;
      c.strokeRect(zx0, zy0, zx1 - zx0, zy1 - zy0);
      line([[X(m), yb - 190], [mix(zx0, zx1, 0.4), zy1]], '#c9b9dd55', 1.2);
      const s0 = m - 0.6,
        s1 = m + 1,
        ZX = (s: number) => mix(zx0 + 20, zx1 - 20, (s - s0) / (s1 - s0)),
        ZY = (s: number) => zy1 - 20 - 120 * (phi(s) / phi(s0));
      c.fillStyle = 'rgba(240,135,143,0.55)';
      c.beginPath();
      c.moveTo(ZX(m), zy1 - 20);
      path((u) => [ZX(m + (s1 - m) * u), ZY(m + (s1 - m) * u)], 60).forEach(([x, y]) => c.lineTo(x, y));
      c.lineTo(ZX(s1), zy1 - 20);
      c.fill();
      line(path((u) => [ZX(s0 + (s1 - s0) * u), ZY(s0 + (s1 - s0) * u)], 120), blush, 2.4);
      line([[zx0 + 20, zy1 - 20], [zx1 - 20, zy1 - 20]], '#c9b9dd88', 1.5);
      c.globalAlpha = 1;
      label('the far tail, magnified', zx0 + 20, zy0 + 30, az, 17, muted, 'left', 'caps');
      const big = mode === 5 ? '≈ 1 in 3.5 million' : slide < 0.5 ? '≈ 1 in 3.5 million' : '≈ 1 in 780 billion';
      label(big, zx1 - 24, zy0 + 72, az, 30, ink, 'right', 'title');
      label('chance of a fluke this large', zx1 - 24, zy0 + 100, az, 17, muted, 'right');
    }
    if (mode === 5) label('5σ reached by 2022', X(5), yb - 206, on(t, 'had reached', 1), 22, coral, 'center');
    else {
      label('2022: 5σ', X(5), yb - 206, 1 - slide, 22, coral, 'center');
      label('2026: 7σ', X(7), yb - 206, slide, 26, coral, 'center');
    }
  };
}
const sigmaBell = sigmaScene(5);
function tensionTitle(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.globalAlpha = 0.55;
  cover(P.n5468, 1.2 + 0.03 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  c.fillStyle = grad(0, 0, 0, H, ['#0d0a1e88', '#0d0a1ed0', '#0d0a1e88']);
  c.fillRect(-40, -40, W + 80, H + 80);
  void g;
  label('the Hubble tension', 640, 380, ease(t, 0.3, 1.5), 84, ink, 'center', 'title');
}

// ── 13 Blame the stars ────────────────────────────────────────────────────
// The Hubble and Webb panels are the real pixels of one Cepheid field in NGC 5584 (from the
// STScI "Uncrowding Cepheids" release), shown un-inverted so stars are bright; the release's
// annotation rings were removed. Both panels cover the same patch of sky.
const cepX = 0.515,
  cepY = 0.49;
/** Draw a square field panel full-frame, zoomed toward the Cepheid. Returns the Cepheid's screen position. */
function field(img: HTMLCanvasElement, zoom: number): [number, number] {
  const s = (W + 80) / img.width * zoom,
    w = img.width * s,
    h = img.height * s;
  const x = Math.min(-40, Math.max(W + 40 - w, W / 2 - cepX * w)),
    y = Math.min(-40, Math.max(H + 40 - h, H / 2 - cepY * h));
  c.drawImage(img, x, y, w, h);
  return [x + cepX * w, y + cepY * h];
}
function cepRing(x: number, y: number, a: number, g: number) {
  if (a <= 0) return;
  c.strokeStyle = `rgba(255,225,207,${0.85 * a})`;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(x, y, 70 + 4 * Math.sin(g * 2), 0, tau);
  c.stroke();
}
function hstField(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const [x, y] = field(P.hstField, 1.02 + 0.012 * t);
  scrim(240);
  c.fillStyle = grad(0, 0, 0, 200, ['#0d0a1ed0', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 240);
  cepRing(x, y, on(t, 'each one is blended', 1) || ease(t, 6, 7), g);
  label('HUBBLE · INFRARED', 80, 120, ease(t, 0.3, 1.2), 20, ink, 'left', 'caps');
  const steps = ['blended light', '→ looks brighter', '→ seems closer', '→ rate too high'];
  const cues = ['extra light were', 'look brighter than', 'would seem closer', 'come out too high'];
  label('other suspects: dust, the chemistry of the stars', 104, 212, on(t, 'dust and differences', 1), 20, muted, 'left');
  const xs = [104, 292, 520, 738];
  steps.forEach((st, i) => label(st, xs[i], 170, on(t, cues[i], 1), 24, i === 3 ? coral : ink, 'left'));
  label('One Cepheid in NGC 5584 and its neighbours, in Hubble’s pixels · NASA, ESA, A. Riess, W. Yuan', 80, 670, ease(t, 0.5, 1.5), 20, muted);
}

// ── 14 Webb's sharper eyes ────────────────────────────────────────────────
const ngc5468Photo = photoShot(() => P.n5468, 0.5, 0.5, 'NGC 5468, 130 million light-years away · Webb + Hubble · NASA, ESA, CSA, A. Riess', 1.06, 0.03);
const launchPhoto = photoShot(() => P.launch, 0.5, 0.3, 'Webb lifts off on an Ariane 5, 25 December 2021 · NASA/Bill Ingalls', 1.05, 0.03);
/** The same field: Hubble's pixels wiped away to Webb's, then a pull back to the whole galaxy. */
function fieldReveal(cueWipe: string, cueBack: string) {
  return (t: number, g: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    const wipe = on(t, cueWipe, 2) || ease(t, 4, 6),
      back = cueBack ? on(t, cueBack, 2.4) : 0;
    const z = 1.02 + 0.012 * t;
    // the galaxy behind, revealed by the pull back
    if (back > 0) {
      c.globalAlpha = back;
      cover(P.n5584, mix(2.4, 1.1, back), 0.5, 0.5);
      c.globalAlpha = 1;
    }
    const k = back; // the field shrinks into an inset
    const fw = mix(W + 80, 300, k),
      fx = mix(W / 2, 1010, k),
      fy = mix(H / 2, 250, k);
    c.save();
    c.beginPath();
    c.rect(fx - fw / 2, fy - (fw * (H + 80)) / (W + 80) / 2, fw, (fw * (H + 80)) / (W + 80));
    c.clip();
    c.translate(fx - W / 2, fy - H / 2);
    c.translate(W / 2, H / 2);
    c.scale(fw / (W + 80), fw / (W + 80));
    c.translate(-W / 2, -H / 2);
    const [x, y] = field(P.hstField, z);
    const xw = mix(-40, W + 40, wipe);
    c.save();
    c.beginPath();
    c.rect(-40, -40, xw + 40, H + 80);
    c.clip();
    field(P.jwstField, z);
    c.restore();
    if (wipe > 0 && wipe < 1) {
      line([[xw, -40], [xw, H + 40]], '#fff4ea', 3);
      lensGlow(xw, H / 2, 120, '#ffe1cf', 0.5);
    }
    cepRing(x, y, 1 - k, g);
    c.restore();
    if (k > 0) {
      c.strokeStyle = `rgba(255,225,207,${0.8 * k})`;
      c.lineWidth = 2;
      c.strokeRect(fx - fw / 2, fy - (fw * (H + 80)) / (W + 80) / 2, fw, (fw * (H + 80)) / (W + 80));
    }
    if (k < 1) {
      c.fillStyle = grad(0, 0, 0, 200, ['#0d0a1ed0', '#0d0a1e00']);
      c.globalAlpha = 1 - k;
      c.fillRect(-40, -40, W + 80, 240);
      c.globalAlpha = 1;
      label('WEBB · INFRARED', 80, 120, (1 - k) * Math.max(ease(wipe, 0.3, 1), 0), 20, ink, 'left', 'caps');
      label('HUBBLE · INFRARED', 1200, 120, (1 - k) * (1 - ease(wipe, 0.6, 1)) * ease(t, 0.2, 1), 20, ink, 'right', 'caps');
    }
    scrim(220);
    label('Same Cepheid, same patch of sky: Hubble’s pixels, then Webb’s · NASA, ESA, CSA, A. Riess, W. Yuan', 80, 670, ease(t, 0.5, 1.5) * clamp(1 - 2 * k), 20, muted);
    label('NGC 5584 · Webb + Hubble · inset: the Cepheid field (not to scale)', 80, 670, clamp(2 * k - 1), 20, muted);
  };
}
function matchChart(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 260,
    x1 = 1020,
    y0 = 150,
    y1 = 560;
  axes(x0, y0, x1, y1, 'distance from Hubble →', 'distance from Webb');
  line([[x0, y1], [x1, y0]], '#c9b9dd66', 1.5);
  for (let i = 0; i < 24; i++) {
    const a = ease(t, 0.2 + i * 0.06, 0.6 + i * 0.06);
    const u = 0.08 + 0.84 * hash(i + 70);
    const x = mix(x0, x1, u),
      y = mix(y1, y0, u) + (hash(i + 71) - 0.5) * 18;
    lensGlow(x, y, 10, '#ffd9c9', 0.6 * a);
    dot(x, y, 3.5 * a, blush);
  }
  label('Webb matches Hubble', 1020, 200, ease(t, 2, 3), 24, ink, 'right');
  label('crowding was not the answer', 1020, 240, on(t, 'crowding was not', 1), 22, coral, 'right');
}
function riessQuote(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.globalAlpha = 0.5;
  cover(P.n5468, 1.15 + 0.03 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  c.fillStyle = grad(0, 0, 0, H, ['#0d0a1ea0', '#0d0a1ee0', '#0d0a1ea0']);
  c.fillRect(-40, -40, W + 80, H + 80);
  void g;
  label('“what remains is the real and exciting possibility', 640, 330, ease(t, 0.3, 1.3), 30, ink, 'center', 'italic');
  label('we have misunderstood the universe”', 640, 380, ease(t, 0.6, 1.6), 30, ink, 'center', 'italic');
  label('Adam Riess, 2024', 640, 450, ease(t, 1.2, 2), 20, muted, 'center');
}

// ── 15 A second team ──────────────────────────────────────────────────────
const freedmanPhoto2 = portrait('freedman', 'Wendy Freedman', 'Chicago Carnegie Hubble Program', 0.3);
function outskirts(t: number, g: number) {
  night(g, 100, 31);
  const cx = 600,
    cy = 360;
  c.save();
  c.translate(cx, cy);
  c.rotate(-0.25);
  // halo of old red giants
  for (let i = 0; i < 260; i++) {
    const r = 240 + 160 * Math.sqrt(hash(i)),
      a = hash(i + 1) * tau;
    dot(Math.cos(a) * r, Math.sin(a) * r * 0.62, 1.8, '#c9b6ff');
  }
  // dusty, crowded spiral disk
  for (let i = 0; i < 700; i++) {
    const arm = i % 2,
      u = hash(i + 7),
      a = u * 3.6 + arm * Math.PI + t * 0.02,
      r = 40 + u * 200;
    const x = Math.cos(a) * r + (hash(i + 8) - 0.5) * 30,
      y = (Math.sin(a) * r + (hash(i + 9) - 0.5) * 30) * 0.62;
    dot(x, y, 1.6, i % 7 ? '#ffd9c9aa' : '#873f40');
  }
  lensGlow(0, 0, 90, '#fff4ea', 0.6);
  c.restore();
  const k = on(t, 'entirely different stars', 1.2) || ease(t, 2, 3);
  label('Cepheids: young, in dusty, crowded arms', 640, 110, ease(t, 0.5, 1.5), 20, coral, 'center');
  label('red giants: old, in the quiet outskirts', 640, 636, k, 22, lilac, 'center');
}
function not73(t: number, g: number) {
  dusk(g, 0.25);
  const X = numberLine([{ name: 'SH0ES', v: 73.04, lo: 72.0, hi: 74.08, a: 1 }], { y0: 300, dy: 140 });
  const x = mix(X(73), X(70.4), ease(t, 0.6, 2.5));
  label('?', x, 230, ease(t, 0.4, 1.2), 90, coral, 'center', 'title');
  label('their answer was not 73', 640, 150, ease(t, 0.5, 1.5), 26, ink, 'center');
}

// ── 17 The brightest red giants ───────────────────────────────────────────
function cmd(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 260,
    x1 = 1080,
    y0 = 150,
    y1 = 570;
  axes(x0, y0, x1, y1, 'colour: bluer ← → redder', 'brightness');
  const tipY = 230;
  const k = ease(t, 0.5, 6);
  for (let i = 0; i < 420; i++) {
    if (hash(i + 100) > k) continue;
    const u = hash(i + 101) ** 0.6; // more faint stars than bright
    const y = mix(y1 - 20, tipY + 4, 1 - u);
    const x = mix(560, 820, (y1 - y) / (y1 - tipY)) + (hash(i + 102) - 0.5) * 50;
    dot(x, y, 2, '#c9b6ff');
  }
  const tip = on(t, 'a sharp cutoff', 1) || ease(t, 5, 6.5);
  c.setLineDash([8, 8]);
  line([[x0, tipY], [x1, tipY]], `rgba(240,135,143,${0.9 * tip})`, 2);
  c.setLineDash([]);
  label('tip of the red giant branch: helium ignites', x1, tipY - 18, tip, 20, coral, 'right');
  label('red giants', 820, 470, ease(t, 1, 2), 18, muted, 'left');
  const j = on(t, 'their second tool', 1.2);
  for (let i = 0; i < 70; i++) {
    const x = 990 + (hash(i + 200) - 0.5) * 90,
      y = 320 + (hash(i + 201) - 0.5) * 34;
    dot(x, y, 2.6 * j, '#ffe1cf');
  }
  label('carbon stars (JAGB)', 1080, 380, j, 20, blush, 'right');
  label('steady brightness in infrared', 1080, 410, j, 16, muted, 'right');
}

// ── 18 Seventy ────────────────────────────────────────────────────────────
const result704 = valueCard(() => 'n5468', '70.4', '± ≈ 1.9', 'CCHP · Freedman et al. 2025', 'red giants, Hubble + Webb · carbon stars alone ≈ 67.8');
function cchpLine(t: number, g: number) {
  dusk(g, 0.25);
  numberLine(
    [
      { name: 'red giants, Hubble + Webb', v: 70.39, lo: 68.45, hi: 72.33, a: ease(t, 0.2, 1) },
      { name: 'red giants, Webb only', v: 68.81, lo: 66.59, hi: 71.03, a: ease(t, 0.6, 1.4) },
      { name: 'carbon stars, Webb only', v: 67.8, lo: 65.08, hi: 70.52, a: ease(t, 1, 1.8) },
    ],
    { lo: 62, hi: 78, y0: 200, dy: 100, bands: [[66.9, 67.9, '#a99cf0', 0.5], [72.0, 74.08, '#f0878f', 0.5]] },
  );
  label('CCHP · Freedman et al. 2025', 640, 120, ease(t, 0.3, 1.2), 18, muted, 'center', 'caps');
  label('CCHP: consistent with the standard model', 640, 636, on(t, 'concluded that', 1), 24, ink, 'center');
}
function sameTelescope(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.webbSpace, 640, 330, 420, 440, 1.25 + 0.03 * t, 0.22, 0.5);
  label('Webb, seen from its rocket’s upper stage · Arianespace, ESA, NASA, CSA, CNES', 640, 670, ease(t, 1, 2), 15, muted, 'center');
  label('72.6', 250, 340, ease(t, 0.4, 1.3), 80, lime, 'center', 'title');
  label('Riess team, Webb', 250, 390, ease(t, 0.6, 1.5), 20, muted, 'center');
  label('70.4', 1030, 340, ease(t, 0.7, 1.6), 80, lime, 'center', 'title');
  label('Freedman team, Webb', 1030, 390, ease(t, 0.9, 1.8), 20, muted, 'center');
  label('one telescope, two answers', 640, 596, ease(t, 1.5, 2.5), 24, ink, 'center');
}

// ── 19 Same telescope, different answers ──────────────────────────────────
function threeMethods(t: number, g: number) {
  dusk(g, 0.25);
  numberLine(
    [
      { name: 'Cepheids (Webb)', v: 73.4, lo: 71.3, hi: 75.5, a: on(t, 'cepheids red giants', 1) || ease(t, 1, 2) },
      { name: 'red giants (Webb)', v: 72.1, lo: 69.9, hi: 74.3, a: on(t, 'red giants and', 1) || ease(t, 1.5, 2.5) },
      { name: 'carbon stars (Webb)', v: 72.2, lo: 70.0, hi: 74.4, a: on(t, 'carbon stars each', 1) || ease(t, 2, 3) },
      { name: 'combined', v: 72.6, lo: 70.6, hi: 74.6, a: on(t, 'and together', 1) || ease(t, 6, 7) },
    ],
    { y0: 170, dy: 88, bands: [[69.85, 70.95, '#f0878f', 0.0]] },
  );
  label('Riess et al. 2024', 1140, 110, ease(t, 0.3, 1.2), 18, muted, 'right', 'caps');
}
function sampleSelect(t: number, g: number) {
  dusk(g, 0.25);
  const X = (v: number) => mix(200, 1080, (v - 64) / 18);
  line([[200, 470], [1080, 470]], '#c9b9dd88', 1.5);
  for (let v = 64; v <= 82; v += 2) label(String(v), X(v), 504, 1, 15, muted, 'center');
  const pts = Array.from({ length: 34 }, (_, i) => 73 + (hash(i + 300) + hash(i + 301) + hash(i + 302) - 1.5) * 5);
  const pick = new Set([2, 7, 11, 15, 19, 23, 26, 30]);
  pts.forEach((v, i) => {
    const y = 430 - ((i * 37) % 9) * 30;
    const sel = pick.has(i) && v < 73.5;
    const a = ease(t, 0.3 + i * 0.05, 0.8 + i * 0.05);
    dot(X(v), y, 5 * a, sel ? coral : '#ffd9c9aa');
    if (sel) {
      c.strokeStyle = `rgba(240,135,143,${on(t, 'small set of', 1)})`;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(X(v), y, 12, 0, tau);
      c.stroke();
    }
  });
  label('each dot: one supernova host (schematic)', 640, 120, ease(t, 0.5, 1.5), 20, muted, 'center');
  label('a small subset can land low by chance', 640, 600, on(t, 'by chance', 1), 24, coral, 'center');
}
function bothTeams(t: number, g: number) {
  dusk(g, 0.5);
  const d = 40 * ease(t, 0, 7);
  framed(P.riess, 290 + d, 300, 340, 420, 1.04 + 0.025 * t, 0.5, 0.3);
  framed(P.freedman, 990 - d, 300, 340, 420, 1.04 + 0.025 * t, 0.5, 0.3);
  label('SH0ES · Riess', 290 + d, 560, ease(t, 0.3, 1.2), 22, ink, 'center');
  label('CCHP · Freedman', 990 - d, 560, ease(t, 0.5, 1.4), 22, ink, 'center');
  // schematic: one pool of supernova hosts, each team drawing its own sample from it
  const split = on(t, 'which galaxies and', 2) || ease(t, 2, 4);
  for (let i = 0; i < 26; i++) {
    const side = hash(i + 500) < 0.6 ? -1 : 1,
      a0 = ease(t, 0.2 + i * 0.04, 0.6 + i * 0.04);
    const x0 = 640 + (hash(i + 501) - 0.5) * 70,
      y0 = 170 + 300 * hash(i + 502);
    const x = x0 + side * split * (60 + 40 * hash(i + 503)),
      y = y0 + 6 * Math.sin(g * 1.3 + i);
    lensGlow(x, y, 12, side < 0 ? '#f0878f' : '#a99cf0', 0.6 * a0);
    dot(x, y, 3.4 * a0, side < 0 ? '#ffd9c9' : '#d6d0ff');
  }
  label('which galaxies, which supernovae?', 640, 636, on(t, 'the disagreement is', 1), 22, coral, 'center');
}

// ── 20 Quasars that flicker twice ─────────────────────────────────────────
const lensPhoto = photoShot(() => P.lenses, 0.5, 0.5, 'A quasar split into four images by a foreground galaxy · ESA/Hubble, NASA, Suyu et al.', 1.9, 0.03);
function lensDiagram(t: number, g: number) {
  night(g, 120, 37);
  const qx = 160,
    gx = 640,
    ex = 1120,
    y = 260;
  lensGlow(qx, y, 30, '#d6d0ff', 0.9);
  dot(qx, y, 5, '#ffffff');
  galaxy(gx, y, 70, 1, 0.2);
  sphere(ex, y, 12, ['#e9f3ff', '#7fa6e0', '#2b4b8a', '#0d1a33']);
  label('quasar', qx, y + 54, 1, 18, muted, 'center');
  label('lensing galaxy', gx, y + 70, 1, 18, muted, 'center');
  label('us', ex, y + 44, 1, 18, muted, 'center');
  const up = path((u) => [mix(qx, ex, u), y - 120 * Math.sin(Math.PI * u)], 80),
    dn = path((u) => [mix(qx, ex, u), y + 70 * Math.sin(Math.PI * u)], 80);
  line(up, '#a99cf0aa', 2);
  line(dn, '#f0878faa', 2);
  // two light curves, the second delayed
  const x0 = 200,
    x1 = 1080,
    yb = 560;
  const flick = (u: number, d: number) => Math.exp(-(((u - 0.35 - d) * 9) ** 2));
  const k = on(t, 'the copies flicker', 2);
  line(path((u) => [mix(x0, x1, u), yb - 60 - 50 * flick(u, 0)], 200), lilac, 2);
  c.globalAlpha = k;
  line(path((u) => [mix(x0, x1, u), yb - 50 * flick(u, 0.25)], 200), coral, 2);
  c.globalAlpha = 1;
  label('delay depends on the expansion rate', 640, 640, on(t, 'those delays depend', 1), 22, ink, 'center');
}
const result711 = valueCard(() => 'lenses', '71.1', '± ≈ 2.4', 'TDCOSMO · October 2026', '11 lensed quasars, no distance ladder');

// ── 21 Listening to space ─────────────────────────────────────────────────
const ligoPhoto = photoShot(() => P.ligo, 0.6, 0.5, 'LIGO Hanford, Washington · LIGO Laboratory', 1.06, 0.03);
const kilonovaPhoto = photoShot(() => P.kilonova, 0.42, 0.42, 'NGC 4993 and the fading flash of GW170817 · NASA and ESA', 1.25, 0.03);
function sirenDiagram(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 160,
    x1 = 760,
    y = 300;
  line(
    path((u) => {
      const f = 4 + 60 * u ** 3;
      const amp = 20 + 90 * u ** 2;
      return [mix(x0, x1, u), y + amp * Math.sin(f * u * 6 + t * 3) * (u < 0.97 ? 1 : 0)];
    }, 600),
    lilac,
    2,
  );
  label('the wave’s strength → distance', 460, 470, on(t, 'gave the distance', 1) || ease(t, 0.5, 1.5), 22, ink, 'center');
  galaxy(990, 300, 80, 1, 0.4);
  arrow(990, 420, 1140, 420, coral, 2.5);
  label('the galaxy’s redshift → speed', 990, 470, on(t, 'gave the speed', 1), 22, ink, 'center');
  label('a standard siren', 640, 140, ease(t, 0.3, 1.2), 24, coral, 'center');
}
function sirenResult(t: number, g: number) {
  dusk(g, 0.25);
  numberLine(
    [
      { name: 'Planck', v: 67.4, lo: 66.9, hi: 67.9, a: 1, dim: true },
      { name: 'SH0ES', v: 73.04, lo: 72.0, hi: 74.08, a: 1, dim: true },
      { name: 'GW170817 siren', v: 70, lo: 62, hi: 82, a: ease(t, 0.4, 1.4), tag: ' ' },
    ],
    { lo: 60, hi: 84, y0: 200, dy: 110 },
  );
  label('70 (−8, +12)', 420 + 720 * (10 / 24), 400, ease(t, 0.8, 1.6), 22, lime, 'center');
  label('too wide to decide, for now', 640, 130, on(t, 'many more will', 1) || ease(t, 6, 7), 22, ink, 'center');
}

// ── 22 The early universe holds firm ──────────────────────────────────────
function earlyStack(full: boolean) {
  return (t: number, g: number) => {
  dusk(g, 0.25);
  numberLine(
    [
      { name: 'Planck', v: 67.4, lo: 66.9, hi: 67.9, a: ease(t, 0.3, 1.2) },
      { name: 'SPT-3G · South Pole', v: 66.66, lo: 66.06, hi: 67.26, a: full ? ease(t, 0.5, 1.4) : 0 },
      { name: 'ACT DR6 · Chile', v: 66.11, lo: 65.32, hi: 66.9, a: full ? ease(t, 0.8, 1.7) : 0 },
      { name: 'DESI + BBN', v: 68.51, lo: 67.93, hi: 69.09, a: full ? ease(t, 1.1, 2) : 0 },
    ],
    { lo: 64, hi: 76, y0: 170, dy: 88, bands: [[72.0, 74.08, '#f0878f', 0.5]] },
  );
  label('the early-universe road', 640, 110, ease(t, 0.3, 1.2), 20, muted, 'center', 'caps');
  };
}
const earlyStart = earlyStack(false),
  earlyAll = earlyStack(true);
function telescopes(t: number, g: number) {
  dusk(g, 0.45);
  const aL = ease(t, 0.1, 1),
    aR = on(t, 'south pole', 1) || ease(t, 1.5, 2.5);
  c.globalAlpha = aL;
  framed(P.act, 340, 320, 520, 460, 4 + 0.06 * t, 0.68, 0.76);
  c.globalAlpha = aR;
  framed(P.spt, 940, 320, 520, 460, 1.1 + 0.03 * t, 0.5, 0.3);
  c.globalAlpha = 1;
  label('Atacama Cosmology Telescope · Chile', 340, 590, aL, 20, ink, 'center');
  label('South Pole Telescope · Antarctica', 940, 590, aR, 20, ink, 'center');
  label('ACT photo: Till Niermann, CC BY-SA 3.0 · SPT photo: Amble, CC BY-SA 3.0', 640, 672, ease(t, 0.8, 1.8), 15, muted, 'center');
}
const desiPhoto = photoShot(() => P.desi, 0.5, 0.55, 'A slice of DESI’s 3D map of galaxies · DESI/NOIRLab', 1.05, 0.03);

// ── 23 Seven sigma ────────────────────────────────────────────────────────
function localStack(t: number, g: number) {
  dusk(g, 0.25);
  numberLine(
    [
      { name: 'SH0ES 2022', v: 73.04, lo: 72.0, hi: 74.08, a: ease(t, 0.3, 1.2) },
      { name: 'CCHP 2025', v: 70.39, lo: 68.45, hi: 72.33, a: ease(t, 0.6, 1.5) },
      { name: 'TDCOSMO 2026', v: 71.1, lo: 68.8, hi: 73.5, a: ease(t, 0.9, 1.8) },
      { name: 'Local Distance Network', v: 73.5, lo: 72.69, hi: 74.31, a: on(t, 'local distance network', 1) || ease(t, 3, 4) },
    ],
    { lo: 64, hi: 76, y0: 170, dy: 88, bands: [[66.9, 67.9, '#a99cf0', 0.6]] },
  );
  label('the local road', 640, 110, ease(t, 0.3, 1.2), 20, muted, 'center', 'caps');
  label('early-universe value', 560, 600, 0.8, 16, lilac, 'center');
}
const sevenSigma = sigmaScene(7);
function forkCard(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 41, 0.3);
  label('either', 640, 200, ease(t, 0.2, 1), 22, muted, 'center', 'caps');
  label('a hidden error in the ladder', 640, 300, ease(t, 0.5, 1.5), 40, ink, 'center', 'title');
  label('or', 640, 380, on(t, 'or the standard', 1), 22, muted, 'center', 'caps');
  label('something missing from the standard model', 640, 470, on(t, 'or the standard', 1.5), 40, coral, 'center', 'title');
}

// ── 24 A burst of early energy ────────────────────────────────────────────
function edeChart(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 220,
    x1 = 1080,
    y0 = 180,
    y1 = 540;
  axes(x0, y0, x1, y1, 'time after the Big Bang (log scale) →', 'share of all energy');
  const xr = mix(x0, x1, 0.62);
  c.setLineDash([6, 8]);
  line([[xr, y0], [xr, y1]], '#c9b9dd88', 1.5);
  c.setLineDash([]);
  label('microwave background released', xr + 12, y1 - 16, 1, 16, muted, 'left');
  const k = ease(t, 0.5, 4);
  line(path((u) => [mix(x0, x1, u * k), y1 - 230 * Math.exp(-(((u * k - 0.55) / 0.07) ** 2))], 200), coral, 2.8);
  label('early dark energy (hypothetical)', mix(x0, x1, 0.55), y0 + 30, ease(t, 1.5, 2.5), 22, coral, 'center');
  label('a brief extra push, then fades', mix(x0, x1, 0.55), y0 + 66, on(t, 'faded away', 1), 18, muted, 'center');
}
function rulerShrink(t: number, g: number) {
  dusk(g, 0.3);
  const s = mix(1, 0.88, ease(t, 0.5, 3));
  const w = 700 * s;
  c.fillStyle = grad(640 - w / 2, 0, w, 0, ['#873f40', '#c46d65', '#873f40']);
  c.fillRect(640 - w / 2, 250, w, 50);
  for (let i = 0; i <= 10; i++) line([[640 - w / 2 + (w * i) / 10, 250], [640 - w / 2 + (w * i) / 10, 270]], '#fff4ea', 1.5);
  label('smaller sound-wave ruler', 640, 220, ease(t, 0.3, 1.2), 26, ink, 'center');
  const X = (v: number) => mix(340, 940, (v - 64) / 12);
  line([[340, 470], [940, 470]], '#c9b9dd88', 1.5);
  for (let v = 64; v <= 76; v += 4) label(String(v), X(v), 504, 1, 15, muted, 'center');
  const v = mix(67.4, 72, ease(t, 1, 4));
  arrow(X(67.4), 430, X(v), 430, coral, 5);
  label('predicted rate rises toward 73', 640, 380, ease(t, 1.5, 2.5), 26, coral, 'center');
}
function actNo(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.act, W / 2, H / 2, W + 80, H + 80, 2.4 + 0.05 * t, 0.68, 0.76);
  scrim(300);
  label('Atacama Cosmology Telescope, 2025:', 80, 600, ease(t, 0.4, 1.3), 24, ink);
  label('no evidence for early dark energy', 80, 640, on(t, 'found no evidence', 1) || ease(t, 5, 6), 24, coral);
  label('photo: Till Niermann, CC BY-SA 3.0', 1200, 672, ease(t, 0.8, 1.8), 15, muted, 'right');
}

// ── 25 Are we inside a hole? ──────────────────────────────────────────────
function voidMap(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  const cx = 640,
    cy = 360,
    R = 250;
  const pull = on(t, 'pull nearby galaxies', 1.5);
  for (let i = 0; i < 1400; i++) {
    const a = hash(i) * tau,
      r = 620 * Math.sqrt(hash(i + 1));
    if (r < R && hash(i + 2) > 0.62) continue; // the void: fewer galaxies
    const push = r < R ? 1 + 0.05 * pull * (r / R) : 1;
    dot(cx + Math.cos(a) * r * push, cy + Math.sin(a) * r * push * 0.85, 1.4 + hash(i + 3), r < R ? '#c9b6ff99' : '#ffd9c9bb');
  }
  c.strokeStyle = '#ffe1cf66';
  c.lineWidth = 1.5;
  c.setLineDash([6, 8]);
  c.beginPath();
  c.ellipse(cx, cy, R, R * 0.85, 0, 0, tau);
  c.stroke();
  c.setLineDash([]);
  lensGlow(cx, cy, 30, '#ffffff', 0.8);
  label('us', cx, cy + 40, 1, 16, muted, 'center');
  if (pull > 0)
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * tau + 0.2;
      arrow(cx + Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.47, cx + Math.cos(a) * R * (0.55 + 0.25 * pull), cy + Math.sin(a) * R * (0.47 + 0.21 * pull), '#f0878fb0', 1.8);
    }
  label('≈ 20% emptier than average (proposed)', 640, 110, on(t, 'emptier than average', 1), 24, ink, 'center');
  label('schematic', 1176, 636, 0.7, 16, muted, 'right', 'caps');
  label('≈ 2 billion light-years across', 640, 150, on(t, 'across', 1), 20, muted, 'center');
  const rare = on(t, 'very rare', 1);
  label('are we inside a vast void?', 640, 636, ease(t, 0.5, 1.5) * (1 - rare), 24, ink, 'center');
  label('a void this deep would be rare in the standard model', 640, 636, rare, 22, coral, 'center');
}

// ── 26 A crack, or a smudge? ──────────────────────────────────────────────
const udfPhoto = photoShot(() => P.udf, 0.5, 0.5, 'Hubble Ultra Deep Field · NASA, ESA', 1.05, 0.03);
function roadsEnd(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 43, 0.3);
  const k = ease(t, 0.3, 3);
  line(path((u) => [mix(160, 600, u * k), mix(200, 420, (u * k) ** 1.5)], 60), coral, 3);
  line(path((u) => [mix(1120, 680, u * k), mix(200, 420, (u * k) ** 1.5)], 60), lilac, 3);
  label('the local road', 200, 170, 1, 20, coral, 'left');
  label('the early-universe road', 1080, 170, 1, 20, lilac, 'right');
  label('a missing piece of the model?', 640, 560, on(t, 'missing a piece', 1), 26, ink, 'center');
  label('or a ruler that misleads?', 640, 610, on(t, 'rulers can mislead', 1), 26, muted, 'center');
}
function futureTools(t: number, g: number) {
  dusk(g, 0.4);
  (['lenses', 'ligo', 'webbSpace'] as const).forEach((k, i) => {
    const a = ease(t, 0.3 + i * 0.5, 1.3 + i * 0.5);
    c.globalAlpha = a;
    framed(P[k], 240 + i * 400, 320, 360, 380, (k === 'lenses' ? 1.8 : k === 'webbSpace' ? 1.5 : 1.1) + 0.02 * t, k === 'webbSpace' ? 0.13 : 0.5, 0.5);
    c.globalAlpha = 1;
  });
  label('more lenses', 240, 560, ease(t, 0.3, 1.3), 22, ink, 'center');
  label('more sirens', 640, 560, ease(t, 0.8, 1.8), 22, ink, 'center');
  label('new telescopes', 1040, 560, ease(t, 1.3, 2.3), 22, ink, 'center');
  label('an answer within a decade?', 640, 630, on(t, 'next decade', 1), 22, coral, 'center');
}

// ── 27 Two speeds ─────────────────────────────────────────────────────────
function finalQuestion(t: number, g: number) {
  dusk(g, 0.25);
  const X = numberLine(
    [
      { name: 'early universe', v: 67.4, lo: 66.9, hi: 67.9, a: ease(t, 0.2, 1) },
      { name: 'nearby universe', v: 73.5, lo: 72.69, hi: 74.31, a: ease(t, 0.6, 1.4) },
    ],
    { lo: 64, hi: 76, y0: 270, dy: 120 },
  );
  const k = on(t, 'more significant than', 1.5) || ease(t, 3, 4.5);
  c.globalAlpha = k;
  arrow(X(67.7), 330, mix(X(67.7), X(73.2), k), 330, '#ffe1cfc0', 2.5);
  c.globalAlpha = 1;
  label('7σ apart', (X(67.4) + X(73.5)) / 2, 314, k, 24, ink, 'center');
  label('?', X(70.4), 240, on(t, 'either we are', 1) * (0.6 + 0.4 * Math.sin(g * 1.3)), 100, coral, 'center', 'title');
  label('misread rulers, or something new?', 640, 150, on(t, 'either we are', 1) || ease(t, 9, 10), 28, ink, 'center');
}
function bridge(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.mayall, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.03 * t, 0.55, 0.4);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ee8', '#0d0a1e90', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('NEXT', 80, 300, ease(t, 0.3, 1.1), 20, muted, 'left', 'caps');
  label('Is dark energy changing?', 78, 370, ease(t, 0.6, 1.6), 48, ink, 'left', 'title');
  label('DESI on the Mayall Telescope, Kitt Peak · KPNO/NOIRLab/NSF/AURA/T. Slovinský, CC BY 4.0', 80, 672, ease(t, 0.8, 1.8), 15, muted);
}

function credits(t: number) {
  cover(P.n5584, 1.2 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb8', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'NGC 5584, NGC 5468, Hubble and Webb Cepheid pixels · NASA, ESA, CSA, A. Riess, W. Yuan (STScI)',
    'NGC 4258 · NASA/CXC/SAO, NASA/ESA/CSA/STScI · lensed quasars, NGC 4993 · ESA/Hubble, NASA',
    'Webb mirror · NASA/Chris Gunn · launch · NASA/Bill Ingalls · Webb in space · Arianespace, ESA, NASA, CSA, CNES',
    'Planck (artist’s concept) · ESA/NASA/JPL-Caltech · CMB map · ESA/Planck · Gaia · ESA/Gaia/DPAC · DESI map · DESI/NOIRLab',
    'ACT · Till Niermann · SPT · Amble (both CC BY-SA 3.0) · Mayall · KPNO/NOIRLab/NSF/AURA/T. Slovinský',
    'LIGO Hanford · LIGO Lab · W. Freedman · pollosaurio, CC BY 2.0 · UDF, RS Pup, SN 1994D · NASA/ESA',
    'Planck shown as an artist’s concept; ladders, number lines, maser disc and void are schematic',
  ];
  text('Two Different Speeds', 80, 190, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 250 + i * 38, ease(t, 0.5 + i * 0.35, 1.2 + i * 0.35), 16));
  text('Mysteries of the Sky', 82, 560, 20, lilac, 'left', 'caps');
}

/** Diagrams drawn about 8% larger so they fill the frame like the reference's. */
const big = (f: (t: number, g: number) => void, k = 1.08) => (t: number, g: number) => {
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(k, k);
  c.translate(-W / 2, -H / 2);
  f(t, g);
  c.restore();
};
const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  galaxy73: (t) => galaxy73(t),
  cmb67: (t) => cmb67(t),
  twoNumbers,
  webbN5584,
  webbMirror,
  gapQuestion: big(gapQuestion),
  title: (t) => title(t),
  expansion,
  unitCard: big(unitCard),
  hubblePortrait,
  historyChart: big(historyChart),
  freedmanPhoto,
  twoRoads,
  ladder1: big(ladder(0)),
  parallax,
  gaiaPhoto,
  rsPup,
  eclipsing,
  m106Photo,
  maserDisk,
  plRelation: big(plRelation),
  ladder2: big(ladder(2)),
  ngc5584Hosts,
  snPhoto,
  ladder3: big(ladder(3)),
  hubbleFlow: big(hubbleFlow),
  riessPhoto,
  result73,
  mismatch: big(mismatch),
  planckPhoto,
  cmbTime,
  cmbSpots: (t) => cmbSpots(t),
  soundRings,
  angleRuler,
  result674,
  gapChart: big(gapChart),
  sigmaBell,
  tensionTitle,
  hstField,
  launchPhoto,
  fieldA: fieldReveal('view of ngc', 'from their neighbors'),
  fieldEcho: fieldReveal('webb confirmed', ''),
  ngc5468Photo,
  matchChart: big(matchChart),
  riessQuote,
  freedmanPhoto2,
  outskirts,
  not73: big(not73),
  cmd: big(cmd),
  result704,
  cchpLine: big(cchpLine),
  sameTelescope,
  threeMethods: big(threeMethods),
  sampleSelect: big(sampleSelect),
  bothTeams,
  lensPhoto,
  lensDiagram,
  result711,
  ligoPhoto,
  kilonovaPhoto,
  sirenDiagram,
  sirenResult: big(sirenResult),
  earlyStart: big(earlyStart),
  telescopes,
  earlyAll: big(earlyAll),
  desiPhoto,
  localStack: big(localStack),
  sevenSigma,
  forkCard,
  edeChart: big(edeChart),
  rulerShrink: big(rulerShrink),
  actNo: (t) => actNo(t),
  voidMap,
  udfPhoto,
  roadsEnd,
  futureTools,
  finalQuestion: big(finalQuestion),
  bridge: (t) => bridge(t),
  credits: (t) => credits(t),
};
void lim;
arriveByMosaic([
  'title',
  'galaxy73',
  'cmb67',
  'webbN5584',
  'webbMirror',
  'hubblePortrait',
  'freedmanPhoto',
  'gaiaPhoto',
  'rsPup',
  'm106Photo',
  'ngc5584Hosts',
  'snPhoto',
  'riessPhoto',
  'planckPhoto',
  'tensionTitle',
  'hstField',
  'launchPhoto',
  'ngc5468Photo',
  'freedmanPhoto2',
  'lensPhoto',
  'ligoPhoto',
  'kilonovaPhoto',
  'telescopes',
  'desiPhoto',
  'actNo',
  'udfPhoto',
  'bridge',
]);
Object.assign(window, { hubbleTensionFrame: episodeFrame(scenes) });
