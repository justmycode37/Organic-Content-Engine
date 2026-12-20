// "The Only Photos Ever Taken on Titan's Surface". The Huygens descent in real time,
// then what came after. Every photograph is a real image (Huygens DISR: ESA/NASA/JPL/
// University of Arizona; Cassini: NASA/JPL-Caltech/SSI/ASI/Univ. Arizona; Webb: ESA/Webb CC BY 4.0;
// Kennedy and Dragonfly photos: NASA), graded; the two Dragonfly renders are labelled
// "artist's impression" on screen. Probes, beams, gauges, ladders and cross-sections are schematic.
import { c, W, H, faces } from './stage.ts';
import { preparePlanets, drawPlanet } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text as coreText, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo, lockCamera, continuous, cue as shotCue, type Cue } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, globe, sphere, framed, stars, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './titan/words.json';
import surfaceUrl from './titan/surface.jpg';
import surfaceRawUrl from './titan/surfaceRaw.jpg';
import panoUrl from './titan/pano.jpg';
import landingUrl from './titan/landing.jpg';
import mosaic1Url from './titan/mosaic1.jpg';
import mosaic2Url from './titan/mosaic2.jpg';
import shoreUrl from './titan/shore.jpg';
import mercUrl from './titan/merc.jpg';
import mercHiUrl from './titan/mercHi.jpg';
import movieUrl from './titan/movie.jpg';
import voyagerUrl from './titan/voyagerDisc.jpg';
import hazeLimbUrl from './titan/hazeLimb.jpg';
import ringLightUrl from './titan/ringLight.jpg';
import titanDioneUrl from './titan/titanDione.jpg';
import globesUrl from './titan/globes.jpg';
import vimsUrl from './titan/vims.jpg';
import ksc925Url from './titan/ksc925.jpg';
import ksc652Url from './titan/ksc652.jpg';
import ksc1098Url from './titan/ksc1098.jpg';
import probeDotUrl from './titan/probeDot.jpg';
import delugeUrl from './titan/deluge2.jpg';
import adiriUrl from './titan/adiri.jpg';
import krakenUrl from './titan/kraken.jpg';
import krakenShoreUrl from './titan/krakenShore.jpg';
import lakesUrl from './titan/lakes.jpg';
import radarLakesUrl from './titan/radarLakes.jpg';
import dunesUrl from './titan/dunes.jpg';
import mapUrl from './titan/map.jpg';
import webbKeckUrl from './titan/webbKeckPair.jpg';
import webb22Url from './titan/webb22.jpg';
import dfOverviewUrl from './titan/dfOverview.jpg';
import dfLandedUrl from './titan/dfLanded.jpg';
import dfCamUrl from './titan/dfCam.jpg';
import alt01Url from './titan/alt01.jpg';
import alt05Url from './titan/alt05.jpg';
import alt08Url from './titan/alt08.jpg';
import alt10Url from './titan/alt10.jpg';
import alt13Url from './titan/alt13.jpg';
import alt14Url from './titan/alt14.jpg';
import alt17Url from './titan/alt17.jpg';
import alt19Url from './titan/alt19.jpg';
import ligeiaUrl from './titan/ligeia.jpg';
import gbtUrl from './titan/gbt.jpg';
import parkesUrl from './titan/parkes.jpg';
import hwPlatformUrl from './titan/hwPlatform.jpg';
import ksc1096Url from './titan/ksc1096.jpg';
import bezardTitanUrl from './titan/bezardTitan.jpg';
import bezardPlutoUrl from './titan/bezardPluto.jpg';
import plutoUrl from './titan/pluto.jpg';

setTimeline(words as [string, number][]);
const raw = {
  surface: load(surfaceUrl),
  surfaceRaw: load(surfaceRawUrl),
  pano: load(panoUrl),
  landing: load(landingUrl),
  mosaic1: load(mosaic1Url),
  mosaic2: load(mosaic2Url),
  shore: load(shoreUrl),
  merc: load(mercUrl),
  mercHi: load(mercHiUrl),
  movie: load(movieUrl),
  voyager: load(voyagerUrl),
  hazeLimb: load(hazeLimbUrl),
  ringLight: load(ringLightUrl),
  titanDione: load(titanDioneUrl),
  globes: load(globesUrl),
  vims: load(vimsUrl),
  ksc925: load(ksc925Url),
  ksc652: load(ksc652Url),
  ksc1098: load(ksc1098Url),
  probeDot: load(probeDotUrl),
  deluge: load(delugeUrl),
  adiri: load(adiriUrl),
  kraken: load(krakenUrl),
  krakenShore: load(krakenShoreUrl),
  lakes: load(lakesUrl),
  radarLakes: load(radarLakesUrl),
  dunes: load(dunesUrl),
  map: load(mapUrl),
  webbKeck: load(webbKeckUrl),
  webb22: load(webb22Url),
  dfOverview: load(dfOverviewUrl),
  dfLanded: load(dfLandedUrl),
  dfCam: load(dfCamUrl),
  alt01: load(alt01Url),
  alt05: load(alt05Url),
  alt08: load(alt08Url),
  alt10: load(alt10Url),
  alt13: load(alt13Url),
  alt14: load(alt14Url),
  alt17: load(alt17Url),
  alt19: load(alt19Url),
  ligeia: load(ligeiaUrl),
  gbt: load(gbtUrl),
  parkes: load(parkesUrl),
  hwPlatform: load(hwPlatformUrl),
  ksc1096: load(ksc1096Url),
  bezardTitan: load(bezardTitanUrl),
  bezardPluto: load(bezardPlutoUrl),
  pluto: load(plutoUrl),
};

// ── Grading ───────────────────────────────────────────────────────────────
// Titan's own pictures go through a warm ramp (night, plum, wine, brick, amber,
// cream) and keep part of their colour: the narration keeps saying "orange".
// Everything else uses the channel's dusk ramp.
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const warmRamp = ['#0d0a1e', '#2e1d2d', '#63374a', '#873f40', '#c46d65', '#e8a274', '#ffe8d4'].map(hex);
function gradeWarm(img: HTMLImageElement, lift = 1, keep = 0.3) {
  const g = document.createElement('canvas');
  g.width = img.width;
  g.height = img.height;
  const x = g.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, g.width, g.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i],
      gg = p[i + 1],
      b = p[i + 2];
    const lum = clamp(((0.3 * r + 0.55 * gg + 0.15 * b) / 255) ** 0.85 * lift);
    const f = lum * (warmRamp.length - 1),
      k = Math.min(warmRamp.length - 2, Math.floor(f)),
      u = f - k;
    for (let j = 0; j < 3; j++) {
      const v = warmRamp[k][j] + (warmRamp[k + 1][j] - warmRamp[k][j]) * u;
      p[i + j] = v + ([r, gg, b][j] * Math.min(1.25, lift) - v) * keep;
    }
  }
  x.putImageData(d, 0, 0);
  return g;
}
// [lift, keep] for Titan's own images; anything missing uses the dusk ramp.
const warm: Record<string, [number, number]> = {
  surface: [1.12, 0.38],
  surfaceRaw: [1.1, 0],
  pano: [1.05, 0],
  landing: [1.0, 0],
  mosaic1: [1.12, 0],
  mosaic2: [1.08, 0],
  shore: [1.1, 0],
  merc: [1.05, 0.4],
  mercHi: [1.05, 0.4],
  movie: [1.05, 0.5],
  voyager: [0.95, 0.6],
  // Cleanroom and observatory photos: warm ramp with plum shadows, not the violet dusk ramp.
  ksc925: [1.05, 0.45],
  ksc652: [1.05, 0.45],
  ksc1098: [1.05, 0.45],
  ksc1096: [1.05, 0.45],
  hwPlatform: [1.05, 0.45],
  dfCam: [1.05, 0.45],
  gbt: [1.05, 0.5],
  parkes: [1.05, 0.5],
  ligeia: [1.4, 0.45],
  hazeLimb: [1.15, 0.35],
  titanDione: [1.05, 0.4],
  alt01: [1.05, 0.45],
  alt05: [1.05, 0.4],
  alt08: [1.05, 0.4],
  alt10: [1.05, 0.4],
  alt13: [1.05, 0.4],
  alt14: [1.05, 0.4],
  alt17: [1.08, 0.4],
  alt19: [1.1, 0.4],
};
const lift: Record<string, number> = { ringLight: 1.5, probeDot: 1.1, webb22: 1.35, webbKeck: 1.35, lakes: 1.05, kraken: 1.1, deluge: 1.15, adiri: 1.15, globes: 1.1 };
const P: Record<string, HTMLCanvasElement> = {};
// Published figures and Pluto's true-colour portrait are shown as they are.
const asIs = new Set(['bezardTitan', 'bezardPluto', 'pluto']);
function copyOf(img: HTMLImageElement) {
  const g = document.createElement('canvas');
  g.width = img.width;
  g.height = img.height;
  g.getContext('2d')!.drawImage(img, 0, 0);
  return g;
}
/** The surface view without its added colour: luminance only, stretched a little. */
function greyOf(img: HTMLImageElement) {
  const g = copyOf(img),
    x = g.getContext('2d', { willReadFrequently: true })!;
  const d = x.getImageData(0, 0, g.width, g.height),
    p = d.data;
  let lo = 255,
    hi = 0;
  for (let i = 0; i < p.length; i += 4) {
    const l = 0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2];
    lo = Math.min(lo, l);
    hi = Math.max(hi, l);
  }
  for (let i = 0; i < p.length; i += 4) {
    const l = (0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2] - lo) / Math.max(1, hi - lo);
    p[i] = p[i + 1] = p[i + 2] = 255 * clamp(0.04 + 0.94 * l ** 1.08);
  }
  x.putImageData(d, 0, 0);
  return g;
}
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['earth', 'saturn'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) {
      const w = warm[k];
      P[k] = asIs.has(k) ? copyOf(img) : w ? gradeWarm(img, w[0], w[1]) : grade(img, false, lift[k] ?? 1.05);
    }
    P.stonesGrey = greyOf(raw.surface);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const night = '#0d0a1e';
const amber = '#e8a274';
const fill = (colors: string[], x0 = 0, y0 = 0, x1 = 0, y1 = H) => {
  c.fillStyle = grad(x0, y0, x1 - x0, y1 - y0, colors);
  c.fillRect(-60, -60, W + 120, H + 120);
};
// ── Text discipline ───────────────────────────────────────────────────────
// The renderer's cue.left counts to the end of the chapter, not to the next cut, so
// titanFrame (bottom of file) records the shot's own remaining time here.
let shotBase = '',
  shotLocal = 0,
  shotLeft = 99,
  shotHadPrev = false;
const mosaicKeys = new Set<string>();
/** Alpha for every piece of text: none on the outgoing half of a transition, out
 * 0.5 s before each cut (so no word is split by mosaic tiles), and after a mosaic
 * only once the tiles have landed. */
function textAlpha() {
  if (shotCue.key.split('~')[0] !== shotBase) return 0;
  const out = clamp((shotLeft - 0.1) / 0.4);
  const inn = mosaicKeys.has(shotBase) && shotHadPrev ? ease(shotLocal, 1.0, 1.35) : 1;
  return out * inn;
}
type Style = 'sans' | 'title' | 'italic' | 'caps';
const drawn = (size: number, style: Style) => (style === 'caps' || size >= 26 ? size : Math.round(size * 1.15));
function textWidth(s: string, size: number, style: Style) {
  c.save();
  if (style === 'caps') c.font = '600 ' + size + 'px "Helvetica Neue", Arial, sans-serif';
  else c.font = (faces as Record<string, (n: number) => string>)[style]?.(drawn(size, style)) ?? faces.sans(drawn(size, style));
  const w = c.measureText(style === 'caps' ? s.toUpperCase() : s).width + (style === 'caps' ? s.length * Math.round(size * 0.22) : 0);
  c.restore();
  return w;
}
/** Where a label really lands: measured width, shrunk to fit, kept inside the
 * 104 px side margins and 84/64 px top/bottom margins on screen, whatever the camera does. */
function place(s: string, x: number, y: number, size: number, align: CanvasTextAlign, style: Style, min: number) {
  size = Math.max(size, min);
  let w = textWidth(s, size, style);
  const room = W - 216;
  if (w > room) {
    size = Math.max(14, (size * room) / w);
    w = textWidth(s, size, style);
  }
  const left = align === 'left' ? x : align === 'center' ? x - w / 2 : x - w;
  const m = c.getTransform(),
    k = m.a || 1;
  const sl = k * left + m.e,
    sr = sl + w * k,
    sy = m.d * y + m.f,
    top = 84 + drawn(size, style) * k;
  const dx = sl < 104 ? (104 - sl) / k : sr > W - 104 ? (W - 104 - sr) / k : 0;
  const dy = sy < top ? (top - sy) / k : sy > H - 64 ? (H - 64 - sy) / k : 0;
  return { x: x + dx, y: y + dy, left: left + dx, size, w };
}
function label(s: string, x: number, y: number, a: number, size = 22, color = muted, align: CanvasTextAlign = 'left', style: Style = 'sans', min = 18) {
  a *= textAlpha();
  if (a <= 0.01) return;
  const p = place(s, x, y, size, align, style, min);
  c.save();
  c.globalAlpha *= Math.min(1, a);
  coreText(s, p.x, p.y, p.size, color, align, style);
  c.restore();
}
const text = (s: string, x: number, y: number, size = 24, color = ink, align: CanvasTextAlign = 'left', style: Style = 'sans') =>
  label(s, x, y, 1, size, color, align, style);
/** Caption alpha: in after half a second; textAlpha() takes it out before the cut. */
const capA = (_key: string, t: number) => ease(t, 0.5, 1.5);
const caption = (key: string, t: number, s: string) => label(s, 104, 636, capA(key, t), 18, muted, 'left', 'sans', 14);
/** Shot-local start and end of a spoken phrase (end = start of the next word). */
function spoken(phrase: string): [number, number] {
  const t0 = cue(phrase);
  if (t0 >= 1e4) return [1e4, 1e4];
  const list = words as [string, number][],
    start = shotCue.g - shotCue.t,
    n = phrase.split(' ').length;
  const i = list.findIndex((w) => Math.abs(w[1] - (start + t0)) < 1e-4);
  const next = i >= 0 ? list[i + n] : undefined;
  return [t0, next ? Math.min(next[1] - start, t0 + 0.45 * n + 0.5) : t0 + 0.45 * n];
}
/** Ink text in which only the number being spoken turns lime, from the start of
 * the word to just after its end. `token` is the part to light (default: the
 * first number with its unit). */
function num(s: string, x: number, y: number, t: number, phrase: string, size = 30, align: CanvasTextAlign = 'left', a = 1, style: Style = 'title', token?: string) {
  const show = on(t, phrase, 0.6) * a * textAlpha();
  if (show <= 0.01) return;
  const p = place(s, x, y, size, align, style, 18);
  c.save();
  c.globalAlpha *= Math.min(1, show);
  coreText(s, p.x, p.y, p.size, ink, align, style);
  c.restore();
  const tok = token ?? s.match(/[≈~<>]?\s?\d[\d.,]*(\s?(%|°C|km\/h|km|cm|mm|m|kg|g|W|hours|h|minutes|min|µm|K|bar|years|million|billion|×))?/)?.[0];
  if (!tok) return;
  const [t0, t1] = spoken(phrase);
  const lit = ease(t, t0 - 0.12, t0 + 0.08) * (1 - ease(t, t1, t1 + 0.3));
  if (lit <= 0.01) return;
  const i = s.indexOf(tok),
    a0 = textWidth(s.slice(0, i), p.size, style),
    a1 = textWidth(s.slice(0, i + tok.length), p.size, style);
  c.save();
  c.beginPath();
  c.rect(p.left + a0 - 1, p.y - p.size * 1.6, a1 - a0 + 2, p.size * 2.2);
  c.clip();
  c.globalAlpha *= Math.min(1, show) * lit;
  coreText(s, p.x, p.y, p.size, lime, align, style);
  c.restore();
}
/** Where an image point lands under cover(). */
function coverPt(img: HTMLCanvasElement, zoom: number, fx: number, fy: number, px: number, py: number): [number, number] {
  const s = Math.max((W + 80) / img.width, (H + 80) / img.height) * zoom,
    w = img.width * s,
    h = img.height * s;
  const x = Math.min(-40, Math.max(W + 40 - w, W / 2 - fx * w)),
    y = Math.min(-40, Math.max(H + 40 - h, H / 2 - fy * h));
  return [x + px * w, y + py * h];
}
/** A soft ring drawn around the subject the narration points at. */
function ringAt(x: number, y: number, r: number, a: number, color = blush) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 1.5, '#ffd9c9', 0.18);
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(x, y, r * (1.25 - 0.25 * a), 0, tau);
  c.stroke();
  c.restore();
}
function dashed(pts: [number, number][], color: string, w: number, a: number, dash = [10, 8]) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.setLineDash(dash);
  line(pts, color, w);
  c.restore();
}
/** A full-bleed photograph, slowly pushing; caption fades out before the shot ends. */
function photo(key: string, img: () => HTMLCanvasElement, fx: number, fy: number, cap: string, zoom = 1.05, rate = 0.012, extra?: (t: number, g: number, z: number) => void) {
  return (t: number, g: number) => {
    c.fillStyle = night;
    c.fillRect(-40, -40, W + 80, H + 80);
    const z = zoom + rate * t;
    cover(img(), z, fx, fy);
    scrim();
    caption(key, t, cap);
    extra?.(t, g, z);
  };
}
/** A real picture, dimmed, behind a diagram (fills the frame; the diagram stays schematic). */
function backdrop(img: HTMLCanvasElement, dim = 0.62, fx = 0.5, fy = 0.5, z = 1.08) {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  cover(img, z, fx, fy);
  c.fillStyle = `rgba(13,10,30,${dim})`;
  c.fillRect(-40, -40, W + 80, H + 80);
}
/** Draws a diagram's main graphic larger about a point, so sparse frames fill out. */
function grow(cx: number, cy: number, k: number, draw: () => void) {
  c.save();
  c.translate(cx, cy);
  c.scale(k, k);
  c.translate(-cx, -cy);
  draw();
  c.restore();
}
/** Darkens the top of a bright picture so the headline labels stay readable. */
function topScrim(h = 300) {
  const gr = c.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#0d0a1ed8');
  gr.addColorStop(1, '#0d0a1e00');
  c.fillStyle = gr;
  c.fillRect(-40, -40, W + 80, h + 40);
}
/** A picture inside a soft window on a blurred copy of itself (for small or square sources). */
function windowed(img: HTMLCanvasElement, cx: number, cy: number, w: number, h: number, zoom: number, fx = 0.5, fy = 0.5) {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  c.save();
  c.filter = 'blur(26px) brightness(0.35)';
  cover(img, 1.2, fx, fy);
  c.restore();
  c.filter = 'none';
  framed(img, cx, cy, w, h, zoom, fx, fy);
}
/** Titan's orange sky, drawn: haze bands drifting at different speeds. */
function hazeSky(g: number, depth = 0) {
  fill(['#2e1d2d', '#63374a', '#873f40', '#c46d65'].map((x, i) => (i < 3 - depth * 2 ? x : x)), 0, 0, 0, H);
  lensGlow(1040, -40, 420, '#ffd9c9', 0.22 - 0.12 * depth);
  for (let i = 0; i < 9; i++) {
    const y = 40 + i * 78 + 8 * Math.sin(g * 0.25 + i),
      dx = ((g * (8 + 5 * hash(i))) % 400) - 200;
    c.fillStyle = `rgba(255,217,201,${0.035 + 0.025 * hash(i + 3)})`;
    c.beginPath();
    c.ellipse(W / 2 + dx, y, 900, 22 + 14 * hash(i + 9), 0, 0, tau);
    c.fill();
  }
  c.fillStyle = `rgba(13,10,30,${0.25 * depth})`;
  c.fillRect(-40, -40, W + 80, H + 80);
}
/** Huygens' descent module: a squat drum with a domed top, optional heat shield
 * and parachute (canopy radius in units of s). */
