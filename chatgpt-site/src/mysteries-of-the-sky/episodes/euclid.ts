// "The Map of the Invisible". Euclid's DR1-Foundation views (Abell 3128, the Horologium
// supercluster, the Messier 81 group), the 2023 first images (Perseus, Horsehead, IC 342,
// NGC 6822, NGC 6397), the NGC 6505 Einstein ring, the Q1 deep fields and the 2024 mosaic are
// real ESA/Euclid images, palette-graded. The cleanroom photo is NASA/JPL; the spacecraft views
// are ESA artist's impressions and labelled so. Lensing, clustering, survey and chart drawings
// are schematic.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, sphere, framed, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './euclid/words.json';
import a3128Url from './euclid/abell3128.jpg';
import perseusUrl from './euclid/perseus.jpg';
import perseusZoomUrl from './euclid/perseuszoom.jpg';
import horseheadUrl from './euclid/horsehead.jpg';
import ic342Url from './euclid/ic342.jpg';
import ngc6822Url from './euclid/ngc6822.jpg';
import ngc6397Url from './euclid/ngc6397.jpg';
import ringUrl from './euclid/ring.jpg';
import ringCloseUrl from './euclid/ringclose.jpg';
import dfsUrl from './euclid/dfs.jpg';
import dfsZoomUrl from './euclid/dfszoom.jpg';
import dfnUrl from './euclid/dfn.jpg';
import mosaicUrl from './euclid/mosaic.jpg';
import skymapUrl from './euclid/skymap.jpg';
import craftUrl from './euclid/craft.jpg';
import tol2Url from './euclid/tol2.jpg';
import cleanroomUrl from './euclid/cleanroom.jpg';
import horologiumUrl from './euclid/horologium.jpg';
import m81Url from './euclid/m81.jpg';
import snUrl from './dark-energy/sn1994d.jpg';

setTimeline(words as [string, number][]);
const raw = {
  a3128: load(a3128Url),
  perseus: load(perseusUrl),
  perseusZoom: load(perseusZoomUrl),
  horsehead: load(horseheadUrl),
  ic342: load(ic342Url),
  ngc6822: load(ngc6822Url),
  ngc6397: load(ngc6397Url),
  ring: load(ringUrl),
  ringClose: load(ringCloseUrl),
  dfs: load(dfsUrl),
  dfsZoom: load(dfsZoomUrl),
  dfn: load(dfnUrl),
  mosaic: load(mosaicUrl),
  skymap: load(skymapUrl),
  craft: load(craftUrl),
  tol2: load(tol2Url),
  cleanroom: load(cleanroomUrl),
  horologium: load(horologiumUrl),
  m81: load(m81Url),
  sn: load(snUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
const lifts: Record<string, number> = { dfs: 1.15, dfn: 1.15, dfsZoom: 1.2, mosaic: 1.25, horologium: 1.3, a3128: 1.08, perseus: 1.1, ringClose: 0.95, cleanroom: 1.0, skymap: 1.0 };
Object.assign(window, {
  motionAssetsReady: Promise.all(Object.values(raw).map((i) => i.decode())).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, lifts[k] ?? 1.05);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const plateInk = '#2a1d3a';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** Out/in alphas for two captions in the same place, swapped on a spoken phrase. */
const swapAt = (t: number, phrase: string): [number, number] => [1 - on(t, phrase, 0.4), ease(t, cue(phrase) + 0.4, cue(phrase) + 1.2)];
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function night(g: number, n = 120, seed = 3) {
  c.fillStyle = grad(0, 0, W * 0.4, H, ['#07061a', '#0d0a1e', '#160f28']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, n, seed, 0.3);
}
/** A small elliptical galaxy: semi-axes a, b, rotated by rot. */
function ellipse(x: number, y: number, a: number, b: number, rot: number, col = '#ffd9c9', alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1, b / a);
  const gr = c.createRadialGradient(0, 0, 0, 0, 0, a);
  gr.addColorStop(0, '#fff4ea');
  gr.addColorStop(0.35, col);
  gr.addColorStop(1, col + '00');
  c.fillStyle = gr;
  c.beginPath();
  c.arc(0, 0, a, 0, tau);
  c.fill();
  c.restore();
}
/** 'phrase' ramps on the spoken phrase, '@s' at s seconds, 'phrase|@s' falls back to s. */
function noteAlpha(t: number, ph: string) {
  const [phrase, at] = ph.startsWith('@') ? ['', ph] : ph.split('|');
  if (phrase && cue(phrase) < 1e3) return on(t, phrase, 1);
  return at ? ease(t, Number(at.slice(1)), Number(at.slice(1)) + 1) : 0;
}
/** A photo with a caption and stacked measured/ink labels. */
function photo(key: string, fx: number, fy: number, caption: string, zoom = 1.05, rate = 0.03, notes: [string, string, string?][] = []) {
  return (t: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    framed(P[key], W / 2, H / 2, W + 80, H + 80, zoom + rate * t, fx, fy);
    c.fillStyle = grad(0, 0, W * 0.55, 0, ['#0d0a1ec0', '#0d0a1e00']);
    if (notes.length) c.fillRect(-40, -40, W * 0.6, H + 80);
    scrim();
    notes.forEach(([s, ph, col], i) => label(s, 104, 170 + i * 58, noteAlpha(t, ph), 30, col ?? ink));
    label(caption, 80, 670, ease(t, 0.5, 1.5), 20, muted);
  };
}
/** Mollweide-like sky oval with the Milky Way band, used for survey footprints. */
function skyOval(cx: number, cy: number, rx: number, ry: number, fill: number, g: number, tint = '#6d5fc4') {
  c.save();
  c.beginPath();
  c.ellipse(cx, cy, rx, ry, 0, 0, tau);
  c.fillStyle = grad(cx - rx, cy - ry, 0, ry * 2, ['#1a1640', '#120f2c', '#1a1640']);
  c.fill();
  c.clip();
  // Milky Way band: avoided by the survey.
  c.fillStyle = grad(0, cy - ry * 0.22, 0, ry * 0.44, ['#c9b9dd00', '#c9b9dd30', '#ffd9c955', '#c9b9dd30', '#c9b9dd00']);
  c.fillRect(cx - rx, cy - ry * 0.22, rx * 2, ry * 0.44);
  for (let i = 0; i < 140; i++) dot(cx + (hash(i) - 0.5) * rx * 2, cy + (hash(i + 3) - 0.5) * ry * 0.3, 1 + hash(i + 5), '#ffe1cf88');
  // Survey tiles fill the two caps away from the band.
  const cols = 30,
    rows = 14,
    tw = (rx * 2) / cols,
    th = (ry * 2) / rows;
  let k = 0;
  const cells: [number, number][] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = cx - rx + i * tw + tw / 2,
        y = cy - ry + j * th + th / 2;
      const u = (x - cx) / rx,
        v = (y - cy) / ry;
      if (u * u + v * v > 0.86 || Math.abs(v) < 0.3) continue;
      cells.push([x, y]);
    }
  // Fill outward from a few seed fields, so covered sky grows in contiguous patches.
  const seeds: [number, number][] = [[cx - rx * 0.45, cy - ry * 0.55], [cx + rx * 0.4, cy + ry * 0.5], [cx + rx * 0.5, cy - ry * 0.45], [cx - rx * 0.5, cy + ry * 0.55]];
  const near = (p: [number, number]) => Math.min(...seeds.map(([sx, sy]) => Math.hypot(p[0] - sx, (p[1] - sy) * 1.6))) + 30 * hash(p[0] * 0.37 + p[1] * 0.11);
  cells.sort((p, q) => near(p) - near(q));
  const n = Math.floor(cells.length * fill);
  for (const [x, y] of cells.slice(0, n)) {
    c.fillStyle = tint + (k++ % 3 ? 'aa' : 'cc');
    c.fillRect(x - tw / 2 + 1, y - th / 2 + 1, tw - 2, th - 2);
  }
  c.restore();
  c.strokeStyle = '#c9b9dd88';
  c.lineWidth = 1.5;
  c.beginPath();
  c.ellipse(cx, cy, rx, ry, 0, 0, tau);
  c.stroke();
  void g;
  return cells.length;
}

// ── 01 Opening ────────────────────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.a3128, 800, 360, 700, 520, 1.03 + 0.03 * t, 0.6, 0.45);
  label('12 November 2026', 110, 520, ease(t, 0.5, 1.5), 34, plateInk, 'left', 'title');
  label('one telescope, one map', 112, 566, ease(t, 1, 2), 22, plateInk);
  const size = W / 16,
    fill = ease(t, 3.5, 6) * 0.3 + ease(t, 6.5, 9) * 0.85;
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
    cover(kind < 0.4 ? P.a3128 : kind < 0.6 ? P.perseus : kind < 0.8 ? P.dfsZoom : P.perseusZoom, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  label('more than 900 million galaxies', 640, 640, ease(t, 8, 9) * (1 - ease(t, 30, 31)), 30, lime, 'center');
}
const a3128Photo = photo('a3128', 0.55, 0.45, 'Abell 3128, from Euclid’s November 2026 release · ESA/Euclid', 1.06, 0.03, [
  ['1,900 square degrees of sky', '@0.6', lime],
  ['more than 900 million galaxies', '@1.4', lime],
]);
function darkShare(t: number, g: number) {
  night(g, 140, 9);
  // A field of dots: 5 % bright, the rest dark matter and dark energy.
  const cols = 20,
    rows = 10,
    gap = 46,
    x0 = 640 - ((cols - 1) * gap) / 2,
    y0 = 150;
  for (let i = 0; i < cols * rows; i++) {
    const x = x0 + (i % cols) * gap,
      y = y0 + Math.floor(i / cols) * gap;
    const a = 0.25 + 0.75 * ease(t, (i / 200) * 1.2, 0.4 + (i / 200) * 1.2);
    const bright = i < 10;
    c.globalAlpha = a;
    if (bright) {
      lensGlow(x, y, 16, '#ffd9c9', 0.6);
      dot(x, y, 7, blush);
    } else {
      c.strokeStyle = i < 64 ? '#a99cf0' : '#6d5fc4';
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(x, y, 7, 0, tau);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  label('everything we can see ≈ 5%', 640, 112, ease(t, 0.8, 1.8), 26, blush, 'center');
  label('invisible: ≈ 95%', 640, 596, on(t, 'ninetyfive', 1) || ease(t, 2.5, 3.5), 30, lime, 'center');
  label('how do you weigh what you cannot see?', 640, 636, on(t, 'by the end', 1), 22, muted, 'center', 'italic');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.perseusZoom, 860, 360, 900, 820, 1.08 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Map of', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('the Invisible', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
}

// ── 02 Ninety-five per cent missing ───────────────────────────────────────
function pieBuild(t: number, g: number) {
  dusk(g, 0.3);
  const parts: [number, string, string, string][] = [
    [0.05, '#ffd9c9', 'ordinary matter ≈ 5%', 'ordinary matter is only'],
    [0.27, '#a99cf0', 'dark matter ≈ 27%', 'dark matter which'],
    [0.68, '#3b3c9a', 'dark energy ≈ 68%', 'remaining'],
  ];
  let a0 = -Math.PI / 2;
  const r = 200 + 10 * ease(t, 0, 20);
  parts.forEach(([f, col, name, ph], i) => {
    const a = i === 0 ? Math.max(on(t, ph, 1.2), ease(t, 0.3, 1.5)) : on(t, ph, 1.2);
    const a1 = a0 + f * tau * a;
    c.fillStyle = grad(380 - r, 360 - r, r * 2, r * 2, [col, col + 'aa']);
    c.beginPath();
    c.moveTo(380, 360);
    c.arc(380, 360, r, a0, a1);
    c.closePath();
    c.fill();
    a0 += f * tau;
    label(name, 700, 260 + i * 80, a, 32, lime);
  });
  label('stars, planets, galaxies, us', 702, 296, Math.max(on(t, 'ordinary matter is only', 1), ease(t, 0.8, 1.8)), 20, muted);
  label('pulls, but gives off no light', 702, 376, on(t, 'dark matter which', 1), 20, muted);
  label('speeds up the expansion', 702, 456, on(t, 'remaining', 1), 20, muted);
  label('Planck 2018', 1180, 100, ease(t, 1, 2), 16, muted, 'right');
}
const deRecall = photo('sn', 0.3, 0.6, 'Supernova 1994D, from our episode “The Universe That Sped Up” · NASA/ESA', 1.08, 0.02, [['1998: the expansion is speeding up', '@0.6']]);
const craftPhoto = photo('craft', 0.45, 0.5, 'Euclid · artist’s impression · ESA', 1.04, 0.025);

// ── 03 How do you photograph nothing? ─────────────────────────────────────
// A fixed cosmic web: nodes, filaments between near neighbours, and galaxies
// that drift from a near-uniform spread onto the web as time passes.
const nodes = Array.from({ length: 16 }, (_, i) => [80 + hash(i + 40) * 1120, 90 + hash(i + 60) * 540] as [number, number]);
const edges: [number, number][] = [];
nodes.forEach((p, i) =>
  nodes
    .map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1])] as [number, number])
    .filter(([j]) => j > i)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 2)
    .forEach(([j, d]) => d < 420 && edges.push([i, j])),
);
const webGalaxies = Array.from({ length: 900 }, (_, i) => {
  const e = edges[i % edges.length],
    u = hash(i + 1),
    [x0, y0] = nodes[e[0]],
    [x1, y1] = nodes[e[1]];
  const node = hash(i + 7) < 0.35;
  const n = nodes[e[hash(i + 9) < 0.5 ? 0 : 1]];
  const tx = node ? n[0] + (hash(i + 2) - 0.5) * 60 : mix(x0, x1, u) + (hash(i + 2) - 0.5) * 24,
    ty = node ? n[1] + (hash(i + 3) - 0.5) * 60 : mix(y0, y1, u) + (hash(i + 3) - 0.5) * 24;
  return { sx: hash(i + 4) * W, sy: hash(i + 5) * H, tx, ty, s: 0.8 + 1.4 * hash(i + 6) };
});
function web(clump: number, scale: number, alpha = 1) {
  c.save();
  c.translate(640, 360);
  c.scale(scale, scale);
  c.translate(-640, -360);
  for (const q of webGalaxies) {
    const x = mix(q.sx, q.tx, clump),
      y = mix(q.sy, q.ty, clump);
    c.globalAlpha = alpha * (0.5 + 0.5 * clump);
    dot(x, y, q.s, q.s > 1.8 ? '#ffd9c9' : '#c9b6ff');
  }
  c.globalAlpha = alpha * clump * 0.5;
  for (const [i, j] of edges) line([nodes[i], nodes[j]], '#a99cf055', 6);
  c.globalAlpha = 1;
  for (const [x, y] of nodes) lensGlow(x, y, 50 * clump, '#f0878f', 0.35 * clump * alpha);
  c.restore();
}
function bands() {
  c.fillStyle = grad(0, 0, 0, 170, ['#07061ae0', '#07061a00']);
  c.fillRect(-40, -40, W + 80, 210);
  c.fillStyle = grad(0, H - 170, 0, 170, ['#07061a00', '#07061ae0']);
  c.fillRect(-40, H - 170, W + 80, 210);
}
function cosmicWeb(t: number, g: number) {
  night(g, 60, 21);
  const k = ease(t, 0.5, 18);
  web(0.15 + 0.85 * k, 1 + 0.03 * t);
  bands();
  label('no light: cannot be photographed', 640, 110, ease(t, 0.5, 1.5) * (1 - on(t, 'fingerprints', 0.4)), 24, ink, 'center');
  label('but gravity leaves fingerprints', 640, 110, ease(t, cue('fingerprints') + 0.3, cue('fingerprints') + 1.2), 24, ink, 'center');
  label('dark matter pulls matter into a cosmic web', 640, 650, on(t, 'clusters and long', 1), 22, lilac, 'center');
}
function webStretch(t: number, g: number) {
  night(g, 60, 21);
  const grow = 1 + 0.18 * ease(t, 0.5, 10);
  web(1 - 0.12 * ease(t, 0.5, 10), grow, 1);
  bands();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * tau,
      k = ease(t, 0.8, 4);
    arrow(640 + Math.cos(a) * 280, 360 + Math.sin(a) * 180, 640 + Math.cos(a) * (280 + 90 * k), 360 + Math.sin(a) * (180 + 60 * k), '#f0878fbb', 2.5);
  }
  label('dark energy stretches space, slowing the web’s growth', 640, 110, ease(t, 0.3, 1.3), 22, coral, 'center');
  label('map the clumping over time → measure both', 640, 650, on(t, 'so if you could', 1), 24, ink, 'center');
}

