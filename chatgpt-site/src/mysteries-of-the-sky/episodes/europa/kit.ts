// Shared pieces for "The Moon With More Water Than Earth": the graded image set,
// a Europa globe projected from the USGS Voyager–Galileo map, the evidence-chain
// motif, and labels that fade out before every cut.
import { c, W, H } from '../stage.ts';
import { tau, ease, mix, clamp, ink, muted, coral, grade, load, text, cue as shotCue } from '../aurora-core.ts';
import { label, grad, line, lensGlow, framed, framedPoint, scrim, hash, stars, dusk } from '../sky-kit.ts';
import { preparePlanets } from '../../index.ts';
import surfaceUrl from './surface.jpg';
import voyagerUrl from './voyager.jpg';
import jupiterVoyUrl from './jupiterVoy.jpg';
import galColorUrl from './galColor.jpg';
import raftsUrl from './rafts.jpg';
import chaosUrl from './chaos.jpg';
import theraUrl from './thera.jpg';
import ridgesUrl from './ridges.jpg';
import deployUrl from './deploy.jpg';
import plumesUrl from './plumes.jpg';
import plumeGfxUrl from './plumeGfx.jpg';
import junoStripUrl from './junoStrip.jpg';
import junoNightUrl from './junoNight.jpg';
import junoGillUrl from './junoGill.jpg';
import junoCloseUrl from './junoClose.jpg';
import junoBjornUrl from './junoBjorn.jpg';
import seaIceUrl from './seaIce.jpg';
import galileoBayUrl from './galileoBay.jpg';
import ridgesSruUrl from './ridgesSru.jpg';
import sruUrl from './sru.jpg';
import agenorUrl from './agenor.jpg';
import taraGalUrl from './taraGal.jpg';
import saltLabUrl from './saltLab.jpg';
import webbEuropaUrl from './webbEuropa.jpg';
import clipperRoomUrl from './clipperRoom.jpg';
import launchVUrl from './launchV.jpg';
import launchHUrl from './launchH.jpg';
import marsIRUrl from './marsIR.jpg';
import earthIRUrl from './earthIR.jpg';
import crescentUrl from './crescent.jpg';
import juiceEarthUrl from './juiceEarth.jpg';
import ganymedeUrl from './ganymede.jpg';
import greenlandUrl from './greenland.jpg';
import mapUrl from './map.jpg';
import geysersUrl from '../cassini/geysers.jpg';
import hubbleUrl from '../hubble-sts125.jpg';
import webbSpaceUrl from '../hubble-tension/webbspace.jpg';
import jupiterCasUrl from './jupiterCas.jpg';

const raw = {
  surface: load(surfaceUrl),
  voyager: load(voyagerUrl),
  jupiterVoy: load(jupiterVoyUrl),
  galColor: load(galColorUrl),
  rafts: load(raftsUrl),
  chaos: load(chaosUrl),
  thera: load(theraUrl),
  ridges: load(ridgesUrl),
  deploy: load(deployUrl),
  plumes: load(plumesUrl),
  plumeGfx: load(plumeGfxUrl),
  junoStrip: load(junoStripUrl),
  junoNight: load(junoNightUrl),
  junoGill: load(junoGillUrl),
  junoClose: load(junoCloseUrl),
  junoBjorn: load(junoBjornUrl),
  seaIce: load(seaIceUrl),
  galileoBay: load(galileoBayUrl),
  ridgesSru: load(ridgesSruUrl),
  sru: load(sruUrl),
  saltLab: load(saltLabUrl),
  webbEuropa: load(webbEuropaUrl),
  clipperRoom: load(clipperRoomUrl),
  launchV: load(launchVUrl),
  launchH: load(launchHUrl),
  marsIR: load(marsIRUrl),
  earthIR: load(earthIRUrl),
  crescent: load(crescentUrl),
  juiceEarth: load(juiceEarthUrl),
  ganymede: load(ganymedeUrl),
  greenland: load(greenlandUrl),
  geysers: load(geysersUrl),
  hubble: load(hubbleUrl),
  webbSpace: load(webbSpaceUrl),
  agenor: load(agenorUrl),
  taraGal: load(taraGalUrl),
  jupiterCas: load(jupiterCasUrl),
};
export const P: Record<string, HTMLCanvasElement> = {};
const mapImg = load(mapUrl);
let mapPix = new Uint8Array(1),
  mapW = 1,
  mapH = 1;
