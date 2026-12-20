// "The First Images of the Sun's Poles". Solar Orbiter's EUI, PHI and SPICE views, SDO's AIA
// and HMI frames, Ulysses on STS-41, the Ulysses wind plot, Parker's WISPR frames and launch,
// SoloHI's Venus and the EUI mosaic are real images, palette-graded (magnetograms keep their two
// polarities as coral and lilac). Globes, orbits, the conveyor belt, the current sheet, the
// cut-away and all gauges are schematic. Sunspot curves are NOAA SWPC's smoothed series.
// Chartreuse marks measured values only, while they are spoken.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo, cue as shotCue, type Cue } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { cue as phraseAt, lime, hash, on, dusk, sphere, framed, framedPoint, label as kitLabel, stars, photoShot, grad, line, lensGlow, arrow as kitArrow, globe, scrim } from './sky-kit.ts';
import { preparePlanets } from '../index.ts';
import words from './sun-poles/words.json';
import silso from './sun-poles/sunspots-noaa.json';
import cutList from './sun-poles/cuts.json';
import tiltUrl from './sun-poles/tilt.jpg';
import tiltSouthUrl from './sun-poles/tilt-south.jpg';
import southPoleUrl from './sun-poles/southpole.jpg';
import phiMagUrl from './sun-poles/phimag.jpg';
import phiVisUrl from './sun-poles/phivis.jpg';
import spiceUrl from './sun-poles/spice.jpg';
import phiVis25Url from './sun-poles/phivis-2025.jpg';
import northEuiUrl from './sun-poles/north-eui.jpg';
import euiFrameUrl from './sun-poles/eui-drift.jpg';
import galileoAUrl from './sun-poles/galileo-a.jpg';
import galileoBUrl from './sun-poles/galileo-b.jpg';
import scheinerAUrl from './sun-poles/scheiner-a.jpg';
import scheinerBUrl from './sun-poles/scheiner-b.jpg';
import fizeauUrl from './sun-poles/fizeau.jpg';
import mosaicUrl from './sun-poles/mosaic.jpg';
import mosaicNorthUrl from './sun-poles/mosaic-north.jpg';
import soloUrl from './sun-poles/solo.jpg';
import soloSunUrl from './sun-poles/solo-sun.jpg';
import soloLaunchUrl from './sun-poles/solo-launch.jpg';
import campfiresUrl from './sun-poles/campfires.jpg';
import solohiUrl from './sun-poles/venus-solohi.jpg';
import ulyssesArtUrl from './sun-poles/ulysses-art.jpg';
import ulyssesDeployUrl from './sun-poles/ulysses-deploy.jpg';
import parkerLaunchUrl from './sun-poles/parker-launch.jpg';
import wisprBUrl from './sun-poles/wispr-b.jpg';
import sdoMin171Url from './sun-poles/sdo-min171.jpg';
import sdoMinSouthUrl from './sun-poles/sdo-min-south.jpg';
import sdoMinMagUrl from './sun-poles/sdo-min-mag.jpg';
import sdoMay171Url from './sun-poles/sdo-may171.jpg';
import sdoMay304Url from './sun-poles/sdo-may304.jpg';
import sdoSpotsZoomUrl from './sun-poles/sdo-spots-zoom.jpg';
import sdoMagPairsUrl from './sun-poles/sdo-mag-pairs.jpg';
import sdoOct171Url from './sun-poles/sdo-oct171.jpg';
import sdoOct193Url from './sun-poles/sdo-oct193.jpg';
import sdoMagNorthUrl from './sun-poles/sdo-mag-north.jpg';
import sdoSpotsUrl from './sun-poles/sdo-spots.jpg';

setTimeline(words as [string, number][]);
// Shots that arrive tile by tile (also passed to arriveByMosaic below).
const MOSAIC = ['title', 'archive', 'ulyssesDeploy', 'coronalHole', 'sunspotPairs', 'may2024', 'parkerPhoto', 'wispr', 'soloLaunch', 'soloVenus', 'mosaicHero', 'magnetogram', 'networkDrift', 'openList', 'stormySun', 'venusBridge'];
// All type fades out before every tile transition and back in once the tiles have
// landed, so the mosaic never cuts a word in half.
const gates = (cutList as [number, string, number][]).filter(([, k, prev]) => prev && MOSAIC.includes(k.split('~')[0])).map(([g]) => g);
function textGate(g: number) {
  let a = 1;
  for (const T of gates) {
    if (g < T - 0.65 || g > T + 1.5) continue;
    a = Math.min(a, g < T ? 1 - ease(g, T - 0.65, T - 0.25) : ease(g, T + 1.1, T + 1.45));
  }
  return a;
}
const fillText0 = c.fillText.bind(c);
c.fillText = (s: string, x: number, y: number, mw?: number) => {
  const k = textGate(shotCue.g);
  if (k <= 0.002) return;
  const a = c.globalAlpha;
  c.globalAlpha = a * k;
  if (mw === undefined) fillText0(s, x, y);
  else fillText0(s, x, y, mw);
  c.globalAlpha = a;
};
/** Arrows that are still fading in draw nothing: a zero line width is ignored by canvas. */
function arrow(x0: number, y0: number, x1: number, y1: number, col: string, w: number) {
  if (w < 0.05) return;
  kitArrow(x0, y0, x1, y1, col, w);
}
// The channel's dusk ramp for hero solar photos (the thumbnail's grade): night,
// plum, wine, coral, cream, keeping some of the picture's own colour.
const WARM: [number, number[]][] = [[0, [4, 4, 17]], [0.25, [46, 29, 45]], [0.5, [99, 55, 74]], [0.72, [196, 109, 101]], [1, [255, 241, 234]]];
function warmGrade(img: CanvasImageSource & { width: number; height: number }, lift = 1) {
  const g = document.createElement('canvas');
  g.width = img.width;
  g.height = img.height;
  const x = g.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, g.width, g.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i],
      gg = p[i + 1],
      b = p[i + 2];
    const lum = clamp(((0.3 * r + 0.55 * gg + 0.15 * b) / 255) ** 0.8 * lift);
    let j = 0;
    while (j < WARM.length - 2 && lum > WARM[j + 1][0]) j++;
    const [a0, c0] = WARM[j],
      [a1, c1] = WARM[j + 1],
      u = clamp((lum - a0) / (a1 - a0));
    const m = (r + gg + b) / 3;
    for (let k = 0; k < 3; k++) {
      const own = clamp((m + ([r, gg, b][k] - m) * 1.4) / 255) * 255;
      p[i + k] = mix(c0[k] + (c1[k] - c0[k]) * u, own, 0.3);
    }
  }
  x.putImageData(d, 0, 0);
  return g;
}
const raw = {
  tilt: load(tiltUrl),
  tiltSouth: load(tiltSouthUrl),
  southPole: load(southPoleUrl),
  phiMag: load(phiMagUrl),
  phiVis: load(phiVisUrl),
  spice: load(spiceUrl),
  phiVis25: load(phiVis25Url),
  northEUI: load(northEuiUrl),
  euiFrame: load(euiFrameUrl),
  galileoA: load(galileoAUrl),
  galileoB: load(galileoBUrl),
  scheinerA: load(scheinerAUrl),
  scheinerB: load(scheinerBUrl),
  fizeau: load(fizeauUrl),
  mosaic: load(mosaicUrl),
  mosaicNorth: load(mosaicNorthUrl),
  solo: load(soloUrl),
  soloSun: load(soloSunUrl),
  soloLaunch: load(soloLaunchUrl),
  campfires: load(campfiresUrl),
  solohi: load(solohiUrl),
  ulyssesArt: load(ulyssesArtUrl),
  ulyssesDeploy: load(ulyssesDeployUrl),
  parkerLaunch: load(parkerLaunchUrl),
  wisprB: load(wisprBUrl),
  min171: load(sdoMin171Url),
  minSouth: load(sdoMinSouthUrl),
  minMag: load(sdoMinMagUrl),
  may171: load(sdoMay171Url),
  may304: load(sdoMay304Url),
  spotsZoom: load(sdoSpotsZoomUrl),
  magPairs: load(sdoMagPairsUrl),
  oct171: load(sdoOct171Url),
  oct193: load(sdoOct193Url),
  magNorth: load(sdoMagNorthUrl),
  spots: load(sdoSpotsUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
// Hero EUV photos from Solar Orbiter take the warm dusk grade of the thumbnail.
const WARMED = ['tilt', 'tiltSouth', 'southPole', 'northEUI', 'euiFrame', 'mosaic', 'mosaicNorth', 'campfires'];
// Historical drawings and the 1845 daguerreotype keep their own paper and silver tones,
// only darkened a little so they sit in the night frame.
const HISTORIC = ['galileoA', 'galileoB', 'scheinerA', 'scheinerB', 'fizeau'];
function historic(img: HTMLImageElement) {
  const g = document.createElement('canvas');
  g.width = img.naturalWidth;
  g.height = img.naturalHeight;
  const x = g.getContext('2d')!;
  x.filter = 'brightness(0.88) sepia(0.25) contrast(1.05)';
  x.drawImage(img, 0, 0);
  return g;
}
const lifts: Record<string, number> = { tilt: 1.12, tiltSouth: 1.2, southPole: 1.25, min171: 1.25, minSouth: 1.35, may171: 1.08, oct171: 1.1, oct193: 1.05, mosaic: 1.08, mosaicNorth: 1.15, wisprA: 1.1, wisprB: 1.1, solohi: 1.3, spice: 1.05, campfires: 1.05, ulyssesDeploy: 1.4, parkerLaunch: 1.15, soloLaunch: 1.3, solo: 1.1, soloSun: 1.0, phiVis: 1.0, spots: 1.0, spotsZoom: 1.0 };
const RGB = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const NIGHT = RGB('#140f26'),
  POS = RGB('#f0878f'),
  NEG = RGB('#9ea6ff'),
  CREAM = RGB('#ffe1cf');
/** Magnetograms keep their meaning: one polarity coral, the other lilac, quiet field dark. */
function magGrade(img: HTMLImageElement, kind: 'hmi' | 'phi') {
  const g = document.createElement('canvas');
  g.width = img.naturalWidth;
  g.height = img.naturalHeight;
  const x = g.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, g.width, g.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i],
      gg = p[i + 1],
      b = p[i + 2];
    let s: number, base = NIGHT;
    if (kind === 'hmi') {
      if (r + gg + b < 30) {
        p[i] = 8;
        p[i + 1] = 6;
        p[i + 2] = 20;
        continue;
      }
      s = (gg - 128) / 60;
      base = [34, 26, 56];
    } else s = (r - b) / 150;
    const k = clamp(Math.abs(s)),
      col = s > 0 ? POS : NEG;
    const hi = clamp(Math.abs(s) - 1) * 0.6;
    for (let j = 0; j < 3; j++) p[i + j] = mix(mix(base[j], col[j], k), CREAM[j], hi);
  }
  x.putImageData(d, 0, 0);
  return g;
}
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'earth', 'venus', 'jupiter', 'mercury'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) {
      if (k === 'phiMag') P[k] = magGrade(img, 'phi');
      else if (k === 'minMag' || k === 'magPairs' || k === 'magNorth') P[k] = magGrade(img, 'hmi');
      else if (HISTORIC.includes(k)) P[k] = historic(img);
      else if (WARMED.includes(k)) P[k] = warmGrade(img, lifts[k] ?? 1.05);
      else P[k] = grade(img, false, lifts[k] ?? 1.05);
    }
    buildSunTex(P.oct193, P.may171);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
/** Labels stay inside the safe area: bottom lines at most 636, right-aligned text ends by 1150. */
function label(s: string, x: number, y: number, a: number, size = 22, color = muted, align: CanvasTextAlign = 'left', style: 'sans' | 'title' | 'italic' | 'caps' = 'sans') {
  kitLabel(s, align === 'right' ? Math.min(x, 1150) : x, Math.min(y, 636), a, size, color, align, style);
}
const plateInk = '#2a1d3a';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const D = Math.PI / 180;
const SN = silso as [number, number][];
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function night(g: number, n = 110, seed = 3) {
  c.fillStyle = grad(0, 0, W * 0.4, H, ['#07061a', '#120d26', '#2a1530']);
  c.fillRect(-40, -40, W + 80, H + 80);
  lensGlow(W * 0.15, H * 1.05, 520, '#63374a', 0.4);
  stars(g, n, seed, 0.3);
}
/** Orthographic projection of a solar latitude/longitude for an observer at latitude B. */
function proj(cx: number, cy: number, r: number, B: number, lat: number, lon: number) {
  const cl = Math.cos(lat),
    sl = Math.sin(lat),
    cb = Math.cos(B),
    sb = Math.sin(B);
  return [cx + r * cl * Math.sin(lon), cy - r * (cb * sl - sb * cl * Math.cos(lon)), sb * sl + cb * cl * Math.cos(lon)];
}
function curveOn(cx: number, cy: number, r: number, B: number, fn: (u: number) => [number, number], col: string, w = 1.4, n = 90) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  let pen = false;
  for (let i = 0; i <= n; i++) {
    const [la, lo] = fn(i / n),
      [x, y, z] = proj(cx, cy, r, B, la, lo);
    if (z > 0) {
      pen ? c.lineTo(x, y) : c.moveTo(x, y);
      pen = true;
    } else pen = false;
  }
  c.stroke();
}
/** An equirectangular map of the Sun, reprojected from SDO's full-disc 193 Å frame (8 Oct 2024).
 * The far hemisphere mirrors the near one; latitudes SDO only sees edge-on are blended into
 * texture borrowed from the disc centre, so the globe never shows limb smear. */
const TW = 1024,
  TH = 512;
