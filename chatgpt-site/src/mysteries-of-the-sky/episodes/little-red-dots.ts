// "The Little Red Dots". Webb images of GLIMPSE-17775 (Abell S1063), Abell2744-QSO1
// (Pandora's Cluster), six little-red-dot cutouts, CEERS, JADES, the first deep field,
// the GLIMPSE spectrum and QSO1 velocity map, Webb's mirror and the EHT image of M87*
// are real images, palette-graded. Spectra, gauges, timelines, the black hole star
// cross-section, scattering and seed diagrams are schematic.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo, lockCamera } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, sphere, framed, framedPoint, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './little-red-dots/words.json';
import glimpseUrl from './little-red-dots/glimpse.jpg';
import glimpseCleanUrl from './little-red-dots/glimpseclean.jpg';
import glimpseSpecUrl from './little-red-dots/glimpsespec.jpg';
import qso1Url from './little-red-dots/qso1.jpg';
import qso1aUrl from './little-red-dots/qso1a.jpg';
import canucsFieldUrl from './little-red-dots/canucsfield.jpg';
import canucsInsetUrl from './little-red-dots/canucsinset.jpg';
import glimpseInsetUrl from './little-red-dots/glimpseinset.jpg';
import chandraUrl from './little-red-dots/chandra.jpg';
import xrayDotUrl from './little-red-dots/xraydot.jpg';
import momUrl from './little-red-dots/momspec.jpg';
import qso1VelUrl from './little-red-dots/qso1vel.jpg';
import collageUrl from './little-red-dots/lrdcollage.jpg';
import firstDeepUrl from './little-red-dots/firstdeep.jpg';
import jadesUrl from './little-red-dots/jades.jpg';
import pandoraUrl from './little-red-dots/pandora.jpg';
import ceersUrl from './little-red-dots/ceers.jpg';
import ceersPanelUrl from './little-red-dots/ceerspanel.jpg';
import mirrorUrl from './little-red-dots/mirror.jpg';
import m87Url from './little-red-dots/m87.jpg';

setTimeline(words as [string, number][]);
const raw = {
  glimpse: load(glimpseUrl),
  clean: load(glimpseCleanUrl),
  spec: load(glimpseSpecUrl),
  qso1: load(qso1Url),
  qa: load(qso1aUrl),
  cfield: load(canucsFieldUrl),
  cinset: load(canucsInsetUrl),
  ginset: load(glimpseInsetUrl),
  chandra: load(chandraUrl),
  xdot: load(xrayDotUrl),
  mom: load(momUrl),
  vel: load(qso1VelUrl),
  collage: load(collageUrl),
  deep: load(firstDeepUrl),
  jades: load(jadesUrl),
  pandora: load(pandoraUrl),
  ceers: load(ceersUrl),
  cpanel: load(ceersPanelUrl),
  mirror: load(mirrorUrl),
  m87: load(m87Url),
};
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all(Object.values(raw).map((i) => i.decode())).then(() => {
    // Red survives grading as coral, so the red dots stay red.
    for (const [k, img] of Object.entries(raw)) {
      if (k === 'cfield' || k === 'cinset') P[k] = thumbGrade(img);
      else if (k === 'mom') {
        // A paper figure (Naidu et al. 2025, CC BY 4.0), shown as published.
        const fig = document.createElement('canvas');
        fig.width = img.width;
        fig.height = img.height;
        fig.getContext('2d')!.drawImage(img, 0, 0);
        P[k] = fig;
      } else P[k] = grade(img, k !== 'spec' && k !== 'vel' && k !== 'mirror' && k !== 'chandra', k === 'mirror' ? 1.1 : k === 'm87' ? 1 : 1.12);
    }
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const plateInk = '#2a1d3a';
const red = '#e8564f';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
// GLIMPSE-17775 in weic2610c; QSO1 A/B/C in weic2609a.
const DOT: [number, number] = [0.66, 0.972];
const QSO: [number, number][] = [
  [0.449, 0.598],
  [0.458, 0.476],
  [0.355, 0.27],
];
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function night() {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
}
/** Draw an image full-bleed: it always covers the frame plus the camera's drift margin, and
 * image point (px, py) lands as close to screen (sx, sy) as the edges allow. zoom 1 = just covering. */
function bleed(img: HTMLCanvasElement, px: number, py: number, sx: number, sy: number, zoom = 1) {
  const s = Math.max((W + 80) / img.width, (H + 80) / img.height) * zoom,
    w = img.width * s,
    h = img.height * s;
  const x = Math.min(-40, Math.max(W + 40 - w, sx - px * w)),
    y = Math.min(-40, Math.max(H + 40 - h, sy - py * h));
  c.drawImage(img, x, y, w, h);
  return (u: number, v: number) => [x + u * w, y + v * h] as [number, number];
}
// The thumbnail's grade (scripts/mysteries-thumbnail.py), so the cold open matches the thumbnail.
const STOPS: [number, number[]][] = [
  [0, [4, 4, 17]],
  [0.25, [46, 29, 45]],
  [0.5, [99, 55, 74]],
  [0.72, [196, 109, 101]],
  [1, [255, 241, 234]],
];
function thumbGrade(img: HTMLImageElement) {
  const g = document.createElement('canvas');
  g.width = img.width;
  g.height = img.height;
  const x = g.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, g.width, g.height),
    p = d.data,
    n = p.length / 4;
  const L = new Float32Array(n),
    hist = new Array(256).fill(0);
  for (let i = 0; i < n; i++) {
    const l = Math.round((p[i * 4] * 299 + p[i * 4 + 1] * 587 + p[i * 4 + 2] * 114) / 1000);
    L[i] = l;
    hist[l]++;
  }
  let lo = 0,
    hi = 255,
    acc = 0;
  while (lo < 254 && acc + hist[lo] <= n * 0.01) acc += hist[lo++];
  acc = 0;
  while (hi > lo + 1 && acc + hist[hi] <= n * 0.01) acc += hist[hi--];
  const lut = (v: number) => {
    for (let k = 0; k < STOPS.length - 1; k++) {
      const [a, ca] = STOPS[k],
        [b, cb] = STOPS[k + 1];
      if (v <= b) return ca.map((q, j) => q + ((cb[j] - q) * (v - a)) / (b - a));
    }
    return STOPS[STOPS.length - 1][1];
  };
  const out = new Float32Array(n * 3);
  let mean = 0;
  for (let i = 0; i < n; i++) {
    const gr = lut(clamp((L[i] - lo) / (hi - lo)) ** 0.8);
    for (let j = 0; j < 3; j++) out[i * 3 + j] = gr[j] * 0.6 + Math.min(255, Math.max(0, L[i] + 1.4 * (p[i * 4 + j] - L[i]))) * 0.4;
    mean += (out[i * 3] * 299 + out[i * 3 + 1] * 587 + out[i * 3 + 2] * 114) / 1000;
  }
  mean = Math.round(mean / n);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) p[i * 4 + j] = mean + 1.12 * (out[i * 3 + j] - mean);
  x.putImageData(d, 0, 0);
  return g;
}
function ring(x: number, y: number, r: number, a: number, color = coral) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 2.2, '#f0878f', 0.35);
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(x, y, r * (1.25 - 0.25 * a), 0, tau);
  c.stroke();
  c.restore();
}
function axes(x0: number, y0: number, x1: number, y1: number, xl: string, yl: string) {
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label(xl, x1, y1 + 34, 1, 18, muted, 'right');
  label(yl, x0 - 8, y0 - 16, 1, 18, muted, 'left');
}
/** A little red dot drawn schematically: a compact red core with a soft halo. */
function redDot(x: number, y: number, r: number, a = 1) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 5, '#e8564f', 0.55);
  sphere(x, y, r, ['#ffe1cf', '#f0878f', '#c0393a', '#4a1420']);
  c.restore();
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
function blackHole(x: number, y: number, r: number, g: number, glow = 1) {
  lensGlow(x, y, r * 4, '#ffd9c9', 0.4 * glow);
  c.save();
  c.translate(x, y);
  c.scale(1, 0.32);
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = ['#ffe1cf', '#f0878f', '#b073c4'][i] + 'cc';
    c.lineWidth = r * (0.5 - i * 0.12);
    c.beginPath();
    c.arc(0, 0, r * (1.6 + i * 0.5), g * 0.6 + i, g * 0.6 + i + tau * 0.85);
    c.stroke();
  }
  c.restore();
  dot(x, y, r, '#050310');
}
/** Night background with the six real little-red-dot cutouts arranged as a grid. */
const cut6: [number, number, string][] = [
  [1 / 6, 0.25, 'CEERS · z 4.75'],
  [3 / 6, 0.25, 'NGDEEP · z 8.92'],
  [5 / 6, 0.25, 'PRIMER-COS · z 7.48'],
  [1 / 6, 0.75, 'CEERS · z 5.27'],
  [3 / 6, 0.75, 'JADES · z 4.99'],
  [5 / 6, 0.75, 'PRIMER-UDS · z 6.40'],
];
function cutout(i: number, cx: number, cy: number, size: number, zoom: number, a: number) {
  if (a <= 0) return;
  const img = P.collage;
  const [fx, fy] = cut6[i];
  // A square around the dot, clear of the label strip at the top of each cell.
  const sw = (img.height / 2) * 0.6 / zoom;
  c.save();
  c.globalAlpha *= a;
  c.drawImage(img, fx * img.width - sw / 2, (fy + 0.02) * img.height - sw / 2, sw, sw, cx - size / 2, cy - size / 2, size, size);
  c.strokeStyle = '#c9b9dd55';
  c.lineWidth = 1;
  c.strokeRect(cx - size / 2, cy - size / 2, size, size);
  c.restore();
}