function probe(x: number, y: number, s: number, o: { chute?: number; canopy?: number; shield?: number; tilt?: number; lamp?: number; spin?: number } = {}) {
  const chute = o.chute ?? 0,
    canopy = o.canopy ?? 2.6;
  c.save();
  c.translate(x, y);
  c.rotate(o.tilt ?? 0);
  if (chute > 0.01) {
    const cy = -s * (1.4 + canopy * 1.35);
    c.save();
    c.globalAlpha *= chute;
    for (const k of [-1, -0.45, 0.45, 1]) line([[k * s * 0.9, -s * 0.5], [k * canopy * s * 0.95, cy + 0.15 * canopy * s]], '#ffe1cfaa', 1.4);
    const cg = c.createRadialGradient(-canopy * s * 0.3, cy - canopy * s * 0.4, 2, 0, cy, canopy * s * 1.1);
    cg.addColorStop(0, '#fff4ea');
    cg.addColorStop(0.55, '#f0878f');
    cg.addColorStop(1, '#873f40');
    c.fillStyle = cg;
    c.beginPath();
    c.ellipse(0, cy + 0.2 * canopy * s, canopy * s * chute ** 0.5, canopy * s * 0.62, 0, Math.PI, tau);
    c.fill();
    c.fillStyle = '#63374a';
    c.beginPath();
    c.ellipse(0, cy + 0.2 * canopy * s, canopy * s * chute ** 0.5, canopy * s * 0.14, 0, 0, Math.PI);
    c.fill();
    c.restore();
  }
  if ((o.lamp ?? 0) > 0.01) {
    c.save();
    c.globalAlpha *= o.lamp!;
    const lg = c.createLinearGradient(0, s * 0.4, 0, s * 9);
    lg.addColorStop(0, '#fff4eacc');
    lg.addColorStop(1, '#fff4ea00');
    c.fillStyle = lg;
    c.beginPath();
    c.moveTo(-s * 0.3, s * 0.4);
    c.lineTo(s * 0.3, s * 0.4);
    c.lineTo(s * 2.6, s * 9);
    c.lineTo(-s * 2.6, s * 9);
    c.fill();
    c.restore();
  }
  // Drum body.
  c.fillStyle = grad(-s * 1.3, 0, s * 2.6, 0, ['#63374a', '#e8d6cc', '#fff4ea', '#c9b9dd', '#2e1d2d']);
  c.beginPath();
  c.ellipse(0, s * 0.35, s * 1.3, s * 0.42, 0, 0, Math.PI);
  c.lineTo(-s * 1.3, -s * 0.15);
  c.ellipse(0, -s * 0.15, s * 1.3, s * 0.42, 0, Math.PI, 0, true);
  c.closePath();
  c.fill();
  c.fillStyle = grad(0, -s * 0.9, 0, s * 0.8, ['#fff4ea', '#c9b9dd', '#63374a']);
  c.beginPath();
  c.ellipse(0, -s * 0.15, s * 1.3, s * 0.42, 0, 0, tau);
  c.fill();
  c.fillStyle = grad(0, -s * 0.9, 0, s * 0.7, ['#ffe1cf', '#873f40']);
  c.beginPath();
  c.ellipse(0, -s * 0.28, s * 0.6, s * 0.3, 0, Math.PI, tau);
  c.fill();
  // Spin vanes.
  const sp = o.spin ?? 0;
  for (let i = 0; i < 4; i++) {
    const a = sp + (i * tau) / 4,
      vx = Math.cos(a) * s * 1.3;
    if (Math.sin(a) < 0) continue;
    line([[vx, s * 0.0], [vx * 1.08, s * 0.4]], '#2e1d2d', 2.4);
  }
  if ((o.shield ?? 0) > 0.01) {
    c.save();
    c.globalAlpha *= o.shield!;
    c.fillStyle = grad(0, s * 0.4, 0, s * 1.2, ['#c46d65', '#63374a', '#2e1d2d']);
    c.beginPath();
    c.moveTo(-s * 2.0, s * 0.45);
    c.quadraticCurveTo(0, s * 1.55, s * 2.0, s * 0.45);
    c.quadraticCurveTo(0, s * 0.75, -s * 2.0, s * 0.45);
    c.fill();
    c.restore();
  }
  c.restore();
}
/** Cassini, small: bus, big dish, boom. */
function cassini(x: number, y: number, s: number, ang = 0, a = 1) {
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(ang);
  line([[0, 0], [-s * 3.2, -s * 0.2]], '#c9b9dd', 1.5);
  c.fillStyle = grad(-s * 0.5, -s, s, 2 * s, ['#2e1d2d', '#c9a27a', '#fff4ea', '#873f40']);
  c.fillRect(-s * 0.45, -s * 0.2, s * 0.9, s * 1.9);
  c.fillStyle = grad(-s * 1.2, 0, s * 2.4, 0, ['#63374a', '#fff4ea', '#c9b9dd', '#2e1d2d']);
  c.beginPath();
  c.ellipse(0, -s * 0.25, s * 1.25, s * 0.38, 0, 0, tau);
  c.fill();
  c.restore();
}
function titanDisc(x: number, y: number, r: number) {
  lensGlow(x, y, r * 1.45, '#e8a274', 0.35);
  sphere(x, y, r * 1.035, ['#ffd9c988', '#e8a27455', '#873f4033', '#2e1d2d00'], -0.3, -0.3);
  sphere(x, y, r, ['#ffe1cf', '#e8a274', '#c46d65', '#63374a', '#2e1d2d'], -0.45, -0.35);
}
/** A dish antenna on its mount. */
function dish(x: number, y: number, s: number, aim = -0.5) {
  c.fillStyle = '#2e1d2d';
  c.fillRect(x - s * 0.12, y, s * 0.24, s * 0.9);
  c.fillRect(x - s * 0.5, y + s * 0.85, s, s * 0.12);
  c.save();
  c.translate(x, y);
  c.rotate(aim);
  c.fillStyle = grad(-s, 0, 2 * s, 0, ['#63374a', '#fff4ea', '#c9b9dd', '#2e1d2d']);
  c.beginPath();
  c.ellipse(0, 0, s, s * 0.32, 0, Math.PI, tau);
  c.quadraticCurveTo(0, s * 0.5, -s, 0);
  c.fill();
  line([[0, s * 0.18], [0, -s * 0.6]], '#c9b9dd', 1.6);
  c.restore();
}
/** Right-edge altimeter: square-root scale so the last kilometres get room. */
function altimeter(km: number, a: number) {
  if (a <= 0.01) return;
  const x = 1168,
    y0 = 118,
    y1 = 590,
    Y = (k: number) => y1 - (y1 - y0) * Math.sqrt(clamp(k / 160));
  c.save();
  c.globalAlpha *= a;
  line([[x, y0], [x, y1]], '#ffd9c966', 3);
  for (const k of [160, 100, 50, 20, 5, 0]) line([[x - 8, Y(k)], [x + 8, Y(k)]], '#ffd9c999', 2);
  const y = Y(km);
  lensGlow(x, y, 46, '#ffd9c9', 0.5);
  c.fillStyle = blush;
  c.beginPath();
  c.moveTo(x - 12, y);
  c.lineTo(x - 26, y - 9);
  c.lineTo(x - 26, y + 9);
  c.fill();
  c.restore();
  label('altitude', x, y1 + 34, a, 18, muted, 'right');
}
function chip(s: string, x: number, y: number, a: number, size = 24, color = ink) {
  a *= textAlpha();
  if (a <= 0.01) return;
  const p = place(s, x, y + 4, size, 'left', 'sans', 18);
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = '#0d0a1ecc';
  c.strokeStyle = '#ffd9c966';
  c.lineWidth = 1.5;
  c.beginPath();
  c.roundRect(p.left - 20, p.y - 4 - drawn(p.size, 'sans') - 12, p.w + 40, drawn(p.size, 'sans') + 30, 12);
  c.fill();
  c.stroke();
  coreText(s, p.x, p.y, p.size, color, 'left', 'sans');
  c.restore();
}
const schematic = (a = 1, s = 'schematic') => label(s, 1176, 112, a, 18, muted, 'right');

// ── 01 Stones on another world ────────────────────────────────────────────
const stonesOpen = (t: number) => {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.0 + 0.01 * t;
  cover(P.surface, z, 0.5, 0.7);
  scrim(260);
  label('Saturn’s largest moon', 104, 520, on(t, 'saturns largest', 1) * (1 - on(t, 'the only photographs', 1)), 26, ink);
  num('> 1 billion km from the Sun', 104, 566, t, 'billion kilometres', 26, 'left', 1 - on(t, 'the only photographs', 1), 'sans');
  caption('stonesOpen', t, 'Titan’s surface, 14 January 2005 · Huygens · ESA/NASA/JPL/University of Arizona');
};
// Distances from the Sun, log scale: every world whose ground we have photographed.
function onlyGround(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 120, 5, 2);
  const X = (au: number) => 150 + (980 * Math.log10(au / 0.45)) / Math.log10(12 / 0.45);
  lensGlow(40, 380, 260, '#ffd9c9', 0.55);
  sphere(20, 380, 70, ['#fff4ea', '#ffe1cf', '#f0878f', '#873f40']);
  line([[110, 380], [1180, 380]], '#ffd9c944', 2);
  // The asteroid belt divides the inner from the outer solar system.
  const belt = X(3.3);
  c.fillStyle = '#ffd9c912';
  c.fillRect(belt, 140, W - belt + 40, 440);
  dashed([[belt, 150], [belt, 600]], '#ffd9c988', 1.5, ease(t, 1, 2));
  label('outer solar system →', belt + 18, 176, ease(t, 1, 2), 20, muted);
  const worlds: [string, number, number, string[], number][] = [
    ['Venus', 0.72, 30, ['#fff4ea', '#ffd9c9', '#c46d65', '#2e1d2d'], -1],
    ['the Moon', 1, 22, ['#fff4ea', '#c9b9dd', '#63374a', '#120f2c'], 1],
    ['Mars', 1.52, 26, ['#ffe1cf', '#f0878f', '#873f40', '#2e1d2d'], -1],
    ['asteroid Ryugu', 1.19, 11, ['#e8d6cc', '#8d7a8f', '#2e1d2d', '#120f2c'], 1],
    ['comet 67P', 3.0, 12, ['#e8d6cc', '#8d7a8f', '#2e1d2d', '#120f2c'], 1],
  ];
  worlds.forEach(([n, au, r, col, side], i) => {
    const a = ease(t, 0.3 + i * 0.35, 1.0 + i * 0.35),
      x = X(au),
      y = 380 + side * 6;
    c.save();
    c.globalAlpha *= a;
    sphere(x, y, r * 1.5, col);
    c.restore();
    label(n, x, 380 + side * (r * 1.5 + 34) + (side > 0 ? 10 : 0), a, 19, muted, 'center');
  });
  const ta = ease(t, 2.0, 3.2);
  c.save();
  c.globalAlpha *= ta;
  titanDisc(X(9.5), 380, 70 + 4 * Math.sin(g * 0.5));
  c.restore();
  label('Titan', X(9.5), 300, ta, 30, ink, 'center', 'title');
  label('Huygens, 2005', X(9.5), 492, ta, 20, blush, 'center');
  label('the only landing beyond the asteroid belt', X(9.5) - 20, 560, ease(t, 2.6, 3.6), 21, ink, 'right');
  label('worlds photographed from the ground · distance from the Sun, log scale · schematic', 640, 636, ease(t, 0.6, 1.6), 17, muted, 'center');
}
const hazeFall = photo('hazeFall', () => P.alt01, 0.5, 0.55, 'Huygens’ view high in the haze, reconstructed colour · ESA/NASA/JPL/Univ. Arizona · probe: schematic', 1.04, 0.02, (t, g) => {
  const y = mix(250, 420, ease(t, 0, 6));
  probe(640 + 10 * Math.sin(t * 0.9), y, 15, { chute: 1, canopy: 2.4, tilt: 0.05 * Math.sin(t * 1.1), spin: t * 2 });
  num('≈ 2.5 hours under parachutes', 104, 150, t, 'two and a half', 30, 'left', 1);
});
/** 0:12–0:16: how long the fall took, counted up while the probe drops. */
function fallClock(t: number, g: number) {
  hazeSky(g, 0.15);
  const said = cue('two and a half'),
    land = said < 1e4 ? Math.max(0.7, said - 0.05) : 2.2,
    u = ease(t, 0.05, land),
    mins = Math.round(150 * u);
  dashed([[1010, 70], [1010, 650]], '#ffd9c944', 2, 1);
  probe(1010 + 8 * Math.sin(t * 1.3), mix(150, 600, u), 30, { chute: 1, canopy: 2.4, spin: g * 2, tilt: 0.06 * Math.sin(t * 1.4) });
  label('time falling', 104, 250, 1, 22, muted, 'left', 'caps');
  const s = `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, '0')} min`;
  // Intermediate readings stay ink; only the spoken endpoint takes the accent.
  if (u >= 1) num(s, 104, 400, t, 'two and a half', 110, 'left', 1, 'title', s);
  else label(s, 104, 400, 1, 110, ink, 'left', 'title');
  label('under parachutes, through an orange sky', 104, 470, ease(t, 0.4, 1.2), 28, blush);
  schematic(1);
}
const halfLost = photo('halfLost', () => P.mosaic2, 0.5, 0.48, 'Huygens descent mosaic · ESA/NASA/JPL/Univ. Arizona · lost tiles: illustrative', 1.15, 0.02, (t) => {
  const u = on(t, 'never reached', 1.6);
  const n = 12,
    s = W / n;
  for (let i = 0; i < n * 7; i++) {
    if (hash(i * 5 + 2) > 0.5) continue;
    const f = clamp(u * 2 - hash(i * 3 + 1));
    if (f <= 0) continue;
    const ty = Math.floor(i / n) * s - 20;
    if (ty + s > 612 || (ty < 190 && (i % n) * s < 760)) continue;
    c.fillStyle = `rgba(13,10,30,${0.9 * f})`;
    c.fillRect((i % n) * s + 1, ty, s - 2, s - 2);
  }
  label('half the pictures never reached Earth', 104, 150, on(t, 'never reached', 1), 30, ink, 'left', 'title');
});
const gapsDrop = photo('gapsDrop', () => P.alt08, 0.5, 0.5, 'Huygens descent view, reconstructed colour · ESA/NASA/JPL/Univ. Arizona · lost tiles: illustrative', 1.1, 0.03, (t) => {
  const heard = cue('never heard'),
    t0 = (heard < 1e4 ? heard : 2.6) - 0.25,
    n = 16,
    s = W / n;
  for (let i = 0; i < n * 9; i++) {
    if (hash(i * 7 + 3) > 0.5) continue;
    // Each lost tile drops out at its own moment, over about two seconds.
    const f = clamp((t - t0 - 2.0 * hash(i * 11 + 5)) / 0.3);
    if (f <= 0) continue;
    const x = (i % n) * s,
      y = Math.floor(i / n) * s,
      k = 1 - 0.15 * (1 - f);
    if (y + s > 612 || (y < 190 && x < 760)) continue;
    c.fillStyle = `rgba(13,10,30,${0.94 * f})`;
    c.fillRect(x + s / 2 - (k * s) / 2 + 1, y + s / 2 - (k * s) / 2 + 1, k * s - 2, k * s - 2);
  }
  topScrim(240);
  label('half the pictures: never heard', 104, 150, on(t, 'never heard', 1), 30, ink, 'left', 'title');
});
const promise = photo('promise', () => P.merc, 0.5, 0.38, 'Titan from about 10 km up, reconstructed colour · ESA/NASA/JPL/Univ. Arizona', 1.12, 0.02, (t) => {
  chip('What did it land on?', 120, 190, on(t, 'what it landed', 0.7), 30);
  chip('What was lost?', 120, 290, on(t, 'what was lost', 0.7), 30);
  chip('What is Titan hiding?', 120, 390, on(t, 'what titan has', 0.7), 30, blush);
});
function title(t: number) {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  cover(P.alt14, 1.08 + 0.02 * t, 0.6, 0.45);
  c.fillStyle = grad(0, 0, W * 0.75, 0, ['#0d0a1ef2', '#0d0a1e99', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.85, H + 80);
  label('Mysteries of the Sky', 104, 270, ease(t, 0.2, 1.0), 20, muted, 'left', 'caps');
  label('The Only Photos', 100, 352, ease(t, 0.6, 1.6), 64, ink, 'left', 'title');
  label('Ever Taken on', 100, 426, ease(t, 0.8, 1.8), 64, ink, 'left', 'title');
  label('Titan’s Surface', 100, 500, ease(t, 1.0, 2.0), 64, blush, 'left', 'title');
  label('Huygens over Titan, 14 Jan 2005 · reconstructed colour, ESA/NASA/JPL/Univ. Arizona', 104, 636, ease(t, 1.0, 2.0), 17, muted);
}

// ── 02 A face no one could see ────────────────────────────────────────────
function voyagerBall(t: number, g: number) {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 160, 8, 2);
  // The disc alone, cut out with a soft limb: no box around it, a steady push.
  const R0 = 280 * (1 + 0.03 * t),
    D = R0 / 0.312,
    cx = 500,
    cy = 340;
  lensGlow(cx, cy, R0 * 1.7, '#e8a274', 0.32);
  c.save();
  c.beginPath();
  c.arc(cx, cy, R0 * 1.03, 0, tau);
  c.clip();
  c.drawImage(P.voyager, cx - D / 2, cy - D / 2, D, D);
  // The pale scan, toned to the orange Voyager saw.
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = '#f2a05e';
  c.fillRect(cx - R0 * 1.1, cy - R0 * 1.1, R0 * 2.2, R0 * 2.2);
  c.globalCompositeOperation = 'source-over';
  const rg = c.createRadialGradient(cx, cy, R0 * 0.97, cx, cy, R0 * 1.03);
  rg.addColorStop(0, '#0d0a1e00');
  rg.addColorStop(1, '#0d0a1e');
  c.fillStyle = rg;
  c.fillRect(cx - R0 * 1.1, cy - R0 * 1.1, R0 * 2.2, R0 * 2.2);
  c.restore();
  label('Voyager 1 · November 1980', 1176, 230, ease(t, 0.3, 1.3), 26, ink, 'right', 'title');
  label('a featureless orange ball', 1176, 330, on(t, 'a featureless', 1), 30, blush, 'right', 'title');
  label('no surface, no features', 1176, 376, on(t, 'a featureless', 1.4), 22, muted, 'right');
  caption('voyagerBall', t, 'Titan from Voyager 1, 12 million km away, 4 November 1980 · NASA/JPL');
}
function sizeCompare(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 80, 9, 1);
  const base = 560;
  // To scale: diameters 5,150 / 4,879 / 3,474 km.
  const bodies: [string, string, number, number, string[]][] = [
    ['Titan', '5,150 km across', 350, 5150, []],
    ['Mercury', '4,879 km', 790, 4879, ['#fff4ea', '#c9b9dd', '#6d5fc4', '#2e1d2d', '#120f2c']],
    ['the Moon', '3,474 km', 1090, 3474, ['#fff4ea', '#c9b9dd', '#63374a', '#120f2c']],
  ];
  bodies.forEach(([n, d, x, km, col], i) => {
    const r = km * 0.043,
      a = ease(t, 0.2 + i * 0.5, 1.0 + i * 0.5),
      y = base - r;
    c.save();
    c.globalAlpha *= a;
    if (i === 0) titanDisc(x, y, r);
    else sphere(x, y, r, col);
    c.restore();
    label(n, x, base + 50, a, i === 0 ? 30 : 24, i === 0 ? ink : muted, 'center', 'title');
    label(d, x, base + 84, a, 19, muted, 'center');
  });
  label('bigger than the planet Mercury', 104, 150, on(t, 'bigger than', 1), 28, ink);
  label('the only moon with a thick atmosphere', 104, 190, on(t, 'the only moon', 1), 22, blush);
  schematic(ease(t, 0.5, 1.5), 'to scale · schematic');
}
function airColumn(t: number, g: number) {
  hazeSky(g, 0.4);
  const cols: [string, number, number][] = [
    ['Earth', 1.0, 400],
    ['Titan', 1.45, 860],
  ];
  const u = ease(t, 0.3, 2.6);
  cols.forEach(([n, p, x], i) => {
    const h = 300 * p * (i === 0 ? ease(t, 0.2, 1.4) : u),
      top = 560 - h;
    c.fillStyle = grad(x - 130, top, 0, h, i ? ['#ffd9c955', '#c46d65aa', '#63374add'] : ['#c9b9dd44', '#6d5fc4aa', '#1e1f55dd']);
    c.beginPath();
    c.roundRect(x - 130, top, 260, h, 14);
    c.fill();
    for (let k = 0; k < 70 * p; k++) {
      const px = x - 115 + 230 * hash(k * 3 + i * 91),
        py = 560 - h * hash(k * 7 + i * 13) + 4 * Math.sin(g + k);
      if (py < top + 8) continue;
      dot(px, py, 3.2, hash(k + i * 5) < (i ? 0.95 : 0.78) ? '#fff4eacc' : '#f0878fdd');
    }
    line([[x - 170, 560], [x + 170, 560]], '#ffd9c999', 3);
    label(n, x, 610, 1, 28, ink, 'center', 'title');
  });
  num('≈ 1.5 × Earth’s pressure at the ground', 860, 150, t, 'one and a', 24, 'center', 1, 'sans');
  label('mostly nitrogen (≈ 95 %)', 860, 112 + 84, on(t, 'mostly nitrogen', 1), 20, muted, 'center');
  label('dots: nitrogen (pale), other gases (coral) · schematic', 104, 660, ease(t, 0.5, 1.5), 17, muted);
}
const hazeMaker = photo('hazeMaker', () => P.hazeLimb, 0.42, 0.5, 'Titan’s haze layers at the limb · Cassini, NASA/JPL-Caltech/SSI · molecules: schematic', 1.08, 0.015, (t, g) => {
  // Sunlight from the left splits methane; fragments clump into haze grains.
  const u = Math.max(on(t, 'breaks methane', 1), ease(t, 0.3, 1.3));
  for (let i = 0; i < 5; i++) line([[-40, 80 + i * 40], [420 + 30 * i, 140 + i * 30]], `rgba(255,241,220,${0.25 * u})`, 3);
  for (let i = 0; i < 14; i++) {
    const ph = (t * 0.25 + hash(i)) % 1,
      x = 300 + 700 * hash(i * 7),
      y = 110 + 340 * ph;
    const split = ph > 0.3,
      a = u * (1 - ease(ph, 0.85, 1));
    if (!split) {
      dot(x, y, 7, `rgba(255,241,234,${a})`);
      for (let k = 0; k < 4; k++) dot(x + 9 * Math.cos(k * 1.6), y + 9 * Math.sin(k * 1.6), 3.5, `rgba(201,185,221,${a})`);
    } else {
      const f = ease(ph, 0.3, 0.6);
      for (let k = 0; k < 3; k++) dot(x + (k - 1) * 14 * (1 - f) + 6 * k * f, y + 10 * f * k, 4 + 3 * f, `rgba(232,162,116,${a})`);
    }
  }
  label('thick, smoggy air', 104, 150, u, 30, ink, 'left', 'title');
  label('sunlight breaks methane apart; the pieces build an orange haze', 104, 194, ease(t, 1.0, 2.0), 22, blush);
});
const blankDisc = photo('blankDisc', () => P.titanDione, 0.5, 0.45, 'Titan, Dione and Saturn’s rings · Cassini, 2011 · NASA/JPL-Caltech/SSI', 1.06, 0.015, (t) => {
  const [x, y] = coverPt(P.titanDione, 1.06 + 0.015 * t, 0.5, 0.45, 0.5, 0.48);
  ringAt(x, y, 220, on(t, 'see the surface', 1) * 0.8);
  label('the surface: hidden', 104, 150, on(t, 'see the surface', 1), 30, ink, 'left', 'title');
  label('so something had to fall through', 104, 192, on(t, 'something had', 1), 22, blush);
});