// Lifts per image: dark spacecraft photos and the faint telescope frames need more.
const lifts: Record<string, number> = {
  surface: 1.05, deploy: 1.25, webbEuropa: 1.2, crescent: 0.72, marsIR: 1.1, plumeGfx: 1.05, junoNight: 0.74,
  seaIce: 0.72, launchV: 1.05, launchH: 1.05, clipperRoom: 1.12, saltLab: 1.12, hubble: 1.1, webbSpace: 1.1, ganymede: 1.1, agenor: 1.18, sru: 1.08,
};
export const ready = Promise.all([...Object.values(raw).map((i) => i.decode()), mapImg.decode(), preparePlanets(['jupiter', 'moon', 'earth', 'sun', 'mars'])]).then(() => {
  for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, lifts[k] ?? 1.05);
  // The irradiated salt must read yellow: keep most of the lab photo's own colour.
  P.saltLab = blendOver(P.saltLab, raw.saltLab, 0.75);
  // Tara Regio's yellowish tint is the point of that shot: keep Galileo's own colour.
  P.taraGal = blendOver(P.taraGal, raw.taraGal, 0.85);
  P.map = grade(mapImg, false, 1.15);
  const m = document.createElement('canvas');
  m.width = mapW = mapImg.width;
  m.height = mapH = mapImg.height;
  const mx = m.getContext('2d')!;
  mx.drawImage(mapImg, 0, 0);
  const d = mx.getImageData(0, 0, mapW, mapH).data;
  mapPix = new Uint8Array(mapW * mapH);
  for (let i = 0; i < mapPix.length; i++) mapPix[i] = d[i * 4];
});

function blendOver(base: HTMLCanvasElement, img: HTMLImageElement, a: number) {
  const x = base.getContext('2d')!;
  x.globalAlpha = a;
  x.drawImage(img, 0, 0, base.width, base.height);
  x.globalAlpha = 1;
  return base;
}
/** Episode look: pull the indigo shadows toward plum and wine (as in episode 01); highlights untouched. */
export function warmShadows() {
  const cv = c.canvas,
    d = c.getImageData(0, 0, cv.width, cv.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i],
      g = p[i + 1],
      b = p[i + 2];
    const lum = (0.3 * r + 0.55 * g + 0.15 * b) / 255;
    if (lum >= 0.78 || b <= r) continue;
    const w = Math.min(1, (0.78 - lum) / 0.4) * Math.min(1, (b - r) / 30);
    p[i] = r + (0.4 * r + 0.5 * b - r) * w;
    p[i + 1] = g + (0.92 * g - g) * w;
    p[i + 2] = b + (0.35 * r + 0.35 * b - b) * w;
  }
  c.putImageData(d, 0, 0);
}

// ── Labels that leave before the cut ──────────────────────────────────────
/** 0 on the outgoing side of a transition, and fading over a shot's last half second. */
/** Keys that arrive by mosaic (registered by europa.ts alongside arriveByMosaic). */
export const mosaicKeys = new Set<string>();
export function capA() {
  const q = shotCue as typeof shotCue & { duration?: number; local?: number };
  if (q.prev && q.prev === q.key) return 0;
  // In a push-in sub-shot ("key~zoom") q.t is the chained scene clock; the fade needs the sub-shot's own time.
  const lt = q.local ?? q.t;
  // A shot that arrives by mosaic shows its text only once the last tiles are down.
  const gate = q.prev && mosaicKeys.has(q.key) ? ease(lt, 1.15, 1.6) : 1;
  return gate * (q.duration ? 1 - ease(lt, q.duration - 0.55, q.duration - 0.15) : 1);
}
/** Draw a label in screen space: the anchor follows the camera and any push-in,
 * but the text keeps its size (capped at 1.08×) and stays inside fixed screen
 * margins, so reframed sub-shots never crop it. */