// ── 01 Opening ────────────────────────────────────────────────────────────
// CANUCS-LRD-z8.6: in the field crop (inside ESA's box) and in ESA's own zoomed inset.
const FIELD_DOT: [number, number] = [0.4996, 0.1067];
const INSET_DOT: [number, number] = [0.498, 0.4984];
const GI_DOT: [number, number] = [0.498, 0.48];
const QA_DOT: [number, number] = [0.487, 0.497];
function coldOpen(t: number) {
  // The real field, full-bleed from the first frame; the camera pushes toward the boxed dot.
  const z = Math.exp(Math.log(3.2) * ease(t, 0, 6.4));
  const at = bleed(P.cfield, FIELD_DOT[0], FIELD_DOT[1], 640, 340, z);
  const [x, y] = at(FIELD_DOT[0], FIELD_DOT[1]);
  ring(x, y, 14 + 6 * z, on(t, 'deep red light', 0.8));
  label('a deep Webb field in Leo · ESA/Webb, NASA & CSA, G. Rihtaršič, R. Tripodi', 80, 670, ease(t, 0.6, 1.4) * (1 - ease(t, 4.6, 5.4)), 18, muted);
}
function canucsInset(t: number) {
  // ESA's zoom on the same dot, in the thumbnail's crop and grade.
  const at = bleed(P.cinset, INSET_DOT[0], INSET_DOT[1], 871, 360, 1.4 + 0.12 * ease(t, 0, 9));
  const [x, y] = at(INSET_DOT[0], INSET_DOT[1]);
  ring(x, y, 34, ease(t, 0.1, 0.8));
  scrim();
  label('seen ≈ 570 million years after the Big Bang', 80, 594, on(t, 'five hundred', 1) || ease(t, 1, 2), 26, lime);
  label('CANUCS-LRD-z8.6 · ESA/Webb, NASA & CSA, G. Rihtaršič, R. Tripodi', 80, 636, ease(t, 0.3, 1), 18, muted);
}
function collage(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 80, 3, 0.5);
  for (let i = 0; i < 6; i++) {
    const cx = 260 + (i % 3) * 380,
      cy = 210 + Math.floor(i / 3) * 250,
      a = ease(t, i * 0.15, 0.4 + i * 0.15);
    cutout(i, cx, cy, 200, 1.3 + 0.06 * t, a);
    label(cut6[i][2], cx, cy + 128, a, 18, lilac, 'center');
  }
  label('hundreds like it · Webb NIRCam · NASA, ESA, CSA, STScI, D. Kocevski', 640, 636, ease(t, 0.5, 1.2), 18, muted, 'center');
}
function tooBright(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 80, 3, 0.5);
  cutout(1, 360, 340, 440, 1.25 + 0.12 * ease(t, 0, 7), ease(t, 0, 0.5));
  label('NGDEEP · z 8.92 · Webb NIRCam', 360, 612, ease(t, 0.3, 1), 18, muted, 'center');
  const words = ['too bright', 'too compact', 'too red'];
  words.forEach((s, i) => label(s, 680, 250 + i * 76, on(t, s, 0.6) || ease(t, 1 + i, 1.6 + i), 48, i === 2 ? coral : ink, 'left', 'title'));
  label('for such a young universe', 682, 480, on(t, 'such a young', 0.8), 24, muted, 'left', 'italic');
  label('galaxies that should not exist yet?', 682, 540, on(t, 'some looked like', 1), 24, coral, 'left', 'italic');
}
function promise(t: number, g: number) {
  night();
  const at = bleed(P.cfield, FIELD_DOT[0], FIELD_DOT[1], 900, 300, 2.8 + 0.06 * t);
  const [x, y] = at(FIELD_DOT[0], FIELD_DOT[1]);
  ring(x, y, 30, ease(t, 0.2, 1));
  c.fillStyle = grad(0, 0, W * 0.6, 0, ['#07061af0', '#07061a99', '#07061a00']);
  c.fillRect(-40, -40, W * 0.7, H + 80);
  label('a galaxy?', 90, 250, ease(t, 0.4, 1.1), 40, ink, 'left', 'title');
  label('a black hole?', 90, 330, ease(t, 1.2, 1.9), 40, ink, 'left', 'title');
  label('something new?', 90, 410, ease(t, 2, 2.7), 40, coral, 'left', 'title');
  void g;
}
function title(t: number) {
  night();
  const at = bleed(P.cinset, INSET_DOT[0], INSET_DOT[1], 871, 360, 1.4 + 0.03 * t);
  const [x, y] = at(INSET_DOT[0], INSET_DOT[1]);
  ring(x, y, 34, ease(t, 0.2, 1));
  c.fillStyle = grad(0, 0, W * 0.6, 0, ['#07061af0', '#07061a88', '#07061a00']);
  c.fillRect(-40, -40, W * 0.7, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.2, 0.9), 20, muted, 'left', 'caps');
  label('The Little', 76, 378, ease(t, 0.3, 1.2), 72, ink, 'left', 'title');
  label('Red Dots', 76, 462, ease(t, 0.5, 1.4), 72, coral, 'left', 'title');
}

// ── 02 A golden time machine ──────────────────────────────────────────────
const mirrorPhoto = photoShot(() => P.mirror, 0.5, 0.45, 'Webb’s 6.5-meter mirror, 18 gold-coated segments · NASA/Chris Gunn', 1.05, 0.03);
function stretchLight(t: number, g: number) {
  dusk(g, 0.3);
  // A wave travels across expanding space and stretches from blue to infrared.
  const k = ease(t, 0.5, 9);
  const lam = mix(34, 110, k),
    col = k < 0.35 ? '#a99cf0' : k < 0.7 ? coral : '#c0393a';
  line(path((u) => [120 + u * 1040, 330 + 46 * Math.sin((u * 1040) / lam - t * 3)], 500), col, 3);
  galaxy(110, 330, 34, 1, 0.3, '#ffd9c9');
  label('light leaves a distant galaxy', 120, 200, ease(t, 0.3, 1.2), 22, ink);
  // Spectrum band with a sliding marker.
  const bx0 = 220,
    bx1 = 1060,
    by = 520;
  const band = c.createLinearGradient(bx0, 0, bx1, 0);
  band.addColorStop(0, '#6d5fc4');
  band.addColorStop(0.35, '#f0878f');
  band.addColorStop(0.55, '#873f40');
  band.addColorStop(1, '#2a1520');
  c.fillStyle = band;
  c.fillRect(bx0, by, bx1 - bx0, 26);
  label('visible', mix(bx0, bx1, 0.22), by + 64, 1, 18, muted, 'center');
  label('infrared: where Webb looks', mix(bx0, bx1, 0.78), by + 64, on(t, 'infrared', 1) || ease(t, 4, 5), 18, ink, 'center');
  const mx = mix(bx0 + 60, bx1 - 80, k);
  line([[mx, by - 14], [mx, by + 40]], '#ffffff', 3);
  label('expanding space stretches the waves', 640, 140, on(t, 'as space expands', 1), 22, muted, 'center');
}
function lookback(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 9, 0.6);
  const x0 = 160,
    x1 = 1120,
    y = 380;
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  label('Big Bang', x0, y + 50, 1, 20, muted, 'center');
  label('today', x1, y + 50, 1, 20, muted, 'center');
  const reach = ease(t, 0.8, 6);
  const xr = mix(x1, mix(x0, x1, 0.04), reach);
  c.fillStyle = grad(xr, 0, x1 - xr, 0, ['#f0878f66', '#6d5fc422']);
  c.fillRect(xr, y - 12, x1 - xr, 24);
  dot(x1, y, 7, '#ffffff');
  label('Webb looks back more than 13 billion years', 640, 220, on(t, 'more than', 1) || ease(t, 3, 4), 24, ink, 'center');
  galaxy(xr, y, 26, reach, 0.4, '#f0878f');
}

// ── 03 The first billion years ────────────────────────────────────────────
function firstBillion(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 120,
    x1 = 1160,
    y = 540;
  // The timeline zooms in until the first billion years fills the frame.
  const zin = on(t, 'its first billion', 2.5);
  const span = Math.exp(mix(Math.log(13.8), Math.log(1.05), zin));
  const X = (gyr: number) => mix(x0, x1, gyr / span);
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  const wide = [0, 2, 4, 6, 8, 10, 12],
    close = [0, 0.2, 0.4, 0.6, 0.8, 1];
  for (const v of wide) if (X(v) <= x1 + 1) label(String(v), X(v), y + 38, 1 - ease(zin, 0, 0.4), 16, muted, 'center');
  for (const v of close) label(String(v), X(v), y + 38, ease(zin, 0.6, 1), 16, muted, 'center');
  label('billion years after the Big Bang', x1, y + 74, 1, 16, muted, 'right');
  const today = ease(t, 0.2, 0.9) * (1 - ease(zin, 0, 0.3));
  dot(x1, y, 7 * today, '#ffffff');
  label('13.8 billion years: today', x1, y - 24, today, 22, ink, 'right');
  const hi = ease(t, 3.2, 4.6);
  c.fillStyle = `rgba(240,135,143,${0.16 + 0.08 * zin})`;
  c.fillRect(X(0), y - 400 * hi, Math.min(X(1), x1) - X(0), 400 * hi);
  label('the first billion years', X(0) + 14, y - 370, hi, 26, coral);
  label('when everything we see today got started', 640, y - 300, on(t, 'everything we see', 1) * (1 - on(t, 'first stars', 1)), 26, ink, 'center', 'italic');
  const items: [string, string, number][] = [
    ['first stars', 'first stars', 0.16],
    ['first galaxies', 'first galaxies', 0.45],
    ['first giant black holes', 'giant black holes', 0.78],
  ];
  items.forEach(([s, ph, gyr], i) => {
    const a = on(t, ph, 1) || ease(t, 9 + i * 3.5, 10 + i * 3.5);
    const px = X(gyr),
      py = y - 200;
    if (i === 0) for (let k = 0; k < 9; k++) lensGlow(px + (hash(k) - 0.5) * 140, py + (hash(k + 9) - 0.5) * 110, 18 * a, '#fff4ea', a);
    if (i === 1) {
      galaxy(px - 40, py - 20, 60, a, 0.5);
      galaxy(px + 50, py + 30, 44, a, 2.1, '#e8c4d8');
    }
    if (i === 2) {
      c.globalAlpha = a;
      blackHole(px, py, 14, g);
      c.globalAlpha = 1;
    }
    label(s, px, y - 70, a, 22, ink, 'center');
  });
}
function slowGrowth(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 220,
    x1 = 1080,
    y0 = 150,
    y1 = 560;
  axes(x0, y0, x1, y1, 'time after the Big Bang →', 'stars in a galaxy');
  const k = ease(t, 0.3, 6);
  line(path((u) => [mix(x0, x1, u * k), mix(y1, y0, (u * k) ** 2.2 * 0.85)], 120), lilac, 3);
  label('expected: start small, grow slowly', x1, y1 - 60, ease(t, 1.5, 2.5), 22, lilac, 'right');
  for (let i = 0; i < 5; i++) {
    const u = 0.15 + i * 0.17;
    galaxy(mix(x0, x1, u), mix(y1, y0, u ** 2.2 * 0.85) - 30, 8 + 26 * u, ease(t, 0.5 + i * 0.8, 1.3 + i * 0.8), 0.4 + i);
  }
  label('building stars takes time and gas', 640, 640, on(t, 'takes time', 1), 22, ink, 'center');
}