// ── 04 When light bends ───────────────────────────────────────────────────
function lensSide(t: number, g: number) {
  night(g, 80, 25);
  const sx = 150,
    sy = 360,
    lx = 640,
    ly = 360,
    ox = 1140,
    oy = 360;
  // Background galaxy, cluster with its dark halo, observer.
  ellipse(sx, sy, 36, 18, 0.3, '#c9b6ff');
  label('distant galaxy', sx, sy + 70, ease(t, 0.5, 1.5), 18, muted, 'center');
  lensGlow(lx, ly, 200, '#3b3c9a', 0.6);
  for (let i = 0; i < 12; i++) ellipse(lx + (hash(i) - 0.5) * 90, ly + (hash(i + 1) - 0.5) * 90, 12, 9, hash(i) * 3, '#ffd9c9');
  label('massive cluster (with dark matter)', lx, ly + 200, ease(t, 1, 2), 18, muted, 'center');
  dot(ox, oy, 6, '#ffffff');
  label('us', ox, oy + 36, 1, 18, muted, 'center');
  // Two bent rays: straight to the lens plane, then bent toward us.
  const k = ease(t, 1.5, 4.5);
  for (const s of [-1, 1]) {
    const b = 150 * s;
    const pts = path((u) => {
      if (u < 0.5) return [mix(sx, lx, u * 2), mix(sy, ly + b, Math.sin((u * 2 * Math.PI) / 2))];
      return [mix(lx, ox, (u - 0.5) * 2), mix(ly + b, oy, ((u - 0.5) * 2) ** 0.9)];
    }, 80).slice(0, 1 + Math.floor(80 * k));
    line(pts, '#ffd9c9cc', 2.2);
    // Where the image appears: back along the arriving ray.
    const img = on(t, 'images are stretched', 1.5);
    c.setLineDash([6, 8]);
    c.globalAlpha = img;
    line([[ox, oy], [lx - 360, ly + b * 1.75]], '#f0878f88', 1.5);
    c.setLineDash([]);
    ellipse(lx - 360, ly + b * 1.75, 46, 12, s * 0.5, '#f0878f', 0.9);
    c.globalAlpha = 1;
  }
  label('mass curves space: light bends', 640, 100, ease(t, 0.5, 1.5), 26, ink, 'center');
  label('where we see it: stretched images', 640, 650, on(t, 'images are stretched', 1), 22, coral, 'center');
}
// A real lens equation (point mass): every point of an extended source maps to two images.
function lensedSource(cx: number, cy: number, thetaE: number, bx: number, by: number, rs: number, alpha = 1, col = '#ffd9c9') {
  c.save();
  c.globalAlpha *= alpha;
  for (let i = 0; i < 900; i++) {
    const r = rs * Math.sqrt(hash(i)),
      a = hash(i + 1) * tau;
    const px = bx + r * Math.cos(a),
      py = by + r * Math.sin(a) * 0.7;
    const beta = Math.hypot(px, py) + 1e-6;
    const ux = px / beta,
      uy = py / beta;
    for (const sgn of [1, -1]) {
      const th = (beta + sgn * Math.sqrt(beta * beta + 4 * thetaE * thetaE)) / 2;
      const bright = Math.min(1, 0.4 + 0.6 * (th * th) / (thetaE * thetaE + 1));
      c.globalAlpha = alpha * bright * (sgn > 0 ? 0.9 : 0.6);
      dot(cx + ux * th, cy + uy * th, 1.6, col);
    }
  }
  c.restore();
}
function arcsForm(t: number, g: number) {
  night(g, 90, 27);
  const thetaE = 120;
  const k = ease(t, 0.5, 9);
  const bx = mix(95, 0, k),
    by = mix(-30, 0, k);
  lensedSource(640, 360, thetaE, bx, by, 24, 1);
  lensGlow(640, 360, 110, '#ffe1cf', 0.75);
  sphere(640, 360, 22, ['#fff4ea', '#ffd9c9', '#c46d65', '#3b244800']);
  label('nearly aligned: arcs', 640, 110, ease(t, 0.5, 1.5) * (1 - ease(t, 7, 8)), 24, ink, 'center');
  label('perfectly aligned: a ring', 640, 110, ease(t, 8, 9), 24, ink, 'center');
  label('strong lensing — rare', 640, 650, on(t, 'strong lensing', 1), 24, coral, 'center');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}