function screenLabel(s: string, x: number, y: number, k: number, size: number, color: string, align: CanvasTextAlign, style: 'sans' | 'title' | 'italic' | 'caps') {
  // Captions in the left margin and the corner tag are pinned to the screen, like the
  // footage overlays; everything else follows its anchor through camera and push-ins.
  const pin = (align === 'left' && x <= 110) || (align === 'right' && x >= W - 110 && y <= 120);
  const m = c.getTransform(),
    z = Math.min(1.08, Math.hypot(m.a, m.b)),
    p = pin ? { x, y } : m.transformPoint(new DOMPoint(x, y)),
    sz = size * z,
    w = s.length * sz * (style === 'caps' ? 0.75 : 0.52),
    left = align === 'left' ? p.x : align === 'center' ? p.x - w / 2 : p.x - w,
    fixed = Math.min(Math.max(left, 80), W - 80 - w);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha *= Math.min(1, k);
  text(s, p.x + fixed - left, Math.min(Math.max(p.y, 60 + sz), H - 54), sz, color, align, style);
  c.restore();
}
export function lab(s: string, x: number, y: number, a: number, size = 22, color = muted, align: CanvasTextAlign = 'left', style: 'sans' | 'title' | 'italic' | 'caps' = 'sans') {
  const k = a * capA();
  if (k <= 0.01) return;
  c.save();
  c.shadowColor = '#0d0a1ee0';
  c.shadowBlur = 16;
  screenLabel(s, x, y, k, size, color, align, style);
  c.restore();
}
/** Dark label for text drawn over bright ice; no glow, so it stays crisp. */
export function iceLab(s: string, x: number, y: number, a: number, size = 22, align: CanvasTextAlign = 'center') {
  const k = a * capA();
  if (k > 0.01) screenLabel(s, x, y, k, size, '#2a1440', align, 'sans');
}
/** Headline at ~590 and credit at ~636, bottom left. */
export function caption(t: number, head: string, credit = '', d = 0.4) {
  if (head) lab(head, 104, credit ? 590 : 636, ease(t, d, d + 0.9), 26, ink);
  if (credit) lab(credit, 104, 636, ease(t, d + 0.4, d + 1.3), 18, muted);
}
/** Small corner tag for non-photos. */
export function tag(s = 'schematic', a = 1) {
  lab(s, W - 104, 112, a * 0.9, 18, muted, 'right', 'caps');
}
export const plum = '#2a1430';
export function night(g: number, warm = 0.4, n = 120, seed = 3) {
  dusk(g, warm);
  stars(g, n, seed, 0.3);
}

// ── Europa from the map ───────────────────────────────────────────────────
const ramp = ['#0d0a1e', '#1e1f55', '#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffe1cf', '#fff6ee'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const lut = Array.from({ length: 256 }, (_, v) => {
  const f = clamp(v / 255) * (ramp.length - 1),
    k = Math.min(ramp.length - 2, Math.floor(f)),
    u = f - k;
  return [0, 1, 2].map((j) => ramp[k][j] + (ramp[k + 1][j] - ramp[k][j]) * u);
});
const gcv = document.createElement('canvas'),
  gctx = gcv.getContext('2d')!;
export type GlobeOpts = { lon?: number; tilt?: number; light?: [number, number, number]; a?: number; gain?: number; glow?: number };
/** Longitude in degrees west of the map point that faces the viewer. */
export const lonFacing = (lonW: number) => (1 - lonW / 360) * tau;
export function eGlobe(x: number, y: number, r: number, o: GlobeOpts = {}) {
  const size = Math.ceil(2 * r + 2);
  if (size < 4) return;
  if (gcv.width !== size) gcv.width = gcv.height = size;
  const img = gctx.createImageData(size, size),
    p = img.data;
  const L0 = o.light ?? [-0.62, -0.38, 0.69],
    n0 = Math.hypot(...L0),
    L = L0.map((v) => v / n0);
  const lon0 = o.lon ?? lonFacing(180),
    tl = o.tilt ?? 0.15,
    ct = Math.cos(tl),
    st = Math.sin(tl),
    gain = o.gain ?? 0.95;
  const half = size / 2;
  for (let j = 0; j < size; j++) {
    const ny = (j + 0.5 - half) / r;
    for (let i = 0; i < size; i++) {
      const nx = (i + 0.5 - half) / r,
        d2 = nx * nx + ny * ny;
      if (d2 > 1) continue;
      const nz = Math.sqrt(1 - d2);
      const y2 = ny * ct - nz * st,
        z2 = ny * st + nz * ct;
      const lat = Math.asin(Math.max(-1, Math.min(1, -y2))),
        lon = Math.atan2(nx, z2) + lon0;
      const u = (((lon / tau) % 1) + 1) % 1,
        v = Math.min(0.985, Math.max(0.015, 0.5 - lat / Math.PI));
      const m = mapPix[Math.floor(v * mapH) * mapW + Math.floor(u * mapW)] ?? 128;
      const lam = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      const sh = Math.pow(lam, 0.75) * 1.05 + 0.035 + 0.12 * Math.pow(1 - nz, 3) * Math.max(0, -nx * L[0]);
      const lum = clamp((0.25 + 0.75 * (m / 255)) * sh * gain);
      const col = lut[Math.round(lum * 255)];
      const k = (j * size + i) * 4;
      p[k] = col[0];
      p[k + 1] = col[1];
      p[k + 2] = col[2];
      p[k + 3] = 255 * clamp((1 - Math.sqrt(d2)) * r * 0.9);
    }
  }
  gctx.putImageData(img, 0, 0);
  const a = o.a ?? 1;
  if (o.glow !== 0) lensGlow(x, y, r * 1.45, '#6d5fc4', 0.3 * a * (o.glow ?? 1));
  c.save();
  c.globalAlpha *= a;
  c.drawImage(gcv, x - half, y - half);
  c.restore();
}
/** Screen position of a surface point (degrees latitude, degrees west); z > 0 when visible. */
export function ePoint(x: number, y: number, r: number, o: GlobeOpts, latDeg: number, lonW: number) {
  const lon0 = o.lon ?? lonFacing(180),
    tl = o.tilt ?? 0.15;
  const phi = (1 - lonW / 360) * tau - lon0,
    la = (latDeg * Math.PI) / 180;
  const nx = Math.cos(la) * Math.sin(phi),
    z2 = Math.cos(la) * Math.cos(phi),
    y2 = -Math.sin(la);
  const ny = y2 * Math.cos(tl) + z2 * Math.sin(tl),
    nz = -y2 * Math.sin(tl) + z2 * Math.cos(tl);
  return [x + nx * r, y + ny * r, nz] as [number, number, number];
}
type Layer = { f: number; colors: string[]; name?: string };
/** Interior layers shown in a wedge cut out of a globe (angles in radians, screen). */
export function wedge(x: number, y: number, r: number, layers: Layer[], a0 = -Math.PI / 2, a1 = 0, a = 1) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, r + 1, a0, a1);
  c.closePath();
  c.clip();
  c.fillStyle = '#0d0a1e';
  c.fillRect(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4);
  for (const l of layers) {
    const g = c.createRadialGradient(x - r * 0.1, y + r * 0.1, 0, x, y, r * l.f);
    l.colors.forEach((col, i) => g.addColorStop(i / (l.colors.length - 1), col));
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r * l.f, 0, tau);
    c.fill();
  }
  c.restore();
  c.save();
  c.globalAlpha *= a;
  line([[x + Math.cos(a0) * r, y + Math.sin(a0) * r], [x, y], [x + Math.cos(a1) * r, y + Math.sin(a1) * r]], '#fff4ea70', 2);
  c.restore();
}