// ── 04 The deepest images ─────────────────────────────────────────────────
const firstDeep = photoShot(() => P.deep, 0.5, 0.45, 'Webb’s First Deep Field, SMACS 0723, July 2022 · NASA, ESA, CSA, STScI', 1.05, 0.03);
function ceersPhoto(t: number, g: number) {
  dusk(g, 0.4);
  bleed(P.cpanel, 0.45, 0.45, 640, 360, 1.02 + 0.03 * t);
  scrim();
  label('CEERS: a strip of sky near the Big Dipper’s handle · ESA/Webb, NASA & CSA, S. Finkelstein et al.', 80, 670, ease(t, 0.4, 1.3), 18, muted);
}
const jadesPhoto = photoShot(() => P.jades, 0.5, 0.5, 'JADES, in a field Hubble studied for years · ESA/Webb, NASA, ESA, CSA, JADES', 1.08, 0.03);
const pandoraPhoto = photoShot(() => P.pandora, 0.48, 0.5, 'UNCOVER: Pandora’s Cluster, Abell 2744 · NASA, ESA, CSA, I. Labbé, R. Bezanson, A. Pagan', 1.04, 0.03);
function collageGrid(t: number, g: number) {
  night();
  stars(g, 60, 5, 0.3);
  const s = 1 + 0.02 * t;
  for (let i = 0; i < 6; i++) {
    const cx = 220 + (i % 3) * 420 + (i > 2 ? 200 : 0) - 100,
      cy = 230 + Math.floor(i / 3) * 240;
    cutout(i, cx, cy, 200 * s, 1.1, ease(t, 0.2 + i * 0.25, 0.8 + i * 0.25));
  }
  label('the same red points, survey after survey', 640, 636, ease(t, 1.2, 2.2), 22, ink, 'center');
}

// ── 05 Universe breakers ──────────────────────────────────────────────────
function ceersZoom(t: number, g: number) {
  dusk(g, 0.4);
  // Push into the full-resolution CEERS panel.
  bleed(P.cpanel, 0.62, 0.62, 640, 360, 1.35 + 0.35 * ease(t, 0, 12));
  scrim(260);
  label('the CEERS field, where the first red candidates were found · Labbé et al. 2023', 80, 590, ease(t, 0.4, 1.3), 20, ink);
  label('≈ 600 million years after the Big Bang', 80, 636, on(t, 'six hundred million', 1) || ease(t, 2, 3), 22, lime);
}
function massCompare(t: number, g: number) {
  dusk(g, 0.3);
  const bar = (y: number, w: number, col: string, a: number, name: string, val: string, valCol: string) => {
    c.fillStyle = grad(200, y, 840 * w * a, 0, [col, col + '88']);
    c.fillRect(200, y, 840 * w * a, 54);
    label(name, 200, y - 14, a, 22, ink);
    label(val, 200 + 840 * w * a + 16, y + 36, a, 22, valCol);
  };
  bar(200, 1, coral, ease(t, 0, 0.7), 'brightest candidate, if made of stars', '≈ 100 billion suns', lime);
  bar(360, 0.6, lilac, ease(t, 0.8, 1.8), 'Milky Way today', '≈ 60 billion suns', ink);
  label('time to grow: ≈ 0.6 billion years  vs  13 billion years', 640, 560, on(t, 'thirteen billion years', 1) || ease(t, 4, 5), 22, muted, 'center');
}
function breakers(t: number, g: number) {
  night();
  cover(P.ceers, 1.3 + 0.02 * t, 0.3, 0.75);
  c.fillStyle = '#07061ab8';
  c.fillRect(-40, -40, W + 80, H + 80);
  label('“universe breakers”', 640, 370, ease(t, 0.2, 1.2), 72, ink, 'center', 'title');
  label('too massive, too early, if they were galaxies', 640, 450, ease(t, 1, 2), 24, coral, 'center', 'italic');
  void g;
}

// ── 06 Not enough time ────────────────────────────────────────────────────
function starLimit(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 220,
    x1 = 1080,
    y0 = 150,
    y1 = 560;
  axes(x0, y0, x1, y1, 'time after the Big Bang →', 'stars per volume of space');
  const lim1 = (u: number) => 0.18 + 0.7 * u ** 0.7;
  const k = ease(t, 0.3, 3);
  c.fillStyle = '#6d5fc433';
  c.beginPath();
  c.moveTo(x0, y1);
  path((u) => [mix(x0, x1, u), mix(y1, y0, lim1(u) * k)], 80).forEach(([x, y]) => c.lineTo(x, y));
  c.lineTo(x1, y1);
  c.fill();
  line(path((u) => [mix(x0, x1, u), mix(y1, y0, lim1(u) * k)], 80), lilac, 2.5);
  label('the most the models allow', x1 - 10, mix(y1, y0, lim1(0.95)) + 34, k, 20, lilac, 'right');
  const pts = [
    [0.16, 0.5],
    [0.19, 0.56],
    [0.22, 0.47],
    [0.25, 0.61],
    [0.2, 0.42],
  ];
  const errs = on(t, 'the masses were estimates', 1);
  pts.forEach(([u, v], i) => {
    const x = mix(x0, x1, u),
      y = mix(y1, y0, v),
      a = on(t, 'right at that limit', 1) || ease(t, 4 + i * 0.4, 4.6 + i * 0.4);
    if (errs) {
      c.globalAlpha = errs * a;
      line([[x, y - 60], [x, y + 60]], '#ffd9c9aa', 2);
      c.globalAlpha = 1;
    }
    redDot(x, y, 7, a);
  });
  label('the red dots, if their light is starlight', mix(x0, x1, 0.3), mix(y1, y0, 0.33), on(t, 'right at that limit', 1) || ease(t, 5, 6), 20, coral);
  label('or the light is not from stars', 640, 636, on(t, 'not coming from stars', 1), 22, ink, 'center');
}

// ── 07 A name for the mystery ─────────────────────────────────────────────
function nameCard(t: number, g: number) {
  night();
  stars(g, 80, 5, 0.3);
  for (let i = 0; i < 6; i++) cutout(i, 140 + i * 200, 560, 170, 1.4, 0.55 * ease(t, 0.2 + i * 0.2, 0.8 + i * 0.2));
  label('little red dots', 640, 330, ease(t, 0.3, 1.5), 96, coral, 'center', 'title');
  label('named in 2023', 640, 400, ease(t, 1.2, 2.2), 24, muted, 'center', 'italic');
}
function census(t: number, g: number) {
  dusk(g, 0.2);
  const n = Math.floor(341 * ease(t, 0.3, 5));
  for (let i = 0; i < n; i++) {
    const x = 120 + hash(i * 3 + 1) * 1040,
      y = 130 + hash(i * 3 + 2) * 420;
    redDot(x, y, 3.5 + 3 * hash(i), 0.9);
  }
  label(String(n), 640, 580, 1, 56, lime, 'center', 'title');
  label('CEERS · PRIMER · JADES · UNCOVER · NGDEEP', 640, 636, ease(t, 0.5, 1.5), 18, muted, 'center');
}
function vSpectrum(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 200,
    x1 = 1080,
    y0 = 150,
    y1 = 560;
  axes(x0, y0, x1, y1, 'wavelength →', 'brightness');
  const k = ease(t, 0.3, 5);
  const v = (u: number) => (u < 0.42 ? 0.35 - 0.5 * u : 0.14 + 1.9 * (u - 0.42) ** 1.3);
  line(path((u) => [mix(x0, x1, u * k), mix(y1, y0, v(u * k))], 140), coral, 3);
  label('ultraviolet: faint and blue', mix(x0, x1, 0.12), mix(y1, y0, 0.46), on(t, 'faint and blue', 1), 20, lilac);
  label('optical: climbing steeply red', x1 - 10, y0 - 10, on(t, 'steeply toward the red', 1) || ease(t, 4, 5), 20, coral, 'right');
  label('a V-shaped spectrum (schematic)', 640, 636, on(t, 'vshaped', 1) || ease(t, 5, 6), 22, ink, 'center');
}
function sizeCompare(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 21, 0.4);
  const k = ease(t, 0.3, 6);
  galaxy(520, 380, mix(560, 420, k), 0.9, 0.3, '#c9b6ff');
  label('Milky Way: ≈ 100,000 light-years (illustration)', 520, 190, ease(t, 0.5, 1.5), 22, muted, 'center');
  redDot(1040, 380, 4, ease(t, 1.5, 2.5));
  ring(1040, 380, 26, ease(t, 2, 3));
  label('little red dot: a few hundred light-years', 1040, 470, ease(t, 2, 3), 20, coral, 'center');
}

// ── 08 A brief golden age ─────────────────────────────────────────────────
function abundance(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 200,
    x1 = 1080,
    y0 = 150,
    y1 = 560;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label('how many little red dots', x0 - 8, y0 - 16, 1, 18, muted, 'left');
  label('billion years after the Big Bang →', x1, 636, 1, 18, muted, 'right');
  const X = (gyr: number) => mix(x0, x1, gyr / 3.5);
  for (const v of [0.5, 1, 1.5, 2, 2.5, 3]) label(String(v), X(v), y1 + 30, 1, 16, muted, 'center');
  const n = (gyr: number) => 0.9 * Math.exp(-(((gyr - 0.75) / (gyr < 0.75 ? 0.14 : 0.6)) ** 2));
  const k = ease(t, 0.3, 14);
  const pts = path((u) => [X(0.2 + u * 3.1 * k), mix(y1, y0, n(0.2 + u * 3.1 * k))], 140);
  c.fillStyle = '#e8564f33';
  c.beginPath();
  c.moveTo(X(0.2), y1);
  pts.forEach(([x, y]) => c.lineTo(x, y));
  c.lineTo(pts[pts.length - 1][0], y1);
  c.fill();
  line(pts, coral, 3);
  // Only the value being spoken is in the accent colour.
  const a1 = on(t, 'six hundred million', 1) || ease(t, 3, 4),
    a2 = on(t, 'fall sharply', 1) || ease(t, 6, 7),
    a3 = on(t, 'almost disappeared', 1) || ease(t, 10, 11);
  label('appear ≈ 0.6', X(0.6) - 20, mix(y1, y0, 0.45), a1, 20, a2 > 0.5 ? lilac : lime, 'right');
  label('fall sharply by ≈ 1.5', X(1.6), mix(y1, y0, 0.75), a2, 20, a3 > 0.5 ? lilac : lime, 'left');
  label('almost gone by 2–3', X(2.5), y1 - 60, a3, 20, lime, 'center');
  label('schematic, from survey counts', x0, 636, 1, 16, muted, 'left');
}
function briefChapter(t: number, g: number) {
  night();
  stars(g, 80, 5, 0.3);
  for (let i = 0; i < 6; i++) cutout(i, 140 + i * 200, 330 + (i % 2 ? 30 : -30), 180, 1.3 + 0.04 * t, ease(t, i * 0.12, 0.5 + i * 0.12));
  label('a brief chapter of cosmic history', 640, 560, on(t, 'brief chapter', 1) || ease(t, 0.5, 1.5), 34, ink, 'center', 'title');
  label('then mostly left behind', 640, 616, on(t, 'mostly left', 1), 22, coral, 'center', 'italic');
}