let tex: Uint8ClampedArray | null = null;
function vnoise(x: number, y: number) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    xf = x - xi,
    yf = y - yi;
  const h = (a: number, b: number) => hash(a * 57.3 + b * 131.9);
  const sx = xf * xf * (3 - 2 * xf),
    sy = yf * yf * (3 - 2 * yf);
  return mix(mix(h(xi, yi), h(xi + 1, yi), sx), mix(h(xi, yi + 1), h(xi + 1, yi + 1), sx), sy);
}
function buildSunTex(front: HTMLCanvasElement, back: HTMLCanvasElement) {
  const read = (src: HTMLCanvasElement) => {
    const d = src.getContext('2d')!.getImageData(0, 0, src.width, src.height).data,
      k = src.width / 2400;
    // mean colour of the inner disc
    const m = [0, 0, 0];
    let n = 0;
    for (let y = 700 * k; y < 1700 * k; y += 7 * k)
      for (let x = 700 * k; x < 1700 * k; x += 7 * k) {
        const q = (Math.round(y) * src.width + Math.round(x)) * 4;
        for (let o = 0; o < 3; o++) m[o] += d[q + o];
        n++;
      }
    return { d, w: src.width, k, m: m.map((v) => v / n) };
  };
  const F = read(front),
    Bk = read(back);
  tex = new Uint8ClampedArray(TW * TH * 4);
  for (let j = 0; j < TH; j++) {
    const lat = (0.5 - (j + 0.5) / TH) * Math.PI;
    for (let i = 0; i < TW; i++) {
      const lon0 = ((i + 0.5) / TW) * 2 * Math.PI - Math.PI;
      const isBack = Math.abs(lon0) > Math.PI / 2,
        S = isBack ? Bk : F,
        lon = isBack ? (lon0 > 0 ? lon0 - Math.PI : lon0 + Math.PI) : lon0;
      const mu = Math.cos(lat) * Math.cos(lon);
      const w0 = Math.min(1, Math.max(0, (mu - 0.06) / 0.4)),
        w = w0 * w0 * (3 - 2 * w0);
      const x1 = S.k * (1200 + 955 * Math.cos(lat) * Math.sin(lon)),
        y1 = S.k * (1200 - 955 * Math.sin(lat));
      const q1 = (Math.round(y1) * S.w + Math.round(x1)) * 4;
      // smooth mottling where SDO only sees the surface edge-on
      const u = lon0 * 9,
        v = lat * 9;
      const nz = 0.55 * vnoise(u, v) + 0.3 * vnoise(u * 2.3 + 7, v * 2.3) + 0.15 * vnoise(u * 5.1, v * 5.1 + 3);
      const dark = Math.abs(lat) > 1.1 ? 0.7 : 1;
      const q = (j * TW + i) * 4;
      for (let o = 0; o < 3; o++) tex[q + o] = w * S.d[q1 + o] + (1 - w) * S.m[o] * (0.55 + 0.9 * nz) * dark;
      tex[q + 3] = 255;
    }
  }
}
const ballCv = document.createElement('canvas');
/** The textured solar globe seen from latitude B; texture longitude = view longitude − spin. */
function texBall(cx: number, cy: number, r: number, B: number, spin: number) {
  if (!tex || r < 2) return;
  const R = Math.ceil(r) + 1,
    size = 2 * R;
  if (ballCv.width < size || ballCv.height < size) {
    ballCv.width = Math.max(ballCv.width, size);
    ballCv.height = Math.max(ballCv.height, size);
  }
  const bx = ballCv.getContext('2d')!;
  const img = bx.createImageData(size, size),
    d = img.data;
  const cb = Math.cos(B),
    sb = Math.sin(B);
  for (let py = 0; py < size; py++) {
    const Y = (R - py - 0.5) / r;
    for (let px = 0; px < size; px++) {
      const X = (px + 0.5 - R) / r,
        rr = X * X + Y * Y;
      if (rr > 1.0) continue;
      const Z = Math.sqrt(1 - rr);
      const sl = cb * Y + sb * Z,
        lat = Math.asin(Math.max(-1, Math.min(1, sl)));
      let lon = Math.atan2(X, -sb * Y + cb * Z) - spin;
      lon = (((lon + Math.PI) / tau) % 1 + 1) % 1;
      const ti = Math.min(TW - 1, Math.floor(lon * TW)),
        tj = Math.min(TH - 1, Math.floor((0.5 - lat / Math.PI) * TH));
      const q = (tj * TW + ti) * 4,
        o = (py * size + px) * 4;
      const edge = Math.min(1, (1 - Math.sqrt(rr)) * r);
      d[o] = tex[q];
      d[o + 1] = tex[q + 1];
      d[o + 2] = tex[q + 2];
      d[o + 3] = 255 * edge;
    }
  }
  bx.clearRect(0, 0, ballCv.width, ballCv.height);
  bx.putImageData(img, 0, 0);
  c.drawImage(ballCv, 0, 0, size, size, cx - R, cy - R, size, size);
}
type Patch = { lat: number; lon: number; s: number; col: string; a?: number };
/** The Sun as a graded, glowing sphere seen from latitude B, with an optional grid and surface patches. */
function sunBall(cx: number, cy: number, r: number, B: number, o: { spin?: number; grid?: number; patches?: Patch[]; poles?: number; equator?: number; glow?: number; roll?: number; tex?: boolean } = {}) {
  if (o.roll) {
    c.save();
    c.translate(cx, cy);
    c.rotate(o.roll);
    sunBall(0, 0, r, B, { ...o, roll: 0 });
    c.restore();
    return;
  }
  const spin = o.spin ?? 0;
  lensGlow(cx, cy, r * 2.1, '#f0878f', 0.3 * (o.glow ?? 1));
  lensGlow(cx, cy, r * 1.35, '#ffe1cf', 0.3 * (o.glow ?? 1));
  if (o.tex) texBall(cx, cy, r, B, spin);
  else {
    // schematic Sun: a plain warm disc, so drawn globes never pass for imagery
    const pg = c.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.1, cx, cy, r);
    pg.addColorStop(0, '#fff4ea');
    pg.addColorStop(0.55, '#ffd9a8');
    pg.addColorStop(1, '#f0878f');
    c.fillStyle = pg;
    c.beginPath();
    c.arc(cx, cy, r, 0, tau);
    c.fill();
  }
  // limb darkening, so the ball reads as a sphere
  const ld = c.createRadialGradient(cx, cy, r * 0.55, cx, cy, r);
  ld.addColorStop(0, '#0d0a1e00');
  ld.addColorStop(1, '#0d0a1e66');
  c.fillStyle = ld;
  c.beginPath();
  c.arc(cx, cy, r, 0, tau);
  c.fill();
  const ga = o.grid ?? 0;
  if (ga > 0.01) {
    c.save();
    c.globalAlpha *= ga;
    for (let la = -60; la <= 60; la += 30) curveOn(cx, cy, r, B, (u) => [la * D, u * tau], la === 0 ? '#ffe1cfcc' : '#ffe1cf66', la === 0 ? 2 : 1.2, 120);
    for (let lo = 0; lo < 360; lo += 30) curveOn(cx, cy, r, B, (u) => [(-90 + 180 * u) * D, lo * D + spin], '#ffe1cf55', 1, 60);
    c.restore();
  }
  if ((o.equator ?? 0) > 0.01) {
    c.save();
    c.globalAlpha *= o.equator!;
    curveOn(cx, cy, r, B, (u) => [0, u * tau], '#ffe1cf', 3, 160);
    c.restore();
  }
  for (const q of o.patches ?? []) {
    const [x, y, z] = proj(cx, cy, r, B, q.lat, q.lon + spin);
    if (z <= 0.02) continue;
    const ang = Math.atan2(y - cy, x - cx),
      rad = Math.hypot(x - cx, y - cy) / r;
    c.save();
    c.globalAlpha *= (q.a ?? 1) * clamp(z * 4);
    c.translate(x, y);
    c.rotate(ang);
    c.fillStyle = q.col;
    c.beginPath();
    c.ellipse(0, 0, Math.max(0.6, q.s * r * Math.sqrt(Math.max(0, 1 - rad * rad))), q.s * r, 0, 0, tau);
    c.fill();
    c.restore();
  }
  if ((o.poles ?? 0) > 0.01)
    for (const s of [1, -1]) {
      const [x, y, z] = proj(cx, cy, r, B, s * 89.9 * D, 0);
      c.save();
      c.globalAlpha *= o.poles! * (z > -0.05 ? 1 : 0.35);
      c.strokeStyle = '#fff4ea';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(x, y, 12, 0, tau);
      c.stroke();
      c.restore();
    }
}
/** A polar cap made of many small patches, so foreshortening comes for free. */
function capPatches(sign: number, col: string, from = 62, a = 1, seed = 1, mixCol?: string, mixF = 0): Patch[] {
  const out: Patch[] = [];
  const n = Math.round(150 * (1 - from / 95));
  for (let i = 0; i < n; i++) {
    const h1 = hash(i * 3.1 + seed * 17.3),
      h2 = hash(i * 7.7 + seed * 5.1),
      h3 = hash(i * 1.9 + seed * 11.7);
    // uniform on the cap's surface
    const la = Math.asin(mix(Math.sin(from * D), 1, h1));
    out.push({ lat: sign * la, lon: h2 * tau, s: 0.014 + 0.026 * h3 * h3, col: mixCol && h3 < mixF ? mixCol : col, a: a * (0.45 + 0.5 * h1) });
  }
  return out;
}
/** The viewing-latitude gauge: where the observer sits above or below the Sun's equator. */
function latGauge(x: number, y: number, R: number, B: number, a = 1, value?: string, valueCol = ink) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = grad(x - 20, y - R, 40, 2 * R, ['#1e1838cc', '#2e1d2dcc']);
  c.beginPath();
  c.arc(x, y, R + 26, -Math.PI / 2, Math.PI / 2);
  c.closePath();
  c.fill();
  c.strokeStyle = '#c9b9dd88';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, R, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  // the band every Earth-bound view is stuck in
  c.strokeStyle = '#f0878f';
  c.lineWidth = 7;
  c.beginPath();
  c.arc(x, y, R, -7.25 * D, 7.25 * D);
  c.stroke();
  for (const d of [-90, -60, -30, 0, 30, 60, 90]) {
    const u = -d * D;
    line([[x + Math.cos(u) * (R - 8), y + Math.sin(u) * (R - 8)], [x + Math.cos(u) * (R + 8), y + Math.sin(u) * (R + 8)]], '#c9b9dd', 2);
  }
  const u = -B;
  line([[x, y], [x + Math.cos(u) * (R + 4), y + Math.sin(u) * (R + 4)]], '#fff4ea', 3);
  lensGlow(x + Math.cos(u) * R, y + Math.sin(u) * R, 30, '#ffe1cf', 0.8);
  dot(x + Math.cos(u) * R, y + Math.sin(u) * R, 6, '#fff4ea');
  dot(x, y, 5, '#ffd9a8');
  c.restore();
  label('N pole', x + 8, y - R - 14, a, 18, muted, 'left');
  label('S pole', x + 8, y + R + 34, a, 18, muted, 'left');
  if (value) label(value, x + R + 40, y + 12, a, 40, valueCol, 'left', 'title');
  label('maximum', x + R + 42, y + 44, a, 18, muted, 'left');
  label('viewing latitude', x + R + 42, y + 66, a, 18, muted, 'left');
}
let ringPart: 'both' | 'front' = 'both';
/** Redraw only the near halves of rings, after the Sun, so orbits pass in front of it. */
function onlyFront(f: () => void) {
  ringPart = 'front';
  f();
  ringPart = 'both';
}
/** A ring in 3D: radius R, inclined by `inc` about the x axis, seen from elevation `el`. */
function ring3(cx: number, cy: number, R: number, inc: number, el: number, col: string, w = 2, front = 1, back = 0.35, dash?: number[]) {
  const pts = (side: number) => {
    const out: [number, number][] = [];
    for (let i = 0; i <= 120; i++) {
      const th = (i / 120) * tau,
        x = R * Math.cos(th) * Math.cos(inc),
        y = R * Math.sin(th),
        z = R * Math.cos(th) * Math.sin(inc);
      const depth = y * Math.cos(el) - z * Math.sin(el);
      if (Math.sign(depth || 1) === side) out.push([cx + x, cy - (z * Math.cos(el) + y * Math.sin(el))]);
      else out.push([NaN, NaN]);
    }
    return out;
  };
  for (const [side, al] of [[1, back], [-1, front]] as const) {
    if (ringPart === 'front' && side === 1) continue;
    c.save();
    c.globalAlpha *= al;
    if (dash) c.setLineDash(dash);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    let pen = false;
    for (const [x, y] of pts(side)) {
      if (Number.isNaN(x)) pen = false;
      else {
        pen ? c.lineTo(x, y) : c.moveTo(x, y);
        pen = true;
      }
    }
    c.stroke();
    c.restore();
  }
}
function onRing(cx: number, cy: number, R: number, inc: number, el: number, th: number) {
  const x = R * Math.cos(th) * Math.cos(inc),
    y = R * Math.sin(th),
    z = R * Math.cos(th) * Math.sin(inc);
  return [cx + x, cy - (z * Math.cos(el) + y * Math.sin(el)), y * Math.cos(el) - z * Math.sin(el)];
}
/** A small spacecraft: body, two panels, a dish. */
function craft(x: number, y: number, s = 1, rot = 0, a = 1, shield = false) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  lensGlow(0, 0, 46, '#a99cf0', 0.4);
  c.fillStyle = grad(-34, -6, 68, 12, ['#6d5fc4', '#c9b9dd', '#6d5fc4']);
  c.fillRect(-40, -4, 26, 8);
  c.fillRect(14, -4, 26, 8);
  c.fillStyle = grad(-10, -10, 20, 20, ['#fff4ea', '#c9b9dd', '#3b3c9a']);
  c.fillRect(-10, -10, 20, 20);
  if (shield) {
    c.fillStyle = '#ffe1cf';
    c.fillRect(-12, -14, 24, 4);
  } else {
    c.fillStyle = grad(-9, 10, 18, 8, ['#fff4ea', '#a99cf0']);
    c.beginPath();
    c.ellipse(0, 14, 10, 4, 0, 0, tau);
    c.fill();
  }
  c.restore();
}
function planetDot(x: number, y: number, r: number, cols: string[], a = 1) {
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 3, cols[1], 0.4);
  sphere(x, y, r, cols);
  c.restore();
}
const venusCols = ['#fff4ea', '#ffd9c9', '#c46d65', '#2e1d2d'],
  earthCols = ['#e9f3ff', '#9fb8f0', '#3b3c9a', '#0d1a33'],
  jupiterCols = ['#fff4ea', '#e8c9b0', '#873f40', '#2e1d2d'];
/** SILSO 13-month smoothed sunspot number between two years, drawn up to `prog`. */
function snCurve(x0: number, y0: number, x1: number, y1: number, ya: number, yb: number, top: number, prog: number, col = blush, w = 3) {
  const X = (yr: number) => mix(x0, x1, (yr - ya) / (yb - ya)),
    Y = (v: number) => mix(y1, y0, v / top);
  const pts = SN.filter(([yr]) => yr >= ya && yr <= yb && yr <= ya + (yb - ya) * prog).map(([yr, v]) => [X(yr), Y(v)] as [number, number]);
  if (pts.length > 1) {
    c.save();
    c.fillStyle = grad(0, y0, 0, y1 - y0, ['#f0878f55', '#f0878f00']);
    c.beginPath();
    c.moveTo(pts[0][0], y1);
    pts.forEach(([x, y]) => c.lineTo(x, y));
    c.lineTo(pts.at(-1)![0], y1);
    c.fill();
    c.restore();
    line(pts, col, w);
    const [lx, ly] = pts.at(-1)!;
    if (prog < 1) {
      lensGlow(lx, ly, 26, '#ffe1cf', 0.8);
      dot(lx, ly, 4, '#fff4ea');
    }
  }
  return { X, Y };
}
function snAxes(x0: number, y0: number, x1: number, y1: number, ya: number, yb: number, step: number, a = 1) {
  line([[x0, y1], [x1, y1]], '#c9b9dd99', 2.2);
  for (let yr = Math.ceil(ya / step) * step; yr <= yb; yr += step) {
    const x = mix(x0, x1, (yr - ya) / (yb - ya));
    line([[x, y1], [x, y1 + 9]], '#c9b9dd99', 2);
    label(String(yr), x, y1 + 36, a, 19, muted, 'center');
  }
  label('sunspot number (13-month smoothed) · NOAA SWPC', x1, y1 + 70, a * 0.9, 18, muted, 'right');
}
function sidePhoto(key: string, title: string, sub: string, o: { x?: number; w?: number; h?: number; fx?: number; fy?: number; z?: number; rate?: number; left?: boolean } = {}) {
  return (t: number, g: number) => {
    dusk(g, 0.45);
    stars(g, 70, 23, 0.4);
    const w = o.w ?? 600,
      h = o.h ?? 640,
      x = o.x ?? (o.left ? 380 : 880);
    framed(P[key], x, 360, w, h, (o.z ?? 1.02) + (o.rate ?? 0.015) * t, o.fx ?? 0.5, o.fy ?? 0.5);
    const tx = o.left ? 740 : 104;
    label(title, tx, 520, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
    label(sub, tx + 2, 568, ease(t, 0.8, 1.7), 20, muted);
  };
}
function full(key: string, z: number, rate: number, fx: number, fy: number, t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P[key], W / 2, H / 2, W + 80, H + 80, z + rate * t, fx, fy);
}
let softCv: HTMLCanvasElement | null = null;
/** Like framed(), but the photo dissolves into the background on all sides: no box edge. */
function soft(img: HTMLCanvasElement, cx: number, cy: number, w: number, h: number, zoom: number, fx = 0.5, fy = 0.5) {
  const O = 80;
  if (!softCv) {
    softCv = document.createElement('canvas');
    softCv.width = W + 2 * O;
    softCv.height = H + 2 * O;
  }
  const x = softCv.getContext('2d')!;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'source-over';
  x.clearRect(0, 0, softCv.width, softCv.height);
  const s = Math.max(w / img.width, h / img.height) * zoom,
    iw = img.width * s,
    ih = img.height * s;
  const ix = Math.min(cx - w / 2, Math.max(cx + w / 2 - iw, cx - fx * iw)),
    iy = Math.min(cy - h / 2, Math.max(cy + h / 2 - ih, cy - fy * ih));
  x.save();
  x.beginPath();
  x.rect(cx - w / 2 + O, cy - h / 2 + O, w, h);
  x.clip();
  x.drawImage(img, ix + O, iy + O, iw, ih);
  x.restore();
  x.globalCompositeOperation = 'destination-in';
  x.translate(cx + O, cy + O);
  x.scale(w / 2, h / 2);
  const m = x.createRadialGradient(0, 0, 0, 0, 0, 1);
  m.addColorStop(0, '#000');
  m.addColorStop(0.58, '#000');
  m.addColorStop(0.8, '#00000099');
  m.addColorStop(1, '#0000');
  x.fillStyle = m;
  x.fillRect(-1.5, -1.5, 3, 3);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'source-over';
  c.drawImage(softCv, -O, -O);
}
function seqLabels(t: number, items: [string, string, string?][], x: number, y: number, size: number, align: CanvasTextAlign) {
  const at = items.map(([ph]) => (ph ? phraseAt(ph) : 0));
  items.forEach(([, s, col], i) => {
    if (at[i] > 1e3) return;
    const next = at.slice(i + 1).find((v) => v < 1e3);
    const a = (i === 0 && !items[0][0] ? ease(t, 0.2, 0.9) : ease(t, at[i] - 0.05, at[i] + 0.4)) * (next === undefined ? 1 : 1 - ease(t, next - 0.35, next - 0.08));
    label(s, x, y, a, size, col ?? ink, align);
  });
}
function ringAt(x: number, y: number, r: number, a: number, col = '#fff4ea', w = 3) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.arc(x, y, r * (0.9 + 0.1 * a), 0, tau);
  c.stroke();
  c.restore();
}
/** A measured number: chartreuse only while it is being spoken, then it settles to ink. */
function num(s: string, x: number, y: number, a: number, size: number, align: CanvasTextAlign, t: number, phrase: string, hold = 3.5) {
  const t0 = phraseAt(phrase),
    k = clamp((t - t0 + 0.2) / 0.3) * (1 - clamp((t - t0 - hold) / 0.8));
  label(s, x, y, a * (1 - k), size, ink, align, 'title');
  label(s, x, y, a * k, size, lime, align, 'title');
}
function note(s: string, a: number, y = 600, right = false) {
  label(s, right ? 1176 : 104, y, a, 18, muted, right ? 'right' : 'left', 'caps');
}

// ── 01 The view nobody had ───────────────────────────────────────────────