// ── 05 A stretch of a few per cent ────────────────────────────────────────
// A grid of galaxies around an unseen mass at (mx, my): intrinsic random shapes plus
// a tangential shear that falls off with distance.
const grid = Array.from({ length: 15 * 8 }, (_, i) => ({
  x: 110 + (i % 15) * 76 + (hash(i + 11) - 0.5) * 30,
  y: 160 + Math.floor(i / 15) * 62 + (hash(i + 12) - 0.5) * 24,
  e: 0.15 + 0.45 * hash(i + 13),
  r: hash(i + 14) * Math.PI,
  s: 0.8 + 0.5 * hash(i + 15),
}));
function shearAt(x: number, y: number, mx: number, my: number) {
  const dx = x - mx,
    dy = y - my,
    d = Math.hypot(dx, dy) + 1;
  return { ang: Math.atan2(dy, dx) + Math.PI / 2, amp: Math.min(0.6, 90 / d) };
}
function shearField(t: number, g: number) {
  night(g, 50, 31);
  const mx = 640,
    my = 380;
  const shear = on(t, 'stretched in the same', 2.5),
    tint = on(t, 'the same matter', 1.5);
  lensGlow(mx, my, 260, '#3b3c9a', 0.5 * tint);
  for (const q of grid) {
    const { ang, amp } = shearAt(q.x, q.y, mx, my);
    // Combine intrinsic ellipticity with an exaggerated shear (×10 for visibility).
    const e1 = q.e * Math.cos(2 * q.r) + amp * shear * Math.cos(2 * ang),
      e2 = q.e * Math.sin(2 * q.r) + amp * shear * Math.sin(2 * ang);
    const e = Math.min(0.8, Math.hypot(e1, e2)),
      rot = Math.atan2(e2, e1) / 2;
    ellipse(q.x, q.y, 22 * q.s, 22 * q.s * (1 - e), rot, hash(q.x) > 0.5 ? '#ffd9c9' : '#c9b6ff', ease(t, 0.2, 1.5));
  }
  bands();
  // A searching loupe: any single galaxy shows nothing.
  const lu = ease(t, 2, 22);
  if (shear < 1) {
    const lx = 260 + 760 * lu,
      ly = 300 + 120 * Math.sin(lu * 5);
    c.strokeStyle = `rgba(244,236,246,${0.7 * ease(t, 2, 3) * (1 - shear)})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(lx, ly, 46, 0, tau);
    c.stroke();
  }
  label('every galaxy: a slightly different shape', 640, 80, ease(t, 1, 2) * (1 - on(t, 'the effect is tiny', 0.5)), 22, ink, 'center');
  label('stretch from lensing: only a few per cent', 640, 80, ease(t, cue('the effect is tiny') + 0.4, cue('the effect is tiny') + 1.2) * (1 - on(t, 'stretched in the same', 0.5)), 22, ink, 'center');
  label('neighbours stretched the same way (exaggerated ×10)', 640, 80, ease(t, cue('stretched in the same') + 0.4, cue('stretched in the same') + 1.4), 22, coral, 'center');
  label('mass in front, unseen', mx, my + 6, tint * (1 - on(t, 'average the shapes', 1)), 18, lilac, 'center');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}
function whiskers(t: number, mx: number, my: number, a: number, len = 34) {
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 16; i++) {
      const x = 90 + i * 73,
        y = 90 + j * 66;
      const { ang, amp } = shearAt(x, y, mx, my);
      const L = len * amp * 1.6 + 4;
      c.globalAlpha = a * ease(t, (i + j) * 0.05, (i + j) * 0.05 + 0.8);
      line([[x - Math.cos(ang) * L, y - Math.sin(ang) * L], [x + Math.cos(ang) * L, y + Math.sin(ang) * L]], '#ffd9c9', 2.4);
    }
  c.globalAlpha = 1;
}
function shearAverage(t: number, g: number) {
  night(g, 50, 31);
  const mx = 640,
    my = 380;
  for (const q of grid) ellipse(q.x, q.y, 18 * q.s, 18 * q.s * (1 - q.e * 0.6), q.r, '#c9b6ff', 0.35 * (1 - ease(t, 1, 3)));
  whiskers(t - 1, mx, my, ease(t, 1, 3));
  lensGlow(mx, my, 220, '#6d5fc4', 0.4 * on(t, 'this is weak lensing', 2));
  label('average many shapes: the pattern appears', 640, 80, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('weak lensing', 640, 660, on(t, 'this is weak lensing', 1), 34, coral, 'center', 'title');
}

// ── 06 Turning shapes into mass ───────────────────────────────────────────
const blobs: [number, number, number, number][] = [
  [640, 380, 120, 1],
  [300, 220, 80, 0.6],
  [980, 520, 90, 0.7],
  [1000, 180, 60, 0.4],
];
function density(x: number, y: number, grow = 1) {
  return blobs.reduce((s, [bx, by, r, m]) => s + m * grow * Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / (2 * r * r)), 0);
}
function massMap(t: number, g: number, end = false) {
  night(g, 40, 35);
  const k = end ? ease(t, 0.3, 4) : Math.max(on(t, 'turned into a map', 3), ease(t, 5, 8));
  // Contoured mass map built from the blobs.
  for (const [bx, by, r, m] of blobs) {
    lensGlow(bx, by, r * 2.4, '#3b3c9a', 0.9 * k * m);
    lensGlow(bx, by, r * 1.3, '#6d5fc4', 0.8 * k * m);
    lensGlow(bx, by, r * 0.6, '#b073c4', 0.7 * k * m);
    for (const lv of [0.5, 0.9, 1.3]) {
      c.strokeStyle = `rgba(201,185,221,${0.35 * k})`;
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(bx, by, r * lv * (1 + 0.08 * Math.sin(g * 0.3 + bx)), r * lv * 0.85, 0.3, 0, tau);
      c.stroke();
    }
  }
  whiskers(t, 640, 380, 1 - 0.6 * k, 28);
  bands();
  label(end ? 'next: the weighing, mid-2027' : 'more stretching = more mass in front', 640, 100, ease(t, 0.5, 1.5), 24, end ? coral : ink, 'center');
  label('a map of all matter, dark matter included', 640, 636, k, 24, lilac, 'center');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}
function tomography(t: number, g: number) {
  night(g, 60, 37);
  const planes = [0, 1, 2];
  planes.forEach((i) => {
    const a = ease(t, 0.4 + i * 0.6, 1.2 + i * 0.6);
    const x0 = 220 + i * 300,
      y0 = 190 + i * 10;
    c.save();
    c.globalAlpha = a;
    c.beginPath();
    c.moveTo(x0, y0 + 60);
    c.lineTo(x0 + 200, y0);
    c.lineTo(x0 + 200, y0 + 260);
    c.lineTo(x0, y0 + 310);
    c.closePath();
    c.fillStyle = grad(x0, y0, 200, 0, ['#1e1f55cc', '#3b3c9a66']);
    c.fill();
    c.strokeStyle = '#c9b9dd66';
    c.stroke();
    c.clip();
    // Older slices (further) are smoother; nearer slices are clumpier.
    const clump = [1, 0.65, 0.35][i];
    for (let j = 0; j < 4; j++) lensGlow(x0 + 40 + hash(j + i * 9) * 130, y0 + 80 + hash(j + i * 9 + 4) * 170, 30 + 40 * clump * hash(j + 2), '#a99cf0', 0.35 + 0.55 * clump);
    c.restore();
  });
  label('nearby: today', 320, 560, ease(t, 0.8, 1.8), 20, ink, 'center');
  label('farther: billions of years ago', 920, 570, ease(t, 1.8, 2.8), 20, ink, 'center');
  arrow(1100, 160, 260, 160, '#c9b9dd88', 2);
  label('matter grows clumpier with time', 680, 130, ease(t, 2, 3), 22, muted, 'center');
  label('dark energy slows that growth', 640, 664, on(t, 'exactly what dark energy', 1), 24, coral, 'center');
}
const perseusZoom = photo('perseusZoom', 0.5, 0.5, 'Perseus cluster, detail · ESA/Euclid', 1.1, 0.03, [['weigh the invisible by what it does to light', '@0.8']]);

// ── 07 A ruler made of sound ──────────────────────────────────────────────
function soundRuler(t: number, g: number) {
  night(g, 60, 41);
  const R = 170,
    grow = ease(t, 0.5, 6),
    freeze = on(t, 'froze in place', 1);
  const centres: [number, number][] = [[420, 360], [860, 340]];
  centres.forEach(([cx, cy], k) => {
    lensGlow(cx, cy, 60, '#f0878f', 0.6);
    c.strokeStyle = freeze > 0 ? `rgba(221,246,94,${0.3 + 0.5 * freeze})` : '#f0878faa';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(cx, cy, R * grow, 0, tau);
    c.stroke();
    for (let i = 0; i < 70; i++) {
      const a = hash(i + k * 99) * tau,
        r = (hash(i + k * 99 + 1) > 0.4 ? R * (0.96 + 0.08 * hash(i + 3)) : R * 1.5 * hash(i + 2)) * grow;
      ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 6, 4, a, '#ffd9c9', freeze);
    }
  });
  const [sOut, sIn] = swapAt(t, 'froze in place');
  for (let i = 0; i < 40; i++) ellipse(80 + hash(i + 500) * 1120, 120 + hash(i + 501) * 480, 5, 3, hash(i), '#c9b6ff', 0.6 * ease(t, 8 + i * 0.3, 9 + i * 0.3));
  label('sound waves in the hot early universe', 640, 100, ease(t, 0.5, 1.5) * sOut, 22, ink, 'center');
  label('frozen: galaxies prefer this spacing', 640, 100, sIn, 22, ink, 'center');
  label('≈ 500 million light-years', 640, 640, on(t, 'five hundred million', 1) || freeze, 28, lime, 'center');
}
function spectra(t: number, g: number) {
  dusk(g, 0.3);
  ellipse(180, 360, 50, 26, 0.3, '#ffd9c9');
  const beam = ease(t, 0.3, 1.5);
  line([[230, 360], [mix(230, 520, beam), 360]], '#fff4eaaa', 3);
  c.fillStyle = '#c9b9dd44';
  c.beginPath();
  c.moveTo(520, 300);
  c.lineTo(600, 420);
  c.lineTo(440, 420);
  c.closePath();
  c.fill();
  const sp = ease(t, 1.2, 2.5);
  c.globalAlpha = sp;
  c.fillStyle = grad(640, 0, 520, 0, ['#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffe1cf']);
  c.fillRect(640, 320, 520, 80);
  const shift = ease(t, 3, 8);
  for (const p of [0.25, 0.55, 0.62]) line([[640 + 520 * (p + 0.18 * shift), 316], [640 + 520 * (p + 0.18 * shift), 404]], '#0d0a1e', 4);
  c.globalAlpha = 1;
  label('spectrum', 900, 290, sp, 20, muted, 'center');
  label('lines shifted toward red → distance', 900, 470, ease(t, 3, 4), 24, coral, 'center');
  label('millions of galaxies, placed in 3D', 640, 640, ease(t, 5, 6), 22, ink, 'center');
}
function twoMethods(t: number, g: number) {
  night(g, 50, 43);
  c.save();
  c.beginPath();
  c.rect(40, 140, 580, 440);
  c.clip();
  c.translate(30, 120);
  c.scale(0.5, 0.65);
  whiskers(t, 640, 380, 1);
  c.restore();
  c.strokeStyle = '#c9b9dd55';
  c.strokeRect(40, 140, 580, 440);
  c.strokeRect(660, 140, 580, 440);
  for (const [cx, cy] of [[860, 330], [1060, 420]] as [number, number][]) {
    c.strokeStyle = '#ddf65e88';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(cx, cy, 110, 0, tau);
    c.stroke();
    for (let i = 0; i < 40; i++) {
      const a = hash(i + cx) * tau;
      dot(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110, 2.4, '#ffd9c9');
    }
  }
  label('bending of light', 330, 620, ease(t, 0.3, 1.2), 24, ink, 'center');
  label('spacing of galaxies', 950, 620, ease(t, 0.8, 1.7), 24, ink, 'center');
  label('one telescope, the same sky, at the same time', 640, 100, ease(t, 1.5, 2.5), 24, muted, 'center');
}

// ── 08 Why it had to be space ─────────────────────────────────────────────
function seeing(t: number, g: number) {
  dusk(g, 0.3);
  const blur = 7 * ease(t, 1, 3);
  c.save();
  c.filter = `blur(${blur.toFixed(1)}px)`;
  framed(P.perseusZoom, 340, 340, 520, 420, 2.2 + 0.02 * t, 0.62, 0.5);
  c.restore();
  framed(P.perseusZoom, 940, 340, 520, 420, 2.2 + 0.02 * t, 0.62, 0.5);
  label('from the ground: blurred by air (illustration)', 340, 600, ease(t, 1, 2), 20, ink, 'center');
  label('from space: sharp and stable', 940, 600, on(t, 'in space', 1), 20, ink, 'center');
  label('Euclid image, Perseus cluster · ESA/Euclid', 640, 660, 1, 16, muted, 'center');
}
function skyCover(t: number, g: number) {
  night(g, 60, 45);
  const fill = on(t, 'survey a third', 9);
  skyOval(640, 360, 480, 240, fill, g);
  // Tiny deep fields of Hubble and Webb for contrast.
  const pin = ease(t, 0.5, 1.5);
  for (const [x, y] of [[470, 230], [820, 500]] as [number, number][]) {
    c.globalAlpha = pin;
    c.strokeStyle = coral;
    c.lineWidth = 2;
    c.strokeRect(x - 3, y - 3, 6, 6);
    c.globalAlpha = 1;
  }
  const [hOut, hIn] = swapAt(t, 'survey a third');
  label('Hubble, Webb: tiny, very deep patches', 640, 90, pin * hOut, 22, coral, 'center');
  label('Euclid: a third of the sky, 14,000 square degrees', 640, 90, hIn, 22, ink, 'center');
  label('≈ 1.5 billion galaxies, back 10 billion years', 640, 660, on(t, 'one and a half billion', 1), 24, ink, 'center');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}

// ── 09 Twelve years in the making ─────────────────────────────────────────
function construction(t: number) {
  // Euclid's first proposition: an equilateral triangle from two circles.
  const ax = 520,
    bx = 760,
    y = 250,
    r = bx - ax,
    k = ease(t, 0.3, 8);
  c.strokeStyle = '#c9b9dd33';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(ax, y, r, 0, tau * k);
  c.stroke();
  c.beginPath();
  c.arc(bx, y, r, Math.PI, Math.PI + tau * k);
  c.stroke();
  const tri = ease(t, 6, 10);
  line(
    [[ax, y], [bx, y], [(ax + bx) / 2, y - r * 0.866], [ax, y]].slice(0, 1 + Math.ceil(3 * tri)) as [number, number][],
    '#c9b9dd55',
    1.5,
  );
}
function timeline(t: number, g: number) {
  dusk(g, 0.3);
  construction(t);
  const x0 = 140,
    x1 = 1140,
    y = 380;
  const X = (yr: number) => mix(x0, x1, (yr - 2010) / 21);
  line([[x0, y], [mix(x0, x1, ease(t, 0.2, 2)), y]], '#c9b9dd99', 2);
  for (let yr = 2010; yr <= 2031; yr += 5) label(String(yr), X(yr), y + 48, ease(t, 0.5, 1.5), 22, muted, 'center');
  const marks: [number, string, string][] = [
    [2011.8, 'selected', 'selected the mission'],
    [2012.5, 'adopted', 'formally adopted'],
    [2023.5, 'launch', 'building it took'],
  ];
  marks.forEach(([yr, name, ph], i) => {
    const a = on(t, ph, 1);
    dot(X(yr), y, 9 * a, i === 2 ? coral : blush);
    label(name, X(yr), y - (i === 1 ? 70 : 32), a, 26, ink, 'center');
  });
  const span = on(t, 'building it took', 2);
  c.globalAlpha = span;
  c.strokeStyle = '#f0878f';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(X(2011.8), y - 100);
  c.quadraticCurveTo((X(2011.8) + X(2023.5)) / 2, y - 200, X(2023.5), y - 100);
  c.stroke();
  c.globalAlpha = 1;
  label('twelve years', (X(2011.8) + X(2023.5)) / 2, y - 170, span, 30, coral, 'center', 'title');
  label('named after Euclid, the geometer', 640, 600, on(t, 'greek mathematician', 1), 26, muted, 'center', 'italic');
}
function cleanroomPhoto(t: number, g: number) {
  dusk(g, 0.5);
  framed(P.cleanroom, 880, 360, 520, 680, 1.03 + 0.02 * t, 0.5, 0.35);
  label('Euclid before launch', 100, 200, ease(t, 0.3, 1.2), 36, ink, 'left', 'title');
  label('mirror: 1.2 metres', 102, 280, ease(t, 0.6, 1.6), 26, ink);
  label('VIS: 600-megapixel visible camera', 102, 340, on(t, 'six hundredmegapixel', 1) || ease(t, 2.5, 3.5), 24, muted);
  label('NISP: near-infrared images and spectra', 102, 390, on(t, 'takes both images', 1) || ease(t, 5, 6), 24, muted);
  label('NASA/JPL-Caltech', 102, 640, 1, 16, muted);
}
function fovCompare(t: number, g: number) {
  night(g, 120, 47);
  const s = 360;
  const a = ease(t, 0.3, 1.3);
  c.globalAlpha = a;
  c.fillStyle = '#6d5fc433';
  c.fillRect(640 - s / 2, 360 - s / 2, s, s);
  c.strokeStyle = '#c9b9dd';
  c.lineWidth = 2;
  c.strokeRect(640 - s / 2, 360 - s / 2, s, s);
  c.globalAlpha = 1;
  // Full Moon to scale (0.5° across vs ≈ 0.73° for Euclid's field).
  const moon = ease(t, 1.5, 2.5);
  c.globalAlpha = moon;
  sphere(640, 360, (s * 0.5) / 0.73 / 2, ['#fff4ea', '#e9e2d6', '#b9a990', '#6d5f55']);
  c.globalAlpha = 1;
  const webb = ease(t, 3, 4);
  c.strokeStyle = `rgba(240,135,143,${webb})`;
  c.strokeRect(640 + s / 2 + 60, 360 - 18, 36, 36);
  label('one Euclid view', 640, 360 - s / 2 - 20, a, 22, ink, 'center');
  label('full Moon, to scale', 640, 360 + s / 2 + 36, moon, 18, muted, 'center');
  label('Webb’s camera', 640 + s / 2 + 78, 320, webb, 18, coral, 'center');
  label('≈ 100 × the area', 640, 650, on(t, 'hundred times', 1) || ease(t, 4, 5), 26, ink, 'center');
}

// ── 10 A change of rocket ─────────────────────────────────────────────────
function rocket(x: number, y: number, h: number, col: string, a: number) {
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = grad(x - h * 0.06, 0, h * 0.12, 0, ['#8a7fa8', col, '#8a7fa8']);
  c.beginPath();
  c.moveTo(x, y - h);
  c.quadraticCurveTo(x + h * 0.06, y - h * 0.9, x + h * 0.06, y - h * 0.8);
  c.lineTo(x + h * 0.06, y);
  c.lineTo(x - h * 0.06, y);
  c.lineTo(x - h * 0.06, y - h * 0.8);
  c.quadraticCurveTo(x - h * 0.06, y - h * 0.9, x, y - h);
  c.fill();
  c.restore();
}
function rocketSwap(t: number, g: number) {
  dusk(g, 0.7);
  const swap = on(t, 'that launch was called off', 1.5),
    fly = on(t, 'moved to a spacex', 1.5);
  rocket(420, 600, 380, '#c9b9dd', 1 - 0.7 * swap);
  if (swap > 0) line([[330, 260], [510, 600]], `rgba(240,135,143,${swap})`, 5);
  rocket(860, 600, 440, '#f4ecf6', fly);
  label('planned: Soyuz', 420, 650, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('2022: cancelled', 420, 200, swap, 22, coral, 'center');
  label('Falcon 9', 860, 650, fly, 22, ink, 'center');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}
function l2Diagram(t: number, g: number) {
  night(g, 100, 51);
  lensGlow(60, 360, 260, '#ffe1cf', 0.9);
  sphere(60, 360, 60, ['#ffffff', '#fffbe8', '#ffd9a8', '#c46d65']);
  globeDot(560, 360, 26);
  label('Earth', 560, 420, 1, 18, muted, 'center');
  const lx = 1040;
  c.setLineDash([4, 8]);
  line([[600, 360], [lx, 360]], '#c9b9dd66', 1.5);
  c.setLineDash([]);
  dot(lx, 360, 4, '#ffffff');
  label('L2', lx, 400, ease(t, 0.5, 1.5), 22, ink, 'center');
  const k = on(t, 'four weeks later', 3) || ease(t, 1, 6) * 0.5;
  const ex = mix(590, lx, k),
    ey = 360 - 80 * Math.sin(k * Math.PI);
  lensGlow(ex, ey, 18, '#ffd9c9', 0.9);
  dot(ex, ey, 4, '#fff4ea');
  c.strokeStyle = '#c9b9dd55';
  c.beginPath();
  c.ellipse(lx, 360, 60, 120, 0, 0, tau);
  c.stroke();
  label('1 July 2023: launch from Cape Canaveral', 640, 120, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('≈ 1.5 million km from Earth', 800, 620, on(t, 'one and a half million', 1) || ease(t, 5, 6), 24, ink, 'center');
  label('schematic, not to scale', 1180, 100, 1, 15, muted, 'right');
}
function globeDot(x: number, y: number, r: number) {
  lensGlow(x, y, r * 2.2, '#8fa8e8', 0.35);
  sphere(x, y, r, ['#ffffff', '#c9d6ff', '#6d7fd8', '#1e1f55'], -0.7, -0.1);
}
const tol2Photo = photo('tol2', 0.55, 0.5, 'Euclid on its way to L2 · artist’s impression · ESA', 1.05, 0.025, [['sunshield: Sun, Earth and Moon blocked', '@0.6']]);

// ── 11 The first five images ──────────────────────────────────────────────
const horseheadPhoto = photo('horsehead', 0.62, 0.62, 'The Horsehead Nebula · ESA/Euclid, November 2023', 1.08, 0.05, [['≈ 1,375 light-years away', '@4', lime]]);
function firstFive(t: number, g: number) {
  dusk(g, 0.3);
  const keys: [string, string, string][] = [
    ['horsehead', 'Horsehead Nebula', ''],
    ['ic342', 'spiral IC 342', 'spiral galaxy'],
    ['ngc6822', 'dwarf NGC 6822', 'irregular dwarf'],
    ['ngc6397', 'cluster NGC 6397', 'globular cluster'],
    ['perseus', 'Perseus cluster', 'fifth one'],
  ];
  keys.forEach(([k, name, ph], i) => {
    const a = i === 0 ? 1 : on(t, ph, 1) || ease(t, i * 1.2, i * 1.2 + 1);
    const x = 160 + i * 240,
      y = 340,
      hl = i === 4 ? on(t, 'fifth one', 1.5) : 0;
    c.globalAlpha = a * (1 - 0.6 * on(t, 'fifth one', 1.5) * (i < 4 ? 1 : 0));
    framed(P[k], x, y, 220 + 30 * hl, 380 + 40 * hl, 1.1 + 0.01 * t, 0.5, 0.5);
    c.globalAlpha = 1;
    label(name, x, 590, a, 17, i === 4 ? ink : muted, 'center');
  });
  label('Euclid’s first full-colour images · 7 November 2023', 640, 120, ease(t, 0.3, 1.3), 22, ink, 'center');
  label('ESA/Euclid', 1180, 100, 1, 15, muted, 'right');
}
const perseusPhoto = photo('perseus', 0.5, 0.65, 'The Perseus cluster · ESA/Euclid, November 2023', 1.05, 0.025);

// ── 12 A hundred thousand hidden galaxies ─────────────────────────────────
const perseusCount = photo('perseus', 0.45, 0.7, 'The Perseus cluster · ESA/Euclid', 1.25, 0.04, [
  ['≈ 240 million light-years away', '@0.5', lime],
  ['≈ 1,000 cluster galaxies', 'a thousand of its|@3', lime],
  ['> 100,000 galaxies behind them', 'more than a hundred thousand|@6', lime],
  ['5 hours of observing', 'five hours|@12', ink],
]);
function perseusWhiskers(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.perseusZoom, W / 2, H / 2, W + 80, H + 80, 1.6 + 0.03 * t, 0.3, 0.6);
  const a = ease(t, 1, 2.5);
  for (let i = 0; i < 60; i++) {
    const x = 80 + hash(i + 300) * 1120,
      y = 80 + hash(i + 301) * 520,
      ang = hash(i + 302) * Math.PI;
    c.globalAlpha = a * ease(t, 1 + i * 0.04, 1.5 + i * 0.04);
    c.strokeStyle = '#ffd9c9';
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(x, y, 12, 7, ang, 0, tau);
    c.stroke();
  }
  c.globalAlpha = 1;
  scrim();
  label('each faint galaxy: one tiny lensing measurement (markers illustrative)', 80, 670, ease(t, 1, 2), 20, ink);
}

// ── 13 Ice on the mirror ──────────────────────────────────────────────────
function throughput(t: number, recover: number) {
  const x0 = 220,
    x1 = 1080,
    y0 = 170,
    y1 = 520;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label('months →', x1, y1 + 32, 1, 18, muted, 'right');
  label('light reaching the camera', x0 - 8, y0 - 14, 1, 18, muted, 'left');
  const n = Math.floor(100 * ease(t, 0.3, 6));
  const fall = (u: number) => 0.92 - 0.22 * u;
  const pts = path((u) => [mix(x0, mix(x0, x1, 0.8), u), mix(y1, y0, fall(u))], 100).slice(0, n + 1);
  line(pts, coral, 4);
  if (pts.length > 1) lensGlow(pts[pts.length - 1][0], pts[pts.length - 1][1], 16, '#ffd9c9', 0.8);
  if (recover > 0) {
    const xr = mix(x0, x1, 0.8);
    line([[xr, mix(y1, y0, fall(1))], [xr + 20 * recover, mix(y1, y0, mix(fall(1), 0.92, recover))], [mix(xr, x1, recover), mix(y1, y0, 0.92 * (recover > 0.5 ? 1 : 0.9))]], lime, 2.8);
  }
}
function fadeChart(t: number, g: number) {
  dusk(g, 0.3);
  throughput(t, 0);
  label('slowly fading', 900, 300, ease(t, 3, 4), 24, coral, 'center');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}
function iceLayer(t: number, g: number) {
  dusk(g, 0.4);
  // Mirror cross-section with frost growing on its surface.
  c.fillStyle = grad(0, 420, 0, 200, ['#c9b6ff', '#6d5fc4', '#1e1f55']);
  c.fillRect(140, 420, 1000, 180);
  const frost = ease(t, 0.5, 6);
  c.fillStyle = `rgba(232,240,255,${0.5 * frost})`;
  c.fillRect(140, 420 - 14 * frost, 1000, 14 * frost);
  for (let i = 0; i < 70; i++) {
    const u = (t * 0.15 + hash(i)) % 1;
    const x = 160 + hash(i + 1) * 960,
      y = mix(120, 410, u);
    c.globalAlpha = 0.8 * (1 - u * 0.5);
    dot(x, y, 2.6, '#e8f0ff');
    dot(x + 4, y + 2, 1.6, '#f0878f');
  }
  c.globalAlpha = 1;
  label('water from Earth, freezing onto the coldest mirror', 640, 100, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('ice a few to a few tens of nanometres thick', 640, 650, on(t, 'nanometers', 1) || ease(t, 4, 5), 24, ink, 'center');
  label('≈ the width of a strand of DNA', 640, 380, on(t, 'strand of dna', 1), 20, muted, 'center', 'italic');
  label('thickness exaggerated', 640, 520, 1, 15, muted, 'center');
}
function mirrorWarm(t: number, g: number) {
  dusk(g, 0.3);
  throughput(t + 6, ease(t, 1.5, 5));
  label('one mirror warmed by 34 °C', 640, 120, ease(t, 0.5, 1.5), 26, ink, 'center');
  label('sight restored', 960, 230, on(t, 'sight was restored', 1) || ease(t, 5, 6), 26, lime, 'center');
  label('March 2024 · schematic', 1180, 100, 1, 15, muted, 'right');
}

// ── 14 Tile after tile ────────────────────────────────────────────────────
function tileSweep(t: number, g: number) {
  night(g, 80, 55);
  const cols = 12,
    rows = 5,
    size = 88,
    x0 = 640 - (cols * size) / 2,
    y0 = 380 - (rows * size) / 2;
  const n = Math.floor(ease(t, 0.5, 20) * cols * rows);
  for (let k = 0; k < cols * rows; k++) {
    const j = Math.floor(k / cols),
      i = j % 2 ? cols - 1 - (k % cols) : k % cols;
    const x = x0 + i * size,
      y = y0 + j * size;
    c.strokeStyle = '#c9b9dd33';
    c.strokeRect(x, y, size, size);
    if (k < n) {
      c.save();
      c.beginPath();
      c.rect(x + 2, y + 2, size - 4, size - 4);
      c.clip();
      c.drawImage(P.dfsZoom, (i * 173) % (P.dfsZoom.width - 300), (j * 137) % (P.dfsZoom.height - 300), 300, 300, x, y, size, size);
      c.restore();
    }
    if (k === n) {
      lensGlow(x + size / 2, y + size / 2, 70, '#ffd9c9', 0.5);
      c.strokeStyle = lime;
      c.lineWidth = 2;
      c.strokeRect(x, y, size, size);
    }
  }
  label('survey began 14 February 2024', 640, 70, ease(t, 0.3, 1.3), 22, ink, 'center');
  label('each patch: a little over an hour, then the next', 640, 680, on(t, 'little over an hour', 1) || ease(t, 4, 5), 22, muted, 'center');
}
function mosaicPhoto(t: number, g: number) {
  dusk(g, 0.3);
  const k = ease(t, 0, 14);
  framed(P.mosaic, 640, 300, 1180, 470, 1.25 + 0.1 * k, 0.2 + 0.6 * k, 0.5);
  label('260 observations · 132 square degrees', 104, 590, ease(t, 0.5, 1.5), 26, lime);
  label('208 gigapixels', 104, 636, on(t, 'gigapixels', 1) || ease(t, 3, 4), 26, lime);
  label('ESA/Euclid, October 2024', 1180, 100, 1, 15, muted, 'right');
}
const skymapPhoto = photo('skymap', 0.72, 0.6, 'The 2024 mosaic (yellow) on the whole sky · ESA/Euclid, ESA/Gaia, ESA/Planck', 1.15, 0.04, [['just 1% of the survey', '@0.5', lime]]);

// ── 15 The ring no one noticed ────────────────────────────────────────────
const ringWide = photo('ring', 0.5, 0.5, 'Galaxy NGC 6505 · ESA/Euclid', 1.05, 0.03, [['September 2023: an early test image', '@0.6']]);
function ringBlur(t: number, g: number) {
  dusk(g, 0.3);
  const b = 9 * (1 - on(t, 'later sharper', 2));
  c.save();
  c.filter = `blur(${b.toFixed(1)}px)`;
  framed(P.ringClose, 640, 320, 600, 560, 1.15 + 0.02 * t, 0.5, 0.5);
  c.restore();
  label('slightly out of focus: a faint ring? (blur illustrative)', 640, 636, ease(t, 0.5, 1.5), 22, ink, 'center');
}
function ringSharp(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.ringClose, 640, 300, 560, 520, 1.12 + 0.02 * t, 0.5, 0.5);
  label('a complete Einstein ring', 640, 590, ease(t, 0.3, 1.3), 30, ink, 'center', 'title');
  label('NGC 6505 · ≈ 590 million light-years · known since 1884', 640, 636, on(t, 'known since', 1) || ease(t, 3, 4), 18, lime, 'center');
}

// ── 17 A perfect alignment ────────────────────────────────────────────────
function ringGeometry(t: number, g: number) {
  night(g, 90, 61);
  const front = ease(t, cue('bends that light') + 1.5, cue('bends that light') + 3.5);
  if (front > 0) {
    lensedSource(640, 340, 150, 0, 0, 20, front, '#ffd9c9');
    lensGlow(640, 340, 90, '#ffe1cf', 0.7 * front);
    label('seen from Earth: a ring', 640, 590, front, 26, ink, 'center');
  }
  c.save();
  c.globalAlpha = 1 - front;
  const sx = 160,
    lx = 640,
    ox = 1130,
    y = 330;
  ellipse(sx, y, 30, 18, 0.5, '#c9b6ff');
  lensGlow(lx, y, 90, '#ffe1cf', 0.7);
  sphere(lx, y, 22, ['#fff4ea', '#ffd9c9', '#c46d65', '#3b244800']);
  dot(ox, y, 6, '#ffffff');
  const k = ease(t, 0.5, 3);
  for (const s of [-1, 1]) {
    const b = 110 * s;
    line(path((u) => (u < 0.5 ? [mix(sx, lx, u * 2), y + b * Math.sin(u * Math.PI)] : [mix(lx, ox, (u - 0.5) * 2), y + b * (1 - (u - 0.5) * 2)]), 60).slice(0, 1 + Math.floor(60 * k)), '#ffd9c9cc', 2);
  }
  label('background galaxy · 4.42 billion light-years', sx + 20, 520, on(t, 'four point four', 1) || ease(t, 1, 2), 20, lime, 'left');
  label('NGC 6505 · 590 million', lx, 470, ease(t, 1.5, 2.5), 20, lime, 'center');
  label('us', ox, y + 36, 1, 18, muted, 'center');
  c.restore();
  label('almost perfect alignment → light bent into a circle', 640, 110, on(t, 'bends that light', 1) || ease(t, 3, 4), 22, ink, 'center');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}
function ringWeigh(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.ringClose, 640, 310, 580, 540, 1.16, 0.5, 0.5);
  const k = ease(t, 0.5, 2);
  // Ring radius in the framed close-up (measured by eye on the ESA image).
  const r = 0.27 * 580 * 1.16;
  c.strokeStyle = `rgba(255,217,201,${0.8 * k})`;
  c.lineWidth = 2;
  c.setLineDash([6, 8]);
  c.beginPath();
  c.arc(640, 310, r, 0, tau);
  c.stroke();
  c.setLineDash([]);
  arrow(640, 310, 640 + r * k, 310, '#ffd9c9', 2);
  label('ring size → mass inside, dark matter included', 640, 636, on(t, 'weighs the lensing', 1) || ease(t, 2, 3), 22, ink, 'center');
}
const ringWide2 = photo('ring', 0.5, 0.48, 'The Einstein ring in NGC 6505 · ESA/Euclid, February 2025', 1.18, 0.03);

// ── 18 Twenty-six million in one week ─────────────────────────────────────
const dfsPhoto = photo('dfs', 0.5, 0.45, 'Euclid Deep Field South, first quick release · ESA/Euclid, March 2025', 1.2, 0.03, [
  ['one week of observing', '@0.5'],
  ['63 square degrees, three deep fields', 'sixtythree|@3', lime],
  ['26 million galaxies', 'twentysix million|@6', lime],
  ['up to 10.5 billion light-years', 'ten and a half|@9', lime],
]);
const dfsZoom = photo('dfsZoom', 0.5, 0.45, 'Deep Field South, zoomed 70 times · ESA/Euclid', 1.06, 0.03, [['500 strong lens candidates', '@0.4', lime]]);
const dfsDeep = photo('dfs', 0.5, 0.5, 'Deep Field South, whole first view: the cosmic web begins to show · ESA/Euclid', 1.0, 0.05);

// ── 19 Nine hundred million galaxies ──────────────────────────────────────
function dr1Card(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.globalAlpha = 0.55;
  framed(P.a3128, W / 2, H / 2, W + 80, H + 80, 1.15 + 0.02 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  c.fillStyle = '#0d0a1e88';
  c.fillRect(-40, -40, W + 80, H + 80);
  label('Data Release 1: Foundation', 640, 330, ease(t, 0.3, 1.3), 56, ink, 'center', 'title');
  label('12 November 2026', 640, 390, ease(t, 0.8, 1.8), 24, muted, 'center');
  label('≈ 13 months of observations', 640, 440, on(t, 'thirteen months', 1) || ease(t, 3, 4), 24, lime, 'center');
}
function footprint14(t: number, g: number) {
  night(g, 60, 65);
  skyOval(640, 340, 480, 240, 0.14 * ease(t, 0.5, 3), g, '#ddf65e');
  // Outline of the full planned survey, not yet filled.
  label('1,900 square degrees ≈ 14% of the planned survey', 640, 640, ease(t, 0.8, 1.8), 26, lime, 'center');
  label('lime: covered so far · schematic', 1180, 100, 1, 15, muted, 'right');
}
function dr1Numbers(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.a3128, 980, 360, 520, 600, 1.1 + 0.02 * t, 0.62, 0.5);
  const rows: [string, string][] = [
    ['> 900 million galaxies', '@0.3'],
    ['spectra of > 160 million sources', 'spectra for more'],
    ['≈ 15,000 strong lens candidates', 'fifteen thousand'],
    ['≈ 1.7 petabytes of data', 'petabytes'],
  ];
  rows.forEach(([s, ph], i) => label(s, 100, 220 + i * 90, ph.startsWith('@') ? ease(t, 0.3, 1.3) : on(t, ph, 1) || ease(t, 3 + i * 3, 4 + i * 3), 30, lime));
  label('the largest strong-lens catalogue ever made', 102, 560, on(t, 'largest catalog', 1), 20, muted);
}

// ── 20 Inside the foundation ──────────────────────────────────────────────
const m81Photo = photo('m81', 0.66, 0.42, 'Core of the Messier 81 group · ESA/Euclid, November 2026', 1.05, 0.03, [['≈ 12 million light-years away', '@0.6']]);
const a3128Wide = photo('a3128', 0.45, 0.5, 'Abell 3128 · ESA/Euclid, November 2026', 1.12, 0.035, [
  ['hundreds of galaxies', '@0.5'],
  ['≈ 800 million light-years away', 'eight hundred million|@3', lime],
]);
function horologiumPan(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.horologium, W / 2, H / 2, W + 80, H + 80, 1.0, 0.5, ease(t, 0, 18));
  c.fillStyle = grad(0, 0, W * 0.5, 0, ['#0d0a1ec0', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.55, H + 80);
  scrim();
  label('one mosaic: 148 square degrees', 104, 200, ease(t, 0.5, 1.5), 30, lime);
  label('≈ 740 full Moons', 104, 256, on(t, 'full moon', 1) || ease(t, 3, 4), 30, lime);
  label('Horologium supercluster region · ESA/Euclid, November 2026', 80, 670, ease(t, 0.5, 1.5), 20, muted);
}

// ── 21 The weighing still to come ─────────────────────────────────────────
function psfStars(t: number, g: number) {
  night(g, 30, 71);
  const k = ease(t, 1, 4),
    spot = ease(t, 6, 8),
    fix = Math.max(on(t, 'used to measure it', 2), ease(t, 12, 15));
  // A field of stars (should be points) and galaxies (carry the lensing signal).
  for (let i = 0; i < 26; i++) {
    const x = 120 + hash(i + 700) * 1040,
      y = 170 + hash(i + 701) * 400,
      star = i % 3 === 0;
    const rot = 0.6 + 0.15 * Math.sin(x * 0.004);
    if (star) {
      lensGlow(x, y, 14 + 18 * k, '#ffe1cf', 0.7);
      ellipse(x, y, 4 + 10 * k, 4 + 5 * k, rot, '#ffe1cf');
      if (spot > 0) {
        c.strokeStyle = `rgba(240,135,143,${spot})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x, y, 26, 0, tau);
        c.stroke();
      }
    } else {
      const e = 0.3 * hash(i + 702) + mix(0.25 * k, 0, fix);
      ellipse(x, y, 22, 22 * (1 - e), mix(rot, hash(i + 703) * 3, 1 - k * (1 - fix)), '#c9b6ff');
    }
  }
  bands();
  label('the optics blur every image slightly', 640, 100, ease(t, 0.5, 1.5) * (1 - ease(t, 6, 6.6)), 24, ink, 'center');
  label('stars should be perfect points: they measure the blur', 640, 100, ease(t, 6.8, 7.6), 24, coral, 'center');
  label('blur removed from galaxies, lensing signal kept', 640, 636, fix, 24, ink, 'center');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}
