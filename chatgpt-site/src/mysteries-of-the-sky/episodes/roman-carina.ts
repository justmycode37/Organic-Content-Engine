// "The Carina Nebula in a Billion Pixels". One picture, ever deeper: NASA's Roman Space
// Telescope first-light mosaic of the Gum 31 / NGC 3324 region (released 7 December 2026),
// explored as five nested levels by a "deep camera" that stacks the full mosaic, native-
// resolution crops and Roman's own close-ups in one coordinate frame. Hubble (2008), Webb
// (2022), ESO and Hubble Eta Carinae images are real, palette-graded. Diagrams are labelled
// schematic.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, load, setTimeline, episodeFrame, arriveByMosaic, cutTo, lockCamera, cue as shotCue } from './aurora-core.ts';
import { dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, sphere, framed, framedPoint, label as skyLabel, stars, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './roman-carina/words.json';
import fullUrl from './roman-carina/full.jpg';
import bubbleUrl from './roman-carina/bubble.jpg';
import zoneUrl from './roman-carina/cliffzone.jpg';
import rcliffsUrl from './roman-carina/rcliffs.jpg';
import rmidUrl from './roman-carina/rmid.jpg';
import rstarUrl from './roman-carina/rstar.jpg';
import rpixelsUrl from './roman-carina/rpixels.png';
import eastUrl from './roman-carina/east.jpg';
import rjetUrl from './roman-carina/rjet.jpg';
import rembeddedUrl from './roman-carina/rembedded.jpg';
import rgalaxyUrl from './roman-carina/rgalaxy.jpg';
import rpnUrl from './roman-carina/rpn.jpg';
import rjewelUrl from './roman-carina/rjewel.jpg';
import webbUrl from './roman-carina/webb.jpg';
import webbdeepUrl from './roman-carina/webbdeep.jpg';
import webbknobUrl from './roman-carina/webbknob.jpg';
import hubbleUrl from './roman-carina/hubble.jpg';
import hubbleridgeUrl from './roman-carina/hubbleridge.jpg';
import hcarinaUrl from './roman-carina/hcarina.jpg';
import esocarinaUrl from './roman-carina/esocarina.jpg';
import etacarUrl from './roman-carina/etacar.jpg';
import etauvUrl from './roman-carina/etauv.jpg';

setTimeline(words as [string, number][]);
const raw = {
  full: load(fullUrl),
  bubble: load(bubbleUrl),
  zone: load(zoneUrl),
  rcliffs: load(rcliffsUrl),
  rmid: load(rmidUrl),
  rstar: load(rstarUrl),
  rpixels: load(rpixelsUrl),
  east: load(eastUrl),
  rjet: load(rjetUrl),
  rembedded: load(rembeddedUrl),
  rgalaxy: load(rgalaxyUrl),
  rpn: load(rpnUrl),
  rjewel: load(rjewelUrl),
  webb: load(webbUrl),
  webbdeep: load(webbdeepUrl),
  webbknob: load(webbknobUrl),
  hubble: load(hubbleUrl),
  hubbleridge: load(hubbleridgeUrl),
  hcarina: load(hcarinaUrl),
  esocarina: load(esocarinaUrl),
  etacar: load(etacarUrl),
  etauv: load(etauvUrl),
};
const P: Record<string, HTMLCanvasElement> = {};

// ── Grade ─────────────────────────────────────────────────────────────────
/** The channel grade: levels, a night → plum → wine → coral → cream map, part of the photo's
 * own colour kept. The Roman layers share one set of levels (taken from the full mosaic), so
 * the deep camera's crossfades between them do not shift in brightness. */
const duskStops: [number, number[]][] = [[0, [4, 4, 17]], [0.25, [46, 29, 45]], [0.5, [99, 55, 74]], [0.72, [196, 109, 101]], [1, [255, 241, 234]]];
function duskAt(x: number) {
  for (let i = 0; i < duskStops.length - 1; i++) {
    const [a, ca] = duskStops[i],
      [b, cb] = duskStops[i + 1];
    if (x <= b) return ca.map((v, j) => v + (cb[j] - v) * ((x - a) / (b - a)));
  }
  return duskStops[duskStops.length - 1][1];
}
type Img = HTMLImageElement | HTMLCanvasElement;
type GradeOpts = { own?: number; gamma?: number; sat?: number; hiCut?: number; crush?: number; levels?: [number, number] };
function levelsOf(img: Img, hiCut = 0.004) {
  const g = document.createElement('canvas');
  g.width = img.width;
  g.height = img.height;
  const x = g.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const p = x.getImageData(0, 0, g.width, g.height).data,
    n = p.length / 4,
    hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) hist[Math.min(255, Math.round(0.299 * p[i * 4] + 0.587 * p[i * 4 + 1] + 0.114 * p[i * 4 + 2]))]++;
  let lo = 0,
    hi = 255,
    acc = 0;
  for (; lo < 255 && (acc += hist[lo]) < n * 0.01; lo++);
  acc = 0;
  for (; hi > lo + 1 && (acc += hist[hi]) < n * hiCut; hi--);
  return [lo, hi] as [number, number];
}
function duskGrade(img: Img, { own = 0.42, gamma = 0.85, sat = 1.3, hiCut = 0.004, crush = 0, levels }: GradeOpts = {}) {
  const g = document.createElement('canvas');
  g.width = img.width;
  g.height = img.height;
  const x = g.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, g.width, g.height),
    p = d.data,
    n = p.length / 4;
  const [lo, hi] = levels ?? levelsOf(img, hiCut);
  const lut = Array.from({ length: 256 }, (_, v) => duskAt(clamp((clamp((v - lo) / (hi - lo)) - crush) / (1 - crush)) ** gamma));
  for (let i = 0; i < n; i++) {
    const l = 0.299 * p[i * 4] + 0.587 * p[i * 4 + 1] + 0.114 * p[i * 4 + 2],
      m = lut[Math.min(255, Math.max(0, Math.round(l)))];
    const k = clamp((l - lo) / (hi - lo)) / Math.max(1, l);
    for (let j = 0; j < 3; j++) {
      const own0 = (l + (p[i * 4 + j] - l) * sat) * k * 255;
      const v = m[j] * (1 - own) + Math.min(255, Math.max(0, own0)) * own;
      p[i * 4 + j] = 128 + (v - 128) * 1.08;
    }
  }
  x.putImageData(d, 0, 0);
  return g;
}
/** A copy whose edges fade to transparent, so a finer layer melts into the coarser one. */
function feather(src: HTMLCanvasElement, f = 0.08) {
  const g = document.createElement('canvas');
  g.width = src.width;
  g.height = src.height;
  const x = g.getContext('2d')!;
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'destination-out';
  const fw = src.width * f,
    fh = src.height * f;
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
    [0, 0, fw, 0, 0, 0, fw, src.height],
    [src.width, 0, src.width - fw, 0, src.width - fw, 0, fw, src.height],
    [0, 0, 0, fh, 0, 0, src.width, fh],
    [0, src.height, 0, src.height - fh, 0, src.height - fh, src.width, fh],
  ]) {
    const e = x.createLinearGradient(x0, y0, x1, y1);
    e.addColorStop(0, '#000f');
    e.addColorStop(1, '#0000');
    x.fillStyle = e;
    x.fillRect(rx, ry, rw, rh);
  }
  return g;
}
/** The same picture seen by a far less sharp telescope (for the "older telescopes" beat). */
function soften(src: HTMLCanvasElement, k: number) {
  const s = document.createElement('canvas');
  s.width = Math.max(2, Math.round(src.width / k));
  s.height = Math.max(2, Math.round(src.height / k));
  const sx = s.getContext('2d')!;
  sx.imageSmoothingQuality = 'high';
  sx.drawImage(src, 0, 0, s.width, s.height);
  const g = document.createElement('canvas');
  g.width = src.width;
  g.height = src.height;
  const x = g.getContext('2d')!;
  x.imageSmoothingQuality = 'high';
  x.drawImage(s, 0, 0, g.width, g.height);
  return g;
}
/** Roman's close-up was processed separately from the mosaic; its large-scale tone is
 * matched to the mosaic underneath (a smooth per-channel offset field; the mosaic sits ~30 levels brighter), so the deep camera's
 * layers meet without a visible box. `box` maps the image into close-up fractions. */