// ── 03 A probe built to fall once ─────────────────────────────────────────
const kscLift = photo('kscLift', () => P.ksc925, 0.5, 0.74, 'Huygens being assembled, Kennedy Space Center, June 1997 · NASA', 1.04, 0.015, (t) => {
  topScrim(280);
  label('Huygens · European Space Agency', 104, 150, on(t, 'european space', 1), 28, ink, 'left', 'title');
  label('named for Christiaan Huygens, who discovered Titan', 104, 194, on(t, 'named after', 0.6), 22, ink);
});
function probeCutaway(t: number, g: number) {
  dusk(g, 0.6);
  const s = 120,
    x = 600,
    y = 360;
  lensGlow(x, y, 420, '#c46d65', 0.18);
  probe(x, y - 10, s, { shield: 1, spin: g * 0.2 });
  // 2.7 m across.
  const da = on(t, 'point seven metres', 0.8);
  arrow(x - 2.0 * s, y + 150, x + 2.0 * s, y + 150, `rgba(255,217,201,${da})`, 2);
  arrow(x + 2.0 * s, y + 150, x - 2.0 * s, y + 150, `rgba(255,217,201,${da})`, 2);
  num('2.7 m across', x, y + 196, t, 'point seven metres', 26, 'center');
  num('≈ 320 kg', x, y - 176, t, 'and twenty kilograms', 30, 'center');
  label('heat shield', x + 2.0 * s + 16, y + 70, on(t, 'heat shield', 1), 22, blush);
  schematic(ease(t, 0.5, 1.5), 'Huygens, schematic');
}
const instruments = photo('instruments', () => P.hwPlatform, 0.42, 0.5, 'Huygens’ experiment platform, Kennedy Space Center, 22 April 1997 · NASA', 1.05, 0.015, (t) => {
  c.fillStyle = grad(W * 0.45, 0, W * 0.4, 0, ['#0d0a1e00', '#0d0a1ee6']);
  c.fillRect(W * 0.45, -40, W * 0.55 + 40, H + 80);
  const inst = ['HASI · temperature, pressure', 'GCMS · gas analyser', 'ACP · haze sampler', 'DISR · cameras, light', 'SSP · surface sensors', 'DWE · wind (radio)'];
  label('6 instruments inside', 1176, 160, ease(t, 0.2, 1.0), 32, ink, 'right', 'title');
  inst.forEach((s2, i) => label(s2, 1176, 220 + i * 48, ease(t, 0.5 + i * 0.2, 1.1 + i * 0.2), 22, i === 3 ? ink : muted, 'right'));
});
const kscInterior = photo('kscInterior', () => P.ksc652, 0.5, 0.45, 'Huygens’ descent module during preparation, Kennedy Space Center, 1997 · NASA', 1.05, 0.015, (t) => {
  chip('no engine', 120, 160, on(t, 'no engine', 0.6), 26);
  chip('no way to steer', 120, 240, on(t, 'no way', 0.6), 26);
  num('batteries: ≈ 2.5 hours', 104, 560, t, 'two and a half', 30, 'left');
});
const mounted = photo('mounted', () => P.ksc1098, 0.5, 0.42, 'Huygens installed on Cassini, Kennedy Space Center, July 1997 · NASA', 1.05, 0.015, (t, g, z) => {
  topScrim(260);
  const [x, y] = coverPt(P.ksc1098, z, 0.5, 0.42, 0.47, 0.45);
  ringAt(x, y, 150, on(t, 'bolted to', 1));
  label('Huygens', x, y - 175, on(t, 'bolted to', 1), 24, ink, 'center', 'title');
  label('7 years riding on Cassini: 1997 → 2004', 104, 150, on(t, 'for seven years', 1), 26, ink);
  label('one afternoon · no second chance', 104, 196, on(t, 'exactly one', 1), 26, blush, 'left', 'title');
});

// ── 04 The flaw found five years early ────────────────────────────────────
function box(x: number, y: number, w: number, h: number, a: number, colors = ['#3b2a44', '#1a1428']) {
  c.save();
  c.globalAlpha *= a;
  lensGlow(x + w / 2, y + h / 2, Math.max(w, h) * 0.8, '#6d5fc4', 0.15);
  c.fillStyle = grad(x, y, 0, h, colors);
  c.strokeStyle = '#ffd9c955';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(x, y, w, h, 16);
  c.fill();
  c.stroke();
  c.restore();
}
function wave(x0: number, y: number, w: number, k: number, amp: number, color: string, a: number, ph = 0, lw = 3) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  line(path((u) => [x0 + u * w, y + amp * Math.sin(u * k + ph)], 140), color, lw);
  c.restore();
}
function smedsTest(t: number, g: number) {
  dusk(g, 0.4);
  label('February 2000', 104, 150, ease(t, 0.2, 1.2), 34, ink, 'left', 'title');
  label('Boris Smeds, ESA engineer', 104, 190, on(t, 'boris smeds', 1), 22, blush);
  label('a test first turned down as unnecessary', 104, 226, on(t, 'turned down', 1), 20, muted);
  const a = ease(t, 0.6, 1.8);
  c.save();
  c.translate(640, 440);
  c.scale(1.2, 1.2);
  c.translate(-640, -440);
  box(130, 290, 420, 260, a);
  label('recording of the probe’s signal', 340, 330, a, 20, muted, 'center');
  wave(160, 430, 360, 40, 40, amber, a, g * 3);
  box(760, 290, 400, 260, ease(t, 1.2, 2.4), ['#2e1d2d', '#14101f']);
  label('Cassini’s receiver', 960, 330, ease(t, 1.2, 2.4), 22, ink, 'center');
  // A spare receiver, then a dish icon.
  c.save();
  c.globalAlpha *= ease(t, 1.2, 2.4);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#63374a' : '#873f40';
    c.fillRect(800, 370 + i * 30, 320, 18);
  }
  c.restore();
  const flow = ease(t, 2, 3);
  for (let i = 0; i < 6; i++) {
    const p = (t * 0.5 + i / 6) % 1;
    dot(mix(560, 750, p), 420 + 6 * Math.sin(p * 9), 6, `rgba(255,217,201,${flow * (1 - p * 0.4)})`);
  }
  c.restore();
  label('played back as if it came from Titan', 640, 660, ease(t, 2.2, 3.2), 21, ink, 'center');
  schematic(1);
}
function dopplerPitch(t: number, g: number) {
  dusk(g, 0.4);
  const shifted = on(t, 'shifted in pitch', 2.0);
  const fail = on(t, 'could not read', 0.8);
  // Signal as sent, and as received when the two craft move apart fast.
  label('as sent', 104, 190, 1, 22, muted);
  wave(260, 180, 880, 46, 50, amber, 1, g * 4, 5);
  label('as received', 104, 380, ease(t, 0.5, 1.5), 22, muted);
  wave(260, 370, 880, 46 * (1 - 0.22 * shifted), 50, shifted > 0.5 ? coral : amber, ease(t, 0.5, 1.5), g * 4, 5);
  label('pitch shifted by the speed between the craft: the Doppler shift', 640, 270, on(t, 'the doppler shift', 1), 22, blush, 'center');
  // The receiver's window: the shifted signal falls outside it.
  const wx = 380,
    ww = 520;
  c.fillStyle = `rgba(169,156,240,${0.18})`;
  c.fillRect(wx, 470, ww, 70);
  line([[wx, 470], [wx, 540]], lilac, 2);
  line([[wx + ww, 470], [wx + ww, 540]], lilac, 2);
  label('what the receiver could follow', wx + ww / 2, 568, ease(t, 1, 2), 19, lilac, 'center');
  const px = mix(wx + ww / 2, wx + ww + 120, shifted);
  lensGlow(px, 505, 50, fail > 0.5 ? '#f0878f' : '#ffd9c9', 0.7);
  dot(px, 505, 10, fail > 0.5 ? coral : blush);
  label('unreadable', px, 470, fail, 24, coral, 'center', 'title');
  label('the descent data would have been lost', 640, 640, on(t, 'would have been', 1), 22, ink, 'center');
  schematic(1);
}
function flybyChange(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 100, 12, 1);
  titanDisc(250, 400, 150);
  const fix = on(t, 'would now pass', 1.4);
  // Old path: close and fast-receding; new path: far out, gentle line-of-sight speed.
  const old = path((u) => [400 + 820 * u, 400 - 260 * u ** 1.4 + 120 * (1 - u) ** 3], 60);
  const nu = path((u) => [400 + 820 * u, 150 - 40 * u], 60);
  c.save();
  c.globalAlpha *= 1 - 0.65 * fix;
  line(old, '#f0878fcc', 3);
  c.restore();
  label('planned: 1,200 km above Titan', 560, 470, 1 - 0.5 * fix, 22, coral);
  c.save();
  c.globalAlpha *= fix;
  line(nu, '#ddd2ffcc', 3);
  c.restore();
  num('new: 60,000 km above Titan', 560, 112, t, '60000', 24, 'left', 1, 'sans');
  const p = (t * 0.12) % 1,
    pp = fix > 0.5 ? nu[Math.floor(p * 60)] : old[Math.floor(p * 60)];
  cassini(pp[0], pp[1], 14, 0.2);
  label('smaller shift: readable', 1176, 600, on(t, 'small enough', 1), 26, ink, 'right', 'title');
  label('the software could not change, so the flight did', 1176, 640, on(t, 'the team changed', 1), 20, blush, 'right');
  label('not to scale · schematic', 104, 660, 1, 17, muted);
}

// ── 05 Christmas Day, alone ───────────────────────────────────────────────
function release(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 130, 4, 2);
  label('25 December 2004', 104, 150, ease(t, 0.2, 1.2), 34, ink, 'left', 'title');
  const go = on(t, 'let huygens go', 0.5),
    d = clamp((t - cue('let huygens go')) / 9);
  c.save();
  c.translate(620, 380);
  c.scale(1.35, 1.35);
  c.translate(-620, -380);
  cassini(380 - 40 * d * go, 330, 46, 0.25);
  const px = mix(450, 860, d * go),
    py = mix(360, 420, d * go),
    spin = on(t, 'set it spinning', 1);
  probe(px, py, 46, { shield: 1, spin: t * 0.8 * tau * spin, tilt: 0.3 });
  // The spin axis holds its direction, like a frisbee's.
  c.save();
  c.globalAlpha *= on(t, 'frisbee', 1);
  arrow(px - 130 * Math.cos(0.3), py - 130 * Math.sin(0.3) + 20, px + 150 * Math.cos(0.3), py + 150 * Math.sin(0.3) + 20, '#ddd2ff', 2);
  c.restore();
  c.save();
  c.globalAlpha *= spin;
  c.strokeStyle = blush;
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(px, py + 10, 120, 40, 0.3, 0.3 + t * 3, 0.3 + t * 3 + 4.2);
  c.stroke();
  c.restore();
  c.restore();
  num('7.5 turns a minute', 1176, 520, t, 'seven and a', 28, 'right');
  label('spin keeps its aim, like a thrown frisbee', 1176, 566, on(t, 'frisbee', 1), 22, blush, 'right');
  label('springs push it away', 1176, 474 - 0, on(t, 'springs pushed', 1) * (1 - on(t, 'seven and a', 1)), 22, ink, 'right');
  schematic(ease(t, 0.5, 1.5));
}
function probeDotShot(t: number, g: number) {
  c.fillStyle = '#000';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.0 + 0.04 * t;
  cover(P.probeDot, z, 0.5, 0.5);
  const [x, y] = coverPt(P.probeDot, z, 0.5, 0.5, 0.505, 0.47);
  ringAt(x, y, 110, ease(t, 0.6, 1.6));
  label('Huygens, leaving', x + 160, y - 60, ease(t, 0.8, 1.8), 28, ink, 'left', 'title');
  label('Cassini looked back', 104, 150, ease(t, 0.3, 1.3), 26, blush);
  caption('probeDotShot', t, 'Huygens after release, seen by Cassini’s camera, December 2004 · NASA/JPL/SSI');
}
function coast(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 140, 6, 2);
  titanDisc(1060, 380, 150);
  const u = ease(t, 0.2, 6);
  const track = path((q) => [mix(140, 880, q), 380 - 60 * Math.sin(q * Math.PI)], 80);
  dashed(track, '#ffd9c966', 2, 1);
  const p = track[Math.floor(u * 80)];
  probe(p[0], p[1], 18, { shield: 1, spin: t * 4, tilt: 0.3 });
  // Calendar ticks.
  const days = ['25 Dec', '31 Dec', '7 Jan', '14 Jan'];
  days.forEach((d, i) => {
    const q = track[Math.round((i / 3) * 80)];
    line([[q[0], q[1] + 22], [q[0], q[1] + 40]], '#ffd9c988', 2);
    label(d, q[0], q[1] + 70, ease(t, 0.3 + i * 0.4, 1 + i * 0.4), 19, muted, 'center');
  });
  label('3 weeks, asleep', 104, 160, on(t, 'three weeks', 0.6), 32, ink, 'left', 'title');
  label('timers set to wake it just before Titan', 104, 204, on(t, 'timers set', 1), 22, blush);
  schematic(ease(t, 0.5, 1.5), 'not to scale · schematic');
}
const sealed = photo('sealed', () => P.ringLight, 0.5, 0.5, 'Titan’s night side ringed by sunlit haze · Cassini, NASA/JPL/SSI', 1.12, 0.02, (t) => {
  label('nothing could be corrected now', 260, 140, on(t, 'nothing could be', 1), 28, ink, 'left', 'title');
  const cmds = ['T0  pilot parachute', '+2.5 s  main parachute', '+32.5 s  heat shield away', '+15 min  swap to small parachute', 'cameras, sensors, radio …'];
  cmds.forEach((s, i) => label(s, 260, 300 + i * 46, on(t, 'every command', 0.6 + i * 0.35), 22, i === 4 ? muted : blush));
  label('stored on board before release', 260, 560, on(t, 'already stored', 1), 22, ink);
});

// ── 06 Six kilometres per second ──────────────────────────────────────────
function entryClock(t: number, g: number) {
  hazeSky(g, 0.6);
  const cx = 860,
    cy = 360,
    r = 230;
  lensGlow(cx, cy, r * 1.5, '#ffd9c9', 0.2);
  sphere(cx, cy, r, ['#3b2a44', '#2e1d2d', '#1a1428']);
  c.strokeStyle = '#ffd9c988';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(cx, cy, r, 0, tau);
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * tau;
    line([[cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82], [cx + Math.cos(a) * r * 0.94, cy + Math.sin(a) * r * 0.94]], '#ffd9c9', 4);
  }
  const m = 5 * ease(t, 0, 4),
    ha = ((9 + m / 60) / 12) * tau - Math.PI / 2,
    ma = (m / 60) * tau - Math.PI / 2;
  line([[cx, cy], [cx + Math.cos(ha) * r * 0.5, cy + Math.sin(ha) * r * 0.5]], ink, 9);
  line([[cx, cy], [cx + Math.cos(ma) * r * 0.78, cy + Math.sin(ma) * r * 0.78]], blush, 5);
  dot(cx, cy, 10, ink);
  label('14 January 2005', 104, 300, ease(t, 0.2, 1.2), 40, ink, 'left', 'title');
  label('09:05 UTC', 104, 370, on(t, 'past', 0.6), 44, ink, 'left', 'title');
  label('universal time', 104, 410, on(t, 'universal time', 1), 22, muted);
}
const entryShield = photo('entryShield', () => P.ksc1096, 0.5, 0.45, 'Huygens’ heat shield, Kennedy Space Center, 1997 · NASA', 1.04, 0.015, (t) => {
  c.fillStyle = grad(0, 0, W * 0.55, 0, ['#0d0a1ef0', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.6, H + 80);
  label('14 January 2005', 104, 300, ease(t, 0.2, 1.2), 44, ink, 'left', 'title');
  label('09:05 UTC', 104, 370, on(t, 'past', 0.6), 44, ink, 'left', 'title');
  label('universal time', 104, 410, on(t, 'universal time', 1), 22, muted);
});
const entryPlunge = photo('entryPlunge', () => P.hazeLimb, 0.6, 0.55, 'Titan’s haze · Cassini, NASA/JPL-Caltech/SSI · entry path: schematic', 1.14, 0.02, (t, g) => {
  const u = ease(t, 0.2, 5.5);
  const x = mix(200, 820, u),
    y = mix(90, 470, u);
  c.save();
  c.globalAlpha *= 0.9;
  line([[x - 380, y - 230], [x, y]], grad(x - 380, y - 230, 380, 230, ['#ffd9c900', '#ffd9c9cc']), 6);
  c.restore();
  lensGlow(x, y, 70 + 40 * u, '#fff4ea', 0.7);
  num('1,270 km up: top of the atmosphere', 104, 150, t, '1270', 26, 'left', 1, 'sans');
  num('≈ 6 km per second', 104, 196, t, '6 kilometres', 34, 'left');
});
function decel(t: number, g: number) {
  hazeSky(g, 0.5);
  // The probe nose-first, wrapped in a glowing shock layer.
  const heat = ease(t, 0.3, 3) * (1 - 0.6 * ease(t, 8, 10.5));
  lensGlow(640, 400, 260 * heat + 60, '#ffd9c9', 0.75 * heat);
  lensGlow(640, 430, 160 * heat + 40, '#fff4ea', 0.6 * heat);
  probe(640, 360, 54, { shield: 1, tilt: Math.PI, spin: g * 2 });
  // Speed bar drains.
  const sp = 1 - 0.93 * ease(t, 0.5, 9);
  c.fillStyle = '#0d0a1e99';
  c.fillRect(104, 210, 70, 360);
  c.fillStyle = grad(0, 210, 0, 360, ['#fff4ea', '#e8a274', '#873f40']);
  c.fillRect(104, 570 - 360 * sp, 70, 360 * sp);
  label('speed', 139, 600, 1, 20, muted, 'center');
  label('the air took almost all of it', 104, 160, on(t, 'took away', 1), 24, ink);
  // g-meter.
  const gx = 1040,
    gy = 360,
    gr = 110,
    gv = 12 * on(t, '12 times', 1.4);
  c.strokeStyle = '#ffd9c955';
  c.lineWidth = 14;
  c.beginPath();
  c.arc(gx, gy, gr, Math.PI * 0.8, Math.PI * 2.2);
  c.stroke();
  c.strokeStyle = coral;
  c.beginPath();
  c.arc(gx, gy, gr, Math.PI * 0.8, Math.PI * 0.8 + Math.PI * 1.4 * (gv / 15));
  c.stroke();
  num('≈ 12 g', gx, gy + 14, t, '12 times', 40, 'center');
  label('pressing on the probe', gx, gy + 160, on(t, 'pressing on', 1), 20, muted, 'center');
  // Hotter than the Sun's surface: two bars, the shock layer's longer.
  const hot = on(t, 'hotter than', 1.2);
  if (hot > 0.01) {
    c.save();
    c.globalAlpha *= hot;
    c.fillStyle = grad(420, 0, 260, 0, ['#e8a274', '#fff4ea']);
    c.fillRect(420, 560, 260 * hot, 16);
    c.fillStyle = grad(420, 0, 420, 0, ['#f0878f', '#fff4ea']);
    c.fillRect(420, 592, 420 * hot, 16);
    c.restore();
    lensGlow(640, 430, 220, '#fff4ea', 0.35 * hot);
  }
  label('Sun’s surface', 404, 576, hot, 18, muted, 'right');
  label('gas ahead of the shield', 404, 608, hot, 18, blush, 'right');
  label('hotter than the surface of the Sun', 640, 650, hot, 22, blush, 'center');
  schematic(1);
}
function delay67(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 140, 7, 2);
  titanDisc(1080, 360, 90);
  globe('earth', 190, 360, 80, { lon: 1.8 + g * 0.02 });
  dashed([[290, 360], [980, 360]], '#ffd9c955', 2, 1);
  const p = ((t * 0.18) % 1);
  lensGlow(mix(980, 290, p), 360, 40, '#ffd9c9', 0.8);
  label('no one could watch', 640, 200, ease(t, 0.2, 1.2), 30, ink, 'center', 'title');
  num('signal delay: 67 minutes', 640, 470, t, '67 minutes', 34, 'center');
  label('Earth', 190, 500, 1, 20, muted, 'center');
  label('Titan', 1080, 500, 1, 20, muted, 'center');
  schematic(1, 'not to scale · schematic');
}