function releaseTimeline(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 180,
    x1 = 1100,
    y = 360;
  line([[x0, y], [mix(x0, x1, ease(t, 0.2, 1.5)), y]], '#c9b9dd99', 2);
  const marks: [number, string, string, string][] = [
    [0.05, 'Nov 2026', 'Foundation: images, catalogues', '@0.5'],
    [0.38, 'mid-2027', 'complete DR1: lensing maps, first results', '@1.5'],
    [0.95, '≈ 2030', 'survey complete', '@2.5'],
  ];
  marks.forEach(([u, when, what, ph], i) => {
    const a = ease(t, Number(ph.slice(1)), Number(ph.slice(1)) + 1);
    const x = mix(x0, x1, u);
    dot(x, y, 8 * a, i === 1 ? coral : i === 0 ? lime : blush);
    label(when, x, y - 30, a, 24, ink, 'center', 'title');
    label(what, x, y + (i === 1 ? 80 : 44), a, 18, muted, 'center');
  });
  label('the weighing comes next', 640, 160, ease(t, 3.5, 4.5), 26, coral, 'center', 'italic');
}

// ── 22 A universe too smooth? ─────────────────────────────────────────────
function s8Axes(t: number) {
  const x0 = 200,
    x1 = 1080,
    y = 540;
  line([[x0, y], [x1, y]], '#c9b9dd88', 1.5);
  label('smoother', x0, y + 34, 1, 18, muted, 'left');
  label('clumpier', x1, y + 34, 1, 18, muted, 'right');
  label('how clumped matter is today (S₈)', 640, y + 64, ease(t, 0.3, 1.3), 20, muted, 'center');
  return (v: number) => mix(x0, x1, (v - 0.7) / 0.18);
}
function bar(X: (v: number) => number, v: number, e: number, yy: number, col: string, name: string, a: number) {
  if (a <= 0) return;
  c.globalAlpha = a;
  line([[X(v - e), yy], [X(v + e), yy]], col, 4);
  dot(X(v), yy, 8, col);
  c.globalAlpha = 1;
  label(name, X(v) + 0, yy - 22, a, 18, ink, 'center');
}
function s8Chart(t: number, g: number) {
  dusk(g, 0.3);
  const X = s8Axes(t);
  const planck = ease(t, 0.5, 1.5);
  c.globalAlpha = 0.25 * planck;
  c.fillStyle = '#a99cf0';
  c.fillRect(X(0.834 - 0.016), 140, X(0.834 + 0.016) - X(0.834 - 0.016), 400);
  c.globalAlpha = 1;
  bar(X, 0.834, 0.016, 200, '#a99cf0', 'prediction from the microwave background (Planck)', planck);
  bar(X, 0.759, 0.024, 310, coral, 'earlier lensing surveys (KiDS-1000)', on(t, 'earlier lensing surveys', 1) || ease(t, 2, 3));
  bar(X, 0.815, 0.019, 420, blush, 'newest ground-based (KiDS-Legacy)', on(t, 'narrowed that gap', 1));
  label('measured values with 1σ ranges', 1180, 100, 1, 15, muted, 'right');
}
function s8Euclid(t: number, g: number) {
  dusk(g, 0.3);
  const X = s8Axes(t);
  c.globalAlpha = 0.25;
  c.fillStyle = '#a99cf0';
  c.fillRect(X(0.834 - 0.016), 140, X(0.834 + 0.016) - X(0.834 - 0.016), 400);
  c.globalAlpha = 1;
  bar(X, 0.834, 0.016, 200, '#a99cf0', 'Planck', 1);
  bar(X, 0.759, 0.024, 280, coral, 'KiDS-1000', 1);
  bar(X, 0.815, 0.019, 360, blush, 'KiDS-Legacy', 1);
  const e = ease(t, 0.8, 2.5);
  c.globalAlpha = e;
  c.setLineDash([6, 6]);
  lensGlow(X(0.804), 450, 30, '#fff4ea', 0.5);
  line([[X(0.8), 450], [X(0.808), 450]], ink, 6);
  c.setLineDash([]);
  c.globalAlpha = 1;
  label('Euclid: a far narrower range (position unknown)', X(0.804), 428, e, 18, ink, 'center');
  label('did the universe grow the way we think?', 640, 100, on(t, 'settle whether', 1) || ease(t, 4, 5), 24, ink, 'center', 'italic');
}

