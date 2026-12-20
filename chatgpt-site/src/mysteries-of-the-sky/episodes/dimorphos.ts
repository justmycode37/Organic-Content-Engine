// "Dimorphos: The Asteroid We Hit". DART DRACO frames (NASA/Johns Hopkins APL), LICIACube
// frames (ASI/NASA), Hera AFC frames (ESA), Hubble, Webb and SOAR images, launch and
// control-room photographs are real, palette-graded. Enlargements of Hera frames are
// labelled. The asteroid pair, orbits, light curves, countdown, recoil ledger, rubble,
// occultation, loops, tumbling and nudge diagrams are schematic. DART, Hera's CubeSats
// and Juventas' radar are shown in artist's impressions where no photograph exists.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text as coreText, grade, load, setTimeline, episodeFrame, arriveByMosaic, cutTo, lockCamera, continuous, cue as shotCue } from './aurora-core.ts';
import { dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, sphere, framed, framedPoint, label as kitLabel, stars, grad, line, lensGlow, arrow, scrim } from './sky-kit.ts';
import words from './dimorphos/words.json';
import openUrl from './dimorphos/open.jpg';
import d17kmUrl from './dimorphos/d17km.jpg';
import crater1107Url from './dimorphos/crater1107.jpg';
import shadow1203Url from './dimorphos/shadow1203.jpg';
import shade1214Url from './dimorphos/shade1214.jpg';
import first1105Url from './dimorphos/first1105.jpg';
import didymosAfcUrl from './dimorphos/didymosAfc.jpg';
import halfhiddenUrl from './dimorphos/halfhidden.jpg';
import enlCraterUrl from './dimorphos/enl_crater1107.jpg';
import enlD17Url from './dimorphos/enl_d17km.jpg';
import enlShadowUrl from './dimorphos/enl_shadow1203.jpg';
import enlShadeUrl from './dimorphos/enl_shade1214.jpg';
import compareUrl from './dimorphos/compare.jpg';
import eclipse1123Url from './dimorphos/eclipse1123.jpg';
import bouldersUrl from './dimorphos/boulders.jpg';
import heraLaunchUrl from './dimorphos/heraLaunch.jpg';
import heraBuiltUrl from './dimorphos/heraBuilt.jpg';
import juventasArtUrl from './dimorphos/juventasArt.jpg';
import cubesatsArtUrl from './dimorphos/cubesatsArt.jpg';
import stackedUrl from './dimorphos/stacked.jpg';
import dracoFullUrl from './dimorphos/dracoFull.jpg';
import dracoPenultUrl from './dimorphos/dracoPenult.jpg';
import dracoPairUrl from './dimorphos/dracoPair.jpg';
import dartArtUrl from './dimorphos/dartArt.jpg';
import dartLaunchUrl from './dimorphos/dartLaunch.jpg';
import controlRoomUrl from './dimorphos/controlRoom.jpg';
import webbImpactUrl from './dimorphos/webbImpact.jpg';
import hubble3Url from './dimorphos/hubble3.jpg';
import hubbleTailUrl from './dimorphos/hubbleTail.jpg';
import hubbleBouldersUrl from './dimorphos/hubbleBoulders.jpg';
import soarTailUrl from './dimorphos/soarTail.jpg';
import aftermathUrl from './dimorphos/aftermath.jpg';
import liciaDartUrl from './dimorphos/liciaDart.jpg';
import lcAUrl from './dimorphos/lc_a.jpg';
import lcEUrl from './dimorphos/lc_e.jpg';
import lcFUrl from './dimorphos/lc_f.jpg';
import lukeRaysUrl from './dimorphos/lukeRays.jpg';
import dracoTwoUrl from './dimorphos/dracoTwo.jpg';
import dracoEarlyUrl from './dimorphos/dracoEarly.jpg';
import seqAUrl from './dimorphos/seqA.jpg';
import seqBUrl from './dimorphos/seqB.jpg';
import seqCUrl from './dimorphos/seqC.jpg';
import dracoCloseUrl from './dimorphos/dracoClose.jpg';
import dracoPartialUrl from './dimorphos/dracoPartial.jpg';

// Text leaves an outgoing shot within a quarter second and arrives in a mosaic shot only
// once its tiles have settled, so no transition ever cuts through a caption.
let gate = 1;
const label = (...a: Parameters<typeof kitLabel>) => {
  a[3] *= gate;
  kitLabel(...a);
};
const text = (...a: Parameters<typeof coreText>) => {
  if (gate <= 0.01) return;
  c.save();
  c.globalAlpha *= gate;
  coreText(...a);
  c.restore();
};