// ── 09 Gas moving very fast ───────────────────────────────────────────────
function specReal(t: number, g: number) {
  night();
  bleed(P.spec, 0.62, 0.58, 640, 380, 1.5 + 0.15 * ease(t, 0, 5));
  scrim();
  label('a real little-red-dot spectrum: light split into its colours', 80, 594, ease(t, 0.3, 1), 22, ink);
  label('GLIMPSE-17775, Webb NIRSpec · NASA, ESA, CSA, V. Kokorev, A. Pagan', 80, 636, ease(t, 0.5, 1.3), 18, muted);
  void g;
}
function spectrumLine(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 200,
    x1 = 1080,
    y0 = 170,
    y1 = 540;
  axes(x0, y0, x1, y1, 'wavelength →', 'brightness');
  const broad = on(t, 'smeared out', 2.5);
  const w = mix(0.012, 0.09, broad);
  line(path((u) => [mix(x0, x1, u), mix(y1, y0, 0.12 + 0.75 * Math.exp(-(((u - 0.5) / w) ** 2)) * mix(1, 0.55, broad))], 300), broad > 0.5 ? coral : '#ffe1cf', 3);
  label('glowing hydrogen (schematic)', 640, y0 - 10, ease(t, 0.2, 1), 22, ink, 'center');
  label('sharp: calm gas', 860, 300, (1 - broad) * ease(t, 0.5, 1.2), 20, muted);
  label('smeared: gas moving ≈ 1,000–4,000 km/s', 640, 616, broad, 24, lime, 'center');
}
function whirl(t: number, g: number) {
  night();
  stars(g, 120, 25, 0.4);
  for (let i = 0; i < 260; i++) {
    const r = 70 + 260 * hash(i) ** 1.6,
      a = hash(i + 3) * tau + t * (2.2 / Math.sqrt(r / 70)) * 0.5;
    const x = 640 + Math.cos(a) * r,
      y = 360 + Math.sin(a) * r * 0.33;
    dot(x, y, 1.6 + 1.4 * hash(i + 5), r < 140 ? '#ffe1cf' : r < 220 ? '#f0878f' : '#a99cf0');
  }
  blackHole(640, 360, 26, g);
  label('gas whirling around a supermassive black hole (schematic)', 640, 636, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('the signature of quasars', 640, 120, on(t, 'quasars', 1), 22, muted, 'center');
}
function dotsAsHoles(t: number, g: number) {
  night();
  const at = bleed(P.qa, QA_DOT[0], QA_DOT[1], 760, 340, 1.15 + 0.1 * ease(t, 0, 5));
  const [x, y] = at(QA_DOT[0], QA_DOT[1]);
  ring(x, y, 40, ease(t, 0.2, 1));
  c.fillStyle = grad(0, 0, W * 0.55, 0, ['#07061ae8', '#07061a88', '#07061a00']);
  c.fillRect(-40, -40, W * 0.65, H + 80);
  label('not huge galaxies…', 90, 300, on(t, 'not huge', 0.8) || ease(t, 0.5, 1.2), 40, ink, 'left', 'title');
  label('…but growing black holes?', 90, 370, on(t, 'growing black', 0.8), 40, coral, 'left', 'title');
  label('a little red dot · Webb NIRCam · NASA, ESA, CSA, L. Furtak et al.', 80, 670, ease(t, 0.5, 1.3), 18, muted);
  void g;
}

// ── 10 Black holes that are too big ───────────────────────────────────────
function lineMass(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 200,
    x1 = 1080,
    y0 = 170,
    y1 = 520;
  axes(x0, y0, x1, y1, 'wavelength →', 'brightness');
  const w = 0.03 + 0.06 * ease(t, 0.5, 3);
  line(path((u) => [mix(x0, x1, u), mix(y1, y0, 0.1 + 0.6 * Math.exp(-(((u - 0.5) / w) ** 2)))], 300), coral, 3);
  const hw = (x1 - x0) * w * 1.18;
  arrow(640, 300, 640 - hw, 300, '#ffd9c9', 2);
  arrow(640, 300, 640 + hw, 300, '#ffd9c9', 2);
  label('line width', 640, 280, ease(t, 0.8, 1.6), 20, ink, 'center');
  label('wider line → faster gas → heavier black hole', 640, 600, on(t, 'estimate a black', 1) || ease(t, 2, 3), 24, ink, 'center');
}
function qso1Wide(t: number, g: number) {
  night();
  const z = mix(1, 1.7, ease(t, 0, 12)) * (1 + 0.5 * on(t, 'it is called', 3));
  const at = bleed(P.qso1, QSO[0][0], QSO[0][1], 700, 360, z);
  QSO.forEach(([u, v], i) => {
    const [x, y] = at(u, v);
    const a = on(t, 'three times', 1) || ease(t, 2 + i * 0.4, 3 + i * 0.4);
    ring(x, y, 24, a);
    label(['A', 'B', 'C'][i], x + 30, y - 22, a, 20, ink);
  });
  scrim();
  label('Abell2744-QSO1, seen three times behind Pandora’s Cluster · NASA, ESA, CSA, L. Furtak et al.', 80, 594, ease(t, 0.5, 1.5), 18, muted);
  label('≈ 700 million years after the Big Bang', 80, 636, on(t, 'seven hundred million', 1), 20, lime);
  void g;
}
function ratioBars(t: number, g: number) {
  dusk(g, 0.3);
  const col = (x: number, frac: number, name: string, val: string, a: number, valCol: string) => {
    const h = 380;
    c.fillStyle = '#c9b9dd22';
    c.fillRect(x - 90, 560 - h, 180, h);
    c.fillStyle = grad(x, 560, 0, -h, ['#3b3c9a', '#b073c4']);
    c.fillRect(x - 90, 560 - h * frac * a, 180, h * frac * a);
    label(name, x, 600, 1, 20, ink, 'center');
    label(val, x, 560 - h * frac * a - 16, a, 22, valCol, 'center');
  };
  const near = on(t, 'nearby galaxies', 1) || ease(t, 3, 4),
    more = on(t, 'far more', 1.5) || ease(t, 9, 10.5);
  label('black hole ≈ 40 million suns', 640, 130, on(t, 'forty million', 0.8) || ease(t, 0.3, 1), 26, near > 0.5 ? ink : lime, 'center');
  col(420, 0.004, 'nearby galaxies', 'well under 1%', near, near > 0.5 && more < 0.5 ? lime : ink);
  col(860, 0.12, 'QSO1, early estimate', 'far more', more, more > 0.5 ? lime : ink);
  label('black hole’s share of the galaxy’s mass', 640, 650, near, 20, muted, 'center');
}

// ── 11 The silence of the X-rays ──────────────────────────────────────────
function xrayGauge(t: number, g: number) {
  dusk(g, 0.25);
  blackHole(640, 330, 30, g);
  const heat = on(t, 'millions of degrees', 1.5) || ease(t, 1, 2);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * tau + g * 0.2,
      r = 70 + ((t * 90 + i * 30) % 220);
    c.globalAlpha = heat * (1 - (r - 70) / 220);
    arrow(640 + Math.cos(a) * 60, 330 + Math.sin(a) * 60, 640 + Math.cos(a) * r, 330 + Math.sin(a) * r, '#c7c9ff', 2);
    c.globalAlpha = 1;
  }
  label('gas heated to millions of degrees shines in X-rays (schematic)', 640, 600, heat, 22, ink, 'center');
  label('feeding black holes: among the brightest X-ray sources', 640, 110, on(t, 'brightest xray', 1) || on(t, 'feeding black holes', 1), 22, muted, 'center');
}
function chandraField(t: number, g: number) {
  night();
  bleed(P.chandra, 0.5, 0.5, 640, 360, 1.1 + 0.25 * ease(t, 0, 6));
  scrim();
  label('Chandra’s deepest X-ray image, the Chandra Deep Field South · NASA/CXC/Penn State/B. Luo et al.', 80, 636, ease(t, 0.4, 1.2), 18, muted);
  label('at the little red dots: almost nothing', 80, 594, on(t, 'almost nothing', 1), 26, coral);
  void g;
}
function xrayBars(t: number, g: number) {
  dusk(g, 0.25);
  const bx = 300,
    by = 220;
  const exp = ease(t, 0, 0.6),
    obs = ease(t, 0.5, 1.2) * (0.3 + 0.7 * on(t, 'ten times fainter', 1.2));
  c.fillStyle = '#c9b9dd33';
  c.fillRect(bx, by, 680, 56);
  c.fillStyle = '#c7c9ff';
  c.fillRect(bx, by, 680 * exp, 56);
  label('expected for feeding black holes', bx, by - 14, exp, 22, ink);
  c.fillStyle = '#c9b9dd33';
  c.fillRect(bx, by + 150, 680, 56);
  c.fillStyle = coral;
  c.fillRect(bx, by + 150, mix(160, 68, on(t, 'ten times fainter', 1.2)) * obs, 56);
  label('measured: dozens of red dots, stacked', bx, by + 136, obs, 22, ink);
  label('≈ 10× fainter in soft X-rays', bx, by + 290, on(t, 'ten times fainter', 1), 26, lime);
  label('Chandra stacks · Yue et al. 2024', 980, 636, ease(t, 0.5, 1.3), 16, muted, 'right');
}
function flicker(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 200,
    x1 = 1080;
  const k = 0.25 + 0.75 * ease(t, 0, 4);
  line(path((u) => [mix(x0, x1, u * k), 270 - 40 * Math.sin(u * k * 23) * Math.sin(u * k * 7 + 1) - 20 * hash(Math.floor(u * k * 60))], 200), '#c7c9ff', 2.5);
  label('a typical feeding black hole: flickers', x0, 180, ease(t, 0, 0.6), 20, muted);
  line(path((u) => [mix(x0, x1, u * k), 480 + 3 * Math.sin(u * k * 9)], 200), coral, 3);
  label('most little red dots: steady', x0, 420, ease(t, 0, 1), 20, coral);
  label('time →', x1, 580, 1, 18, muted, 'right');
  label('strangely quiet', 640, 636, on(t, 'strangely quiet', 1), 26, ink, 'center', 'italic');
}