// ── 23 Is dark energy changing? ───────────────────────────────────────────
function deChange(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 220,
    x1 = 1080,
    y0 = 180,
    y1 = 520;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label('cosmic time → today', x1, y1 + 32, 1, 18, muted, 'right');
  label('strength of dark energy', x0 - 8, y0 - 14, 1, 18, muted, 'left');
  const Y = (v: number) => mix(y1, y0, v);
  const flat = ease(t, 0.3, 3);
  line([[x0, Y(0.55)], [mix(x0, x1, flat), Y(0.55)]], '#c9b9dd', 2.5);
  label('constant (Einstein’s Λ)', x0 + 12, Y(0.55) - 14, flat, 18, muted);
  const k = on(t, 'weakening over time', 3);
  line(path((u) => [mix(x0, x1, u), Y(0.55 + 0.25 * Math.sin(u * 2.3) * (u < 0.65 ? 1 : 1 - (u - 0.65) * 2.6))], 100).slice(0, 1 + Math.floor(100 * k)), coral, 2.8);
  label('DESI hint: weakening?', x1, Y(0.32), k, 22, coral, 'right');
  label('Euclid: two independent tests', 640, 640, on(t, 'two methods', 1) || on(t, 'independent ways', 1), 24, ink, 'center');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}
function gravityTest(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 220,
    x1 = 1080,
    y0 = 160,
    y1 = 520;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  label('cosmic time →', x1, y1 + 32, 1, 18, muted, 'right');
  const a = ease(t, 0.3, 4);
  line(path((u) => [mix(x0, x1, u), mix(y1, y0, u ** 0.8)], 80).slice(0, 1 + Math.floor(80 * a)), '#a99cf0', 2.6);
  label('expansion history', x1, y0 - 10, a, 20, lilac, 'right');
  const b = ease(t, 2, 6),
    split = on(t, 'does not match', 2);
  line(path((u) => [mix(x0, x1, u), mix(y1, y0, u ** 0.8 * (1 - 0.18 * split * Math.max(0, u - 0.5)))], 80).slice(0, 1 + Math.floor(80 * b)), coral, 2.6);
  label('growth of structure', x1, y0 + 90, b, 20, coral, 'right');
  label('if they disagree: rethink gravity?', 640, 640, split, 24, ink, 'center', 'italic');
  label('schematic', 1180, 100, 1, 15, muted, 'right');
}