// ── 07 The clock starts ───────────────────────────────────────────────────
function chuteSequence(t: number, g: number) {
  hazeSky(g, 0.1);
  const pilot = on(t, 'pilot parachute', 1),
    main = on(t, 'main parachute', 1.6),
    drop = clamp((t - cue('the heat shield')) / 3);
  const x = 640 + 10 * Math.sin(t * 0.7),
    y = 500;
  // Pilot chute (small), then the main canopy.
  if (pilot > 0 && main < 1) probe(x, y, 84, { chute: pilot * (1 - main), canopy: 1.2 });
  probe(x, y, 84, { chute: main, canopy: 3.0, shield: drop > 0 ? 0 : 1, spin: g });
  if (drop > 0 && drop < 1) {
    c.save();
    c.globalAlpha *= 1 - drop;
    c.translate(0, 260 * drop * drop);
    probe(x, y + 10, 84, { shield: 1 });
    c.restore();
  }
  label('pilot parachute pulls off the back cover', 104, 150, pilot * (1 - main), 24, ink);
  num('main parachute: 8.3 m wide', 104, 150, t, 'eight point three', 28, 'left', 1, 'sans');
  label('heat shield drops away', 104, 196, on(t, 'the heat shield', 1), 24, blush);
  altimeter(mix(160, 150, ease(t, 0, 12)), 1);
  num('≈ 160 km', 1130, 140, t, 'hundred and sixty', 26, 'right');
  schematic(1);
}
function descentClock(t: number, g: number) {
  hazeSky(g, 0.2);
  const u = ease(t, 0.2, cue('two hours') + 0.9),
    secs = Math.round(8870 * u);
  const hh = Math.floor(secs / 3600),
    mm = Math.floor((secs % 3600) / 60),
    ss = secs % 60;
  const s = `${hh} h ${String(mm).padStart(2, '0')} min ${String(ss).padStart(2, '0')} s`;
  const [s0, s1] = spoken('two hours');
  const done = cue('two hours') + 0.9,
    lit = ease(t, Math.max(s0, done) - 0.05, Math.max(s0, done) + 0.15) * (1 - ease(t, s1 + 2.6, s1 + 3.0));
  label('time under parachutes', 640, 250, 1, 24, muted, 'center', 'caps');
  label(s, 640, 380, 1, 86, ink, 'center', 'title');
  label(s, 640, 380, lit, 86, lime, 'center', 'title');
  label('from the first parachute to the ground', 640, 450, ease(t, 1, 2), 22, blush, 'center');
  probe(1090, mix(120, 560, u), 14, { chute: 1, canopy: 2.4, spin: g });
  schematic(1);
}
function chuteSwap(t: number, g: number) {
  hazeSky(g, 0.25);
  const cut = clamp((t - cue('cut loose')) / 3),
    small = on(t, 'a smaller', 1.2);
  const x = 560,
    y = 500;
  if (cut < 1) {
    c.save();
    c.globalAlpha *= 1 - cut;
    c.translate(-80 * cut, -220 * cut);
    probe(x, y, 72, { chute: 1, canopy: 3.0 });
    c.restore();
  }
  probe(x, y + 20 * cut, 72, { chute: small, canopy: 1.3, spin: g });
  num('15 minutes in', 104, 150, t, 'fifteen minutes', 30, 'left');
  label('big parachute cut loose', 104, 196, on(t, 'cut loose', 1), 24, ink);
  num('small parachute: 3 m', 104, 242, t, 'three metres', 28, 'left', 1, 'sans');
  // Canopy sizes, side by side.
  const a = on(t, 'took over', 1);
  line([[860, 560], [860 + 8.3 * 34, 560]], `rgba(255,217,201,${a})`, 6);
  line([[860, 600], [860 + 3.0 * 34, 600]], `rgba(240,135,143,${a})`, 6);
  label('8.3 m', 860 + 8.3 * 34 + 12, 568, a, 20, muted);
  label('3 m', 860 + 3 * 34 + 12, 608, a, 20, muted);
  schematic(1);
}
function batteryBudget(t: number, g: number) {
  dusk(g, 0.5);
  const x0 = 260,
    k = 4.4; // px per minute
  const rows: [string, number, string, number][] = [
    ['batteries', 150, '#ddd2ff', 0.2],
    ['big parachute all the way', 210, '#f0878f', 0.8],
    ['actual descent', 148, '#e8a274', 2.2],
  ];
  rows.forEach(([n, m, col, d], i) => {
    const a = ease(t, d, d + 1),
      y = 230 + i * 120,
      w = m * k * ease(t, d, d + 2);
    c.fillStyle = col + '33';
    c.fillRect(x0, y - 26, m * k, 52);
    c.fillStyle = grad(x0, y, w, 0, [col + '66', col]);
    c.fillRect(x0, y - 26, w, 52);
    label(n, x0 - 20, y + 8, a, 20, ink, 'right');
  });
  line([[x0 + 150 * k, 170], [x0 + 150 * k, 560]], '#ddd2ffaa', 2);
  label('batteries run out', x0 + 150 * k, 160, ease(t, 0.5, 1.5), 19, lilac, 'center');
  label('would have outlasted the batteries', 1176, 400, on(t, 'outlasted', 1), 21, coral, 'right');
  label('and Cassini, listening overhead', 1176, 300, on(t, 'flying past', 1), 21, muted, 'right');
  const gr = on(t, 'saved its time', 1);
  c.fillStyle = `rgba(221,246,94,${0.0})`;
  label('time left for the ground', x0 + 148 * k - 10, 560, gr, 22, ink, 'right', 'title');
  arrow(x0 + 148 * k - 10, 536, x0 + 150 * k - 4, 482, `rgba(255,217,201,${gr})`, 2);
  label('schematic: lengths approximate', 104, 650, 1, 17, muted);
}

// ── 08 Inside the orange ──────────────────────────────────────────────────
function cameraSweep(t: number, g: number) {
  hazeSky(g, 0.3);
  // Seen from above: three cameras' fields of view sweep as the probe turns.
  const cx = 640,
    cy = 380,
    rot = g * 0.6;
  const fovs: [number, number, number, string][] = [
    [0, 0.5, 300, '#fff4ea'],
    [0.35, 0.3, 240, '#ffd9c9'],
    [0.9, 0.55, 330, '#e8a274'],
  ];
  fovs.forEach(([off, w, r, col], i) => {
    const a = on(t, 'there were three', 0.6 + i * 0.3),
      ang = rot + off;
    c.save();
    c.globalAlpha *= a * 0.55;
    c.fillStyle = grad(cx, cy, Math.cos(ang) * r, Math.sin(ang) * r, [col + 'aa', col + '00']);
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, r, ang - w / 2, ang + w / 2);
    c.fill();
    c.restore();
  });
  sphere(cx, cy, 70, ['#fff4ea', '#e8d6cc', '#873f40', '#2e1d2d']);
  sphere(cx, cy, 30, ['#ffe1cf', '#c46d65', '#63374a']);
  label('cameras on ≈ 1.5 min after the parachute opened', 104, 150, ease(t, 0.2, 1.2), 22, ink);
  label('3 cameras: looking down and to the side', 104, 190, on(t, 'there were three', 1), 22, blush);
  label('as the probe turned, they swept around it', 104, 600, on(t, 'swept around', 1), 22, ink);
  schematic(1, 'view from above · schematic');
}
const hazeAll = photo('hazeAll', () => P.alt01, 0.5, 0.65, 'Looking out from high in Titan’s haze, reconstructed colour · ESA/NASA/JPL/Univ. Arizona', 1.1, 0.02, (t) => {
  label('nothing but orange haze', 104, 150, ease(t, 0.3, 1.3), 34, ink, 'left', 'title');
});
function swingSpin(t: number, g: number) {
  hazeSky(g, 0.35);
  const sw = 0.32 * Math.sin(t * 1.9);
  c.save();
  c.translate(640, 120);
  c.rotate(sw);
  c.translate(-640, -120);
  probe(640, 470, 40, { chute: 1, canopy: 1.5, spin: on(t, 'the wrong way', 1) > 0.5 ? -t * 3 : t * 3 });
  c.restore();
  const flip = on(t, 'the wrong way', 1);
  const dir = flip > 0.5 ? -1 : 1;
  c.save();
  c.strokeStyle = flip > 0.5 ? coral : blush;
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(640, 600, 150, 30, 0, 0.2, Math.PI - 0.2);
  c.stroke();
  c.restore();
  arrow(640 + dir * 120, 618, 640 + dir * 150, 600, flip > 0.5 ? coral : blush, 3);
  label('swinging far more than expected', 104, 150, ease(t, 0.3, 1.3), 24, ink);
  num('≈ 10 min in: spinning the wrong way', 104, 196, t, '10', 24, 'left', 1, 'sans');
  schematic(1);
}
function lightLevel(t: number, g: number) {
  dusk(g, 0.5);
  // A log ladder of brightness: daylight, Titan noon, full moon.
  const Y = (l: number) => 130 + 76 * -Math.log10(l);
  line([[670, 110], [670, 600]], '#ffd9c955', 3);
  for (let d = 0; d <= 6; d++) {
    line([[656, Y(10 ** -d)], [684, Y(10 ** -d)]], '#ffd9c988', 2);
  }
  const rows: [string, number, () => void, number][] = [
    ['daylight on Earth', 1, () => sphere(600, Y(1), 30, ['#fff4ea', '#ffe1cf', '#f0878f']), 0.2],
    ['Titan’s surface at noon', 1e-3, () => titanDisc(600, Y(1e-3), 32), 1.2],
    ['full moonlight on Earth', 2e-6, () => sphere(600, Y(2e-6), 26, ['#fff4ea', '#c9b9dd', '#63374a']), 2.0],
  ];
  rows.forEach(([n, l, draw, d], i) => {
    const a = i === 1 ? on(t, 'a thousandth', 0.8) : i === 2 ? on(t, 'full', 0.8) : ease(t, 0.2, 1.2);
    c.save();
    c.globalAlpha *= a;
    draw();
    c.restore();
    label(n, 730, Y(l) + 8, a, 24, i === 1 ? ink : muted);
  });
  num('≈ 1/1000 of daylight', 730, Y(1e-3) + 44, t, 'a thousandth', 26, 'left', 1, 'sans', '≈ 1/1000');
  num('still ≈ 500 × brighter than full moonlight', 730, Y(2e-6) + 42, t, '500 times', 22, 'left', 1, 'sans');
  label('the light was dim,', 104, 150, ease(t, 0.2, 1.2), 22, ink);
  label('and getting dimmer', 104, 180, ease(t, 0.2, 1.2), 22, ink);
  label('log scale · schematic', 104, 650, 1, 17, muted);
}

// ── 09 The command no one sent ────────────────────────────────────────────
const HX = 260,
  HY = 560,
  CX = 950,
  CY = 225;
function beams(t: number, g: number, aA: number, deafA: number, pics: number) {
  const lanes: [number, string, string][] = [
    [-36, '#f0878f', 'A'],
    [36, '#a99cf0', 'B'],
  ];
  lanes.forEach(([off, col, n], li) => {
    const x0 = HX + off,
      y0 = HY + off * 0.6,
      x1 = CX + off,
      y1 = CY + off * 0.6;
    c.save();
    c.globalAlpha *= 0.9;
    line([[x0, y0], [x1, y1]], col + '66', 14);
    c.restore();
    label('channel ' + n, mix(x0, x1, 0.3) + (li ? 40 : -40), mix(y0, y1, 0.3) + (li ? 50 : -30), aA, 22, col, li ? 'left' : 'right', 'title');
    for (let i = 0; i < 7; i++) {
      const p = (t * 0.22 + i / 7 + li * 0.07) % 1;
      const x = mix(x0, x1, p),
        y = mix(y0, y1, p);
      // On channel A the packets fade as they reach a receiver that isn't listening.
      const fade = li === 0 ? 1 - deafA * ease(p, 0.72, 0.95) : 1;
      const pic = pics > 0 && i % 2 === li;
      c.save();
      c.globalAlpha *= fade;
      if (pic) {
        const img = i % 3 ? P.alt08 : P.alt05;
        c.drawImage(img, x - 16, y - 16, 32, 32);
        c.strokeStyle = col;
        c.strokeRect(x - 16, y - 16, 32, 32);
      } else {
        c.fillStyle = col;
        c.fillRect(x - 7, y - 7, 14, 14);
      }
      c.restore();
    }
  });
  probe(HX, HY, 26, { chute: 1, canopy: 1.3, spin: g });
  cassini(CX + 70, CY - 30, 34, -0.6);
}
function twoChannels(t: number, g: number) {
  hazeSky(g, 0.5);
  beams(t, g, ease(t, 0.5, 1.5), 0, 0);
  label('Huygens', HX, HY + 100, 1, 22, ink, 'center');
  label('Cassini', CX + 70, CY + 70, 1, 22, ink, 'center');
  label('most measurements went out on both: a backup', 104, 150, on(t, 'most of its', 1), 22, ink);
  schematic(1);
}
function splitImages(t: number, g: number) {
  hazeSky(g, 0.5);
  beams(t, g, 1, 0, 1);
  label('pictures split between A and B: twice as many', 104, 150, ease(t, 0.3, 1.3), 24, ink);
  schematic(1);
}
function deafReceiver(t: number, g: number) {
  hazeSky(g, 0.55);
  const deaf = Math.max(on(t, 'wasnt listening', 1.2), on(t, 'not listening', 1.2));
  beams(t, g, 1, Math.max(deaf, on(t, 'left out', 2) * 0.6), 1);
  // Cassini's two receivers, with channel A's clock dark.
  box(720, 300, 440, 300, 1, ['#2e1d2dee', '#14101fee']);
  label('Cassini’s receivers', 940, 340, 1, 22, ink, 'center');
  box(750, 370, 180, 190, 1, ['#3b1d2d', '#1a1020']);
  box(950, 370, 180, 190, 1, ['#2a2244', '#14101f']);
  label('A', 840, 410, 1, 30, coral, 'center', 'title');
  label('B', 1040, 410, 1, 30, lilac, 'center', 'title');
  // The precise clock (ultra-stable oscillator).
  const clockOn = 1 - on(t, 'switch that clock', 1) * 0;
  sphere(840, 480, 36, on(t, 'precise clock', 1) > 0.5 ? ['#3b2a44', '#2e1d2d', '#14101f'] : ['#63374a', '#2e1d2d', '#14101f']);
  sphere(1040, 480, 36, ['#fff4ea', '#a99cf0', '#3b3c9a']);
  lensGlow(1040, 480, 70, '#a99cf0', 0.5 * clockOn);
  label('clock off', 840, 545, on(t, 'precise clock', 1), 19, coral, 'center');
  label('clock on', 1040, 545, on(t, 'precise clock', 1), 19, lilac, 'center');
  chip('“switch on clock A” — never sent', 104, 200, Math.max(on(t, 'left out', 1), on(t, 'never been sent', 1)), 22, coral);
  label('channel A was talking to a receiver that wasn’t listening', 104, 650, on(t, 'channel a was', 1), 20, ink);
  schematic(1);
}
const halfMosaic = photo('halfMosaic', () => P.mosaic1, 0.47, 0.5, 'Huygens descent mosaic: black = no picture · ESA/NASA/JPL/Univ. Arizona', 1.35, 0.02, (t, g, z) => {
  const [x, y] = coverPt(P.mosaic1, z, 0.47, 0.5, 0.44, 0.47);
  ringAt(x, y, 150, on(t, 'roughly half', 1));
  num('about 350 descent pictures received', 104, 150, t, 'three hundred and fifty', 32, 'left');
  label('roughly half of what the camera took', 104, 194, on(t, 'roughly half', 1), 24, blush);
});

// ── 10 Rescued from Earth ─────────────────────────────────────────────────
function windExperiment(t: number, g: number) {
  hazeSky(g, 0.4);
  const push = 30 * Math.sin(t * 0.8);
  probe(520 + push, 420, 40, { chute: 1, canopy: 2.2, spin: g });
  for (let i = 0; i < 5; i++) {
    const y = 250 + i * 70,
      p = (t * 0.4 + i * 0.2) % 1;
    arrow(120 + 500 * p, y, 220 + 500 * p, y, `rgba(255,217,201,${0.6 * Math.sin(p * Math.PI)})`, 3);
  }
  // Frequency readout: pitch moves with the sideways speed.
  const fx = 980;
  box(820, 240, 320, 260, 1);
  line([[850, 450], [1110, 450]], '#ffd9c955', 2);
  const peak = fx + 3 * push;
  line(path((u) => [850 + 260 * u, 450 - 160 * Math.exp(-(((850 + 260 * u - peak) / 22) ** 2))], 80), amber, 3);
  label('radio pitch', 980, 280, 1, 20, muted, 'center');
  label('Doppler Wind Experiment', 104, 150, on(t, 'the doppler wind', 1), 28, ink, 'left', 'title');
  label('pitch changes = sideways push of the wind', 104, 194, on(t, 'how fast', 1), 22, blush);
  chip('lost with channel A …', 104, 600, on(t, 'that was lost', 0.6), 22, coral);
  chip('… but not completely', 470, 600, ease(t, cue('that was lost') + 1.0, cue('that was lost') + 1.6), 22, ink);
  schematic(1);
}
function gbtListen(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 160, 3, 2);
  globe('earth', 260, 400, 190, { lon: 1.6 + g * 0.01, lat: 0.3 });
  titanDisc(1150, 160, 26);
  const p = (t * 0.2) % 1;
  dashed([[1130, 172], [430, 360]], '#ffd9c944', 2, 1, [3, 9]);
  lensGlow(mix(1130, 430, p), mix(172, 360, p), 26, '#ffd9c9', 0.6);
  label('radio telescopes on Earth listened to the probe directly', 1176, 560, ease(t, 0.3, 1.3), 22, ink, 'right');
  label('a whisper from > 1 billion km', 1176, 604, on(t, 'a billion', 1), 22, blush, 'right');
  schematic(1, 'not to scale · schematic');
}
function dishNetwork(t: number, g: number) {
  dusk(g, 0.6);
  stars(g, 100, 9, 1);
  dish(330, 330, 150, -0.45);
  dish(900, 380, 110, -0.6);
  num('Green Bank, West Virginia: 100 m', 330, 560, t, 'the 100metre', 24, 'center', 1, 'sans', '100 m');
  label('Parkes, Australia: 64 m', 900, 560, on(t, 'parkes', 1), 24, ink, 'center');
  label('+ a worldwide network of other dishes', 640, 612, on(t, 'worldwide network', 1), 22, blush, 'center');
  label('from their recordings: Titan’s winds, rebuilt', 640, 150, on(t, 'from their recordings', 1), 28, ink, 'center', 'title');
  schematic(1, 'dishes: schematic');
}