const ARCHIVE: [string, string][] = [
  ['galileoA', 'Galileo · 1612'],
  ['scheinerA', 'Scheiner · 1625'],
  ['fizeau', 'first photograph · 1845'],
  ['oct171', 'SDO · 2024'],
  ['phiVis', 'Solar Orbiter · 2023'],
  ['may304', 'SDO · 2024'],
];
const ARCHIVE2: [string, string][] = [
  ['galileoB', 'Galileo · 1612'],
  ['scheinerB', 'Scheiner · 1630'],
  ['fizeau', '1845'],
  ['spots', 'SDO · 2024'],
  ['may171', 'SDO · 2024'],
  ['oct193', 'SDO · 2024'],
];
function archiveGrid(t: number, g: number, o: { collapse?: number; eq?: number; set?: [string, string][]; rims?: number } = {}) {
  night(g, 60, 9);
  const col = 3,
    w = 300,
    gap = 34;
  (o.set ?? ARCHIVE).forEach(([k, lab], i) => {
    const a = ease(t, 0.2 + i * 0.35, 0.9 + i * 0.35);
    if (a <= 0.01) return;
    const cx0 = 640 + ((i % col) - 1) * (w + gap),
      cy0 = 210 + Math.floor(i / col) * (w * 0.86 + 30);
    const k2 = o.collapse ?? 0,
      cx = mix(cx0, 640, k2),
      cy = mix(cy0, 360, k2);
    c.save();
    c.globalAlpha = a * (1 - 0.6 * k2);
    framed(P[k], cx, cy, w * 0.86, w * 0.86, 1.0 + 0.01 * t, 0.5, 0.5);
    c.restore();
    // every one of them is seen from near the equator: the equator runs straight across
    const ea = (o.eq ?? 0) * a * (1 - k2);
    if (ea > 0.01) {
      c.save();
      c.globalAlpha = ea;
      c.strokeStyle = '#ffe1cf';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(cx, cy + 3, w * 0.36, 6, 0, 0, tau);
      c.stroke();
      c.strokeStyle = '#f0878f';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(cx, cy, w * 0.37, Math.PI * 0.38, Math.PI * 0.62);
      c.stroke();
      c.restore();
    }
    // the poles: always on the rim
    const ra = (o.rims ?? 0) * a * (k === 'scheinerB' || k === 'scheinerA' ? 0 : 1);
    if (ra > 0.01) {
      c.save();
      c.globalAlpha = ra;
      c.strokeStyle = '#f0878f';
      c.lineWidth = 4;
      for (const s0 of [-1, 1]) {
        c.beginPath();
        c.arc(cx, cy, w * 0.37, s0 * Math.PI / 2 - 0.45, s0 * Math.PI / 2 + 0.45);
        c.stroke();
      }
      c.restore();
    }
    label(lab, cx, cy + w * 0.43 + 24, a * (1 - k2), 18, muted, 'center');
  });
}
function archive(t: number, g: number) {
  archiveGrid(t, g, { eq: on(t, 'close to its equator', 1) });
  label('every view: within about 7° of the equator', 640, 70 + 30, on(t, 'same angle', 1), 24, ink, 'center');
}
function rimSliver(t: number) {
  full('minSouth', 1.04, 0.02, 0.5, 0.6, t);
  scrim(200);
  const k = on(t, 'edgeon', 1.2);
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = '#ffe1cf';
  c.lineWidth = 4;
  c.setLineDash([10, 8]);
  c.beginPath();
  c.ellipse(640, 120, 520, 330, 0, Math.PI * 0.32, Math.PI * 0.68);
  c.stroke();
  c.restore();
  arrow(640, 610, 640, 470, '#fff4ea', 3 * k);
  label('south pole: only ever seen edge-on, on the rim', 640, 560, k, 24, ink, 'center');
  label('SDO/AIA, 15 Dec 2019 · NASA', 104, 670, ease(t, 0.5, 1.5), 18, muted);
}
function planePlanets(cx: number, cy: number, s: number, el: number, g: number, a = 1) {
  const orbits: [number, string[], number, number][] = [
    [0.55, ['#fff4ea', '#c9b9dd', '#6d5fc4', '#1e1838'], 5, 4.1],
    [0.8, venusCols, 7, 1.6],
    [1.05, earthCols, 7.5, 1],
    [1.38, ['#fff4ea', '#f0878f', '#873f40', '#2e1d2d'], 6, 0.53],
  ];
  for (const [R, cols, r, w] of orbits) {
    ring3(cx, cy, R * s, 0, el, '#c9b9dd', 1.6, a * 0.8, a * 0.35);
    const th = g * 0.25 * w + R * 4;
    const [x, y, z] = onRing(cx, cy, R * s, 0, el, th);
    if (ringPart !== 'front' || z < 0) planetDot(x, y, r, cols, a * (z > 0 ? 0.7 : 1));
  }
}
function climbTease(t: number, g: number) {
  night(g, 80, 13);
  const cx = 640,
    cy = 420,
    el = 0.22;
  planePlanets(cx, cy, 330, el, g);
  sunBall(cx, cy, 70, 0.05, { spin: g * 0.05 });
  onlyFront(() => planePlanets(cx, cy, 330, el, g));
  // a climb out of the plane: a path rising over the Sun's pole
  const k = ease(t, 0.6, 4.5);
  const pts = path((u) => [mix(cx + 340, cx, u) + 120 * Math.sin(u * Math.PI), mix(cy + 30, cy - 260, u)], 80).slice(0, Math.floor(80 * k) + 1);
  c.setLineDash([8, 10]);
  line(pts, '#ffe1cfcc', 2.5);
  c.setLineDash([]);
  const [hx, hy] = pts.at(-1)!;
  craft(hx, hy, 1.2, 0, 1);
  label('out of the plane of the planets', 640, 110, ease(t, 0.5, 1.4), 26, ink, 'center');
  label('the first one there: blind', hx + 60, hy + 8, on(t, 'was blind', 0.8), 22, coral, 'left');
  note('schematic', 1, 636);
}
function promise(t: number, g: number) {
  // Three fast, full-frame flash-forwards: the first look, both signs at one pole, the climb.
  const at = (ph: string, fb: number) => {
    const x = phraseAt(ph);
    return x > 1e3 ? fb : x - 0.2;
  };
  const s1 = at('both magnetic signs', 2.6),
    s2 = at('much higher', 5.0);
  const k1 = ease(t, s1, s1 + 0.25),
    k2 = ease(t, s2, s2 + 0.25);
  full('soloSun', 1.06, 0.06, 0.5, 0.5, t);
  if (k1 > 0) {
    c.save();
    c.globalAlpha = k1;
    full('phiMag', 1.0 + 0.05 * (t - s1), 0, 0.53, 0.66, t);
    const [px, py] = framedPoint(P.phiMag, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.05 * (t - s1), 0.53, 0.66, 0.53, 0.69);
    ringAt(px - 60, py - 40, 38, ease(t, s1 + 0.2, s1 + 0.5), '#f0878f', 4);
    ringAt(px + 70, py - 20, 38, ease(t, s1 + 0.4, s1 + 0.7), '#9ea6ff', 4);
    c.restore();
  }
  if (k2 > 0) {
    c.save();
    c.globalAlpha = k2;
    night(g, 80, 13);
    const tt = t - s2;
    staircase(t, g, mix(7, 33, ease(tt, 0.1, 1.4)) * D, {});
    c.restore();
  }
  scrim(200);
  label('how we finally looked', 104, 600, ease(t, 0.1, 0.4) * (1 - k1), 30, ink, 'left', 'title');
  label('one pole, both magnetic signs', 104, 600, k1 * (1 - k2), 30, ink, 'left', 'title');
  label('how much higher we are going', 104, 600, k2, 30, ink, 'left', 'title');
  label('Solar Orbiter · artist’s impression · ESA/ATG medialab', 104, 650, 1 - k1, 18, muted);
  label('Solar Orbiter PHI magnetic map, south pole, March 2025 · ESA & NASA/Solar Orbiter/PHI team', 104, 650, k1 * (1 - k2), 18, muted);
  label('schematic · tilt exaggerated ×2', 104, 650, k2, 18, muted, 'left', 'caps');
}
function rimMemory(t: number) {
  // a real magnetic map at the last minimum: the polar field, the cycle's memory, sits at the rim
  full('minMag', 1.12 + 0.04 * t, 0, 0.5, 0.2, t);
  scrim(200);
  label('the cycle’s memory: the polar field', 104, 600, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('SDO/HMI magnetogram, Dec 2019 · NASA', 104, 650, 1, 18, muted);
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.mosaic, 880, 360, 860, 820, 1.25 + 0.03 * t, 0.45, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 106, 270, ease(t, 0.2, 0.9), 20, muted, 'left', 'caps');
  label('The First Images', 104, 370, ease(t, 0.4, 1.3), 64, ink, 'left', 'title');
  label('of the Sun’s Poles', 104, 450, ease(t, 0.6, 1.5), 64, ink, 'left', 'title');
}

// ── 02 A star seen from one side ──────────────────────────────────────────
function eclipticPlane(t: number, g: number) {
  night(g, 90, 17);
  const cx = 640,
    cy = 380,
    el = 0.2 + 0.05 * ease(t, 0, 12);
  planePlanets(cx, cy, 420, el, g);
  const ka = on(t, 'suns equator is tilted', 1.2);
  // the Sun's equator, tilted 7.25° against the plane of the planets (drawn to scale)
  ring3(cx, cy, 200, 7.25 * D, el, '#ffe1cf', 3 * ka + 0.01, ka, ka * 0.4);
  sunBall(cx, cy, 120, el, { spin: g * 0.05, equator: ka, roll: -7.25 * D });
  onlyFront(() => {
    planePlanets(cx, cy, 420, el, g);
    ring3(cx, cy, 200, 7.25 * D, el, '#ffe1cf', 3 * ka + 0.01, ka, ka * 0.4);
  });
  label('the plane of the planets', 640, 104, ease(t, 0.6, 1.6), 26, ink, 'center');
  label('the Sun’s equator', 640 + 214, cy - 70, ka, 20, '#ffe1cf', 'left');
  num('7.25°', 640 + 214, cy - 28, on(t, 'about seven degrees', 1), 34, 'left', t, 'about seven degrees');
  label('tilted from the plane by', 640 + 176, cy - 92 + 120 + 30, ka * 0, 18, muted, 'left');
  note('schematic · orbits not to scale', 1, 636);
}
function viewFromEarth(t: number, g: number) {
  // A real full disc from Earth's side: both poles sit on the rim.
  const z = 1.0 + 0.012 * t;
  dusk(g, 0.3);
  soft(P.spots, 820, 360, 640, 640, z, 0.5, 0.5);
  const k = on(t, 'thin sliver', 1.2) || ease(t, 6, 7.5);
  latGauge(190, 360, 140, 7.25 * D, ease(t, 0.3, 1.2), '±7.25°');
  label('the view from Earth', 104, 120, ease(t, 0.2, 1), 28, ink, 'left');
  const [nx, ny] = framedPoint(P.spots, 820, 360, 640, 640, z, 0.5, 0.5, 0.5, 0.12),
    [sx, sy] = framedPoint(P.spots, 820, 360, 640, 640, z, 0.5, 0.5, 0.5, 0.88);
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = '#fff4ea';
  c.lineWidth = 3;
  for (const [x, y] of [[nx, ny], [sx, sy]]) {
    c.beginPath();
    c.ellipse(x, y, 120, 22, 0, 0, tau);
    c.stroke();
  }
  c.restore();
  label('poles: thin slivers at the edge', 1176, 96 + 10, k, 22, ink, 'right');
  label('SDO/HMI, 2024 · NASA', 1176, 636, ease(t, 0.5, 1.5), 18, muted, 'right');
}
function coinRim(t: number, g: number) {
  dusk(g, 0.4);
  // already turning on the first frame; face-on long enough for the words to read
  const ang = mix(Math.PI / 2 - 0.35 * Math.sin(Math.min(t, 1.2) * 1.3), 0.1 + 0.03 * Math.sin(t * 1.2), ease(t, 0, 2.6));
  const cx = 640,
    cy = 330,
    R = 220,
    face = Math.sin(ang),
    edge = Math.cos(ang);
  // the rim is a band on the side away from us; it shows as the face turns
  const rimW = 22 * edge;
  if (rimW > 0.5) {
    c.fillStyle = grad(cx - rimW, 0, 2 * rimW + R * face, 0, ['#873f40', '#ffd9a8', '#873f40']);
    c.beginPath();
    c.ellipse(cx + rimW, cy, Math.max(1, R * face), R, 0, 0, tau);
    c.rect(cx, cy - R, rimW, 2 * R);
    c.fill();
  }
  c.save();
  c.translate(cx, cy);
  c.scale(Math.max(0.04, face), 1);
  c.fillStyle = grad(-R, -R, 2 * R, 2 * R, ['#fff4ea', '#ffd9a8', '#c46d65', '#63374a']);
  c.beginPath();
  c.arc(0, 0, R, 0, tau);
  c.fill();
  c.fillStyle = '#63374a';
  c.font = '64px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('POLAR', 0, -10);
  c.fillText('FIELD', 0, 64);
  c.restore();
  lensGlow(cx, cy, 300, '#f0878f', 0.25);
  label('reading a coin from its rim', 640, 630, ease(t, 0.2, 1), 26, ink, 'center', 'italic');
  note('schematic', 1, 636, true);
}

// ── 03 The price of a new angle ───────────────────────────────────────────
function velocityTurn(t: number, g: number) {
  night(g, 80, 21);
  const cx = 440,
    cy = 440,
    el = 0.3;
  ring3(cx, cy, 380, 0, el, '#c9b9dd', 2.2);
  sunBall(cx, cy, 105, el, { spin: g * 0.05 });
  onlyFront(() => ring3(cx, cy, 380, 0, el, '#c9b9dd', 2.2));
  const th = -0.3;
  const [ex, ey] = onRing(cx, cy, 380, 0, el, th);
  planetDot(ex, ey, 12, earthCols);
  label('Earth', ex, ey + 44, 1, 20, muted, 'center');
  // velocity along the orbit, then turned out of the plane
  const v = 300,
    k1 = ease(t, 0.8, 2.2),
    turn = on(t, 'ninety degrees', 2.5);
  const dirX = Math.cos(0.08),
    dirY = -Math.sin(0.08);
  const ang = turn * (Math.PI / 2);
  const tx = ex + v * k1 * (dirX * Math.cos(ang)),
    ty = ey + v * k1 * (dirY * Math.cos(ang) - Math.sin(ang));
  arrow(ex, ey, tx, ty, '#ffe1cf', 5);
  if (turn > 0.02) {
    c.setLineDash([6, 8]);
    arrow(ex, ey, ex + v * dirX, ey + v * dirY, '#c9b9dd88', 2.5);
    c.setLineDash([]);
    c.strokeStyle = '#f0878f';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(ex, ey, 80, -0.08, -0.08 - ang, true);
    c.stroke();
    label('90°', ex + 80, ey - 70, turn, 34, coral, 'left', 'title');
  }
  num('29.8 km/s', ex + 140, ey + 50, on(t, 'almost thirty', 1), 36, 'left', t, 'almost thirty');
  label('sideways, in the plane', ex + 140, ey + 84, on(t, 'sideways', 1), 20, muted, 'left');
  label('to pass over a pole: turn it upward', 1180, 120, on(t, 'to fly over', 1), 24, ink, 'right');
  note('schematic', 1, 636);
}
function deltaV(t: number, g: number) {
  dusk(g, 0.3);
  const ox = 330,
    oy = 600,
    s = 14.5; // px per km/s
  const L = 29.8 * s;
  const a1 = ease(t, 0.2, 1),
    a2 = ease(t, 0.8, 1.6),
    a3 = on(t, 'change in velocity', 1.6);
  arrow(ox, oy, ox + L * a1, oy, '#c9b9dd', 6);
  arrow(ox, oy, ox, oy - L * a2, '#ffe1cf', 6);
  if (a3 > 0) arrow(ox + L, oy, ox + L * (1 - a3), oy - L * a3, coral, 7);
  // a right angle at the corner
  c.save();
  c.globalAlpha = a2;
  c.strokeStyle = '#ffe1cf88';
  c.lineWidth = 2;
  c.strokeRect(ox, oy - 26, 26, 26);
  c.restore();
  label('old velocity: 29.8 km/s', ox + L / 2, oy + 44, a1, 22, muted, 'center');
  label('new velocity:', ox - 20, oy - L / 2 - 14, a2, 22, muted, 'right');
  label('29.8 km/s', ox - 20, oy - L / 2 + 16, a2, 22, muted, 'right');
  label('Δv ≈ 42.1 km/s', ox + L / 2 + 40, oy - L / 2 - 40, a3, 52, coral, 'left', 'title');
  label('change in velocity, just to turn', ox + L / 2 + 44, oy - L / 2 + 2, a3, 22, ink, 'left');
  note('schematic · Δv = 29.8 × √2 ≈ 42.1 km/s', 1, 110, true);
}
function slingTease(t: number, g: number) {
  night(g, 90, 25);
  globe('jupiter', 760, 360, 170, { lon: g * 0.1, lat: 0.1 });
  const k = ease(t, 0, 1.8);
  const pts = path((u) => [mix(180, 1100, u), 560 - 420 * u * u + 0 * u], 90).slice(0, Math.floor(90 * k) + 1);
  line(pts, '#ffe1cf', 3);
  const [x, y] = pts.at(-1)!;
  craft(x, y, 1, -0.6);
  label('borrow a planet’s speed', 104, 120, ease(t, 0.2, 0.9), 28, ink, 'left');
  note('schematic', 1, 636);
}