setTimeline(words as [string, number][]);
const raw = {
  open: load(openUrl), d17km: load(d17kmUrl), crater1107: load(crater1107Url), shadow1203: load(shadow1203Url), shade1214: load(shade1214Url),
  first1105: load(first1105Url), didymosAfc: load(didymosAfcUrl), halfhidden: load(halfhiddenUrl),
  enlCrater: load(enlCraterUrl), enlD17: load(enlD17Url), enlShadow: load(enlShadowUrl), enlShade: load(enlShadeUrl),
  compare: load(compareUrl), eclipse1123: load(eclipse1123Url), boulders: load(bouldersUrl), heraLaunch: load(heraLaunchUrl), heraBuilt: load(heraBuiltUrl),
  juventasArt: load(juventasArtUrl), cubesatsArt: load(cubesatsArtUrl), stacked: load(stackedUrl), dracoFull: load(dracoFullUrl),
  dracoPenult: load(dracoPenultUrl), dracoPair: load(dracoPairUrl), dartArt: load(dartArtUrl), dartLaunch: load(dartLaunchUrl),
  controlRoom: load(controlRoomUrl), webbImpact: load(webbImpactUrl), hubble3: load(hubble3Url), hubbleTail: load(hubbleTailUrl),
  hubbleBoulders: load(hubbleBouldersUrl), soarTail: load(soarTailUrl), aftermath: load(aftermathUrl), liciaDart: load(liciaDartUrl),
  lcA: load(lcAUrl), lcE: load(lcEUrl), lcF: load(lcFUrl), dracoTwo: load(dracoTwoUrl), dracoEarly: load(dracoEarlyUrl),
  seqA: load(seqAUrl), seqB: load(seqBUrl), seqC: load(seqCUrl), dracoClose: load(dracoCloseUrl), dracoPartial: load(dracoPartialUrl), lukeRays: load(lukeRaysUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
// Grey spacecraft frames map onto a dusk ramp with plum, wine and brick in the shadows.
const rampHex = ['#0c0919', '#1d1026', '#36192f', '#53283b', '#714250', '#91626a', '#b79192', '#ddc6c0', '#f9efe9'];
const ramp = rampHex.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
function gradeRock(img: HTMLImageElement, lift = 1, gamma = 0.92) {
  const g = document.createElement('canvas');
  g.width = img.naturalWidth;
  g.height = img.naturalHeight;
  const x = g.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, g.width, g.height),
    p = d.data;
  const lut = Array.from({ length: 256 }, (_, v) => {
    const f = clamp((v / 255) ** gamma * lift) * (ramp.length - 1),
      k = Math.min(ramp.length - 2, Math.floor(f)),
      u = f - k;
    return [0, 1, 2].map((j) => ramp[k][j] + (ramp[k + 1][j] - ramp[k][j]) * u);
  });
  for (let i = 0; i < p.length; i += 4) {
    const m = lut[Math.round(0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2])];
    p[i] = m[0];
    p[i + 1] = m[1];
    p[i + 2] = m[2];
  }
  x.putImageData(d, 0, 0);
  return g;
}
// Photographs of people and hardware keep part of their own colour.
function soft(img: HTMLImageElement, lift: number, keep: number) {
  const g = gradeRock(img, lift),
    cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const x = cv.getContext('2d')!;
  x.drawImage(img, 0, 0);
  x.globalAlpha = 1 - keep;
  x.drawImage(g, 0, 0);
  return cv;
}
const keep: Record<string, number> = { heraLaunch: 0.45, heraBuilt: 0.5, dartLaunch: 0.5, controlRoom: 0.5, liciaDart: 0.5, dartArt: 0.4, juventasArt: 0.3, cubesatsArt: 0.35 };
const palette = ['webbImpact', 'hubble3', 'hubbleTail', 'hubbleBoulders', 'soarTail'];
const lifts: Record<string, number> = { boulders: 1.25, dracoPair: 1.1, eclipse1123: 1.15, lcA: 0.95, lcE: 0.95, lcF: 0.95, aftermath: 0.98, lukeRays: 1.05 };
Object.assign(window, {
  motionAssetsReady: Promise.all(Object.values(raw).map((i) => i.decode())).then(() => {
    for (const [k, img] of Object.entries(raw))
      P[k] = k in keep ? soft(img, 1.05, keep[k]) : palette.includes(k) ? grade(img, false, k === 'webbImpact' ? 1.15 : 1.1) : gradeRock(img, lifts[k] ?? 1.02);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const night = '#0d0a1e';
const ESA = 'ESA';
const DRACO = 'DRACO · NASA/Johns Hopkins APL';
function fill() {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function bg(g: number, warm = 0.3, n = 110, seed = 3) {
  dusk(g, warm);
  stars(g, n, seed, 0.4);
}
function ringAt(x: number, y: number, r: number, a: number, color = coral, w = 2.5) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 1.5, color, 0.14);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.arc(x, y, r * (1.25 - 0.25 * a), 0, tau);
  c.stroke();
  c.restore();
}
function tag(s: string, a: number, y = 118) {
  label(s, W - 104, y, a, 18, muted, 'right', 'caps');
}
const schematic = (a: number) => tag('schematic', a);
const artist = (a: number) => tag('artist’s impression', a);
function panel(x: number, y: number, w: number, h: number, a: number, fillc = '#1a1230e0', stroke = '#efc9ae44') {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = fillc;
  c.beginPath();
  c.roundRect(x, y, w, h, 12);
  c.fill();
  c.strokeStyle = stroke;
  c.lineWidth = 1.5;
  c.stroke();
  c.restore();
}
/** Soft darkening behind the top-left title block so text reads over bright photos. */
function titleShade(a = 0.62) {
  const r = c.createRadialGradient(260, 150, 40, 260, 150, 560);
  r.addColorStop(0, `rgba(13,10,30,${a})`);
  r.addColorStop(1, 'rgba(13,10,30,0)');
  c.fillStyle = r;
  c.fillRect(-40, -40, 900, 640);
}
/** A real image filling the frame with a slow push; overlay works in image coordinates. */
type Over = (t: number, g: number, pt: (px: number, py: number) => [number, number], s: number) => void;
type PhotoOpts = { z?: number; rate?: number; over?: Over; title?: string; sub?: string; dark?: number; scrimH?: number };
function photo(key: string, fx: number, fy: number, caption: string, o: PhotoOpts = {}) {
  return (t: number, g: number) => {
    fill();
    const z = (o.z ?? 1.05) + (o.rate ?? 0.012) * t;
    framed(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy);
    if (o.dark) {
      c.fillStyle = grad(0, 0, W * 0.62, 0, [`rgba(13,10,30,${o.dark})`, 'rgba(13,10,30,0)']);
      c.fillRect(-40, -40, W * 0.7, H + 80);
    }
    scrim(o.scrimH ?? 210);
    titleShade();
    const img = P[key],
      s = Math.max((W + 80) / img.width, (H + 80) / img.height) * z;
    o.over?.(t, g, (px, py) => framedPoint(img, W / 2, H / 2, W + 80, H + 80, z, fx, fy, px, py), img.width * s);
    if (o.title) label(o.title, 104, 150, ease(t, 0.3, 1.1), 36, ink, 'left', 'title');
    if (o.sub) label(o.sub, 106, 192, ease(t, 0.7, 1.5), 20, blush);
    label(caption, 104, 636, ease(t, 0.5, 1.5), 18, muted);
  };
}
/** A square spacecraft frame on black space: the frame's own black merges with the sky. */
type SqOpts = { size?: number; w?: number; h?: number; cx?: number; cy?: number; z?: number; rate?: number; fx?: number; fy?: number; over?: Over; title?: string; sub?: string };
function square(key: string, caption: string, o: SqOpts = {}) {
  return (t: number, g: number) => {
    fill();
    const size = o.size ?? 860,
      bw = o.w ?? size,
      bh = o.h ?? size,
      cx = o.cx ?? W / 2,
      cy = o.cy ?? H / 2,
      z = (o.z ?? 1) + (o.rate ?? 0.01) * t,
      fx = o.fx ?? 0.5,
      fy = o.fy ?? 0.5;
    framed(P[key], cx, cy, bw, bh, z, fx, fy);
    scrim(160);
    titleShade(0.5);
    const img = P[key],
      s = Math.max(bw / img.width, bh / img.height) * z;
    o.over?.(t, g, (px, py) => framedPoint(img, cx, cy, bw, bh, z, fx, fy, px, py), img.width * s);
    if (o.title) label(o.title, 104, 150, ease(t, 0.3, 1.1), 36, ink, 'left', 'title');
    if (o.sub) label(o.sub, 106, 192, ease(t, 0.7, 1.5), 20, blush);
    label(caption, 104, 636, ease(t, 0.5, 1.5), 18, muted);
  };
}
/** A real image in a window whose edges feather into the night. */
function tile(key: string, cx: number, cy: number, w: number, h: number, z = 1.02, fx = 0.5, fy = 0.5, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  framed(P[key], cx, cy, w, h, z, fx, fy);
  c.restore();
}
const tilePoint = (key: string, cx: number, cy: number, w: number, h: number, z: number, fx: number, fy: number, px: number, py: number) =>
  framedPoint(P[key], cx, cy, w, h, z, fx, fy, px, py);

/** A drawn rubble-pile asteroid: lumpy outline, lit gradient, boulders, optional flattened face. */
type RockOpts = { rot?: number; light?: number; crater?: [number, number, number]; ridge?: number; boulders?: number; a?: number; shadowSide?: number };
function rock(x: number, y: number, rx: number, ry: number, seed: number, o: RockOpts = {}) {
  const a = o.a ?? 1;
  if (a <= 0.01) return;
  const rot = o.rot ?? 0,
    L = o.light ?? -2.3; // direction the light comes from
  const pts: [number, number][] = [];
  const N = 96;
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * tau;
    let r = 1 + 0.045 * Math.sin(5 * ang + seed) + 0.035 * Math.sin(9 * ang + seed * 2.3) + 0.03 * (hash(i + seed * 13) - 0.5);
    if (o.ridge) r += o.ridge * Math.max(0, Math.cos(2 * ang)) ** 6;
    if (o.crater) {
      const [ca, cw, cd] = o.crater;
      const d = Math.atan2(Math.sin(ang - ca), Math.cos(ang - ca));
      if (Math.abs(d) < cw) r -= cd * (Math.cos((d / cw) * (Math.PI / 2)) ** 2);
    }
    const ex = Math.cos(ang) * rx * r,
      ey = Math.sin(ang) * ry * r;
    pts.push([x + ex * Math.cos(rot) - ey * Math.sin(rot), y + ex * Math.sin(rot) + ey * Math.cos(rot)]);
  }
  c.save();
  c.globalAlpha *= a;
  if (Math.max(rx, ry) >= 40) lensGlow(x, y, Math.max(rx, ry) * 1.6, '#b073c4', 0.12);
  c.beginPath();
  pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  c.closePath();
  const lx = x + Math.cos(L) * rx * 0.55,
    ly = y + Math.sin(L) * ry * 0.55;
  const body = c.createRadialGradient(lx, ly, Math.max(rx, ry) * 0.08, x, y, Math.max(rx, ry) * 1.12);
  body.addColorStop(0, '#f3e2da');
  body.addColorStop(0.35, '#b88f8e');
  body.addColorStop(0.7, '#5e3141');
  body.addColorStop(1, '#170d22');
  c.fillStyle = body;
  c.fill();
  c.clip();
  // regolith: many fine, low-contrast grains plus a few larger shadowed boulders
  const n = o.boulders ?? Math.round((rx * ry) / 22);
  const scale = Math.max(rx, ry) / 120;
  for (let i = 0; i < n; i++) {
    const u = hash(i * 3.1 + seed),
      v = hash(i * 5.7 + seed * 2),
      bx = x + (u * 2 - 1) * rx * 1.05,
      by = y + (v * 2 - 1) * ry * 1.05,
      big = hash(i * 7.3 + seed) ** 6,
      br = (0.6 + 1.3 * hash(i * 2.9 + seed) + 3.2 * big) * scale;
    const lit = clamp(0.5 + 0.5 * (((bx - x) * Math.cos(L)) / rx + ((by - y) * Math.sin(L)) / ry));
    // shadow on the side away from the light, a faint lit cap toward it
    dot(bx - Math.cos(L) * br * 0.5, by - Math.sin(L) * br * 0.5, br, `rgba(20,10,28,${0.12 + 0.14 * big + 0.1 * (1 - lit)})`);
    dot(bx + Math.cos(L) * br * 0.25, by + Math.sin(L) * br * 0.25, br * 0.7, `rgba(${Math.round(170 + 70 * lit)},${Math.round(130 + 70 * lit)},${Math.round(128 + 60 * lit)},${0.06 + 0.16 * lit * (0.4 + big)})`);
  }
  // terminator: the far side falls into night
  const tx = x - Math.cos(L) * rx * 1.1,
    ty = y - Math.sin(L) * ry * 1.1;
  const shade = c.createLinearGradient(lx, ly, tx, ty);
  shade.addColorStop(0, 'rgba(13,10,30,0)');
  shade.addColorStop(0.55, 'rgba(13,10,30,0.15)');
  shade.addColorStop(1, `rgba(13,10,30,${o.shadowSide ?? 0.85})`);
  c.fillStyle = shade;
  c.fillRect(x - rx * 1.6, y - ry * 1.6, rx * 3.2, ry * 3.2);
  c.restore();
  if (Math.max(rx, ry) < 40) return;
  c.save();
  c.globalAlpha *= a * 0.55;
  c.beginPath();
  pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  c.closePath();
  c.strokeStyle = '#ffd9c955';
  c.lineWidth = 1.5;
  c.stroke();
  c.restore();
}
const didymos = (x: number, y: number, r: number, g: number, a = 1) => rock(x, y, r, r * 0.86, 7, { ridge: 0.07, rot: 0.04 * Math.sin(g * 0.3), a });
const dimorphos = (x: number, y: number, r: number, a = 1, o: RockOpts = {}) => rock(x, y, r, r * 0.84, 3, { a, ...o });
/** An orbit seen in perspective: an ellipse with a soft dashed path. */
function orbit(cx: number, cy: number, rx: number, ry: number, a: number, color = '#c9b9dd', dash = true) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = color + '88';
  c.lineWidth = 2;
  if (dash) c.setLineDash([7, 9]);
  c.beginPath();
  c.ellipse(cx, cy, rx, Math.max(0.5, ry), 0, 0, tau);
  c.stroke();
  c.restore();
}
/** Eclipse events on a time strip (schematic): a tall tick each time the moon passes in
 *  front of Didymos, a shorter one each time it slips behind. No brightness values are drawn. */
function lightCurve(x0: number, y0: number, w: number, h: number, upto: number, a: number, o: { period?: number; shift?: number; ghost?: boolean; color?: string; depth?: number } = {}) {
  if (a <= 0.01) return;
  const per = o.period ?? 0.25,
    shift = o.shift ?? 0;
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = '#140e26d8';
  c.beginPath();
  c.roundRect(x0 - 16, y0 - 16, w + 32, h + 32, 12);
  c.fill();
  const base = y0 + h * 0.85;
  line([[x0, base], [x0 + w, base]], '#c9b9dd33', 1.5);
  line([[x0, base], [x0 + w * upto, base]], '#c9b9dd99', 2);
  for (let n = -1; n <= Math.ceil(1 / per) + 1; n++)
    for (const [q, tall] of [
      [0.25, 0.8],
      [0.75, 0.5],
    ]) {
      const u = per * (n + q) - shift;
      if (u < 0 || u > upto) continue;
      const x = x0 + u * w;
      line([[x, base], [x, base - h * tall]], o.color ?? '#ffd9c9', 3.5);
    }
  dot(x0 + w * upto, base, 5, '#ffffff');
  c.restore();
}
function counter(v: number, digits = 0) {
  return v.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
/** A spacecraft as a small gold box with two long blue wings. */
function craft(x: number, y: number, s: number, a = 1, rot = 0, wings = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  lensGlow(0, 0, 60, '#ffd9a8', 0.2);
  for (const sgn of [-1, 1]) {
    const len = 120 * wings;
    c.fillStyle = grad(0, -14, 0, 28, ['#6d5fc4', '#3b3c9a', '#241a44']);
    c.fillRect(sgn > 0 ? 16 : -16 - len, -12, len, 24);
    for (let k = 1; k < 6; k++) line([[sgn * (16 + (len * k) / 6), -12], [sgn * (16 + (len * k) / 6), 12]], '#c9b9dd44', 1);
  }
  c.fillStyle = grad(-16, -16, 32, 32, ['#fff1c2', '#e2a843', '#8a5520']);
  c.fillRect(-16, -16, 32, 32);
  dot(0, 20, 5, '#2a1d3a');
  c.restore();
}
function cube(x: number, y: number, s: number, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, 26 * s, '#ffd9a8', 0.25);
  c.fillStyle = grad(x - 8 * s, y - 12 * s, 16 * s, 24 * s, ['#f4ecf6', '#a99cf0', '#3b3c9a']);
  c.fillRect(x - 8 * s, y - 12 * s, 16 * s, 24 * s);
  c.fillStyle = '#6d5fc4';
  c.fillRect(x - 26 * s, y - 6 * s, 16 * s, 12 * s);
  c.fillRect(x + 10 * s, y - 6 * s, 16 * s, 12 * s);
  c.restore();
}

// ── 01 The wound ──────────────────────────────────────────────────────────
// Frame 0:00 is the thumbnail: Hera's 13 December view, Didymos with Dimorphos at right.
const OPEN_DIM: [number, number] = [(600 + 954 * 1.0588) / 1920, (345 * 1.0588) / 1080];
function openPlate(t: number) {
  fill();
  const z = 1.0 + 0.012 * t;
  framed(P.open, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5);
  const [x, y] = framedPoint(P.open, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5, OPEN_DIM[0], OPEN_DIM[1]);
  ringAt(x, y, 62, ease(t, 0.2, 1.0), coral, 3);
  label('Dimorphos', x, y + 104, ease(t, 1.6, 2.4), 22, blush, 'center');
  label('Didymos', 540, 600, ease(t, 2.0, 2.8), 20, muted, 'center');
  scrim(160);
  label('Hera, 13 December 2026, from about 17 km · ESA', 104, 636, ease(t, 3, 4), 18, muted);
}
const dartBefore = photo('stacked', 0.5, 0.5, 'Dimorphos on DART’s final approach, 26 September 2022 · ' + DRACO, {
  z: 1.0,
  rate: 0.02,
  over: (t) => {
    label('2022 · the target', 104, 150, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
    label('a spacecraft aimed straight at it', 106, 192, on(t, 'straight into', 0.8), 20, blush);
  },
});
const liciaBlast = square('lukeRays', 'LICIACube LUKE, 143 s after impact · ASI/NASA; Farnham et al. 2025, CC BY 4.0', {
  w: W + 80,
  h: W + 80,
  z: 1.0,
  rate: 0.03,
  fx: 0.5,
  fy: 0.5,
  over: (t) => {
    label('it worked', 104, 548, ease(t, 0.2, 0.9), 36, ink, 'left', 'title');
    label('but nobody saw the damage up close', 106, 590, on(t, 'but nobody', 0.8), 24, blush);
  },
});
// The scene four years later: Hera's whole field, pushing in on the small moon.
const CR_DIM: [number, number] = [259 / 1020, 192 / 1020];
function heraCrater(t: number) {
  fill();
  const z = 1.3 + 0.07 * t;
  framed(P.crater1107, 700, 560, 1100, 1100, z, CR_DIM[0], CR_DIM[1]);
  const [x, y] = framedPoint(P.crater1107, 700, 560, 1100, 1100, z, CR_DIM[0], CR_DIM[1], CR_DIM[0], CR_DIM[1]);
  ringAt(x, y, 46 * z, ease(t, 0.3, 1.1));
  label('Dimorphos', x + 60 * z, y + 8, ease(t, 0.8, 1.5), 22, blush);
  label('Didymos', x + 271 * z, y + 168 * z, ease(t, 1.2, 2), 20, muted, 'center');
  scrim(200);
  const k = on(t, 'not quite', 0.6);
  label('the scene, four years later', 104, 590, ease(t, 0.3, 1.1) * (1 - k), 30, ink, 'left', 'title');
  label('a crater almost as wide as the asteroid', 104, 590, k, 30, coral, 'left', 'title');
  label('Hera’s framing camera, November 2026 · ESA', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
// The film's three questions over Hera's 13 December view, which keeps drifting.
function promise(t: number) {
  fill();
  const out = 1 - ease(t, cue('this is mysteries') - 0.6, cue('this is mysteries') - 0.2);
  const z = 1.08 + 0.018 * t;
  framed(P.open, W / 2, H / 2 - 30, W + 80, H + 80, z, OPEN_DIM[0] - 0.12, OPEN_DIM[1] + 0.1);
  const [x, y] = framedPoint(P.open, W / 2, H / 2 - 30, W + 80, H + 80, z, OPEN_DIM[0] - 0.12, OPEN_DIM[1] + 0.1, OPEN_DIM[0], OPEN_DIM[1]);
  ringAt(x, y, 56, on(t, 'what the impact', 0.8) * out, coral, 3);
  scrim(260);
  const rows: [string, string][] = [
    ['what did it do?', 'what the impact'],
    ['why so strong?', 'why the push'],
    ['what is missing?', 'the one measurement'],
  ];
  rows.forEach(([q, ph], i) => {
    const a = on(t, ph, 0.6) * out,
      x0 = 114 + i * 362;
    panel(x0 - 10, 520, 340, 64, a);
    label(String(i + 1), x0 + 8, 564, a, 26, coral, 'left', 'title');
    label(q, x0 + 42, 562, a, 24, ink, 'left', 'title');
  });
  label('Hera, 13 December 2026, from about 17 km · ESA', 104, 636, ease(t, 0.5, 1.3) * out, 18, muted);
}
// Title over the pair from about 29 km (Hera, December 2026).
function title(t: number) {
  fill();
  framed(P.shadow1203, 900, 470, 860, 860, 1.0 + 0.02 * t, 0.62, 0.4);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef4', '#0d0a1e99', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 104, 260, ease(t, 0.1, 0.5), 20, muted, 'left', 'caps');
  label('Dimorphos', 100, 352, ease(t, 0.15, 0.6), 72, ink, 'left', 'title');
  label('the asteroid we hit, seen up close at last', 104, 410, ease(t, 0.3, 0.8), 28, blush, 'left', 'italic');
  label('Didymos and Dimorphos, Hera framing camera · ESA', 104, 636, ease(t, 0.4, 1), 18, muted);
}

// ── 02 A name for the damage ──────────────────────────────────────────────
function nameQ(t: number, g: number) {
  bg(g, 0.3, 90, 6);
  const k = ease(t, 0.2, 1.2);
  dimorphos(880, 380, 190 + 6 * t, k, { light: -2.4 });
  label('Why name an asteroid', 104, 300, ease(t, 0.1, 0.8), 44, ink, 'left', 'title');
  label('after damage', 104, 360, ease(t, 0.5, 1.2), 44, ink, 'left', 'title');
  label('that had not been done yet?', 104, 420, on(t, 'that had not', 0.8), 44, coral, 'left', 'title');
  label('2020 · the little moon gets its name', 104, 590, on(t, '2020', 0.8), 22, blush);
  schematic(k);
}
function greekName(t: number, g: number) {
  bg(g, 0.3, 80, 8);
  const word = 'Δίμορφος';
  const shown = Math.floor(clamp((t - 0.6) / 2.4) * word.length + 0.001);
  text(word.slice(0, shown), 640, 330, 140, ink, 'center', 'title');
  label('Kleomenis Tsiganis · DART and Hera teams', 640, 168, ease(t, 0.2, 1), 22, muted, 'center', 'caps');
  const k = on(t, 'greek for', 0.8);
  panel(260, 400, 360, 110, k);
  panel(660, 400, 360, 110, on(t, 'two forms', 0.8));
  label('di-', 300, 450, k, 40, coral, 'left', 'title');
  label('two', 300, 490, k, 22, ink);
  label('morphē', 700, 450, on(t, 'two forms', 0.8), 40, coral, 'left', 'title');
  label('form, shape', 700, 490, on(t, 'two forms', 0.8), 22, ink);
  label('“having two forms”', 640, 590, on(t, 'having two forms', 0.8), 30, blush, 'center', 'italic');
}
function formBefore(t: number, g: number) {
  bg(g, 0.25, 60, 9);
  tile('dracoFull', 360, 330, 520, 520, 1.02 + 0.015 * t, 0.5, 0.5, ease(t, 0, 0.6));
  label('form 1 · before', 660, 270, ease(t, 0.3, 1), 40, ink, 'left', 'title');
  label('seen by the spacecraft that hit it', 662, 318, ease(t, 0.6, 1.4), 22, blush);
  label('in the last seconds before the crash', 662, 352, on(t, 'last seconds', 0.8), 22, blush);
  label('DART, 11 s before impact · ' + DRACO, 104, 636, ease(t, 0.5, 1.4), 18, muted);
}
function formAfter(t: number, g: number) {
  bg(g, 0.25, 60, 9);
  tile('dracoFull', 360, 330, 520, 520, 1.02 + 0.015 * (t + 6), 0.5, 0.5, 1 - ease(t, 0, 0.6));
  tile('enlShadow', 920, 330, 520, 520, 1.0 + 0.015 * t, 0.5, 0.5, ease(t, 0.2, 0.9));
  label('form 2 · after', 104, 230, ease(t, 0.3, 1), 40, ink, 'left', 'title');
  label('seen years later', 106, 278, ease(t, 0.6, 1.4), 22, blush);
  label('by the spacecraft sent back', 106, 312, on(t, 'sent back', 0.8), 22, blush);
  label('to inspect the result', 106, 346, on(t, 'inspect', 0.8), 22, blush);
  tag('Hera frame, enlarged', ease(t, 0.6, 1.3), 620);
  label('Hera, November 2026 · ESA', 104, 636, ease(t, 0.5, 1.4), 18, muted);
}
// The real pair first: DART's last whole view and Hera's view of the same moon.
function formsPair(t: number, g: number) {
  fill();
  stars(g, 60, 9, 0.4);
  const k1 = on(t, 'one form would', 0.8),
    k2 = on(t, 'the other would', 0.8);
  const greek = on(t, 'proposed dimorphos', 0.8) * (1 - k1);
  const dimL = 1 - 0.55 * k2 * 1,
    dimR = 1 - 0.55 * k1 * (1 - k2);
  tile('dracoEarly', 340, 350, 560, 560, 1.3 + 0.012 * t, 0.5, 0.6, ease(t, 0, 0.5) * dimL);
  tile('enlShade', 940, 350, 560, 560, 1.0 + 0.012 * t, 0.5, 0.5, ease(t, 0.2, 0.8) * dimR);
  label('DART, 2022', 340, 118, ease(t, 0.4, 1) * (1 - greek), 20, muted, 'center', 'caps');
  label('Hera, 2026', 940, 118, ease(t, 0.6, 1.2) * (1 - greek), 20, muted, 'center', 'caps');
  // the question, then the name
  const q = ease(t, 0.1, 0.7) * (1 - on(t, '2020', 0.6) * 0) * (1 - greek) * (1 - k1);
  label('why name an asteroid after damage', 640, 600, q * (1 - on(t, 'kleomenis', 0.6)), 28, ink, 'center', 'title');
  label('that had not yet been done?', 640, 636, q * (1 - on(t, 'kleomenis', 0.6)), 24, coral, 'center', 'italic');
  label('2020 · Kleomenis Tsiganis, DART and Hera teams', 640, 600, on(t, 'kleomenis', 0.6) * (1 - greek) * (1 - k1), 24, ink, 'center');
  if (greek > 0.01) {
    c.save();
    c.globalAlpha *= greek;
    c.fillStyle = '#0d0a1ed0';
    c.fillRect(-40, -40, W + 80, H + 80);
    c.restore();
    const word = 'Δίμορφος';
    const shown = Math.floor(clamp((t - cue('proposed dimorphos')) / 1.2) * word.length + 0.001);
    c.save();
    c.globalAlpha *= greek;
    text(word.slice(0, shown), 640, 350, 120, ink, 'center', 'title');
    c.restore();
    const h = on(t, 'having two forms', 0.6) * greek;
    label('di- · two', 440, 430, greek, 30, coral, 'center', 'title');
    label('morphē · form', 840, 430, greek, 30, coral, 'center', 'title');
    label('“having two forms”', 640, 490, h, 30, blush, 'center', 'italic');
  }
  label('form 1 · seen by the spacecraft that hit it', 104, 600, k1 * (1 - k2), 26, ink, 'left', 'title');
  label('in the last seconds before the crash', 104, 636, on(t, 'last seconds', 0.6) * (1 - k2), 20, blush);
  label('form 2 · seen years later', 1176, 600, k2, 26, ink, 'right', 'title');
  label('by the spacecraft sent back to inspect the result', 1176, 636, on(t, 'sent back', 0.6), 20, blush, 'right');
  tag('Hera frame, enlarged', ease(t, 0.6, 1.2) * (1 - greek), 160);
  label('DRACO · NASA/JHUAPL', 104, 160, ease(t, 0.6, 1.2) * (1 - greek), 18, muted);
}
function casePlan(t: number, g: number) {
  fill();
  stars(g, 60, 10, 0.4);
  const steps: [string, string, string, string, number, number, number][] = [
    ['the crime', '2022', 'dracoPair', 'first the crime', 1.3, 0.5, 0.5],
    ['the evidence', '2022–2026', 'lcA', 'then the evidence', 1.1, 0.5, 0.45],
    ['the return', '2026', 'halfhidden', 'the return', 1.6, 0.42, 0.45],
  ];
  steps.forEach(([name, when, key, ph, z, fx, fy], i) => {
    const a = Math.max(on(t, ph, 0.7), 0.35 * ease(t, 0.2 + 0.3 * i, 0.8 + 0.3 * i)),
      cx = 240 + i * 400;
    tile(key, cx, 330, 370, 330, z + 0.02 * t, fx, fy, a);
    label(name, cx, 540, a, 30, ink, 'center', 'title');
    label(when, cx, 578, a, 20, blush, 'center');
    if (i < 2) arrow(cx + 190, 330, cx + 214, 330, '#efc9ae', 2.5);
  });
  label('this film follows the same plan', 640, 130, ease(t, 0.2, 1), 26, ink, 'center');
  label('DRACO · NASA/JHUAPL · LICIACube · ASI/NASA · Hera · ESA', 104, 636, ease(t, 0.5, 1.2), 18, muted);
}

// ── 03 The perfect target ─────────────────────────────────────────────────
const didymosPhoto = square('didymosAfc', 'Didymos, seen by Hera in November 2026 · ESA', {
  size: 1000,
  cx: 720,
  z: 1.3,
  rate: 0.03,
  over: (t) => {
    label('Didymos', 104, 150, on(t, 'called didymos', 0.8), 40, ink, 'left', 'title');
    label('Greek for “twin”', 106, 194, on(t, 'greek for twin', 0.8), 22, blush);
    label('about ¾ km wide', 106, 228, on(t, 'three quarters', 0.8), 22, blush);
  },
});
// The real pair in one Hera frame: the size difference is visible, not drawn.
const SH_DID: [number, number] = [0.485, 0.49],
  SH_DIM: [number, number] = [579 / 1020, 309 / 1020];
function pairScale(t: number) {
  fill();
  const z = 1.25 + 0.012 * t,
    box: [number, number, number, number] = [700, 340, 1000, 1000];
  framed(P.shade1214, ...box, z, 0.52, 0.45);
  const [dx, dy] = framedPoint(P.shade1214, ...box, z, 0.52, 0.45, ...SH_DID),
    [mx, my] = framedPoint(P.shade1214, ...box, z, 0.52, 0.45, ...SH_DIM);
  scrim(180);
  const r = 0.115 * 1000 * z;
  ringAt(mx, my, 34, on(t, 'dimorphos itself', 0.6) || ease(t, 0.6, 1.2), coral, 3);
  line([[dx - r, dy + r + 26], [dx + r, dy + r + 26]], '#efc9aecc', 2.5);
  label('Didymos ≈ 750 m', dx, dy + r + 64, ease(t, 0.2, 1), 24, ink, 'center', 'title');
  label('Dimorphos ≈ 150 m', mx + 50, my - 6, on(t, 'hundred and fifty', 0.8), 24, coral, 'left', 'title');
  label('the little moon, one fifth as wide', 104, 150, on(t, 'hundred and fifty', 0.8), 30, ink, 'left', 'title');
  label('Didymos and Dimorphos, Hera framing camera, December 2026 · ESA', 104, 636, ease(t, 0.4, 1.2), 18, muted);
}
function orbitRing(t: number, g: number) {
  bg(g, 0.3, 100, 12);
  const cx = 640,
    cy = 360,
    rx = 430,
    ry = 150;
  const ph = g * 0.35;
  const mx = cx + Math.cos(ph) * rx,
    my = cy + Math.sin(ph) * ry;
  const behind = Math.sin(ph) < 0;
  orbit(cx, cy, rx, ry, 1);
  if (behind) dimorphos(mx, my, 26, 1);
  didymos(cx, cy, 120, g);
  if (!behind) dimorphos(mx, my, 26, 1);
  const k = ease(t, 0.2, 1);
  arrow(cx, cy + 200, cx + rx * k, cy + 200, '#efc9ae', 2.5);
  label('≈ 1.2 km apart', cx + 215, cy + 240, k, 24, ink, 'center');
  const s = on(t, 'eleven hours', 0.6);
  label('one orbit', 104, 160, s, 22, muted, 'left', 'caps');
  label('11 h 55 min', 104, 220, s, 54, t > cue('eleven hours') - 0.2 && t < cue('fiftyfive minutes') + 1.6 ? lime : ink, 'left', 'title');
  schematic(1);
}
function safeOrbit(t: number, g: number) {
  bg(g, 0.25, 140, 13);
  const sx = 640,
    sy = 380;
  lensGlow(sx, sy, 80, '#ffe1cf', 0.6);
  sphere(sx, sy, 26, ['#ffffff', '#fff4d8', '#ffd9a8', '#f0878f']);
  orbit(sx, sy, 250, 110, 1, '#a99cf0');
  orbit(sx + 40, sy - 10, 420, 175, ease(t, 0.4, 1.2), '#ffd9c9');
  const e = g * 0.25;
  dot(sx + Math.cos(e) * 250, sy + Math.sin(e) * 110, 9, '#a99cf0');
  label('Earth', sx + Math.cos(e) * 250, sy + Math.sin(e) * 110 - 22, 1, 20, ink, 'center');
  const d = g * 0.12 + 2;
  dot(sx + 40 + Math.cos(d) * 420, sy - 10 + Math.sin(d) * 175, 7, '#ffd9c9');
  label('Didymos & Dimorphos', sx + 40 + Math.cos(d) * 420, sy - 10 + Math.sin(d) * 175 - 22, ease(t, 0.4, 1.2), 20, blush, 'center');
  label('no danger to Earth', 104, 160, on(t, 'danger to earth', 0.8), 34, ink, 'left', 'title');
  label('and DART’s small push could not make them one', 106, 204, on(t, 'darts small push', 0.8), 22, blush);
  schematic(1);
}
function practice(t: number, g: number) {
  bg(g, 0.3, 90, 14);
  const cx = 700,
    cy = 380;
  const sh = 1 - 0.18 * on(t, 'change its little', 1.5);
  orbit(cx, cy, 400, 140, 1 - 0.5 * on(t, 'change its little', 1.5));
  orbit(cx, cy, 400 * sh, 140 * sh, on(t, 'change its little', 1.2), '#f0878f', false);
  didymos(cx, cy, 110, g);
  const ph = g * 0.35;
  dimorphos(cx + Math.cos(ph) * 400 * sh, cy + Math.sin(ph) * 140 * sh, 24, 1);
  const steps = [
    ['hit the moon', 'hit the moon'],
    ['change its orbit', 'change its little'],
    ['measure it from Earth', 'telescopes on earth'],
  ];
  steps.forEach(([s, ph2], i) => {
    const a = on(t, ph2, 0.6);
    label(String(i + 1) + '  ' + s, 104, 170 + i * 50, a, 26, i === 0 ? coral : ink, 'left', 'title');
  });
  label('the perfect place to practise', 104, 636, ease(t, 0.2, 1), 20, blush);
  schematic(1);
}

// ── 04 A clock made of shadows ────────────────────────────────────────────
// What the largest telescopes see: the whole pair as one point (Webb, at impact).
const pointLight = photo('webbImpact', 0.5, 0.5, 'Webb NIRCam, the pair at the moment of impact, 2022 · NASA, ESA, CSA, STScI', {
  z: 1.0,
  rate: 0.03,
  over: (t, _g, pt) => {
    ringAt(...pt(0.79, 0.44), 60, ease(t, 0.6, 1.4), '#ffd9c9', 2.5);
    label('the whole pair, through the largest telescopes', 104, 150, ease(t, 0.3, 1.1), 30, ink, 'left', 'title');
    label('one point of light', 106, 194, on(t, 'single point', 0.8), 26, blush, 'left', 'italic');
    label('so how do you time an orbit you cannot see?', 104, 590, on(t, 'so how do', 0.8), 28, coral, 'left', 'title');
  },
});
function edgeOn(t: number, g: number) {
  bg(g, 0.3, 100, 16);
  const tilt = mix(0.75, 0.06, ease(t, 0.4, 3.2));
  const cx = 640,
    cy = 360,
    rx = 430;
  const ph = g * 0.5,
    mx = cx + Math.cos(ph) * rx,
    my = cy + Math.sin(ph) * rx * tilt * 0.6;
  orbit(cx, cy, rx, rx * tilt * 0.6, 1);
  const behind = Math.sin(ph) < 0;
  if (behind) dimorphos(mx, my, 28, 1);
  didymos(cx, cy, 120, g);
  if (!behind) dimorphos(mx, my, 28, 1);
  arrow(640, 690, 640, 610, '#efc9ae', 3);
  label('we look from here', 700, 650, ease(t, 0.3, 1), 20, muted);
  label('almost edge-on', 104, 170, on(t, 'edgeon', 0.8), 38, ink, 'left', 'title');
  schematic(1);
}
function eclipseClock(t: number, g: number) {
  bg(g, 0.3, 80, 17);
  // the orbit above, the light it sends us below: each pass dims the pair a little
  const per = 6,
    ph = ((t / per) % 1) * tau - Math.PI / 2;
  const cx = 640,
    cy = 230,
    rx = 330,
    ry = 26;
  orbit(cx, cy, rx, ry, 1);
  const mx = cx + Math.cos(ph + Math.PI / 2) * rx,
    my = cy + Math.sin(ph + Math.PI / 2) * ry;
  const front = Math.sin(ph + Math.PI / 2) > 0;
  if (!front) dimorphos(mx, my, 22, 1);
  didymos(cx, cy, 88, g);
  if (front) dimorphos(mx, my, 22, 1);
  // shadow cast by the moonlet when it passes in front
  if (front && Math.abs(mx - cx) < 80) {
    c.save();
    c.globalAlpha = 0.55 * (1 - Math.abs(mx - cx) / 80);
    dot(mx + 10, cy + 6, 20, '#0d0a1e');
    c.restore();
  }
  const upto = clamp(t / 26);
  lightCurve(140, 420, 1000, 110, upto, ease(t, 0.3, 1), { period: per / 26, shift: 0 });
  label('eclipse times · tall: in front · short: behind', 140, 400, ease(t, 0.3, 1), 18, muted, 'left', 'caps');
  label('in front', 640, 600, on(t, 'in front', 0.6), 20, blush, 'center');
  label('behind · in its shadow', 640, 636, on(t, 'behind it', 0.6), 20, blush, 'center');
  label('the dips tick like a clock', 104, 150, on(t, 'ticks of a clock', 0.8), 30, ink, 'left', 'title');
  schematic(1);
}
function tickTiming(t: number, g: number) {
  bg(g, 0.3, 80, 18);
  const nights = 5;
  for (let i = 0; i < nights; i++) {
    const a = ease(t, 0.3 + i * 0.6, 1 + i * 0.6);
    lightCurve(170, 150 + i * 88, 940, 44, 1, a, { period: 0.5, shift: 0.07 * i, depth: 0.5 });
    label('night ' + (i + 1), 120, 182 + i * 88, a, 18, muted, 'right');
  }
  const k = on(t, 'better than a second', 0.8);
  panel(330, 590, 620, 60, k);
  label('orbit known to better than one second', 640, 630, k, 24, ink, 'center');
  label('any change would show how hard it was pushed', 640, 120, on(t, 'any change', 0.8), 24, blush, 'center', 'italic');
  schematic(ease(t, 0, 1));
}

// ── 05 The weapon ─────────────────────────────────────────────────────────
const dartArt = photo('dartArt', 0.55, 0.5, 'DART approaching the pair · NASA/Johns Hopkins APL/Steve Gribben', {
  z: 1.04,
  rate: 0.02,
  over: (t) => {
    label('DART', 104, 150, ease(t, 0.3, 1), 44, ink, 'left', 'title');
    label('Double Asteroid Redirection Test', 106, 194, on(t, 'double asteroid', 0.8), 22, blush);
    label('built and flown by Johns Hopkins APL for NASA', 106, 228, on(t, 'johns hopkins', 0.8), 20, blush);
    artist(1);
  },
});
function dartBox(t: number, g: number) {
  bg(g, 0.3, 80, 19);
  const s = 3.2;
  const k = on(t, 'rollout solar', 1.2);
  craft(640, 330, s, 1, 0, 0.2 + 0.8 * k);
  ringAt(640, 330, 64, on(t, 'a box', 0.6), '#ffd9c9', 2);
  label('box ≈ 1.3 m', 640, 430, on(t, '13 meters', 0.8), 24, ink, 'center');
  const wl = 640 + 16 * s;
  line([[wl, 400], [wl + 120 * s * k, 400]], '#efc9ae99', 2);
  label('each wing 8.5 m', wl + 60 * s, 450, on(t, '85 meters', 0.8), 24, blush, 'center');
  // a person for scale: 1.8 m tall at the same scale as the 1.3 m box
  const ph = (180 / 130) * 32 * s,
    px = 260;
  c.save();
  c.globalAlpha = on(t, '85 meters', 0.8);
  dot(px, 400 - ph + 10, 10, '#c9b9dd');
  line([[px, 400 - ph + 20], [px, 400 - ph * 0.42]], '#c9b9dd', 5);
  line([[px, 400 - ph * 0.42], [px - 12, 400]], '#c9b9dd', 5);
  line([[px, 400 - ph * 0.42], [px + 12, 400]], '#c9b9dd', 5);
  c.restore();
  label('a person', px, 440, on(t, '85 meters', 0.8), 18, muted, 'center');
  schematic(1);
}
function onlySpeed(t: number, g: number) {
  bg(g, 0.3, 140, 20);
  for (let i = 0; i < 24; i++) {
    const y = 100 + hash(i) * 520,
      x = ((hash(i + 5) * W - g * 900) % (W + 200) + W + 200) % (W + 200) - 100;
    line([[x, y], [x + 140, y]], '#ffd9c944', 1.5);
  }
  craft(640, 360, 1.6, 1, 0);
  label('no explosives', 104, 160, ease(t, 0.2, 1), 44, ink, 'left', 'title');
  label('only speed', 104, 220, on(t, 'only speed', 0.8), 44, coral, 'left', 'title');
  label('≈ 580 kg, coasting into the target', 104, 590, ease(t, 0.8, 1.6), 22, blush);
  schematic(1);
}
const dartLaunch = photo('dartLaunch', 0.5, 0.55, 'DART launches, Vandenberg, 24 November 2021 · NASA/Bill Ingalls', {
  z: 1.02,
  rate: 0.02,
  over: (t) => {
    label('24 Nov 2021', 104, 150, on(t, 'november', 0.8), 36, ink, 'left', 'title');
    label('Falcon 9 · Vandenberg, California', 106, 194, on(t, 'falcon', 0.8), 22, blush);
    label('a ten-month chase', 106, 228, on(t, '10month', 0.8), 22, blush);
  },
});
function dracoCam(t: number, g: number) {
  bg(g, 0.3, 120, 21);
  // a telescope barrel with its field of view opening toward the target
  const k = ease(t, 0.2, 1.2);
  c.save();
  c.globalAlpha = k;
  c.fillStyle = grad(240, 330, 0, 60, ['#f4ecf6', '#a99cf0', '#3b3c9a']);
  c.fillRect(160, 330, 240, 60);
  c.fillStyle = '#2a1d3a';
  c.fillRect(396, 336, 10, 48);
  c.restore();
  const fov = c.createLinearGradient(400, 360, 1100, 360);
  fov.addColorStop(0, 'rgba(255,217,201,0.28)');
  fov.addColorStop(1, 'rgba(255,217,201,0.03)');
  c.fillStyle = fov;
  c.beginPath();
  c.moveTo(406, 345);
  c.lineTo(1120, 230);
  c.lineTo(1120, 490);
  c.lineTo(406, 375);
  c.fill();
  dot(1000, 360, 5, '#ffffff');
  lensGlow(1000, 360, 30, '#ffe1cf', 0.5);
  label('DRACO', 280, 300, k, 40, ink, 'center', 'title');
  label('the only instrument', 280, 440, on(t, 'single instrument', 0.8), 22, blush, 'center');
  label('find the target · steer', 760, 560, on(t, 'find the target', 0.8), 26, ink, 'center');
  schematic(1);
}

// ── 06 The witness ────────────────────────────────────────────────────────
const liciaDart = square('liciaDart', 'LICIACube installed on DART, 2021 · NASA/Johns Hopkins APL/Ed Whitman', {
  w: 980,
  h: 650,
  cx: 760,
  z: 1.0,
  rate: 0.015,
  over: (t, _g, pt) => {
    label('the witness', 104, 150, ease(t, 0.2, 0.9), 40, ink, 'left', 'title');
    label('LICIACube · Italian Space Agency', 106, 194, on(t, 'liciacube', 0.8), 22, blush);
    label('built by Argotec, Turin · about shoebox size', 106, 228, on(t, 'argotec', 0.8), 20, blush);
    ringAt(...pt(0.5, 0.42), 70, on(t, 'liciacube', 0.8));
  },
});
function release(t: number, g: number) {
  bg(g, 0.3, 120, 22);
  const k = ease(t, cue('dart let it go') - 0.3, cue('dart let it go') + 3);
  craft(560 + 60 * k, 360, 1.4, 1);
  cube(560 + 60 * k - 60 - 210 * k, 360 + 40 * k, 1.4, 1);
  if (k > 0.05) arrow(500, 400, 500 - 200 * k, 420 + 30 * k, '#ffd9c999', 2);
  label('11 Sep 2022', 104, 160, on(t, '11th', 0.8), 40, ink, 'left', 'title');
  label('15 days before impact', 106, 206, on(t, '15 days', 0.8), 24, blush);
  label('DART lets it go', 640, 560, on(t, 'dart let it go', 0.8), 26, ink, 'center');
  schematic(1);
}
function twoRoutes(t: number, g: number) {
  bg(g, 0.3, 100, 23);
  const tx = 1040,
    ty = 330;
  didymos(tx + 40, ty + 70, 140, g);
  dimorphos(tx - 90, ty - 80, 34, 1);
  const k = ease(t, 0.2, 6);
  line([[260, 360], [mix(260, tx - 90, k), mix(360, ty - 80, k)]], '#f0878f', 4);
  craft(mix(260, tx - 90, k), mix(360, ty - 80, k), 1.1, 1 - ease(t, 5.8, 6.2));
  const pts: number[][] = [];
  const k2 = ease(t, 0.6, 9);
  for (let i = 0; i <= 60 * k2; i++) {
    const u = i / 60;
    pts.push([mix(120, 1180, u), 500 + 70 * Math.sin(u * Math.PI) - 40 * u]);
  }
  if (pts.length > 1) line(pts, '#ffd9c9', 3.5);
  if (pts.length) cube(pts[pts.length - 1][0], pts[pts.length - 1][1], 1.5, 1);
  label('DART · straight in', 220, 320, ease(t, 0.3, 1), 26, coral, 'left', 'title');
  label('LICIACube · its own route, minutes behind', 104, 636, on(t, 'took its own', 0.8), 24, blush);
  label('passes ≈ 58 km away', 1176, 590, on(t, 'fly past', 0.8), 24, ink, 'right', 'title');
  schematic(1);
}
function twoCams(t: number, g: number) {
  bg(g, 0.3, 100, 24);
  cube(260, 360, 4.2, 1);
  const cone = (ang: number, half: number, len: number, a: number, col: string) => {
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha = a;
    const gr = c.createLinearGradient(330, 360, 330 + len, 360);
    gr.addColorStop(0, col + '66');
    gr.addColorStop(1, col + '00');
    c.fillStyle = gr;
    c.beginPath();
    c.moveTo(340, 350);
    c.lineTo(340 + Math.cos(ang - half) * len, 350 + Math.sin(ang - half) * len);
    c.lineTo(340 + Math.cos(ang + half) * len, 350 + Math.sin(ang + half) * len);
    c.fill();
    c.restore();
  };
  cone(-0.12, 0.06, 900, on(t, 'leia', 0.8), '#ffd9c9');
  cone(0.16, 0.3, 840, on(t, 'luke', 0.8), '#a99cf0');
  label('LEIA · narrow, black-and-white', 700, 230, on(t, 'leia', 0.8), 30, blush, 'left', 'title');
  label('LUKE · wide, colour', 700, 560, on(t, 'luke', 0.8), 30, lilac, 'left', 'title');
  label('photograph what the impact threw up', 104, 150, on(t, 'its job', 0.8), 30, ink, 'left', 'title');
  schematic(1);
}

// ── 07 Finding the target ─────────────────────────────────────────────────
const marks: [number, string, string, string][] = [
  [-245, '−4 h 05', 'DART steers itself', 'took over'],
  [-73, '−73 min', 'Dimorphos found', '73 minutes'],
  [-50, '−50 min', 'steering toward it', '50 minutes'],
  [-2.5, '−2.5 min', 'steering stops', 'two and a half'],
];
function timelineBar(t: number, a: number) {
  const x0 = 140,
    x1 = 1140,
    y = 470;
  const X = (m: number) => x1 + ((x1 - x0) * Math.sign(m) * Math.sqrt(Math.abs(m))) / Math.sqrt(245);
  line([[x0, y], [x1, y]], '#c9b9dd88', 3);
  dot(x1, y, 9, coral);
  label('impact', x1, y + 44, a, 20, coral, 'center');
  marks.forEach(([m, when, what, ph]) => {
    const k = on(t, ph, 0.6);
    if (k <= 0.01) return;
    dot(X(m), y, 7, '#ffd9c9');
    line([[X(m), y], [X(m), y - 60]], '#ffd9c988', 2);
    const below = m === -50;
    if (below) line([[X(m), y], [X(m), y + 40]], '#ffd9c988', 2);
    label(when, X(m), below ? y + 76 : y - 110, k, 24, ink, 'center', 'title');
    label(what, X(m), below ? y + 104 : y - 78, k, 18, blush, 'center');
  });
}
/** DRACO's view as a noisy field: for hours only Didymos, a single point of light. */
function camField(g: number, a = 1) {
  fill();
  c.save();
  c.globalAlpha *= a;
  for (let i = 0; i < 60; i++) dot(hash(i * 3) * W, hash(i * 5) * H, 0.8 + hash(i) * 1.2, '#c9b9dd66');
  for (let i = 0; i < 1400; i++) dot(hash(i * 1.7 + Math.floor(g * 8)) * W, hash(i * 2.3 + Math.floor(g * 8)) * H, 0.7, '#ffffff10');
  // the camera's frame corners
  for (const [x, y, sx, sy] of [
    [150, 90, 1, 1],
    [1130, 90, -1, 1],
    [150, 420, 1, -1],
    [1130, 420, -1, -1],
  ])
    line([[x, y + 40 * sy], [x, y], [x + 40 * sx, y]], '#ffd9c966', 2);
  lensGlow(700, 250, 40, '#ffffff', 0.7);
  dot(700, 250, 4, '#ffffff');
  c.restore();
}
function countdown(t: number, g: number) {
  camField(g);
  timelineBar(t, 1);
  label('26 September 2022', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  label('DART steers itself', 106, 194, on(t, 'took over', 0.8), 24, blush);
  const k = on(t, 'radio signal', 0.8);
  // a radio pulse crossing 11 million km in about 37 seconds, each way
  const u = ((t - cue('radio signal')) / 3) % 1;
  if (k > 0.01) {
    c.save();
    c.globalAlpha *= k;
    line([[160, 610], [1120, 610]], '#c9b9dd44', 1.5);
    lensGlow(mix(160, 1120, u), 610, 26, '#ffd9c9', 0.6);
    dot(mix(160, 1120, u), 610, 6, '#ffffff');
    c.restore();
    label('Earth', 104, 648, k, 18, muted);
    label('DART', 1176, 648, k, 18, muted, 'right');
    label('radio: ≈ 37 s each way', 640, 590, k, 24, ink, 'center', 'title');
  }
  tag('schematic of the camera view', 1);
}
function oneDot(t: number, g: number) {
  camField(g);
  ringAt(700, 250, 46, ease(t, 0.5, 1.2), '#ffd9c9', 2);
  label('Didymos', 760, 240, ease(t, 0.8, 1.5), 24, blush);
  label('for hours: one point of light', 104, 590, ease(t, 0.2, 1), 32, ink, 'left', 'title');
  tag('schematic of the camera view', 1);
}
// The real frame: two targets resolved, the small one picked out.
function countdown2(t: number, g: number) {
  fill();
  const z = 1.0 + 0.03 * t;
  framed(P.dracoTwo, W / 2, 250, W + 80, H + 80, z, 0.49, 0.45);
  const [x, y] = framedPoint(P.dracoTwo, W / 2, 250, W + 80, H + 80, z, 0.49, 0.45, 0.49, 0.45);
  ringAt(x, y, 40, on(t, 'smaller fainter', 0.6), coral, 3);
  label('Dimorphos', x + 50, y - 40, on(t, 'smaller fainter', 0.6), 24, coral, 'left', 'title');
  const [dx, dy] = framedPoint(P.dracoTwo, W / 2, 250, W + 80, H + 80, z, 0.49, 0.45, 0.25, 0.75);
  label('Didymos', dx, dy - 100, ease(t, 0.4, 1.2), 22, blush, 'center');
  scrim(200);
  timelineBar(t, 1);
  label('DART’s camera, about an hour before impact · ' + DRACO, 104, 636, ease(t, 0.5, 1.3), 18, muted);
  void g;
}
const dracoPair = square('dracoPair', 'Didymos (lower right) and Dimorphos, about 2½ minutes before impact · ' + DRACO, {
  size: 900,
  z: 1.0,
  rate: 0.03,
  fx: 0.5,
  fy: 0.5,
  over: (t, _g, pt) => {
    ringAt(...pt(0.504, 0.505), 40, ease(t, 0.4, 1.2));
    label('the last steering stops', 104, 150, ease(t, 0.2, 1), 32, ink, 'left', 'title');
    label('so the last pictures are as sharp as possible', 106, 192, on(t, 'as sharp', 0.8), 20, blush);
  },
});

// ── 08 The last eleven seconds ────────────────────────────────────────────
const dracoFull = square('dracoFull', 'Dimorphos, 11 s before impact, from 68 km · ' + DRACO, {
  size: 940,
  z: 1.0,
  rate: 0.025,
  over: (t) => {
    label('−11 s', 104, 160, ease(t, 0.1, 0.8), 52, ink, 'left', 'title');
    label('68 km away', 106, 210, on(t, '68', 0.8), 24, blush);
    label('a squat, rounded pile of boulders', 106, 590, on(t, 'squat', 0.8), 22, ink);
    label('no big craters at all', 1176, 590, on(t, 'no big craters', 0.8), 22, coral, 'right');
  },
});
const dracoPenult = square('dracoPenult', 'Last complete image, 1.8 s before impact · ' + DRACO, {
  w: 1040,
  h: 720,
  z: 1.0,
  rate: 0.03,
  over: (t) => {
    label('−1.8 s · 12 km', 104, 160, on(t, 'the last complete', 0.8), 44, ink, 'left', 'title');
    label('each pixel ≈ 5.5 cm', 106, 210, on(t, 'each pixel', 0.8), 26, blush);
  },
});
// DART's last frames in quick succession, as they came down.
function boulderSeq(t: number) {
  fill();
  const keys = ['seqA', 'seqB', 'seqC'];
  const i = Math.min(2, Math.floor(t / 0.65));
  framed(P[keys[i]], W / 2, H / 2, W + 80, W + 80, 1.0 + 0.04 * t, 0.5, 0.5);
  scrim(160);
  label('then the boulders filled the frame', 104, 590, ease(t, 0.1, 0.5), 30, ink, 'left', 'title');
  label('DART’s final seconds · ' + DRACO, 104, 636, ease(t, 0.2, 0.6), 18, muted);
}
// The real partial last image: only the top rows reached Earth.
function partialFrame(t: number) {
  fill();
  framed(P.dracoPartial, W / 2, H / 2 + 470, W + 80, W + 80, 1.0, 0.5, 0.04);
  scrim(160);
  label('the next picture only partly reached Earth', 104, 590, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
  label('DART’s partial last image, about 1 s before impact · ' + DRACO, 104, 636, ease(t, 0.4, 1.1), 18, muted);
}
// The surface rushing in, with the time and the speed over the real frame.
function strike(t: number) {
  fill();
  framed(P.dracoClose, W / 2, H / 2, W + 80, W + 80, 1.0 + 0.08 * t, 0.5, 0.5);
  c.fillStyle = 'rgba(13,10,30,0.35)';
  c.fillRect(-40, -40, W + 80, H + 80);
  label('23:14 UTC · 26 September 2022', 104, 150, ease(t, 0.1, 0.6), 34, ink, 'left', 'title');
  const k = on(t, '61 kilometers', 0.5);
  label('6.1 km/s', 104, 300, k, 110, t > cue('61 kilometers') - 0.2 && t < cue('61 kilometers') + 2 ? lime : ink, 'left', 'title');
  label('impact speed', 108, 350, k, 22, muted, 'left', 'caps');
  label('DART’s last full-resolution view of the surface · ' + DRACO, 104, 636, ease(t, 0.3, 1), 18, muted);
}
// Loss of signal: the screen goes black.
function lossSignal(t: number) {
  fill();
  label('signal lost', 640, 360, ease(t, 0.3, 0.7), 24, muted, 'center', 'caps');
}
const controlRoom = photo('controlRoom', 0.5, 0.4, 'DART mission operations, Johns Hopkins APL, 26 September 2022 · NASA', {
  z: 1.02,
  rate: 0.02,
  scrimH: 260,
  over: (t) => {
    label('the signal stopped — on purpose', 104, 590, ease(t, 0.2, 1), 30, ink, 'left', 'title');
  },
});

// ── 09 What the witness saw ───────────────────────────────────────────────
function tntBeat(t: number, g: number) {
  bg(g, 0.35, 80, 27);
  craft(400, 330, 1.9, 1);
  label('≈ 580 kg spacecraft', 400, 470, on(t, '600 kilograms', 0.8) || ease(t, 0.3, 1), 24, ink, 'center');
  const k = on(t, 'tons of tnt', 0.8);
  c.save();
  c.globalAlpha = k;
  for (let i = 0; i < 25; i++) {
    const x = 760 + (i % 5) * 64,
      y = 230 + Math.floor(i / 5) * 54;
    c.fillStyle = grad(x, y, 0, 40, ['#f0878f', '#8e3a43']);
    c.fillRect(x, y, 52, 40);
  }
  c.restore();
  label('energy ≈ 2.5 t of TNT', 920, 540, k, 30, ink, 'center', 'title');
  label('(each block 100 kg)', 920, 580, k, 18, muted, 'center');
  label('from speed alone', 104, 636, ease(t, 1, 2), 22, blush);
  schematic(1);
}
function flyby58(t: number, g: number) {
  bg(g, 0.3, 100, 28);
  const tx = 760,
    ty = 360;
  didymos(tx + 120, ty + 30, 80, g);
  dimorphos(tx, ty - 30, 22, 1);
  // the ejecta cone already flying
  for (let i = 0; i < 160; i++) {
    const ang = -2.6 + (hash(i) - 0.5) * 1.1,
      r = 30 + hash(i + 3) * 260 * ease(t, 0, 4);
    dot(tx + Math.cos(ang) * r, ty - 30 + Math.sin(ang) * r, 1 + hash(i + 7) * 2, '#ffd9c966');
  }
  const k = ease(t, 0.3, 8);
  const cx = mix(120, 1200, k),
    cy = 600 - 40 * Math.sin(k * Math.PI);
  line([[120, 600], [cx, cy]], '#ffd9c988', 2);
  cube(cx, cy, 1, 1);
  line([[tx, ty - 30], [tx, 560]], '#efc9ae66', 1.5);
  label('≈ 58 km', tx + 14, 500, on(t, '58', 0.8), 24, ink);
  label('about 3 minutes later', 104, 150, on(t, 'three minutes', 0.8), 34, ink, 'left', 'title');
  schematic(1);
}
const aftermath = square('lukeRays', 'LICIACube LUKE, 143 s after impact · ASI/NASA; Farnham et al. 2025, CC BY 4.0', {
  w: 1000,
  h: 860,
  cx: 700,
  cy: 400,
  z: 1.2,
  rate: 0.015,
  fx: 0.49,
  fy: 0.5,
  over: (t, _g, pt) => {
    ringAt(...pt(0.49, 0.52), 56, on(t, 'great cone', 0.8));
    label('Didymos', ...pt(0.52, 0.3), on(t, 'its pictures', 0.8), 22, blush, 'left');
    label('Dimorphos, inside the debris', ...pt(0.56, 0.6), on(t, 'great cone', 0.8), 20, coral);
    label('a great cone of debris', 104, 150, on(t, 'great cone', 0.8), 34, ink, 'left', 'title');
    label('streamers and rays of rock and dust', 106, 192, on(t, 'streamers', 0.8), 22, blush);
  },
});
function dustSeq(t: number) {
  fill();
  const keys = ['lcA', 'lcE', 'lcF'];
  const i = Math.min(2, Math.floor(t / 2.2));
  framed(P[keys[i]], W / 2, H / 2, 800, 740, 1.0 + 0.02 * t, 0.5, 0.5);
  label(['143 s', '178 s', '186 s'][i] + ' after impact', 104, 160, 1, 34, ink, 'left', 'title');
  label('the cloud hides the surface', 104, 590, on(t, 'it hid the surface', 0.8), 26, coral, 'left', 'italic');
  label('LICIACube LEIA, processed · ASI/Farnham et al. 2025, CC BY 4.0', 104, 636, ease(t, 0.3, 1), 18, muted);
}
function dustVeil(t: number, g: number) {
  fill();
  framed(P.lcF, W / 2, H / 2, 900, 800, 1.15 + 0.02 * t, 0.62, 0.4);
  for (let i = 0; i < 90; i++) {
    const x = 640 + (hash(i) - 0.5) * 900 + 10 * Math.sin(g * 0.4 + i),
      y = 360 + (hash(i + 1) - 0.5) * 600;
    lensGlow(x, y, 50 + 60 * hash(i + 2), '#c9b9dd', 0.05 * ease(t, 0, 3));
  }
  label('the blast was seen', 104, 160, on(t, 'seen the blast', 0.8), 34, ink, 'left', 'title');
  label('but not the wound', 104, 210, on(t, 'but not the wound', 0.8), 34, coral, 'left', 'title');
  label('LICIACube LEIA, 186 s after impact · ASI/Farnham et al. 2025, CC BY 4.0', 104, 636, ease(t, 0.3, 1), 18, muted);
}

// ── 10 A comet made by hand ───────────────────────────────────────────────
function webbHubble(t: number, g: number) {
  bg(g, 0.2, 60, 29);
  tile('webbImpact', 380, 340, 500, 500, 1.05 + 0.02 * t, 0.5, 0.5, ease(t, 0, 0.6));
  tile('hubble3', 900, 340, 400, 560, 1.0 + 0.01 * t, 0.5, 0.5, ease(t, 0.3, 0.9));
  label('Webb', 380, 628, ease(t, 0.4, 1), 22, ink, 'center', 'title');
  label('Hubble', 900, 650, ease(t, 0.6, 1.2), 22, ink, 'center', 'title');
  label('watching the impact at the same time', 640, 118, on(t, 'same time', 0.8), 24, blush, 'center');
  tag('NASA, ESA, CSA, STScI · NASA, ESA, J. Li (PSI)', 1, 672);
}
const soarTail = photo('soarTail', 0.5, 0.5, 'SOAR telescope, Chile, 28 September 2022 · CTIO/NOIRLab/SOAR/NSF/AURA/T. Kareta, M. Knight', {
  z: 1.02,
  rate: 0.02,
  over: (t) => {
    label('two days later', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
    label('a tail more than 10,000 km long', 106, 194, on(t, '10000', 0.8), 24, blush);
    label('pushed by the pressure of sunlight', 106, 228, on(t, 'pressure of sunlight', 0.8), 22, blush);
  },
});
const hubbleBoulders = photo('hubbleBoulders', 0.3, 0.6, 'Hubble, December 2022 · NASA, ESA, D. Jewitt (UCLA)', {
  z: 1.1,
  rate: 0.03,
  over: (t) => {
    label('months later', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
    label('37 boulders drifting away', 106, 194, on(t, '37 boulders', 0.8), 24, blush);
    label('too faint to see at this scale', 106, 228, on(t, 'drifting', 0.8), 18, muted);
  },
});
function boulderSwarm(t: number, g: number) {
  bg(g, 0.3, 60, 30);
  const cx = 360,
    cy = 380;
  dimorphos(cx, cy, 40, 1);
  for (let i = 0; i < 37; i++) {
    const ang = -0.9 + (hash(i) - 0.5) * 1.6,
      r = 90 + hash(i + 3) * 380 + 12 * t;
    const x = cx + Math.cos(ang) * r,
      y = cy + Math.sin(ang) * r * 0.7;
    dot(x, y, 2 + 5 * hash(i + 5) ** 3, '#ffd9c9');
  }
  // the largest boulder against a bus
  const k = on(t, 'seven meters', 0.8);
  panel(760, 470, 420, 150, k);
  rock(850, 545, 38, 30, 11, { a: k, boulders: 8 });
  c.save();
  c.globalAlpha = k;
  c.fillStyle = '#a99cf0';
  c.fillRect(950, 528, 160, 40);
  c.restore();
  label('≈ 7 m', 850, 610, k, 20, ink, 'center');
  label('a bus, 12 m', 1030, 610, k, 18, muted, 'center');
  label('≈ 1 km/h · a slow stroll', 104, 150, on(t, 'kilometer an hour', 0.8), 30, ink, 'left', 'title');
  schematic(1);
}
const hubbleTail = photo('hubbleTail', 0.4, 0.5, 'Hubble, 8 October 2022 · NASA, ESA, J.-Y. Li (PSI), J. DePasquale (STScI)', {
  z: 1.04,
  rate: 0.02,
  over: (t) => {
    label('all of it was part of Dimorphos', 104, 150, on(t, 'all of it', 0.8), 34, ink, 'left', 'title');
    label('something big had happened', 106, 194, on(t, 'something big', 0.8), 22, coral, 'left', 'italic');
  },
});

// ── 11 Thirty-three minutes ───────────────────────────────────────────────
function bars(rows: [string, number, string, number][], max: number, y0: number) {
  rows.forEach(([name, v, col, a], i) => {
    if (a <= 0.01) return;
    const y = y0 + i * 110,
      w = (900 * Math.min(v, max)) / max;
    c.save();
    c.globalAlpha = a;
    c.fillStyle = grad(240, y, w * a, 0, [col, col + 'aa']);
    c.fillRect(240, y, Math.max(3, w * a), 54);
    c.restore();
    label(name, 220, y + 36, a, 22, ink, 'right');
  });
}
function stopwatch(x: number, y: number, r: number, t: number, a: number) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = '#1a1030cc';
  c.fill();
  c.strokeStyle = '#ffd9c9aa';
  c.lineWidth = 3;
  c.stroke();
  for (let i = 0; i < 60; i++) {
    const q = (i / 60) * tau,
      L = i % 5 === 0 ? 0.86 : 0.92;
    line([[x + Math.cos(q) * r * L, y + Math.sin(q) * r * L], [x + Math.cos(q) * r * 0.97, y + Math.sin(q) * r * 0.97]], i % 5 === 0 ? '#ffd9c9cc' : '#c9b9dd66', i % 5 === 0 ? 3 : 1.5);
  }
  const q = -Math.PI / 2 + (t / 60) * tau * 4;
  line([[x, y], [x + Math.cos(q) * r * 0.8, y + Math.sin(q) * r * 0.8]], coral, 4);
  dot(x, y, 8, coral);
  c.restore();
}
function successBar(t: number, g: number) {
  bg(g, 0.3, 70, 31);
  label('the bar for success', 104, 150, ease(t, 0.2, 1), 36, ink, 'left', 'title');
  const k = on(t, '73 seconds', 0.8);
  stopwatch(880, 370, 200, t, ease(t, 0.1, 0.9));
  label('73 s', 104, 330, k, 96, ink, 'left', 'title');
  label('change in the orbit needed', 106, 380, k, 24, blush);
  label('set by NASA before launch', 104, 600, on(t, 'before launch', 0.8), 22, blush);
  schematic(1);
}
function earlyTicks(t: number, g: number) {
  bg(g, 0.3, 70, 32);
  const x0 = 140,
    w = 1000;
  // predicted ticks vs measured ticks drifting earlier night after night
  for (let i = 0; i < 9; i++) {
    const a = ease(t, 0.3 + i * 0.45, 0.8 + i * 0.45);
    const x = x0 + (i / 8) * w,
      drift = (i / 8) * 90 * on(t, 'arriving early', 2);
    line([[x, 300], [x, 360]], '#c9b9dd99', 2.5);
    c.save();
    c.globalAlpha = a;
    dot(x - drift, 440, 8, coral);
    c.restore();
  }
  label('expected', 120, 330, 1, 20, muted, 'right');
  label('observed', 120, 446, ease(t, 0.3, 1), 20, coral, 'right');
  label('the eclipses were arriving early', 640, 580, on(t, 'arriving early', 0.8), 30, ink, 'center', 'title');
  label('night after night', 640, 200, on(t, 'night after night', 0.8), 24, blush, 'center');
  schematic(1);
}
function periodCounter(t: number, g: number) {
  bg(g, 0.3, 70, 33);
  const k = ease(t, cue('to about') - 0.2, cue('23') + 0.4);
  const mins = Math.round(mix(55, 23, k));
  label('one orbit', 640, 200, 1, 22, muted, 'center', 'caps');
  label('11 h ' + String(mins).padStart(2, '0') + ' min', 640, 330, 1, 110, ink, 'center', 'title');
  label('from 11 h 55 min', 640, 420, on(t, '55 minutes', 0.8), 26, blush, 'center');
  const ring = clamp(k);
  c.save();
  c.strokeStyle = '#f0878f';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(640, 300, 230, -Math.PI / 2, -Math.PI / 2 + tau * ring * (32 / 715));
  c.stroke();
  c.restore();
  label('shorter', 640, 600, ease(t, cue('23'), cue('23') + 0.8), 26, coral, 'center', 'italic');
}
function times25(t: number, g: number) {
  bg(g, 0.3, 70, 34);
  const k1 = ease(t, 0, 0.6),
    k2 = on(t, '33 minutes', 1.4);
  bars(
    [
      ['target', 73, '#a99cf0', k1],
      ['result', 1995, '#f0878f', k2],
    ],
    2100,
    250,
  );
  label('73 s', 260, 236, k1, 22, ink);
  const spoken = t > cue('33 minutes') - 0.2 && t < cue('more than') + 0.4;
  label('33 min 15 s', 260, 346, k2, 40, spoken ? lime : ink, 'left', 'title');
  label('more than 25 × the target', 640, 600, on(t, '25 times', 0.8), 34, ink, 'center', 'title');
}
function orbitShrink(t: number, g: number) {
  bg(g, 0.3, 90, 35);
  const cx = 640,
    cy = 380,
    k = on(t, '37 meters', 1.5);
  orbit(cx, cy, 440, 160, 1);
  const rx = 440 - 34 * k,
    ry = 160 - 26 * k;
  orbit(cx + 18 * on(t, 'stretched', 1.5), cy, rx, ry, k, '#f0878f', false);
  didymos(cx, cy, 110, g);
  const ph = g * 0.35;
  dimorphos(cx + 18 * on(t, 'stretched', 1.5) + Math.cos(ph) * rx, cy + Math.sin(ph) * ry, 24, 1);
  label('≈ 37 m closer', 104, 150, on(t, '37 meters', 0.8), 34, ink, 'left', 'title');
  label('orbit now slightly stretched', 106, 194, on(t, 'stretched', 0.8), 22, blush);
  label('(change exaggerated)', 104, 636, k, 18, muted);
  schematic(1);
}

// ── 12 The recoil ─────────────────────────────────────────────────────────
function puzzle7(t: number, g: number) {
  bg(g, 0.3, 70, 36);
  const k1 = on(t, 'seven minutes', 0.8),
    k2 = on(t, 'changed by 33', 0.8);
  const pre = 1 - k1;
  if (pre > 0.01) {
    c.save();
    c.globalAlpha *= pre;
    dimorphos(820, 390, 120, 1);
    const hx = mix(160, 690, clamp((t - 0.6) / 3.2));
    craft(hx, 390, 0.6, 1);
    label('if DART simply stopped and pushed…', 104, 600, ease(t, 1, 1.8), 24, blush);
    c.restore();
  }
  bars(
    [
      ['DART alone', 7, '#a99cf0', k1],
      ['measured', 33, '#f0878f', k2],
    ],
    36,
    270,
  );
  label('≈ 7 min', 260, 256, k1, 24, ink);
  label('≈ 33 min', 260, 366, k2, 24, ink);
  label('here is the puzzle', 104, 150, ease(t, 0.1, 0.8), 36, ink, 'left', 'title');
  label('where did the extra push come from?', 104, 600, ease(t, cue('changed by 33') + 0.8, cue('changed by 33') + 1.6), 24, coral, 'left', 'italic');
}
function recoilCone(t: number, g: number) {
  fill();
  c.save();
  c.globalAlpha = 0.55;
  framed(P.hubbleTail, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.012 * t, 0.4, 0.5);
  c.restore();
  void g;
  const cx = 520,
    cy = 380,
    k = ease(t, 0.3, 5);
  // ejecta thrown back toward where DART came from
  for (let i = 0; i < 380; i++) {
    const ang = Math.PI + (hash(i) - 0.5) * 1.2,
      r = 120 + hash(i + 3) * 520 * k;
    dot(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.9, 1 + 2.5 * hash(i + 5), `rgba(255,217,201,${0.25 + 0.4 * hash(i + 9)})`);
  }
  dimorphos(cx + 60 * on(t, 'recoils', 2), cy, 120, 1, { light: -2.8, crater: [Math.PI, 0.5, 0.12] });
  arrow(cx + 150, cy, cx + 150 + 220 * on(t, 'recoils', 1.2), cy, coral, 5);
  label('recoil', cx + 260, cy - 30, on(t, 'recoils', 0.8), 26, coral, 'center', 'title');
  label('debris thrown backward', 120, 150, ease(t, 0.3, 1.2), 28, ink, 'left', 'title');
  label('acts like a rocket’s exhaust', 120, 194, on(t, 'exhaust', 0.8), 22, blush);
  label('drawn over Hubble’s view of the real debris tail · NASA, ESA, J.-Y. Li (PSI)', 104, 636, ease(t, 0.5, 1.2), 18, muted);
  schematic(1);
}
function betaLedger(t: number, g: number) {
  bg(g, 0.3, 70, 38);
  const k1 = ease(t, 0.3, 1),
    k2 = on(t, 'the debris added', 1.2) || on(t, '36', 1.2);
  const unit = 250,
    x0 = 190;
  c.save();
  c.globalAlpha = k1;
  c.fillStyle = grad(x0, 290, unit, 0, ['#a99cf0', '#6d5fc4']);
  c.fillRect(x0, 290, unit, 120);
  c.restore();
  c.save();
  c.globalAlpha = k2;
  c.fillStyle = grad(x0 + unit, 290, unit * 2.6, 0, ['#f0878f', '#8e3a43']);
  c.fillRect(x0 + 4 + unit, 290, unit * 2.6 * k2, 120);
  c.restore();
  label('spacecraft', x0 + unit / 2, 450, k1, 24, ink, 'center');
  label('debris ≈ 2.6 ×', x0 + 4 + unit + (unit * 2.6) / 2, 450, k2, 24, ink, 'center');
  const s = on(t, '36', 0.6);
  label('β ≈ 3.6', 640, 230, s, 80, t > cue('36') - 0.2 && t < cue('36') + 2.4 ? lime : ink, 'center', 'title');
  label('beta = total push ÷ the spacecraft’s own push', 640, 520, on(t, 'called beta', 0.8), 22, blush, 'center');
  label('if Dimorphos were as dense as Didymos', 640, 560, on(t, 'as dense as', 0.8), 20, muted, 'center');
  schematic(1);
}
function dvBeat(t: number, g: number) {
  bg(g, 0.3, 70, 39);
  label('change in orbital speed', 640, 220, ease(t, 0.2, 1), 22, muted, 'center', 'caps');
  label('under 3 mm/s', 640, 340, on(t, 'under three', 0.8), 96, ink, 'center', 'title');
  // a snail's pace for scale: about 1 mm/s
  const x = 400 + 120 * ((t * 0.08) % 1);
  rock(x, 470, 22, 14, 21, { a: on(t, 'under three', 0.8), boulders: 0 });
  label('a garden snail crawls at about 1 mm/s', 640, 560, on(t, 'millimeters', 0.8), 22, blush, 'center');
}

// ── 13 A pile of rubble ───────────────────────────────────────────────────
const rubblePhoto = square('dracoClose', 'Boulders on Dimorphos, DART’s final seconds · ' + DRACO, {
  w: W + 80,
  h: H + 80,
  z: 1.0,
  rate: 0.02,
  fy: 0.5,
  over: (t) => {
    label('why did it throw out so much?', 104, 150, ease(t, 0.1, 0.8), 36, ink, 'left', 'title');
    label('because it is barely held together', 106, 194, on(t, 'barely held', 0.8), 22, coral, 'left', 'italic');
  },
});
function rubblePile(t: number, g: number) {
  bg(g, 0.3, 60, 40);
  const cx = 640,
    cy = 370,
    R = 250;
  c.save();
  c.beginPath();
  c.ellipse(cx, cy, R, R * 0.85, 0, 0, tau);
  c.fillStyle = '#1d1026';
  c.fill();
  c.clip();
  // fine gravel first, then angular boulders of very different sizes on top
  for (let i = 0; i < 900; i++) {
    const a = hash(i * 1.7) * tau,
      r = Math.sqrt(hash(i * 1.7 + 1)) * R,
      x = cx + Math.cos(a) * r,
      y = cy + Math.sin(a) * r * 0.85,
      v = 40 + 90 * hash(i * 1.7 + 2);
    c.fillStyle = `rgba(${v + 40},${v * 0.75},${v * 0.8},${0.5 * ease(t, 0.1, 1)})`;
    c.fillRect(x, y, 1.6 + 2 * hash(i + 9), 1.6 + 2 * hash(i + 9));
  }
  for (let i = 0; i < 150; i++) {
    const a = hash(i) * tau,
      r = Math.sqrt(hash(i + 1)) * R,
      x = cx + Math.cos(a) * r,
      y = cy + Math.sin(a) * r * 0.85,
      s = 5 + 58 * hash(i + 2) ** 3,
      n = 5 + Math.floor(hash(i + 5) * 4),
      rot = hash(i + 6) * tau,
      al = ease(t, 0.1 + hash(i + 4) * 2, 0.6 + hash(i + 4) * 2);
    const pts: [number, number][] = [];
    for (let j = 0; j < n; j++) {
      const q = rot + (j / n) * tau + (hash(i * 7 + j) - 0.5) * 0.7,
        rr = s * (0.6 + 0.5 * hash(i * 11 + j));
      pts.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.8]);
    }
    c.save();
    c.globalAlpha *= al;
    c.beginPath();
    pts.forEach(([px, py], j) => (j ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
    const lv = 0.55 + 0.45 * hash(i + 8);
    c.fillStyle = grad(x - s, y - s, s * 1.4, s * 1.4, [`rgb(${Math.round(232 * lv)},${Math.round(196 * lv)},${Math.round(190 * lv)})`, `rgb(${Math.round(92 * lv)},${Math.round(58 * lv)},${Math.round(78 * lv)})`, '#120a1a']);
    c.fill();
    c.strokeStyle = 'rgba(10,5,14,0.8)';
    c.lineWidth = 1.5;
    c.stroke();
    c.restore();
  }
  c.restore();
  label('a rubble pile', 104, 150, on(t, 'rubble pile', 0.8), 38, ink, 'left', 'title');
  label('boulders and gravel', 106, 194, on(t, 'boulders and gravel', 0.8), 22, blush);
  label('held by its own feeble gravity', 106, 228, on(t, 'feeble gravity', 0.8), 22, blush);
  tag('schematic cross-section', 1);
}
function paperPressure(t: number, g: number) {
  bg(g, 0.3, 60, 41);
  // a table with a few sheets of paper settling down
  c.fillStyle = grad(0, 470, 0, 120, ['#8e5a52', '#3d1d2b']);
  c.fillRect(260, 470, 760, 40);
  for (let i = 0; i < 4; i++) {
    const k = ease(t, 0.6 + i * 0.5, 1.4 + i * 0.5),
      y = mix(250, 462 - i * 4, k);
    c.save();
    c.globalAlpha = k;
    c.fillStyle = '#efe7da';
    c.fillRect(420 + i * 3, y, 440, 4);
    c.restore();
  }
  label('a few pascals', 640, 190, on(t, 'pascals', 0.8), 64, ink, 'center', 'title');
  label('≈ the pressure of a few sheets of paper lying on a table', 640, 600, on(t, 'sheets of paper', 0.8), 24, blush, 'center');
  label('how strongly the grains stick together', 640, 250, on(t, 'grains stick', 0.8), 22, muted, 'center');
  schematic(1);
}
function sandVsRock(t: number, g: number) {
  bg(g, 0.3, 60, 42);
  const k = ease(t, 0.5, 4);
  for (const [cx, weak] of [
    [340, 0],
    [940, 1],
  ] as const) {
    c.fillStyle = grad(0, 400, 0, 260, weak ? ['#b79192', '#53283b'] : ['#714250', '#1d1026']);
    c.fillRect(cx - 250, 400, 500, 260);
    const r = weak ? 40 + 170 * k : 40 + 30 * k;
    c.fillStyle = night;
    c.beginPath();
    c.ellipse(cx, 400, r, r * (weak ? 0.42 : 0.7), 0, 0, Math.PI);
    c.fill();
    for (let i = 0; i < (weak ? 120 : 30); i++) {
      const a = -Math.PI / 2 + (hash(i) - 0.5) * 1.6,
        rr = 20 + hash(i + 2) * (weak ? 300 : 120) * k;
      dot(cx + Math.cos(a) * rr, 400 + Math.sin(a) * rr, 1.5 + 2 * hash(i + 5), '#ffd9c999');
    }
  }
  label('strong rock', 340, 180, ease(t, 0.2, 1), 30, ink, 'center', 'title');
  label('weak, like sand', 940, 180, on(t, 'like sand', 0.8), 30, coral, 'center', 'title');
  label('small crater, little debris', 340, 230, ease(t, 1, 2), 20, blush, 'center');
  label('huge crater, lots of debris', 940, 230, on(t, 'like sand', 0.8), 20, blush, 'center');
  schematic(1);
}
function prediction(t: number, g: number) {
  bg(g, 0.3, 80, 43);
  const k = ease(t, 1, 5);
  dimorphos(640, 380, 170 + 4 * t, 1, { light: -2.4, rot: 0.03 * t });
  c.save();
  c.globalAlpha = k;
  rock(640, 380, 170 * (1 + 0.25 * k), 143 * (1 - 0.15 * k), 4, { light: -2.4, a: 0.85 });
  c.restore();
  label('the bold prediction', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  label('no crater at all?', 104, 590, on(t, 'not find a crater', 0.8), 30, coral, 'left', 'title');
  label('just a different shape', 104, 636, on(t, 'different shape', 0.8), 24, blush);
  schematic(1);
}

// ── 14 Clues from afar ────────────────────────────────────────────────────
function shapeMorph(t: number, g: number) {
  bg(g, 0.3, 80, 44);
  const k = on(t, 'but longer', 3);
  rock(640, 380, (190 + 3 * t) * (1 + 0.3 * k), (160 + 2 * t) * (1 - 0.18 * k), 3, { light: -2.4, rot: 0.12 * Math.sin(g * 0.25) });
  const k0 = 1 - on(t, 'squat', 0.6);
  label('telescopes on Earth found clues', 104, 150, ease(t, 0.2, 0.9) * k0, 30, ink, 'left', 'title');
  label('from the way the eclipses changed', 106, 194, on(t, 'from the way', 0.8) * k0, 22, blush);
  lightCurve(760, 120, 400, 60, clamp((t - cue('from the way')) / 5), on(t, 'from the way', 0.8) * k0, { period: 0.3, shift: 0.02 * t });
  label('before: squat and rounded', 104, 150, ease(t, cue('squat') + 0.6, cue('squat') + 1.3), 30, ink, 'left', 'title');
  label('after: an oblong watermelon', 104, 600, on(t, 'oblong watermelon', 0.8), 34, coral, 'left', 'title');
  label('inferred from the eclipses · JPL-led team', 104, 640, ease(t, 0.5, 1.5), 18, muted);
  schematic(1);
}
function occultation(t: number, g: number) {
  bg(g, 0.2, 140, 45);
  // the pair's shadow sweeps across observers on Earth; each chord is a timed blink
  const k = ease(t, 0.3, 6);
  for (let i = 0; i < 22; i++) {
    const y = 180 + i * 18,
      a = ease(t, 0.3 + i * 0.12, 0.8 + i * 0.12);
    const w = 260 * Math.sqrt(Math.max(0, 1 - ((y - 380) / 210) ** 2));
    line([[140, y], [1140, y]], '#c9b9dd22', 1);
    if (w > 2) line([[640 - w, y], [640 + w, y]], `rgba(240,135,143,${0.8 * a})`, 3);
  }
  lensGlow(640 + 500 * (1 - k), 120, 30, '#ffffff', 0.7);
  label('22 stellar occultations', 104, 150, on(t, '22 occasions', 0.8), 34, ink, 'left', 'title');
  label('the pair passing in front of distant stars', 104, 636, on(t, 'distant stars', 0.8), 22, blush);
  schematic(1);
}
function sunOrbit(t: number, g: number) {
  bg(g, 0.25, 140, 46);
  lensGlow(640, 380, 90, '#ffe1cf', 0.6);
  sphere(640, 380, 28, ['#ffffff', '#fff4d8', '#ffd9a8', '#f0878f']);
  orbit(640, 380, 480, 200, 1, '#ffd9c9');
  const p = g * 0.15;
  dot(640 + Math.cos(p) * 480, 380 + Math.sin(p) * 200, 8, '#ffd9c9');
  label('both asteroids, around the Sun', 104, 150, on(t, 'around the sun', 0.8), 32, ink, 'left', 'title');
  label('≈ 0.15 s per orbit', 104, 590, on(t, 'seventh of a second', 0.8), 34, blush, 'left', 'title');
  label('one orbit ≈ 770 days', 104, 636, on(t, 'per orbit', 0.8), 20, muted);
  schematic(1);
}
function densitySand(t: number, g: number) {
  fill();
  c.save();
  c.globalAlpha = 0.5;
  framed(P.first1105, W / 2, H / 2, W + 80, W + 80, 1.1 + 0.015 * t, 0.5, 0.6);
  c.restore();
  void g;
  label('backdrop: Hera’s first close-up of the pair · ESA', 104, 636, ease(t, 0.5, 1.2), 18, muted);
  for (const [x, name, col] of [
    [420, 'Dimorphos', '#b79192'],
    [860, 'dry sand', '#d9bfa8'],
  ] as const) {
    const a = name === 'dry sand' ? on(t, 'dry sand', 0.8) : ease(t, 0.2, 1);
    c.save();
    c.globalAlpha = a;
    c.fillStyle = grad(x - 120, 280, 0, 260, [col, '#53283b']);
    c.fillRect(x - 120, 300, 240, 240);
    c.strokeStyle = '#efc9ae88';
    c.lineWidth = 2;
    c.strokeRect(x - 120, 300, 240, 240);
    c.restore();
    label(name, x, 280, a, 26, ink, 'center', 'title');
  }
  label('≈ 1.5 t per m³', 420, 580, ease(t, 0.6, 1.4), 24, blush, 'center');
  label('≈ 1.5–1.7 t per m³', 860, 580, on(t, 'dry sand', 0.8), 24, blush, 'center');
  label('only about as dense as dry sand', 640, 160, on(t, 'as dense as', 0.8), 30, ink, 'center', 'title');
  schematic(1);
}

// ── 15 Three suspects (mid-point re-hook) ─────────────────────────────────
const rehook = photo('stacked', 0.5, 0.45, 'The last view of the whole moon, 11 s before impact · ' + DRACO, {
  z: 1.12,
  rate: 0.025,
  over: (t) => {
    label('four years later', 104, 150, ease(t, 0.1, 0.8), 34, ink, 'left', 'title');
    label('the wound itself had never been seen', 106, 194, on(t, 'the wound itself', 0.8), 24, coral, 'left', 'italic');
  },
});
const suspectsRows: [string, string, string][] = [
  ['a deep crater', 'like a bullet hole', 'dug a deep'],
  ['a new shape', 'slumped, no clear crater', 'slumped'],
  ['almost no change', 'hidden under settling dust', 'or maybe beneath'],
];
function suspectCard(i: number, x: number, y: number, a: number, g: number, check = 0, live = 0, sc = 1) {
  if (a <= 0.01) return;
  c.save();
  c.translate(x, y);
  c.scale(sc, sc);
  c.translate(-x, -y);
  panel(x - 170, y - 210, 340, 420, a, '#1a1230f0');
  c.save();
  c.globalAlpha *= a;
  if (i === 0) {
    dimorphos(x, y - 50, 104, 1, { crater: [Math.PI, 0.22, 0.1 + 0.3 * live] });
  } else if (i === 1) {
    rock(x, y - 50, mix(100, 124, live), mix(86, 68, live), 3, { crater: [Math.PI, 0.9, 0.15 * live] });
  } else {
    dimorphos(x, y - 50, 104, 1);
    for (let k = 0; k < 30; k++) lensGlow(x + (hash(k) - 0.5) * 240 + 12 * Math.sin(g * 0.5 + k), y - 50 + (hash(k + 1) - 0.5) * 170 + 20 * live, 30, '#c9b9dd', 0.06 + 0.02 * Math.sin(g + k));
  }
  c.restore();
  label('suspect ' + (i + 1), x, y - 170, a, 18, muted, 'center', 'caps');
  label(suspectsRows[i][0], x, y + 110, a, 30, ink, 'center', 'title');
  label(suspectsRows[i][1], x, y + 150, a, 20, blush, 'center');
  if (check > 0.01) {
    c.save();
    c.globalAlpha = check;
    c.strokeStyle = '#ffd9c9';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(x + 110, y - 170);
    c.lineTo(x + 132, y - 144);
    c.lineTo(x + 170, y - 198);
    c.stroke();
    c.restore();
  }
  c.restore();
}
function suspects(t: number, g: number) {
  bg(g, 0.3, 60, 48);
  const starts = suspectsRows.map((r, i) => (i === 0 ? Math.min(cue(r[2]), 0.3) : cue(r[2])));
  const active = starts.reduce((m, s0, i) => (t >= s0 - 0.2 ? i : m), 0);
  suspectsRows.forEach((r, i) => {
    const a = i === 0 ? Math.max(on(t, r[2], 0.6), ease(t, 0.3, 0.9)) : on(t, r[2], 0.6);
    const focus = i === active ? 1 : 0.55;
    const live = clamp((t - starts[i]) / 3);
    suspectCard(i, 260 + i * 380, 390, a * focus, g, 0, live, i === active ? 1.05 : 0.94);
  });
  label('the case had three suspects', 640, 130, ease(t, 0.1, 0.8), 30, ink, 'center', 'title');
  schematic(1);
}
function backToScene(t: number, g: number) {
  bg(g, 0.25, 140, 49);
  const k = ease(t, 0.5, 4.5);
  dot(220, 520, 14, '#a99cf0');
  label('Earth', 220, 570, 1, 20, ink, 'center');
  didymos(1040, 260, 60, g);
  dimorphos(970, 220, 14, 1);
  const pts: number[][] = [];
  for (let i = 0; i <= 80 * k; i++) {
    const u = i / 80;
    pts.push([mix(220, 1000, u), mix(520, 250, u) - 160 * Math.sin(u * Math.PI)]);
  }
  if (pts.length > 1) line(pts, '#ffd9c9', 2.5);
  if (pts.length) craft(pts[pts.length - 1][0], pts[pts.length - 1][1], 0.5, 1);
  label('telescopes could narrow it down', 104, 150, ease(t, 0.2, 1), 30, ink, 'left', 'title');
  label('only a visit could settle it', 104, 194, on(t, 'only a visit', 0.8), 26, coral, 'left', 'italic');
  label('someone had to go back to the scene', 640, 640, on(t, 'go back', 0.8), 24, blush, 'center');
  schematic(1);
}

// ── 17 The detective ──────────────────────────────────────────────────────
const heraLaunch = photo('heraLaunch', 0.5, 0.42, 'Hera launches, Cape Canaveral, 7 October 2024 · ESA – S. Corvaja', {
  z: 1.0,
  rate: 0.02,
  over: (t) => {
    label('Hera', 104, 150, ease(t, 0.2, 1), 48, ink, 'left', 'title');
    label('European Space Agency', 106, 196, ease(t, 0.6, 1.4), 22, blush);
    label('built to arrive after the crash', 106, 230, on(t, 'after the crash', 0.8), 22, blush);
    label('7 Oct 2024 · Falcon 9', 106, 590, on(t, '7th of october', 0.8), 24, ink);
  },
});
const heraBuilt = photo('heraBuilt', 0.5, 0.5, 'Hera in testing · ESA', {
  z: 1.03,
  rate: 0.02,
  over: (t) => {
    label('two framing cameras', 104, 150, on(t, 'framing cameras', 0.8), 32, ink, 'left', 'title');
    label('Jena-Optronik · operated with DLR', 106, 194, on(t, 'jenaoptronik', 0.8), 22, blush);
  },
});
function instruments(t: number, g: number) {
  bg(g, 0.3, 90, 50);
  craft(640, 380, 2.4, 1, 0, 1);
  const items: [string, number, number, string][] = [
    ['2 framing cameras', 600, 240, 'framing cameras'],
    ['thermal camera · Japan', 380, 520, 'thermal camera'],
    ['many-colour camera', 900, 520, 'many colors'],
    ['2 small satellites', 640, 600, 'two small satellites'],
  ];
  items.forEach(([s, x, y, ph]) => {
    const a = on(t, ph, 0.6) || (ph === 'framing cameras' ? 1 : 0);
    line([[640, 380], [x, y]], `rgba(255,217,201,${0.5 * a})`, 1.5);
    panel(x - 140, y - 30, 280, 46, a);
    label(s, x, y, a, 20, ink, 'center');
  });
  if (on(t, 'two small satellites', 0.8) > 0) {
    cube(470, 330, 1, on(t, 'two small satellites', 0.8));
    cube(810, 330, 1, on(t, 'two small satellites', 0.8));
  }
  label('Hera', 104, 150, ease(t, 0.1, 0.8), 40, ink, 'left', 'title');
  schematic(1);
}
function massQ(t: number, g: number) {
  bg(g, 0.3, 70, 51);
  // a balance: Dimorphos on one pan, a question mark on the other
  const tilt = 0.12 * Math.sin(g * 0.8) * (1 - ease(t, 3, 6));
  c.save();
  c.translate(640, 330);
  c.rotate(tilt);
  line([[-380, 0], [380, 0]], '#efc9ae', 6);
  c.restore();
  line([[640, 330], [640, 520]], '#efc9ae', 6);
  dimorphos(640 - 380 * Math.cos(tilt), 330 - 380 * Math.sin(tilt) - 90, 84, 1);
  label('?', 640 + 380 * Math.cos(tilt), 330 + 380 * Math.sin(tilt) - 30, 1, 130, coral, 'center', 'title');
  label('measure everything DART could not', 104, 590, on(t, 'measure everything', 0.8), 30, ink, 'left', 'title');
  label('and finally weigh Dimorphos', 104, 636, on(t, 'put a mass', 0.8), 24, blush);
  schematic(1);
}

// ── 18 A detour past Mars ─────────────────────────────────────────────────
function marsRoute(t: number, g: number) {
  bg(g, 0.3, 120, 52);
  const mx = 520,
    my = 400;
  lensGlow(mx, my, 160, '#f0878f', 0.25);
  sphere(mx, my, 110, ['#ffe1cf', '#f0878f', '#8e3a43', '#2a1424']);
  const k = ease(t, 0.3, 7);
  const pts: number[][] = [];
  for (let i = 0; i <= 90 * k; i++) {
    const u = i / 90,
      x = mix(80, 1200, u),
      y = 640 - 520 * u + 260 * Math.exp(-(((x - mx) / 210) ** 2)) * -0.6;
    pts.push([x, y]);
  }
  if (pts.length > 1) line(pts, '#ffd9c9', 3);
  if (pts.length) craft(pts[pts.length - 1][0], pts[pts.length - 1][1], 0.45, 1);
  label('Mars', mx, my + 150, 1, 22, ink, 'center', 'title');
  label('12 March 2025', 104, 150, ease(t, 0.1, 0.7), 34, ink, 'left', 'title');
  label('≈ 5,000 km above the planet', 106, 194, ease(t, 0.3, 0.9), 22, blush);
  label('gravity bends the route', 106, 228, on(t, 'bend the route', 0.8), 22, blush);
  schematic(1);
}
// ── 19 Arrival ────────────────────────────────────────────────────────────
const firstClose = square('first1105', 'Hera’s first close-up, 5 November 2026, from 60 km · ESA', {
  size: 760,
  cx: 700,
  cy: 280,
  z: 1.0,
  rate: 0.01,
  over: (t, _g, pt) => {
    label('early November 2026', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
    label('two worlds, not points of light', 106, 194, on(t, 'no longer points', 0.8), 22, blush);
    ringAt(...pt(410 / 1020, 848 / 1020), 22, on(t, 'and dimorphos', 0.8));
    label('Dimorphos', ...pt(445 / 1020, 852 / 1020), on(t, 'and dimorphos', 0.8), 20, blush);
  },
});
function slowLoops(t: number, g: number) {
  bg(g, 0.3, 110, 53);
  const cx = 640,
    cy = 370;
  didymos(cx, cy, 110, g);
  dimorphos(cx + 170, cy - 60, 22, 1);
  // a slow rectangular-ish loop around the pair
  const rect: number[][] = [
    [cx - 330, cy - 200],
    [cx + 330, cy - 200],
    [cx + 330, cy + 200],
    [cx - 330, cy + 200],
    [cx - 330, cy - 200],
  ];
  c.save();
  c.setLineDash([8, 10]);
  line(rect, '#ffd9c988', 2);
  c.restore();
  const u = (t * 0.03) % 1,
    seg = Math.floor(u * 4),
    f = u * 4 - seg;
  const hx = mix(rect[seg][0], rect[seg + 1][0], f),
    hy = mix(rect[seg][1], rect[seg + 1][1], f);
  craft(hx, hy, 0.45, 1);
  label('25–30 km out', cx + 330, cy - 216, on(t, '25 to 30', 0.8), 22, ink, 'right');
  label('≈ 12 cm/s', 104, 150, on(t, '12 centimeters', 0.8), 40, ink, 'left', 'title');
  label('far slower than walking (≈ 140 cm/s)', 106, 196, on(t, 'person walks', 0.8), 22, blush);
  label('gravity too weak for a normal orbit', 104, 636, on(t, 'so weak', 0.8), 20, muted);
  schematic(1);
}
const halfHidden = square('halfhidden', 'Hera framing camera, November 2026 · ESA', {
  size: 1000,
  z: 1.2,
  rate: 0.03,
  fx: 0.43,
  fy: 0.46,
  over: (t, _g, pt) => {
    ringAt(...pt(341 / 1020, 398 / 1020), 34, ease(t, 0.5, 1.3));
    label('one picture caught a familiar event', 104, 150, ease(t, 0.2, 1), 30, ink, 'left', 'title');
  },
});

// ── 20 The eclipse up close ───────────────────────────────────────────────
function clockCallback(t: number, g: number) {
  bg(g, 0.3, 70, 54);
  lightCurve(140, 280, 1000, 130, clamp(t / 2), 1, { period: 0.5, depth: 0.5 });
  label('remember the clock made of shadows?', 640, 160, ease(t, 0.1, 0.8), 32, ink, 'center', 'title');
  tag('schematic · from chapter 4', 1, 620);
}
function eclipse1123(t: number, g: number) {
  bg(g, 0.2, 60, 55);
  tile('eclipse1123', 640, 360, 420, 486, 1.0 + 0.01 * t, 0.5, 0.5, ease(t, 0, 0.6));
  label('23 November 2026', 104, 150, ease(t, 0.2, 1), 32, ink, 'left', 'title');
  label('Dimorphos’ shadow on Didymos', 104, 194, on(t, 'shadow fell', 0.8), 22, blush);
  label('seen from tens of kilometres', 1176, 590, on(t, 'tens of', 0.8), 22, ink, 'right');
  label('Hera, released 23 Nov 2026 · ESA (small original)', 104, 636, ease(t, 0.5, 1.3), 18, muted);
}
const SHADE_SPOT: [number, number] = [574 / 1020, 479 / 1020];
const shadePhoto = square('shade1214', 'Dimorphos’ shadow crossing Didymos, 10 December 2026 · ESA', {
  size: 1000,
  z: 1.25,
  rate: 0.03,
  fx: 0.52,
  fy: 0.42,
  over: (t, _g, pt) => {
    ringAt(...pt(...SHADE_SPOT), 50, on(t, 'shadow sliding', 0.8) || ease(t, 1, 1.8));
    ringAt(...pt(579 / 1020, 309 / 1020), 30, ease(t, 0.5, 1.2), '#ffd9c9', 2);
    label('the little moon', ...pt(620 / 1020, 280 / 1020), ease(t, 0.8, 1.5), 18, blush);
    label('its shadow', ...pt(640 / 1020, 520 / 1020), on(t, 'shadow sliding', 0.8) || ease(t, 1, 1.8), 18, coral);
    label('December · caught again', 104, 150, ease(t, 0.2, 1), 32, ink, 'left', 'title');
  },
});
function dipToSpot(t: number, g: number) {
  fill();
  tile('shade1214', 880, 340, 560, 560, 2.0 + 0.02 * t, SHADE_SPOT[0], SHADE_SPOT[1], 1);
  const [sx, sy] = tilePoint('shade1214', 880, 340, 560, 560, 2.0 + 0.02 * t, SHADE_SPOT[0], SHADE_SPOT[1], SHADE_SPOT[0], SHADE_SPOT[1]);
  ringAt(sx, sy, 60, ease(t, 0.8, 1.6));
  lightCurve(110, 300, 420, 90, 1, ease(t, 0, 0.6), { period: 1, depth: 0.55, shift: 0 });
  const k = on(t, 'a dark spot', 1);
  arrow(330, 450, mix(330, sx - 70, k), mix(450, sy, k), '#ffd9c9', 2.5);
  label('the tiny dip in light…', 104, 200, ease(t, 0.2, 1), 26, ink, 'left', 'title');
  label('…is a dark spot moving over a mountain of rock', 104, 590, on(t, 'a dark spot', 0.8), 26, coral, 'left', 'italic');
  label('Hera framing camera, 10 December 2026 · ESA', 104, 636, ease(t, 0.5, 1.2), 18, muted);
}

// ── 21 The crater (payoff) ────────────────────────────────────────────────
// Hera's whole field first, pushing in on the small moon; the wound is ringed when named.
function craterHero(t: number) {
  fill();
  const z = 1.3 + 0.1 * t;
  framed(P.crater1107, 700, 560, 1100, 1100, z, CR_DIM[0], CR_DIM[1]);
  const [x, y] = framedPoint(P.crater1107, 700, 560, 1100, 1100, z, CR_DIM[0], CR_DIM[1], CR_DIM[0], CR_DIM[1]);
  ringAt(x, y, 44 * z, on(t, 'showed the wound', 0.8), coral, 3);
  label('Dimorphos', x + 56 * z, y - 30, ease(t, 0.6, 1.3), 22, blush);
  scrim(200);
  label('25 November 2026 · Berlin', 104, 548, ease(t, 0.2, 1), 30, ink, 'left', 'title');
  label('the Hera team shows the wound', 106, 590, on(t, 'showed the wound', 0.8), 26, coral, 'left', 'italic');
  label('Hera framing camera, November 2026 · ESA', 104, 636, ease(t, 0.4, 1.2), 18, muted);
}
const CR_BODY = { cx: 0.51, cy: 0.51, w: 0.5 },
  DE_BODY = { cx: 0.51, cy: 0.575, w: 0.375 };
const crZoom = (t: number) => 1.05 + 0.01 * t;
/** The enlarged Hera view of Dimorphos with the crater's approximate extent. */
function craterView(t: number, outline: number) {
  const z = crZoom(t);
  framed(P.enlCrater, W / 2, H / 2, 720, 720, z, CR_BODY.cx, CR_BODY.cy);
  const pt = (px: number, py: number) => framedPoint(P.enlCrater, W / 2, H / 2, 720, 720, z, CR_BODY.cx, CR_BODY.cy, px, py);
  if (outline > 0.01) {
    const [x, y] = pt(CR_BODY.cx, CR_BODY.cy + 0.01),
      rx = 0.2 * 720 * z,
      ry = 0.14 * 720 * z;
    c.save();
    c.globalAlpha *= outline;
    c.strokeStyle = coral;
    c.lineWidth = 3;
    c.setLineDash([12, 9]);
    c.beginPath();
    c.ellipse(x, y, rx, ry, -0.08, 0, tau * outline);
    c.stroke();
    c.restore();
  }
  return pt;
}
// DART's last whole view dissolves into Hera's, the two bodies matched in size and place.
function enlCrater(t: number, g: number) {
  fill();
  const k = ease(t, 0.4, 2.0);
  const zd = crZoom(t) * (CR_BODY.w / DE_BODY.w);
  if (k < 1) framed(P.dracoEarly, W / 2, H / 2, 720, 720, zd, DE_BODY.cx, DE_BODY.cy);
  c.save();
  c.globalAlpha *= k;
  craterView(t, on(t, 'enormous', 1.4));
  c.restore();
  scrim(150);
  label('before · DART, 2022', 104, 150, 1 - ease(t, 0.4, 1.0), 30, ink, 'left', 'title');
  label('after · Hera, 2026', 104, 150, ease(t, 1.4, 2.0), 30, coral, 'left', 'title');
  label('not a neat hole', 106, 194, on(t, 'neat hole', 0.6), 24, blush);
  label('a crater the size of a sports stadium', 104, 590, on(t, 'sports stadium', 0.8), 26, ink, 'left', 'title');
  label('crater outline approximate', 1176, 590, on(t, 'enormous', 0.8), 18, coral, 'right');
  tag('Hera frame enlarged; fine detail is softened', k, 118);
  label(k < 0.5 ? 'DART, 11 s before impact · ' + DRACO : 'Dimorphos, enlarged from Hera’s framing camera · ESA', 104, 636, ease(t, 0.2, 0.8), 18, muted);
  void g;
}
// Orient first: edge to edge; then how much of that width the crater takes.
function widthGauge(t: number, g: number) {
  fill();
  const T = t + 6.8;
  const pt = craterView(T, 1);
  const [x0, y0] = pt(0.26, 0.73),
    [x1] = pt(0.76, 0.73);
  const k0 = ease(t, 0.1, 0.9),
    k = on(t, 'entire width', 1.4);
  line([[x0, y0 - 10], [x0, y0 + 10]], '#efc9ae', 2);
  line([[x1, y0 - 10], [x1, y0 + 10]], '#efc9ae', 2);
  line([[x0, y0], [mix(x0, x1, k0), y0]], '#efc9aecc', 2.5);
  label('Dimorphos, edge to edge', x0 - 16, y0 + 7, k0, 20, ink, 'right');
  c.save();
  c.globalAlpha = k;
  c.fillStyle = 'rgba(240,135,143,0.7)';
  const cw = (x1 - x0) * 0.8;
  c.fillRect((x0 + x1) / 2 - (cw * k) / 2, y0 + 14, cw * k, 10);
  c.restore();
  label('crater', x1 + 16, y0 + 26, k, 20, coral, 'left');
  const s = on(t, '80', 0.6);
  label('≈ 80 %', 1176, 300, s, 72, t > cue('80') - 0.2 && t < cue('80') + 2.2 ? lime : ink, 'right', 'title');
  label('of the width, by one estimate', 1176, 344, s, 20, muted, 'right');
  label('it stretches across nearly the entire width', 104, 150, ease(t, 0.1, 0.8), 28, ink, 'left', 'title');
  tag('Hera frame enlarged; fine detail is softened', 1, 118);
  label('Dimorphos, enlarged from Hera’s framing camera · ESA', 104, 636, 1, 18, muted);
  void g;
}
// The quote sits on a dark scrim, the rock to the right of it.
function michelQuote(t: number) {
  fill();
  const z = 1.3 + 0.012 * t;
  framed(P.enlD17, 900, 360, 760, 760, z, 0.5, 0.74);
  c.fillStyle = grad(0, 0, W * 0.62, 0, ['#0d0a1ef6', '#0d0a1ee0', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.66, H + 80);
  scrim(150);
  label('“The face struck by DART has been', 104, 270, ease(t, 0.4, 1.2), 30, ink, 'left', 'italic');
  label('flattened into an impact crater that', 104, 316, ease(t, 0.8, 1.6), 30, ink, 'left', 'italic');
  label('extends across the asteroid’s', 104, 362, ease(t, 1.2, 2), 30, ink, 'left', 'italic');
  label('entire width.”', 104, 408, on(t, 'entire width', 0.6), 30, coral, 'left', 'italic');
  label('Patrick Michel · Hera principal investigator', 104, 470, ease(t, 0.6, 1.4), 22, blush);
  tag('Hera frame, enlarged', ease(t, 0.3, 1), 118);
  label('Dimorphos, 13 December 2026, enlarged · ESA', 104, 636, ease(t, 0.4, 1.2), 18, muted);
}

// ── 22 The crater face ────────────────────────────────────────────────────
const shadowFace = square('shadow1203', 'Didymos and Dimorphos, Hera framing camera, from about 29 km · ESA', {
  size: 1000,
  z: 1.05,
  rate: 0.03,
  fx: 0.62,
  fy: 0.44,
  over: (t, _g, pt) => {
    ringAt(...pt(833 / 1020, 397 / 1020), 46, ease(t, 0.5, 1.3));
    label('≈ 29 km away', 104, 150, on(t, '29', 0.8), 34, ink, 'left', 'title');
    label('each pixel ≈ 2.7 m', 106, 194, on(t, '27 meters', 0.8), 24, blush);
  },
});
const ES_C: [number, number] = [0.49, 0.51],
  ES_CIGAR: [number, number] = [0.395, 0.43];
const shZoom = (t: number) => mix(1.0, 1.6, ease(t, 0, 1.4));
function enlShadow(t: number) {
  fill();
  const z = 1.0 + 0.012 * t;
  framed(P.enlShadow, W / 2, H / 2, 720, 720, z, ...ES_C);
  const pt = (px: number, py: number) => framedPoint(P.enlShadow, W / 2, H / 2, 720, 720, z, ES_C[0], ES_C[1], px, py);
  scrim(140);
  c.save();
  c.globalAlpha = on(t, 'faced didymos', 0.8);
  c.strokeStyle = coral;
  c.lineWidth = 3;
  c.setLineDash([10, 8]);
  const [x, y] = pt(0.38, 0.5);
  c.beginPath();
  c.ellipse(x, y, 110, 170, 0.15, 0, tau);
  c.stroke();
  c.restore();
  label('crater side (approximate)', ...pt(0.24, 0.24), on(t, 'the crater sits', 0.8), 20, coral, 'center');
  label('the side that faced Didymos', 104, 590, on(t, 'faced didymos', 0.8), 26, ink, 'left', 'title');
  tag('Hera frame enlarged; fine detail is softened', ease(t, 0.3, 1), 118);
  label('Dimorphos, enlarged from Hera’s framing camera · ESA', 104, 636, ease(t, 0.4, 1.2), 18, muted);
}
// A smooth push from the whole face onto the elongated feature.
function cigar(t: number) {
  fill();
  const z = shZoom(t),
    fx = mix(ES_C[0], ES_CIGAR[0], ease(t, 0, 1.4)),
    fy = mix(ES_C[1], ES_CIGAR[1], ease(t, 0, 1.4));
  framed(P.enlShadow, W / 2, H / 2, 720 + 640 * ease(t, 0, 1.4), 720 + 80 * ease(t, 0, 1.4), z, fx, fy);
  const [x, y] = framedPoint(P.enlShadow, W / 2, H / 2, 720 + 640 * ease(t, 0, 1.4), 720 + 80 * ease(t, 0, 1.4), z, fx, fy, ...ES_CIGAR);
  scrim(140);
  ringAt(x, y, 46 * z * 0.6, on(t, 'cigarshaped', 0.8) || ease(t, 1.2, 2));
  label('“cigar-shaped”', 104, 150, on(t, 'cigarshaped', 0.8), 36, ink, 'left', 'title');
  label('possibly a long boulder exposed by the blast', 104, 590, on(t, 'possibly', 0.8), 24, blush);
  tag('Hera frame enlarged; fine detail is softened', 1, 118);
  label('Dimorphos, enlarged · ESA; feature described by DLR', 104, 636, 1, 18, muted);
}
function compare(t: number, g: number) {
  bg(g, 0.15, 40, 56);
  tile('compare', 640, 340, 1100, 619, 1.0 + 0.012 * t, 0.5, 0.5, 1);
  label('DART, 2022', 330, 150, ease(t, 0.2, 1), 26, ink, 'center', 'title');
  label('Hera, 2026', 950, 150, ease(t, 0.5, 1.3), 26, ink, 'center', 'title');
  label('away from the crater, the boulder fields look unchanged', 640, 590, on(t, 'boulder fields', 0.8), 24, blush, 'center');
  label('ESA; DART frame NASA/Johns Hopkins APL', 104, 636, ease(t, 0.4, 1.2), 18, muted);
}
// The verdict on the evidence itself: three crops, one per suspect.
function allThree(t: number, g: number) {
  bg(g, 0.2, 40, 57);
  const phs = ['a crater', 'a reshaped', 'almost no change'];
  const names = ['a crater', 'a new shape', 'little change elsewhere'];
  phs.forEach((ph, i) => {
    const cx = 260 + i * 380,
      cy = 340,
      a = Math.max(ease(t, 0.2 + i * 0.3, 0.8 + i * 0.3), 0),
      hit = on(t, ph, 0.6);
    if (i === 0) {
      c.save();
      c.globalAlpha *= a;
      framed(P.enlCrater, cx, cy, 340, 340, 1.5, CR_BODY.cx, CR_BODY.cy);
      const [x, y] = framedPoint(P.enlCrater, cx, cy, 340, 340, 1.5, CR_BODY.cx, CR_BODY.cy, CR_BODY.cx, CR_BODY.cy + 0.01);
      c.strokeStyle = coral;
      c.lineWidth = 2.5;
      c.setLineDash([9, 7]);
      c.beginPath();
      c.ellipse(x, y, 0.2 * 340 * 1.5 * 0.94, 0.14 * 340 * 1.5 * 0.94, -0.08, 0, tau);
      c.stroke();
      c.restore();
    } else if (i === 1) {
      // outlines: before (round) and after (oblong), drawn from the two spacecraft views
      c.save();
      c.globalAlpha *= a;
      c.strokeStyle = '#c9b9dd';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(cx, cy, 118, 104, 0, 0, tau);
      c.stroke();
      c.strokeStyle = coral;
      c.setLineDash([10, 8]);
      c.beginPath();
      c.ellipse(cx, cy, 150, 92, -0.1, 0, tau);
      c.stroke();
      c.restore();
      label('before', cx - 60, cy - 120, a, 18, '#c9b9dd', 'center');
      label('after', cx + 80, cy + 120, a, 18, coral, 'center');
    } else {
      tile('dracoPenult', cx, cy, 340, 340, 1.6, 0.4, 0.62, a);
    }
    label(names[i], cx, 560, a, 28, ink, 'center', 'title');
    if (hit > 0.01) ringAt(cx, cy, 160, hit, '#ffd9c9', 2);
  });
  const k = on(t, 'all three', 0.8);
  label('all three at once', 640, 130, k, 40, coral, 'center', 'title');
  label('which suspect was it?', 640, 130, ease(t, 0.1, 0.8) * (1 - k), 30, ink, 'center', 'title');
  label('Hera crop, enlarged · ESA · outline sketch, schematic · DART frame, DRACO · NASA/JHUAPL', 104, 636, ease(t, 0.5, 1.2), 18, muted);
}

// ── 23 Tumbling ───────────────────────────────────────────────────────────
function moonSpin(t: number, g: number, tumble: number) {
  const cx = 640,
    cy = 390;
  didymos(cx, cy, 90, g);
  orbit(cx, cy, 380, 140, 1);
  const ph = g * 0.4,
    mx = cx + Math.cos(ph) * 380,
    my = cy + Math.sin(ph) * 140;
  // the crater face: locked toward Didymos, or wandering when tumbling
  const face = Math.atan2(cy - my, cx - mx) + tumble * (1.9 * Math.sin(g * 1.3) + 1.3 * Math.sin(g * 2.1 + 1));
  rock(mx, my, 44, 32, 3, { rot: face, crater: [0, 0.6, 0.18] });
  arrow(mx, my, mx + Math.cos(face) * 80, my + Math.sin(face) * 80, coral, 3);
}
function locked(t: number, g: number) {
  bg(g, 0.3, 90, 58);
  moonSpin(t, g, 0);
  label('before: the same face toward Didymos', 104, 150, on(t, 'same face', 0.8), 30, ink, 'left', 'title');
  label('as our Moon does with Earth', 106, 194, on(t, 'our moon', 0.8), 22, blush);
  schematic(1);
}
function tumbling(t: number, g: number) {
  bg(g, 0.3, 90, 59);
  moonSpin(t, g, ease(t, 0, 2));
  label('now: tumbling chaotically', 104, 150, ease(t, 0.1, 0.8), 34, coral, 'left', 'title');
  label('knocked off balance · new lopsided shape', 106, 194, on(t, 'knocked off', 0.8), 22, blush);
  schematic(1);
}
function craterPointing(t: number, g: number) {
  bg(g, 0.3, 90, 60);
  moonSpin(t, g * 1.4, 1);
  label('no way to predict where the crater', 104, 150, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
  label('will be pointing at any moment', 104, 196, ease(t, 0.4, 1.1), 30, ink, 'left', 'title');
  label('Hera mission team', 104, 636, ease(t, 0.6, 1.3), 18, muted);
  schematic(1);
}
const bouldersHS = photo('boulders', 0.56, 0.5, 'Long exposure, HyperScout-H on Hera · ESA', {
  z: 1.04,
  rate: 0.03,
  over: (t, _g, pt) => {
    ringAt(...pt(0.56, 0.5), 150, ease(t, 0.8, 1.6), '#ffd9c9', 2);
    label('dark centre: the bright pair, masked out', ...pt(0.56, 0.75), ease(t, 1, 1.8), 20, ink, 'center');
    label('hundreds of unknown boulders', 104, 150, on(t, 'hundreds', 0.8), 32, ink, 'left', 'title');
    label('a few metres across, circling the pair · each dotted trail is one boulder moving', 106, 194, on(t, 'few meters', 0.8), 20, blush);
  },
});

// ── 24 Closer still ───────────────────────────────────────────────────────
function closer17(t: number) {
  fill();
  const z = 1.0 + 0.6 * ease(t, 0.5, 8);
  framed(P.open, W / 2, H / 2, W + 80, H + 80, z, OPEN_DIM[0], OPEN_DIM[1]);
  const [x, y] = framedPoint(P.open, W / 2, H / 2, W + 80, H + 80, z, OPEN_DIM[0], OPEN_DIM[1], OPEN_DIM[0], OPEN_DIM[1]);
  ringAt(x, y, 60 * z, ease(t, 0.3, 1.1));
  scrim(270);
  label('13 December · from about 17 km', 104, 150, ease(t, 0.2, 1), 32, ink, 'left', 'title');
  label('≈ 1.7 m per pixel', 106, 194, on(t, '17 meters', 0.8), 24, blush);
  label('crater on the left · top in shadow', 104, 590, on(t, 'the crater sits', 0.8), 24, ink);
  label('Hera framing camera, 13 December 2026 · ESA', 104, 636, ease(t, 0.5, 1.3), 18, muted);
}
const didymosRidge = square('didymosAfc', 'Didymos, Hera framing camera · ESA', {
  size: 1040,
  z: 1.25,
  rate: 0.03,
  over: (t, _g, pt) => {
    c.save();
    c.globalAlpha = on(t, 'sharp ridge', 0.8);
    c.strokeStyle = coral;
    c.lineWidth = 3;
    c.setLineDash([10, 8]);
    const [x0, y0] = pt(0.35, 0.5),
      [x1, y1] = pt(0.65, 0.5);
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, y0 + 30, x1, y1);
    c.stroke();
    c.restore();
    label('spins every 2¼ hours', 104, 150, on(t, 'two and a quarter', 0.8), 30, ink, 'left', 'title');
    label('equatorial ridge', 104, 194, on(t, 'sharp ridge', 0.8), 22, coral);
    label('boulders near the poles · apparent landslides', 104, 228, on(t, 'landslides', 0.8), 20, blush);
  },
});
function flybys(t: number, g: number) {
  bg(g, 0.3, 110, 61);
  const cx = 640,
    cy = 380;
  didymos(cx, cy, 80, g);
  dimorphos(cx + 130, cy - 50, 16, 1);
  for (let i = 0; i < 3; i++) {
    const r = 330 - i * 90,
      a = ease(t, 0.3 + i * 0.8, 1 + i * 0.8);
    c.save();
    c.globalAlpha = a;
    c.setLineDash([8, 10]);
    c.strokeStyle = i === 2 ? coral : '#ffd9c988';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(cx, cy, r, r * 0.55, -0.3, 0, tau);
    c.stroke();
    c.restore();
  }
  label('as close as 13 km', 104, 150, on(t, '13 kilometers', 0.8), 34, ink, 'left', 'title');
  label('each pass sharpens the evidence', 104, 636, on(t, 'each pass', 0.8), 22, blush);
  schematic(1);
}

// ── 25 The missing number ─────────────────────────────────────────────────
// Dated estimates of beta, over Hubble's view of the boulders the impact threw off.
function betaRange(t: number, g: number) {
  fill();
  c.save();
  c.globalAlpha = 0.4;
  framed(P.hubbleBoulders, W / 2, H / 2, W + 80, H + 80, 1.1 + 0.015 * t, 0.3, 0.6);
  c.restore();
  void g;
  const X = (b: number) => 220 + ((b - 1) / 5) * 860;
  const m = 1 - on(t, 'the first estimates', 0.8);
  // first: the missing mass
  label('the mass of Dimorphos', 640, 300, m, 30, ink, 'center', 'title');
  label('?', 640, 420, m, 120, coral, 'center', 'title');
  const k0 = on(t, 'the first estimates', 0.8);
  line([[X(1), 420], [X(6), 420]], `rgba(201,185,221,${0.6 * k0})`, 3);
  for (let b = 1; b <= 6; b++) label(String(b), X(b), 466, k0, 20, muted, 'center');
  label('β', X(1) - 44, 432, k0, 30, ink, 'center', 'title');
  const k = on(t, 'from about two', 1);
  c.save();
  c.globalAlpha = k;
  c.fillStyle = 'rgba(240,135,143,0.4)';
  c.fillRect(X(2), 400, (X(5) - X(2)) * k, 40);
  c.restore();
  label('first estimates, 2023–24', X(3.5), 380, k, 20, blush, 'center');
  const spoken = t > cue('from about two') - 0.2 && t < cue('from about two') + 2.4;
  label('≈ 2 to 5', X(3.5), 330, k * (1 - on(t, 'in twenty twentysix', 0.6) * 0.6), 54, spoken ? lime : ink, 'center', 'title');
  const k2 = on(t, 'in twenty twentysix', 0.8);
  dot(X(2), 420, 11 * k2, '#ffd9c9');
  line([[X(2), 420], [X(2), 520]], `rgba(255,217,201,${0.7 * k2})`, 2);
  label('2026 · the pair around the Sun: ≈ 2', X(2) - 20, 550, k2, 22, ink, 'left', 'title');
  label('measured for the pair as a whole, from far away', X(2) - 20, 584, on(t, 'but that was measured', 0.8), 20, blush);
  label('3.6 assumed both bodies equally dense', 1176, 150, ease(t, 0.5, 1.2) * k0, 18, muted, 'right');
  label('without the mass of Dimorphos, beta stays uncertain', 104, 150, ease(t, 0.2, 1) * (1 - k0), 26, ink, 'left', 'title');
  label('backdrop: Hubble, December 2022 · NASA, ESA, D. Jewitt (UCLA)', 104, 636, ease(t, 0.5, 1.2), 18, muted);
  schematic(1);
}
function weighFlyby(t: number, g: number) {
  bg(g, 0.3, 110, 63);
  dimorphos(640, 380, 70, 1);
  const k = ease(t, 0.3, 6);
  const pts: number[][] = [];
  for (let i = 0; i <= 80 * k; i++) {
    const u = i / 80,
      x = mix(100, 1180, u);
    pts.push([x, 200 + 40 * Math.exp(-(((x - 640) / 160) ** 2))]);
  }
  line([[100, 200], [1180, 200]], '#c9b9dd44', 1.5);
  if (pts.length > 1) line(pts, '#ffd9c9', 2.5);
  if (pts.length) craft(pts[pts.length - 1][0], pts[pts.length - 1][1], 0.45, 1);
  label('feel its tiny pull', 104, 560, on(t, 'tiny pull', 0.8), 30, ink, 'left', 'title');
  label('Hera’s path bends a little as it flies past (exaggerated)', 104, 604, on(t, 'flies past', 0.8), 20, blush);
  label('Dimorphos alone, weighed directly → a firm beta', 104, 150, on(t, 'weigh dimorphos', 0.8), 28, ink, 'left', 'title');
  schematic(1);
}
const cubesatsArt = photo('cubesatsArt', 0.5, 0.45, 'Milani and Juventas · ESA', {
  z: 1.02,
  rate: 0.02,
  over: (t) => {
    label('January: two small satellites', 104, 548, ease(t, 0.2, 1), 32, ink, 'left', 'title');
    label('Milani · minerals and dust', 106, 590, on(t, 'milani', 0.8), 22, blush);
    artist(1);
  },
});
const juventasArt = photo('juventasArt', 0.5, 0.5, 'Juventas radar · ESA', {
  z: 1.02,
  rate: 0.025,
  over: (t) => {
    label('Juventas · radar', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
    label('the first look inside an asteroid', 106, 194, on(t, 'look inside', 0.8), 22, blush);
    label('then an attempt to land', 106, 228, on(t, 'try to land', 0.8), 22, coral);
    artist(1);
  },
});

// ── 26 Why a nudge matters ────────────────────────────────────────────────
function timeQ(t: number, g: number) {
  bg(g, 0.3, 120, 64);
  stopwatch(640, 360, 250, t, 0.3 * ease(t, 0.1, 1));
  label('why does it matter?', 640, 160, ease(t, 0.1, 0.8) * (1 - on(t, 'knocking it away', 0.6)), 34, blush, 'center', 'title');
  label('not about knocking it away', 640, 280, on(t, 'knocking it away', 0.8), 40, ink, 'center', 'title');
  label('it is about time', 640, 380, on(t, 'about time', 0.8), 64, coral, 'center', 'title');
}
// A 1 cm/s change, ten years ahead, shifts the arrival along the path by about
// 3 × Δv × t ≈ 9,500 km: more than Earth's radius (6,371 km). Drawn to scale.
function nudgeGrowth(t: number, g: number) {
  bg(g, 0.25, 120, 65);
  const ex = 900,
    ey = 400,
    R = 110,
    kmPx = R / 6371;
  globeEarth(ex, ey, R);
  const k = ease(t, cue('10 years') - 0.3, cue('thousands') + 0.5);
  const yrs = Math.round(10 * k);
  const lag = 9500 * k;
  line([[120, ey], [ex + R + 140, ey]], '#f0878f66', 2.5);
  const u = ease(t, 0.3, cue('thousands') + 0.5);
  const hx = mix(160, ex, u);
  dot(hx, ey, 8, '#f0878f');
  label('unchanged path: a hit', hx, ey - 30, ease(t, 0.3, 1) * (1 - ease(hx, ex - R - 140, ex - R - 30)), 18, coral, 'center');
  label('the hit', ex, ey - R - 22, ease(hx, ex - R - 60, ex - R), 18, coral, 'center');
  const nx = hx - lag * kmPx;
  dot(nx, ey, 8, '#ffd9c9');
  if (k > 0.05) {
    line([[nx, ey + 40], [hx, ey + 40]], '#ffd9c9cc', 2);
    label('≈ ' + counter(Math.round(lag / 100) * 100) + ' km behind', (nx + hx) / 2, ey + 76, on(t, 'thousands', 0.6), 24, ink, 'center', 'title');
  }
  label('nudged: arrives late, Earth has moved on', nx + 14, ey - 30, on(t, 'hit and a miss', 0.6), 18, blush, 'center');
  label('+1 cm/s', 104, 150, on(t, 'one centimeter', 0.8), 40, ink, 'left', 'title');
  label(yrs + ' years of warning', 104, 200, ease(t, cue('10 years') - 0.2, cue('10 years') + 0.4), 26, blush);
  label('shift ≈ 3 × speed change × time', 104, 590, on(t, 'thousands', 0.8), 20, muted);
  label('Earth and distances to scale', 1176, 590, ease(t, 0.5, 1.2), 18, muted, 'right');
  label('the difference between a hit and a miss', 104, 636, on(t, 'hit and a miss', 0.8), 22, blush);
  schematic(1);
}
function globeEarth(x: number, y: number, r: number) {
  lensGlow(x, y, r * 1.4, '#6d5fc4', 0.3);
  sphere(x, y, r, ['#e9e2ff', '#a99cf0', '#3b3c9a', '#120f2c']);
}
function twoAnswers(t: number, g: number) {
  bg(g, 0.25, 60, 66);
  tile('dartLaunch', 340, 330, 420, 480, 1.1 + 0.02 * t, 0.5, 0.6, ease(t, 0, 0.6));
  tile('enlShadow', 940, 330, 480, 480, 1.0 + 0.02 * t, 0.5, 0.5, on(t, 'hera is showing', 0.7));
  tag('Hera frame, enlarged', on(t, 'hera is showing', 0.7), 160);
  label('DART: the push works', 340, 612, ease(t, 0.3, 1), 24, ink, 'center', 'title');
  label('Hera: how a rubble pile takes the blow', 940, 612, on(t, 'hera is showing', 0.8), 22, ink, 'center', 'title');
  label('a real threat needs both answers — and years of warning', 640, 120, on(t, 'a real threat', 0.8), 24, coral, 'center', 'italic');
}

// ── 27 Two forms ──────────────────────────────────────────────────────────
function miniSun(x: number, y: number, g: number) {
  lensGlow(x, y, 50, '#ffe1cf', 0.5);
  sphere(x, y, 16, ['#ffffff', '#fff4d8', '#ffd9a8', '#f0878f']);
  orbit(x, y, 90, 40, 1, '#ffd9c9');
  const p = g * 0.4;
  dot(x + Math.cos(p) * 90, y + Math.sin(p) * 40, 5, '#ffd9c9');
}
// The recap as a montage of the evidence, each tile arriving as it is named.
function recap(t: number, g: number) {
  bg(g, 0.25, 50, 67);
  const tiles: [string, string, string | null, number, number, number][] = [
    ['orbit|33 min shorter', 'thirtythree minutes', 'eclipse1123', 1.1, 0.5, 0.5],
    ['a tail|and boulders', 'swarm', 'soarTail', 1.6, 0.5, 0.5],
    ['nudged|around the Sun', 'nudged', null, 1, 0.5, 0.5],
    ['one face|flattened', 'flattened', 'compare', 2.0, 0.76, 0.5],
    ['left|tumbling', 'tumbling', null, 1, 0.5, 0.5],
  ];
  tiles.forEach(([name, ph, key, z, fx, fy], i) => {
    const a = on(t, ph, 0.5),
      cx = 172 + i * 234,
      cy = 350;
    if (a <= 0.01) return;
    if (key) tile(key, cx, cy, 222, 320, z + 0.02 * t, fx, fy, a);
    else {
      c.save();
      c.globalAlpha *= a;
      if (i === 2) miniSun(cx, cy, g);
      else {
        rock(cx, cy, 44, 32, 3, { rot: 1.9 * Math.sin(g * 1.3), crater: [0, 0.6, 0.18] });
      }
      c.restore();
      label('schematic', cx, cy + 140, a, 18, muted, 'center', 'caps');
    }
    const [l1, l2] = name.split('|');
    label(l1, cx, 540, a, 21, ink, 'center', 'title');
    if (l2) label(l2, cx, 568, a, 21, ink, 'center', 'title');
  });
  label('what did DART do to Dimorphos?', 640, 130, ease(t, 0.1, 0.8), 30, ink, 'center', 'title');
  label('Hera · ESA · SOAR · CTIO/NOIRLab/SOAR/NSF/AURA · DART frame NASA/JHUAPL', 104, 636, ease(t, 1, 1.6), 18, muted);
}
// Before and after, side by side and matched in size: the name came true.
function twoForms(t: number, g: number) {
  bg(g, 0.15, 40, 68);
  const z = 1.0 + 0.012 * t;
  tile('dracoEarly', 350, 340, 440, 440, z * 1.45, DE_BODY.cx, DE_BODY.cy, ease(t, 0, 0.5));
  tile('enlD17', 930, 340, 440, 440, z * 1.75, 0.5, 0.75, ease(t, 0.2, 0.8));
  label('before · DART, 2022', 350, 104, ease(t, 0.2, 1), 26, ink, 'center', 'title');
  label('after · Hera, 2026', 930, 104, ease(t, 0.4, 1.2), 26, coral, 'center', 'title');
  label('the name came true: two forms', 640, 600, ease(t, 0.2, 1), 28, blush, 'center', 'italic');
  tag('Hera frame, enlarged', ease(t, 0.5, 1.1), 104);
  label('DRACO · NASA/JHUAPL · Hera framing camera · ESA', 104, 636, ease(t, 0.4, 1.2), 18, muted);
}
function unknowns(t: number, g: number) {
  fill();
  framed(P.enlShade, 860, 360, 720, 720, 1.0 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.6, 0, ['#0d0a1ef0', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.66, H + 80);
  const qs: [string, string][] = [
    ['what lies inside it?', 'lies inside'],
    ['how much does it weigh?', 'how much it weighs'],
    ['would the next asteroid', 'the next asteroid'],
  ];
  qs.forEach(([q, ph], i) => label(q, 104, 260 + i * 70, on(t, ph, 0.6), i === 2 ? 26 : 32, i === 2 ? blush : ink, 'left', i === 2 ? 'italic' : 'title'));
  label('take the blow the same way?', 104, 434, on(t, 'the next asteroid', 0.6), 26, blush, 'left', 'italic');
  tag('Hera frame, enlarged', 1, 160);
  label('Dimorphos, 10 December 2026, enlarged · ESA', 104, 636, ease(t, 0.4, 1.2), 18, muted);
  void g;
}
// The next mystery, concretely: radar waves through the moon. Solid rock, or rubble to the core?
function endPlate(t: number, g: number) {
  fill();
  framed(P.juventasArt, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.012 * t, 0.5, 0.5);
  c.fillStyle = 'rgba(13,10,30,0.35)';
  c.fillRect(-40, -40, W + 80, H + 80);
  const k = on(t, 'and soon juventas', 0.8);
  for (let i = 0; i < 5; i++) {
    const u = ((t * 0.35 + i / 5) % 1);
    c.save();
    c.globalAlpha = k * (1 - u) * 0.8;
    c.strokeStyle = '#ffd9c9';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(640, 360, 40 + u * 420, 0, tau);
    c.stroke();
    c.restore();
  }
  scrim(220);
  titleShade(0.7);
  label('Hera is still there', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  label('still measuring', 106, 194, on(t, 'still measuring', 0.8), 24, blush);
  label('next: radar waves through Dimorphos', 104, 548, k, 28, ink, 'left', 'title');
  label('solid inside, or rubble all the way to the core?', 104, 590, on(t, 'rubble', 0.6), 26, coral, 'left', 'italic');
  label('Juventas radar, artist’s impression · ESA', 104, 636, ease(t, 0.5, 1.2), 18, muted);
  void g;
}

function credits(t: number) {
  fill();
  const rows = [
    'Hera framing-camera, HyperScout and launch images · ESA (ESA – S. Corvaja)',
    'Hera Mars-flyby video · ESA, CC BY-SA 3.0 IGO',
    'DART DRACO images, DART illustration, LICIACube on DART · NASA/Johns Hopkins APL',
    'LICIACube · ASI/NASA; processed frames Farnham et al. 2025 (PSJ), CC BY 4.0',
    'Hubble · NASA, ESA, J.-Y. Li (PSI), J. DePasquale (STScI), D. Jewitt (UCLA)',
    'Webb · NASA, ESA, CSA, STScI · SOAR · CTIO/NOIRLab/SOAR/NSF/AURA/T. Kareta, M. Knight',
    'Launch · NASA/Bill Ingalls · control room · NASA · CubeSats, Juventas: artist’s impressions, ESA',
    'Facts: Daly, Thomas, Cheng (Nature 2023), Raducan 2024, Naidu 2024, Makadia 2026, ESA, DLR',
    'Enlargements are labelled; diagrams are schematic',
  ];
  label('Dimorphos', 104, 150, ease(t, 0.2, 0.8), 40, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 104, 204 + i * 32, ease(t, 0.4 + i * 0.12, 1 + i * 0.12), 18, muted));
  label('Mysteries of the Sky', 104, 520, ease(t, 1.4, 2), 20, lilac, 'left', 'caps');
}

/** Diagrams drawn about 8% larger so they fill the frame. */
const big = (f: (t: number, g: number) => void, k = 1.08) => (t: number, g: number) => {
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(k, k);
  c.translate(-W / 2, -H / 2);
  f(t, g);
  c.restore();
};
const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t), dartBefore, liciaBlast, heraCrater: (t) => heraCrater(t), promise: (t) => promise(t), title: (t) => title(t),
  nameQ, greekName, formBefore, formAfter, formsPair, casePlan,
  didymosPhoto, pairScale: (t) => pairScale(t), orbitRing, safeOrbit, practice,
  pointLight, edgeOn, eclipseClock, tickTiming,
  dartArt, dartBox: big(dartBox), onlySpeed, dartLaunch, dracoCam,
  liciaDart, release: big(release), twoRoutes, twoCams,
  countdown, oneDot, countdown2, dracoPair,
  dracoFull, boulderSeq: (t) => boulderSeq(t), dracoPenult, partialFrame: (t) => partialFrame(t), strike: (t) => strike(t), lossSignal: (t) => lossSignal(t), controlRoom,
  tntBeat, flyby58, aftermath, dustSeq: (t) => dustSeq(t), dustVeil,
  webbHubble, soarTail, hubbleBoulders, boulderSwarm, hubbleTail,
  successBar, earlyTicks, periodCounter, times25, orbitShrink,
  puzzle7, recoilCone, betaLedger, dvBeat,
  rubblePhoto, rubblePile, paperPressure, sandVsRock, prediction,
  shapeMorph, occultation, sunOrbit, densitySand,
  rehook, suspects, backToScene,
  heraLaunch, heraBuilt, instruments, massQ,
  marsRoute,
  firstClose, slowLoops, halfHidden,
  clockCallback, eclipse1123, shadePhoto, dipToSpot,
  craterHero: (t) => craterHero(t), enlCrater, widthGauge, michelQuote: (t) => michelQuote(t),
  shadowFace, enlShadow: (t) => enlShadow(t), cigar: (t) => cigar(t), compare, allThree,
  locked, tumbling, craterPointing, bouldersHS,
  closer17: (t) => closer17(t), didymosRidge, flybys,
  betaRange, weighFlyby, cubesatsArt, juventasArt,
  timeQ: big(timeQ), nudgeGrowth, twoAnswers,
  recap, twoForms, unknowns, endPlate,
  credits: (t) => credits(t),
};
const MOSAIC = ['title', 'formsPair', 'didymosPhoto', 'pointLight', 'dartArt', 'liciaDart', 'dracoFull', 'webbHubble', 'rehook', 'heraLaunch', 'firstClose', 'craterHero', 'shadowFace', 'closer17'];
lockCamera(['openPlate']);
arriveByMosaic(MOSAIC);
cutTo(['controlRoom', 'partialFrame', 'dracoPenult', 'boulderSeq', 'strike', 'lossSignal']);
continuous(['enlCrater', 'widthGauge']);
continuous(['enlShadow', 'cigar']);
for (const [key, f] of Object.entries(scenes))
  scenes[key] = (t, g) => {
    const outgoing = shotCue.prev !== undefined && shotCue.key === shotCue.prev;
    gate = outgoing ? 1 - ease(shotCue.t - (shotCue.prevT ?? 0), 0, 0.25) : shotCue.prev && MOSAIC.includes(key) && t < 1.4 ? ease(t, 0.9, 1.4) : 1;
    f(t, g);
    gate = 1;
  };
Object.assign(window, { dimorphosFrame: episodeFrame(scenes) });