// ── 24 A third of the sky ─────────────────────────────────────────────────
function surveyFill(t: number, g: number) {
  night(g, 60, 75);
  const k = ease(t, 0.5, 14);
  skyOval(640, 340, 480, 240, k, g);
  const yr = Math.round(mix(2024, 2030, k));
  label(String(yr), 1100, 140, ease(t, 0.3, 1), 40, ink, 'right', 'title');
  label('≈ 1.5 billion galaxies · 14,000 square degrees', 640, 640, on(t, 'one and a half billion', 1) || ease(t, 3, 4), 24, ink, 'center');
  label('planned · schematic', 1180, 100, 1, 15, muted, 'right');
}
function threeSurveys(t: number, g: number) {
  dusk(g, 0.4);
  const cards: [string, string, string][] = [
    ['Euclid', 'ESA · space · a third of the sky', '@0.3'],
    ['Rubin Observatory', 'Chile · ground · deep, repeated', 'rubin'],
    ['Roman Space Telescope', 'NASA · space · wide and sharp', 'roman'],
  ];
  cards.forEach(([name, sub, ph], i) => {
    const a = ph.startsWith('@') ? ease(t, 0.3, 1.3) : on(t, ph, 1) || ease(t, 2 + i, 3 + i);
    const x = 250 + i * 390;
    c.globalAlpha = a;
    c.fillStyle = grad(x - 160, 200, 0, 260, ['#2e1d2dcc', '#1e1f55cc']);
    c.fillRect(x - 175, 150, 350, 380);
    c.strokeStyle = '#c9b9dd55';
    c.strokeRect(x - 175, 150, 350, 380);
    lensGlow(x, 300, 110, i === 1 ? '#f0878f' : '#a99cf0', 0.6);
    sphere(x, 300, 34, i === 1 ? ['#fff4ea', '#ffd9c9', '#c46d65', '#2e1d2d'] : ['#fff4ea', '#c9b6ff', '#6d5fc4', '#1e1f55']);
    c.globalAlpha = 1;
    label(name, x, 440, a, 28, ink, 'center', 'title');
    label(sub, x, 480, a, 18, muted, 'center');
  });
  label('each survey can check the others', 640, 616, on(t, 'check the others', 1) || ease(t, 6, 7), 24, ink, 'center');
}