const gbtShot = photo('gbtShot', () => P.gbt, 0.5, 0.42, 'Green Bank Telescope, West Virginia · NRAO/AUI/NSF, CC BY 4.0', 1.03, 0.015, (t) => {
  topScrim();
  num('Green Bank Telescope: 100 m dish', 104, 150, t, 'the 100metre', 30, 'left', 1, 'title', '100 m');
  label('West Virginia', 104, 194, ease(t, 0.5, 1.5), 22, blush);
});
const parkesShot = photo('parkesShot', () => P.parkes, 0.5, 0.45, 'Parkes radio telescope, Australia · CSIRO/David McClenaghan, CC BY 3.0', 1.03, 0.015, (t) => {
  topScrim();
  label('Parkes, Australia: 64 m dish', 104, 150, ease(t, 0.3, 1.3), 30, ink, 'left', 'title');
  label('+ a worldwide network of other dishes', 104, 194, on(t, 'worldwide network', 1), 22, blush);
  label('from their recordings: Titan’s winds, rebuilt', 104, 236, on(t, 'from their recordings', 1), 24, ink);
});

// ── 11 Winds above, calm below ────────────────────────────────────────────
function windLadder(t: number, g: number) {
  backdrop(P.alt01, 0.6, 0.5, 0.5, 1.1 + 0.012 * t);
  topScrim(200);
  // A faint field of haze streaks at every height, drifting with the measured wind there.
  const prof: [number, number][] = [[0, 0.01], [7, -0.05], [20, 0.02], [60, 0.03], [80, 0.03], [100, 0.4], [120, 1], [150, 0.9]];
  const wind = (km: number) => {
    for (let k = 1; k < prof.length; k++)
      if (km <= prof[k][0]) return mix(prof[k - 1][1], prof[k][1], (km - prof[k - 1][0]) / (prof[k][0] - prof[k - 1][0]));
    return 0.9;
  };
  for (let k = 0; k < 90; k++) {
    const km = 150 * hash(k * 13 + 7),
      v = wind(km),
      sp = 0.02 + Math.abs(v) * 0.5,
      x = 260 + ((hash(k * 5 + 1) + Math.sign(v || 1) * sp * t * 0.25) % 1 + 1) % 1 * 900,
      y = 590 - (km / 150) * 470,
      l = 10 + Math.abs(v) * 50;
    line([[x, y], [x + l, y]], `rgba(255,232,215,${0.16 + 0.14 * hash(k)})`, 2);
  }
  // Altitude axis, linear 0–150 km.
  const Y = (km: number) => 590 - (km / 150) * 470,
    AX = 230;
  line([[AX, Y(0)], [AX, Y(150)]], '#ffd9c9aa', 3);
  for (const k of [0, 50, 100, 150]) {
    line([[AX - 10, Y(k)], [AX + 10, Y(k)]], '#ffd9c9', 2);
    label(k + ' km', AX - 22, Y(k) + 7, 1, 19, ink, 'right');
  }
  // Wind: a band of streamlines per height, length ∝ speed (eastward positive),
  // after the Doppler wind profile.
  const bands: [number, number, number][] = [
    [120, 1, 0],
    [80, 0.03, 1],
    [7, -0.05, 2],
    [1.5, 0.01, 3],
  ];
  const phr = ['120 kilometres', 'almost vanished', 'it reversed', 'barely a'];
  bands.forEach(([km, v, i]) => {
    const a = on(t, phr[i], 1),
      len = Math.max(36, Math.abs(v) * 760),
      dir = Math.sign(v) || 1,
      col = i === 2 ? coral : i === 0 ? '#fff4ea' : blush;
    const rows = i === 0 ? [-26, 0, 26] : i === 3 ? [-6] : [-12, 12];
    rows.forEach((dy, r) => {
      const y = Y(km) + dy,
        l = len * (r === 1 || rows.length < 3 ? 1 : 0.82),
        x0 = dir > 0 ? AX + 40 : AX + 40 + l,
        x1 = dir > 0 ? AX + 40 + l : AX + 40;
      c.save();
      c.globalAlpha *= a * (r === 1 || rows.length < 3 ? 1 : 0.6);
      arrow(x0, y, x1, y, col, i === 0 && r === 1 ? 7 : 4);
      const flow = (t * 0.6 + i * 0.3 + r * 0.37) % 1;
      lensGlow(mix(x0, x1, flow), y, 34, '#ffd9c9', 0.55);
      c.restore();
    });
  });
  // Huygens sinks through the profile and is pushed east, then barely at all.
  const u = ease(t, 0.3, 19.5),
    km = mix(150, 1.5, u),
    drift = 640 * (1 - Math.pow(1 - u, 2.4));
  probe(AX + 120 + drift, Y(km) - 40, 26, { chute: 1, canopy: 1.3, spin: g });
  label('eastward, the way Titan turns', 1176, 124, on(t, 'the same way', 1), 22, blush, 'right');
  num('≈ 430 km/h', 1176, Y(120) - 40, t, '430 kilometres', 30, 'right');
  label('almost none', AX + 100, Y(80) + 8, on(t, 'almost vanished', 1), 22, ink);
  label('reverses', AX + 120, Y(7) + 8, on(t, 'it reversed', 1), 22, coral);
  num('≈ 1 m/s', AX + 100, Y(1.5) + 2, t, '1 metre', 24, 'left', 1, 'title', '≈ 1 m/s');
  caption('windLadder', t, 'Schematic, after the Doppler wind profile (Bird et al., Nature 2005) · behind: Huygens view in the haze, ESA/NASA/JPL/Univ. Arizona');
}
function driftTrack(t: number, g: number) {
  // Seen from above: the drift east over the whole fall, over a real Huygens view of the ground.
  backdrop(P.alt10, 0.5, 0.5, 0.5, 1.1 + 0.01 * t);
  const u = ease(t, 0.3, 4);
  const x0 = 180,
    x1 = 1100,
    x = mix(x0, x1, u);
  line([[x0, 480], [x, 480]], '#ffd9c9', 4);
  for (let i = 0; i < 12; i++) dot(mix(x0, x, i / 11), 480, 4, '#fff4ea');
  probe(x, 420, 18, { chute: 1, canopy: 1.3, spin: g });
  label('start of descent', x0, 530, 1, 19, muted, 'center');
  label('landing', x1, 530, ease(t, 3, 4), 19, muted, 'center');
  arrow(980, 360, 1110, 360, `rgba(255,217,201,${ease(t, 0.5, 1.5)})`, 3);
  label('east', 1045, 340, ease(t, 0.5, 1.5), 20, muted, 'center');
  num('carried ≈ 166 km east', 640, 200, t, '166 kilometres', 34, 'center');
  schematic(1, 'track: schematic · behind: Huygens view of the ground');
}

// ── 12 Out of the haze ────────────────────────────────────────────────────
const emerge = photo('emerge', () => P.alt05, 0.5, 0.55, 'Huygens descent view, reconstructed colour · ESA/NASA/JPL/Univ. Arizona', 1.08, 0.03, (t) => {
  altimeter(30, 1);
  num('≈ 30 km: out of the haze', 1130, 150, t, '30 kilometres', 26, 'right');
  label('first: blurred patches of light and dark', 104, 150, on(t, 'blurred patches', 1), 24, ink);
});
const shapesAppear = photo('shapesAppear', () => P.alt08, 0.62, 0.45, 'Huygens descent view, reconstructed colour · ESA/NASA/JPL/Univ. Arizona', 1.08, 0.02, (t, g, z) => {
  const pt = (px: number, py: number) => coverPt(P.alt08, z, 0.62, 0.45, px, py);
  const [hx, hy] = pt(0.75, 0.32),
    [lx, ly0] = pt(0.45, 0.66),
    ly = Math.min(ly0, 470);
  ringAt(hx, hy, 90, on(t, 'bright raised', 1));
  label('bright, raised ground', hx, hy - 110, on(t, 'bright raised', 1), 24, ink, 'center', 'title');
  ringAt(lx, ly, 80, on(t, 'darker lowland', 1), lilac);
  label('darker lowland', lx, ly - 100, on(t, 'darker lowland', 1), 24, ink, 'center', 'title');
  dashed([pt(0.42, 0.3), pt(0.62, 0.45), pt(0.82, 0.58), pt(0.98, 0.72)], blush, 3, on(t, 'sharp as', 1));
  label('a boundary sharp as a coast', 104, 150, on(t, 'sharp as', 1), 24, blush);
});
const orangeGlass = photo('orangeGlass', () => P.movie, 0.5, 0.5, 'Huygens descent view, reconstructed colour · ESA/NASA/JPL/Univ. Arizona', 1.06, 0.02, (t) => {
  label('haze all the way to the ground', 104, 150, ease(t, 0.3, 1.3), 28, ink, 'left', 'title');
  label('every picture softened, as if through orange glass', 104, 194, on(t, 'orange glass', 1), 22, blush);
});
function sharper(t: number, g: number) {
  const seq = [P.alt05, P.alt08, P.alt10, P.alt13];
  const f = clamp(t / 6.4) * (seq.length - 1),
    k = Math.min(seq.length - 2, Math.floor(f)),
    u = ease(f - k, 0.6, 1);
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  cover(seq[k], 1.06 + 0.02 * t, 0.55, 0.5);
  c.save();
  c.globalAlpha = u;
  cover(seq[k + 1], 1.06 + 0.02 * t, 0.55, 0.5);
  c.restore();
  scrim();
  altimeter(mix(30, 12, ease(t, 0, 6.5)), 1);
  label('a few pictures every minute, each one sharper', 104, 150, on(t, 'a few every', 1), 24, ink);
  label('the ground rising to meet the probe', 104, 194, on(t, 'the ground rose', 1), 22, blush);
  caption('sharper', t, 'Huygens descent views, high to low, reconstructed colour · ESA/NASA/JPL/Univ. Arizona');
}

// ── 13 A coast without a sea ──────────────────────────────────────────────
const SZ = 1.45,
  SFX = 0.48,
  SFY = 0.47;
function shoreView(t: number, z: number, key: string) {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  cover(P.shore, z, SFX, SFY);
  scrim();
  caption(key, t, 'Huygens mosaic from about 16 km up · ESA/NASA/JPL/University of Arizona');
}
function shoreShot(t: number) {
  shoreView(t, SZ + 0.01 * t, 'shoreShot');
  altimeter(16, 1);
  num('16 km up', 1130, 150, t, '16 kilometres', 30, 'right');
  label('the picture that astonished the team', 104, 150, on(t, 'astonished', 1), 26, ink, 'left', 'title');
}
function shoreLabels(t: number) {
  const z = SZ + 0.05 + 0.01 * t;
  shoreView(t, z, 'shoreLabels');
  const pt = (px: number, py: number) => coverPt(P.shore, z, SFX, SFY, px, py);
  const [rx, ry] = pt(0.36, 0.42);
  ringAt(rx, ry, 150, on(t, 'branching dark', 1));
  label('pale highlands', ...pt(0.6, 0.2), on(t, 'pale highlands', 1), 24, ink);
  label('branching dark channels', rx - 120, ry - 170, on(t, 'branching dark', 1), 24, ink, 'left', 'title');
  const da = on(t, 'drain downhill', 1);
  for (const [a, b] of [
    [pt(0.3, 0.38), pt(0.27, 0.58)],
    [pt(0.45, 0.42), pt(0.43, 0.58)],
  ] as [[number, number], [number, number]][])
    arrow(a[0], a[1], b[0], b[1], `rgba(255,217,201,${da})`, 3);
  const coast = [pt(0.11, 0.68), pt(0.25, 0.635), pt(0.38, 0.6), pt(0.52, 0.57), pt(0.58, 0.5), pt(0.66, 0.45), pt(0.75, 0.37), pt(0.92, 0.3)];
  dashed(coast, blush, 3, on(t, 'looks like a', 1));
  label('a “coastline”', ...pt(0.72, 0.5), on(t, 'looks like a', 1), 24, blush);
  const [fx, fy] = pt(0.35, 0.8);
  label('dark, flat plain', fx, Math.min(fy, 560), on(t, 'flat plain', 1), 26, ink, 'left', 'title');
}
function floatProbe(t: number, g: number) {
  backdrop(P.radarLakes, 0.38, 0.5, 0.5, 1.15 + 0.015 * t);
  const y0 = 470;
  c.fillStyle = grad(0, y0, 0, H - y0 + 40, ['#3b3c9a55', '#1e1f55bb']);
  c.fillRect(-40, y0, W + 80, H - y0 + 40);
  line([[-40, y0], [W + 40, y0]], '#c9b9dd66', 2);
  // Rings spreading out from the floating probe.
  for (let i = 0; i < 4; i++) {
    const p = (g * 0.35 + i / 4) % 1;
    c.strokeStyle = `rgba(201,185,221,${0.55 * (1 - p)})`;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(640, y0 + 6, 90 + 420 * p, 14 + 60 * p, 0, 0, tau);
    c.stroke();
  }
  probe(640, y0 - 6 + 5 * Math.sin(g * 1.6), 84, { tilt: 0.05 * Math.sin(g) });
  topScrim(240);
  label('built to float, in case it came down in a lake', 640, 170, ease(t, 0.3, 1.3), 28, ink, 'center', 'title');
  caption('floatProbe', t, 'Behind: Titan’s northern lakes in Cassini radar · NASA/JPL-Caltech/ASI · probe and liquid: schematic');
}
const dryPlain = photo('dryPlain', () => P.mercHi, 0.5, 0.6, 'Highlands, channels and the dark plain, reconstructed colour · ESA/NASA/JPL/Univ. Arizona', 1.1, 0.02, (t) => {
  label('but the plain was not a sea', 104, 150, ease(t, 0.3, 1.3), 30, ink, 'left', 'title');
  label('something had flowed here — not now', 104, 194, on(t, 'something had', 1), 24, blush);
});

// ── 14 The last kilometre ─────────────────────────────────────────────────
const lampOn = photo('lampOn', () => P.alt17, 0.5, 0.55, 'Huygens’ low-altitude view, reconstructed colour · ESA/NASA/JPL/Univ. Arizona · lamp: schematic', 1.06, 0.02, (t, g) => {
  const lamp = ease(t, 0.3, 0.5) * (t < 0.9 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 23)) : 1);
  probe(640, 190, 30, { chute: 1, canopy: 1.3, lamp, spin: g });
  lensGlow(640, 210, 80, '#fff4ea', 0.7 * lamp);
  altimeter(0.7, 1);
  label('700 m up', 1130, 150, 1, 30, ink, 'right', 'title');
  num('a 20 W lamp', 104, 150, t, '20watt', 30, 'left');
  label('to show the ground’s true colour', 104, 194, on(t, 'true colour', 1), 22, blush);
});
const finalApproach = photo('finalApproach', () => P.alt19, 0.5, 0.6, 'Huygens’ lowest descent view, reconstructed colour · ESA/NASA/JPL/Univ. Arizona', 1.04, 0.025, (t) => {
  num('sinking ≈ 5 m per second', 104, 150, t, 'five metres', 30, 'left');
  label('drifting gently sideways, almost no wind', 104, 194, on(t, 'drifting gently', 1), 22, blush);
  label('somewhere below: the stones from the start', 104, 560, ease(t, 4.5, 5.5), 26, ink, 'left', 'title');
  altimeter(0.2, 1);
});
function touchdown(t: number, g: number) {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  c.save();
  c.filter = 'blur(6px) brightness(0.45)';
  cover(P.alt17, 1.2 + 0.03 * t, 0.5, 0.8);
  c.restore();
  c.filter = 'none';
  label('time under parachutes', 640, 250, 1, 22, muted, 'center', 'caps');
  num('2 h 27 min 50 s', 640, 360, t, 'two hours', 80, 'center', 1, 'title', '2 h 27 min 50 s');
  label('touchdown · 11:38 UTC', 640, 440, ease(t, 0.3, 1.1), 30, ink, 'center', 'title');
}

// ── 15 Like damp sand ─────────────────────────────────────────────────────
function ground(y = 470) {
  c.fillStyle = grad(0, y, 0, H - y + 60, ['#873f40', '#63374a', '#2e1d2d']);
  c.fillRect(-40, y, W + 80, H - y + 60);
  for (let i = 0; i < 90; i++) dot(hash(i) * W, y + 8 + hash(i + 5) * (H - y), 1.5 + 2.5 * hash(i + 9), '#ffd9c922');
}
function impact(t: number, g: number) {
  backdrop(P.alt19, 0.45, 0.5, 0.35, 1.12 + 0.01 * t);
  ground(500);
  const u = (t % 3) / 3;
  const py = mix(240, 470, ease(u, 0, 0.5));
  probe(420, py, 42, { chute: 1, canopy: 1.3, spin: g });
  const by = mix(370, 488, ease(u, 0, 0.5) ** 2);
  sphere(900, by, 16, ['#fff4ea', '#c9b9dd', '#3b3c9a']);
  dashed([[870, 370], [870, 500]], '#ffd9c988', 2, 1);
  label('1 m', 850, 440, 1, 20, muted, 'right');
  label('≈ 4.5 m/s at landing', 104, 150, ease(t, 0.2, 0.8), 32, ink, 'left', 'title');
  label('like a ball dropped from a metre up', 1176, 300, on(t, 'speed of a ball', 1), 22, blush, 'right');
  schematic(1, 'schematic · behind: Huygens’ lowest descent view');
}
function penetrometer(t: number, g: number) {
  dusk(g, 0.5);
  // Cross-section: a thin stiff crust over softer, damp grains.
  const y0 = 330;
  c.fillStyle = grad(0, y0, 0, 400, ['#873f40', '#63374a', '#2e1d2d']);
  c.fillRect(-40, y0, W + 80, 460);
  c.fillStyle = '#c46d65';
  c.fillRect(-40, y0, W + 80, 18);
  for (let i = 0; i < 160; i++) dot(hash(i) * W, y0 + 24 + hash(i + 3) * 380, 2 + 2 * hash(i + 7), `rgba(255,217,201,${0.08 + 0.12 * hash(i + 11)})`);
  const d = ease(t, 1, 6) * 120;
  probe(640, y0 - 120 + d * 0.4, 60, {});
  c.fillStyle = grad(630, y0 - 40, 20, 0, ['#c9b9dd', '#fff4ea', '#63374a']);
  c.fillRect(632, y0 - 60 + d * 0.4, 16, 70 + d * 0.3);
  label('penetrometer: a sensor on its underside', 104, 150, ease(t, 0.3, 1.3), 24, ink);
  label('a brief, stiff jolt', 900, y0 + 10, on(t, 'brief stiff', 1), 24, blush, 'left', 'title');
  label('then softer material beneath', 900, y0 + 120, on(t, 'softer material', 1), 22, ink);
  label('behaving like damp sand', 900, y0 + 160, on(t, 'damp sand', 1), 22, blush);
  schematic(1, 'cross-section · schematic');
}
function digBounce(t: number, g: number) {
  hazeSky(g, 0.5);
  ground(470);
  const T = t;
  // Hole, bounce, slide 30–40 cm, wobble.
  const hole = ease(T, 0.2, 0.8),
    bounce = Math.sin(clamp((T - 0.8) / 1.6) * Math.PI) * 80,
    slide = ease(T, 2.4, 4.6) * 210,
    wob = T > 4.6 ? 0.12 * Math.sin((T - 4.6) * 6) * Math.exp(-(T - 4.6) * 0.5) : 0;
  c.fillStyle = '#1a1020';
  c.beginPath();
  c.ellipse(420, 470, 120 * hole, 30 * hole, 0, 0, Math.PI);
  c.fill();
  probe(420 + slide, 440 - bounce + 22 * hole * (T < 0.8 ? 1 : 0), 64, { tilt: wob });
  num('a hole ≈ 12 cm deep', 104, 150, t, '12 centimetres', 30, 'left');
  label('bounced out', 104, 196, on(t, 'bounced out', 1), 24, ink);
  num('slid 30–40 cm', 104, 242, t, '30', 24, 'left', 1, 'sans', '30–40 cm');
  label('wobbled for several seconds', 104, 288, on(t, 'wobbled', 1), 24, blush);
  schematic(1);
}
function dampSand(t: number, g: number) {
  dusk(g, 0.5);
  // Grains, darker (wetter) with depth.
  for (let i = 0; i < 420; i++) {
    const x = hash(i) * W,
      y = 200 + hash(i + 1) * 470,
      wet = (y - 200) / 470;
    sphere(x, y, 9 + 5 * hash(i + 2), [`rgba(255,225,207,${1 - wet * 0.6})`, mix(0, 1, wet) > 0.5 ? '#63374a' : '#c46d65', '#2e1d2d']);
  }
  c.fillStyle = grad(0, 200, 0, 470, ['#3b3c9a00', '#3b3c9a66']);
  c.fillRect(-40, 200, W + 80, 520);
  label('sand-sized grains, wetter with depth', 104, 150, ease(t, 0.3, 1.3), 30, ink, 'left', 'title');
  label('lab tests matched to the landing data', 104, 650, 1, 18, muted);
  schematic(1);
}