// ── The evidence chain ────────────────────────────────────────────────────
export type Link = { name: string; a: number; glow?: number; crack?: number; dim?: number; note?: string; edge?: boolean };
function ring(x: number, y: number, rx: number, ry: number, lw: number, from: number, to: number, hot: number, dim: number) {
  c.save();
  c.lineCap = 'round';
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, from, to);
  c.strokeStyle = '#0d0a1e';
  c.lineWidth = lw + 7;
  c.stroke();
  const gr = c.createLinearGradient(x, y - ry - lw, x, y + ry + lw);
  if (hot > 0.01) {
    gr.addColorStop(0, '#ffe1cf');
    gr.addColorStop(0.5, coral);
    gr.addColorStop(1, '#7a2f4a');
  } else {
    gr.addColorStop(0, dim ? '#a99cc8' : '#fff4ea');
    gr.addColorStop(0.45, dim ? '#6d5f9a' : '#c9b6ff');
    gr.addColorStop(1, dim ? '#2c2552' : '#4b3f9a');
  }
  c.strokeStyle = gr;
  c.lineWidth = lw;
  c.stroke();
  c.beginPath();
  c.ellipse(x, y - lw * 0.18, rx, ry, 0, from, to);
  c.strokeStyle = dim ? '#ffffff22' : '#ffffff70';
  c.lineWidth = lw * 0.22;
  c.stroke();
  c.restore();
}
/** A horizontal chain; face-on and edge-on links alternate. Returns link centres. */
export function chain(links: Link[], cx: number, cy: number, span: number, g: number, labelY = 0) {
  const n = links.length,
    step = span / Math.max(1, n - 1),
    rx = Math.min(150, step * 0.62),
    ry = rx * 0.6,
    lw = Math.max(8, rx * 0.15);
  const xs = links.map((_, i) => cx - span / 2 + i * step);
  links.forEach((l, i) => {
    if (l.a <= 0.01) return;
    const x = xs[i],
      edge = l.edge ?? i % 2 === 1,
      bob = 3 * Math.sin(g * 1.1 + i * 1.7) * (1 - (l.crack ?? 0));
    const s = 0.75 + 0.25 * l.a,
      dim = l.dim ?? 0,
      crack = l.crack ?? 0;
    c.save();
    c.globalAlpha *= l.a * (1 - 0.5 * dim);
    c.translate(x, cy + bob);
    c.scale(s, s);
    if (l.glow) lensGlow(0, 0, rx * 1.5, crack > 0 ? '#f0878f' : '#c9b6ff', 0.4 * l.glow);
    const ery = edge ? ry * 0.24 : ry;
    if (crack <= 0.01) ring(0, 0, rx, ery, lw, 0, tau, 0, dim);
    else {
      // Split in two halves; the right half sags and drops as the crack opens.
      const gap = 0.12 + 0.25 * crack;
      ring(-6 * crack, 0, rx, ery, lw, Math.PI / 2 + gap, (3 * Math.PI) / 2 - gap, crack, dim);
      c.save();
      const fall = clamp((crack - 0.55) / 0.45);
      c.translate(10 * crack + 30 * fall, 160 * fall * fall);
      c.rotate(0.5 * fall);
      c.globalAlpha *= 1 - 0.85 * fall;
      ring(0, 0, rx, ery, lw, -Math.PI / 2 + gap, Math.PI / 2 - gap, crack, dim);
      c.restore();
      // jagged spark at the break
      c.globalAlpha *= clamp(crack * 3) * (1 - fall);
      lensGlow(rx * 0.05, -ery, 40, '#f0878f', 0.8);
      lensGlow(rx * 0.05, ery, 40, '#f0878f', 0.8);
    }
    c.restore();
    const ly = labelY || cy + ry + 58;
    lab(l.name, x, ly + (edge ? 34 : 0), l.a * (1 - 0.45 * dim), 21, crack > 0.2 ? coral : dim ? muted : ink, 'center');
    if (l.note) lab(l.note, x, ly + (edge ? 34 : 0) + 30, l.a, 18, muted, 'center');
  });
  return xs;
}