// ── 25 What the map will decide ───────────────────────────────────────────
const a3128Close = photo('a3128', 0.6, 0.45, 'Abell 3128 · ESA/Euclid, November 2026', 1.2, 0.03, [['almost a billion galaxies, measured', '@0.6']]);
function massMapEnd(t: number, g: number) {
  massMap(t, g, true);
}
const deepEnd = photo('dfn', 0.5, 0.5, 'Euclid Deep Field North · ESA/Euclid', 1.5, 0.05);
function bridge(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.dfsZoom, W / 2, H / 2, W + 80, H + 80, 1.1 + 0.06 * t, 0.5, 0.4);
  c.fillStyle = `rgba(13,10,30,${0.2 + 0.5 * ease(t, 2, 8)})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  label('next: where the first galaxies were born', 640, 640, ease(t, 0.8, 2), 24, ink, 'center', 'italic');
}

function credits(t: number) {
  cover(P.perseus, 1.2 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Euclid images · ESA/Euclid/Euclid Consortium/NASA, CC BY-SA 3.0 IGO',
    'image processing J.-C. Cuillandre, E. Bertin, G. Anselmi, T. Li and colleagues',
    'Spacecraft views · ESA, artist’s impressions · Cleanroom · NASA/JPL-Caltech',
    'Sky map · ESA/Gaia/DPAC, ESA/Planck · SN 1994D · NASA/ESA',
    'Lensing, clustering, survey and chart drawings are schematic',
  ];
  text('The Map of the Invisible', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 18));
  text('Mysteries of the Sky', 82, 530, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  a3128Photo,
  darkShare,
  title: (t) => title(t),
  pieBuild,
  deRecall,
  craftPhoto,
  cosmicWeb,
  webStretch,
  lensSide,
  arcsForm,
  shearField,
  shearAverage,
  massMap,
  tomography,
  perseusZoom,
  soundRuler,
  spectra,
  twoMethods,
  seeing,
  skyCover,
  timeline,
  cleanroomPhoto,
  fovCompare,
  rocketSwap,
  l2Diagram,
  tol2Photo,
  horseheadPhoto,
  firstFive,
  perseusPhoto,
  perseusCount,
  perseusWhiskers: (t) => perseusWhiskers(t),
  fadeChart,
  iceLayer,
  mirrorWarm,
  tileSweep,
  mosaicPhoto,
  skymapPhoto,
  ringWide,
  ringBlur,
  ringSharp,
  ringGeometry,
  ringWeigh,
  ringWide2,
  dfsPhoto,
  dfsZoom,
  dfsDeep,
  dr1Card: (t) => dr1Card(t),
  footprint14,
  dr1Numbers,
  m81Photo,
  a3128Wide,
  horologiumPan: (t) => horologiumPan(t),
  psfStars,
  releaseTimeline,
  s8Chart,
  s8Euclid,
  deChange,
  gravityTest,
  surveyFill,
  threeSurveys,
  a3128Close,
  massMapEnd,
  deepEnd,
  bridge: (t) => bridge(t),
  credits: (t) => credits(t),
};
void lim;
void density;
arriveByMosaic(['title', 'a3128Photo', 'deRecall', 'craftPhoto', 'perseusZoom', 'cleanroomPhoto', 'tol2Photo', 'horseheadPhoto', 'perseusPhoto', 'mosaicPhoto', 'ringWide', 'ringWide2', 'dfsPhoto', 'm81Photo', 'a3128Wide', 'a3128Close', 'deepEnd']);
cutTo(['darkShare', 'dr1Card']);
Object.assign(window, { euclidFrame: episodeFrame(scenes) });