// ── 12 Two answers, both wrong ────────────────────────────────────────────
function stuck(t: number, g: number) {
  night();
  stars(g, 60, 9, 0.3);
  for (let i = 0; i < 6; i++) cutout(i, 220 + (i % 3) * 420, 250 + Math.floor(i / 3) * 240, 190, 1.2 + 0.05 * t, ease(t, i * 0.1, 0.4 + i * 0.1) * 0.85);
  c.fillStyle = '#07061a88';
  c.fillRect(-40, 290, W + 80, 140);
  label('stuck between two explanations', 640, 375, ease(t, 0.3, 1.1), 40, ink, 'center', 'title');
}
function twoSuspects(t: number, g: number) {
  dusk(g, 0.3);
  const third = on(t, 'a third possibility', 1.5);
  const sL = on(t, 'were galaxies full', 0.8) * (1 - on(t, 'if they were black', 0.8)),
    sR = on(t, 'if they were black', 0.8) * (1 - on(t, 'each explanation', 0.8));
  // The camera leans into whichever suspect is being described.
  c.save();
  const zf = 1 + 0.12 * (sL + sR);
  const fx = 640 + (390 - 640) * sL + (890 - 640) * sR;
  c.translate(640, 360);
  c.scale(zf, zf);
  c.translate(-mix(640, fx, 0.85), -360);
  const panel = (cx: number, head: string, lines: [string, string][], a: number, draw: () => void) => {
    c.save();
    c.globalAlpha *= a * (1 - 0.55 * third);
    c.fillStyle = '#1e1f5544';
    c.fillRect(cx - 230, 110, 460, 480);
    c.strokeStyle = '#c9b9dd55';
    c.strokeRect(cx - 230, 110, 460, 480);
    draw();
    label(head, cx, 160, 1, 30, ink, 'center', 'title');
    lines.forEach(([s, ph], i) => label('✕ ' + s, cx - 190, 430 + i * 44, on(t, ph, 1) || ease(t, 2 + i, 3 + i), 20, coral));
    c.restore();
  };
  const spot = (x: number, a: number) => {
    if (a <= 0) return;
    c.save();
    c.globalAlpha *= a * (1 - third);
    lensGlow(x, 350, 340, '#f0878f', 0.18);
    c.strokeStyle = coral;
    c.lineWidth = 2.5;
    c.strokeRect(x - 236, 104, 472, 492);
    c.restore();
  };
  spot(390, sL);
  spot(890, sR);
  panel(390, 'galaxies of stars?', [['too massive, too early', 'too massive'], ['packed far too densely', 'too densely']], ease(t, 0, 0.5), () => {
    for (let i = 0; i < 40; i++) lensGlow(390 + (hash(i) - 0.5) * 160, 290 + (hash(i + 1) - 0.5) * 120, 10, '#ffe1cf', 0.6);
  });
  panel(890, 'black holes?', [['too big for their hosts', 'too big for'], ['silent in X-rays', 'did not shine']], ease(t, 0.2, 0.7), () => blackHole(890, 290, 24, g));
  const swap = on(t, 'each explanation', 1.2) * (1 - third);
  if (swap > 0) {
    c.globalAlpha = swap;
    arrow(560, 300 + 30 * Math.sin(t * 2), 720, 300 + 30 * Math.sin(t * 2), '#ffd9c9', 2.5);
    arrow(720, 400 - 30 * Math.sin(t * 2), 560, 400 - 30 * Math.sin(t * 2), '#ffd9c9', 2.5);
    c.globalAlpha = 1;
  }
  c.restore();
  label('neither fits everything', 640, 650, on(t, 'neither fitted', 1) * (1 - third), 24, ink, 'center', 'italic');
}
function thirdWay(t: number, g: number) {
  night();
  const at = bleed(P.ginset, GI_DOT[0], GI_DOT[1], 760, 360, 1.05 + 0.2 * ease(t, 0, 5));
  const [x, y] = at(GI_DOT[0], GI_DOT[1]);
  ring(x, y, 120, ease(t, 0.3, 1.2));
  c.fillStyle = grad(0, 0, W * 0.5, 0, ['#07061ae8', '#07061a88', '#07061a00']);
  c.fillRect(-40, -40, W * 0.6, H + 80);
  label('a third possibility', 90, 330, on(t, 'a third possibility', 0.8) || ease(t, 0.3, 1), 44, coral, 'left', 'title');
  label('that almost nobody was looking for', 92, 390, on(t, 'almost nobody', 0.8), 24, ink, 'left', 'italic');
  label('a little red dot · NASA, ESA, CSA, V. Kokorev, A. Pagan', 80, 670, ease(t, 0.5, 1.3), 18, muted);
  void g;
}

// ── 13 The Cliff ──────────────────────────────────────────────────────────
function cliffIntro(t: number, g: number) {
  night();
  stars(g, 80, 13, 0.3);
  cutout(5, 900, 340, 360, 1.5 + 0.1 * ease(t, 0, 6), ease(t, 0, 0.5) * 0.9);
  label('another red dot in the same sky field (UDS) · Webb NIRCam', 900, 560, ease(t, 0.5, 1.2), 16, muted, 'center');
  label('“The Cliff”', 90, 300, on(t, 'the cliff', 0.8) || ease(t, 0.6, 1.4), 64, coral, 'left', 'title');
  label('RUBIES-UDS-154183 · one of the brightest red dots', 92, 360, ease(t, 1, 1.8), 22, ink);
  label('Anna de Graaff et al., 2025', 92, 400, on(t, 'anna de graaff', 0.8) || ease(t, 1.5, 2.3), 22, muted);
}
function cliffBreak(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 200,
    x1 = 1080,
    y0 = 160,
    y1 = 540;
  const xb = mix(x0, x1, 0.45);
  // The camera eases toward the break as it is described, then back out.
  const lean = on(t, 'sudden step', 1.5) * (1 - on(t, 'no reasonable', 1.5));
  c.save();
  c.translate(xb, 360);
  c.scale(1 + 0.12 * lean, 1 + 0.12 * lean);
  c.translate(-xb, -360);
  axes(x0, y0, x1, y1, 'wavelength →', 'brightness');
  const step = (u: number, h: number) => 0.2 + (u > 0.43 ? h : 0) * ease(u, 0.43, 0.47) + 0.05 * u;
  // Steps on one relative scale: the previous record (≈ what stars can make) and The Cliff at about twice that.
  const REC = 0.3,
    draw = ease(t, 0, 2.5),
    grow = on(t, 'twice as strong', 2);
  line(path((u) => [mix(x0, x1, u * draw), mix(y1, y0, step(u * draw, mix(REC, 2 * REC, grow)))], 200), coral, 3);
  const brk = on(t, 'sudden step', 1);
  ring(xb, mix(y1, y0, 0.3 + 0.25 * grow), 46, brk * (1 - 0.6 * on(t, 'older stars', 1)));
  label('Balmer break', xb, y0 - 8, brk, 20, ink, 'center');
  const stars1 = on(t, 'older stars', 1.5);
  c.globalAlpha = stars1;
  line(path((u) => [mix(x0, x1, u), mix(y1, y0, step(u, REC * 0.7))], 200), lilac, 2.5);
  c.globalAlpha = 1;
  label('older stars: a smaller step', x1, mix(y1, y0, 0.45), stars1, 20, lilac, 'right');
  const recA = on(t, 'any distant object', 1) || grow;
  c.globalAlpha = recA;
  c.setLineDash([8, 8]);
  line([[xb - 40, mix(y1, y0, 0.2 + REC + 0.02)], [x1, mix(y1, y0, 0.2 + REC + 0.02)]], '#c9b9ddcc', 2);
  c.setLineDash([]);
  c.globalAlpha = 1;
  label('previous record ≈ the most stars can make', xb - 60, mix(y1, y0, 0.2 + REC + 0.02) - 10, on(t, 'no reasonable', 1) || recA, 20, muted, 'right');
  label('The Cliff: ≈ 2× the previous record', x1, mix(y1, y0, 0.97), grow, 22, lime, 'right');
  const gas = on(t, 'something else', 1.2);
  lensGlow(xb, mix(y1, y0, 0.55), 160, '#f0878f', 0.35 * gas);
  c.restore();
  label('something else is absorbing the light', 640, 590, gas, 24, coral, 'center');
  label('RUBIES · z = 3.55 · de Graaff et al. 2025 (schematic)', 640, 636, ease(t, 0.5, 1.5), 18, muted, 'center');
}