// ── 17 Stones of ice (the payoff) ─────────────────────────────────────────
type StoneCam = [number, number, number];
const camMix = (a: StoneCam, b: StoneCam, u: number): StoneCam => [mix(a[0], b[0], u), mix(a[1], b[1], u), a[2] * Math.pow(b[2] / a[2], u)];
// [centre x, centre y as fractions of the picture, screen px per picture px]
// Full-bleed throughout: the picture always fills the width (as at the cold open).
const FILL = 1280 / 903;
const CAM_FULL: StoneCam = [0.5, 0.66, FILL],
  CAM_WIDE: StoneCam = [0.5, 0.17, FILL],
  CAM_STONE: StoneCam = [0.373, 0.62, 1.9],
  CAM_PULL: StoneCam = [0.5, 0.66, FILL];
// The pale stone on the left (15 cm, 85 cm from the probe), traced on the picture.
const PALE_STONE: [number, number][] = [
  [90, 215], [110, 175], [170, 152], [260, 148], [350, 152], [415, 180], [435, 225], [405, 262], [330, 290], [230, 302], [150, 290], [100, 262],
].map(([x, y]) => [x / 903, (y + 919.5) / 1839]);
function stoneBack(img: HTMLCanvasElement, v: number) {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  // Graded extension: the same picture, blurred and darkened, fills the sides.
  c.save();
  c.filter = 'blur(28px) brightness(0.42)';
  cover(img, 1.25, 0.5, v);
  c.restore();
  c.filter = 'none';
}
function stonePhoto(img: HTMLCanvasElement, cam: StoneCam, a = 1) {
  const s = cam[2],
    w = img.width * s,
    h = img.height * s,
    u = Math.min(Math.max(cam[0], 640 / w), 1 - 640 / w),
    v = Math.min(Math.max(cam[1], 360 / h), 1 - 360 / h),
    x = 640 - u * w,
    y = 360 - v * h;
  c.save();
  c.globalAlpha *= a;
  c.drawImage(img, x, y, w, h);
  for (const [x0, dir] of [[x, 1], [x + w, -1]] as const) {
    if (x0 < -60 || x0 > W + 60) continue;
    const e = c.createLinearGradient(x0, 0, x0 + dir * 56, 0);
    e.addColorStop(0, '#0d0a1ee8');
    e.addColorStop(1, '#0d0a1e00');
    c.fillStyle = e;
    c.fillRect(Math.min(x0, x0 + dir * 56), -40, 56, H + 80);
  }
  c.restore();
  return (fu: number, fv: number) => [x + fu * w, y + fv * h] as [number, number];
}
/** Draws the traced outline of the pale stone, a fraction k of the way round. */
function traceStone(pt: (u: number, v: number) => [number, number], k: number, a: number, col = ink) {
  if (k <= 0 || a <= 0) return;
  const pts = PALE_STONE.map(([u, v]) => pt(u, v)),
    n = pts.length,
    m = Math.min(1, k) * n;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = col;
  c.lineWidth = 3.5;
  c.lineJoin = c.lineCap = 'round';
  c.shadowColor = '#0d0a1e';
  c.shadowBlur = 8;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= Math.ceil(m); i++) {
    const p0 = pts[i - 1],
      p1 = pts[i % n],
      f = Math.min(1, m - i + 1);
    c.lineTo(mix(p0[0], p1[0], f), mix(p0[1], p1[1], f));
  }
  c.stroke();
  c.restore();
}
const SURFACE_CAP = 'Titan’s surface, Huygens, 14 January 2005 · ESA/NASA/JPL/University of Arizona';
// Opens in the music-only hold at the end of chapter 15 (no caption, no words there) on the
// whole frame, as at the start; in 17 it holds two clear seconds, then eases to the horizon.
function stonesReturn(t: number) {
  const here = cue('then it looked') < 1e4,
    hold = here ? 2.4 : 99,
    cam = camMix(CAM_FULL, CAM_WIDE, ease(t, Math.max(hold, cue('rounded stones') + 0.6), Math.max(hold, cue('rounded stones') + 0.6) + 3.4));
  stoneBack(P.surface, cam[1]);
  const pt = stonePhoto(P.surface, cam);
  scrim(200);
  topScrim(230);
  if (here) caption('stonesReturn', t, SURFACE_CAP);
  label('the view from the start', 104, 150, on(t, 'the view you', 1) * (1 - on(t, 'rounded stones', 0.8)), 28, ink, 'left', 'title');
  label('rounded stones on darker, finer ground', 104, 150, on(t, 'rounded stones', 1), 28, ink, 'left', 'title');
  // The flat horizon, marked where it is said.
  const hz = on(t, 'flat horizon', 1);
  if (hz > 0) {
    const [hx0, hy] = pt(0.02, 0.135),
      [hx1] = pt(0.98, 0.135);
    dashed([[hx0, hy], [mix(hx0, hx1, hz), hy]], '#fff4eacc', 2, 1);
    label('a flat horizon', 1176, hy + 36, hz, 24, ink, 'right', 'title');
  }
}
function bigStone(t: number) {
  const cam = camMix(CAM_WIDE, CAM_STONE, ease(t, 0, 3.2));
  stoneBack(P.surface, cam[1]);
  const pt = stonePhoto(P.surface, cam);
  scrim(200);
  caption('bigStone', t, SURFACE_CAP);
  const said = Math.max(on(t, 'the pale stone', 1.6), on(t, 'pale stone', 1.6), ease(t, 1.0, 2.6));
  traceStone(pt, said, 1);
  const [x, y] = pt(0.5, 0.6);
  num('≈ 15 cm across', Math.max(x, 880), y - 40, t, 'fifteen centimetres', 32, 'left');
  num('≈ 85 cm from the probe', Math.max(x, 880), y + 4, t, 'eightyfive centimetres', 24, 'left', 1, 'sans');
}
// The same camera, the colour taken out: the stone stays exactly where it was.
function iceStones(t: number) {
  const cam = camMix(CAM_STONE, CAM_PULL, ease(t, 2.5, 12));
  stoneBack(P.stonesGrey, cam[1]);
  stonePhoto(P.stonesGrey, cam);
  const pt = stonePhoto(P.surface, cam, 1 - ease(t, 0, 1.0));
  traceStone(pt, 1, 1 - ease(t, 1.2, 2.6));
  scrim(200);
  topScrim(260);
  caption('iceStones', t, 'The same view without the added colour · ESA/NASA/JPL/University of Arizona');
  label('probably water ice, hard as rock at −180 °C', 104, 150, on(t, 'water ice', 1), 28, ink, 'left', 'title');
  label('rounded, like river pebbles', 104, 194, on(t, 'rounded the way', 1), 24, blush);
  label('worn smooth by tumbling in a flowing liquid', 104, 232, on(t, 'tumbling', 1), 22, ink);
}
const riverbed = photo('riverbed', () => P.pano, 0.48, 0.5, 'Huygens panorama from 7 to 0.5 km, ground track in white, X = landing · ESA/NASA/JPL/Univ. Arizona', 1.35, 0.02, (t, g, z) => {
  const [x, y] = coverPt(P.pano, z, 0.48, 0.5, 0.452, 0.495);
  ringAt(x, y, 46, ease(t, 0.6, 1.6));
  label('landing site', x, y - 70, ease(t, 0.8, 1.8), 24, ink, 'center', 'title');
  label('what looks like a dry riverbed', 104, 150, ease(t, 0.3, 1.3), 30, blush, 'left', 'title');
});

// ── 18 Damp with methane ──────────────────────────────────────────────────
const notDry = photo('notDry', () => P.surfaceRaw, 0.5, 0.45, 'Titan’s surface as recorded · ESA/NASA/JPL/University of Arizona', 1.1, 0.02, (t) => {
  topScrim();
  label('but the ground was not quite dry', 104, 150, ease(t, 0.3, 1.3), 30, ink, 'left', 'title');
  label('Huygens had landed warm', 104, 194, on(t, 'landed warm', 1), 24, blush);
});
function methaneJump(t: number, g: number) {
  hazeSky(g, 0.5);
  ground(480);
  probe(560, 440, 70, {});
  // Warmth soaking into the soil, methane rising.
  lensGlow(560, 520, 200, '#f0878f', 0.35);
  for (let i = 0; i < 18; i++) {
    const p = (t * 0.25 + hash(i)) % 1,
      x = 460 + 200 * hash(i * 3) + 20 * Math.sin(p * 6 + i);
    dot(x, 500 - 300 * p, 5, `rgba(255,241,234,${0.6 * Math.sin(p * Math.PI)})`);
  }
  // Gauge: methane +40 %.
  const v = on(t, 'jump by', 1.6);
  c.fillStyle = '#0d0a1e99';
  c.fillRect(980, 180, 80, 340);
  c.fillStyle = grad(0, 180, 0, 340, ['#fff4ea', '#e8a274', '#873f40']);
  const h = 200 * (1 + 0.4 * v);
  c.fillRect(980, 520 - h, 80, h);
  line([[970, 320], [1070, 320]], '#ffd9c999', 2);
  label('before', 960, 326, 1, 18, muted, 'right');
  label('methane in the air', 1020, 560, 1, 20, muted, 'center');
  num('+ ≈ 40 %', 1020, 150, t, '40', 34, 'center');
  label('gas analyser sniffing the air', 104, 150, ease(t, 0.3, 1.3), 24, ink);
  label('cooking methane out of the soil', 104, 196, on(t, 'cooking methane', 1), 24, blush);
  schematic(1);
}
function coldGauge(t: number, g: number) {
  backdrop(P.stonesGrey, 0.7, 0.5, 0.62, 1.05 + 0.01 * t);
  // A thermometer with Earth references.
  const Y = (cdeg: number) => 560 - ((cdeg + 200) / 260) * 420;
  c.fillStyle = '#1a1428';
  c.beginPath();
  c.roundRect(600, 120, 80, 470, 40);
  c.fill();
  const v = ease(t, 0.2, 2.2);
  c.fillStyle = grad(0, 560, 0, -440, ['#3b3c9a', '#a99cf0']);
  c.fillRect(620, mix(560, Y(-179.5), v), 40, mix(0, 560 - Y(-179.5), v));
  sphere(640, 590, 48, ['#ddd2ff', '#6d5fc4', '#1e1f55']);
  for (const [d, n] of [
    [20, 'room temperature'],
    [-89, 'coldest ever measured on Earth'],
  ] as [number, string][]) {
    line([[690, Y(d)], [730, Y(d)]], '#ffd9c988', 2);
    label(n + ` (${d} °C)`, 744, Y(d) + 7, 1, 20, muted);
  }
  num('−179.5 °C', 744, Y(-179.5) + 12, t, '179', 40, 'left');
  label('at the landing site', 744, Y(-179.5) + 50, on(t, '179', 1), 20, muted);
  schematic(1, 'gauge: schematic · behind: the landing site');
}
const floodplain = photo('floodplain', () => P.landing, 0.62, 0.62, 'Landing site (red dot) in a Huygens descent mosaic · ESA/NASA/JPL/Univ. Arizona', 1.5, 0.02, (t, g, z) => {
  const [x, y] = coverPt(P.landing, z, 0.62, 0.62, 0.69, 0.64);
  ringAt(x, y, 60, ease(t, 0.5, 1.5));
  label('a damp floodplain', 104, 150, ease(t, 0.3, 1.3), 34, ink, 'left', 'title');
  label('where liquid methane flowed, and soaked in', 104, 196, on(t, 'soaked in', 1), 22, blush);
});

// ── 19 Seventy-two minutes ────────────────────────────────────────────────
function cassiniListens(t: number, g: number) {
  dusk(g, 0.4);
  stars(g, 140, 10, 2);
  // Titan's curve along the bottom; Cassini passes overhead and sets.
  c.save();
  titanDisc(640, 1620, 1100);
  c.restore();
  probe(640, 528, 14, {});
  const u = ease(t, 0, 8.5),
    ang = mix(-0.9, 0.95, u);
  const cx = 640 + 1330 * Math.sin(ang),
    cy = 1620 - 1330 * Math.cos(ang);
  const up = cy < 520;
  if (up) dashed([[640, 520], [cx, cy]], '#ffd9c999', 2, 1);
  cassini(cx, cy, 22, ang);
  label('72 minutes of data from the surface', 104, 150, on(t, '72 minutes', 0.6), 30, ink, 'left', 'title');
  label('until Cassini sank below Titan’s horizon', 104, 194, on(t, 'sank below', 1), 22, blush);
  label('then it turned to Earth and sent it all home', 104, 236, on(t, 'turned toward', 1), 22, ink);
  schematic(1, 'not to scale · schematic');
}
function stillTalking(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 140, 2, 2);
  globe('earth', 300, 420, 170, { lon: 2.6 + g * 0.01, lat: 0.25 });
  dish(300, 230, 60, -0.4);
  const p = (t * 0.3) % 1;
  dashed([[1160, 140], [380, 270]], '#ffd9c955', 2, 1, [3, 9]);
  lensGlow(mix(1160, 380, p), mix(140, 270, p), 26, '#ffd9c9', 0.6);
  label('Huygens was still talking', 1176, 400, ease(t, 0.3, 1.3), 30, ink, 'right', 'title');
  // Hours after landing: Cassini's 72 minutes, Earth's > 3 hours.
  const X = (h: number) => mix(600, 1150, h / 3.6),
    u = ease(t, 0.5, 4);
  line([[X(0), 600], [X(3.6), 600]], '#ffd9c944', 2);
  for (let h = 0; h <= 3; h++) {
    line([[X(h), 592], [X(h), 608]], '#ffd9c999', 2);
    label(h + ' h', X(h), 636, 1, 18, muted, 'center');
  }
  c.fillStyle = '#a99cf0';
  c.fillRect(X(0), 470, (X(1.2) - X(0)) * ease(t, 0.3, 1.5), 18);
  label('Cassini: 72 min', X(0), 462, ease(t, 0.5, 1.5), 20, lilac);
  const e = on(t, 'more than three', 2.4);
  c.fillStyle = grad(X(0), 0, X(3.5) - X(0), 0, ['#f0878f', '#f0878f', '#f0878f00']);
  c.fillRect(X(0), 530, (X(3.5) - X(0)) * Math.max(u * 0.3, e), 18);
  label('radio telescopes on Earth: more than 3 hours', X(0), 522, e, 22, blush);
  schematic(1, 'not to scale · schematic');
}
const silent = photo('silent', () => P.ringLight, 0.5, 0.5, 'Titan’s night side, ringed by sunlit haze · Cassini, NASA/JPL/SSI', 1.2, 0.02, (t) => {
  label('Parkes stopped recording: the signal was still there', 260, 150, ease(t, 0.3, 1.3), 24, ink);
  num('batteries out ≈ 20 minutes later', 260, 194, t, '20', 24, 'left', 1, 'sans');
  label('silent ever since', 640, 560, on(t, 'silent ever', 1), 40, blush, 'center', 'title');
});

// ── 20 The view from ten kilometres (re-hook) ─────────────────────────────
const mercView = photo('mercView', () => P.merc, 0.5, 0.45, 'Titan from about 10 km up, stitched from Huygens images, reconstructed colour · ESA/NASA/JPL/Univ. Arizona', 1.02, 0.018, (t, g, z) => {
  const [hx, hy] = coverPt(P.merc, z, 0.5, 0.45, 0.43, 0.26),
    [px, py] = coverPt(P.merc, z, 0.5, 0.45, 0.5, 0.78);
  num('≈ 10 km up', 104, 150, t, 'ten kilometres', 32, 'left');
  ringAt(hx, hy, 130, on(t, 'hills scored', 1));
  label('hills scored with channels', hx, hy - 150, on(t, 'hills scored', 1), 24, ink, 'center', 'title');
  label('dark plain: it would land down here', px, Math.min(py, 572), on(t, 'a dark', 1), 24, blush, 'center', 'title');
});
const mercGaps = photo('mercGaps', () => P.mosaic1, 0.47, 0.5, 'Huygens descent mosaic: black = no picture · ESA/NASA/JPL/Univ. Arizona', 1.6, 0.02, (t, g, z) => {
  const [x, y] = coverPt(P.mosaic1, z, 0.47, 0.5, 0.44, 0.46);
  ringAt(x, y, 170, ease(t, 0.4, 1.4), coral);
  topScrim(240);
  label('half the pictures were lost', 104, 150, ease(t, 0.3, 1.3), 28, ink, 'left', 'title');
  label('black: no picture here (illustrative of what was lost)', 104, 192, ease(t, 0.8, 1.8), 22, blush);
});
const bigQuestion = photo('bigQuestion', () => P.mercHi, 0.45, 0.55, 'Channels in Titan’s highlands, reconstructed colour · ESA/NASA/JPL/Univ. Arizona', 1.2, 0.03, (t) => {
  label('carved by liquid that falls from the sky', 104, 150, on(t, 'carved by', 1), 26, ink, 'left', 'title');
  chip('Where does it fall?', 120, 520, on(t, 'where does it', 0.6), 30, blush);
  chip('Where does it all go?', 560, 600, on(t, 'and where does', 0.6), 30, blush);
});

// ── 21 Rain on a desert ───────────────────────────────────────────────────
function rainCycle(t: number, g: number) {
  hazeSky(g, 0.35);
  ground(560);
  // Methane evaporates, clouds form, rain falls.
  for (let i = 0; i < 16; i++) {
    const p = (t * 0.3 + hash(i)) % 1,
      x = 160 + 380 * hash(i * 5);
    dot(x, 550 - 320 * p, 5, `rgba(255,241,234,${0.6 * Math.sin(p * Math.PI)})`);
  }
  const cl = on(t, 'forms clouds', 1);
  c.save();
  c.globalAlpha *= cl;
  for (let k = 0; k < 7; k++) sphere(700 + k * 55, 210 + 18 * Math.sin(k * 2), 60 + 10 * hash(k), ['#fff4ea', '#e8d6cc', '#c46d65', '#63374a']);
  c.restore();
  const rain = on(t, 'falls as rain', 1);
  for (let i = 0; i < 40; i++) {
    const p = (t * 0.8 + hash(i + 40)) % 1,
      x = 700 + 330 * hash(i * 7);
    line([[x, 270 + 280 * p], [x - 4, 290 + 280 * p]], `rgba(169,156,240,${0.8 * rain})`, 2.5);
  }
  label('methane plays the part of water', 104, 150, ease(t, 0.3, 1.3), 30, ink, 'left', 'title');
  label('evaporates', 200, 300, on(t, 'it evaporates', 1), 22, blush);
  num('air near the ground ≈ half saturated', 104, 650, t, 'half', 22, 'left', 1, 'sans');
  schematic(1);
}
const tropicsDry = photo('tropicsDry', () => P.globes, 0.5, 0.5, 'Titan in infrared, 13 years of Cassini VIMS data · NASA/JPL-Caltech/Univ. Arizona/Univ. Idaho', 1.02, 0.015, (t) => {
  topScrim();
  label('the tropics, where Huygens landed: mostly dry', 104, 150, ease(t, 0.3, 1.3), 26, ink, 'left', 'title');
  label('rain there is rare', 104, 194, on(t, 'rain there', 1), 24, blush);
});
// The strip is wide: pan across its panels instead of pushing.
// PIA12818 panels in the strip (fractions of its width): before, after, and two later dates.
const DELUGE: [number, number][] = [
  [0, 0.2473],
  [0.2543, 0.5011],
  [0.508, 0.755],
  [0.7617, 1],
];
function delugePanel(k: number, z: number) {
  const img = P.deluge,
    [u0, u1] = DELUGE[k],
    sw = (u1 - u0) * img.width,
    sh = img.height,
    sc = Math.max((W + 80) / sw, (H + 80) / sh) * z,
    w = sw * sc,
    h = sh * sc;
  c.drawImage(img, u0 * img.width, 0, sw, sh, 640 - w / 2, 360 - h / 2, w, h);
}
const delugePan = (t: number, g: number) => {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.04 + 0.012 * t,
    wipe = on(t, 'turned dark', 1.4);
  delugePanel(0, z);
  if (wipe > 0) {
    const xw = -40 + (W + 80) * wipe;
    c.save();
    c.beginPath();
    c.rect(-40, -40, xw + 40, H + 80);
    c.clip();
    delugePanel(1, z);
    c.restore();
    if (wipe < 1) line([[xw, -40], [xw, H + 40]], '#fff4eacc', 3);
  }
  scrim(300);
  topScrim(240);
  caption('delugeShot', t, 'Titan’s equator before and after a storm, 2010 · Cassini, NASA/JPL/SSI');
  label('late September 2010: a huge storm cloud', 104, 140, ease(t, 0.3, 1.3), 26, ink, 'left', 'title');
  label('before', 1176, 140, ease(t, 0.3, 1.3) * (1 - wipe), 24, muted, 'right', 'title');
  label('after', 1176, 140, wipe, 24, blush, 'right', 'title');
  num('> 500,000 km² of ground turned dark', 104, 548, t, 'half a million', 28, 'left', 1, 'sans', '> 500,000 km²');
  label('as if wet', 104, 590, on(t, 'as if wet', 1), 24, blush);
};
const fadeBack = photo('fadeBack', () => P.adiri, 0.5, 0.5, 'Darkened ground near Adiri, then fading · Cassini, NASA/JPL/SSI', 1.4, 0.02, (t) => {
  label('over the following months, most of it faded back', 104, 150, ease(t, 0.2, 1.0), 24, ink);
});