// ── Photos ────────────────────────────────────────────────────────────────
/** Full-bleed graded photo with a slow push and stacked caption. */
export type Pt = (px: number, py: number) => [number, number];
export function photo(key: string, fx: number, fy: number, head: string, credit: string, zoom = 1.05, rate = 0.025, extra?: (t: number, g: number, pt: Pt) => void) {
  return (t: number, g: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    const z = zoom + rate * t;
    framed(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy);
    scrim(240);
    extra?.(t, g, (px, py) => framedPoint(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy, px, py));
    caption(t, head, credit);
  };
}
/** A ring that draws itself around a point. */
export function ringAt(x: number, y: number, r: number, k: number, color = '#fff4ea') {
  if (k <= 0) return;
  c.save();
  c.globalAlpha *= capA();
  c.beginPath();
  c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + tau * k);
  c.strokeStyle = '#0d0a1e88';
  c.lineWidth = 6;
  c.stroke();
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.stroke();
  c.restore();
}
/** A limb of Europa seen edge-on: a huge arc textured from the map. */
export function limb(cy: number, R: number, shift = 0) {
  c.save();
  c.beginPath();
  c.arc(W / 2, cy + R, R, 0, tau);
  c.clip();
  const m = P.map;
  c.drawImage(m, (m.width * (0.3 + shift)) % (m.width * 0.5), m.height * 0.3, m.width * 0.35, m.height * 0.25, -40, cy - 20, W + 80, (W + 80) * 0.36);
  const sh = c.createLinearGradient(0, cy, 0, cy + 260);
  sh.addColorStop(0, '#0d0a1e00');
  sh.addColorStop(1, '#0d0a1ee0');
  c.fillStyle = sh;
  c.fillRect(-40, cy - 20, W + 80, 400);
  c.restore();
  c.save();
  c.beginPath();
  c.arc(W / 2, cy + R, R, Math.PI * 1.2, Math.PI * 1.8);
  c.strokeStyle = '#c9b6ff80';
  c.lineWidth = 3;
  c.stroke();
  c.restore();
  lensGlow(W / 2, cy, 700, '#6d5fc4', 0.18);
}
export function jitter(i: number, s = 1) {
  return (hash(i) - 0.5) * s;
}
export { mix, ink, muted, coral, grad, line, lensGlow };