// ── 14 A star with a black hole for a heart ───────────────────────────────
function bhStar(t: number, g: number, clues = false) {
  night();
  stars(g, 100, 29, 0.3);
  const cx = clues ? 400 : 560,
    cy = 370,
    R = 250;
  // Cocoon: dense gas, cooler toward the surface.
  const k = ease(t, 0.3, 3);
  const cg = c.createRadialGradient(cx, cy, 10, cx, cy, R * k);
  cg.addColorStop(0, '#ffe1cf');
  cg.addColorStop(0.25, '#f0878f');
  cg.addColorStop(0.75, '#c0393a');
  cg.addColorStop(0.95, '#873f40');
  cg.addColorStop(1, '#873f4000');
  c.fillStyle = cg;
  c.beginPath();
  c.arc(cx, cy, R * k, 0, tau);
  c.fill();
  for (let i = 0; i < 70; i++) {
    const a = hash(i) * tau + g * 0.05 * (hash(i + 1) - 0.5),
      r = R * k * (0.3 + 0.65 * hash(i + 2));
    c.globalAlpha = 0.07;
    dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 18 + 30 * hash(i + 3), '#ffd9c9');
  }
  c.globalAlpha = 1;
  blackHole(cx, cy, 12, g, 0.8);
  if (!clues) {
    const a1 = on(t, 'supermassive black hole', 1) || ease(t, 0.8, 1.6),
      a2 = on(t, 'cocoon of dense gas', 1) || ease(t, 2.5, 3.5),
      a3 = on(t, 'five thousand degrees', 1) || ease(t, 6, 7);
    const lead = (pts: number[][], a: number) => {
      c.globalAlpha = a;
      line(pts, '#c9b9dd88', 1);
      c.globalAlpha = 1;
    };
    label('supermassive black hole', 860, 250, a1, 20, ink);
    lead([[850, 244], [cx + 20, cy - 6]], a1);
    label('dense gas cocoon', 860, 340, a2, 20, ink);
    lead([[850, 334], [cx + R * 0.55, cy]], a2);
    label('outer layers ≈ 5,000 degrees,', 860, 430, a3, 20, coral);
    label('glowing like a cool star', 860, 460, a3, 20, coral);
    lead([[850, 424], [cx + R * 0.95, cy + 40]], a3);
    label('larger than our solar system', 860, 540, on(t, 'larger than our entire', 1), 20, muted);
    label('a “black hole star” · schematic, not to scale', 640, 636, ease(t, 1, 2), 20, muted, 'center');
  }
}
function fromOutside(t: number, g: number) {
  night();
  const at = bleed(P.ginset, GI_DOT[0], GI_DOT[1], 820, 360, 1.1 + 0.2 * ease(t, 0, 9));
  const [x, y] = at(GI_DOT[0], GI_DOT[1]);
  ring(x, y, 110, on(t, 'single enormous', 1) || ease(t, 1, 2));
  c.fillStyle = grad(0, 0, W * 0.55, 0, ['#07061ae8', '#07061a88', '#07061a00']);
  c.fillRect(-40, -40, W * 0.65, H + 80);
  label('from outside:', 90, 260, ease(t, 0.2, 1), 24, muted, 'left', 'italic');
  label('one red “star”', 90, 320, on(t, 'single enormous', 0.8) || ease(t, 1.5, 2.2), 44, coral, 'left', 'title');
  label('larger than our solar system', 92, 380, on(t, 'larger than our', 0.8), 24, ink);
  label('a “black hole star”', 90, 470, on(t, 'black hole star', 0.8), 40, ink, 'left', 'title');
  label('a real little red dot: GLIMPSE-17775 · NASA, ESA, CSA, V. Kokorev, A. Pagan', 80, 670, ease(t, 0.5, 1.3), 18, muted);
  void g;
}
function momSpec(t: number, g: number) {
  creamPaper();
  // Naidu et al. 2025 (CC BY 4.0), Fig. 1: MoM-BH*-1's prism spectrum with its colour image inset.
  const img = P.mom,
    s = (1100 / img.width) * (1 + 0.06 * ease(t, 0, 6)),
    w = img.width * s,
    h = img.height * s;
  const x = 640 - w / 2,
    y = 300 - h / 2;
  c.drawImage(img, x, y, w, h);
  // The break: flux climbs between about 3.2 and 3.6 microns.
  const bx = x + w * 0.573,
    by = y + h * 0.62;
  c.save();
  c.globalAlpha = on(t, 'even stronger', 1) || ease(t, 1, 2);
  c.strokeStyle = '#c0393a';
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(bx, by, 90, 120, 0, 0, tau);
  c.stroke();
  c.restore();
  label('MoM-BH*-1, ≈ 700 million years after the Big Bang: an even stronger break', 640, 598, ease(t, 0.3, 1.1), 20, plateInk, 'center');
  label('real spectrum · Naidu et al. 2025, Fig. 1 · CC BY 4.0', 640, 636, ease(t, 0.5, 1.3), 16, plateInk, 'center');
  void g;
}
function breakBars(t: number, g: number) {
  dusk(g, 0.3);
  // One relative scale: the previous record (≈ the most stars can make) = 1.
  const rows: [string, number, string, number, string][] = [
    ['strongest seen before ≈ the most stars can make', 0.3, '1×', 0, muted],
    ['The Cliff · z 3.55', 0.6, '≈ 2× the previous record', 0.3, coral],
    ['MoM-BH*-1 · z 7.76', 0.86, 'stronger still', 0.6, coral],
  ];
  label('strength of the Balmer break, relative to the previous record (schematic)', 160, 140, ease(t, 0, 0.6), 22, ink);
  rows.forEach(([name, w, val, d, vc], i) => {
    const a = ease(t, d, d + 0.8),
      y = 220 + i * 130;
    c.fillStyle = grad(160, y, 900 * w * a, 0, [i ? coral : lilac, (i ? coral : lilac) + '77']);
    c.fillRect(160, y, 900 * w * a, 46);
    label(name, 160, y - 12, a, 20, ink);
    label(val, 160 + 900 * w * a + 14, y + 32, a, 20, vc);
  });
  label('quasi-star idea: Begelman, Volonteri & Rees, 2006', 640, 610, on(t, 'quasistar', 1) || ease(t, 0.8, 1.6), 22, lilac, 'center');
  label('de Graaff et al. 2025 · Naidu et al. 2025', 1120, 660, ease(t, 1, 2), 16, muted, 'right');
}

// ── 15 How a cocoon solves the puzzle ─────────────────────────────────────
function cocoonClues(t: number, g: number) {
  bhStar(t + 3, g, true);
  const clues: [string, string][] = [
    ['red: cool outer gas', 'red color comes'],
    ['the step: dense hydrogen', 'sharp step'],
    ['X-rays: trapped inside', 'are trapped'],
  ];
  clues.forEach(([s, ph], i) => {
    const a = on(t, ph, 1) || ease(t, 2 + i * 4, 3 + i * 4);
    label('✓  ' + s, 720, 240 + i * 80, a, 22, ink);
  });
}
function qso1Lines(t: number, g: number) {
  night();
  const at = bleed(P.qa, QA_DOT[0], QA_DOT[1], 820, 360, 1.2 + 0.15 * ease(t, 0, 5));
  const [x, y] = at(QA_DOT[0], QA_DOT[1]);
  ring(x, y, 44, ease(t, 0.2, 1));
  c.fillStyle = grad(0, 0, W * 0.55, 0, ['#07061ae8', '#07061a88', '#07061a00']);
  c.fillRect(-40, -40, W * 0.65, H + 80);
  label('✓  broad lines: maybe', 90, 300, ease(t, 0.2, 0.9), 30, coral, 'left', 'title');
  label('not such huge black holes', 92, 350, on(t, 'such huge', 0.8) || ease(t, 0.8, 1.5), 24, ink);
  label('QSO1A, one image of Abell2744-QSO1 · NASA, ESA, CSA, L. Furtak et al.', 80, 670, ease(t, 0.5, 1.3), 18, muted);
  void g;
}
function scatter(t: number, g: number) {
  night();
  stars(g, 60, 33, 0.3);
  // Electrons in a dense cloud; light zig-zags through and comes out smeared.
  for (let i = 0; i < 120; i++) dot(240 + hash(i) * 520, 160 + hash(i + 1) * 400, 2.4, '#a99cf0');
  const pts: [number, number][] = [[240, 360]];
  for (let i = 1; i < 9; i++) pts.push([240 + i * 62, 180 + hash(i + 40) * 360]);
  pts.push([820, 360]);
  const k = ease(t, 0.3, 4) * pts.length;
  line(pts.slice(0, Math.max(1, Math.floor(k) + 1)), '#ffe1cf', 2);
  label('light bounces off free electrons', 500, 120, ease(t, 0.3, 1.3), 22, ink, 'center');
  // Output line profile: narrow core with wide wings.
  const x0 = 900,
    x1 = 1180,
    y1 = 470;
  const a = ease(t, 3.5, 5);
  line(path((u) => [mix(x0, x1, u), y1 - a * (150 * Math.exp(-(((u - 0.5) / 0.03) ** 2)) + 60 * Math.exp(-Math.abs(u - 0.5) / 0.12))], 200), coral, 2.5);
  label('narrow core, wide wings', 1040, 520, a, 18, coral, 'center');
  label('black holes perhaps ≈ 10× lighter', 640, 636, on(t, 'ten times lighter', 1), 24, ink, 'center');
}

// ── 17 The deepest look ───────────────────────────────────────────────────
function glimpsePlate(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.glimpse, 640, 360, W + 80, H + 80, 1.03 + 0.35 * on(t, 'a little red dot', 4), 0.8, 0.2);
  scrim();
  label('10 June 2026 · GLIMPSE-17775 · NASA, ESA, CSA, V. Kokorev, A. Pagan', 80, 636, ease(t, 0.4, 1.3), 18, muted);
}
function glimpseTilt(t: number, g: number) {
  night();
  // Tilt down from the cluster's core to the dot at the bottom edge of the picture.
  const k = ease(t, 0.2, 5.5);
  const at = bleed(P.clean, mix(0.5, DOT[0], k), mix(0.5, DOT[1], k), 640, mix(360, 560, k), mix(1.15, 3.4, k));
  const [x, y] = at(DOT[0], DOT[1]);
  ring(x, y, 26, ease(t, 4.5, 5.5));
  c.fillStyle = grad(0, 0, 0, 220, ['#07061ad0', '#07061a00']);
  c.fillRect(-40, -40, W + 80, 260);
  label('Abell S1063, a galaxy cluster acting as a lens', 80, 110, ease(t, 0.3, 1.1) * (1 - ease(t, 4.5, 5.2)), 22, ink);
  label('≈ 1.8 billion years after the Big Bang · z = 3.5', 80, 110, on(t, 'about 18', 1) || ease(t, 5.2, 6), 24, lime);
  void g;
}
function lensHours(t: number, g: number) {
  night();
  cover(P.clean, 1.25 + 0.03 * t, 0.5, 0.45);
  c.fillStyle = '#07061ac8';
  c.fillRect(-40, -40, W + 80, H + 80);
  label('the cluster’s gravity magnifies the dot', 640, 140, ease(t, 0, 0.6), 26, ink, 'center');
  const a = on(t, 'thirty hours', 1) || ease(t, 3.5, 4.5),
    b = on(t, 'eighty hours', 2) || ease(t, 6.5, 8);
  c.fillStyle = grad(200, 260, 900 * 0.375 * a, 0, [lilac, lilac + '88']);
  c.fillRect(200, 260, 900 * 0.375 * a, 60);
  label('30 hours of Webb time', 200, 244, a, 22, b > 0.5 ? ink : lime);
  c.fillStyle = grad(200, 420, 900 * b, 0, [coral, coral + '88']);
  c.fillRect(200, 420, 900 * b, 60);
  label('as deep as ≈ 80 hours without the lens', 200, 404, b, 22, lime);
  void g;
}

// ── 18 Everything fits ────────────────────────────────────────────────────
function glimpseSpec(t: number, g: number) {
  night();
  // The camera visits each line as it is named: hydrogen, then helium, then pulls back.
  const h = on(t, 'hydrogen oxygen', 1.5) || ease(t, 6, 7.5),
    he = on(t, 'helium lines showed', 1.5),
    back = on(t, 'the model also', 1.5);
  const fx = mix(mix(mix(0.5, 0.617, h), 0.79, he), 0.5, back),
    fy = mix(mix(mix(0.56, 0.5, h), 0.62, he), 0.56, back),
    z = mix(1 + 0.5 * h + 0.3 * he, 1.05, back);
  bleed(P.spec, fx, fy, 640, 360, z);
  scrim(180);
  label('> 40 lines · 16 of iron', 80, 594, (on(t, 'more than forty', 1) || ease(t, 1, 2)) * (1 - h), 22, lime);
  label('hydrogen, oxygen, helium: smeared by scattering in dense gas', 80, 594, h * (1 - he), 22, ink);
  label('helium: absorption and glow from the cocoon itself', 80, 594, he * (1 - back), 22, ink);
  label('and why it is faint in X-rays', 80, 594, back, 22, ink);
  label('GLIMPSE-17775 spectrum and scattering model · NASA, ESA, CSA, V. Kokorev, A. Pagan', 80, 636, ease(t, 0.5, 1.5), 18, muted);
  void g;
}
function quoteFits(t: number, g: number) {
  night();
  const at = bleed(P.ginset, GI_DOT[0], GI_DOT[1], 900, 360, 1.05 + 0.02 * t);
  const [x, y] = at(GI_DOT[0], GI_DOT[1]);
  ring(x, y, 110, 1);
  c.fillStyle = grad(0, 0, W * 0.65, 0, ['#07061af0', '#07061aaa', '#07061a00']);
  c.fillRect(-40, -40, W * 0.75, H + 80);
  label('black hole ≈ 5 million suns', 90, 220, ease(t, 0.3, 1.2), 26, lime);
  label('“Everything fits,', 90, 340, on(t, 'everything fits', 1), 48, ink, 'left', 'title');
  label('nothing is broken.”', 90, 410, on(t, 'nothing is broken', 1), 48, ink, 'left', 'title');
  label('Vasily Kokorev, UT Austin', 92, 470, on(t, 'everything fits', 1), 20, muted);
  label('“maybe in a year or two”', 90, 580, on(t, 'year or two', 1), 24, coral, 'left', 'italic');
  void g;
}