// ── 22 Seas at the top of the world ───────────────────────────────────────
const northSeas = photo('northSeas', () => P.lakes, 0.45, 0.4, 'Titan’s north polar lakes and seas · Cassini’s last distant flyby, 2017 · NASA/JPL-Caltech/SSI', 1.04, 0.02, (t) => {
  label('near the poles, mostly in the north', 104, 150, on(t, 'near the poles', 1), 28, ink, 'left', 'title');
});
const seasRadar = photo('seasRadar', () => P.radarLakes, 0.5, 0.5, 'Lakes in Cassini radar, dark = smooth liquid · NASA/JPL', 1.1, 0.02, (t) => {
  label('lakes and seas of liquid methane and ethane', 104, 150, ease(t, 0.3, 1.3), 26, ink, 'left', 'title');
  label('bays, islands and rivers', 104, 194, on(t, 'with bays', 1), 24, blush);
});
const krakenSize = photo('krakenSize', () => P.kraken, 0.5, 0.45, 'Kraken Mare and Ligeia Mare, near infrared, Feb 2017 · Cassini, NASA/JPL-Caltech/SSI', 1.06, 0.02, (t) => {
  label('Kraken Mare', 104, 150, ease(t, 0.3, 1.3), 34, ink, 'left', 'title');
  num('≈ 400,000 km²', 104, 200, t, '400000', 32, 'left', 1, 'title', '≈ 400,000 km²');
  label('about the size of the Caspian Sea', 104, 244, on(t, 'caspian', 1), 24, blush);
});
const ligeiaDepth = photo('ligeiaDepth', () => P.ligeia, 0.5, 0.5, 'Ligeia Mare in Cassini radar, false colour · NASA/JPL-Caltech/ASI/Cornell', 1.06, 0.02, (t) => {
  topScrim();
  label('Ligeia Mare', 104, 150, ease(t, 0.3, 1.3), 30, ink, 'left', 'title');
  num('≈ 160 m deep in places', 104, 196, t, '160', 30, 'left');
  label('so clear that radar reached the seabed', 104, 240, on(t, 'so clear', 1), 22, blush);
});
function ligeiaEcho(t: number, g: number) {
  dusk(g, 0.45);
  const top = 300,
    depth = (x: number) => top + 260 * Math.sin(clamp((x - 120) / 1040) * Math.PI) ** 0.7;
  // Seabed and liquid, in cross-section.
  c.fillStyle = grad(0, top, 0, 280, ['#3b3c9a99', '#1e1f55dd']);
  c.beginPath();
  c.moveTo(-40, top);
  for (let x = -40; x <= W + 40; x += 10) c.lineTo(x, depth(x));
  c.lineTo(W + 40, top);
  c.fill();
  c.fillStyle = grad(0, top, 0, 420, ['#63374a', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, H + 40);
  for (let x = -40; x <= W + 40; x += 10) c.lineTo(x, depth(x));
  c.lineTo(W + 40, H + 40);
  c.fill();
  line([[-40, top], [W + 40, top]], '#ddd2ff', 3);
  const RX = 900;
  cassini(RX, 150, 26, 0);
  // A radar pulse down to the seabed, and its echo back up.
  const bed = depth(RX),
    p = (t * 0.45) % 1,
    down = p < 0.5,
    q = down ? p * 2 : (p - 0.5) * 2,
    y = down ? mix(180, bed, q) : mix(bed, 180, q);
  lensGlow(RX, y, 40, down ? '#ffd9c9' : '#a99cf0', 0.8);
  dashed([[RX, 180], [RX, bed]], '#ffd9c955', 2, 1);
  lensGlow(RX, bed, 60, '#a99cf0', 0.5 * on(t, 'reached the seabed', 1));
  arrow(RX + 60, top + 6, RX + 60, bed - 6, '#fff4ea', 2);
  arrow(RX + 60, bed - 6, RX + 60, top + 6, '#fff4ea', 2);
  label('≈ 160 m', RX + 80, (top + bed) / 2 + 8, 1, 30, ink, 'left', 'title');
  label('liquid methane and ethane, clear enough for radar', 104, 150, ease(t, 0.3, 1.3), 24, ink);
  label('an echo from the seabed', 104, 196, on(t, 'reached the seabed', 1), 24, blush);
  label('Cassini radar', RX + 40, 160, 1, 20, muted);
  schematic(1, 'cross-section · not to scale · schematic');
}
function openLiquid(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 140, 13, 2);
  globe('earth', 400, 380, 170, { lon: 3.1 + g * 0.01, lat: 0.3 });
  c.save();
  c.beginPath();
  c.arc(880, 380, 170, 0, tau);
  c.clip();
  c.drawImage(P.vims, 880 - 170 / 0.47, 380 - 170 / 0.47, 340 / 0.47, 340 / 0.47);
  c.restore();
  label('Earth', 400, 610, 1, 26, ink, 'center', 'title');
  label('Titan', 880, 610, 1, 26, ink, 'center', 'title');
  label('the only two worlds known to have open liquid on the surface', 640, 150, ease(t, 0.2, 1.2), 24, blush, 'center');
  label('Titan: Cassini VIMS, NASA/JPL/Univ. Arizona · Earth: rendered', 640, 660, 1, 16, muted, 'center');
}

// ── 23 Sand that fell from the sky ────────────────────────────────────────
const duneRadar = photo('duneRadar', () => P.dunes, 0.5, 0.5, 'Dunes of the Shangri-La sand sea, Cassini radar · NASA/JPL-Caltech/ASI', 1.2, 0.02, (t) => {
  label('dark streaks, hundreds of kilometres long', 104, 150, on(t, 'dark streaks', 1), 26, ink, 'left', 'title');
});
function duneProfile(t: number, g: number) {
  backdrop(P.dunes, 0.42, 0.5, 0.5, 1.3 + 0.012 * t);
  const base = 600,
    u = ease(t, 0.2, 2),
    crest = (x: number) => base - 230 * u * Math.max(0, Math.sin((x / W) * Math.PI * 2.5)) ** 1.6;
  c.fillStyle = grad(0, 330, 0, 300, ['#c46d65ee', '#63374aee', '#2e1d2df4']);
  c.beginPath();
  c.moveTo(-40, base);
  for (let x = -40; x <= W + 40; x += 8) c.lineTo(x, crest(x));
  c.lineTo(W + 40, H + 40);
  c.lineTo(-40, H + 40);
  c.fill();
  // Grains blown off each crest, downwind.
  for (let i = 0; i < 90; i++) {
    const k = i % 3,
      cx = ((k * 2 + 0.5) / 5) * W,
      p = (t * 0.35 + hash(i * 9)) % 1,
      x = cx + 260 * p,
      y = crest(cx) + 30 * p * p - 14 * hash(i) + 8;
    dot(x, y, 2 + 1.5 * hash(i + 2), `rgba(232,162,116,${0.8 * u * (1 - p)})`);
  }
  arrow(300, base, 300, base - 222 * u, '#fff4ea', 2);
  arrow(300, base - 222 * u, 300, base, '#fff4ea', 2);
  num('≈ 100 m high', 320, base - 120, t, '100 metres', 30, 'left');
  topScrim(220);
  label('dunes covering more than a tenth of Titan', 104, 150, on(t, 'covering more', 1), 26, ink, 'left', 'title');
  label('behind: the same dunes in Cassini radar', 104, 190, ease(t, 0.5, 1.5), 20, muted);
  schematic(1, 'profile · schematic');
}
function organicSand(t: number, g: number) {
  backdrop(P.movie, 0.45, 0.5, 0.3, 1.1 + 0.012 * t);
  ground(540);
  // Haze grains drift down and pile into ridges.
  for (let i = 0; i < 160; i++) {
    const p = (t * 0.12 + hash(i)) % 1,
      x = hash(i * 3) * W + 60 * Math.sin(p * 5 + i),
      y = 80 + 450 * p;
    dot(x, y, 3 + 2 * hash(i + 1), `rgba(232,162,116,${0.8 * Math.sin(p * Math.PI)})`);
  }
  const r = on(t, 'blown into', 2);
  c.fillStyle = '#873f40';
  for (let k = 0; k < 5; k++) {
    c.beginPath();
    c.ellipse(140 + k * 250, 545, 110 * r, 26 * r, 0, Math.PI, tau);
    c.fill();
  }
  label('not rock: organic grains', 104, 150, on(t, 'not made of', 1), 30, ink, 'left', 'title');
  label('made from the same molecules as the haze above', 104, 194, on(t, 'the same molecules', 1), 22, blush);
  label('blown into ridges by the wind', 104, 236, on(t, 'blown into', 1), 22, ink);
  schematic(1, 'grains: schematic · behind: Huygens view through the haze');
}
// Titan map: x = 0.5 is 180° W, west longitude increases to the left.
const mapPt = (z: number, fx: number, fy: number, lonW: number, lat: number) => coverPt(P.map, z, fx, fy, 0.5 - (lonW - 180) / 360, 0.5 - lat / 180);
const shangriMap = photo('shangriMap', () => P.map, 0.47, 0.55, 'Titan’s surface in near infrared, 13 years of Cassini images · NASA/JPL-Caltech/SSI', 2.0, 0.02, (t, g, z) => {
  const [x, y] = mapPt(z, 0.47, 0.55, 192.3, -10.6);
  ringAt(x, y, 26, ease(t, 0.5, 1.5), blush);
  label('Huygens', x - 20, y + 60, ease(t, 0.6, 1.6), 24, ink, 'right', 'title');
  const [sx, sy] = mapPt(z, 0.47, 0.55, 160, -8);
  label('Shangri-La sand sea', sx + 20, sy + 110, on(t, 'shangrila', 1), 26, blush, 'left', 'title');
  label('begins right beside the landing site', 104, 150, on(t, 'begins right', 1), 24, ink);
});

// ── 24 An ocean, or slush? ────────────────────────────────────────────────
const tidalFlex = photo('tidalFlex', () => P.titanDione, 0.5, 0.5, 'Titan, Dione and Saturn’s rings · Cassini, 2011 · NASA/JPL-Caltech/SSI', 1.12, 0.02, (t) => {
  topScrim(260);
  label('2012: Titan flexes as it orbits Saturn', 104, 150, on(t, 'in 2012', 1), 26, ink, 'left', 'title');
  label('more than a solid moon should', 104, 194, on(t, 'more than a', 1), 22, blush);
});
function interior(x: number, y: number, r: number, slush: number, g: number, cut = 1) {
  // Layers: ice shell, (ocean | slush), high-pressure ice, rocky core.
  sphere(x, y, r, ['#ffe1cf', '#e8a274', '#873f40', '#2e1d2d']);
  c.save();
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, r + 2, -Math.PI / 2, -Math.PI / 2 + cut * Math.PI * 0.55);
  c.closePath();
  c.clip();
  c.fillStyle = '#c9b9dd';
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.fillStyle = slush > 0.5 ? '#8d7aa8' : '#3b3c9a';
  c.beginPath();
  c.arc(x, y, r * 0.85, 0, tau);
  c.fill();
  c.fillStyle = '#a99cf0';
  c.beginPath();
  c.arc(x, y, r * 0.7 + 30 * slush, 0, tau);
  c.fill();
  c.fillStyle = grad(x, y - r * 0.5, 0, r, ['#c46d65', '#63374a', '#2e1d2d']);
  c.beginPath();
  c.arc(x, y, r * 0.5, 0, tau);
  c.fill();
  if (slush > 0.01) {
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + 0.1 + hash(i) * 1.5,
        rr = r * (0.53 + 0.08 * hash(i + 4));
      dot(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 6 * slush, '#3b3c9a');
    }
  }
  c.restore();
}
function oceanModel(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 100, 14, 1);
  interior(560, 380, 250, 0, g, ease(t, 0.2, 1.4));
  label('ice shell', 840, 190, ease(t, 1, 2), 22, ink);
  label('a global ocean?', 840, 270, ease(t, 1.4, 2.4), 28, blush, 'left', 'title');
  label('high-pressure ice', 840, 350, ease(t, 1.8, 2.8), 22, muted);
  label('rocky core', 840, 420, ease(t, 2.2, 3.2), 22, muted);
  schematic(1, 'cross-section · schematic');
}
function petricca(t: number, g: number) {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 120, 15, 1);
  // Titan itself (Cassini VIMS), with the ten flybys whose tracking was re-analysed.
  const R0 = 190 * (1 + 0.01 * t),
    D = R0 * 2.04;
  lensGlow(820, 420, R0 * 1.5, '#6d5fc4', 0.3);
  c.drawImage(P.vims, 820 - D / 2, 420 - D / 2, D, D);
  dashed(path((u) => [820 + 400 * Math.cos(u * tau), 420 + 120 * Math.sin(u * tau)], 90), '#ddd2ff55', 2, 1);
  for (let i = 0; i < 10; i++) {
    const a = ease(t, 1 + i * 0.25, 1.6 + i * 0.25),
      th = Math.PI * (1 - i / 9),
      x = 820 + 400 * Math.cos(th),
      y = 420 + 120 * Math.sin(th);
    c.save();
    c.globalAlpha *= a;
    lensGlow(x, y, 26, '#ffd9c9', 0.6);
    dot(x, y, 6, '#fff4ea');
    c.restore();
    if (i === 0 || i === 9) label('flyby ' + (i + 1), x, y + 36, a, 18, muted, 'center');
  }
  label('December 2025', 104, 160, ease(t, 0.2, 1.2), 44, ink, 'left', 'title');
  label('a new analysis of the same Cassini tracking data', 104, 210, ease(t, 0.6, 1.6), 24, blush);
  label('Flavio Petricca, NASA Jet Propulsion Laboratory · Nature', 104, 250, on(t, 'flavio', 1), 22, muted);
  label('measured the timing', 104, 330, on(t, 'measured the timing', 1), 30, ink, 'left', 'title');
  caption('petricca', t, 'Titan in infrared · Cassini VIMS, NASA/JPL-Caltech/Univ. Arizona/Univ. Idaho · flybys: schematic');
}
const sgc = document.createElement('canvas'),
  sgx = sgc.getContext('2d', { willReadFrequently: true })!;
const duskRamp = ['#0d0a1e', '#1e1f55', '#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffe1cf'].map(hex);
function saturnRinged(x: number, y: number, r: number, lat = 0.14) {
  const w = Math.ceil(5 * r),
    h = Math.ceil(2.4 * r);
  sgc.width = w;
  sgc.height = h;
  drawPlanet(sgx, { body: 'saturn', center: [w / 2, h / 2], radius: r, latitude: lat, light: [-0.75, 0.3, 0.6], ambient: 0.03 });
  const d = sgx.getImageData(0, 0, w, h),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const f = clamp((((0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2]) / 255) ** 0.8) * 1.15) * 6,
      k = Math.min(5, Math.floor(f)),
      u = f - k;
    for (let j = 0; j < 3; j++) p[i + j] = duskRamp[k][j] + (duskRamp[k + 1][j] - duskRamp[k][j]) * u;
  }
  sgx.putImageData(d, 0, 0);
  lensGlow(x, y, r * 1.5, '#6d5fc4', 0.28);
  c.drawImage(sgc, x - w / 2, y - h / 2);
}
function bulgeLag(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 100, 16, 1);
  saturnRinged(300, 380, 100, 0.14);
  const lag = 0.32 * on(t, 'lags about', 2);
  const tx = 820,
    ty = 380;
  c.save();
  c.translate(tx, ty);
  c.rotate(lag);
  c.scale(1.18, 0.9);
  titanDisc(0, 0, 170);
  c.restore();
  dashed([[560, 380], [1160, 380]], '#ddd2ff99', 2, 1);
  label('toward Saturn', 580, 360, 1, 19, lilac);
  const a = on(t, 'lags about', 1);
  dashed([[tx - Math.cos(lag) * 330, ty - Math.sin(lag) * 330], [tx + Math.cos(lag) * 330, ty + Math.sin(lag) * 330]], '#f0878f', 3, a);
  num('bulge lags ≈ 15 hours behind', 1176, 196, t, '15 hours', 28, 'right');
  label('the interior is losing a lot of energy as heat', 1176, 620, on(t, 'losing a lot', 1), 22, blush, 'right');
  lensGlow(tx, ty, 120, '#f0878f', 0.5 * on(t, 'as heat', 1));
  schematic(1, 'exaggerated · schematic');
}
function slush(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 100, 17, 1);
  interior(470, 380, 250, ease(t, 1.2, 3.5), g, 1);
  label('an open ocean would not do that', 780, 170, ease(t, 0.2, 1.2), 24, ink);
  label('slush instead', 780, 260, on(t, 'slush instead', 1), 34, blush, 'left', 'title');
  label('pockets of meltwater', 780, 310, on(t, 'pockets of', 1), 22, ink);
  label('near the rocky core', 780, 342, on(t, 'pockets of', 1), 22, ink);
  chip('still disputed', 780, 520, on(t, 'still disputed', 0.6), 30, coral);
  schematic(1, 'cross-section · schematic');
}