// ── 04 A climber without eyes ─────────────────────────────────────────────
function ulyssesDeploy(t: number, g: number) {
  full('ulyssesDeploy', 1.04, 0.025, 0.5, 0.5, t);
  scrim(220);
  label('Ulysses leaves Space Shuttle Discovery', 104, 560, ease(t, 0.5, 1.4), 32, ink, 'left', 'title');
  label('6 October 1990 · STS-41 · NASA', 106, 600, ease(t, 1, 2), 20, muted);
  label('then: the long way round', 1180, 120, on(t, 'the long way', 1), 24, ink, 'right', 'italic');
  ringAt(640, 360, 120, ease(t, 1.2, 2.2) * (1 - on(t, 'the long way', 1)) , '#fff4ea', 2);
}
function ulyssesRoute(t: number, g: number) {
  night(g, 90, 29);
  const cx = 600,
    cy = 420,
    el = 0.3;
  ring3(cx, cy, 120, 0, el, '#9fb8f0', 2);
  ring3(cx, cy, 470, 0, el, '#e8c9b0', 2);
  sunBall(cx, cy, 46, el, { spin: g * 0.05 });
  onlyFront(() => {
    ring3(cx, cy, 120, 0, el, '#9fb8f0', 2);
    ring3(cx, cy, 470, 0, el, '#e8c9b0', 2);
  });
  const jth = 0.25;
  const [jx, jy] = onRing(cx, cy, 470, 0, el, jth);
  planetDot(jx, jy, 18, jupiterCols);
  label('Jupiter', jx + 26, jy + 46, 1, 20, muted, 'left');
  // leg 1: Earth → Jupiter, in the plane
  const k1 = ease(t, 0.3, 4);
  const [e0x, e0y] = onRing(cx, cy, 120, 0, el, 2.6);
  const leg1 = path((u) => {
    const r = mix(120, 470, u),
      th = mix(2.6 - tau, jth, u);
    const p = onRing(cx, cy, r, 0, el, th);
    return [p[0], p[1]];
  }, 80).slice(0, Math.floor(80 * k1) + 1);
  c.setLineDash([6, 8]);
  line(leg1, '#ffe1cfaa', 2.2);
  c.setLineDash([]);
  planetDot(e0x, e0y, 7, earthCols);
  // leg 2: flung out of the plane into a near-polar orbit
  const k2 = on(t, 'gravity flung it', 5);
  const polar = path((u) => {
    // Ulysses' solar orbit: aphelion out at Jupiter (5.4 AU), perihelion 1.34 AU, inclined 80° to the solar equator
    const rA = 470,
      rP = (470 * 1.34) / 5.4,
      a = (rA + rP) / 2,
      e = (rA - rP) / (rA + rP);
    const nu = u * tau * 0.98,
      r = (a * (1 - e * e)) / (1 - e * Math.cos(nu));
    const radial = r * Math.cos(nu),
      perp = r * Math.sin(nu);
    const x = radial * Math.cos(jth) - perp * Math.cos(80 * D) * Math.sin(jth),
      y = radial * Math.sin(jth) + perp * Math.cos(80 * D) * Math.cos(jth),
      z = perp * Math.sin(80 * D);
    return [cx + x, cy - (z * Math.cos(el) + y * Math.sin(el))];
  }, 160).slice(0, Math.floor(160 * k2) + 1);
  line(polar, '#f0878f', 3.2);
  if (k2 > 0.02) {
    const [ux, uy] = polar.at(-1)!;
    craft(ux, uy, 0.9);
  }
  label('Feb 1992', jx + 26, jy + 74, k2, 20, ink, 'left');
  num('80°', 180, 210, on(t, '80 degrees', 1), 64, 'left', t, '80 degrees');
  label('of solar latitude', 184, 250, on(t, '80 degrees', 1), 20, muted, 'left');
  label('a near-polar orbit around the Sun', cx, 120, k2, 24, ink, 'center');
  note('schematic · not to scale', 1, 600);
}
function ulyssesArt(t: number, g: number) {
  dusk(g, 0.45);
  stars(g, 90, 31, 0.4);
  soft(P.ulyssesArt, 860, 340, 600, 450, 1.02 + 0.01 * t, 0.5, 0.5);
  label('Ulysses · artist’s impression · ESA', 860, 610, 1 - ease(t, 7, 7.6), 18, muted, 'center');
  label('First over both poles', 104, 300, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('south 1994 · north 1995', 106, 344, ease(t, 0.8, 1.6), 22, muted);
  const k = on(t, 'no camera', 0.8);
  label('no camera', 104, 470, k, 56, coral, 'left', 'title');
  if (k > 0) {
    c.save();
    c.globalAlpha = k;
    c.strokeStyle = coral;
    c.lineWidth = 4;
    c.strokeRect(470, 412, 80, 54);
    c.beginPath();
    c.arc(510, 439, 16, 0, tau);
    c.stroke();
    line([[460, 480], [560, 400]], coral, 5);
    c.restore();
  }
}

// ── 05 What Ulysses felt ──────────────────────────────────────────────────
function windDial(t: number, g: number) {
  // Ulysses' first orbit near solar minimum: slow wind near the equator, fast wind over the poles.
  // Schematic: two speeds as arrows, lengths to scale (after McComas et al.); no measured samples drawn.
  night(g, 70, 19);
  const cx = 440,
    cy = 370,
    R0 = 46,
    kv = 0.31; // px per km/s
  const kr = ease(t, 0.2, 1);
  for (const v of [400, 800]) {
    c.save();
    c.globalAlpha = kr;
    c.strokeStyle = '#c9b9dd44';
    c.lineWidth = 1.4;
    c.setLineDash([4, 6]);
    c.beginPath();
    c.arc(cx, cy, R0 + v * kv, 0, tau);
    c.stroke();
    c.setLineDash([]);
    c.restore();
    const rr = R0 + v * kv;
    label(v + ' km/s', cx + rr * Math.cos(-28 * D) + 6, cy - rr * Math.sin(-28 * D) + 18, kr, 18, muted, 'left');
  }
  line([[cx - 300, cy], [cx + 300, cy]], '#c9b9dd55', 1.4);
  label('equator', cx - 296, cy - 10, kr, 18, muted, 'left');
  lensGlow(cx, cy, 80, '#ffd9a8', 0.8);
  dot(cx, cy, 16, '#fff4ea');
  const k1 = Math.max(on(t, 'slow and gusty', 1), ease(t, 0.6, 1.6)),
    k2 = on(t, 'fast and steady', 1);
  // wind arrows: slow ones fan out near the equator, fast ones over both poles; dots stream along them
  const rays: [number, number, number][] = [];
  for (const la of [-14, 0, 14]) for (const side of [1, -1]) rays.push([la, side, 350]);
  for (const la of [40, 58, 76]) for (const side of [1, -1]) for (const hemi of [1, -1]) rays.push([hemi * la, side, 750]);
  rays.forEach(([la, side, v], i) => {
    const k = v > 500 ? k2 : k1;
    if (k <= 0.01) return;
    const th = la * D,
      dx = side * Math.cos(th),
      dy = -Math.sin(th),
      r1 = R0 + 4,
      r2 = R0 + v * kv * k;
    const col = la > 0 || (la === 0 && side > 0) ? '#f0878f' : '#9ea6ff';
    arrow(cx + dx * r1, cy + dy * r1, cx + dx * r2, cy + dy * r2, col, 3.4 * k);
    for (let j = 0; j < 3; j++) {
      const u = (g * (v / 900) + j / 3 + i * 0.13) % 1,
        rr = mix(r1, r2 - 14, u);
      dot(cx + dx * rr, cy + dy * rr, 2.6 * k, '#fff4ea');
    }
  });
  label('slow, near the equator', 850, 380, k1, 24, ink, 'left');
  num('≈ 350 km/s', 850, 424, on(t, 'around 350', 1), 40, 'left', t, 'around 350');
  label('fast, over the poles', 850, 170, k2, 24, ink, 'left');
  num('≈ 750 km/s', 850, 216, on(t, 'about 750', 1), 40, 'left', t, 'about 750');
  const kc = ease(t, 1.2, 2.2);
  label('Ulysses, first orbit, 1992–97', 850, 548, kc, 20, ink, 'left');
  label('arrow length = typical speed', 850, 580, kc, 18, muted, 'left');
  label('speeds after McComas et al.', 850, 610, kc, 18, muted, 'left');
  note('schematic', kc, 636, true);
}
function coronalHole(t: number) {
  full('min171', 1.25, 0.03, 0.5, 0.86, t);
  scrim(200);
  const k = ease(t, 0.6, 1.6);
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = '#fff4ea';
  c.lineWidth = 3;
  c.setLineDash([10, 8]);
  c.beginPath();
  c.ellipse(640, 600, 360, 120, 0, Math.PI, tau);
  c.stroke();
  c.restore();
  label('coronal hole: the dark cap over the pole', 640, 410, k, 26, ink, 'center');
  label('the source of the fast wind', 640, 446, on(t, 'coronal holes', 1), 20, muted, 'center');
  label('SDO/AIA 171 Å, 15 Dec 2019, solar minimum · NASA', 104, 670, ease(t, 0.5, 1.5), 18, muted);
}

// ── 06 Three passes in the dark ───────────────────────────────────────────
function ulyssesTimeline(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 140,
    x1 = 1140,
    y0 = 150,
    y1 = 520;
  snAxes(x0, y0, x1, y1, 1990, 2010, 5);
  const { X } = snCurve(x0, y0, x1, y1, 1990, 2010, 220, ease(t, 0.2, 16));
  const passes: [number, number, string, string][] = [
    [1994.2, 1995.9, 'first pair', 'ulysses kept'],
    [2000.4, 2001.9, 'second pair', 'its second pair'],
    [2006.9, 2008.2, 'third pair', 'on its third'],
  ];
  passes.forEach(([a, b, lab, ph], i) => {
    const k = on(t, ph, 1) || (i === 0 ? ease(t, 0.5, 1.5) : 0);
    if (k <= 0) return;
    c.save();
    c.globalAlpha = k;
    c.fillStyle = grad(0, y0, 0, y1 - y0, ['#a99cf000', '#a99cf055', '#a99cf000']);
    c.fillRect(X(a), y0, X(b) - X(a), y1 - y0);
    c.restore();
    label(lab, (X(a) + X(b)) / 2, y0 + 34, k, 18, lilac, 'center', 'caps');
    label('polar passes', (X(a) + X(b)) / 2, y0 + 58, k, 18, muted, 'center');
  });
  // the whole mission, and the polar orbit inside it
  const km = ease(t, 0.8, 1.8) * (1 - on(t, 'its second pair', 1));
  const kp2 = on(t, 'seventeen of them', 1) * (1 - on(t, 'its second pair', 1));
  c.save();
  c.globalAlpha = km;
  line([[X(1990.77), y0 - 40], [X(2009.5), y0 - 40]], '#ffe1cf', 2.5);
  c.globalAlpha = kp2;
  line([[X(1992.1), y0 - 14], [X(2009.5), y0 - 14]], '#f0878f', 4);
  c.restore();
  label('mission: more than 18 years', X(1990.77), y0 - 52, km, 22, ink, 'left');
  label('over the poles: ≈ 17 years', X(2009.5), y0 - 52, kp2, 22, coral, 'right');
  label('near maximum: fast and slow wind mixed everywhere', 640, 92, on(t, 'were mixed', 1) * (1 - on(t, 'on its third', 1)), 22, ink, 'center');
  const kp = on(t, 'pressure twenty', 1);
  num('−20%', X(2007.5), 300, kp, 40, 'center', t, 'pressure twenty');
  label('solar wind pressure', X(2007.5), 254, kp, 20, ink, 'center');
  label('vs the 1990s', X(2007.5), 334, kp, 18, muted, 'center');
}
function ulyssesEnd(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 90, 33, 0.3);
  c.save();
  c.globalAlpha = 0.6 + 0.4 * (1 - ease(t, 2, 6));
  soft(P.ulyssesArt, 860, 340, 600, 450, 1.06 + 0.01 * t, 0.45, 0.5);
  c.restore();
  label('Ulysses · artist’s impression · ESA', 860, 610, 1, 18, muted, 'center');
  label('1990 – 2009', 104, 300, ease(t, 0.3, 1.2), 48, ink, 'left', 'title');
  label('mission ended June 2009', 106, 346, ease(t, 0.6, 1.5), 22, muted);
  label('felt the poles', 104, 460, on(t, 'felt the poles', 0.8), 36, ink, 'left', 'title');
  label('never saw them', 104, 512, on(t, 'never once seen', 0.8), 36, coral, 'left', 'title');
}

// ── 07 Why the poles keep the score ───────────────────────────────────────
function cycleCurve(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 120,
    x1 = 1160,
    y0 = 160,
    y1 = 540;
  snAxes(x0, y0, x1, y1, 1986, 2027, 5);
  const { X, Y } = snCurve(x0, y0, x1, y1, 1986, 2027, 230, ease(t, 0.2, 5));
  const k = on(t, '11 years', 1);
  const peaks = [1989.9, 2001.9, 2014.3, 2024.8];
  peaks.slice(0, 3).forEach((p, i) => {
    const a = k * ease(t, cue11() + i * 0.3, cue11() + 0.8 + i * 0.3);
    if (a <= 0) return;
    const xa = X(p),
      xb = X(peaks[i + 1]);
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = '#ffe1cf';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(xa, Y(200));
    c.quadraticCurveTo((xa + xb) / 2, Y(245), xb, Y(200));
    c.stroke();
    c.restore();
    label('≈ 11 yr', (xa + xb) / 2, Y(232), a, 20, ink, 'center');
  });
}
const cue11 = () => phraseAt('11 years');
function barMagnet(t: number, g: number) {
  dusk(g, 0.3);
  soft(P.minMag, 330, 350, 500, 560, 1.05 + 0.01 * t, 0.5, 0.5);
  label('SDO/HMI magnetogram, Dec 2019 · NASA', 330, 660, 1, 18, muted, 'center');
  label('solar minimum: almost no spots', 330, 80 + 20, ease(t, 0.3, 1.2), 20, ink, 'center');
  // schematic: a dipole field around the Sun at minimum
  const cx = 900,
    cy = 350,
    r = 140;
  const kf = ease(t, 0.8, 3);
  for (let i = 1; i <= 6; i++) {
    const L = 1.25 + i * 0.42;
    for (const s of [1, -1]) {
      const pts = path((u) => {
        const th = mix(0.12, Math.PI - 0.12, u);
        const rr = L * Math.sin(th) ** 2;
        return [cx + s * r * rr * Math.sin(th), cy - r * rr * Math.cos(th)];
      }, 60).filter(([x, y]) => Math.hypot(x - cx, y - cy) > r);
      c.save();
      c.globalAlpha = kf * (0.75 - i * 0.07);
      line(pts.slice(0, Math.floor(pts.length * kf)), '#c9b9dd', 1.8);
      c.restore();
    }
  }
  const kp = on(t, 'strongest at the poles', 1);
  sunBall(cx, cy, r, 0.12, { tex: true, spin: g * 0.04, patches: capPatches(1, '#f0878f', 60, kp, 7).concat(capPatches(-1, '#9ea6ff', 60, kp, 9)) });
  label('like a bar magnet', cx, 90, on(t, 'bar magnet', 1), 26, ink, 'center');
  label('strongest at the poles', cx, 566, kp, 22, ink, 'center');
  const ks = on(t, 'how strong that', 1);
  label('polar field now → strength of the next cycle', cx, 600, ks, 20, coral, 'center');
  note('field lines: schematic', 1, 690, true);
}
function seedPole(t: number, g: number) {
  // The real magnetogram at minimum, pushed in on the north limb: the seed sits on the rim.
  const z = mix(1.05, 2.1, ease(t, 0.2, 7));
  full('minMag', z, 0, 0.5, mix(0.5, 0.12, ease(t, 0.2, 7)), t);
  scrim(220);
  const k = ease(t, 0, 1.2);
  label('“a seed for the next cycle” · NASA', 640, 110, k, 28, ink, 'center', 'italic');
  const ke = on(t, 'edgeon', 0.8);
  ringAt(640, 250, 120, ke, '#fff4ea', 3);
  label('the polar field, measured almost edge-on', 640, 600, ke, 24, coral, 'center');
  label('SDO/HMI magnetogram, Dec 2019 · NASA', 104, 650, 1, 18, muted);
}

// ── 08 The conveyor belt ──────────────────────────────────────────────────
function sunspotPairs(t: number, g: number) {
  const kx = on(t, 'opposite magnetic polarity', 1.2);
  full('spotsZoom', 1.12, 0.02, 0.72, 0.5, t);
  if (kx > 0) {
    c.save();
    c.globalAlpha = kx;
    full('magPairs', 1.06, 0.02, 0.5, 0.5, t);
    c.restore();
  }
  scrim(200);
  label(kx < 0.5 ? 'sunspots, 10 May 2024 · SDO/HMI · NASA' : 'the same kind of region in magnetic light · SDO/HMI, 10 May 2024', 104, 670, 1, 18, muted);
  const kp = on(t, 'tilted slightly', 1);
  // one bipole pair: a coral and a lilac patch side by side, tilted
  const ax = 930,
    ay = 300,
    bx = 1060,
    by = 330;
  ringAt(ax, ay, 46, kx, '#f0878f', 3);
  ringAt(bx, by, 46, kx, '#9ea6ff', 3);
  label('a pair: opposite polarities', 1180, 170, kx, 22, ink, 'right');
  c.save();
  c.globalAlpha = kp;
  c.setLineDash([8, 8]);
  line([[ax - 100, ay - 23 * 1.0 - 10], [bx + 100, by + 23 + 10]], '#ffe1cf', 2.5);
  line([[ax - 100, (ay + by) / 2], [bx + 100, (ay + by) / 2]], '#c9b9dd88', 2);
  c.setLineDash([]);
  c.restore();
  label('tilted, on average: one spot sits closer to the pole', 1180, 470, kp, 22, ink, 'right');
}
/** The flux-transport conveyor on a globe: decaying pairs feed the pole with the opposite sign. */
function conveyorGlobe(cx: number, cy: number, r: number, B: number, t: number, g: number, o: { drift: number; cancel: number; build: number; mixed?: number }) {
  const spin = g * 0.05;
  const pairs: Patch[] = [];
  const caps: Patch[] = [];
  for (let i = 0; i < 9; i++) {
    const lon = (i * 40 + 13 * hash(i)) * D,
      la = (14 + 12 * hash(i + 3)) * D;
    for (const hemi of [1, -1]) {
      // leading spot (toward the equator) and trailing spot (toward the pole)
      const lead = hemi > 0 ? '#9ea6ff' : '#f0878f',
        trail = hemi > 0 ? '#f0878f' : '#9ea6ff';
      pairs.push({ lat: hemi * (la - 2 * D), lon: lon + 5 * D, s: 0.05, col: lead, a: 1 - 0.7 * o.drift });
      // trailing flux migrates poleward along meridians, spreading as it goes
      for (let j = 0; j < 4; j++) {
        const f = clamp(o.drift * 1.3 - j * 0.12);
        pairs.push({ lat: hemi * mix(la + 3 * D, (70 + 4 * j) * D, f), lon: lon - 4 * D + j * 6 * D * f, s: 0.045 - 0.008 * j * f, col: trail, a: 1 - 0.3 * f });
      }
    }
  }
  // the old polar field: north lilac, south coral; the new one arrives with the opposite sign
  const oldA = 1 - o.cancel,
    newA = o.build;
  caps.push(...capPatches(1, '#9ea6ff', 66, oldA, 13, '#f0878f', o.mixed ?? 0), ...capPatches(-1, '#f0878f', 66, oldA, 15, '#9ea6ff', o.mixed ?? 0));
  caps.push(...capPatches(1, '#f0878f', 66, newA, 17), ...capPatches(-1, '#9ea6ff', 66, newA, 19));
  sunBall(cx, cy, r, B, { tex: true, spin, grid: 0.35, patches: [...caps, ...pairs] });
  // the surface current: arrows along meridians toward both poles
  if (o.drift > 0.02)
    for (let i = 0; i < 6; i++)
      for (const hemi of [1, -1]) {
        const lo = i * 60 * D + spin + 20 * D,
          u = (g * 0.25 + i * 0.17) % 1;
        const la0 = hemi * mix(20, 60, u) * D,
          la1 = hemi * mix(26, 66, u) * D;
        const [x0, y0, z0] = proj(cx, cy, r, B, la0, lo),
          [x1, y1, z1] = proj(cx, cy, r, B, la1, lo);
        if (z0 > 0.15 && z1 > 0.15) arrow(x0, y0, x1, y1, '#fff4eacc', 2.2 * clamp(o.drift * 3));
      }
}
function conveyor(t: number, g: number) {
  dusk(g, 0.25);
  const drift = on(t, 'carried toward the poles', 8),
    cancel = on(t, 'cancels it', 2.5),
    build = on(t, 'builds a new one', 3);
  conveyorGlobe(720, 370, 290, 0.32, t, g, { drift: Math.max(drift, ease(t, 0.2, 2) * 0.1), cancel, build });
  label('decaying spots feed the pole', 104, 150, ease(t, 0.3, 1.2), 26, ink, 'left');
  num('10–20 m/s', 104, 236, on(t, 'about 10', 1), 44, 'left', t, 'about 10');
  label('poleward surface flow', 106, 272, on(t, 'about 10', 1), 18, muted, 'left');
  label('1 · cancel the old pole', 104, 420, cancel, 24, ink, 'left');
  label('2 · build a new one', 104, 462, build, 24, ink, 'left');
  label('coral / lilac: the two polarities', 104, 560, ease(t, 1, 2), 18, muted, 'left');
  note('schematic · the leading model, still argued over', on(t, 'argued over', 1) || 0.6, 600 + 36);
}