// ── 19 A black hole without a galaxy ──────────────────────────────────────
function qso1Vel(t: number, g: number) {
  night();
  framed(P.vel, 640, 360, W + 80, H + 80, 1.03 + 0.2 * ease(t, 0, 12), 0.75, 0.5);
  scrim();
  label('QSO1: gas orbiting the center, mapped by Webb · NASA, ESA, CSA, L. Furtak, R. Maiolino et al.', 80, 636, ease(t, 0.4, 1.3), 18, muted);
  label('27 May 2026 · first direct weighing', 80, 594, ease(t, 1, 2) * (1 - on(t, 'map how', 1)), 20, ink);
  label('how the gas orbits reveals the mass at the center', 80, 594, on(t, 'map how', 1), 20, ink);
  void g;
}
function twoThirds(t: number, g: number) {
  dusk(g, 0.3);
  const a = ease(t, 0, 1.4);
  c.fillStyle = '#c9b9dd33';
  c.beginPath();
  c.arc(400, 360, 200, 0, tau);
  c.fill();
  c.fillStyle = grad(200, 160, 400, 400, ['#b073c4', '#3b3c9a']);
  c.beginPath();
  c.moveTo(400, 360);
  c.arc(400, 360, 200, -Math.PI / 2, -Math.PI / 2 + tau * (2 / 3) * a);
  c.closePath();
  c.fill();
  const tt = on(t, 'twothirds', 1) || ease(t, 1, 2);
  label('black hole ≈ 50 million suns', 700, 280, ease(t, 0, 0.6), 28, tt > 0.5 ? ink : lime);
  label('≈ two thirds of all the mass', 700, 340, tt, 26, lime);
  label('QSO1 · weighed from its orbiting gas, 2026 · schematic', 640, 636, ease(t, 0.5, 1.3), 18, muted, 'center');
}
function qso1Gas(t: number, g: number) {
  night();
  const at = bleed(P.qa, QA_DOT[0], QA_DOT[1], 820, 360, 1.15 + 0.15 * ease(t, 0, 6));
  const [x, y] = at(QA_DOT[0], QA_DOT[1]);
  ring(x, y, 44, ease(t, 0.2, 1));
  c.fillStyle = grad(0, 0, W * 0.55, 0, ['#07061ae8', '#07061a88', '#07061a00']);
  c.fillRect(-40, -40, W * 0.65, H + 80);
  label('gas: almost pure', 90, 300, ease(t, 0.2, 0.9), 34, ink, 'left', 'title');
  label('hydrogen and helium', 90, 350, ease(t, 0.4, 1.1), 34, ink, 'left', 'title');
  label('very few elements made by stars', 92, 400, on(t, 'very few', 0.8) || ease(t, 2.5, 3.3), 22, muted);
  label('QSO1A · NASA, ESA, CSA, L. Furtak et al.', 80, 670, ease(t, 0.5, 1.3), 18, muted);
  void g;
}
function massMatch(t: number, g: number) {
  dusk(g, 0.3);
  const bar = (y: number, w: number, col: string, a: number, name: string, val: string, valCol: string) => {
    c.fillStyle = grad(200, y, 840 * w * a, 0, [col, col + '88']);
    c.fillRect(200, y, 840 * w * a, 54);
    label(name, 200, y - 14, a, 22, ink);
    label(val, 200 + 840 * w * a + 16, y + 36, a, 22, valCol);
  };
  label('QSO1’s black hole, weighed two ways', 640, 130, ease(t, 0, 0.6), 26, ink, 'center');
  bar(220, 0.64, lilac, ease(t, 0.1, 0.8), 'from its broad lines (2024)', '≈ 40 million suns', ink);
  bar(370, 0.8, coral, ease(t, 0.6, 1.4), 'from its orbiting gas (2026)', '≈ 50 million suns', ink);
  label('here, the broad lines told the truth', 640, 560, on(t, 'told the truth', 1) || on(t, 'for this one', 1), 30, coral, 'center', 'title');
  label('scattering may still shrink other black holes', 640, 610, on(t, 'told the truth', 1), 20, muted, 'center', 'italic');
}
function bornBig(t: number, g: number) {
  night();
  const at = bleed(P.qso1, QSO[0][0], QSO[0][1], 860, 360, 1.5 + 0.04 * t);
  QSO.forEach(([u, v]) => {
    const [x, y] = at(u, v);
    ring(x, y, 24, ease(t, 0.2, 1));
  });
  c.fillStyle = grad(0, 0, W * 0.55, 0, ['#07061ae8', '#07061a88', '#07061a00']);
  c.fillRect(-40, -40, W * 0.65, H + 80);
  label('black hole first,', 90, 300, on(t, 'come first', 0.8) || ease(t, 0.3, 1), 40, ink, 'left', 'title');
  label('galaxy later', 90, 360, on(t, 'before its galaxy', 0.8) || ease(t, 1.5, 2.2), 40, ink, 'left', 'title');
  label('born big?', 90, 460, on(t, 'born big', 0.8), 56, coral, 'left', 'title');
  label('Abell2744-QSO1 · NASA, ESA, CSA, L. Furtak et al.', 80, 670, ease(t, 0.5, 1.3), 18, muted);
  void g;
}

// ── 20 The case against ───────────────────────────────────────────────────
function angleModel(t: number, g: number) {
  night();
  stars(g, 80, 37, 0.3);
  const cx = 560,
    cy = 370;
  // Torus of gas around the black hole.
  c.save();
  c.translate(cx, cy);
  c.scale(1, 0.38);
  c.strokeStyle = '#873f40cc';
  c.lineWidth = 70;
  c.beginPath();
  c.arc(0, 0, 160, 0, tau);
  c.stroke();
  c.restore();
  blackHole(cx, cy, 14, g);
  const side = ease(t, 1, 2.5),
    top = on(t, 'looking blue', 1.2) || ease(t, 8, 9);
  arrow(980, 450, 760, 400, coral, 3);
  label('seen at an angle, through gas: red', 990, 470, side, 22, coral);
  arrow(cx, 90, cx, 250, '#a99cf0', 3);
  label('seen face-on: blue', cx + 30, 110, top, 22, lilac);
  label('ordinary black holes? Maiolino & Madau, 2026 (schematic)', 640, 636, ease(t, 0.5, 1.5), 20, muted, 'center');
}
function xrayReal(t: number, g: number) {
  night();
  bleed(P.xdot, 0.5, 0.36, 600, 360, 1 + 0.1 * ease(t, 0, 7));
  scrim();
  label('the “X-ray dot”: a little red dot that shines in X-rays (inset)', 80, 594, ease(t, 0.3, 1.1), 22, ink);
  label('3DHST-AEGIS-12014 · X-ray: NASA/CXC/R. Hviding et al.; optical/IR: NASA/ESA/STScI/HST', 80, 636, ease(t, 0.5, 1.3), 18, muted);
  void g;
}
function xrayDot(t: number, g: number) {
  dusk(g, 0.3);
  redDot(640, 360, 26, ease(t, 0, 0.6));
  const k = ease(t, 0.2, 1);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * tau + g * 0.1,
      r = 60 + ((t * 90 + i * 23) % 200);
    c.globalAlpha = k * (1 - (r - 60) / 200);
    arrow(640 + Math.cos(a) * 50, 360 + Math.sin(a) * 50, 640 + Math.cos(a) * r, 360 + Math.sin(a) * r, '#c7c9ff', 2);
    c.globalAlpha = 1;
  }
  label('illustration', 1180, 110, ease(t, 0.2, 1), 18, muted, 'right', 'italic');
  label('“a simple, dust-obscured … black hole”', 640, 590, on(t, 'dustobscured', 1) || ease(t, 0.8, 1.6), 24, coral, 'center', 'italic');
  label('Roberto Maiolino', 640, 636, on(t, 'dustobscured', 1) || ease(t, 1, 1.8), 18, muted, 'center');
}
function polarized(t: number, g: number) {
  dusk(g, 0.3);
  const s = ease(t, 0.3, 2);
  redDot(380, 250, 22, s);
  blackHole(900, 250, 16, g, s);
  label('black hole stars', 380, 360, s, 40, coral, 'center', 'title');
  label('ordinary black holes', 900, 360, ease(t, 0.8, 2.3), 40, lilac, 'center', 'title');
  line([[640, 220], [640, 220 + 260 * s]], '#c9b9dd66', 2);
  label('“The field has gotten very polarized.” · A.-C. Eilers, MIT', 640, 540, on(t, 'very polarized', 1) || ease(t, 1.5, 2.5), 22, ink, 'center', 'italic');
}

// ── 21 Red dots next door ─────────────────────────────────────────────────
function localDots(t: number, g: number) {
  dusk(g, 0.2);
  const x0 = 140,
    x1 = 1140,
    y = 420;
  const X = (gyr: number) => mix(x0, x1, gyr / 13.8);
  const zoomIn = on(t, 'they are rare', 3);
  const close = on(t, 'far more detail', 1.5);
  c.save();
  // Push toward the nearby end of the timeline.
  const z = 1 + 0.35 * zoomIn;
  c.translate(X(12) , y - 120);
  c.scale(z, z);
  c.translate(-X(12), -(y - 120));
  c.globalAlpha = 1 - 0.6 * close;
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  label('Big Bang', x0, y + 46, 1 - zoomIn, 18, muted, 'center');
  label('today', x1, y + 46, 1, 18, muted, 'center');
  for (let i = 0; i < 70; i++) redDot(X(0.6 + 2.2 * hash(i) ** 1.5), y - 30 - 160 * hash(i + 1), 3, ease(t, 0.3, 2));
  label('the early crowd', X(1.5), y - 220, ease(t, 0.5, 1.5) * (1 - zoomIn), 20, coral, 'center');
  const near = on(t, 'three objects', 1.2) || ease(t, 7, 8);
  const gasA = on(t, 'cool dense gas', 1.5);
  [11.4, 12.0, 12.5].forEach((v, i) => {
    const px = X(v),
      py = y - 70 - i * 40;
    if (gasA) lensGlow(px, py, 40, '#c0393a', 0.6 * gasA);
    redDot(px, py, 6, near);
    ring(px, py, 18, near);
  });
  c.restore();
  label('3 nearby analogues: light 1.3–2.4 billion years old', 1120, 150, near, 20, lime, 'right');
  label('cool, dense gas around a black hole', 640, 590, gasA * (1 - close), 22, ink, 'center');
  if (close > 0) {
    c.save();
    c.globalAlpha = close;
    const cg = c.createRadialGradient(640, 330, 10, 640, 330, 170);
    cg.addColorStop(0, '#ffe1cf');
    cg.addColorStop(0.35, '#f0878f');
    cg.addColorStop(0.85, '#c0393a');
    cg.addColorStop(1, '#873f4000');
    c.fillStyle = cg;
    c.beginPath();
    c.arc(640, 330, 170, 0, tau);
    c.fill();
    blackHole(640, 330, 10, g, 0.6);
    c.restore();
    label('close enough to study in detail', 640, 590, close, 24, coral, 'center');
  }
  label('found in Sloan Digital Sky Survey data · Lin et al. 2025 (schematic)', 640, 636, ease(t, 1, 2), 18, muted, 'center');
}