// ── 25 A signal no one can name ───────────────────────────────────────────
function molecule(x: number, y: number, s: number, atoms: [number, number, string, number][], bonds: [number, number][]) {
  bonds.forEach(([a, b]) => line([[x + atoms[a][0] * s, y + atoms[a][1] * s], [x + atoms[b][0] * s, y + atoms[b][1] * s]], '#ffd9c999', 4));
  atoms.forEach(([ax, ay, col, r]) => sphere(x + ax * s, y + ay * s, r * s, ['#fff4ea', col, '#2e1d2d']));
}
function hcnCrystal(t: number, g: number) {
  dusk(g, 0.5);
  // A lattice of hydrogen cyanide; methane and ethane slip into it.
  const take = on(t, 'can take methane', 3);
  c.save();
  c.translate(640, 352);
  c.scale(1.18, 1.18);
  c.translate(-640, -395);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const x = 300 + i * 130 + (j % 2) * 65,
        y = 230 + j * 110;
      const hole = (i + j) % 3 === 1;
      if (hole) {
        if (take > 0.01) {
          c.save();
          c.globalAlpha *= take;
          molecule(x, y - 40 * (1 - take), 1, [[0, 0, '#a99cf0', 15], [14, -10, '#fff4ea', 7], [-14, -10, '#fff4ea', 7], [0, 16, '#fff4ea', 7]], [[0, 1], [0, 2], [0, 3]]);
          c.restore();
        }
        continue;
      }
      molecule(x, y, 1, [[-24, 0, '#fff4ea', 7], [-6, 0, '#e8a274', 13], [18, 0, '#6d5fc4', 13]], [[0, 1], [1, 2]]);
    }
  c.restore();
  label('2025 · Chalmers University and NASA, in the lab', 104, 150, ease(t, 0.3, 1.3), 24, ink);
  label('frozen hydrogen cyanide takes in methane and ethane', 104, 650, on(t, 'frozen hydrogen', 1), 22, blush);
  chip('“like dissolves like” — broken', 760, 150, on(t, 'like dissolves', 0.8), 22, coral);
  schematic(1, 'molecules · schematic');
}
function webbDip(t: number, g: number) {
  dusk(g, 0.4);
  // Published Webb spectra (Bézard, Lellouch et al. 2026, A&A 711, A294), cropped to a
  // common 4.95–5.20 µm range, recoloured for a dark frame, with one guide at 5.11 µm.
  const L0 = 4.95,
    L1 = 5.2,
    X0 = 190,
    X1 = 1090,
    lx = (l: number) => mix(X0, X1, (l - L0) / (L1 - L0));
  const pl = on(t, 'the same dip', 1.2);
  const tTop = 200,
    tBot = mix(540, 380, pl),
    pTop = 396,
    pBot = 560;
  // Source plot boxes in the figures' own pixels: x(λ) and the y extent of the axes.
  const panel = (img: HTMLCanvasElement, x: (l: number) => number, y0: number, y1: number, top: number, bot: number, legend: [number, number, number, number]) => {
    const sx = x(L0),
      sw = x(L1) - sx;
    c.drawImage(img, sx, y0, sw, y1 - y0, X0, top, X1 - X0, bot - top);
    const [a, b, cc, d] = legend,
      mx = (v: number) => X0 + ((v - sx) / sw) * (X1 - X0),
      my = (v: number) => top + ((v - y0) / (y1 - y0)) * (bot - top);
    c.fillStyle = '#0d0a1e';
    c.fillRect(mx(a), my(b), mx(cc) - mx(a), my(d) - my(b));
    c.strokeStyle = '#ffd9c955';
    c.lineWidth = 2;
    c.strokeRect(X0, top, X1 - X0, bot - top);
  };
  panel(P.bezardTitan, (l) => 259 + (l - 4.9) * 3100, 12, 738, tTop, tBot, [860, 18, 1190, 122]);
  label('Titan · Webb NIRSpec and MIRI', X0 + 14, tTop + 26, 1, 18, muted);
  if (pl > 0.01) {
    c.save();
    c.globalAlpha *= pl;
    panel(P.bezardPluto, (l) => 161 + (l - 4.95) * 2515, 10, 718, pTop, pBot, [860, 18, 1160, 100]);
    c.restore();
    label('Pluto · Webb MIRI', X0 + 14, pTop + 26, pl, 18, blush);
  }
  // One wavelength axis under both.
  const axisY = (pl > 0.01 ? pBot : tBot) + 4;
  for (let l = 4.95; l <= 5.2001; l += 0.05) {
    line([[lx(l), axisY], [lx(l), axisY + 8]], '#ffd9c9', 2);
    label(l.toFixed(2), lx(l), axisY + 30, 1, 18, Math.abs(l - 5.1) < 0.001 ? ink : muted, 'center');
  }
  // The guide at 5.113 µm through both spectra.
  const d = on(t, 'five point one one', 1),
    gx = lx(5.113);
  dashed([[gx, tTop], [gx, mix(tTop, (pl > 0.01 ? pBot : tBot), d)]], '#f0878f', 3, 1);
  label('2026 · James Webb Space Telescope · Titan', 104, 112, ease(t, 0.3, 1.3), 24, ink);
  num('a dip at 5.11 µm: its cause remains unidentified', 104, 172, t, 'five point one one', 22, 'left', 1, 'sans', '5.11 µm');
  caption('webbDip', t, 'Spectra: Bézard, Lellouch et al. 2026, A&A 711, A294 · CC BY 4.0, cropped and recoloured');
}
function almaDetect(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 120, 18, 1);
  lensGlow(640, 380, 300, '#6d5fc4', 0.25);
  const s = 3.4 * ease(t, 0.2, 1.4);
  // Methanimine, CH2=NH.
  molecule(640, 380, s, [[-28, 0, '#e8a274', 16], [28, 0, '#6d5fc4', 16], [-52, -22, '#fff4ea', 8], [-52, 22, '#fff4ea', 8], [52, -22, '#fff4ea', 8]], [[0, 1], [0, 2], [0, 3], [1, 4]]);
  line([[640 - 26 * s, 380 - 5 * s], [640 + 26 * s, 380 - 5 * s]], '#ffd9c999', 3);
  label('methanimine, CH₂=NH', 640, 600, ease(t, 0.8, 1.8), 30, ink, 'center', 'title');
  label('December 2026 · first clear detection, ALMA radio telescope', 640, 150, ease(t, 0.3, 1.3), 22, ink, 'center');
  label('a possible step toward some of life’s building blocks', 640, 644, on(t, 'a possible step', 1), 22, blush, 'center');
  schematic(1, 'molecule · schematic');
}

// ── 26 Clouds over the lakes ──────────────────────────────────────────────
function webbKeckShot(t: number, g: number) {
  windowed(P.webbKeck, 640, 396, 1000, 440, 1.0 + 0.015 * t, 0.5, 0.5);
  label('July 2023 · Webb, then Keck 3 days later', 104, 112, ease(t, 0.3, 1.3), 24, ink);
  label('arrows: clouds over the northern lakes, rising higher', 104, 154, on(t, 'rise higher', 1), 20, blush);
  label('Webb · 11 July', 640 - 250, 596, ease(t, 0.6, 1.6), 22, ink, 'center', 'title');
  label('Keck · 14 July', 640 + 250, 596, ease(t, 0.8, 1.8), 22, ink, 'center', 'title');
  caption('webbKeckShot', t, 'Titan’s clouds, Webb and Keck · NASA, ESA, CSA, STScI, W. M. Keck Observatory, CC BY 4.0, cropped');
}
function convection(t: number, g: number) {
  hazeSky(g, 0.3);
  ground(600);
  const u = ease(t, 0.2, 4.5);
  for (let k = 0; k < 6; k++) sphere(560 + k * 40 - 100, mix(470, 240, u) - k * 18 * u, 70 + 16 * u, ['#fff4ea', '#e8d6cc', '#c46d65', '#63374a']);
  for (let i = 0; i < 4; i++) arrow(380 + i * 120, 580, 380 + i * 120 + 40, 420 - 40 * u, `rgba(255,217,201,${0.5})`, 3);
  label('a strong sign of convection', 104, 150, ease(t, 0.3, 1.3), 30, ink, 'left', 'title');
  label('rising air, the kind that builds storms on Earth', 104, 194, on(t, 'rising air', 1), 22, blush);
  schematic(1);
}
function methyl(t: number, g: number) {
  hazeSky(g, 0.4);
  const split = on(t, 'breaks methane', 1.4);
  // A UV photon splits CH4 into CH3 + H.
  const px = mix(120, 560, ease(t, 0.3, cue('breaks methane')));
  line([[px - 120, 240], [px, 300]], '#ddd2ff', 3);
  lensGlow(px, 300, 30, '#ddd2ff', 0.7);
  molecule(640 - 80 * split, 340, 3.2, [[0, 0, '#e8a274', 16], [-28, -18, '#fff4ea', 8], [28, -18, '#fff4ea', 8], [0, 30, '#fff4ea', 8]], [[0, 1], [0, 2], [0, 3]]);
  c.save();
  c.globalAlpha *= split;
  molecule(640 + 260 * split, 290 - 70 * split, 3.2, [[0, 0, '#fff4ea', 8]], []);
  c.restore();
  label('CH₃: the methyl radical', 560, 540, on(t, 'the methyl', 1), 30, ink, 'center', 'title');
  label('first definite detection: Webb', 104, 150, on(t, 'first definite', 1), 24, ink);
  label('step one of the chemistry that builds the haze and the dunes', 640, 620, on(t, 'step one', 1), 22, blush, 'center');
  schematic(1, 'molecules · schematic');
}

// ── 27 A drone for Titan ──────────────────────────────────────────────────
const dfArt = photo('dfArt', () => P.dfLanded, 0.5, 0.5, 'Dragonfly on Titan · artist’s impression, NASA/Johns Hopkins APL', 1.04, 0.02, (t) => {
  label('NASA’s Dragonfly', 104, 150, ease(t, 0.3, 1.3), 36, ink, 'left', 'title');
  label('a rotorcraft about the size of a car', 104, 196, on(t, 'rotorcraft', 1), 22, blush);
  label('8 rotors · nuclear power source', 104, 236, on(t, 'eight rotors', 1), 22, ink);
  label('artist’s impression', 1176, 112, 1, 17, muted, 'right');
});
const dfBuild = photo('dfBuild', () => P.dfCam, 0.5, 0.45, 'Installing Dragonfly’s cameras, 2026 · NASA/Johns Hopkins APL/Ed Whitman', 1.04, 0.02, (t) => {
  topScrim();
  label('2026: being put together', 104, 150, ease(t, 0.3, 1.3), 28, ink, 'left', 'title');
  label('cameras installed · first simulated flight', 104, 196, on(t, 'installed its', 1), 22, blush);
});
function dfLaunch(t: number, g: number) {
  dusk(g, 0.5);
  stars(g, 140, 19, 2);
  const X = (y: number) => mix(170, 1110, (y - 2026) / 9);
  globe('earth', X(2028.55), 520, 56, { lon: 1.2 + g * 0.02 });
  c.save();
  c.globalAlpha *= on(t, 'to reach titan', 1);
  titanDisc(X(2034.9), 520, 60);
  c.restore();
  line([[X(2026), 380], [X(2035), 380]], '#ffd9c988', 4);
  for (let y = 2026; y <= 2035; y++) line([[X(y), 370], [X(y), 390]], '#ffd9c999', 2);
  const marks: [number, string, string][] = [
    [2026, 'built & tested', 'muted'],
    [2028.55, 'launch, July 2028', 'launch'],
    [2034.9, 'Titan, late 2034', 'arrive'],
  ];
  marks.forEach(([y, n, k], i) => {
    const a = i === 0 ? ease(t, 0.2, 1.2) : i === 1 ? on(t, 'to launch', 1) : on(t, 'to reach titan', 1);
    c.save();
    c.globalAlpha *= a;
    lensGlow(X(y), 380, 40, '#ffd9c9', 0.7);
    dot(X(y), 380, 9, blush);
    c.restore();
    if (k === 'launch') label(n, X(y), 330, a * on(t, '2028', 0.6), 26, ink, 'center');
    else label(n, X(y), i === 0 ? 440 : 330, a, 24, ink, 'center');
  });
  const p = ease(t, cue('to launch'), cue('to reach titan') + 1);
  const arc = path((q) => [mix(X(2028.55), X(2034.9), q), 380 - 220 * Math.sin(q * Math.PI)], 60);
  if (p > 0) line(arc.slice(0, Math.max(2, Math.floor(60 * p))), '#ffd9c9cc', 3);
  if (p > 0 && p < 1) lensGlow(arc[Math.min(59, Math.floor(60 * p))][0], arc[Math.min(59, Math.floor(60 * p))][1], 30, '#fff4ea', 0.8);
  label('schematic timeline', 104, 650, 1, 17, muted);
}
const dfRoute = photo('dfRoute', () => P.map, 0.45, 0.47, 'Titan near infrared, Cassini · NASA/JPL-Caltech/SSI · route: schematic', 2.4, 0.02, (t, g, z) => {
  const [hx, hy] = mapPt(z, 0.45, 0.47, 192.3, -10.6),
    [sx, sy] = mapPt(z, 0.45, 0.47, 199, 7);
  label('Huygens', hx, hy + 50, ease(t, 0.5, 1.5), 22, muted, 'center');
  dot(hx, hy, 7, blush);
  ringAt(sx, sy, 40, on(t, 'selk', 1));
  label('Selk crater', sx + 50, sy - 30, on(t, 'selk', 1), 26, ink, 'left', 'title');
  // Hops from a dune landing area toward the crater.
  const lx = sx - 30,
    ly = sy + 110;
  const u = on(t, 'hop by hop', 3);
  for (let i = 0; i < 6; i++) {
    const q = i / 5;
    if (q > u) break;
    const x = mix(lx, sx, q),
      y = mix(ly, sy + 30, q);
    dot(x, y, 6, '#fff4ea');
    if (i) dashed([[mix(lx, sx, (i - 1) / 5), mix(ly, sy + 30, (i - 1) / 5)], [x, y]], '#fff4eaaa', 2, 1, [4, 6]);
  }
  label('lands in the Shangri-La dunes', 104, 150, on(t, 'land in the', 1), 24, ink);
  label('where melted water may once have mixed with organics', 104, 196, on(t, 'where melted', 1), 22, blush);
});

// ── 28 The second set of photographs ──────────────────────────────────────
const dfOverviewShot = photo('dfOverviewShot', () => P.dfOverview, 0.5, 0.5, 'Dragonfly hopping across Titan · artist’s impression, NASA/Johns Hopkins APL', 1.04, 0.02, (t) => {
  label('only the second set of pictures ever made on Titan’s ground', 104, 150, on(t, 'the second set', 1), 24, ink);
  label('artist’s impression', 1176, 112, 1, 17, muted, 'right');
});
const recap = photo('recap', () => P.landing, 0.62, 0.6, 'Huygens landing site (red dot) · ESA/NASA/JPL/Univ. Arizona', 1.3, 0.03, (t, g, z) => {
  const [x, y] = coverPt(P.landing, z, 0.62, 0.6, 0.69, 0.64);
  ringAt(x, y, 54, ease(t, 0.4, 1.4));
  label('what looks like a damp floodplain of ice pebbles', 104, 150, ease(t, 0.3, 1.3), 28, ink, 'left', 'title');
  label('half its pictures lost to a command no one sent', 104, 194, on(t, 'lost half', 1), 22, blush);
});
const openQ = photo('openQ', () => P.globes, 0.5, 0.5, 'Titan in infrared · Cassini VIMS, NASA/JPL-Caltech/Univ. Arizona/Univ. Idaho', 1.1, 0.02, (t) => {
  chip('an ocean, or slush?', 120, 180, on(t, 'an ocean', 0.6), 30, blush);
  chip('chemistry no one can name', 120, 280, on(t, 'chemistry no', 0.6), 30, blush);
  label('still open', 104, 600, on(t, 'still open', 1), 34, ink, 'left', 'title');
});
// The bookend: the raw (uncoloured) surface frame, whole, so the coloured one is used only twice.
function stonesEnd(t: number) {
  const img = P.surfaceRaw,
    // Full-bleed on the stones band (the recorded frame is a tall strip), slow push.
    s = (1280 / img.width) * 1.04 * mix(1.0, 1.1, ease(t, 0, 9)),
    w = img.width * s,
    h = img.height * s;
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  c.save();
  c.filter = 'blur(28px) brightness(0.42)';
  cover(img, 1.25, 0.5, 0.5);
  c.restore();
  c.filter = 'none';
  c.drawImage(img, 640 - w / 2, 360 - 0.5 * h, w, h);
  scrim(200);
  topScrim(260);
  caption('stonesEnd', t, 'Titan’s surface as recorded, without added colour · ESA/NASA/JPL/University of Arizona');
  label('the only stones we have ever seen there', 104, 150, on(t, 'the only ones', 1), 30, ink, 'left', 'title');
}
const plutoBridge = photo('plutoBridge', () => P.pluto, 0.3, 0.5, 'Pluto · New Horizons, July 2015 · NASA/JHUAPL/SwRI', 1.2, 0.012, (t) => {
  label('the same unnamed dip,', 104, 150, ease(t, 0.3, 1.3), 30, ink, 'left', 'title');
  label('at 5.11 µm', 104, 190, ease(t, 0.3, 1.3), 30, ink, 'left', 'title');
  label('Pluto: over 4 × as far', 104, 244, on(t, 'over four times', 1), 24, blush);
  label('from the Sun, on average', 104, 276, on(t, 'over four times', 1), 24, blush);
  label('next: Pluto', 104, 560, on(t, 'the next mystery', 1), 44, ink, 'left', 'title');
  // Fade to night for the end.
  c.fillStyle = `rgba(13,10,30,${1 - clamp((shotLeft - 0.2) / 1.6)})`;
  c.fillRect(-40, -40, W + 80, H + 80);
});

function credits(t: number) {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
  cover(P.alt13, 1.15 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.85, 0, ['#0d0a1ef4', '#0d0a1ec0', '#0d0a1e50']);
  c.fillRect(-40, -40, W + 80, H + 80);
  // Credits for about ten seconds, then a clean background for the end screen.
  const out = 1 - ease(t, 10, 10.8);
  const rows = [
    'Huygens DISR images and reconstructions · ESA/NASA/JPL/University of Arizona',
    'Descent and surface reconstructions from DISR images · Erich Karkoschka, Univ. of Arizona',
    'Launch footage · NASA TV, 15 October 1997 · Radar lakes flyover · NASA/JPL-Caltech/ASI/USGS',
    'Cassini images, radar and infrared · NASA/JPL-Caltech/SSI/ASI/Cornell',
    'Cassini VIMS · NASA/JPL-Caltech/Univ. of Arizona/Univ. of Idaho',
    'Webb and Keck · NASA, ESA, CSA, STScI, W. M. Keck Observatory, CC BY 4.0',
    'Spectra · Bézard, Lellouch et al. 2026, A&A 711, A294, CC BY 4.0, cropped and recoloured',
    'Green Bank · NRAO/AUI/NSF, CC BY 4.0 · Parkes · CSIRO/David McClenaghan, CC BY 3.0',
    'Voyager 1 and Kennedy Space Center photos · NASA · Pluto · NASA/JHUAPL/SwRI',
    'Dragonfly · NASA/Johns Hopkins APL · camera installation · NASA/Johns Hopkins APL/Ed Whitman',
    'Probes, beams, gauges, ladders, molecules and cross-sections are schematic',
  ];
  label('The Only Photos Ever Taken on Titan’s Surface', 104, 186, out, 38, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 104, 236 + i * 31, ease(t, 0.5 + i * 0.2, 1.2 + i * 0.2) * out, 18, muted, 'left', 'sans', 18));
  label('Mysteries of the Sky', 104, 610, out, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  stonesOpen,
  onlyGround,
  hazeFall,
  fallClock,
  halfLost,
  promise,
  gapsDrop,
  title: (t) => title(t),
  voyagerBall,
  sizeCompare,
  airColumn,
  hazeMaker,
  blankDisc,
  kscLift,
  probeCutaway,
  instruments,
  kscInterior,
  mounted,
  smedsTest,
  dopplerPitch,
  flybyChange,
  release,
  probeDotShot,
  coast,
  sealed,
  entryClock,
  entryShield,
  entryPlunge,
  decel,
  delay67,
  chuteSequence,
  descentClock,
  chuteSwap,
  batteryBudget,
  cameraSweep,
  hazeAll,
  swingSpin,
  lightLevel,
  twoChannels,
  splitImages,
  deafReceiver,
  halfMosaic,
  windExperiment,
  gbtListen,
  dishNetwork,
  gbtShot,
  parkesShot,
  windLadder,
  driftTrack,
  emerge,
  shapesAppear,
  orangeGlass,
  sharper,
  shoreShot: (t) => shoreShot(t),
  shoreLabels: (t) => shoreLabels(t),
  floatProbe,
  dryPlain,
  lampOn,
  finalApproach,
  touchdown,
  impact,
  penetrometer,
  digBounce,
  dampSand,
  stonesReturn: (t) => stonesReturn(t),
  bigStone: (t) => bigStone(t),
  iceStones,
  riverbed,
  notDry,
  methaneJump,
  coldGauge,
  floodplain,
  cassiniListens,
  stillTalking,
  silent,
  mercView,
  mercGaps,
  bigQuestion,
  rainCycle,
  tropicsDry,
  delugeShot: delugePan,
  fadeBack,
  northSeas,
  seasRadar,
  krakenSize,
  ligeiaDepth,
  ligeiaEcho,
  openLiquid,
  duneRadar,
  duneProfile,
  organicSand,
  shangriMap,
  tidalFlex,
  oceanModel,
  petricca,
  bulgeLag,
  slush,
  hcnCrystal,
  webbDip,
  almaDetect,
  webbKeckShot,
  convection,
  methyl,
  dfArt,
  dfBuild,
  dfLaunch,
  dfRoute,
  dfOverviewShot,
  recap,
  openQ,
  stonesEnd: (t) => stonesEnd(t),
  plutoBridge,
  credits: (t) => credits(t),
};
const mosaicList = [
  'title',
  'voyagerBall',
  'kscLift',
  'instruments',
  'entryShield',
  'gbtShot',
  'ligeiaDepth',
  'plutoBridge',
  'probeDotShot',
  'hazeAll',
  'halfMosaic',
  'emerge',
  'shoreShot',
  'lampOn',
  'riverbed',
  'floodplain',
  'mercView',
  'tropicsDry',
  'delugeShot',
  'northSeas',
  'duneRadar',
  'tidalFlex',
  'webbKeckShot',
  'dfArt',
  'dfOverviewShot',
];
mosaicList.forEach((k) => mosaicKeys.add(k));
arriveByMosaic(mosaicList);
continuous(['shoreShot', 'shoreLabels']);
continuous(['stonesReturn', 'bigStone', 'iceStones']);
cutTo(['touchdown', 'descentClock']);
lockCamera(['stonesOpen']);
const frame = episodeFrame(scenes);
Object.assign(window, {
  titanFrame: (k: string, t: number, cur?: Cue & { duration?: number }) => {
    shotBase = k.split('~')[0];
    shotLocal = cur?.t ?? t;
    shotLeft = cur?.duration !== undefined ? cur.duration - shotLocal : (cur?.left ?? 99);
    shotHadPrev = !!cur?.prev;
    // After a footage cut the renderer passes no previous shot and aurora-core would
    // fade the new shot in from black (the 3–4 dark frames reviewers saw). The
    // footage is the previous picture, so cut straight in.
    if (cur && !cur.prev) cur = { ...cur, prev: k, prevT: 0 };
    return frame(k, t, cur);
  },
});