function gainField(zone: Img, close: Img) {
  const gw = 48,
    gh = 27;
  const small = (img: CanvasImageSource, w: number, h: number) => {
    const s = document.createElement('canvas');
    s.width = w;
    s.height = h;
    const x = s.getContext('2d')!;
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, w, h);
    return x.getImageData(0, 0, w, h).data;
  };
  const zw = 160,
    zh = 90,
    zs = small(zone, zw, zh),
    cs = small(close, gw, gh);
  const zoneAt = (u: number, v: number, ch: number) => {
    const x = clamp((u - 0.3537) / 0.2666) * (zw - 1),
      y = clamp((v - 0.5844) / 0.2412) * (zh - 1);
    const x0 = Math.floor(x),
      y0 = Math.floor(y),
      x1 = Math.min(zw - 1, x0 + 1),
      y1 = Math.min(zh - 1, y0 + 1),
      fx = x - x0,
      fy = y - y0;
    const at = (xx: number, yy: number) => zs[(yy * zw + xx) * 4 + ch];
    return mix(mix(at(x0, y0), at(x1, y0), fx), mix(at(x0, y1), at(x1, y1), fx), fy);
  };
  let g = new Float32Array(gw * gh * 3);
  for (let j = 0; j < gh; j++)
    for (let i = 0; i < gw; i++) {
      const [u, v] = cliffUV((i + 0.5) / gw, (j + 0.5) / gh);
      for (let ch = 0; ch < 3; ch++) g[(j * gw + i) * 3 + ch] = Math.min(90, Math.max(-90, zoneAt(u, v, ch) - cs[(j * gw + i) * 4 + ch]));
    }
  for (let pass = 0; pass < 3; pass++) {
    const n = new Float32Array(g.length);
    for (let j = 0; j < gh; j++)
      for (let i = 0; i < gw; i++)
        for (let ch = 0; ch < 3; ch++) {
          let sum = 0,
            k = 0;
          for (let dj = -1; dj <= 1; dj++)
            for (let di = -1; di <= 1; di++) {
              const ii = i + di,
                jj = j + dj;
              if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue;
              sum += g[(jj * gw + ii) * 3 + ch];
              k++;
            }
          n[(j * gw + i) * 3 + ch] = sum / k;
        }
    g = n;
  }
  return (lx: number, ly: number, ch: number) => {
    const x = clamp(lx) * gw - 0.5,
      y = clamp(ly) * gh - 0.5;
    const x0 = Math.max(0, Math.min(gw - 1, Math.floor(x))),
      y0 = Math.max(0, Math.min(gh - 1, Math.floor(y))),
      x1 = Math.min(gw - 1, x0 + 1),
      y1 = Math.min(gh - 1, y0 + 1),
      fx = clamp(x - x0),
      fy = clamp(y - y0);
    const at = (xx: number, yy: number) => g[(yy * gw + xx) * 3 + ch];
    return mix(mix(at(x0, y0), at(x1, y0), fx), mix(at(x0, y1), at(x1, y1), fx), fy);
  };
}
/** Apply the gain field to an image covering close-up fractions [lx0, lx1] × [ly0, ly1]. */
function matched(img: Img, gain: ReturnType<typeof gainField>, lx0: number, ly0: number, lx1: number, ly1: number) {
  const g = document.createElement('canvas');
  g.width = img.width;
  g.height = img.height;
  const x = g.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, g.width, g.height),
    p = d.data;
  // Gain sampled on a coarse grid, then interpolated per pixel row.
  for (let yy = 0; yy < g.height; yy++) {
    const ly = mix(ly0, ly1, (yy + 0.5) / g.height);
    for (let xx = 0; xx < g.width; xx++) {
      const lx = mix(lx0, lx1, (xx + 0.5) / g.width),
        i = (yy * g.width + xx) * 4;
      for (let ch = 0; ch < 3; ch++) p[i + ch] = Math.min(255, Math.max(0, p[i + ch] + gain(lx, ly, ch)));
    }
  }
  x.putImageData(d, 0, 0);
  return g;
}
const roman = ['full', 'bubble', 'zone', 'rcliffs', 'rmid', 'rstar', 'rpixels'];
const gradeOpts: Record<string, GradeOpts> = {
  esocarina: { own: 0.5 },
  hcarina: { own: 0.5 },
  webb: { own: 0.5 },
  webbdeep: { own: 0.5 },
  webbknob: { own: 0.5 },
  hubble: { own: 0.5 },
  hubbleridge: { own: 0.5 },
  etacar: { own: 0.5, hiCut: 0.002 },
  etauv: { own: 0.55, hiCut: 0.002 },
};
Object.assign(window, {
  motionAssetsReady: Promise.all(Object.values(raw).map((i) => i.decode())).then(() => {
    const levels = levelsOf(raw.full);
    const gain = gainField(raw.zone, raw.rcliffs);
    const src: Record<string, Img> = { ...raw };
    src.rcliffs = matched(raw.rcliffs, gain, 0, 0, 1, 1);
    src.rmid = matched(raw.rmid, gain, 670 / 3834, 916 / 2157, 1630 / 3834, 1456 / 2157);
    src.rstar = matched(raw.rstar, gain, 1291 / 3834, 625 / 2157, 2251 / 3834, 1165 / 2157);
    src.rpixels = matched(raw.rpixels, gain, 1070 / 3834, 1141 / 2157, 1230 / 3834, 1231 / 2157);
    for (const [k, img] of Object.entries(src)) P[k] = duskGrade(img, roman.includes(k) ? { levels, gamma: 1.55, crush: 0.08, own: 0.5 } : gradeOpts[k]);
    // NASA's own colours, for "the colours are a translation".
    P.fullTrue = duskGrade(raw.full, { levels, own: 1, sat: 1, gamma: 1.55, crush: 0.08 });
    for (const k of ['bubble', 'zone', 'rcliffs', 'rmid', 'rpixels']) P[k + 'F'] = feather(P[k], k === 'rpixels' ? 0.05 : 0.08);
    P.rcliffsSoft = soften(P.rcliffs, 20);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
function tail() {
  if (shotCue.prev && shotCue.key === shotCue.prev) return 0;
  return clamp((shotCue.left - 0.15) / 0.6);
}
/** Zoom of an alternate framing ("key~zoom:x:y"), as episodeFrame applies it about the centre. */
function frameZoom() {
  const f = shotCue.key.split('~')[1];
  if (!f) return 1;
  return Math.min(1.15, Number(f.split(':')[0])) * (1 + 0.006 * Math.min(shotCue.t, 12));
}
/** Labels stay where they were on screen when a framing pushes in, so none leave the safe area. */
const label: typeof skyLabel = (s, x, y, a, size = 22, ...rest) => {
  const z = frameZoom();
  skyLabel(s, 640 + (x - 640) / z, 360 + (y - 360) / z, a * tail(), size / z, ...rest);
};
/** A number that is lime only while it is being spoken, ink before and after. */
function num(s: string, x: number, y: number, t: number, phrase: string, size = 30, align: CanvasTextAlign = 'left', style: 'sans' | 'title' | 'italic' | 'caps' = 'title', a?: number) {
  const alpha = a ?? on(t, phrase, 0.6);
  const hot = on(t, phrase, 0.3) * (1 - ease(t, cue(phrase) + 2.6, cue(phrase) + 3.4));
  label(s, x, y, alpha * (1 - hot), size, ink, align, style);
  label(s, x, y, alpha * hot, size, lime, align, style);
}
const schematic = (t: number, s = 'schematic') => label(s, 1176, 636, ease(t, 0.4, 1.2), 18, muted, 'right', 'italic');
const caption = (t: number, s: string) => label(s, 104, 636, ease(t, 0.5, 1.5), 18, muted);
function night(g: number, n = 120, seed = 3) {
  c.fillStyle = grad(0, 0, W * 0.4, H, ['#07061a', '#0d0a1e', '#160f28']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, n, seed, 0.3);
}
function shade(a: number, col = '4,4,17') {
  c.fillStyle = `rgba(${col},${a})`;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function leftShade(a = 0.75, w = 0.6) {
  c.fillStyle = grad(0, 0, W * w, 0, [`rgba(4,4,17,${a})`, 'rgba(4,4,17,0)']);
  c.fillRect(-40, -40, W * w + 40, H + 80);
}
/** 'phrase' ramps on the spoken phrase, '@s' at s seconds, 'phrase|@s' falls back to s. */
function noteAlpha(t: number, ph: string) {
  const [phrase, at] = ph.startsWith('@') ? ['', ph] : ph.split('|');
  if (phrase && cue(phrase) < 1e3) return on(t, phrase, 1);
  return at ? ease(t, Number(at.slice(1)), Number(at.slice(1)) + 1) : 0;
}
/** A photo with a caption and stacked notes; a note whose third entry is a phrase is a
 * spoken number (lime while it is said). */
function photo(key: string, fx: number, fy: number, cap: string, zoom = 1.05, rate = 0.03, notes: [string, string, string?][] = []) {
  return (t: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    framed(P[key], W / 2, H / 2, W + 80, H + 80, zoom + rate * t, fx, fy);
    if (notes.length) leftShade(0.72, 0.62);
    scrim();
    notes.forEach(([s, ph, spoken], i) => {
      const y = 180 + i * 56,
        size = i === 0 ? 34 : 26;
      if (spoken) num(s, 104, y, t, spoken, size, 'left', i === 0 ? 'title' : 'sans', noteAlpha(t, ph));
      else label(s, 104, y, noteAlpha(t, ph), size, i === 0 ? ink : blush, 'left', i === 0 ? 'title' : 'sans');
    });
    caption(t, cap);
  };
}

// ── The deep camera ───────────────────────────────────────────────────────
// World units: x = fraction of the mosaic's width, y = x-units downwards (the mosaic is
// 1 wide and A tall). A camera is a centre (u, v as fractions of width and height), a
// visible width w and a roll r. Roman's own Cosmic Cliffs close-up sits rotated in the
// mosaic; the native crops below it share its frame.
const A = 3731 / 6000;
const TH = (-10 * Math.PI) / 180;
type Cam = { u: number; v: number; w: number; r?: number };
const CL = { u: 0.489, v: 0.71, w: 0.0854, h: 0.0773 * A };
/** A point of the Roman close-up (fractions of its width/height) in mosaic (u, v). */
function cliffUV(lx: number, ly: number): [number, number] {
  const dx = (lx - 0.5) * CL.w,
    dy = (ly - 0.5) * CL.h;
  return [CL.u + dx * Math.cos(TH) - dy * Math.sin(TH), CL.v + (dx * Math.sin(TH) + dy * Math.cos(TH)) / A];
}
type Layer = { key: string; x: number; y: number; w: number; h: number; rot: number; d: number; fade: [number, number]; nn?: boolean; f: number };
function cliffLayer(key: string, lx: number, ly: number, lw: number, lh: number, d: number, fade: [number, number], f: number, nn = false): Layer {
  const [u, v] = cliffUV(lx, ly);
  return { key, x: u, y: v * A, w: lw * CL.w, h: lh * CL.h, rot: TH, d, fade, nn, f };
}
// d = image pixels per world unit; a layer fades in as its parent is enlarged by `fade`.
const layers: Layer[] = [
  { key: 'full', x: 0.5, y: 0.5 * A, w: 1, h: A, rot: 0, d: 2400, fade: [0, 0], f: 0 },
  { key: 'bubbleF', x: 0.445, y: 0.6085 * A, w: 0.512, h: 0.463 * A, rot: 0, d: 4688, fade: [0.5, 1], f: 0.08 },
  { key: 'zoneF', x: 0.487, y: 0.705 * A, w: 0.2666, h: 0.2412 * A, rot: 0, d: 6000, fade: [0.55, 1.05], f: 0.08 },
  cliffLayer('rcliffsF', 0.5, 0.5, 1, 1, 28100, [0.6, 1.2], 0.08),
  cliffLayer('rmidF', 1150 / 3834, 1186 / 2157, 960 / 3834, 540 / 2157, 44900, [0.8, 1.4], 0.08),
  cliffLayer('rpixelsF', 1150 / 3834, 1186 / 2157, 160 / 3834, 90 / 2157, 44900, [4, 7], 0.05, true),
];
// Levels 4 and 5 sit on the cliff's glowing edge, at native pixel (1150, 1186) of the close-up.
const [MU, MV] = cliffUV(1150 / 3834, 1186 / 2157);
const [JU, JV] = [MU, MV];
// The single pixel we land on: a faint star, column PX, row PY of the 160 × 90 native crop.
const PX = 36,
  PY = 55;
const P1 = cliffUV((1070 + PX + 0.5) / 3834, (1141 + PY + 0.5) / 2157);
const WHOLE: Cam = { u: 0.5, v: 0.5, w: 1.2 },
  FULL: Cam = { u: 0.5, v: 0.5, w: 0.84 },
  BUBBLE: Cam = { u: 0.445, v: 0.6085, w: 0.512 },
  ZONE: Cam = { u: 0.487, v: 0.705, w: 0.2666 },
  CLIFF: Cam = { u: CL.u, v: CL.v, w: CL.w * 0.94, r: TH },
  MID: Cam = { u: JU, v: JV, w: ((CL.w * 960) / 3834) * 0.94, r: TH },
  PIX: Cam = { u: MU, v: MV, w: ((CL.w * 160) / 3834) * 1.0, r: TH },
  ONEPIX: Cam = { u: P1[0], v: P1[1], w: (CL.w * 14) / 3834, r: TH };
/** Zoom from a to b as if diving at a fixed point: log-even in scale. */
function glide(a: Cam, b: Cam, f: number): Cam {
  const w = Math.exp(mix(Math.log(a.w), Math.log(b.w), f));
  const g = Math.abs(a.w - b.w) < 1e-9 ? f : (a.w - w) / (a.w - b.w);
  return { u: mix(a.u, b.u, g), v: mix(a.v, b.v, g), w, r: mix(a.r ?? 0, b.r ?? 0, g) };
}
/** Camera through a list of [time, camera] keys, eased between them. */
function path(t: number, keys: [number, Cam][]): Cam {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i],
      [t1, b] = keys[i + 1];
    if (t <= t1) return glide(a, b, ease(t, t0, t1));
  }
  return keys[keys.length - 1][1];
}
function toScreen(cam: Cam, u: number, v: number): [number, number] {
  const s = W / cam.w,
    r = -(cam.r ?? 0);
  const dx = (u - cam.u) * s,
    dy = (v - cam.v) * A * s;
  return [W / 2 + dx * Math.cos(r) - dy * Math.sin(r), H / 2 + dx * Math.sin(r) + dy * Math.cos(r)];
}
function toWorld(cam: Cam, x: number, y: number): [number, number] {
  const s = W / cam.w,
    r = cam.r ?? 0;
  const dx = (x - W / 2) / s,
    dy = (y - H / 2) / s;
  return [cam.u + dx * Math.cos(r) - dy * Math.sin(r), cam.v * A + dx * Math.sin(r) + dy * Math.cos(r)];
}
function covers(L: Layer, cam: Cam) {
  for (const [x, y] of [[-60, -60], [W + 60, -60], [-60, H + 60], [W + 60, H + 60]]) {
    const [wx, wy] = toWorld(cam, x, y);
    const dx = wx - L.x,
      dy = wy - L.y;
    const lx = dx * Math.cos(-L.rot) - dy * Math.sin(-L.rot),
      ly = dx * Math.sin(-L.rot) + dy * Math.cos(-L.rot);
    if (Math.abs(lx) > L.w * (0.5 - L.f) || Math.abs(ly) > L.h * (0.5 - L.f)) return false;
  }
  return true;
}
/** Paint the mosaic through the camera, finer layers fading in as they are needed. */
function deep(cam: Cam, trueMix = 0) {
  c.fillStyle = '#04040f';
  c.fillRect(-40, -40, W + 80, H + 80);
  const s = W / cam.w;
  const alpha = layers.map((L, i) => (i === 0 ? 1 : ease(s / layers[i - 1].d, L.fade[0], L.fade[1])));
  let start = 0;
  layers.forEach((L, i) => {
    if (alpha[i] > 0.999 && covers(L, cam)) start = i;
  });
  c.save();
  // Deeper levels sit in the cliff's bright haze: one uniform contrast lift, so no seams.
  const k = clamp(Math.log(0.25 / cam.w) / Math.log(0.25 / 0.003));
  if (k > 0) c.filter = `brightness(${1 - 0.32 * k}) contrast(${1 + 0.55 * k}) saturate(${1 + 0.6 * k})`;
  c.translate(W / 2, H / 2);
  c.rotate(-(cam.r ?? 0));
  c.scale(s, s);
  c.translate(-cam.u, -cam.v * A);
  for (let i = start; i < layers.length; i++) {
    const L = layers[i];
    if (alpha[i] <= 0.001) continue;
    c.save();
    c.globalAlpha = alpha[i];
    c.translate(L.x, L.y);
    c.rotate(L.rot);
    c.imageSmoothingEnabled = !L.nn;
    c.drawImage(P[L.key], -L.w / 2, -L.h / 2, L.w, L.h);
    if (trueMix > 0 && L.key === 'full') {
      c.globalAlpha = trueMix;
      c.drawImage(P.fullTrue, -L.w / 2, -L.h / 2, L.w, L.h);
    }
    c.restore();
  }
  c.restore();
  c.filter = 'none';
  c.imageSmoothingEnabled = true;
}
type Box = { x: number; y: number; w: number; h: number; rot: number };
const cliffBox: Box = { x: CL.u, y: CL.v * A, w: CL.w, h: CL.h, rot: TH };
const midBox: Box = { ...layers[4], rot: TH };
function boxFromUV(u0: number, v0: number, u1: number, v1: number): Box {
  return { x: (u0 + u1) / 2, y: ((v0 + v1) / 2) * A, w: u1 - u0, h: (v1 - v0) * A, rot: 0 };
}
const bubbleBox = boxFromUV(0.189, 0.377, 0.701, 0.84);
function corners(cam: Cam, b: Box) {
  return [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ].map(([a, d]) => {
    const dx = a * b.w,
      dy = d * b.h;
    const x = b.x + dx * Math.cos(b.rot) - dy * Math.sin(b.rot),
      y = b.y + dx * Math.sin(b.rot) + dy * Math.cos(b.rot);
    return toScreen(cam, x, y / A);
  });
}
function outline(cam: Cam, b: Box, color: string, a: number, weight = 2.5) {
  if (a <= 0.01) return;
  const p = corners(cam, b);
  c.save();
  c.globalAlpha *= a * tail();
  line([...p, p[0]], color, weight);
  c.restore();
}
/** An ellipse in mosaic (u, v) coordinates, drawn through the camera. */
function ringUV(cam: Cam, u: number, v: number, ru: number, rv: number, color: string, a: number, weight = 2.5, dash = false) {
  if (a <= 0.01) return;
  const [x, y] = toScreen(cam, u, v),
    s = W / cam.w;
  c.save();
  c.globalAlpha *= a * tail();
  c.strokeStyle = color;
  c.lineWidth = weight;
  if (dash) c.setLineDash([10, 8]);
  c.beginPath();
  c.ellipse(x, y, ru * s, rv * A * s, -(cam.r ?? 0), 0, tau);
  c.stroke();
  c.restore();
}
// Positions in the mosaic (fractions of width/height), from template matching Roman's
// close-ups against the full image. Gum 31's cavity and NGC 3324 are by eye.
const CAVITY = { u: 0.456, v: 0.583, ru: 0.11, rv: 0.2 };
const NGC3324 = { u: 0.425, v: 0.6 };
const PN = boxFromUV(0.1913, 0.6892, 0.2467, 0.7395);
const JET = boxFromUV(0.5927, 0.5327, 0.6253, 0.5627);
const JEWEL = boxFromUV(0.7207, 0.731, 0.85, 0.8478);
const GALAXY = boxFromUV(0.727, 0.5, 0.754, 0.52);

// The depth gauge: five rungs, the current one lit, a live "pixels across" readout.
const levelNames = ['the whole frame', 'the bubble', 'one cliff', 'jets of newborn stars', 'one pixel'];
function levelOf(cam: Cam) {
  return cam.w > 0.6 ? 1 : cam.w > 0.12 ? 2 : cam.w > 0.04 ? 3 : cam.w > 0.004 ? 4 : 5;
}
function gauge(cam: Cam, a: number, lit = levelOf(cam)) {
  if (a <= 0.01) return;
  const x = 1150,
    y0 = 200,
    gap = 62;
  c.save();
  const z = frameZoom();
  c.translate(W / 2, H / 2);
  c.scale(1 / z, 1 / z);
  c.translate(-W / 2, -H / 2);
  c.globalAlpha *= a * tail();
  c.fillStyle = grad(W - 420, 0, 420, 0, ['rgba(4,4,17,0)', 'rgba(4,4,17,0.7)']);
  c.fillRect(W - 420, -40, 460, H + 80);
  line([[x, y0], [x, y0 + gap * 4]], '#c9b9dd66', 2);
  for (let i = 0; i < 5; i++) {
    const y = y0 + i * gap,
      on1 = i + 1 === lit;
    dot(x, y, on1 ? 9 : 5, on1 ? ink : '#c9b9dd99');
    text(String(i + 1), x + 24, y + 7, 20, on1 ? ink : muted, 'left', 'title');
    if (on1) text(levelNames[i], x - 22, y + 7, 22, ink, 'right', 'sans');
  }
  const px = cam.w * 45680;
  const read = px > 1000 ? Math.round(px / 10) * 10 : Math.round(px);
  text('≈ ' + read.toLocaleString('en-US') + ' pixels across', 1176, y0 + gap * 4 + 64, 18, muted, 'right', 'italic');
  c.restore();
}
function badge(t: number, n: number, name: string) {
  label('LEVEL ' + n, 104, 150, ease(t, 0.2, 0.9), 22, blush, 'left', 'caps');
  label(name, 104, 204, ease(t, 0.4, 1.1), 44, ink, 'left', 'title');
}
/** A small map of the whole mosaic in a corner, with a box where a close-up sits. */
function inset(b: Box, a: number, x = 1176 - 300, y = 104) {
  if (a <= 0.01) return;
  const w = 300,
    h = w * A;
  c.save();
  c.globalAlpha *= a * tail();
  c.fillStyle = '#04040fcc';
  c.fillRect(x - 6, y - 6, w + 12, h + 12);
  c.drawImage(P.full, x, y, w, h);
  c.strokeStyle = ink;
  c.lineWidth = 2;
  const bw = Math.max(10, b.w * w),
    bh = Math.max(8, b.h * w);
  c.strokeRect(x + b.x * w - bw / 2, y + b.y * w - bh / 2, bw, bh);
  c.restore();
  label('where it sits in the mosaic', x + w, y + h + 30, a, 18, muted, 'right', 'italic');
}

// ── 01 Opening ────────────────────────────────────────────────────────────
function openPlate(t: number) {
  const cam = glide(BUBBLE, ZONE, 0.22 * ease(t, 0, 7.5));
  deep(cam);
  leftShade(0.55 * ease(t, 0.2, 1.2), 0.5);
  num('1.3 billion pixels', 104, 196, t, '13 billion', 48, 'left', 'title', ease(t, 0.3, 1.1));
  label('one picture', 106, 240, ease(t, 0.5, 1.3), 24, blush);
  const o = on(t, 'cosmic cliffs', 0.8);
  outline(cam, cliffBox, ink, o, 3);
  const p = corners(cam, cliffBox);
  label("Webb's Cosmic Cliffs", p[1][0] + 18, p[1][1] - 16, o, 26, ink, 'left', 'title');
  label('a tiny sliver', p[1][0] + 18, p[1][1] + 18, on(t, 'tiny sliver', 0.8), 22, blush, 'left', 'italic');
}
function nineHours(t: number) {
  deep(glide(WHOLE, FULL, ease(t, 0, 10)));
  shade(0.3);
  label("NASA's Roman Space Telescope", 104, 170, ease(t, 0.3, 1.1), 36, ink, 'left', 'title');
  label('first light, Carina, December 2026', 106, 214, ease(t, 0.6, 1.4), 22, blush);
  // Nine hours against "more than a month" (30 days = 720 hours) on one scale.
  const x0 = 104,
    full = 1000,
    y1 = 420,
    y2 = 530,
    k = full / 760;
  c.fillStyle = `rgba(4,4,17,${0.62 * ease(t, 0.3, 1.2)})`;
  c.fillRect(-40, y1 - 70, W + 80, 260);
  const a1 = on(t, 'nine', 0.6) || ease(t, 2.5, 3.2),
    a2 = on(t, 'more than a', 0.6) || ease(t, 6.5, 7.2);
  c.save();
  c.globalAlpha = 1;
  if (a1 > 0) {
    c.fillStyle = blush;
    c.fillRect(x0, y1, Math.max(3, 9 * k * a1), 26);
  }
  if (a2 > 0) {
    c.fillStyle = '#c9b9dd';
    c.fillRect(x0, y2, 720 * k * a2, 26);
    arrow(x0 + 720 * k * a2, y2 + 13, x0 + 720 * k * a2 + 60 * a2, y2 + 13, '#c9b9dd', 3);
  }
  c.restore();
  label('Roman', x0, y1 - 14, a1, 22, ink);
  num('9 hours', x0 + 40, y1 + 22, t, 'nine', 30, 'left', 'title', a1);
  label('older telescopes', x0, y2 - 14, a2, 22, ink);
  label('more than a month', x0 + 20, y2 + 66, a2, 24, ink, 'left', 'title');
  caption(t, 'Roman first-light mosaic · NASA, STScI, Caltech/IPAC');
}
function levelsDive(t: number) {
  const cam = path(t, [
    [0.2, FULL],
    [3.4, CLIFF],
    [6.4, PIX],
  ]);
  deep(cam);
  gauge(cam, ease(t, 0.3, 1));
  label('level by level', 104, 170, ease(t, 0.4, 1.2), 40, ink, 'left', 'title');
  label('down to a single pixel', 106, 214, on(t, 'single pixel', 0.8), 24, blush);
}
function questionRim(t: number) {
  deep(glide(ZONE, CLIFF, 0.35 * ease(t, 0, 3.5)));
  shade(0.35);
  label('making new stars?', 640, 330, ease(t, 0.1, 0.7), 60, ink, 'center', 'title');
  label('or only revealing them?', 640, 410, on(t, 'or only', 0.6), 44, blush, 'center', 'italic');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.rcliffs, 860, 360, 900, 820, 1.08 + 0.02 * t, 0.45, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 270, ease(t, 0.05, 0.5), 22, muted, 'left', 'caps');
  label('The Carina Nebula', 76, 360, ease(t, 0.15, 0.7), 64, ink, 'left', 'title');
  label('in a Billion Pixels', 76, 440, ease(t, 0.3, 0.9), 64, ink, 'left', 'title');
}

// ── 02 A Hubble-sized mirror ──────────────────────────────────────────────
function mirror(x: number, y: number, r: number, struts: number, a: number) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, '#fff4ea');
  g.addColorStop(0.45, '#e2c6c0');
  g.addColorStop(1, '#6d5f8a');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
  c.fillStyle = '#1a1430';
  c.beginPath();
  c.arc(x, y, r * 0.3, 0, tau);
  c.fill();
  // Roman's six struts come in three pairs (not evenly spaced), which is why it shows 12 spikes.
  const angles = struts === 6 ? [0, 1, 2].flatMap((k) => [0.3 + (k * tau) / 3 - 0.22, 0.3 + (k * tau) / 3 + 0.22]) : Array.from({ length: struts }, (_, i) => (i / struts) * tau + 0.3);
  for (const q of angles) {
    line([[x + Math.cos(q) * r * 0.3, y + Math.sin(q) * r * 0.3], [x + Math.cos(q) * r, y + Math.sin(q) * r]], '#1a1430', 5);
  }
  c.restore();
}
function mirrorCompare(t: number, g: number) {
  dusk(g, 0.4);
  const a1 = ease(t, 0.3, 1.3),
    a2 = on(t, 'romans main', 1) || ease(t, 3, 4);
  const r = 190;
  mirror(360, 395, r * (0.6 + 0.4 * a1), 0, a1);
  mirror(920, 395, r * (0.6 + 0.4 * a2), 0, a2);
  label('Hubble', 360, 130, a1, 34, ink, 'center', 'title');
  label('Roman', 920, 130, a2, 34, ink, 'center', 'title');
  const d = on(t, '24 meters', 1);
  for (const [x, aa] of [[360, on(t, 'size of hubbles', 1) || d], [920, d]] as [number, number][]) {
    if (aa <= 0) continue;
    c.save();
    c.globalAlpha = aa;
    arrow(x, 620, x - r, 620, ink, 2);
    arrow(x, 620, x + r, 620, ink, 2);
    c.restore();
  }
  num('2.4 m', 920, 660, t, '24 meters', 30, 'center', 'title', d);
  label('2.4 m', 360, 660, on(t, 'size of hubbles', 1) || d, 30, ink, 'center', 'title');
  label('main mirror, same size', 640, 190, on(t, 'exactly the size', 1), 22, blush, 'center', 'italic');
  schematic(t);
}
function detectorXY(i: number) {
  const col = i % 6,
    row = Math.floor(i / 6);
  const k = col - 2.5;
  return [640 + k * 138, 236 + row * 122 + 0.9 * k * k * 6] as [number, number];
}
function focalPlane(t: number, g: number) {
  dusk(g, 0.3);
  const t18 = cue('18 detectors') < 1e3 ? cue('18 detectors') : 4;
  for (let i = 0; i < 18; i++) {
    const [x, y] = detectorXY(i);
    const a = ease(t, t18 - 2.4 + i * 0.12, t18 - 2 + i * 0.12);
    if (a <= 0) continue;
    c.save();
    c.globalAlpha = a;
    c.fillStyle = grad(x - 56, y - 56, 112, 112, ['#3b3c9a', '#1e1f55']);
    c.fillRect(x - 56, y - 56, 112, 112);
    c.strokeStyle = '#a99cf0';
    c.lineWidth = 1.5;
    c.strokeRect(x - 56, y - 56, 112, 112);
    for (let k = 1; k < 8; k++) {
      line([[x - 56 + k * 14, y - 56], [x - 56 + k * 14, y + 56]], '#a99cf022', 1);
      line([[x - 56, y - 56 + k * 14], [x + 56, y - 56 + k * 14]], '#a99cf022', 1);
    }
    c.restore();
  }
  label('Wide Field Instrument', 640, 128, ease(t, 0.2, 1), 34, ink, 'center', 'title');
  num('300 megapixels', 104, 640, t, '300megapixel', 30, 'left', 'title', on(t, '300megapixel', 0.8) || ease(t, 3, 3.8));
  num('18 detectors', 1176, 640, t, '18 detectors', 30, 'right', 'title');
  label('each 4,096 × 4,096 pixels', 1176, 596, on(t, '18 detectors', 1.4), 20, muted, 'right', 'italic');
  label('infrared camera', 640, 172, on(t, 'infrared camera', 1) || ease(t, 2.6, 3.4), 22, blush, 'center', 'italic');
  schematic(t, 'schematic · detector layout');
}
function wfiFootprint(cx: number, cy: number, side: number, a: number, color = ink, fill = 'rgba(169,156,240,0.18)') {
  for (let i = 0; i < 18; i++) {
    const col = i % 6,
      row = Math.floor(i / 6),
      k = col - 2.5;
    const x = cx + k * side * 1.08,
      y = cy + (row - 1) * side * 1.08 + 0.05 * k * k * side;
    const ai = clamp(a * 18 - i);
    if (ai <= 0) continue;
    c.save();
    c.globalAlpha *= ai;
    c.fillStyle = fill;
    c.fillRect(x - side / 2, y - side / 2, side, side);
    c.strokeStyle = color;
    c.lineWidth = 1.5;
    c.strokeRect(x - side / 2, y - side / 2, side, side);
    c.restore();
  }
}
function fovCompare(t: number) {
  deep(WHOLE);
  shade(0.45);
  // To scale: the screen spans 1.2 mosaic widths = 1.2 × 1.396°; one detector ≈ 0.125°.
  const pxPerDeg = W / (1.2 * 1.396);
  const side = 0.125 * pxPerDeg;
  wfiFootprint(560, 370, side, ease(t, 0.3, 2.2));
  const h = on(t, 'more sky', 0.8) || on(t, '200 times', 0.8) || ease(t, 3.5, 4.3);
  c.save();
  c.globalAlpha = h;
  c.fillStyle = '#ffd9c955';
  c.fillRect(1040 - 0.034 * pxPerDeg * 0.5, 380 - 0.038 * pxPerDeg * 0.5, 0.034 * pxPerDeg, 0.038 * pxPerDeg);
  c.strokeStyle = blush;
  c.lineWidth = 2;
  c.strokeRect(1040 - 0.034 * pxPerDeg * 0.5, 380 - 0.038 * pxPerDeg * 0.5, 0.034 * pxPerDeg, 0.038 * pxPerDeg);
  c.restore();
  label('Hubble WFC3 infrared', 1050, 340, h, 20, blush, 'center');
  label('Roman · one snapshot', 560, 150, ease(t, 0.5, 1.3), 26, ink, 'center', 'title');
  label('as sharp as Hubble in infrared', 104, 590, on(t, 'as sharply', 1), 22, ink);
  num('≈ 200× more sky', 1176, 560, t, '200 times', 32, 'right', 'title', h);
  schematic(t, 'schematic · footprints to scale');
}
function l2Diagram(t: number, g: number) {
  night(g, 90, 7);
  lensGlow(-120, 380, 360, '#ffd9c9', 0.55);
  label('Sun', 104, 300, ease(t, 0.5, 1.2), 20, muted);
  sphere(380, 400, 64, ['#e8f0ff', '#7da0e0', '#2c4a9a', '#0d1a40']);
  label('Earth', 380, 510, ease(t, 0.4, 1.2), 22, ink, 'center');
  const d = on(t, 'one and a', 1.2) || ease(t, 5, 6);
  const x1 = mix(460, 1000, d);
  if (d > 0) {
    c.save();
    c.globalAlpha = 1;
    c.setLineDash([8, 8]);
    line([[460, 400], [x1, 400]], '#c9b9dd', 2);
    c.restore();
  }
  // Roman: a tube with a sunshade, schematic.
  const ra = ease(t, 0.3, 1.2);
  if (ra > 0) {
    c.save();
    c.globalAlpha = ra;
    c.translate(1020, 400);
    c.fillStyle = '#e9e2d6';
    c.fillRect(-14, -34, 28, 54);
    c.fillStyle = '#c9b9dd';
    c.beginPath();
    c.moveTo(-40, 24);
    c.lineTo(40, 24);
    c.lineTo(30, 40);
    c.lineTo(-30, 40);
    c.closePath();
    c.fill();
    c.restore();
  }
  label('Roman, near L2', 1020, 480, ra, 22, ink, 'center');
  num('≈ 1.5 million km', 730, 370, t, 'one and a', 30, 'center', 'title', d);
  label('launched 30 August 2026', 104, 170, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  label('Falcon Heavy, Kennedy Space Center', 106, 214, on(t, 'falcon heavy', 1) || ease(t, 2, 3), 22, blush);
  schematic(t, 'schematic · not to scale');
}

// ── 03 Nine hours, one terabyte ───────────────────────────────────────────
function releasePlate(t: number) {
  deep(glide(WHOLE, FULL, 0.4 * ease(t, 0, 4)));
  leftShade(0.65, 0.55);
  label('first image of Carina', 104, 190, ease(t, 0.2, 1), 40, ink, 'left', 'title');
  label('released 7 December 2026', 106, 236, ease(t, 0.5, 1.3), 24, blush);
  caption(t, 'NASA, STScI, Caltech/IPAC · processing J. DePasquale, A. Pagan, R. Hurt, D. Fadda, M. Rizzo');
}
function threeFields(t: number) {
  deep(WHOLE);
  shade(0.35);
  const pxPerDeg = W / (1.2 * 1.396);
  const side = 0.125 * pxPerDeg * 0.8;
  [
    [420, 290],
    [860, 290],
    [640, 480],
  ].forEach(([x, y], i) => wfiFootprint(x, y, side, ease(t, 0.3 + i * 0.9, 1.1 + i * 0.9), ink, 'rgba(255,217,201,0.10)'));
  label('three fields of view', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  // A clock face filling to nine hours.
  const k = on(t, 'nine', 1.4) || ease(t, 3, 4.2);
  const cx = 1110,
    cy = 500,
    r = 56;
  c.save();
  c.globalAlpha = ease(t, 0.5, 1.2);
  c.strokeStyle = '#c9b9dd88';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(cx, cy, r, 0, tau);
  c.stroke();
  c.fillStyle = '#ffd9c9aa';
  c.beginPath();
  c.moveTo(cx, cy);
  c.arc(cx, cy, r - 6, -Math.PI / 2, -Math.PI / 2 + tau * (9 / 24) * k);
  c.closePath();
  c.fill();
  c.restore();
  num('9 hours', 1030, 515, t, 'nine', 30, 'right', 'title', k);
  schematic(t, 'schematic · field placement illustrative');
}
function filters(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 170,
    x1 = 1110,
    y = 470;
  line([[x0, y], [x1, y]], '#c9b9dd', 2);
  arrow(x1 - 20, y, x1 + 10, y, '#c9b9dd', 2);
  label('infrared wavelength →', x1, y + 44, ease(t, 0.3, 1), 20, muted, 'right', 'italic');
  const cols = ['#6d7cf0', '#7d74e0', '#9a6fcf', '#b46fbd', '#d175a6', '#ea8094', '#f6a08a'];
  const t7 = cue('seven of') < 1e3 ? cue('seven of') : 1;
  for (let i = 0; i < 7; i++) {
    const a = ease(t, t7 + i * 0.25, t7 + 0.4 + i * 0.25);
    if (a <= 0) continue;
    const x = mix(x0 + 40, x1 - 120, i / 6),
      w = 70 + i * 8,
      h = 170 * a;
    c.save();
    c.globalAlpha = 0.85;
    c.fillStyle = grad(x, y - h, 0, h, [cols[i], cols[i] + '33']);
    c.fillRect(x, y - h, w, h);
    c.restore();
    label(String(i + 1), x + w / 2, y - h - 14, a, 20, ink, 'center', 'title');
  }
  num('7 filters', 104, 170, t, 'seven of', 40, 'left', 'title', on(t, 'seven of', 0.8) || ease(t, 0.5, 1.3));
  label('each lets through a different band', 106, 214, on(t, 'each letting', 1), 22, blush);
  // One terabyte of raw data: a block of small cells filling.
  const tb = on(t, 'one terabyte', 1.4);
  if (tb > 0) {
    c.save();
    c.globalAlpha = 1;
    for (let i = 0; i < 160; i++) {
      if (hash(i * 3.1) > tb) continue;
      const cx = 820 + (i % 20) * 16,
        cy = 560 + Math.floor(i / 20) * 10;
      c.fillStyle = i % 7 ? '#a99cf088' : '#ffd9c9aa';
      c.fillRect(cx, cy, 13, 7);
    }
    c.restore();
  }
  num('≈ 1 terabyte of raw data', 1176, 548, t, 'one terabyte', 28, 'right', 'title', tb);
  schematic(t);
}
function pixelCount(t: number) {
  deep(WHOLE);
  shade(0.3);
  const s = W / 1.2,
    left = 640 - s / 2,
    top = 360 - (s * A) / 2;
  const tx = cue('45680') < 1e3 ? cue('45680') : 4,
    ty = cue('28406') < 1e3 ? cue('28406') : 8;
  const fx = ease(t, 0.3, tx + 0.6),
    fy = ease(t, tx + 1, ty + 0.6);
  c.save();
  c.globalAlpha = 1;
  line([[left, top + 70], [left + s * fx, top + 70]], ink, 3);
  line([[left + 70, top], [left + 70, top + s * A * fy]], ink, 3);
  c.restore();
  num(Math.round(45680 * fx).toLocaleString('en-US') + ' pixels across', 640, top + 120, t, '45680', 30, 'center', 'title', fx > 0.01 ? 1 : 0);
  num(Math.round(28406 * fy).toLocaleString('en-US') + ' high', 200, 400, t, '28406', 30, 'left', 'title', fy > 0.01 ? 1 : 0);
  const b = on(t, '13 billion', 1);
  c.fillStyle = `rgba(4,4,17,${0.55 * b})`;
  c.fillRect(-40, 470, W + 80, 140);
  num('≈ 1.3 billion pixels', 640, 548, t, '13 billion', 48, 'center', 'title', b);
  label('holding millions of stars', 640, 594, on(t, 'millions', 1), 22, blush, 'center', 'italic');
}

// ── 04 Six hundred screens ────────────────────────────────────────────────
function screenGrid(cam: Cam, fill: number, a = 1) {
  const sw = 1920 / 45680,
    sh = 1080 / 45680;
  const cols = 24,
    rows = 27;
  c.save();
  c.globalAlpha *= a;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = hash(i * 31 + j * 7 + 2);
      if (k > fill) continue;
      const u0 = i * sw,
        y0 = j * sh;
      if (u0 > 1 || y0 > A) continue;
      const [x, y] = toScreen(cam, u0, y0 / A),
        [x1, y1] = toScreen(cam, Math.min(1, u0 + sw), Math.min(A, y0 + sh) / A);
      c.strokeStyle = '#0d0a1e';
      c.lineWidth = 2;
      c.strokeRect(x, y, x1 - x, y1 - y);
      c.fillStyle = 'rgba(255,217,201,0.06)';
      c.fillRect(x, y, x1 - x, y1 - y);
    }
  c.restore();
}
function screens(t: number) {
  deep(WHOLE);
  const t6 = cue('600') < 1e3 ? cue('600') : 6;
  const fill = ease(t, 2.5, t6 + 0.4);
  screenGrid(WHOLE, fill);
  shade(0.25 * ease(t, 0, 1));
  label('to see every pixel at full size…', 104, 140, ease(t, 0.3, 1.1), 30, ink, 'left', 'title');
  num('more than 600 HD screens', 640, 600, t, '600', 40, 'center', 'title', on(t, '600', 0.8));
  label('each rectangle: one 1920 × 1080 screen', 640, 636, ease(t, 3, 4), 20, blush, 'center', 'italic');
}
const TILE: Cam = { u: CL.u, v: CL.v + 0.004, w: 1920 / 45680 };
function yourScreen(t: number) {
  const cam = glide(WHOLE, TILE, ease(t, 0.9, 3.6));
  deep(cam);
  const b = { x: TILE.u, y: TILE.v * A, w: TILE.w, h: (1080 / 45680), rot: 0 };
  outline(cam, b, ink, ease(t, 0.2, 0.8) * (1 - ease(t, 2.8, 3.5)), 3);
  label('one screen’s worth', 104, 170, ease(t, 0.3, 1), 34, ink, 'left', 'title');
  label('at full resolution', 106, 214, ease(t, 2.6, 3.4), 24, blush);
}
function levelMap(t: number) {
  const cam: Cam = { u: 0.42, v: 0.58, w: 0.95 };
  deep(cam);
  shade(0.25);
  const steps = ['the whole frame', 'the bubble at', 'a single cliff', 'the jets', 'one single pixel'];
  const a = steps.map((s, i) => on(t, s, 0.8) || (i === 0 ? ease(t, 6, 7) : 0));
  let lit = 0;
  a.forEach((v, i) => v > 0.5 && (lit = i + 1));
  gauge(cam, ease(t, 0.3, 1), lit || 1);
  outline(cam, bubbleBox, '#ffd9c9', a[1], 2.5);
  outline(cam, cliffBox, ink, a[2], 2.5);
  // Levels 4 and 5 are far too small to box at this scale: a marker and a label.
  const [mx, my] = toScreen(cam, MU, MV);
  if (a[3] > 0) ringUV(cam, MU, MV, 0.012, 0.02, blush, a[3], 2);
  if (a[4] > 0) {
    c.save();
    c.globalAlpha = a[4];
    dot(mx, my, 4, ink);
    c.restore();
  }
  label('explore it like a place', 104, 150, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  label('5 levels, each inside the last', 106, 194, ease(t, 0.8, 1.6), 22, blush);
  void mx;
  void my;
}

// ── 05 Level one ──────────────────────────────────────────────────────────
function level1(t: number) {
  const cam = glide(WHOLE, { u: 0.47, v: 0.6, w: 0.7 }, ease(t, 0.2, 10));
  deep(cam);
  leftShade(0.5, 0.45);
  badge(t, 1, 'the whole frame');
  gauge(cam, ease(t, 0.6, 1.4), 1);
  const g31 = on(t, 'gum 31', 1);
  ringUV(cam, CAVITY.u, CAVITY.v, CAVITY.ru, CAVITY.rv, ink, g31, 2.5, true);
  const [x, y] = toScreen(cam, CAVITY.u - CAVITY.ru, CAVITY.v);
  label('Gum 31', x - 20, y - 10, g31, 30, ink, 'right', 'title');
  label('a cavity carved by starlight', x - 20, y + 26, on(t, 'a cavity', 1), 20, blush, 'right', 'italic');
}
const jewelPhoto = photo('rjewel', 0.45, 0.55, 'Little Jewel Box (NGC 3293) · Roman close-up · NASA, STScI, Caltech/IPAC', 1.04, 0.03, [
  ['the Little Jewel Box', '@0.4'],
  ['a young star cluster, NGC 3293', '@1.2'],
  ['lower right of the frame', 'lower right|@2'],
]);
function trueColor(t: number) {
  const k = ease(t, 0.3, 1.8);
  deep(FULL, k);
  leftShade(0.6, 0.5);
  label('the colours are a translation', 104, 170, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  label('Roman sees infrared, our eyes cannot', 106, 214, on(t, 'roman sees', 1) || ease(t, 1.5, 2.3), 22, blush);
  // 7 infrared bands → visible hues.
  const cols = ['#5b74f0', '#6f6fe0', '#9a6fcf', '#c06fb0', '#e07a98', '#f29a7d', '#f8c070'];
  cols.forEach((col, i) => {
    const a = ease(t, 1 + i * 0.15, 1.5 + i * 0.15);
    c.save();
    c.globalAlpha = a;
    c.fillStyle = col;
    c.fillRect(104 + i * 46, 540, 40, 22);
    c.restore();
  });
  label('7 infrared filters, shown as visible colours', 104, 600, ease(t, 1.5, 2.3), 20, muted, 'left', 'italic');
  caption(t, 'NASA’s colour version');
}
function dustSlip(t: number, g: number) {
  dusk(g, 0.2);
  // A star, a dust cloud, a telescope: short waves stop in the dust, long ones pass.
  lensGlow(150, 360, 70, '#fff4ea', 0.8);
  dot(150, 360, 12, '#fff4ea');
  const cloud = (x: number, y: number, r: number, a: number) => {
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(84,46,52,${a})`);
    gr.addColorStop(1, 'rgba(84,46,52,0)');
    c.fillStyle = gr;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  for (let i = 0; i < 14; i++) cloud(560 + hash(i) * 180, 200 + hash(i + 9) * 320, 110 + 60 * hash(i + 4), 0.8);
  const vis = ease(t, 0.2, 1.6),
    ir = ease(t, 0.8, 2.6);
  const wave = (yc: number, period: number, amp: number, x1: number, col: string, fadeAt: number) => {
    const pts: [number, number][] = [];
    for (let x = 180; x < x1; x += 3) pts.push([x, yc + Math.sin((x - g * 160) / period) * amp]);
    c.save();
    for (let i = 1; i < pts.length; i++) {
      c.globalAlpha = clamp(1 - (pts[i][0] - fadeAt) / 80);
      line([pts[i - 1], pts[i]], col, 3);
    }
    c.restore();
  };
  wave(300, 7, 10, mix(180, 640, vis), '#9fb4ff', 600);
  wave(430, 24, 16, mix(180, 1080, ir), coral, 2000);
  // Telescope on the right.
  c.save();
  c.globalAlpha = ease(t, 0.3, 1);
  c.fillStyle = '#e9e2d6';
  c.fillRect(1090, 400, 60, 60);
  c.restore();
  label('visible light: stopped by dust', 104, 170, ease(t, 0.6, 1.4), 28, '#c8d2ff', 'left', 'title');
  label('dust cloud', 640, 640, ease(t, 0.3, 1), 20, muted, 'center', 'italic');
  label('infrared: slips through', 1176, 560, on(t, 'slips through', 1) || ease(t, 1.6, 2.4), 28, blush, 'right', 'title');
  schematic(t);
}
const eastPhoto = photo('east', 0.5, 0.5, 'Roman mosaic, detail · NASA, STScI, Caltech/IPAC', 1.05, 0.03, [['stars shine straight through', '@0.4']]);
const SPIKE: [number, number] = [0.417, 0.626];
function spikeStar(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.9 + 0.12 * t;
  framed(P.rjewel, W / 2, H / 2, W + 80, H + 80, z, SPIKE[0], SPIKE[1]);
  const [x, y] = framedPoint(P.rjewel, W / 2, H / 2, W + 80, H + 80, z, SPIKE[0], SPIKE[1], SPIKE[0], SPIKE[1]);
  const k = on(t, '12 sharp', 1);
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, 150, 0, tau);
  c.stroke();
  c.restore();
  leftShade(0.5, 0.4);
  num('12 points', 104, 190, t, '12 sharp', 44, 'left', 'title', k);
  label('on every bright star', 106, 236, k, 22, blush);
  caption(t, 'Little Jewel Box, detail · NASA, STScI, Caltech/IPAC');
}

// ── 06 One corner of a giant ──────────────────────────────────────────────
function esoWide(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.esocarina, W / 2, H / 2, W + 80, H + 80, 1.02 + 0.02 * t, 0.5, 0.45);
  leftShade(0.72, 0.6);
  scrim();
  label('Carina, the Keel', 104, 180, ease(t, 0.4, 1.2), 34, ink, 'left', 'title');
  label('a southern constellation', 104, 224, ease(t, 0.8, 1.6), 22, blush);
  num('≈ 7,500 light-years away', 104, 290, t, 'about seven', 28, 'left', 'title');
  caption(t, 'The Carina Nebula · ESO, CC BY 4.0');
}
const hcarinaPhoto = photo('hcarina', 0.5, 0.5, 'Carina Nebula · NASA, ESA, N. Smith (UC Berkeley), Hubble Heritage Team (STScI/AURA)', 1.04, 0.02, [
  ['one of the largest nebulae in our sky', '@0.4'],
  ['Roman’s view: one corner', 'only one corner|@3'],
]);
function skyContext(t: number, g: number) {
  night(g, 140, 13);
  // North up, east left. Roman's frame (rotated so north is up) and Eta Carinae ~1.5° away.
  const pxDeg = 300,
    cx = 820,
    cy = 200;
  const etaX = cx - 300 + 20,
    etaY = cy + 315 + 18;
  const neb = ease(t, 0.3, 1.5);
  for (let i = 0; i < 18; i++) lensGlow(etaX + (hash(i) - 0.5) * 260, etaY + (hash(i + 5) - 0.5) * 200, 80 + 60 * hash(i + 2), i % 2 ? '#c0607a' : '#7d6fd0', 0.18 * neb);
  const fa = ease(t, 0.2, 1);
  c.save();
  c.globalAlpha = fa;
  c.translate(cx, cy);
  c.rotate(-Math.PI / 2);
  const w = 1.396 * pxDeg,
    h = 0.868 * pxDeg;
  c.drawImage(P.full, -w / 2, -h / 2, w, h);
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.strokeRect(-w / 2, -h / 2, w, h);
  c.restore();
  label('Roman’s frame', cx + h / 2 + 16, cy - 140, fa, 24, ink, 'left', 'title');
  const e = on(t, 'eta carinae', 1);
  c.save();
  c.globalAlpha = e;
  lensGlow(etaX, etaY, 50, '#fff4ea', 0.8);
  dot(etaX, etaY, 7, '#fff4ea');
  c.restore();
  label('Eta Carinae', etaX + 26, etaY + 8, e, 30, ink, 'left', 'title');
  label('main Carina Nebula', etaX - 40, etaY - 70, on(t, 'main nebula', 1) || neb, 22, blush, 'left', 'italic');
  label('just beyond the frame', 104, 170, on(t, 'just beyond', 1), 30, ink, 'left', 'title');
  // A 1° scale bar.
  c.save();
  c.globalAlpha = ease(t, 1, 2);
  line([[1176 - pxDeg / 3, 600], [1176, 600]], muted, 2);
  c.restore();
  label('⅓°', 1176, 590, ease(t, 1, 2), 18, muted, 'right');
  label('schematic · north up, positions approximate', 104, 636, ease(t, 0.4, 1.2), 18, muted, 'left', 'italic');
}
function northEdge(t: number) {
  const cam = glide(FULL, BUBBLE, ease(t, 0, 8) * 0.5);
  deep(cam);
  leftShade(0.6, 0.5);
  label('the quieter edge of the complex', 104, 170, ease(t, 0.3, 1.1), 32, ink, 'left', 'title');
  label('even here: a nursery larger than Orion’s', 106, 214, on(t, 'stellar nursery', 1), 24, blush);
  caption(t, 'Roman mosaic · NASA, STScI, Caltech/IPAC');
}

// ── 07 Level two ──────────────────────────────────────────────────────────
function level2(t: number) {
  const cam = path(t, [
    [0, FULL],
    [2.6, BUBBLE],
    [8, glide(BUBBLE, ZONE, 0.12)],
  ]);
  deep(cam);
  leftShade(0.5, 0.45);
  badge(t, 2, 'the bubble');
  gauge(cam, ease(t, 0.6, 1.4), 2);
  const n = on(t, 'ngc 3324', 1);
  ringUV(cam, NGC3324.u, NGC3324.v, 0.035, 0.06, ink, n, 2.5);
  const [x, y] = toScreen(cam, NGC3324.u + 0.04, NGC3324.v);
  label('NGC 3324', x + 10, y, n, 28, ink, 'left', 'title');
  label('a young star cluster', x + 10, y + 32, n, 20, blush, 'left', 'italic');
}
function clusterRing(t: number) {
  const cam = glide(BUBBLE, ZONE, 0.12 + 0.05 * ease(t, 0, 7));
  deep(cam);
  shade(0.2);
  const [x, y] = toScreen(cam, NGC3324.u, NGC3324.v);
  ringUV(cam, NGC3324.u, NGC3324.v, 0.035, 0.06, ink, 1, 2.5);
  const uv = on(t, 'ultraviolet', 1.2) || ease(t, 2.5, 3.6);
  for (let i = 0; i < 9; i++) {
    const q = (i / 9) * tau + 0.2,
      r0 = 70,
      r1 = 70 + 170 * uv;
    c.save();
    c.globalAlpha = uv;
    arrow(x + Math.cos(q) * r0, y + Math.sin(q) * r0, x + Math.cos(q) * r1, y + Math.sin(q) * r1, coral, 3);
    c.restore();
  }
  label('many times the Sun’s mass', 104, 170, on(t, 'more massive', 1) || ease(t, 1, 2), 30, ink, 'left', 'title');
  label('ultraviolet light and fast winds', 106, 214, uv, 24, blush);
  caption(t, 'Roman mosaic · arrows schematic');
}
function bubbleSection(t: number, g: number) {
  dusk(g, 0.2);
  const cx = 640,
    cy = 380,
    R = mix(150, 250, ease(t, 0, 6));
  // Surrounding cloud, the hollow cavity, the thick dusty wall.
  c.fillStyle = 'rgba(99,55,74,0.35)';
  c.fillRect(-40, -40, W + 80, H + 80);
  const cav = c.createRadialGradient(cx, cy, 0, cx, cy, R);
  cav.addColorStop(0, '#1a1640');
  cav.addColorStop(0.85, '#3b2c5a');
  cav.addColorStop(1, '#f0878f');
  c.fillStyle = cav;
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.fill();
  for (let i = 0; i < 260; i++) {
    const q = (i / 260) * tau,
      rr = R + 8 + 40 * hash(i * 1.7);
    dot(cx + Math.cos(q) * rr, cy + Math.sin(q) * rr, 2 + 3 * hash(i), '#5a3240');
  }
  for (const [dx, dy] of [[-14, -6], [10, 8], [4, -14]]) {
    lensGlow(cx + dx, cy + dy, 26, '#fff4ea', 0.6);
    dot(cx + dx, cy + dy, 5, '#fff4ea');
  }
  const push = on(t, 'pushed', 1) || ease(t, 0.3, 1.3);
  for (let i = 0; i < 8; i++) {
    const q = (i / 8) * tau;
    c.save();
    c.globalAlpha = push * 0.8;
    arrow(cx + Math.cos(q) * 60, cy + Math.sin(q) * 60, cx + Math.cos(q) * (R - 20), cy + Math.sin(q) * (R - 20), '#ffd9c9', 2);
    c.restore();
  }
  label('hollow, glowing cavity', 104, 170, on(t, 'hollow', 1) || ease(t, 1.5, 2.3), 28, ink, 'left', 'title');
  label('walls of dense gas and dust', 1176, 600, on(t, 'walls', 1), 26, blush, 'right', 'title');
  schematic(t, 'schematic · cross-section');
}
function rimPhoto(t: number) {
  const cam = glide(ZONE, CLIFF, 0.15 + 0.25 * ease(t, 0, 8));
  deep(cam);
  leftShade(0.55, 0.45);
  ['ridges', 'pillars', 'cliffs'].forEach((w, i) => label(w, 104, 180 + i * 50, on(t, w, 0.8), 34, ink, 'left', 'title'));
  label('new stars forming right now', 106, 360, on(t, 'new stars', 1), 24, blush);
  caption(t, 'Roman mosaic · NASA, STScI, Caltech/IPAC');
}

// ── 08 / 09 Two stories ───────────────────────────────────────────────────
// One field of gas particles; "collect" sweeps them into a shell that fragments into clumps
// and collapses into stars; "reveal" leaves pre-existing clumps where they were and only
// blows the thin gas away.
const gas = Array.from({ length: 1100 }, (_, i) => ({ r: 30 + 330 * Math.sqrt(hash(i + 1)), q: hash(i + 2) * tau, s: 1 + 1.6 * hash(i + 3) }));
const clumpQ = Array.from({ length: 11 }, (_, k) => (k / 11) * tau + 0.3 * hash(k + 70));
function nearestClump(q: number) {
  let best = clumpQ[0],
    d = 9;
  for (const k of clumpQ) {
    const e = Math.abs(((q - k + Math.PI * 3) % tau) - Math.PI);
    if (e < d) {
      d = e;
      best = k;
    }
  }
  return best;
}
function cluster(cx: number, cy: number) {
  for (const [dx, dy] of [[-10, -4], [8, 6], [2, -12]]) {
    lensGlow(cx + dx, cy + dy, 24, '#fff4ea', 0.6);
    dot(cx + dx, cy + dy, 4, '#fff4ea');
  }
}
function collect(t: number, g: number) {
  dusk(g, 0.15);
  const cx = 640,
    cy = 380;
  const p1 = on(t, 'sweeps up', 3) || ease(t, 2, 5),
    p2 = on(t, 'break into', 1.5),
    p3 = on(t, 'collapse into', 1.5);
  const R = mix(40, 250, p1);
  c.save();
  c.globalAlpha = 0.8;
  const cav = c.createRadialGradient(cx, cy, 0, cx, cy, R);
  cav.addColorStop(0, '#1a164000');
  cav.addColorStop(1, '#f0878f33');
  c.fillStyle = cav;
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.fill();
  c.restore();
  for (const p of gas) {
    let r = p.r,
      q = p.q;
    if (p.r < R) r = R + 6 * hash(p.q * 9);
    if (p.r < 255) {
      const k = nearestClump(q);
      const d = ((q - k + Math.PI * 3) % tau) - Math.PI;
      q = k + d * (1 - 0.85 * p2) * (1 - 0.9 * p3);
      r = mix(r, 255, p2 * 0.6) + (1 - p3) * 0;
    }
    c.globalAlpha = 0.75;
    dot(cx + Math.cos(q) * r, cy + Math.sin(q) * r * 0.92, p.s, p.r < 255 ? '#ffd9c9' : '#a99cf0');
  }
  c.globalAlpha = 1;
  if (p3 > 0) for (const k of clumpQ) {
    const x = cx + Math.cos(k) * 255,
      y = cy + Math.sin(k) * 255 * 0.92;
    lensGlow(x, y, 30 * p3, '#fff4ea', 0.7 * p3);
    dot(x, y, 5 * p3, '#fff4ea');
  }
  cluster(cx, cy);
  label('collect and collapse', 104, 150, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  label('gas swept up like a snowplow', 106, 194, p1, 22, blush);
  label('a dense shell breaks into clumps', 1176, 590, p2, 22, ink, 'right');
  label('clumps collapse into stars', 1176, 630, p3, 22, blush, 'right');
  schematic(t, '');
}
function chainReaction(t: number, g: number) {
  dusk(g, 0.15);
  // A cloud strip; each generation's stars blow the next bubble.
  c.fillStyle = grad(0, 220, 0, 300, ['rgba(99,55,74,0)', 'rgba(99,55,74,0.45)', 'rgba(99,55,74,0)']);
  c.fillRect(-40, 220, W + 80, 300);
  const gens: [number, number, number, string][] = [
    [260, 370, 120, 'gen 1'],
    [520, 360, 110, 'gen 2'],
    [770, 380, 100, 'gen 3'],
    [1000, 365, 90, 'gen 4'],
  ];
  const t0 = cue('they trigger') < 1e3 ? cue('they trigger') - 2.5 : 0.5;
  gens.forEach(([x, y, r, name], i) => {
    const a = ease(t, t0 + i * 1.6, t0 + 1.2 + i * 1.6);
    if (a <= 0) return;
    c.save();
    c.globalAlpha = 1;
    c.strokeStyle = coral;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y, r * a, 0, tau);
    c.stroke();
    c.restore();
    cluster(x, y);
    label(name, x, y + r + 40, a, 20, muted, 'center');
    if (i < gens.length - 1) {
      const b = ease(t, t0 + 1 + i * 1.6, t0 + 1.6 + i * 1.6);
      if (b > 0) {
        c.save();
        c.globalAlpha = 1;
        lensGlow(x + r, y, 18, '#fff4ea', 0.6 * b);
        c.restore();
      }
    }
  });
  label('if that is right…', 104, 150, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  label('massive stars trigger the next generation', 106, 194, on(t, 'they trigger', 1), 24, blush);
  label('a chain reaction', 1176, 620, on(t, 'chain reaction', 1), 30, ink, 'right', 'title');
  schematic(t, '');
}
function reveal(t: number, g: number) {
  dusk(g, 0.15);
  const cx = 640,
    cy = 380;
  const p1 = on(t, 'simply blew', 3) || ease(t, 3, 6);
  const R = mix(40, 250, p1);
  // Pre-existing dense clumps, already forming stars.
  for (const k of clumpQ) {
    const x = cx + Math.cos(k) * 255,
      y = cy + Math.sin(k) * 255 * 0.92;
    for (let i = 0; i < 26; i++) dot(x + (hash(i + k * 10) - 0.5) * 36, y + (hash(i + k * 13) - 0.5) * 36, 1.6, '#ffd9c9');
    lensGlow(x, y, 22, '#fff4ea', 0.5);
    dot(x, y, 4, '#fff4ea');
  }
  for (const p of gas) {
    if (p.r < R) continue;
    c.globalAlpha = 0.55 * (1 - p1 * 0.5);
    dot(cx + Math.cos(p.q) * p.r, cy + Math.sin(p.q) * p.r * 0.92, p.s * 0.8, '#a99cf0');
  }
  c.globalAlpha = 1;
  cluster(cx, cy);
  label('another possibility', 104, 150, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  label('the clumps were there all along', 106, 194, on(t, 'clumps may', 1) || ease(t, 1.5, 2.5), 22, blush);
  label('thin gas blown away: uncovered, not created', 1176, 630, on(t, 'uncovering', 1), 22, ink, 'right');
  schematic(t, '');
}
function miniStory(cx: number, cy: number, scale: number, triggered: boolean) {
  c.save();
  c.translate(cx, cy);
  c.scale(scale, scale);
  c.strokeStyle = '#f0878f88';
  c.lineWidth = 3 / scale;
  c.beginPath();
  c.arc(0, 0, 250, 0, tau);
  c.stroke();
  for (const k of clumpQ) {
    lensGlow(Math.cos(k) * 255, Math.sin(k) * 255, 26, '#fff4ea', 0.6);
    dot(Math.cos(k) * 255, Math.sin(k) * 255, 6, '#fff4ea');
  }
  cluster(0, 0);
  c.restore();
  void triggered;
}
function twoStories(t: number, g: number) {
  dusk(g, 0.15);
  const a1 = ease(t, 0.2, 0.9),
    a2 = ease(t, 0.6, 1.3);
  c.save();
  c.globalAlpha = a1;
  miniStory(330, 300, 0.62, true);
  c.globalAlpha = a2;
  miniStory(950, 300, 0.62, false);
  c.restore();
  label('triggered', 330, 520, a1, 30, ink, 'center', 'title');
  label('revealed', 950, 520, a2, 30, ink, 'center', 'title');
  label('=', 640, 320, ease(t, 1.2, 1.8), 64, blush, 'center', 'title');
  label('the same picture at the end', 640, 600, ease(t, 1.4, 2.2), 26, blush, 'center', 'italic');
  schematic(t);
}
function daleCard(t: number, g: number) {
  dusk(g, 0.2);
  label('Dale, Haworth & Bressert, 2015', 104, 150, ease(t, 0.2, 1), 32, ink, 'left', 'title');
  label('the usual clues, tested on simulated bubbles', 106, 194, on(t, 'tested the', 1) || ease(t, 0.8, 1.6), 22, blush);
  // Two bars: picking a triggered star by chance vs with the clues (at most twice as good).
  const base = 260,
    y1 = 360,
    y2 = 470;
  const b1 = on(t, 'at best', 1) || ease(t, 4, 5),
    b2 = on(t, 'doubled', 1.2);
  c.save();
  c.globalAlpha = 1;
  c.fillStyle = '#a99cf0';
  c.fillRect(104, y1, base * b1, 40);
  c.fillStyle = '#ffd9c9';
  c.fillRect(104, y2, base * 2 * b2, 40);
  c.restore();
  label('chance of picking out a triggered star, guessing', 104, y1 - 14, b1, 20, muted);
  label('using the clues', 104, y2 - 14, b2, 20, muted);
  num('× 2 at most', 104 + base * 2 + 30, y2 + 32, t, 'doubled', 36, 'left', 'title', b2);
  schematic(t, 'schematic · after Dale et al. 2015');
}

// ── 10 Level three ────────────────────────────────────────────────────────
function level3(t: number) {
  const cam = path(t, [
    [0, BUBBLE],
    [3.6, CLIFF],
  ]);
  deep(cam);
  leftShade(0.5, 0.45);
  badge(t, 3, 'one cliff');
  gauge(cam, ease(t, 0.6, 1.4), 3);
  label('a ridge you may know', 106, 250, on(t, 'you may know', 1), 22, blush);
}
function webbPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.04 + 0.02 * t;
  framed(P.webb, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5);
  leftShade(0.6, 0.5);
  scrim();
  label('July 2022 · James Webb Space Telescope', 104, 170, ease(t, 0.3, 1.1), 30, ink, 'left', 'title');
  label('the Cosmic Cliffs', 106, 216, on(t, 'the cosmic cliffs', 1) || ease(t, 5, 6), 30, blush, 'left', 'title');
  const k = on(t, 'its tallest', 1);
  if (k > 0) {
    c.save();
    c.globalAlpha = k;
    line([[1130, 250], [1130, 560]], ink, 2);
    line([[1115, 250], [1145, 250]], ink, 2);
    line([[1115, 560], [1145, 560]], ink, 2);
    c.restore();
  }
  num('tallest peaks ≈ 7 light-years', 1100, 410, t, 'about seven', 26, 'right', 'title', k);
  caption(t, 'Cosmic Cliffs, NGC 3324 · NASA, ESA, CSA, STScI · bar indicative');
}
function webbInRoman(t: number) {
  const cam = path(t, [
    [0.4, CLIFF],
    [5.2, FULL],
    [11, glide(FULL, WHOLE, 0.5)],
  ]);
  deep(cam);
  // Webb's picture, laid on its place in the mosaic (approximate), fading to an outline.
  const wa = 1 - ease(t, 1.6, 3.6);
  if (wa > 0) {
    const p = corners(cam, cliffBox);
    c.save();
    c.globalAlpha = wa;
    const ang = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]),
      bw = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]),
      bh = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]);
    c.translate(p[0][0], p[0][1]);
    c.rotate(ang);
    c.drawImage(P.webb, 0, 0, bw, bh);
    c.restore();
  }
  outline(cam, cliffBox, ink, ease(t, 1.2, 2.2), 3);
  const p = corners(cam, cliffBox);
  label('Webb’s whole picture', p[1][0] + 16, p[1][1] - 10, ease(t, 4, 5), 24, ink, 'left', 'title');
  label('position approximate', p[1][0] + 16, p[1][1] + 22, ease(t, 4.4, 5.4), 18, muted, 'left', 'italic');
  c.fillStyle = `rgba(4,4,17,${0.55 * on(t, 'less than', 1)})`;
  c.fillRect(-40, -40, W + 80, 230);
  num('less than 1% of the frame', 640, 150, t, 'less than', 40, 'center', 'title');
  caption(t, 'Webb: NASA, ESA, CSA, STScI · Roman: NASA, STScI, Caltech/IPAC');
}

// ── 11 Three telescopes, one cliff ────────────────────────────────────────
function triptych(t: number, g: number) {
  night(g, 60, 5);
  const panels: [string, string, string, number][] = [
    ['hubbleridge', 'Hubble · 2008', 'visible light', 0.2],
    ['webbdeep', 'Webb · 2022', 'infrared', 1.0],
    ['rcliffs', 'Roman · 2026', 'infrared, wide', 1.8],
  ];
  panels.forEach(([key, name, sub, t0], i) => {
    const a = ease(t, t0, t0 + 0.7);
    if (a <= 0) return;
    const x = 104 + i * 362 + 177;
    c.save();
    c.globalAlpha = a;
    framed(P[key], x, 350, 350, 440, 1.05 + 0.02 * t, key === 'rcliffs' ? 0.4 : 0.5, 0.5);
    c.restore();
    label(name, x, 620, a, 26, ink, 'center', 'title');
    label(sub, x, 106 + 40, a, 18, muted, 'center', 'italic');
  });
}
const hubblePhoto = photo('hubble', 0.5, 0.5, 'NGC 3324 · NASA, ESA, Hubble Heritage Team (STScI/AURA), 2008', 1.02, 0.02, [
  ['2008 · Hubble, visible light', '@0.3'],
  ['hydrogen, sulfur and oxygen', 'hydrogen|@2'],
  ['for the Hubble Heritage 10th anniversary', '10th anniversary|@5'],
]);
const webbDeep = photo('webbdeep', 0.5, 0.5, 'Cosmic Cliffs, detail · NASA, ESA, CSA, STScI', 1.05, 0.03, [
  ['2022 · Webb, infrared', '@0.3'],
  ['young stars buried in the ridge', 'young stars|@3'],
]);
function romanCliffs(t: number) {
  const k = cue('context') < 1e3 ? cue('context') : 5;
  const cam = path(t, [
    [0, CLIFF],
    [k - 0.2, glide(CLIFF, ZONE, 0.15)],
    [k + 3.5, ZONE],
  ]);
  deep(cam);
  leftShade(0.55, 0.45);
  label('2026 · Roman', 104, 170, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  label('Webb: sharper', 104, 230, on(t, 'sharper', 1), 26, ink);
  label('Roman: context', 104, 274, on(t, 'context', 1), 26, blush, 'left', 'title');
  outline(cam, cliffBox, ink, on(t, 'context', 1) * 0.8, 2);
  caption(t, 'Roman mosaic · NASA, STScI, Caltech/IPAC');
}

// ── 26 Why the edge glows ─────────────────────────────────────────────────
const ridgeGlow = photo('hubbleridge', 0.5, 0.85, 'NGC 3324 ridge · NASA, ESA, Hubble Heritage Team (STScI/AURA)', 1.06, 0.04, [['watch the bubble at work', '@0.4']]);
/** The ionisation front: UV from the left, a cold wall on the right. */
function front(t: number, g: number, squeeze = 0) {
  dusk(g, 0.1);
  const fx = 700 - 30 * ease(t, 0, 20);
  c.fillStyle = grad(fx - 40, 0, W - fx + 80, 0, ['#5a3240', '#3a2030', '#2a1824']);
  c.fillRect(fx, -40, W - fx + 80, H + 80);
  lensGlow(fx, 360, 260, '#f0878f', 0.35);
  line([[fx, 0], [fx, H]], '#ffd9c9aa', 3);
  return fx;
}
function ionFront(t: number, g: number) {
  const fx = front(t, g);
  const uv = ease(t, 0.2, 1.2);
  for (let i = 0; i < 6; i++) {
    const y = 150 + i * 85,
      ph = (g * 0.8 + i * 0.37) % 1;
    c.save();
    c.globalAlpha = uv;
    arrow(120 + ph * 200, y, 260 + ph * 200 + 150, y, '#c8b8ff', 3);
    c.restore();
  }
  // Hydrogen atoms at the surface lose their electrons.
  const strip = on(t, 'stripping', 1.5) || ease(t, 3, 4.5);
  for (let i = 0; i < 9; i++) {
    const x = fx + 30 + hash(i) * 120,
      y = 130 + i * 55;
    dot(x, y, 6, '#ffd9c9');
    const e = clamp(strip * 1.4 - hash(i + 4) * 0.4);
    const ex = x + 14 - e * 120 - ((g * 40 + i * 20) % 60) * e,
      ey = y - 10 - e * 20;
    dot(ex, ey, 3, '#c8e0ff');
  }
  // Heated gas boils off and streams back into the cavity.
  const boil = on(t, 'the heated', 2) || on(t, 'boils', 2);
  for (let i = 0; i < 60; i++) {
    const ph = (g * 0.25 + hash(i)) % 1;
    c.globalAlpha = boil * (1 - ph) * 0.7;
    dot(fx - ph * 420, 120 + hash(i + 2) * 480 + Math.sin(ph * 6 + i) * 12, 2.5, '#f6b3a8');
  }
  c.globalAlpha = 1;
  label('ultraviolet light', 104, 150, uv, 28, '#c8b8ff', 'left', 'title');
  label('cold, dense wall', 1176, 150, ease(t, 0.8, 1.6), 28, ink, 'right', 'title');
  label('electrons stripped from hydrogen', 1176, 600, strip, 22, blush, 'right');
  label('heated gas boils off into the cavity', 104, 600, boil, 22, blush);
  schematic(t, '');
}
function ridgeSteam(t: number) {
  const [u, v] = cliffUV(0.42, 0.4);
  const cam: Cam = { u, v, w: CL.w * (0.55 - 0.08 * ease(t, 0, 6)), r: TH };
  deep(cam);
  leftShade(0.5, 0.45);
  label('the edge glows', 104, 170, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  label('and seems to steam', 106, 214, on(t, 'seems to steam', 1), 24, blush);
  label('the wall is slowly eaten away', 106, 258, on(t, 'eaten away', 1), 22, muted);
  caption(t, 'Roman close-up, Cosmic Cliffs · NASA, STScI, Caltech/IPAC');
}
function squeeze(t: number, g: number) {
  const fx = front(t + 20, g);
  const k = ease(t, 0.3, 3.5),
    col = on(t, 'collapse', 1.5);
  for (let i = 0; i < 5; i++) {
    c.save();
    c.globalAlpha = k;
    arrow(fx - 120, 170 + i * 95, fx - 10, 170 + i * 95, '#ffd9c9', 3);
    c.restore();
  }
  // The gas just behind the front is pressed into a dense layer, then a clump.
  for (let i = 0; i < 260; i++) {
    const x0 = fx + 10 + hash(i) * 520,
      y = 100 + hash(i + 7) * 520;
    const x = mix(x0, fx + 20 + hash(i + 2) * 70, k * (x0 < fx + 360 ? 1 : 0.15));
    const cy = 360;
    const yy = mix(y, cy + (y - cy) * 0.25, col * (x < fx + 100 ? 1 : 0));
    dot(x, yy, 2, '#d89a9a');
  }
  if (col > 0) {
    lensGlow(fx + 55, 360, 40 * col, '#fff4ea', 0.7 * col);
    dot(fx + 55, 360, 6 * col, '#fff4ea');
  }
  label('the same pressure…', 104, 150, ease(t, 0.2, 1), 32, ink, 'left', 'title');
  label('erodes the cliff', 106, 194, on(t, 'erodes', 1) || ease(t, 0.8, 1.6), 22, blush);
  label('and squeezes the gas behind it', 1176, 590, on(t, 'squeezes', 1), 24, ink, 'right', 'title');
  label('squeezing is what a cloud needs to collapse', 1176, 630, col, 20, blush, 'right');
  schematic(t, '');
}

// ── 12 Every telescope signs its stars ────────────────────────────────────
function diffraction(t: number, g: number) {
  dusk(g, 0.15);
  // Plane waves from the left meet a thin strut and spread around it.
  const sx = 520;
  for (let i = 0; i < 10; i++) {
    const x = ((g * 70 + i * 50) % 500) + 20;
    if (x > sx) continue;
    line([[x, 120], [x, 600]], '#c9b9dd55', 2);
  }
  c.fillStyle = '#e9e2d6';
  c.fillRect(sx - 6, 300, 12, 120);
  const k = ease(t, 0.6, 2);
  for (let i = 0; i < 8; i++) {
    const r = ((g * 70 + i * 50) % 400) * k;
    c.save();
    c.globalAlpha = (1 - r / 400) * 0.7;
    c.strokeStyle = '#ffd9c9';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(sx, 360, r, -1.2, 1.2);
    c.stroke();
    c.restore();
  }
  // The result on the detector: a star with a spike across the strut.
  const s = on(t, 'into spikes', 1) || ease(t, 4, 5);
  c.save();
  c.globalAlpha = s;
  lensGlow(1020, 360, 60, '#fff4ea', 0.8);
  line([[1020 - 160 * s, 360], [1020 + 160 * s, 360]], '#fff4ea', 2);
  dot(1020, 360, 8, '#fff4ea');
  c.restore();
  label('strut', sx, 450, ease(t, 0.5, 1.2), 20, muted, 'center');
  label('light bends around the parts of a telescope', 104, 150, ease(t, 0.3, 1.1), 28, ink, 'left', 'title');
  label('diffraction', 1020, 470, on(t, 'diffraction', 1), 34, blush, 'center', 'title');
  schematic(t);
}
function aperture(cx: number, cy: number, r: number, kind: 'hubble' | 'webb' | 'roman', a: number) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  if (kind === 'webb') {
    // 18 hexagons in two rings round an empty centre.
    const hx = r / 2.6;
    const cells: [number, number][] = [];
    for (let q = -2; q <= 2; q++)
      for (let s = -2; s <= 2; s++) {
        const z = -q - s;
        if (Math.max(Math.abs(q), Math.abs(s), Math.abs(z)) > 2 || (q === 0 && s === 0)) continue;
        cells.push([cx + hx * 1.5 * q, cy + hx * Math.sqrt(3) * (s + q / 2)]);
      }
    for (const [x, y] of cells) {
      c.fillStyle = '#e2c6c0';
      c.beginPath();
      for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos((k / 6) * tau) * hx * 0.95, y + Math.sin((k / 6) * tau) * hx * 0.95);
      c.closePath();
      c.fill();
    }
    for (const q of [-Math.PI / 2, Math.PI / 6 + 0.35, (5 * Math.PI) / 6 - 0.35]) line([[cx, cy], [cx + Math.cos(q) * r * 1.05, cy + Math.sin(q) * r * 1.05]], '#1a1430', 4);
  } else {
    mirror(cx, cy, r, kind === 'hubble' ? 4 : 6, 1);
  }
  c.restore();
}
function spikes(cx: number, cy: number, n: number, len: number, a: number, rot = 0, list?: number[]) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(cx, cy, 40, '#fff4ea', 0.8);
  for (let i = 0; i < n; i++) {
    const q = list ? list[i] : rot + (i / n) * tau,
      l = len * (n === 8 && i % 4 === 0 ? 0.6 : 1);
    line([[cx, cy], [cx + Math.cos(q) * l, cy + Math.sin(q) * l]], '#fff4ea', 2);
  }
  dot(cx, cy, 6, '#fff4ea');
  c.restore();
}
function spikeDiagram(t: number, g: number) {
  dusk(g, 0.15);
  const a1 = ease(t, 0.2, 1),
    a2 = on(t, 'webbs 18', 1),
    a3 = on(t, 'and the struts that', 1) || on(t, 'romans secondary', 1);
  const xs = [250, 640, 1030];
  aperture(xs[0], 230, 115, 'hubble', a1);
  aperture(xs[1], 230, 115, 'webb', a2);
  aperture(xs[2], 230, 115, 'roman', a3);
  spikes(xs[0], 460, 4, 85, a1, 0.3);
  spikes(xs[1], 460, 8, 85, a2, Math.PI / 2);
  spikes(xs[2], 460, 12, 85, a3, 0, [0, 1, 2].flatMap((k) => [-0.22, 0.22].flatMap((d) => [0.3 + d + (k * tau) / 3 + Math.PI / 2, 0.3 + d + (k * tau) / 3 - Math.PI / 2])));
  label('Hubble · 4 struts → 4 points', xs[0], 596, a1, 22, ink, 'center', 'title');
  label('Webb · 18 hexagons + 3 struts → 8', xs[1], 596, a2, 22, ink, 'center', 'title');
  label('Roman → 12', xs[2], 596, a3, 22, ink, 'center', 'title');
  label('schematic · mirrors seen from the front', 640, 636, ease(t, 0.4, 1.2), 18, muted, 'center', 'italic');
}
function spikeReal(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.rstar, W / 2, H / 2, W + 80, H + 80, 1.15 + 0.05 * t, 0.5, 0.5);
  leftShade(0.7, 0.5);
  const e = ease(t, 0, 0.8);
  const g = c.createLinearGradient(0, 0, 640, 0);
  g.addColorStop(0, `rgba(4,4,17,${0.72 * e})`);
  g.addColorStop(0.75, `rgba(4,4,17,${0.5 * e})`);
  g.addColorStop(1, 'rgba(4,4,17,0)');
  c.fillStyle = g;
  c.fillRect(0, 120, 640, 132);
  label('a 12-pointed star in the cliff', 104, 170, ease(t, 0.2, 1), 32, ink, 'left', 'title');
  label('a signature written by the telescope', 106, 214, on(t, 'signature', 1) || ease(t, 1.5, 2.3), 24, blush);
  caption(t, 'Roman close-up · NASA, STScI, Caltech/IPAC');
}

// ── 13 Level four ─────────────────────────────────────────────────────────
function level4(t: number) {
  const cam = path(t, [
    [0, CLIFF],
    [4.6, MID],
  ]);
  deep(cam);
  leftShade(0.5, 0.45);
  badge(t, 4, 'jets of newborn stars');
  gauge(cam, ease(t, 0.6, 1.4), 4);
  label('what Hubble had mostly missed', 106, 250, on(t, 'mostly missed', 1), 22, blush);
}
function jetGlyph(x: number, y: number, s: number, a: number, dashed = false) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  if (dashed) c.setLineDash([5, 5]);
  line([[x - 28 * s, y - 10 * s], [x + 28 * s, y + 10 * s]], coral, 3);
  c.setLineDash([]);
  dot(x, y, 5 * s, '#fff4ea');
  c.restore();
}
function reiterJets(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.webbknob, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.03 * t, 0.4, 0.6);
  leftShade(0.72, 0.6);
  scrim();
  label('Reiter et al., 2022', 104, 170, ease(t, 0.3, 1.1), 30, ink, 'left', 'title');
  num('24 previously unknown outflows', 104, 224, t, '24 previously', 32, 'left', 'title', on(t, '24 previously', 0.8) || ease(t, 2, 3));
  // A newborn star firing a jet, as a drawn inset.
  const j = on(t, 'jets of gas', 1) || ease(t, 5, 6);
  if (j > 0) {
    c.save();
    c.globalAlpha = j;
    c.fillStyle = '#04040fcc';
    c.fillRect(104, 300, 420, 230);
    c.strokeStyle = '#c9b9dd66';
    c.strokeRect(104, 300, 420, 230);
    const ph = (shotCue.g * 0.6) % 1;
    for (const sgn of [-1, 1]) for (let k = 0; k < 4; k++) {
      const f = (k / 4 + ph) % 1;
      lensGlow(314 + sgn * f * 170, 415 + sgn * f * 30, 16 * (1 - f * 0.5), '#f0878f', 0.8 * (1 - f));
    }
    c.fillStyle = '#5a3240';
    c.beginPath();
    c.ellipse(314, 415, 40, 10, 0.17, 0, tau);
    c.fill();
    dot(314, 415, 6, '#fff4ea');
    c.restore();
  }
  label('jets fired by newborn stars', 314, 506, j, 20, ink, 'center');
  label('schematic', 514, 324, j, 18, muted, 'right', 'italic');
  caption(t, 'Cosmic Cliffs, detail · NASA, ESA, CSA, STScI');
}
function jetCount(t: number, g: number) {
  dusk(g, 0.2);
  const a = ease(t, 0.2, 1);
  label('before Webb', 300, 150, a, 30, ink, 'center', 'title');
  for (let i = 0; i < 4; i++) jetGlyph(220 + (i % 2) * 160, 290 + Math.floor(i / 2) * 140, 1.3, on(t, i < 2 ? 'two confirmed' : 'two candidates', 0.6), i >= 2);
  label('2 confirmed + 2 candidates', 300, 560, on(t, 'two candidates', 1), 22, blush, 'center');
  const b = ease(t, 0.8, 1.6);
  label('after Webb', 930, 150, b, 30, ink, 'center', 'title');
  for (let i = 0; i < 24; i++) jetGlyph(720 + (i % 6) * 84, 250 + Math.floor(i / 6) * 84, 0.8, ease(t, 1 + i * 0.07, 1.4 + i * 0.07));
  label('24 new', 930, 600, ease(t, 2.6, 3.4), 30, ink, 'center', 'title');
  schematic(t);
}
function properMotion(t: number, g: number) {
  dusk(g, 0.15);
  const k = on(t, '16 years', 1.6) || ease(t, 2, 4);
  // One jet seen twice: the knot has moved along the jet.
  const panel = (x: number, name: string, shift: number, a: number) => {
    if (a <= 0) return;
    c.save();
    c.globalAlpha = a;
    c.fillStyle = '#04040fcc';
    c.fillRect(x - 230, 200, 460, 300);
    c.strokeStyle = '#c9b9dd66';
    c.strokeRect(x - 230, 200, 460, 300);
    line([[x - 180, 380], [x + 180, 320]], '#f0878f55', 8);
    lensGlow(x - 140 + shift, 373 - shift / 6, 30, '#f0878f', 0.9);
    dot(x - 200, 390, 6, '#fff4ea');
    c.restore();
  };
  panel(380, 'Hubble', 0, ease(t, 0.2, 1));
  panel(900, 'Webb', 160 * k, ease(t, 0.8, 1.6));
  label('Hubble · 2006', 380, 540, ease(t, 0.3, 1), 24, ink, 'center', 'title');
  label('Webb · 2022', 900, 540, ease(t, 0.9, 1.6), 24, ink, 'center', 'title');
  num('16 years apart', 640, 150, t, '16 years', 34, 'center', 'title', on(t, '16 years', 0.8) || ease(t, 2, 3));
  label('the knot has moved: the jet is measurably moving', 640, 610, on(t, 'measure jets', 1) || ease(t, 4.5, 5.5), 22, blush, 'center');
  schematic(t);
}

// ── 14 Level five: one pixel ──────────────────────────────────────────────
function pixelGrid(cam: Cam, a: number) {
  // Grid lines along the native pixels of the rpixels crop, once pixels are large.
  const pxW = CL.w / 3834;
  const s = W / cam.w;
  const size = pxW * s;
  const ga = a * ease(size, 18, 40);
  if (ga <= 0.01) return;
  c.save();
  c.globalAlpha *= ga * 0.7;
  c.translate(W / 2, H / 2);
  c.rotate(-(cam.r ?? 0));
  c.scale(s, s);
  c.translate(-cam.u, -cam.v * A);
  const L = layers[5];
  c.translate(L.x, L.y);
  c.rotate(L.rot);
  c.lineWidth = 1.6 / s;
  c.strokeStyle = '#04040f';
  const [cx0, cy0] = [-L.w / 2, -L.h / 2];
  const n = Math.ceil(cam.w / pxW) + 4;
  // Only the lines near the screen centre (camera sits at the crop's centre).
  for (let i = -n; i <= n; i++) {
    const x = i * pxW;
    c.beginPath();
    c.moveTo(x, -n * pxW);
    c.lineTo(x, n * pxW);
    c.stroke();
    c.beginPath();
    c.moveTo(-n * pxW, x);
    c.lineTo(n * pxW, x);
    c.stroke();
  }
  void cx0;
  void cy0;
  c.restore();
}
function level5(t: number) {
  const cam = path(t, [
    [0, MID],
    [4.6, PIX],
    [6.8, ONEPIX],
  ]);
  deep(cam);
  pixelGrid(cam, 1);
  leftShade(0.5, 0.45);
  badge(t, 5, 'one pixel');
  gauge(cam, ease(t, 0.6, 1.4), 5);
  const pw = (CL.w * W) / 3834 / cam.w;
  const k = ease(t, 5.4, 6.4);
  if (k > 0) {
    c.save();
    c.globalAlpha = k;
    c.strokeStyle = '#04040f';
    c.lineWidth = 7;
    c.strokeRect(W / 2 - pw / 2, H / 2 - pw / 2, pw, pw);
    c.strokeStyle = coral;
    c.lineWidth = 3;
    c.strokeRect(W / 2 - pw / 2, H / 2 - pw / 2, pw, pw);
    c.restore();
  }
}
function pixelSolar(t: number, g: number) {
  dusk(g, 0.1);
  // One pixel ≈ 0.11″ at 7,500 ly ≈ 253 AU across; planetary orbits to the same scale.
  const side = 470,
    cx = 640,
    cy = 350;
  const a = ease(t, 0.2, 1);
  c.save();
  c.globalAlpha = a;
  c.fillStyle = '#4a3a6a';
  c.fillRect(cx - side / 2, cy - side / 2, side, side);
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.strokeRect(cx - side / 2, cy - side / 2, side, side);
  c.restore();
  const k = on(t, 'our entire', 1.5) || ease(t, 3, 4.5);
  const au = side / 253;
  for (const [r, name] of [[0.39, ''], [0.72, ''], [1, ''], [1.52, ''], [5.2, ''], [9.5, ''], [19.2, ''], [30.1, 'Neptune']] as [number, string][]) {
    c.save();
    c.globalAlpha = k;
    c.strokeStyle = '#ffd9c9aa';
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(cx, cy, Math.max(0.8, r * au * k), 0, tau);
    c.stroke();
    c.restore();
    if (name) label('Neptune’s orbit', cx + r * au + 10, cy - r * au + 10, k, 18, muted, 'left', 'italic');
  }
  dot(cx, cy, 2.5, '#fff4ea');
  label('one pixel', cx, cy - side / 2 - 18, a, 26, ink, 'center', 'title');
  num('≈ 250 × Earth–Sun distance', 104, 640, t, '250 times', 26, 'left', 'title', on(t, '250 times', 0.8) || ease(t, 1.5, 2.3));
  label('every planet fits, with room to spare', 1176, 640, k, 22, blush, 'right', 'italic');
  schematic(t, '');
}
function pullOut(t: number) {
  const cam = path(t, [
    [0, PIX],
    [4.5, FULL],
    [9, WHOLE],
  ]);
  deep(cam);
  gauge(cam, ease(t, 0.3, 1) * (1 - ease(t, 5, 6)));
  const b = on(t, '13 billion', 1);
  c.fillStyle = `rgba(4,4,17,${0.5 * ease(t, 4, 5)})`;
  c.fillRect(-40, 480, W + 80, 180);
  num('≈ 1.3 billion of them', 640, 560, t, '13 billion', 44, 'center', 'title', Math.max(b, ease(t, 4, 5)));
  label('stars counted by the million', 640, 610, on(t, 'count stars', 1), 24, blush, 'center', 'italic');
}

// ── 15 What a close-up cannot tell you ────────────────────────────────────
function closeupProblem(t: number) {
  const cam = glide(ZONE, BUBBLE, ease(t, 0, 4.5) * 0.6);
  deep(cam);
  outline(cam, cliffBox, ink, ease(t, 0.3, 1), 3);
  leftShade(0.55, 0.45);
  label('the problem with close-ups', 104, 170, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  label('one short stretch of one wall', 106, 214, on(t, 'one short', 1) || ease(t, 1.2, 2), 24, blush);
}
function needMap(t: number) {
  const cam = glide(BUBBLE, FULL, ease(t, 0, 6));
  deep(cam);
  shade(0.25);
  ringUV(cam, CAVITY.u, CAVITY.v, CAVITY.ru, CAVITY.rv, ink, ease(t, 0.3, 1.2), 2.5, true);
  const q = on(t, 'across the whole', 1.5) || ease(t, 2.5, 4);
  for (let i = 0; i < 26; i++) {
    const ang = (i / 26) * tau,
      rr = 1 + 0.25 * hash(i);
    const [x, y] = toScreen(cam, CAVITY.u + Math.cos(ang) * CAVITY.ru * rr, CAVITY.v + Math.sin(ang) * CAVITY.rv * rr);
    label('?', x, y + 8, clamp(q * 2 - hash(i + 3)), 22, blush, 'center', 'title');
  }
  const b = on(t, 'where the bubble', 1.5);
  for (let i = 0; i < 14; i++) {
    const [x, y] = toScreen(cam, 0.12 + 0.75 * hash(i + 40), 0.15 + 0.7 * hash(i + 60));
    label('?', x, y + 8, clamp(b * 2 - hash(i + 9)), 20, muted, 'center', 'title');
  }
  label('where are the young stars?', 104, 170, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  label('round the whole bubble, and beyond it', 106, 214, q, 24, blush);
}
function census(t: number) {
  const cam: Cam = { u: 0.47, v: 0.58, w: 0.95 };
  deep(cam);
  shade(0.35);
  // Survey patch about 1° across, centred on Gum 31 (1° ≈ 0.716 of the frame's width).
  const pa = on(t, 'to survey', 1) || ease(t, 2.5, 3.5);
  const b = { x: CAVITY.u, y: CAVITY.v * A, w: 0.716, h: 0.788, rot: 0 };
  outline(cam, b, '#c9b9dd', pa, 2);
  label('≈ 1° across', toScreen(cam, CAVITY.u + 0.358, 0)[0] - 10, 140, pa, 18, muted, 'right', 'italic');
  const n = on(t, '600', 2) || ease(t, 5, 7);
  c.save();
  c.globalAlpha = 1;
  for (let i = 0; i < 600; i++) {
    if (hash(i * 1.3) > n) continue;
    const rim = hash(i + 7) < 0.6;
    const ang = hash(i + 2) * tau,
      rr = rim ? 1 + (hash(i + 3) - 0.5) * 0.22 : 0.3 + 2 * hash(i + 5);
    const [x, y] = toScreen(cam, CAVITY.u + Math.cos(ang) * CAVITY.ru * rr, CAVITY.v + Math.sin(ang) * CAVITY.rv * rr);
    dot(x, y, 2.2, '#ffd9c9');
  }
  c.restore();
  label('Spitzer + WISE + Herschel, 2013', 104, 150, ease(t, 0.3, 1.1), 28, ink, 'left', 'title');
  num('≈ 600 young stars', 104, 196, t, '600', 30, 'left', 'title', n);
  label('many lined up along the rim', 106, 236, on(t, 'lined up', 1), 22, blush);
  schematic(t, 'schematic · after Ohlendorf et al. 2013, not actual positions');
}

// ── 17 A jet in a braid of dust ───────────────────────────────────────────
function sharpCompare(t: number) {
  const cam = { ...CLIFF, w: CLIFF.w * 0.8 };
  deep(cam);
  // Left of the wipe: the same view, far less sharp (simulated).
  const split = mix(W, W / 2, ease(t, 0.3, 1.6));
  c.save();
  c.beginPath();
  c.rect(-40, -40, split + 40, H + 80);
  c.clip();
  c.translate(W / 2, H / 2);
  c.rotate(-(cam.r ?? 0));
  const s = W / cam.w;
  c.scale(s, s);
  c.translate(-cam.u, -cam.v * A);
  const L = layers[3];
  c.translate(L.x, L.y);
  c.rotate(L.rot);
  c.drawImage(P.rcliffsSoft, -L.w / 2, -L.h / 2, L.w, L.h);
  c.restore();
  c.save();
  c.globalAlpha = 1;
  line([[split, 0], [split, H]], ink, 2);
  c.restore();
  label('older telescopes (simulated)', 104, 170, ease(t, 0.8, 1.6), 26, ink, 'left', 'title');
  label('Roman', 1176, 170, ease(t, 1, 1.8), 30, ink, 'right', 'title');
  caption(t, 'Roman close-up · left half blurred to illustrate lower resolution');
}
function jetPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.rjet, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.025 * t, 0.5, 0.5);
  leftShade(0.65, 0.5);
  scrim();
  label('a braid of dust', 104, 170, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  label('young stars embedded inside', 106, 216, on(t, 'young stars', 1), 24, blush);
  label('blasting out jets', 106, 260, on(t, 'blasting', 1), 24, blush);
  inset(JET, on(t, 'and roman can', 1) || ease(t, 7, 8));
  label('anywhere in its frame', 106, 330, on(t, 'anywhere', 1), 26, ink, 'left', 'title');
  caption(t, 'Star with Active Jet · Roman close-up · NASA, STScI, Caltech/IPAC');
}
const embeddedPhoto = photo('rembedded', 0.5, 0.5, 'Embedded Stars · Roman close-up · NASA, STScI, Caltech/IPAC', 1.04, 0.03, [
  ['a cavity of their own', '@0.4'],
  ['a miniature bubble', 'miniature|@3'],
  ['one more entry in the census', 'one more entry|@6'],
]);

// ── 18 Strangers in the picture ───────────────────────────────────────────
const galaxyPhoto = photo('rgalaxy', 0.5, 0.5, 'Background Galaxy · Roman close-up · NASA, STScI, Caltech/IPAC', 1.04, 0.03, [
  ['a galaxy far beyond our own', '@0.4'],
  ['shining through the nebula', 'shining through|@3'],
]);
function pnPhoto(t: number) {
  photo('rpn', 0.5, 0.5, 'Planetary Nebula · Roman close-up · NASA, STScI, Caltech/IPAC', 1.04, 0.03, [
    ['a planetary nebula', '@0.3'],
    ['shell thrown off by a dying star', 'the shell|@2'],
    ['in detail for the first time (NASA)', 'first time|@5'],
  ])(t);
  inset(PN, ease(t, 1.5, 2.5));
}
function threeMarkers(t: number) {
  const cam: Cam = { u: 0.47, v: 0.62, w: 0.92 };
  deep(cam);
  shade(0.3);
  const a1 = on(t, 'being born', 1) || ease(t, 0.8, 1.6),
    a2 = on(t, 'a star dying', 1) || ease(t, 2, 3),
    a3 = on(t, 'another galaxy', 1) || ease(t, 3, 4);
  outline(cam, cliffBox, ink, a1, 2.5);
  outline(cam, PN, ink, a2, 2.5);
  outline(cam, GALAXY, ink, a3, 2.5);
  const [x1, y1] = toScreen(cam, cliffBox.x, cliffBox.y / A + 0.06);
  const [x2, y2] = toScreen(cam, PN.x, PN.y / A + 0.06);
  const [x3, y3] = toScreen(cam, GALAXY.x, GALAXY.y / A - 0.04);
  label('stars being born', x1, y1 + 20, a1, 22, ink, 'center', 'title');
  label('a star dying', x2, y2 + 20, a2, 22, ink, 'center', 'title');
  label('another galaxy (approx.)', x3, y3, a3, 22, ink, 'center', 'title');
  label('a survey doesn’t choose what it sees', 104, 150, on(t, 'does not choose', 1), 28, blush, 'left', 'title');
}

// ── 19 Reading ages ───────────────────────────────────────────────────────
const field = Array.from({ length: 90 }, (_, i) => ({ x: 120 + hash(i + 1) * 1040, y: 120 + hash(i + 2) * 480, m: hash(i + 3), red: hash(i + 4) }));
function pointsToAnswer(t: number, g: number) {
  night(g, 30, 11);
  const a = ease(t, 0.2, 1);
  for (const s of field) {
    c.globalAlpha = a;
    lensGlow(s.x, s.y, 8 + 14 * s.m, s.red > 0.6 ? '#f0878f' : '#c8d2ff', 0.5);
    dot(s.x, s.y, 1.5 + 2.5 * s.m, '#fff4ea');
  }
  c.globalAlpha = 1;
  // Two stars measured in seven filters: little bar charts.
  const m = on(t, 'measured', 1) || ease(t, 3, 4);
  const chart = (x: number, y: number, red: boolean) => {
    c.save();
    c.globalAlpha = m;
    c.fillStyle = '#04040fdd';
    c.fillRect(x, y, 230, 130);
    for (let k = 0; k < 7; k++) {
      const h = red ? 20 + k * 13 : 100 - k * 11;
      c.fillStyle = red ? '#f0878f' : '#c8d2ff';
      c.fillRect(x + 16 + k * 30, y + 116 - h, 20, h);
    }
    c.restore();
  };
  chart(220, 420, false);
  chart(830, 170, true);
  label('millions of points of light…', 104, 150, a, 30, ink, 'left', 'title');
  label('brightness in 7 filters', 220, 590, m, 20, muted);
  schematic(t);
}
function cocoon(t: number, g: number) {
  dusk(g, 0.15);
  const stages: [number, string, number, string][] = [
    [270, 'youngest: wrapped in dust', 1, 'looks redder'],
    [640, 'clearing the dust', 0.5, ''],
    [1010, 'older: bare star', 0, 'bluer'],
  ];
  const t2 = cue('as stars grow') < 1e3 ? cue('as stars grow') : 5;
  stages.forEach(([x, name, dust, note], i) => {
    const a = i === 0 ? ease(t, 0.2, 1) : ease(t, t2 + (i - 1) * 1.2, t2 + 0.8 + (i - 1) * 1.2);
    if (a <= 0) return;
    c.save();
    c.globalAlpha = a;
    if (dust > 0) {
      lensGlow(x, 360, 150 * dust + 30, '#c0607a', 0.6 * dust + 0.1);
      c.fillStyle = `rgba(90,50,64,${0.7 * dust})`;
      c.beginPath();
      c.ellipse(x, 360, 120 * dust + 20, 40 * dust + 8, 0.1, 0, tau);
      c.fill();
    }
    lensGlow(x, 360, 34, dust > 0.6 ? '#f6a08a' : '#c8d2ff', 0.9);
    dot(x, 360, 8, '#fff4ea');
    c.restore();
    label(name, x, 560, a, 22, ink, 'center', 'title');
    if (note) label(note, x, 600, a, 20, dust > 0 ? coral : '#c8d2ff', 'center', 'italic');
  });
  label('dust glows in infrared', 104, 150, on(t, 'which glow', 1) || ease(t, 2, 3), 26, blush, 'left', 'title');
  schematic(t, '');
}
function ageMap(t: number) {
  const cam = BUBBLE;
  deep(cam);
  shade(0.4);
  const k = ease(t, 0.3, 4);
  c.save();
  c.globalAlpha = 1;
  for (let i = 0; i < 220; i++) {
    if (hash(i * 2.1) > k) continue;
    const ang = hash(i + 1) * tau,
      rr = 0.2 + 1.3 * hash(i + 2);
    const [x, y] = toScreen(cam, CAVITY.u + Math.cos(ang) * CAVITY.ru * rr, CAVITY.v + Math.sin(ang) * CAVITY.rv * rr);
    dot(x, y, 3.2, hash(i + 3) < 0.5 ? coral : '#c8d2ff');
  }
  c.restore();
  label('sort by age, then map', 104, 150, ease(t, 0.2, 1), 32, ink, 'left', 'title');
  label('younger', 120, 560, ease(t, 1, 2), 20, coral);
  label('older', 120, 596, ease(t, 1, 2), 20, '#c8d2ff');
  label('that map is the test', 1176, 580, on(t, 'that map', 1), 28, ink, 'right', 'title');
  schematic(t, 'schematic dots over the Roman mosaic');
}

// ── 20 The test, and its trap ─────────────────────────────────────────────
function ageSection(t: number, g: number, ordered: boolean) {
  dusk(g, 0.15);
  const cx = 430,
    cy = 380,
    R = 210;
  c.save();
  c.strokeStyle = '#f0878f88';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.stroke();
  c.restore();
  cluster(cx, cy);
  const k = ease(t, 0.3, 2.5);
  const pts: [number, number][] = [];
  for (let i = 0; i < 160; i++) {
    if (hash(i * 1.7) > k) continue;
    const r = 30 + 260 * hash(i + 2),
      q = hash(i + 3) * tau;
    const age = ordered ? clamp(1 - r / 290 + (hash(i + 5) - 0.5) * 0.25) : hash(i + 5);
    pts.push([r, age]);
    dot(cx + Math.cos(q) * r, cy + Math.sin(q) * r * 0.92, 3.4, age > 0.5 ? '#c8d2ff' : coral);
  }
  // Age against distance from the centre.
  const px = 780,
    py = 520,
    pw = 360,
    ph = 260;
  c.save();
  c.globalAlpha = ease(t, 1, 2);
  line([[px, py - ph], [px, py], [px + pw, py]], '#c9b9dd', 2);
  for (const [r, age] of pts) dot(px + (r / 290) * pw, py - age * ph, 3, age > 0.5 ? '#c8d2ff' : coral);
  c.restore();
  label('distance from the centre →', px + pw, py + 34, ease(t, 1, 2), 18, muted, 'right', 'italic');
  label('age ↑', px - 10, py - ph - 10, ease(t, 1, 2), 18, muted, 'left', 'italic');
}
function predictions(t: number, g: number) {
  ageSection(t, g, true);
  label('if the bubble triggered them', 104, 140, ease(t, 0.2, 1), 28, ink, 'left', 'title');
  label('youngest in the shell, older near the centre', 104, 640, on(t, 'should crowd', 1) || ease(t, 2, 3), 22, blush);
  label('ages ripple outward', 1176, 140, on(t, 'rippling', 1), 24, ink, 'right', 'title');
  schematic(t, '');
}
function noPattern(t: number, g: number) {
  ageSection(t, g, false);
  label('if the clumps formed on their own', 104, 140, ease(t, 0.2, 1), 28, ink, 'left', 'title');
  label('no such pattern', 1176, 140, on(t, 'no such', 1), 28, blush, 'right', 'title');
  schematic(t, '');
}
function manyBubbles(t: number, g: number) {
  dusk(g, 0.15);
  const n = 18,
    cols = 6;
  const f = on(t, 'you need', 1.2);
  for (let i = 0; i < n; i++) {
    let x = 210 + (i % cols) * 172,
      y = 250 + Math.floor(i / cols) * 150,
      r = 46 + 16 * hash(i);
    if (i === 0) {
      x = mix(640, x, f);
      y = mix(370, y, f);
      r = mix(170, r, f);
    }
    const a = i === 0 ? ease(t, 0.2, 1) : on(t, 'you need', 0.4 + i * 0.12);
    if (a <= 0) continue;
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = i === 0 ? '#ffd9c9' : '#f0878f99';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.stroke();
    const m = i === 0 ? 8 + Math.round(16 * (1 - f)) : 8;
    for (let k = 0; k < m; k++) dot(x + Math.cos(k * 0.9 + i) * r, y + Math.sin(k * 0.9 + i) * r, 2.5 + 2 * (i === 0 ? 1 - f : 0), k % 2 ? coral : '#c8d2ff');
    c.restore();
  }
  const bad = on(t, 'mislead', 1);
  label('?', mix(640, 210, f), mix(390, 266, f), bad, mix(90, 40, f), coral, 'center', 'title');
  label('clues can mislead', 640, 600, bad * (1 - f), 24, blush, 'center', 'italic');
  label('one bubble can mislead', 104, 140, on(t, 'mislead', 1) || ease(t, 0.5, 1.3), 28, ink, 'left', 'title');
  label('many bubbles, all measured the same way', 1176, 640, on(t, 'many bubbles', 1), 26, blush, 'right', 'title');
  schematic(t);
}

// ── 21 Eta Carinae ────────────────────────────────────────────────────────
const ETA: [number, number] = [0.375, 0.675];
function etaContext(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.3 + 0.03 * t;
  framed(P.esocarina, W / 2, H / 2, W + 80, H + 80, z, 0.4, 0.66);
  const [x, y] = framedPoint(P.esocarina, W / 2, H / 2, W + 80, H + 80, z, 0.4, 0.66, ETA[0], ETA[1]);
  const e = on(t, 'eta carinae', 1) || ease(t, 2.5, 3.5);
  c.save();
  c.globalAlpha = e;
  c.strokeStyle = ink;
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(x, y, 50, 0, tau);
  c.stroke();
  c.restore();
  leftShade(0.6, 0.45);
  scrim();
  label('one more force', 104, 170, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  c.fillStyle = `rgba(4,4,17,${0.6 * e})`;
  c.fillRect(x + 52, y - 26, 420, 84);
  label('Eta Carinae', x + 64, y + 10, e, 30, ink, 'left', 'title');
  label('the most extreme star system here', x + 64, y + 44, on(t, 'most extreme', 1), 20, blush, 'left', 'italic');
  caption(t, 'The Carina Nebula · ESO, CC BY 4.0');
}
function brightRank(t: number, g: number) {
  night(g, 120, 17);
  label('the 1840s: the Great Eruption', 104, 160, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  const a1 = ease(t, 1, 1.8),
    a2 = on(t, 'second brightest', 1) || ease(t, 4, 5);
  lensGlow(380, 400, 110 * a1, '#e8f0ff', 0.8 * a1);
  dot(380, 400, 10 * a1, '#fff4ea');
  lensGlow(860, 400, 90 * a2, '#ffd9c9', 0.8 * a2);
  dot(860, 400, 9 * a2, '#fff4ea');
  label('1 · Sirius', 380, 560, a1, 28, ink, 'center', 'title');
  label('2 · Eta Carinae, briefly', 860, 560, a2, 28, ink, 'center', 'title');
  label('the night sky’s brightest stars, then', 640, 620, a2, 20, muted, 'center', 'italic');
  schematic(t);
}
const etacarPhoto = photo('etacar', 0.5, 0.5, 'Eta Carinae · Hubble, 1996 · J. Morse (U. Colorado), K. Davidson (U. Minnesota), NASA', 1.02, 0.03, [
  ['the Homunculus', '@0.3'],
  ['at least 10 times the Sun’s mass', 'at least|@1.5', 'at least'],
  ['two billowing lobes', 'two billowing|@3'],
]);
const etauvPhoto = photo('etauv', 0.5, 0.5, 'Eta Carinae in ultraviolet · NASA, ESA, N. Smith (U. Arizona), J. Morse (BoldlyGo Institute)', 1.04, 0.03, [
  ['expected to end as a supernova', 'supernova|@1.5'],
]);

// ── 22 The whole nebula, next ─────────────────────────────────────────────
function missionStart(t: number) {
  deep(glide(FULL, WHOLE, ease(t, 0, 7)));
  shade(0.55);
  const x0 = 180,
    x1 = 1100,
    y = 400;
  const X = (d: number) => (d === 0 ? 250 : d === 99 ? 640 : 1030); // evenly spaced, not to scale
  const events: [number, string, string][] = [
    [0, 'launch', '30 Aug 2026'],
    [99, 'first light, Carina', '7 Dec 2026'],
    [124, 'full science', 'by 1 Jan 2027'],
  ];
  c.save();
  c.globalAlpha = 1;
  line([[x0 + 70, y], [mix(x0 + 70, x1 - 70, ease(t, 0.2, 2)), y]], '#c9b9dd', 2);
  c.restore();
  events.forEach(([d, name, date], i) => {
    const a = i < 2 ? ease(t, 0.6 + i * 0.6, 1.2 + i * 0.6) : on(t, 'full science', 1) || ease(t, 2.5, 3.5);
    c.save();
    c.globalAlpha = a;
    dot(X(d), y, i === 2 ? 10 : 7, i === 2 ? ink : '#c9b9dd');
    c.restore();
    label(date, X(d), y - 28, a, 24, ink, 'center', 'title');
    label(name, X(d), y + 40, a, 20, blush, 'center');
  });
  label('barely begun', 104, 170, ease(t, 0.2, 1), 36, ink, 'left', 'title');
}
function surveyStrip(t: number, g: number) {
  night(g, 160, 23);
  // The Milky Way as a band; the Galactic Plane Survey strip fills along it.
  const y = 380;
  c.fillStyle = grad(0, y - 120, 0, 240, ['rgba(201,185,221,0)', 'rgba(201,185,221,0.22)', 'rgba(255,217,201,0.35)', 'rgba(201,185,221,0.22)', 'rgba(201,185,221,0)']);
  c.fillRect(-40, y - 120, W + 80, 240);
  for (let i = 0; i < 260; i++) dot(hash(i) * W, y + (hash(i + 3) - 0.5) * 160, 1 + hash(i + 5), '#ffe1cf88');
  const f = ease(t, 0.5, 6);
  c.save();
  c.globalAlpha = 1;
  c.fillStyle = 'rgba(169,156,240,0.28)';
  c.fillRect(104, y - 50, (W - 208) * f, 100);
  c.strokeStyle = '#a99cf0';
  c.lineWidth = 2;
  c.strokeRect(104, y - 50, (W - 208) * f, 100);
  c.restore();
  label('Galactic Plane Survey', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  num('691 square degrees', 104, 210, t, '691', 30, 'left', 'title');
  num('≈ 3,500 full Moons', 104, 560, t, '3500', 30, 'left', 'title');
  num('in 22.5 days of observing', 1176, 560, t, '22 and a', 30, 'right', 'title');
  // A few full Moons to scale with the strip (0.5° each), a hint of the count.
  const mo = on(t, '3500', 1);
  for (let i = 0; i < 40; i++) {
    c.save();
    c.globalAlpha = mo * 0.8;
    c.strokeStyle = '#e9e2d6';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(110 + i * 10, 612, 4.5, 0, tau);
    c.stroke();
    c.restore();
  }
  schematic(t, 'schematic');
}
const wholeNebula = photo('hcarina', 0.5, 0.5, 'Carina Nebula · NASA, ESA, N. Smith (UC Berkeley), Hubble Heritage Team (STScI/AURA)', 1.1, 0.03, [
  ['next: the entire Carina Nebula', '@0.3'],
  ['and a 10,000 light-year stretch of its spiral arm', '10000|@3', '10000'],
  ['every bubble along the way', 'every bubble|@6'],
]);

// ── 23 What Roman cannot see ──────────────────────────────────────────────
function notObsolete(t: number, g: number) {
  dusk(g, 0.15);
  const cols: [number, string, string, string][] = [
    [290, 'Roman', 'wide', 'romans pictures'],
    [640, 'Webb', 'sharper, and spectra', 'webbs are sharper'],
    [990, 'Hubble', 'ultraviolet', 'hubble sees'],
  ];
  cols.forEach(([x, name, what, ph], i) => {
    const a = on(t, ph, 1) || ease(t, 0.5 + i * 2, 1.3 + i * 2);
    if (a <= 0) return;
    c.save();
    c.globalAlpha = a;
    c.fillStyle = '#04040fcc';
    c.fillRect(x - 150, 190, 300, 300);
    c.strokeStyle = '#c9b9dd55';
    c.strokeRect(x - 150, 190, 300, 300);
    if (i === 0) wfiFootprint(x, 340, 40, 1, ink, 'rgba(169,156,240,0.25)');
    if (i === 1) {
      c.drawImage(P.webbdeep, x - 80, 260, 160, 90);
      c.fillStyle = grad(x - 120, 0, 240, 0, ['#6d7cf0', '#a99cf0', '#f0878f', '#f8c070']);
      c.fillRect(x - 120, 380, 240, 24);
    }
    if (i === 2) {
      const pts: [number, number][] = [];
      for (let k = 0; k < 120; k++) pts.push([x - 118 + k * 2, 340 + Math.sin(k * 0.55 + shotCue.g * 3) * 24]);
      line(pts, '#c8b8ff', 3);
    }
    c.restore();
    label(name, x, 160, a, 30, ink, 'center', 'title');
    label(what, x, 540, a, 22, blush, 'center');
  });
  label('none of this makes Webb or Hubble obsolete', 640, 620, ease(t, 0.2, 1), 22, muted, 'center', 'italic');
}
function relay(t: number, g: number) {
  dusk(g, 0.15);
  // Roman scans a whole region, flags rare targets; Webb and Hubble zoom in.
  const mx = 104,
    my = 190,
    mw = 560,
    mh = mw * A;
  c.drawImage(P.full, mx, my, mw, mh);
  const sweep = ease(t, 0.3, 3);
  c.fillStyle = 'rgba(4,4,17,0.55)';
  c.fillRect(mx + mw * sweep, my, mw * (1 - sweep), mh);
  const finds: [number, number][] = [[0.49, 0.71], [0.61, 0.55], [0.22, 0.71], [0.79, 0.79]];
  finds.forEach(([u, v], i) => {
    const a = ease(t, 1 + i * 0.6, 1.5 + i * 0.6) * (u < sweep ? 1 : 0);
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(mx + u * mw, my + v * mh, 14, 0, tau);
    c.stroke();
    c.restore();
  });
  const h = on(t, 'and then webb', 1) || ease(t, 4.5, 5.5);
  c.save();
  c.globalAlpha = h;
  arrow(mx + 0.49 * mw + 16, my + 0.71 * mh, 860, 280, '#c9b9dd', 2);
  arrow(mx + 0.61 * mw + 16, my + 0.55 * mh, 860, 500, '#c9b9dd', 2);
  framed(P.webbdeep, 1010, 280, 280, 158, 1.1, 0.5, 0.5);
  c.fillStyle = '#1a1640';
  c.fillRect(870, 430, 280, 158);
  const pts: [number, number][] = [];
  for (let k = 0; k < 100; k++) pts.push([890 + k * 2.4, 509 + Math.sin(k * 0.5 + shotCue.g * 3) * 20]);
  line(pts, '#c8b8ff', 3);
  c.restore();
  label('Roman scans whole regions', mx, my - 24, ease(t, 0.2, 1), 26, ink, 'left', 'title');
  label('finds the rare and the strange', mx, my + mh + 34, on(t, 'the rare', 1) || ease(t, 2, 3), 22, blush);
  label('Webb zooms in', 1010, 190, h, 22, ink, 'center', 'title');
  label('Hubble: ultraviolet', 1010, 620, h, 22, ink, 'center', 'title');
  label('schematic · a relay', 104, 636, ease(t, 0.4, 1.2), 18, muted, 'left', 'italic');
}
function relayEnd(t: number) {
  const cam = glide(FULL, ZONE, ease(t, 0, 6) * 0.5);
  deep(cam);
  outline(cam, cliffBox, ink, ease(t, 0.5, 1.3), 2.5);
  leftShade(0.55, 0.45);
  label('the survey tells you where to look', 104, 170, ease(t, 0.2, 1), 30, ink, 'left', 'title');
  label('the close-up tells you what you are seeing', 106, 214, on(t, 'the closeup', 1), 24, blush);
}

// ── 24 Back out to a billion ──────────────────────────────────────────────
function climb(t: number) {
  const at = (ph: string, d: number) => (cue(ph) < 1e3 ? cue(ph) : d);
  const cam = path(t, [
    [0, ONEPIX],
    [at('to the jets', 5), MID],
    [at('to the cliff', 9) + 0.6, CLIFF],
    [at('to the bubble', 11.5) + 0.8, BUBBLE],
    [at('the whole frame', 15.5) + 1, FULL],
    [at('more than a billion', 17) + 2.5, WHOLE],
    [30, glide(WHOLE, FULL, 0.25)],
  ]);
  deep(cam);
  pixelGrid(cam, 1 - ease(t, 0.5, 2));
  gauge(cam, ease(t, 0.3, 1) * (1 - ease(t, 16, 17.5)));
  num('more than a billion pixels', 640, 600, t, 'more than a billion', 36, 'center', 'title', on(t, 'more than a billion', 1) * (1 - ease(t, at('somewhere in', 20) + 1.5, at('somewhere in', 20) + 2.5)));
  label('gathered in nine hours', 640, 640, on(t, 'gathered in', 1) * (1 - ease(t, at('somewhere in', 20) + 1.5, at('somewhere in', 20) + 2.5)), 22, blush, 'center', 'italic');
  label('every one of them on the same record', 640, 620, on(t, 'every one', 1), 26, ink, 'center', 'title');
}

// ── 25 Making stars, or revealing them? ───────────────────────────────────
function finalQuestion(t: number) {
  deep(glide(BUBBLE, ZONE, 0.2 * ease(t, 0, 5)));
  shade(0.35);
  label('making new stars?', 640, 330, ease(t, 0.1, 0.8), 56, ink, 'center', 'title');
  label('or only revealing them?', 640, 410, on(t, 'or only', 0.7) || ease(t, 1.5, 2.2), 42, blush, 'center', 'italic');
}
function both(t: number, g: number) {
  dusk(g, 0.15);
  const cx = 640,
    cy = 380,
    R = 230;
  const cav = c.createRadialGradient(cx, cy, 0, cx, cy, R);
  cav.addColorStop(0, '#1a1640');
  cav.addColorStop(1, '#f0878f55');
  c.fillStyle = cav;
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.fill();
  cluster(cx, cy);
  const a1 = on(t, 'were likely', 1) || ease(t, 2.5, 3.5),
    a2 = on(t, 'owe their', 1) || ease(t, 5, 6);
  for (let i = 0; i < 26; i++) {
    const q = (i / 26) * tau + 0.1 * hash(i),
      first = hash(i + 4) < 0.5;
    const a = first ? a1 : a2;
    if (a <= 0) continue;
    c.globalAlpha = a;
    lensGlow(cx + Math.cos(q) * R, cy + Math.sin(q) * R, 16, first ? '#c8d2ff' : '#f0878f', 0.8);
    dot(cx + Math.cos(q) * R, cy + Math.sin(q) * R, 4, '#fff4ea');
  }
  c.globalAlpha = 1;
  label('probably both', 104, 150, on(t, 'probably both', 1) || ease(t, 1, 2), 40, ink, 'left', 'title');
  label('forming before the bubble arrived', 104, 620, a1, 22, '#c8d2ff');
  label('owe their existence to it', 1176, 620, a2, 22, coral, 'right');
  schematic(t, '');
}
function counting(t: number) {
  const cam = glide(FULL, WHOLE, ease(t, 0, 9));
  deep(cam);
  shade(0.35);
  const k = ease(t, 0.5, 8);
  c.save();
  c.globalAlpha = 1;
  for (let i = 0; i < 900; i++) {
    if (hash(i * 0.7) > k) continue;
    const [x, y] = toScreen(cam, hash(i + 11), hash(i + 23));
    dot(x, y, 1.8, i % 3 ? '#ffd9c9' : '#c8d2ff');
  }
  c.restore();
  label('how much?', 104, 160, ease(t, 0.2, 1), 40, ink, 'left', 'title');
  label('a question of counting', 106, 210, on(t, 'counting', 1) || ease(t, 2, 3), 26, blush);
  label('across whole bubbles and whole nebulae', 106, 254, on(t, 'whole bubbles', 1), 22, muted);
  label('now a telescope can do that counting', 640, 620, on(t, 'for the first', 1), 26, ink, 'center', 'title');
  schematic(t, 'schematic dots');
}
function bridge(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.rpn, W / 2, H / 2, W + 80, H + 80, 1.15 + 0.05 * t, 0.5, 0.5);
  c.fillStyle = `rgba(13,10,30,${0.2 + 0.45 * ease(t, 2, 6)})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  label('next: the other end of a star’s life', 640, 630, ease(t, 0.6, 1.6), 26, ink, 'center', 'italic');
}

function credits(t: number) {
  deep(FULL);
  c.fillStyle = grad(0, 0, W * 0.85, 0, ['#0d0a1ef4', '#0d0a1ec0', '#0d0a1e50']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Roman images · NASA, STScI, Caltech/IPAC · processing J. DePasquale, A. Pagan, R. Hurt, D. Fadda, M. Rizzo',
    'Webb · NASA, ESA, CSA, STScI · Hubble NGC 3324 · NASA, ESA, Hubble Heritage Team (STScI/AURA)',
    'Carina Nebula · NASA, ESA, N. Smith, Hubble Heritage Team · ESO (CC BY 4.0)',
    'Eta Carinae · J. Morse, K. Davidson, NASA (1996) · NASA, ESA, N. Smith, J. Morse (2019)',
    'Research · Reiter et al. 2022 · Ohlendorf et al. 2013 · Dale, Haworth & Bressert 2015',
    'Diagrams are schematic · all images palette-graded',
  ];
  text('The Carina Nebula in a Billion Pixels', 80, 190, 42, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 260 + i * 44, ease(t, 0.5 + i * 0.35, 1.2 + i * 0.35), 18));
  text('Mysteries of the Sky', 82, 560, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  nineHours: (t) => nineHours(t),
  levelsDive: (t) => levelsDive(t),
  questionRim: (t) => questionRim(t),
  title: (t) => title(t),
  mirrorCompare,
  focalPlane,
  fovCompare: (t) => fovCompare(t),
  l2Diagram,
  releasePlate: (t) => releasePlate(t),
  threeFields: (t) => threeFields(t),
  filters,
  pixelCount: (t) => pixelCount(t),
  screens: (t) => screens(t),
  yourScreen: (t) => yourScreen(t),
  levelMap: (t) => levelMap(t),
  level1: (t) => level1(t),
  jewelPhoto,
  trueColor: (t) => trueColor(t),
  dustSlip,
  eastPhoto,
  spikeStar: (t) => spikeStar(t),
  esoWide: (t) => esoWide(t),
  hcarinaPhoto,
  skyContext,
  northEdge: (t) => northEdge(t),
  level2: (t) => level2(t),
  clusterRing: (t) => clusterRing(t),
  bubbleSection,
  rimPhoto: (t) => rimPhoto(t),
  collect,
  chainReaction,
  reveal,
  twoStories,
  daleCard,
  level3: (t) => level3(t),
  webbPhoto: (t) => webbPhoto(t),
  webbInRoman: (t) => webbInRoman(t),
  triptych,
  hubblePhoto,
  webbDeep,
  romanCliffs: (t) => romanCliffs(t),
  ridgeGlow,
  ionFront,
  ridgeSteam: (t) => ridgeSteam(t),
  squeeze,
  diffraction,
  spikeDiagram,
  spikeReal: (t) => spikeReal(t),
  level4: (t) => level4(t),
  reiterJets: (t) => reiterJets(t),
  jetCount,
  properMotion,
  level5: (t) => level5(t),
  pixelSolar,
  pullOut: (t) => pullOut(t),
  closeupProblem: (t) => closeupProblem(t),
  needMap: (t) => needMap(t),
  census: (t) => census(t),
  sharpCompare: (t) => sharpCompare(t),
  jetPhoto: (t) => jetPhoto(t),
  embeddedPhoto,
  galaxyPhoto,
  pnPhoto: (t) => pnPhoto(t),
  threeMarkers: (t) => threeMarkers(t),
  pointsToAnswer,
  cocoon,
  ageMap: (t) => ageMap(t),
  predictions,
  noPattern,
  manyBubbles,
  etaContext: (t) => etaContext(t),
  brightRank,
  etacarPhoto,
  etauvPhoto,
  missionStart: (t) => missionStart(t),
  surveyStrip,
  wholeNebula,
  notObsolete,
  relay,
  relayEnd: (t) => relayEnd(t),
  climb: (t) => climb(t),
  finalQuestion: (t) => finalQuestion(t),
  both,
  counting: (t) => counting(t),
  bridge: (t) => bridge(t),
  credits: (t) => credits(t),
};
void JEWEL;
void midBox;
arriveByMosaic(['title', 'jewelPhoto', 'eastPhoto', 'esoWide', 'hcarinaPhoto', 'webbPhoto', 'hubblePhoto', 'webbDeep', 'ridgeGlow', 'reiterJets', 'jetPhoto', 'embeddedPhoto', 'galaxyPhoto', 'pnPhoto', 'etaContext', 'etacarPhoto', 'etauvPhoto', 'wholeNebula', 'bridge']);
cutTo(['questionRim', 'pullOut']);
lockCamera(['openPlate']);
Object.assign(window, { romanCarinaFrame: episodeFrame(scenes) });