// ── 22 Seeds of giants ────────────────────────────────────────────────────
const m87Photo = (t: number, g: number) => {
  photoShot(() => P.m87, 0.5, 0.5, 'M87*, Event Horizon Telescope · EHT Collaboration', 1.05, 0.02)(t);
  void g;
  label('≈ 6.5 billion suns', 80, 580, on(t, 'six and a half billion', 1) || ease(t, 3, 4), 24, lime);
};
function seeds(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 220,
    x1 = 1080,
    y0 = 150,
    y1 = 560;
  axes(x0, y0, x1, y1, 'time →', 'black hole mass (log)');
  const light = on(t, 'small seeds', 1) || ease(t, 1, 2),
    heavy = on(t, 'heavy seeds', 1) || ease(t, 5, 6);
  line(path((u) => [mix(x0, x1, u * light), mix(y1, y0, 0.08 + 0.75 * (u * light) ** 1.4)], 100), lilac, 3);
  label('light seed: a dead star, ≲ 100 suns', x0 + 20, y1 - 30, light, 20, lilac);
  line(path((u) => [mix(x0, x1, u * heavy), mix(y1, y0, 0.4 + 0.55 * (u * heavy) ** 0.9)], 100), coral, 3);
  label('heavy seed: collapsing gas, ≈ 10,000–100,000 suns', x0 + 20, mix(y1, y0, 0.47), heavy, 20, coral);
  label('giants today', x1, y0 - 4, ease(t, 0.5, 1.5), 20, ink, 'right');
}

// ── 23 Growing in the dark ────────────────────────────────────────────────
function growthCocoon(t: number, g: number) {
  night();
  stars(g, 100, 41, 0.3);
  const thin = on(t, 'the cocoon thins', 3) || ease(t, 14, 17);
  const cx = 640,
    cy = 360,
    R = 230 * (1 - 0.6 * thin);
  const cg = c.createRadialGradient(cx, cy, 10, cx, cy, R);
  cg.addColorStop(0, '#ffe1cf');
  cg.addColorStop(0.3, '#f0878f');
  cg.addColorStop(0.8, '#c0393a' + (thin > 0.5 ? '88' : 'ff'));
  cg.addColorStop(1, '#873f4000');
  c.globalAlpha = 1 - 0.7 * thin;
  c.fillStyle = cg;
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.fill();
  c.globalAlpha = 1;
  // Infalling gas streams.
  for (let i = 0; i < 40; i++) {
    const a = hash(i) * tau,
      u = (t * 0.2 + hash(i + 1)) % 1,
      r = mix(420, 40, u);
    dot(cx + Math.cos(a + u) * r, cy + Math.sin(a + u) * r * 0.7, 2, '#ffd9c9');
  }
  blackHole(cx, cy, 10 + 8 * ease(t, 0, 20), g, 0.5 + thin);
  label('young black holes, buried in their own fuel (schematic)', 640, 150, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('feeding for tens of millions of years', 640, 590, on(t, 'tens of millions', 1), 22, muted, 'center');
  label('cocoon thins → an ordinary feeding black hole', 640, 636, thin, 22, coral, 'center');
}
function seedQuote(t: number, g: number) {
  night();
  const at = bleed(P.qso1, QSO[0][0], QSO[0][1], 940, 380, 2.2 + 0.03 * t);
  const [x, y] = at(QSO[0][0], QSO[0][1]);
  ring(x, y, 30, 1);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#07061af0', '#07061aaa', '#07061a00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('“We are seeing', 90, 330, on(t, 'we are seeing', 1) || ease(t, 0.3, 1.2), 56, ink, 'left', 'title');
  label('the seed.”', 90, 410, on(t, 'the seed', 1) || ease(t, 0.6, 1.5), 56, ink, 'left', 'title');
  label('Rohan Naidu, via Quanta Magazine', 92, 470, ease(t, 1, 2), 20, muted);
  void g;
}

// ── 24 What we still do not know ──────────────────────────────────────────
function verdict(t: number, g: number) {
  dusk(g, 0.3);
  redDot(1000, 360, 40, ease(t, 0.2, 1));
  ring(1000, 360, 90, ease(t, 0.5, 1.5));
  const rows: [string, string, string][] = [
    ['strongest evidence: black holes in dense gas', 'strongest evidence', ink],
    ['not impossible galaxies', 'not impossible', ink],
    ['open: how massive?', 'how massive', coral],
    ['open: how do cocoons form?', 'how the cocoons', coral],
    ['open: are all red dots the same?', 'same kind', coral],
  ];
  rows.forEach(([s, ph, col], i) => label(s, 110, 200 + i * 70, on(t, ph, 1) || ease(t, 1 + i * 2, 2 + i * 2), 24, col));
  label('“I have a sneaking suspicion that we’re both right.” · D. Kocevski, via Quanta', 110, 600, on(t, 'both camps', 1), 20, muted, 'left', 'italic');
}
function lastQuestion(t: number, g: number) {
  night();
  // Bookend: the cold open's dot again, full-bleed.
  const at = bleed(P.cinset, INSET_DOT[0], INSET_DOT[1], 640, 440, mix(1.4, 1.1, ease(t, 0, 10)));
  const [x, y] = at(INSET_DOT[0], INSET_DOT[1]);
  ring(x, y, 34, ease(t, 0.2, 1));
  c.fillStyle = grad(0, 0, 0, H * 0.5, ['#07061ae0', '#07061a00']);
  c.fillRect(-40, -40, W + 80, H * 0.6);
  label('Did every giant black hole', 640, 150, ease(t, 0.5, 1.5), 40, ink, 'center', 'title');
  label('begin as a little red dot?', 640, 210, ease(t, 1, 2), 40, coral, 'center', 'title');
  void g;
}
function endPlate(t: number, g: number) {
  night();
  cover(P.deep, 1.1 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = '#07061a99';
  c.fillRect(-40, -40, W + 80, H + 80);
  label('the next mystery…', 640, 380, ease(t, 0.3, 1.5), 40, ink, 'center', 'italic');
  void g;
}

function credits(t: number) {
  cover(P.clean, 1.2 + 0.01 * t, 0.6, 0.6);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#07061af0', '#07061ab8', '#07061a40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'GLIMPSE-17775, Abell S1063, spectrum · NASA, ESA, CSA, V. Kokorev (UT Austin), A. Pagan (STScI)',
    'Abell2744-QSO1, velocity map · NASA, ESA, CSA, L. Furtak, R. Maiolino, F. D’Eugenio,',
    '   I. Juodžbalis, H. Übler, C. Marconcini; A. Pagan · Little red dots · NASA, ESA, CSA, STScI, D. Kocevski',
    'CEERS · ESA/Webb, NASA & CSA, S. Finkelstein et al. · JADES · ESA/Webb, NASA, ESA, CSA, B. Robertson et al.',
    'Pandora’s Cluster · NASA, ESA, CSA, I. Labbé, R. Bezanson, A. Pagan · First Deep Field · NASA, ESA, CSA, STScI',
    'CANUCS-LRD-z8.6 · ESA/Webb, NASA & CSA, G. Rihtaršič, R. Tripodi · MoM-BH*-1 spectrum · Naidu et al. 2025, CC BY 4.0',
    'Chandra Deep Field South · NASA/CXC/Penn State/B. Luo et al. · X-ray dot · NASA/CXC/R. Hviding et al.; NASA/ESA/STScI/HST',
    'Webb mirror · NASA/Chris Gunn · M87* · EHT Collaboration · ESA/Webb and ESO images CC BY 4.0',
    'Spectra drawn as diagrams, gauges, timelines, the black hole star, X-ray dot and seed diagrams are schematic',
  ];
  text('The Little Red Dots', 80, 150, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 200 + i * 40, ease(t, 0.5 + i * 0.3, 1.2 + i * 0.3), 16));
  text('Mysteries of the Sky', 82, 640, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  coldOpen: (t) => coldOpen(t),
  canucsInset: (t) => canucsInset(t),
  collage,
  tooBright,
  promise,
  title: (t) => title(t),
  mirrorPhoto,
  stretchLight,
  lookback,
  firstBillion,
  slowGrowth,
  firstDeep,
  ceersPhoto,
  jadesPhoto,
  pandoraPhoto,
  collageGrid,
  ceersZoom,
  massCompare,
  breakers,
  starLimit,
  nameCard,
  census,
  vSpectrum,
  sizeCompare,
  abundance,
  briefChapter,
  specReal,
  spectrumLine,
  whirl,
  dotsAsHoles,
  lineMass,
  qso1Wide,
  ratioBars,
  xrayGauge,
  chandraField,
  xrayBars,
  flicker,
  stuck,
  twoSuspects,
  thirdWay,
  cliffIntro,
  cliffBreak,
  bhStar: (t, g) => bhStar(t, g),
  fromOutside,
  momSpec,
  breakBars,
  cocoonClues,
  qso1Lines,
  scatter,
  glimpsePlate,
  glimpseTilt,
  lensHours,
  glimpseSpec,
  quoteFits,
  qso1Vel,
  twoThirds,
  qso1Gas,
  massMatch,
  bornBig,
  angleModel,
  xrayReal,
  xrayDot,
  polarized,
  localDots,
  m87Photo,
  seeds,
  growthCocoon,
  seedQuote,
  verdict,
  lastQuestion,
  endPlate,
  credits: (t) => credits(t),
};
void [mix, blush, framedPoint, cue, lim, photoShot];
arriveByMosaic(['canucsInset', 'mirrorPhoto', 'firstDeep', 'ceersPhoto', 'jadesPhoto', 'pandoraPhoto', 'qso1Wide', 'chandraField', 'glimpsePlate']);
cutTo(['breakers']);
lockCamera(['coldOpen']);
Object.assign(window, { littleRedDotsFrame: episodeFrame(scenes) });