// ── 09 North becomes south ────────────────────────────────────────────────
function flipCaps(t: number, g: number) {
  dusk(g, 0.3);
  const cx = 820,
    cy = 370;
  // a 22-year clock: two flips per turn
  const turn = ease(t, 0.5, 12) * 0.98;
  const sw = on(t, 'north becomes south', 2);
  sunBall(cx, cy, 210, 0.2, { tex: true, spin: g * 0.04, patches: [...capPatches(1, '#9ea6ff', 64, 1 - sw, 21), ...capPatches(-1, '#f0878f', 64, 1 - sw, 23), ...capPatches(1, '#f0878f', 64, sw, 25), ...capPatches(-1, '#9ea6ff', 64, sw, 27)] });
  const R = 120,
    ox = 250,
    oy = 380;
  c.strokeStyle = '#c9b9dd66';
  c.lineWidth = 10;
  c.beginPath();
  c.arc(ox, oy, R, 0, tau);
  c.stroke();
  c.strokeStyle = '#f0878f';
  c.beginPath();
  c.arc(ox, oy, R, -Math.PI / 2, -Math.PI / 2 + tau * turn * on(t, '22 years', 3));
  c.stroke();
  for (const [f, lab] of [[0, 'max: flip'], [0.5, 'max: flip back']] as const) {
    const a = -Math.PI / 2 + tau * f;
    dot(ox + Math.cos(a) * R, oy + Math.sin(a) * R, 7, '#fff4ea');
    label(lab, ox + Math.cos(a) * (R + 30), oy + Math.sin(a) * (R + 30) + (f ? 20 : -6), on(t, '22 years', 1), 18, ink, 'center');
  }
  label('≈ 22 yr', ox, oy + 12, on(t, '22 years', 1), 36, ink, 'center', 'title');
  label('north ⇄ south', cx, 100, sw, 30, ink, 'center', 'title');
  label('a full magnetic cycle', ox, oy + 200, on(t, 'full magnetic cycle', 1), 20, muted, 'center');
  note('schematic', 1, 690);
}
function rimPixels(t: number) {
  full('magNorth', 1.1, 0.02, 0.5, 0.25, t);
  scrim(200);
  const k = on(t, 'few pixels', 1.2);
  // coarse blocks along the limb: what the polar field looks like from the side
  if (k > 0) {
    c.save();
    c.globalAlpha = k;
    for (let i = -10; i <= 10; i++) {
      const x = 640 + i * 48,
        y = 140 + 0.0016 * (x - 640) ** 2 - 40;
      c.fillStyle = hash(i + 4) > 0.5 ? '#f0878fcc' : '#9ea6ffcc';
      c.fillRect(x - 22, y - 22, 44, 44);
      c.strokeStyle = '#0d0a1e';
      c.strokeRect(x - 22, y - 22, 44, 44);
    }
    c.restore();
  }
  label('the polar field, seen from the side: a smear on the rim', 640, 400, on(t, 'faint and smeared', 1), 24, ink, 'center');
  label('SDO/HMI magnetogram, north limb, 8 Oct 2024 · NASA', 104, 670, ease(t, 0.5, 1.5), 18, muted);
}
function flipQuestion(t: number, g: number) {
  // A real magnetic map of the north polar region, from Earth: the question hangs over it.
  full('magNorth', 1.25 + 0.03 * t, 0, 0.5, 0.12, t);
  scrim(220);
  c.fillStyle = grad(0, 0, 0, 260, ['#0d0a1ee0', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 300);
  label('what does a pole look like while it flips?', 640, 120, ease(t, 0.2, 1), 30, ink, 'center', 'title');
  label('north polar region in magnetic light · SDO/HMI · NASA', 104, 670, 1, 18, muted);
}

// ── 10 A star at full strength ────────────────────────────────────────────
function solarMax(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 176,
    x1 = 1140,
    y0 = 170,
    y1 = 540;
  snAxes(x0, y0, x1, y1, 2008, 2027, 2);
  const { X, Y } = snCurve(x0, y0, x1, y1, 2008, 2027, 200, ease(t, 0.2, 4));
  const k = on(t, 'peaked that same', 1);
  lensGlow(X(2024.79), Y(153.6), 50, '#ffe1cf', 0.6 * k);
  dot(X(2024.79), Y(153.6), 7 * k, '#fff4ea');
  label('153.6', X(2024.79) - 20, Y(153.6) - 30, k, 40, ink, 'right', 'title');
  label('peak: October 2024', X(2024.79) - 20, Y(153.6) + 6, k, 20, ink, 'right');
  label('NASA & NOAA, 15 Oct 2024: “solar maximum period”', 640, 110, on(t, 'announced', 1), 22, ink, 'center');
  label('cycle 24', X(2014.3), Y(130), ease(t, 1.5, 2.5), 20, muted, 'center');
  label('cycle 25', X(2023.5), Y(185) - 0, ease(t, 3, 4) * (1 - k), 20, muted, 'center');
  const kn = on(t, 'past the peak', 1);
  label('now: past the peak', 1150, 150, kn, 22, ink, 'right');
  arrow(1080, 164, X(2026.0), Y(120) - 12, '#ffe1cf', 3 * kn);
}
function may2024(t: number) {
  const k = on(t, 'strongest geomagnetic', 1.5);
  full('may171', 1.06, 0.025, 0.55, 0.55, t);
  if (k > 0) {
    c.save();
    c.globalAlpha = k;
    full('may304', 1.06, 0.025, 0.55, 0.55, t + 3);
    c.restore();
  }
  scrim(220);
  const ka = ease(t, 0.8, 1.8);
  ringAt(890, 470, 90, ka, '#fff4ea', 3);
  label('the region behind the storm', 890, 600 - 30, ka, 20, ink, 'center');
  label('10 May 2024', 104, 120, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('first G5 (extreme) storm since 2003', 106, 162, on(t, 'most extreme class', 1), 22, coral, 'left');
  label('SDO/AIA 171 Å and 304 Å · NASA', 104, 670, ease(t, 0.5, 1.5), 18, muted);
}
function spaceWeather(t: number, g: number) {
  night(g, 90, 43);
  const ex = 760,
    ey = 380;
  // magnetosphere: compressed on the day side, stretched behind
  for (let i = 1; i <= 5; i++) {
    const pts = path((u) => {
      const a = mix(-2.6, 2.6, u);
      const rr = 80 + i * 34 * (1 + 0.9 * Math.max(0, Math.cos(a)) * 0) ;
      const squash = Math.cos(a) < 0 ? 0.75 : 1.6;
      return [ex + Math.cos(a) * rr * squash * -1, ey + Math.sin(a) * rr];
    }, 80);
    c.save();
    c.globalAlpha = 0.55 - i * 0.07;
    line(pts, '#a99cf0', 2);
    c.restore();
  }
  globe('earth', ex, ey, 70, { lon: g * 0.2, light: [-0.8, 0.2, 0.6] });
  // an eruption arriving from the left
  const k = ease(t, 0.2, 3);
  for (let i = 0; i < 40; i++) {
    const a = (hash(i) - 0.5) * 1.2,
      d = mix(-200, 520, k) + 60 * hash(i + 9);
    lensGlow(140 + d, 380 + Math.sin(a) * (80 + d * 0.3), 30, '#f0878f', 0.25 * (1 - k * 0.5));
  }
  const icons: [number, number, string, string][] = [
    [ex + 170, ey - 160, 'satellites', 'damage satellites'],
    [ex + 210, ey + 20, 'navigation signals', 'navigation signals'],
    [ex + 170, ey + 190, 'power grids', 'power grids'],
  ];
  icons.forEach(([x, y, lab, ph]) => {
    const a = on(t, ph, 0.8);
    craft(x - 30, y - 6, 0.6, 0.3, a);
    label(lab, x + 10, y, a, 22, ink, 'left');
  });
  note('schematic', 1, 690);
}
function polesForecast(t: number, g: number) {
  // What the poles can and cannot forecast: not single storms, but the next cycle's strength.
  dusk(g, 0.3);
  const x0 = 140,
    x1 = 1140,
    y0 = 200,
    y1 = 540;
  snAxes(x0, y0, x1, y1, 1996, 2027, 5, ease(t, 0, 0.8));
  const { X, Y } = snCurve(x0, y0, x1, y1, 1996, 2027, 200, ease(t, 0, 1.6));
  const kn = on(t, 'single storm', 1);
  label('a single storm: not forecastable years ahead', 640, 110, kn, 26, ink, 'center');
  if (kn > 0) line([[640 - 250, 102], [640 + 250, 102]], '#f0878f', 3 * kn);
  const kc = on(t, 'how strong the next', 1);
  // polar field at each minimum (schematic bars) → the height of the cycle after it
  const mins: [number, number, number][] = [[2008.9, 0.55, 124.9], [2019.9, 0.6, 153.6]];
  mins.forEach(([yr, f, peak], i) => {
    const a = kc * ease(t, phraseAt('how strong the next') + i * 0.6, phraseAt('how strong the next') + 0.8 + i * 0.6);
    if (a <= 0.01) return;
    const h = 150 * f;
    c.save();
    c.globalAlpha = a;
    c.fillStyle = grad(0, y1 - h, 0, h, ['#9ea6ff', '#2e1d4a']);
    c.fillRect(X(yr) - 14, y1 - h, 28, h);
    c.restore();
    const px = X(yr + 5.2);
    c.setLineDash([6, 6]);
    line([[X(yr) + 16, y1 - h], [px, Y(peak)]], '#ffe1cf', 2 * a + 0.01);
    c.setLineDash([]);
    label('polar field', X(yr), y1 - h - 14, a, 18, '#9ea6ff', 'center');
  });
  label('the poles at minimum → how strong the next cycle gets', 640, 160, kc, 24, '#ffe1cf', 'center');
  note('bars: schematic', 1, 636);
}

// ── 11 Closer, but still flat ─────────────────────────────────────────────
function closerOrHigher(t: number, g: number) {
  night(g, 90, 47);
  const cx = 520,
    cy = 420,
    el = 0.25;
  ring3(cx, cy, 340, 0, el, '#c9b9dd', 1.6);
  sunBall(cx, cy, 70, el, { spin: g * 0.05 });
  onlyFront(() => ring3(cx, cy, 340, 0, el, '#c9b9dd', 1.6));
  const k1 = on(t, 'get closer', 2),
    k2 = on(t, 'climb higher', 2);
  const sp = path((u) => {
    const r = mix(340, 95, u),
      th = u * 4.5;
    const p = onRing(cx, cy, r, 0, el, th + 1);
    return [p[0], p[1]];
  }, 100).slice(0, Math.floor(100 * k1) + 1);
  line(sp, '#f0878f', 3);
  const up = path((u) => [cx + 340 * Math.cos(u * 1.4), cy - 260 * Math.sin(u * 1.4) + 30 * u], 80).slice(0, Math.floor(80 * k2) + 1);
  line(up, '#ffe1cf', 3);
  label('closer: Parker Solar Probe', 760, 590, k1, 24, coral, 'left');
  label('higher: Solar Orbiter', 760, 140, k2, 24, '#ffe1cf', 'left');
  note('schematic', 1, 690);
}
function parkerPhoto(t: number, g: number) {
  dusk(g, 0.3);
  soft(P.parkerLaunch, 640, 360, 1240, 760, 1.0 + 0.02 * t, 0.5, 0.4);
  scrim(220);
  label('Parker Solar Probe lifts off', 104, 560, ease(t, 0.3, 1.2), 32, ink, 'left', 'title');
  label('12 Aug 2018 · Delta IV Heavy · NASA/Bill Ingalls', 106, 600, ease(t, 0.8, 1.6), 20, muted);
}
function parkerPerihelion(t: number, g: number) {
  night(g, 80, 51);
  // to scale: the Sun's radius is 0.696 million km
  const cx = 210,
    cy = 400,
    s = 62; // px per million km
  // a slow push in, so the close pass fills the frame
  const zp = 1 + 0.22 * ease(t, 0, 8);
  c.save();
  c.translate(470, cy);
  c.scale(zp, zp);
  c.translate(-470, -cy);
  sunBall(cx, cy, 0.696 * s, 0.05, { spin: g * 0.05, glow: 1.4 });
  const per = (6.12 + 0.696) * s; // centre distance: 6.12 million km above the surface + one radius
  const orbit = path((u) => {
    const th = mix(-1.25, 1.25, u);
    const p = 1.9 * per,
      e = 0.9;
    const r = p / (1 + e * Math.cos(th));
    return [cx + r * Math.cos(th), cy - r * Math.sin(th) * 0.55];
  }, 120);
  line(orbit, '#c9b9dd', 2);
  const tv = phraseAt('nearly 700000');
  const k = tv < 1e3 ? ease(t, 0.3, tv + 1.4) : ease(t, 0.3, 6);
  const u = mix(0.02, 0.86, k);
  const [px, py] = orbit[Math.min(120, Math.floor(u * 120))];
  craft(px, py, 1.1, 0, 1, true);
  const kd = on(t, 'about 6', 1);
  c.setLineDash([6, 6]);
  line([[cx + 0.696 * s, cy], [cx + per, cy]], '#ffe1cf', 2 * kd + 0.01);
  c.setLineDash([]);
  c.restore();
  // the distance settles to ink before the speed lights up: one lime number at a time
  const hold = Math.max(0.6, Math.min(3.5, phraseAt('nearly 700000') - phraseAt('about 6') - 1.1));
  num('6.1 million km', (cx + per) / 2 + 60, cy + 50, kd, 34, 'center', t, 'about 6', hold);
  label('from the surface · 24 Dec 2024', (cx + per) / 2 + 60, cy + 84, kd, 18, muted, 'center');
  const ks = on(t, 'nearly 700000', 1.5);
  const v = Math.round(692000 * clamp((t - phraseAt('nearly 700000')) / 1.4));
  num(v.toLocaleString('en-US') + ' km/h', 1180, 180, ks, 46, 'right', t, 'nearly 700000');
  label('fastest human-made object', 1180, 216, on(t, 'faster than any', 1), 20, ink, 'right');
  label('through the corona, again and again', 1180, 560, on(t, 'again and again', 1), 22, ink, 'right');
  note('schematic · Sun and distance to scale', 1, 636);
}
function parkerFlat(t: number, g: number) {
  dusk(g, 0.3);
  const cx = 640,
    cy = 400,
    el = 0.06;
  const zf = 1 + 0.12 * ease(t, 0, 7);
  c.save();
  c.translate(640, 380);
  c.scale(zf, zf);
  c.translate(-640, -380);
  ring3(cx, cy, 420, 3.4 * D, el, '#f0878f', 3);
  sunBall(cx, cy, 150, 0.06, { spin: g * 0.04, poles: 1 });
  onlyFront(() => ring3(cx, cy, 420, 3.4 * D, el, '#f0878f', 3));
  const [px, py] = onRing(cx, cy, 420, 3.4 * D, el, 0.3 + 0.1 * t);
  craft(px, py, 1.7, 0, 1, true);
  // its line of sight to the pole only grazes it
  const k = on(t, 'from the side', 1) || ease(t, 3, 4);
  c.setLineDash([8, 8]);
  line([[px, py], [cx, cy - 150]], '#ffe1cf', 2.5 * k + 0.01);
  c.setLineDash([]);
  c.restore();
  label('Parker’s orbit: close to the plane', 640, 600, ease(t, 0.3, 1.2), 24, ink, 'center');
  label('the pole: still seen from the side', 640, 110, k, 26, ink, 'center');
  note('schematic', 1, 636);
}

// ── 12 The edge of the field ──────────────────────────────────────────────
function wispr(t: number, g: number) {
  dusk(g, 0.3);
  soft(P.wisprB, 700, 360, 1000, 760, 1.0 + 0.02 * t, 0.5, 0.5);
  scrim(240);
  label('Inside the corona', 104, 150, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('Parker’s WISPR camera, 24–25 Dec 2024', 106, 194, ease(t, 0.8, 1.6), 20, muted);
  const k = on(t, 'bright streamers', 1);
  label('streamers', 1176, 300, k, 26, ink, 'right');
  arrow(1060, 312, 830, 380, '#ffe1cf', 2.5 * k);
  label('NASA/Johns Hopkins APL/Naval Research Lab', 104, 650, 1, 18, muted);
}
/** The heliospheric current sheet: a wavy "ballerina skirt" around the Sun. */
function sheet(cx: number, cy: number, s: number, el: number, g: number, amp: number, a = 1, warp = 1) {
  const ringsN = 16;
  for (let j = ringsN; j >= 1; j--) {
    const R = s * (0.35 + j * 0.09);
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 140; i++) {
      const ph = (i / 140) * tau;
      const z = amp * warp * (R / s) * Math.sin(2 * ph + g * 0.15 - j * 0.12);
      const x = R * Math.cos(ph),
        y = R * Math.sin(ph);
      pts.push([cx + x, cy - (z * Math.cos(el) + y * Math.sin(el)), y]);
    }
    c.save();
    c.globalAlpha = a * (0.25 + 0.5 * (1 - j / ringsN));
    line(pts.map(([x, y]) => [x, y]), j % 4 === 0 ? '#ffe1cf' : '#a99cf0', j % 4 === 0 ? 2 : 1.2);
    c.restore();
  }
}
function currentSheet(t: number, g: number) {
  night(g, 90, 53);
  const cx = 640,
    cy = 380,
    el = 0.35;
  const k = ease(t, 0.2, 2.5);
  sheet(cx, cy, 300, el, g, 80, k);
  sunBall(cx, cy, 70, el, { spin: g * 0.05, equator: on(t, 'magnetic equator', 1), patches: [...capPatches(1, '#f0878f', 62, on(t, 'fields at the poles', 1), 37), ...capPatches(-1, '#9ea6ff', 62, on(t, 'fields at the poles', 1), 39)] });
  // field pointing out above, in below
  const kf = on(t, 'pointing outward', 1.5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * tau + 0.3;
    const x = cx + Math.cos(a) * 250;
    arrow(x, cy - 150 - Math.sin(a) * 40, x + Math.cos(a) * 40, cy - 170 - Math.sin(a) * 40, '#f0878f', 2.5 * kf);
    arrow(x + Math.cos(a) * 40, cy + 140 - Math.sin(a) * 40, x, cy + 120 - Math.sin(a) * 40, '#9ea6ff', 2.5 * on(t, 'pointing inward', 1.5));
  }
  label('heliospheric current sheet', 640, 96, k, 28, ink, 'center', 'title');
  label('field points out', 1180, 160, kf, 20, coral, 'right');
  label('field points in', 1180, 620, on(t, 'pointing inward', 1), 20, '#9ea6ff', 'right');
  label('shaped by the poles', 104, 580, on(t, 'fields at the poles', 1), 22, ink, 'left');
  note('schematic', 1, 690);
}
function sheetFly(t: number, g: number) {
  night(g, 90, 57);
  const cx = 640,
    cy = 400,
    el = 0.18;
  sheet(cx, cy, 330, el, g, 85, 1);
  sunBall(cx, cy, 60, el, { spin: g * 0.05 });
  const u = ease(t, 0, 5.5);
  const ph = mix(-0.9, 0.7, u),
    R = 260;
  const z = 70 * (R / 420) * Math.sin(2 * ph + g * 0.15 - 6 * 0.12) * 0.4;
  const x = cx + R * Math.cos(ph),
    y = cy - (z * Math.cos(el) + R * Math.sin(ph) * Math.sin(el));
  craft(x, y - 30 * Math.sin(u * 6), 1.2, 0, 1, true);
  label('Parker crosses it again and again', 640, 110, ease(t, 0.3, 1.2), 26, ink, 'center');
  label('to see what shapes it: climb', 640, 640, on(t, 'has to climb', 0.8), 26, '#ffe1cf', 'center', 'italic');
  note('schematic', 1, 690);
}

// ── 13 Built to face the Sun ──────────────────────────────────────────────
function soloLaunch(t: number, g: number) {
  const tl = phraseAt('it launched');
  const k = ease(t, tl - 0.2, tl + 0.6);
  full('soloSun', 1.04, 0.02, 0.5, 0.5, t);
  if (k > 0) {
    c.save();
    c.globalAlpha = k;
    full('soloLaunch', 1.05, 0.03, 0.52, 0.45, t);
    c.restore();
  }
  scrim(220);
  const out = 1 - ease(t, tl - 0.7, tl - 0.25),
    inn = ease(t, tl + 0.6, tl + 1.1);
  label('Solar Orbiter', 104, 540, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
  label('built by ESA with NASA', 106, 584, ease(t, 0.8, 1.6) * out, 20, muted);
  label('launch: 10 Feb 2020 (UTC), Atlas V, Cape Canaveral', 106, 584, inn, 20, muted);
  label('artist’s impression · ESA/ATG medialab · Sun: NASA/SDO', 104, 636, out, 18, muted);
  label('NASA/Kim Shiflett', 104, 636, inn, 18, muted);
}
function soloShield(t: number, g: number) {
  dusk(g, 0.35);
  soft(P.solo, 760, 360, 860, 620, 1.0 + 0.02 * t, 0.5, 0.48);
  const k = ease(t, 0.3, 1.5);
  lensGlow(760, 300, 220, '#f0878f', 0.35 * k * (0.8 + 0.2 * Math.sin(g * 3)));
  label('heat shield', 104, 260, k, 32, ink, 'left', 'title');
  num('up to 500 °C', 104, 316, on(t, '500 degrees', 1), 40, 'left', t, '500 degrees');
  label('artist’s impression · ESA/ATG medialab', 760, 690, 1, 18, muted, 'center');
}
/** The shield's small doors: the telescopes look out through them. */
function soloDoors(t: number, g: number) {
  dusk(g, 0.35);
  const z = 1.25 + 0.03 * t;
  framed(P.solo, 640, 360, W + 80, H + 80, z, 0.5, 0.45);
  scrim(220);
  const k = on(t, 'small doors', 1);
  const doors: [number, number][] = [[0.43, 0.36], [0.5, 0.33], [0.57, 0.38]];
  doors.forEach(([u, v], i) => {
    const [x, y] = framedPoint(P.solo, 640, 360, W + 80, H + 80, z, 0.5, 0.45, u, v);
    ringAt(x, y, 22, k * ease(t, phraseAt('small doors') + i * 0.25, phraseAt('small doors') + 0.6 + i * 0.25), '#fff4ea', 3);
  });
  label('small doors in the shield: the telescopes look out', 104, 600, k, 24, ink, 'left');
  label('artist’s impression · door positions schematic · ESA/ATG medialab', 104, 650, 1, 18, muted);
}
function perihelionMap(t: number, g: number) {
  night(g, 90, 59);
  const cx = 470,
    cy = 380,
    s = 4.2; // px per million km
  const orbits: [number, string, string][] = [
    [57.9, 'Mercury', '#c9b9dd'],
    [108.2, 'Venus', '#ffd9c9'],
    [149.6, 'Earth', '#9fb8f0'],
  ];
  sunBall(cx, cy, 16, 0, { spin: g * 0.05, glow: 1.5 });
  for (const [r, n, col] of orbits) {
    c.save();
    c.globalAlpha = 0.7;
    c.strokeStyle = col;
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(cx, cy, r * s * 0.5, r * s * 0.5 * 0.85, 0, 0, tau);
    c.stroke();
    c.restore();
    label(n, cx + r * s * 0.5 + 8, cy - 6, 1, 18, col, 'left');
  }
  // Solar Orbiter's ellipse: 42 million km at closest, out near Venus at its farthest
  const a = (42 + 150) / 2,
    e = (150 - 42) / (150 + 42);
  const pts = path((u) => {
    const th = u * tau,
      r = (a * (1 - e * e)) / (1 + e * Math.cos(th));
    return [cx - r * s * 0.5 * Math.cos(th), cy + r * s * 0.5 * 0.85 * Math.sin(th)];
  }, 160);
  line(pts.slice(0, Math.floor(160 * ease(t, 0.2, 2.5)) + 1), '#f0878f', 3);
  const k = on(t, 'within about 42', 1);
  c.setLineDash([5, 6]);
  line([[cx, cy], [cx - 42 * s * 0.5, cy]], '#ffe1cf', 2 * k + 0.01);
  c.setLineDash([]);
  craft(cx - 42 * s * 0.5 - 8, cy, 0.8, 0, k, true);
  num('42 million km', 1176, 140, k, 44, 'right', t, 'within about 42');
  label('at its closest: inside Mercury’s orbit', 1176, 184, on(t, 'inside the orbit', 1), 22, ink, 'right');
  note('schematic · orbits to scale', 1, 690);
}
const campfires = (t: number, g: number) => {
  full('campfires', 1.05, 0.03, 0.5, 0.5, t);
  scrim(220);
  label('getting close: “campfires”, tiny flares, May 2020', 104, 600, ease(t, 0.4, 1.3), 24, ink, 'left');
  label('Solar Orbiter EUI · ESA & NASA/Solar Orbiter/EUI team', 104, 670, ease(t, 0.8, 1.6), 18, muted);
  label('getting high: the hard part', 1180, 110, on(t, 'getting high', 0.8), 26, '#ffe1cf', 'right', 'italic');
};

// ── 14 A planet for a ladder ──────────────────────────────────────────────
function soloVenus(t: number, g: number) {
  dusk(g, 0.4);
  const z = 1.03 + 0.03 * t;
  soft(P.solohi, 800, 360, 800, 720, z, 0.35, 0.6);
  const [vx, vy] = framedPoint(P.solohi, 800, 360, 800, 720, z, 0.35, 0.6, 0.19, 0.6875);
  ringAt(vx, vy, 34, ease(t, 0.8, 1.6), '#fff4ea', 3);
  label('Venus', vx, vy - 50, ease(t, 0.8, 1.6), 22, ink, 'center');
  label('Not Jupiter: Venus', 104, 300, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('again and again', 106, 344, on(t, 'again and again', 1), 22, muted);
  label('Venus, Earth and Mars from SoloHI, Nov 2020', 104, 606, 1, 18, muted);
  label('ESA & NASA/Solar Orbiter/SoloHI team (NRL)', 104, 636, 1, 18, muted);
}
const FLYBYS: [string, number, string][] = [
  ['Venus · Dec 2020', 0, 'venus flybys in'],
  ['Venus · Aug 2021', 0, '2021'],
  ['Earth · Nov 2021', 0, 'pass of earth'],
  ['Venus · Sep 2022', 0, '2022'],
];
/** Solar Orbiter's orbit seen nearly edge-on, tilting step by step; returns nothing. */
function staircase(t: number, g: number, incl: number, o: { venus?: number; flash?: number; label?: string; labelCol?: string; gauge?: number; R?: number } = {}) {
  const cx = 720,
    cy = 380,
    el = 0.12,
    R = o.R ?? 380;
  // the plane of the planets (Venus' orbit, close to the Sun's equator)
  ring3(cx, cy, 300, 0, el, '#ffd9c9', 1.6, 0.7, 0.25, [6, 8]);
  label('Venus’ orbit', cx + 312, cy + 44, 1, 18, '#ffd9c9', 'left');
  // Solar Orbiter's orbit, inclined to the solar equator (tilt drawn twice as steep)
  ring3(cx, cy, R, 2 * incl, el, '#f0878f', 3.5, 1, 0.4);
  const [sx, sy] = onRing(cx, cy, R, 2 * incl, el, Math.PI + 0.25 * Math.sin(g * 0.2));
  craft(sx, sy, 0.8, 0, 1, true);
  sunBall(cx, cy, 70, el, { spin: g * 0.05, equator: 0.6 });
  onlyFront(() => {
    ring3(cx, cy, 300, 0, el, '#ffd9c9', 1.6, 0.7, 0.25, [6, 8]);
    ring3(cx, cy, R, 2 * incl, el, '#f0878f', 3.5, 1, 0.4);
  });
  const [vx, vy] = onRing(cx, cy, 300, 0, el, -0.5 + 0.02 * g);
  planetDot(vx, vy, 11, venusCols, o.venus ?? 1);
  if ((o.flash ?? 0) > 0) lensGlow(vx, vy, 120, '#fff4ea', o.flash! * 0.9);
  latGauge(170, 380, 120, -incl, o.gauge ?? 1, o.label ?? Math.round(incl / D) + '°', o.labelCol ?? ink);
}
function venusLadder(t: number, g: number) {
  night(g, 80, 61);
  // 2020–2022: the flybys mostly shrink the orbit; the tilt stays within about 7°
  let R = 440;
  let flash = 0;
  FLYBYS.forEach(([, , ph], i) => {
    const tt = phraseAt(ph);
    R = mix(R, 440 - 30 * (i + 1), ease(t, tt, tt + 1.2));
    flash = Math.max(flash, 1 - Math.abs(t - tt - 0.3) / 0.8);
  });
  staircase(t, g, 5 * D, { flash: Math.max(0, flash), label: '≈ 7.7°', R });
  FLYBYS.forEach(([d, , ph], i) => {
    const a = on(t, ph, 0.8);
    label(d, 1180, 150 + i * 40, a, 20, i === 2 ? '#9fb8f0' : ink, 'right');
  });
  label('each flyby tips the orbit', 720, 100, ease(t, 0.5, 1.5), 26, ink, 'center');
  label('2020–2022: shaping the orbit, still near the equator', 720, 600, on(t, 'pulled it close', 1), 20, muted, 'center');
  note('schematic · tilt exaggerated ×2', 1, 690);
}
function oldAngle(t: number, g: number) {
  // the same view as from home: a real SDO disc, the equator straight across
  dusk(g, 0.3);
  const z = 1.0 + 0.012 * t;
  soft(P.oct193, 820, 360, 640, 640, z, 0.5, 0.5);
  const k = ease(t, 0.6, 1.6);
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = '#ffe1cf';
  c.lineWidth = 2;
  c.setLineDash([8, 8]);
  c.beginPath();
  c.ellipse(820, 360 + 8, 290, 12, 0, 0, tau);
  c.stroke();
  c.setLineDash([]);
  c.restore();
  latGauge(190, 360, 140, 7.25 * D, 1, '±7.25°');
  label('still the view from home', 104, 110, ease(t, 0.3, 1.2), 28, ink, 'left');
  label('SDO/AIA 193 Å, Oct 2024 · NASA', 1176, 636, 1, 18, muted, 'right');
}

// ── 15 Sharp, but still from the side ─────────────────────────────────────
function mosaicHero(t: number) {
  const k = ease(t, 7, 12);
  full('mosaic', mix(1.04, 1.6, k), 0.01, mix(0.5, 0.45, k), mix(0.5, 0.4, k), t);
  scrim(200);
  label('Solar Orbiter EUI mosaic, 7 March 2022 · 25 images', 104, 600, ease(t, 0.4, 1.3), 20, ink);
  label('ESA & NASA/Solar Orbiter/EUI team', 104, 670, ease(t, 0.8, 1.6), 18, muted);
  label('every loop: a magnetic structure', 1176, 110, on(t, 'every bright loop', 1), 24, ink, 'right');
  label('from ≈ 0.5 AU: half of Earth’s distance', 104, 120, on(t, 'half of earths', 1) * (1 - on(t, 'every bright loop', 1)), 24, '#ffe1cf', 'left');
}
function mosaicPoles(t: number) {
  full('mosaicNorth', 1.03, 0.02, 0.5, 0.35, t);
  scrim(200);
  const k = ease(t, 0.5, 1.5);
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = '#fff4ea';
  c.lineWidth = 3;
  c.setLineDash([10, 8]);
  c.beginPath();
  c.ellipse(640, 520, 560, 420, 0, Math.PI * 1.32, Math.PI * 1.68);
  c.stroke();
  c.restore();
  label('north pole: a thin, stretched band at the edge', 640, 600, ease(t, 1, 2), 26, ink, 'center');
  label('same mosaic, top edge', 104, 670, 1, 18, muted);
}
function archiveEcho(t: number, g: number) {
  // the callback: four centuries of solar pictures, every pole on the rim
  archiveGrid(t, g, { set: ARCHIVE2, rims: ease(t, 1.2, 2.4) });
}

// ── 17 Seventeen degrees ──────────────────────────────────────────────────
function flyby2025(t: number, g: number) {
  night(g, 80, 63);
  const tt = phraseAt('tilted its orbit');
  const incl = mix(7.7, 17, ease(t, tt, tt + 2.4)) * D;
  const fl = Math.max(0, 1 - Math.abs(t - phraseAt('swept past venus') - 0.4) / 0.9);
  const k17 = on(t, 'to 17', 0.6);
  staircase(t, g, incl, { flash: fl, label: k17 > 0.5 ? '17°' : t < tt ? '≈ 7.7°' : Math.round(incl / D) + '°', labelCol: k17 > 0.5 && t - phraseAt('to 17') < 3.5 ? lime : ink });
  label('18 Feb 2025: Venus flyby', 720, 100, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
  label('that sounds small…', 720, 600, on(t, 'sounds small', 1), 22, muted, 'center', 'italic');
  note('schematic · tilt exaggerated ×2', 1, 690);
}
function viewLift(t: number, g: number) {
  dusk(g, 0.3);
  const B = -mix(7, 17, ease(t, 0.3, 4)) * D;
  sunBall(800, 340, 270, B, { tex: true, spin: g * 0.04, grid: 0.65, poles: 1 });
  latGauge(170, 360, 150, B, 1, Math.round(-B / D) + '° below');
  label('the south pole comes into view', 800, 636, ease(t, 2, 3), 24, ink, 'center');
  note('schematic', 1, 640);
}
function pointing(t: number, g: number) {
  night(g, 80, 67);
  const cx = 720,
    cy = 330,
    r = 200;
  sunBall(cx, cy, r, -10 * D, { spin: g * 0.04, grid: 0.5, poles: 1 });
  const sx = 230,
    sy = 640;
  craft(sx, sy, 1.4, -0.6, 1, true);
  const [px, py] = proj(cx, cy, r, -10 * D, -89.9 * D, 0);
  const k = ease(t, 0.5, 2);
  c.save();
  c.globalAlpha = 0.6 * k;
  c.fillStyle = grad(sx, sy, px - sx, py - sy, ['#ffe1cf88', '#ffe1cf11']);
  c.beginPath();
  c.moveTo(sx, sy);
  c.lineTo(px - 70, py - 30);
  c.lineTo(px + 70, py + 10);
  c.closePath();
  c.fill();
  c.restore();
  label('mid-March 2025', 104, 120, ease(t, 0.3, 1.2), 34, ink, 'left', 'title');
  num('15°', 104, 176, on(t, 'about 15 degrees', 1), 44, 'left', t, 'about 15 degrees');
  label('below the Sun’s equator', 196, 172, on(t, 'about 15 degrees', 1), 24, ink, 'left');
  label('instruments turn to the pole', 1180, 680, on(t, 'turned toward', 1), 22, ink, 'right');
  note('schematic', 1, 600);
}

// ── 18 The first look ─────────────────────────────────────────────────────
function tiltHero(t: number) {
  full('tilt', 1.04, 0.025, 0.5, 0.6, t);
  scrim(200);
  label('The Sun from below its equator', 104, 590, ease(t, 0.5, 1.4), 30, ink, 'left', 'title');
  label('Solar Orbiter EUI, March 2025 · ESA & NASA/Solar Orbiter/EUI team', 104, 650, ease(t, 1, 2), 18, muted);
}
function southPoleZoom(t: number) {
  // EUI's tilted view of the south pole, March 2025, lifted so the faint bright points read.
  const z = 1.03 + 0.016 * t,
    fx = 0.5,
    fy = 0.38;
  full('tiltSouth', z, 0, fx, fy, t);
  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = 0.45;
  framed(P.tiltSouth, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  c.restore();
  scrim(200);
  const pt = (px: number, py: number) => framedPoint(P.tiltSouth, W / 2, H / 2, W + 80, H + 80, z, fx, fy, px, py);
  const kb = on(t, 'bright points', 1.2),
    kl = on(t, 'glowing loops', 1.2);
  [[0.641, 0.303], [0.573, 0.26], [0.487, 0.443], [0.251, 0.585]].forEach(([px, py], i) => {
    const [x, y] = pt(px, py);
    ringAt(x, y, 26, kb * ease(t, phraseAt('bright points') + i * 0.15, phraseAt('bright points') + 0.4 + i * 0.15), '#fff4ea', 2.5);
  });
  for (const [px, py] of [[0.82, 0.22], [0.68, 0.1]]) {
    const [x, y] = pt(px, py);
    ringAt(x, y, 50, kl, '#ffe1cf', 3);
  }
  seqLabels(t, [['', 'the south pole, March 2025'], ['grainy carpet', 'a grainy carpet of hot gas'], ['bright points', 'small bright points'], ['glowing loops', 'loops crowd the latitudes above']], 104, 600, 24, 'left');
  label('Solar Orbiter EUI, 17.4 nm, brightened · ESA & NASA/Solar Orbiter/EUI team', 104, 650, 1, 18, muted);
}
function phiVisible(t: number) {
  full('phiVis25', 1.06 + 0.06 * t, 0, mix(0.44, 0.56, ease(t, 0, 3)), 0.5, t);
  scrim(200);
  label('in visible light: calm', 104, 600, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('Solar Orbiter PHI, south pole, March 2025 · ESA & NASA/Solar Orbiter/PHI team', 104, 650, 1, 18, muted);
}
function magPeek(t: number) {
  full('phiMag', 1.0, 0.04, 0.5, 0.75, t);
  scrim(200);
  label('in the magnetic map: anything but', 104, 600, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('Solar Orbiter PHI magnetic map, south pole, March 2025 · ESA & NASA/Solar Orbiter/PHI team', 104, 650, 1, 18, muted);
}
function northPole(t: number, g: number) {
  // the real north pole, April 2025, from the other half of the orbit: a slow pan in to the dark coronal hole
  const z = 1.04 + 0.03 * t,
    fx = mix(0.5, 0.56, ease(t, 0, 8)),
    fy = mix(0.4, 0.5, ease(t, 0, 8));
  full('northEUI', z, 0, fx, fy, t);
  scrim(200);
  const kh = on(t, 'other half', 1.2) || ease(t, 3, 4);
  const [hx, hy] = framedPoint(P.northEUI, W / 2, H / 2, W + 80, H + 80, z, fx, fy, 0.55, 0.54);
  ringAt(hx, hy, 120, kh, '#fff4ea', 3);
  label('dark coronal hole', hx, hy - 136, kh, 20, ink, 'center');
  label('April 2025: the north pole', 104, 560, ease(t, 0.3, 1.2), 34, ink, 'left', 'title');
  label('first time from above the equator', 106, 600, ease(t, 0.8, 1.6), 20, muted, 'left');
  label('Solar Orbiter EUI · ESA & NASA/Solar Orbiter/EUI team · D. Berghmans/ROB', 104, 650, 1, 18, muted);
}

// ── 19 A pole in pieces ───────────────────────────────────────────────────
function magnetogram(t: number, g: number) {
  // One long full-bleed look at the real magnetic map, with the beats drawn over it.
  const tq = phraseAt('as the european'),
    tc = phraseAt('conveyor belt predicts'),
    to = phraseAt('overall the pole'),
    tu = phraseAt('up close');
  const near = ease(t, tu, tu + 4);
  const z = mix(1.0 + 0.012 * t, 1.9, near);
  full('phiMag', z, 0, 0.53, mix(0.62, 0.69, near), t);
  // the type sits on a soft scrim on the left
  c.fillStyle = grad(0, 0, W * 0.62, 0, ['#0d0a1ed8', '#0d0a1e80', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.7, H + 80);
  scrim(180);
  const [px, py] = framedPoint(P.phiMag, W / 2, H / 2, W + 80, H + 80, z, 0.53, mix(0.62, 0.69, near), 0.53, 0.69);
  ringAt(px, py, 30 * mix(1, 1.9, near), ease(t, 1, 2) * (1 - ease(t, tq - 0.4, tq)) + near, '#fff4ea', 3);
  label('south pole', px + 40, py + 8, ease(t, 1, 2) * (1 - ease(t, tq - 0.4, tq)), 20, ink, 'left');
  const k0 = on(t, 'no tidy magnet', 1) * (1 - ease(t, tq - 0.5, tq - 0.1));
  label('No tidy magnet', 104, 180, k0, 40, ink, 'left', 'title');
  label('north and south polarity, side by side', 104, 226, on(t, 'side by side', 1) * (1 - ease(t, tq - 0.5, tq - 0.1)), 22, ink, 'left');
  label('coral / lilac: the two polarities', 104, 262, k0, 18, muted, 'left');
  // ESA's words
  const kq = ease(t, tq, tq + 0.6) * (1 - ease(t, to - 0.6, to - 0.2));
  label('“at the south pole, the Sun’s', 104, 290, kq, 36, ink, 'left', 'title');
  label('magnetic field is currently a mess”', 104, 342, kq, 36, ink, 'left', 'title');
  label('ESA, 11 June 2025', 106, 392, kq, 20, muted, 'left');
  label('as the conveyor belt predicts', 106, 430, on(t, 'conveyor belt predicts', 1) * (1 - ease(t, to - 0.6, to - 0.2)), 22, '#ffe1cf', 'left', 'italic');
  // overall vs up close: the net sign has switched; locally, both signs remain
  const kn = ease(t, to, to + 0.8) * (1 - ease(t, tu + 3.5, tu + 4.2));
  if (kn > 0.01) {
    const bx = 104,
      by = 240;
    label('overall: the new sign has taken over', bx, by - 20, kn, 24, ink, 'left');
    c.save();
    c.globalAlpha = kn;
    c.fillStyle = grad(bx, 0, 320, 0, ['#6d5fc4', '#9ea6ff']);
    c.fillRect(bx, by, 300 * kn, 30);
    c.fillStyle = grad(bx, 0, 320, 0, ['#f0878f', '#ffd9c9']);
    c.fillRect(bx, by + 44, 140 * kn, 30);
    c.restore();
    label('new', bx + 300 * kn + 12, by + 23, kn, 20, ink, 'left');
    label('old', bx + 140 * kn + 12, by + 67, kn, 20, ink, 'left');
    label('bars: schematic', bx, by + 110, kn, 18, muted, 'left', 'caps');
  }
  label('up close: old and new patches still jostle', 104, 560, ease(t, tu, tu + 0.8), 26, ink, 'left');
  label('Solar Orbiter PHI magnetic map, south pole, March 2025 · ESA & NASA/Solar Orbiter/PHI team', 104, 650, 1, 18, muted);
}



// ── 20 Caught in the act ──────────────────────────────────────────────────
function bothPoles(t: number, g: number) {
  // A diagram, not imagery: the net magnetic sign at each pole, as PHI weighed it.
  dusk(g, 0.3);
  const k = on(t, 'already reversed', 1.4);
  const x0 = 640,
    L = 300;
  label('net magnetic sign at each pole', 640, 112, ease(t, 0.2, 1), 30, ink, 'center', 'title');
  label('weighed from ≈ 15° latitude by the PHI team', 640, 150, ease(t, 0.6, 1.4), 20, muted, 'center');
  // the zero line and the two sides
  const ka = ease(t, 0.4, 1.2);
  line([[x0, 220], [x0, 520]], '#c9b9dd88', 2 * ka + 0.01);
  label('old sign', x0 - L / 2 - 20, 548, ka, 20, muted, 'center', 'caps');
  label('new sign', x0 + L / 2 + 20, 548, ka, 20, muted, 'center', 'caps');
  [['north pole', 300, 0.0], ['south pole', 440, 0.25]].forEach(([name, y, lag]) => {
    const yy = y as number;
    // before the cue the old field slowly weakens; on the cue the bar swings through zero
    const pre = 1 - 0.35 * ease(t, 0.5, 6),
      kk = ease(t, phraseAt('already reversed') + (lag as number), phraseAt('already reversed') + 1.1 + (lag as number));
    const v = mix(-pre, 0.8, kk); // −1 old sign … +1 new sign
    const w = v * L;
    c.save();
    c.globalAlpha = ka;
    c.fillStyle = v < 0 ? '#9ea6ff' : '#f0878f';
    c.fillRect(Math.min(x0, x0 + w), yy - 22, Math.abs(w), 44);
    c.restore();
    label(name as string, 104, yy + 8, ka, 24, ink, 'left');
    label('reversed', x0 + 0.8 * L + 24, yy + 10, kk, 26, '#ffe1cf', 'left', 'title');
  });
  note('schematic · after Calchetti et al., ApJL (Solar Orbiter PHI, 2025)', 1, 636);
}
function networkDrift(t: number, g: number) {
  // EUI view of the south pole as a backdrop; the arrows illustrate the measured drift.
  full('euiFrame', 1.05, 0.02, 0.5, 0.55, t);
  scrim(220);
  const k = on(t, 'drifting poleward', 1.5) || ease(t, 2, 3) * 0.6;
  c.save();
  c.globalAlpha = k;
  c.fillStyle = '#0d0a1e66';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.restore();
  // broad, flowing diagram arrows toward the pole (down), dashes marching
  for (let i = 0; i < 5; i++) {
    const x = 260 + i * 190,
      y0 = 230,
      y1 = 470;
    c.save();
    c.globalAlpha = k * 0.9;
    c.strokeStyle = '#fff4ea';
    c.lineWidth = 4;
    c.setLineDash([18, 14]);
    c.lineDashOffset = -g * 30;
    c.beginPath();
    c.moveTo(x, y0);
    c.lineTo(x, y1 - 20);
    c.stroke();
    c.restore();
    arrow(x, y1 - 24, x, y1, '#fff4ea', 4 * k);
  }
  label('toward the pole', 1176, 520, k, 22, ink, 'right');
  num('10–20 m/s', 1176, 140, on(t, 'about 10', 1), 44, 'right', t, 'about 10');
  label('poleward, almost as fast as lower down', 1176, 180, on(t, 'almost as fast', 1), 20, ink, 'right');
  label('network tracked for 8 days in 30.4 nm images · Chitta et al. 2025', 104, 600, on(t, 'eight days', 1), 22, ink, 'left');
  label('arrows: illustration · backdrop: Solar Orbiter EUI 17.4 nm · ESA & NASA/Solar Orbiter/EUI team', 104, 650, 1, 18, muted);
}
function conveyorEnd(t: number, g: number) {
  dusk(g, 0.25);
  conveyorGlobe(640, 470, 330, -0.75, t, g, { drift: 0.85, cancel: 0.7, build: 0.6, mixed: 0.3 });
  label('the far end of the conveyor, watched directly', 640, 90, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
  note('schematic', 1, 690);
}

// ── 21 Not yet from above ─────────────────────────────────────────────────
function slantView(t: number, g: number) {
  // the real view from ≈17°: the pole is on the disc, but squeezed
  full('phiVis25', 1.1, 0.02, 0.5, 0.6, t);
  scrim(220);
  const k = on(t, 'still compressed', 1);
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = '#ffe1cf';
  c.lineWidth = 3;
  c.setLineDash([10, 8]);
  c.beginPath();
  c.ellipse(640, 470, 330, 70, 0, 0, tau);
  c.stroke();
  c.setLineDash([]);
  c.restore();
  label('visible, not overhead', 104, 120, on(t, 'not overhead', 1) || ease(t, 2, 3), 30, ink, 'left', 'title');
  label('near the pole, everything is still foreshortened', 1176, 600, k, 22, ink, 'right');
  label('Solar Orbiter PHI, March 2025 · ESA & NASA/Solar Orbiter/PHI team', 104, 650, 1, 18, muted);
}
function orbitWindow(t: number, g: number) {
  night(g, 80, 71);
  const cx = 640,
    cy = 380,
    el = 0.2,
    inc = 34 * D;
  ring3(cx, cy, 400, inc, el, '#c9b9dd', 2);
  sunBall(cx, cy, 80, el, { spin: g * 0.05, equator: 0.6 });
  onlyFront(() => ring3(cx, cy, 400, inc, el, '#c9b9dd', 2));
  // the stretches of orbit far above or below the equator
  for (const [a0, a1, lab, yy] of [[-0.45, 0.45, 'best views of the north', 120], [Math.PI - 0.45, Math.PI + 0.45, 'best views of the south', 660]] as const) {
    const pts = path((u) => {
      const p = onRing(cx, cy, 400, inc, el, mix(a0, a1, u));
      return [p[0], p[1]];
    }, 40);
    line(pts, '#ffe1cf', 6 * ease(t, 0.5, 1.5));
    label(lab, yy < 400 ? 1000 : 280, yy, ease(t, 1, 2), 22, ink, 'center');
  }
  const [sx, sy] = onRing(cx, cy, 400, inc, el, g * 0.25);
  craft(sx, sy, 0.9, 0, 1, true);
  note('schematic · tilt exaggerated ×2', 1, 690, true);
}
function openList(t: number, g: number) {
  // the open questions, pinned to a real image from below the equator
  const z = 1.08 + 0.02 * t;
  full('tilt', z, 0, 0.5, 0.72, t);
  scrim(220);
  const k1 = on(t, 'the fast wind', 1),
    k2 = on(t, 'coronal holes', 1),
    k3 = on(t, 'deep flows', 1);
  const [hx, hy] = framedPoint(P.tilt, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.72, 0.5, 0.86);
  ringAt(hx, hy - 70, 85, k2, '#fff4ea', 3);
  label('dark coronal holes: where the fast wind starts?', 1176, 140, k1, 24, ink, 'right');
  arrow(1000, 156, hx + 40, hy - 150, '#ffe1cf', 2.5 * k2);
  arrow(hx - 300, hy - 50, hx - 300, hy - 230, '#9ea6ff', 4 * k3);
  label('deep flows back toward the equator?', 104, 300, k3, 24, ink, 'left');
  label('still hard to measure from 17°', 104, 604, on(t, 'hard to measure', 1), 24, coral, 'left');
  label('Solar Orbiter EUI, March 2025 · ESA & NASA/Solar Orbiter/EUI team · arrows: schematic', 104, 650, 1, 18, muted);
}

// ── 22 Christmas Eve at Venus ─────────────────────────────────────────────
function flyby2026(t: number, g: number) {
  night(g, 80, 73);
  const steps: [number, string, string][] = [
    [17, '2025: ≈ 17°', ''],
    [24, '24 Dec 2026: ≈ 24°', 'orbit tilts'],
    [24, '2028, 2029: Venus flybys', 'flybys follow'],
    [33, 'from June 2029: ≈ 33°', 'from june twenty twentynine'],
  ];
  let incl = 17;
  let flash = 0;
  steps.slice(1).forEach(([d, , ph]) => {
    const tt = phraseAt(ph);
    incl = mix(incl, d, ease(t, tt, tt + 1.6));
    flash = Math.max(flash, 1 - Math.abs(t - tt - 0.3) / 0.8);
  });
  // lime only while 24 or 33 is being spoken
  const l24 = phraseAt('twentyfour degrees'),
    l33 = phraseAt('thirtythree degrees');
  const lit = (t > l24 - 0.2 && t < l24 + 3) || (t > l33 - 0.2 && t < l33 + 3);
  staircase(t, g, incl * D, { flash: Math.max(0, flash), label: '≈ ' + Math.round(incl) + '°', labelCol: lit ? lime : ink, R: 300 });
  steps.forEach(([, lab, ph], i) => {
    const a = i === 0 ? 1 : on(t, ph, 0.8);
    label(lab, 1176, 110 + i * 34, a, 21, i === 0 ? muted : ink, 'right');
  });
  label('the high-latitude mission begins', 1176, 566, on(t, 'highlatitude', 1), 26, ink, 'right');
  note('ESA plan · tilt ×2 · schematic', 1, 636, true);
}
function viewLadder(t: number, g: number) {
  // the same south pole from 17°, 24° and 33° below: the polar cap opens up
  dusk(g, 0.3);
  [17, 24, 33].forEach((d, i) => {
    const a = i === 0 ? 1 : ease(t, -0.2 + i * 0.45, 0.4 + i * 0.45);
    const cx = 260 + i * 380,
      cy = 330,
      r = 150,
      B = -2 * d * D;
    c.save();
    c.globalAlpha = a;
    sunBall(cx, cy, r, B, { tex: true, spin: g * 0.04 + i, grid: 0.5, poles: 1, glow: 0.6, patches: capPatches(-1, '#ffe1cf', 70, 0.9, 51 + i) });
    c.restore();
    // how much of the cap poleward of 70° is visible: a filled outline
    const ring = path((u) => {
      const p = proj(cx, cy, r, B, -70 * D, u * tau);
      return [p[0], p[1]];
    }, 80);
    c.save();
    c.globalAlpha = 0.9 * a;
    line(ring, '#f0878f', 3);
    c.restore();
    label(d + '° below', cx, 560, a, 30, ink, 'center', 'title');
  });
  label('the polar cap (above 70°) opens up as the view steepens', 640, 100, ease(t, 0.2, 1.0), 24, ink, 'center');
  note('schematic · viewing angle exaggerated ×2', 1, 636);
}

// ── 23 The seed of the next cycle ─────────────────────────────────────────
function seedGrowth(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 140,
    x1 = 1090,
    y0 = 170,
    y1 = 540;
  snAxes(x0, y0, x1, y1, 2008, 2034, 2);
  const { X } = snCurve(x0, y0, x1, y1, 2008, 2034, 200, ease(t, 0.2, 3));
  void x1;
  const k = on(t, 'next minimum', 1.2);
  c.save();
  c.globalAlpha = k;
  c.fillStyle = grad(X(2029), 0, X(2032) - X(2029), 0, ['#a99cf000', '#a99cf066', '#a99cf000']);
  c.fillRect(X(2029), y0, X(2032) - X(2029), y1 - y0);
  c.restore();
  label('next minimum', X(2030.5), y0 + 40, k, 20, lilac, 'center', 'caps');
  label('expected ≈ 2030', X(2030.5), y0 + 66, k, 18, muted, 'center');
  // the new polar field growing as the cycle winds down: a schematic meter
  const kg = on(t, 'grow stronger', 6);
  const mx = X(2027.6),
    my = y1 - 10;
  c.fillStyle = grad(0, my - 200, 0, 200, ['#f0878f', '#63374a']);
  c.fillRect(mx - 16, my - 200 * kg, 32, 200 * kg);
  label('new polar field', mx + 26, my - 200 * kg + 14, kg, 20, ink, 'left');
  label('(schematic)', mx + 26, my - 200 * kg + 40, kg, 18, muted, 'left');
  label('the seed for the next cycle', 640, 110, on(t, 'that is the seed', 1), 26, ink, 'center', 'title');
}
function highWatch(t: number, g: number) {
  night(g, 80, 77);
  const k = ease(t, 0, 5);
  sunBall(640, 470, 260, -0.55, { tex: true, spin: g * 0.04, grid: 0.4, patches: capPatches(-1, '#9ea6ff', mix(80, 62, k), 1, 49) });
  craft(640, 120, 1.6, Math.PI, 1, true);
  c.setLineDash([8, 8]);
  line([[640, 150], [640, 300]], '#ffe1cf', 2.5);
  c.setLineDash([]);
  label('watched from higher than ever', 1180, 120, ease(t, 0.3, 1.2), 26, ink, 'right');
  note('schematic', 1, 690);
}
const stormySun = photoShot(() => P.oct171, 0.5, 0.5, 'SDO/AIA 171 Å, 8 Oct 2024, near maximum · NASA', 1.04, 0.03);

// ── 24 What we still don't know ───────────────────────────────────────────
function dynamoCut(t: number, g: number) {
  night(g, 80, 79);
  const cx = 440,
    cy = 420,
    R = 262;
  // a cut-away: core, radiative zone, tachocline at 0.7 R, convection zone
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2);
  c.closePath();
  c.clip();
  c.fillStyle = grad(cx, cy - R, R, 2 * R, ['#c46d65', '#873f40', '#63374a']);
  c.fillRect(cx, cy - R, R, 2 * R);
  const rz = c.createRadialGradient(cx, cy, 0, cx, cy, 0.7 * R);
  rz.addColorStop(0, '#fff4ea');
  rz.addColorStop(0.35, '#ffd9a8');
  rz.addColorStop(1, '#b073c4');
  c.fillStyle = rz;
  c.beginPath();
  c.arc(cx, cy, 0.7 * R, 0, tau);
  c.fill();
  // convection cells
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + ((i + 0.5) / 9) * Math.PI;
    const x = cx + Math.cos(a) * 0.85 * R,
      y = cy + Math.sin(a) * 0.85 * R;
    c.strokeStyle = '#ffe1cf55';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, 0.1 * R, g * 0.8 + i, g * 0.8 + i + 4.5);
    c.stroke();
  }
  c.restore();
  texBall(cx, cy, R, 0.1, g * 0.04);
  // redraw the cut over the left half of the globe
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2);
  c.closePath();
  c.clip();
  c.fillStyle = grad(cx, cy - R, R, 2 * R, ['#c46d65', '#873f40', '#63374a']);
  c.fillRect(cx, cy - R, R, 2 * R);
  c.fillStyle = rz;
  c.beginPath();
  c.arc(cx, cy, 0.7 * R, -Math.PI / 2, Math.PI / 2);
  c.closePath();
  c.fill();
  c.restore();
  const ks = on(t, 'near the surface', 1),
    kd = on(t, 'deep inside', 1);
  c.save();
  c.globalAlpha = ks;
  c.strokeStyle = '#ffe1cf';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(cx, cy, R - 10, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  c.globalAlpha = kd;
  c.strokeStyle = '#9ea6ff';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(cx, cy, 0.7 * R, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  c.restore();
  // leader lines from each label to its layer
  const sa = -0.55,
    da = 0.15;
  c.save();
  c.globalAlpha = ks;
  line([[1176 - 210, 196], [cx + Math.cos(sa) * (R - 10), cy + Math.sin(sa) * (R - 10)]], '#ffe1cf', 2);
  c.globalAlpha = kd;
  line([[1176 - 260, 396], [cx + Math.cos(da) * 0.7 * R, cy + Math.sin(da) * 0.7 * R]], '#9ea6ff', 2);
  c.restore();
  label('near the surface?', 1176, 190, ks, 26, '#ffe1cf', 'right');
  label('or deep down,', 1176, 390, kd, 26, '#9ea6ff', 'right');
  label('where layers grind?', 1176, 422, kd, 26, '#9ea6ff', 'right');
  label('the tachocline, ≈ 70% of the way out', 1176, 456, kd, 18, muted, 'right');
  label('where is the magnetism made?', 104, 110, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  note('cut-away · schematic', 1, 636, true);
}
function flowCells(t: number, g: number) {
  // ch 24: follow one patch of old field to the pole, then down: one deep loop, or stacked shallow ones?
  dusk(g, 0.25);
  const R = 360,
    cy = 520;
  const quad = (cx: number, cells: number, a: number) => {
    c.save();
    c.globalAlpha = a;
    c.fillStyle = grad(cx, cy - R, R, R, ['#c46d65', '#63374a']);
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, R, -Math.PI / 2, 0);
    c.closePath();
    c.fill();
    c.fillStyle = '#2e1d2d';
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, 0.66 * R, -Math.PI / 2, 0);
    c.closePath();
    c.fill();
    c.restore();
    label('pole', cx - 8, cy - R + 14, a, 18, muted, 'right');
    label('equator', cx + R, cy + 28, a, 18, muted, 'right');
  };
  // a closed path in the meridional plane: poleward at the surface, down at the pole, back at depth rd, up at the equator
  const loop = (cx: number, rd: number) => {
    const P2 = (r: number, th: number): [number, number] => [cx + r * Math.cos(th), cy + r * Math.sin(th)];
    const pts: [number, number][] = [];
    const rs = 0.95 * R,
      e = -0.08,
      p = -1.47;
    for (let i = 0; i <= 60; i++) pts.push(P2(rs, mix(e, p, i / 60)));
    for (let i = 1; i <= 15; i++) pts.push(P2(mix(rs, rd, i / 15), p));
    for (let i = 1; i <= 60; i++) pts.push(P2(rd, mix(p, e, i / 60)));
    for (let i = 1; i <= 15; i++) pts.push(P2(mix(rd, rs, i / 15), e));
    return pts; // 151 points; index 60 = the pole
  };
  const L1 = loop(180, 0.72 * R),
    L2 = loop(720, 0.86 * R);
  // the two alternatives: a single deep cell, or three stacked shallow ones (only the top one carries our patch)
  const k1 = Math.max(on(t, 'one great loop', 1), ease(t, 0.2, 1) * 0.5),
    k2 = Math.max(on(t, 'several stacked layers', 1), ease(t, 0.2, 1) * 0.5);
  quad(180, 1, k1);
  quad(720, 3, k2);
  const drawLoop = (pts: [number, number][], a: number, col: string) => {
    c.save();
    c.globalAlpha = a;
    line(pts.slice(60, 151), col, 2.5);
    c.restore();
  };
  const ks = on(t, 'does the flow sink', 1);
  drawLoop(L1, ks * k1, '#9ea6ff');
  drawLoop(L2, ks * k2, '#9ea6ff');
  // the other stacked layers below the top cell
  for (const [r0, r1] of [[0.8, 0.74], [0.72, 0.68]]) {
    c.save();
    c.globalAlpha = on(t, 'several stacked layers', 1) * 0.8;
    for (const [rr, col] of [[r0, '#ffe1cf'], [r1, '#9ea6ff']] as const) line(path((u) => [720 + rr * R * Math.cos(mix(-1.45, -0.1, u)), cy + rr * R * Math.sin(mix(-1.45, -0.1, u))], 50), col, 2);
    c.restore();
  }
  // the surface current, always shown
  for (const cx of [180, 720]) line(path((u) => [cx + 0.95 * R * Math.cos(mix(-0.08, -1.47, u)), cy + 0.95 * R * Math.sin(mix(-0.08, -1.47, u))], 60), '#ffe1cf', 3);
  // the patch: surface leg, a pause at the pole, then each return trip, then it keeps cycling
  const ts = phraseAt('the surface current'),
    tq = phraseAt('does the flow sink'),
    t1 = phraseAt('one great loop'),
    t2 = phraseAt('several stacked layers');
  const surf = ease(t, ts < 1e3 ? ts : 2.6, (ts < 1e3 ? ts : 2.6) + 2.8) * 0.4;
  const leg = (start: number, dur: number) => {
    if (t < start) return surf;
    const u = 0.4 + 0.6 * clamp((t - start) / dur);
    return t - start < dur ? u : (0.4 + ((t - start - dur) / 7) * 1.0) % 1;
  };
  const u1 = leg(Math.min(tq < 1e3 ? tq : 7.2, t1 < 1e3 ? t1 - 1.5 : 8), 3.4),
    u2 = leg(t2 < 1e3 ? t2 - 0.6 : 10, 2.6);
  for (const [pts, u, a] of [[L1, u1, k1], [L2, u2, k2]] as const) {
    const [px, py] = pts[Math.min(150, Math.floor(u * 150))];
    lensGlow(px, py, 30, '#f0878f', 0.7 * a);
    dot(px, py, 8, '#f0878f');
  }
  label('one great loop?', 180 + R / 2, 112, on(t, 'one great loop', 1), 30, ink, 'center', 'title');
  label('stacked layers?', 720 + R / 2, 112, on(t, 'several stacked layers', 1), 30, ink, 'center', 'title');
  seqLabels(t, [['the surface current', 'old field rides the surface flow to the pole'], ['how does it get back', '…but how does it get back?'], ['disagree', 'measurements from Earth disagree', coral], ['in many models', 'in many models, this return flow sets the pace of the cycle'], ['the answer depends', 'near the poles: barely measured']], 640, 600, 22, 'center');
  const kp = on(t, 'the answer depends', 1);
  for (const cx of [180, 720]) ringAt(cx + 0.83 * R * Math.cos(-1.4), cy + 0.83 * R * Math.sin(-1.4), 62, kp, '#fff4ea', 3);
  note('cross-sections · schematic · flux-transport models', 1, 636, true);
}
function weakCycle(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 140,
    x1 = 1140,
    y0 = 170,
    y1 = 540;
  snAxes(x0, y0, x1, y1, 1990, 2026, 4);
  const { X, Y } = snCurve(x0, y0, x1, y1, 1990, 2026, 220, ease(t, 0.2, 3));
  const k = on(t, 'around 2008', 1);
  c.save();
  c.globalAlpha = k;
  c.fillStyle = grad(X(2007), 0, X(2010) - X(2007), 0, ['#9ea6ff00', '#9ea6ff66', '#9ea6ff00']);
  c.fillRect(X(2007), y0, X(2010) - X(2007), y1 - y0);
  c.restore();
  label('weak polar fields', X(2008.5), y0 + 30, k, 20, '#9ea6ff', 'center');
  const kw = on(t, 'feeblest in about', 1);
  ringAt(X(2014.3), Y(116.4), 40, kw, '#ffe1cf', 3);
  label('cycle 24: the weakest in about a century', X(2014.3), Y(116.4) - 56, kw, 22, ink, 'center');
  label('cycle 23', X(2001.9), Y(180.3) - 20, ease(t, 1, 2), 18, muted, 'center');
  label('nobody could see the polar flows', 640, 110, on(t, 'nobody could see', 1), 26, coral, 'center');
}

// ── 25 The other side of the Sun ──────────────────────────────────────────
function recap(t: number, g: number) {
  const s1 = phraseAt('ulysses climbed'),
    s2 = phraseAt('parker dived'),
    s3 = phraseAt('solar orbiter finally');
  if (t < s1) {
    full('min171', 1.06, 0.02, 0.5, 0.5, t);
    scrim(200);
    label('Over 400 years, from one side', 104, 600, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
    label('SDO/AIA 171 Å, Dec 2019 · NASA', 104, 650, 1, 18, muted);
  } else if (t < s2) {
    full('ulyssesDeploy', 1.1, 0.02, 0.5, 0.5, t);
    scrim(200);
    label('Ulysses: felt the wind, blind', 104, 600, ease(t, s1 + 0.2, s1 + 1), 30, ink, 'left', 'title');
    label('STS-41 · NASA', 104, 650, 1, 18, muted);
  } else if (t < s3) {
    dusk(g, 0.3);
    soft(P.wisprB, 700, 360, 1000, 760, 1.02 + 0.02 * (t - s2), 0.5, 0.5);
    scrim(200);
    label('Parker: through the boundary', 104, 600, ease(t, s2 + 0.2, s2 + 1), 30, ink, 'left', 'title');
    label('WISPR · NASA/Johns Hopkins APL/NRL', 104, 650, 1, 18, muted);
  } else {
    full('southPole', 1.1, 0.025, 0.5, 0.5, t - s3);
    scrim(200);
    label('Solar Orbiter: a pole that had just flipped', 104, 600, ease(t, s3 + 0.2, s3 + 1), 30, ink, 'left', 'title');
    label('Solar Orbiter EUI · ESA & NASA/Solar Orbiter/EUI team', 104, 650, 1, 18, muted);
  }
}
function sphereTurn(t: number, g: number) {
  night(g, 100, 83);
  const B = -mix(0, 60, ease(t, 0.2, 7)) * D;
  sunBall(640, 380, 280, B, { tex: true, spin: g * 0.05, grid: 0.5, poles: 1 });
  label('a sphere with a top and a bottom', 640, 80, ease(t, 0.5, 1.5), 28, ink, 'center', 'title');
  note('schematic', 1, 690);
}
function venusBridge(t: number, g: number) {
  dusk(g, 0.45);
  soft(P.solohi, 640, 360, 900, 700, 1.12 + 0.03 * t, 0.2, 0.58);
  const [vx, vy] = framedPoint(P.solohi, 640, 360, 900, 700, 1.12 + 0.03 * t, 0.2, 0.58, 0.19, 0.6875);
  ringAt(vx, vy, 40, ease(t, 0.5, 1.5), '#fff4ea', 3);
  label('Next: Venus', 104, 548, ease(t, 0.8, 1.8), 44, ink, 'left', 'title');
  label('the last photographs from its surface', 106, 590, ease(t, 1.4, 2.4), 22, muted);
  label('SoloHI · ESA & NASA/Solar Orbiter/SoloHI team (NRL)', 104, 670, 1, 18, muted);
}

function credits(t: number) {
  // type on the left only: the right side stays clear for YouTube's end screen
  c.fillStyle = grad(0, 0, W * 0.4, H, ['#07061a', '#120d26', '#2a1530']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Solar Orbiter EUI, PHI, SPICE, SoloHI · ESA & NASA/Solar Orbiter teams',
    'EUI · D. Berghmans/ROB · mosaic processing E. Kraaikamp · PHI · J. Hirzberger',
    'Solar Orbiter illustrations · ESA/ATG medialab',
    'Ulysses impression · ESA · wind speeds after McComas et al.',
    'Launch footage · NASA/Chris Chamberland · photos NASA/Bill Ingalls, NASA',
    'SDO/AIA and HMI · NASA/SDO and the AIA and HMI teams · NASA SVS/T. Bridgman',
    'WISPR · NASA/Johns Hopkins APL/NRL',
    'Sunspot numbers · NOAA SWPC',
    'Galileo 1612, Scheiner 1625/1630, Fizeau & Foucault 1845 (public domain)',
    'Globes, orbits, cut-aways and bars: schematic',
  ];
  text('The First Images of the Sun’s Poles', 104, 150, 34, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 104, 206 + i * 34, ease(t, 0.4 + i * 0.2, 1.0 + i * 0.2), 18, muted));
  text('Mysteries of the Sky', 106, 560, 20, lilac, 'left', 'caps');
}

/** Diagrams drawn a little larger so they fill the frame. */
const big = (f: (t: number, g: number) => void, k = 1.06) => (t: number, g: number) => {
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(k, k);
  c.translate(-W / 2, -H / 2);
  f(t, g);
  c.restore();
};
const scenes: Record<string, (t: number, g: number) => void> = {
  archive,
  rimSliver: (t) => rimSliver(t),
  rimMemory,
  climbTease,
  promise,
  title: (t) => title(t),
  eclipticPlane,
  viewFromEarth,
  coinRim,
  velocityTurn,
  deltaV,
  slingTease,
  ulyssesDeploy,
  ulyssesRoute,
  ulyssesArt,
  windDial,
  coronalHole: (t) => coronalHole(t),
  ulyssesTimeline: big(ulyssesTimeline, 1.03),
  ulyssesEnd,
  cycleCurve: big(cycleCurve, 1.03),
  barMagnet,
  seedPole,
  sunspotPairs,
  conveyor,
  flipCaps,
  rimPixels: (t) => rimPixels(t),
  flipQuestion,
  solarMax: big(solarMax, 1.03),
  may2024: (t) => may2024(t),
  spaceWeather,
  polesForecast,
  closerOrHigher,
  parkerPhoto,
  parkerPerihelion,
  parkerFlat,
  wispr,
  currentSheet,
  sheetFly,
  soloLaunch,
  soloShield,
  soloDoors,
  perihelionMap,
  campfires,
  soloVenus,
  venusLadder,
  oldAngle,
  mosaicHero: (t) => mosaicHero(t),
  mosaicPoles: (t) => mosaicPoles(t),
  archiveEcho,
  flyby2025,
  viewLift,
  pointing,
  tiltHero: (t) => tiltHero(t),
  southPoleZoom: (t) => southPoleZoom(t),
  phiVisible: (t) => phiVisible(t),
  magPeek: (t) => magPeek(t),
  northPole,
  magnetogram,
  bothPoles,
  networkDrift,
  conveyorEnd,
  slantView,
  orbitWindow,
  openList,
  flyby2026,
  viewLadder,
  seedGrowth: big(seedGrowth, 1.03),
  highWatch,
  stormySun: (t) => stormySun(t),
  dynamoCut,
  flowCells,
  weakCycle: big(weakCycle, 1.03),
  recap,
  sphereTurn,
  venusBridge,
  credits: (t) => credits(t),
};
void lim;
void cutTo;
arriveByMosaic(MOSAIC);
// A canvas shot that follows real footage (or opens a chapter after footage) has no
// canvas to dissolve from; it starts at full strength instead of dipping through night.
const sceneFrame = episodeFrame(scenes);
Object.assign(window, {
  sunPolesFrame: (k: string, t: number, cur?: Cue) => sceneFrame(k, t, cur && !cur.prev ? { ...cur, prev: k.split('~')[0] } : cur),
});
