// Assets and drawing pieces for "Uranus, the Weirdest Planet We've Only Visited Once".
import { c, W, H } from '../stage.ts';
import { tau, ease, mix, ink, muted, grade, load } from '../aurora-core.ts';
import { dot } from '../aurora-scenes.ts';
import { dusk, stars, framed, label as kitLabel, grad, line, lensGlow, globe, sphere, hash } from '../sky-kit.ts';
import { cue as shotCue, hud } from '../aurora-core.ts';
import { preparePlanets } from '../../index.ts';
import webb2023 from './webb2023.jpg';
import webbwide from './webbwide.jpg';
import webbaurora from './webbaurora.jpg';
import newmoon from './newmoon.jpg';
import v2disc from './v2disc.jpg';
import v2pair from './v2pair.jpg';
import v2crescent from './v2crescent.jpg';
import v2rings from './v2rings.jpg';
import miranda from './miranda.jpg';
import mirandaclose from './mirandaclose.jpg';
import verona from './verona.jpg';
import ariel from './ariel.jpg';
import arielcolor from './arielcolor.jpg';
import hstaurora from './hstaurora.jpg';
import hstaurora0 from './hstaurora0.jpg';
import hstaurora1 from './hstaurora1.jpg';
import hstaurora2 from './hstaurora2.jpg';
import hst2021 from './hst2021.jpg';
import hst2007 from './hst2007.jpg';
import hst2014 from './hst2014.jpg';
import hst2022 from './hst2022.jpg';
import v2approach from './v2approach.jpg';
import webbfield from './webbfield.jpg';
import oberon from './oberon.jpg';
import titania from './titania.jpg';
import umbriel from './umbriel.jpg';
import arielrow from './arielrow.jpg';
import kao from './kao.jpg';
import v2approachfc from './v2approachfc.jpg';
import neptune from './neptune.jpg';
import webbclose from './webbclose.jpg';
import v2crescent2 from './v2crescent2.jpg';
import titaniaclose from './titaniaclose.jpg';
import rings10 from './rings10.jpg';
import neptune2 from './neptune2.jpg';
import arieltransit from './arieltransit.jpg';
import mirandarow from './mirandarow.jpg';

const urls: Record<string, string> = {
  webb2023, webbwide, webbaurora, newmoon, v2disc, v2pair, v2crescent, v2rings, miranda, mirandaclose, verona, ariel, arielcolor,
  hstaurora, hstaurora0, hstaurora1, hstaurora2, hst2021, hst2007, neptune,
  hst2014, hst2022, v2approach, webbfield, oberon, titania, umbriel, arielrow, kao, v2approachfc,
  webbclose, v2crescent2, titaniaclose, rings10, neptune2, arieltransit, mirandarow,
};
const raw = Object.fromEntries(Object.entries(urls).map(([k, u]) => [k, load(u)]));
/** Palette-graded images. */
export const P: Record<string, HTMLCanvasElement> = {};
/** The same images in their own colours, for beats where the narration names a colour. */
export const O: Record<string, HTMLCanvasElement> = {};
const lifts: Record<string, number> = {
  webb2023: 1.05, webbwide: 1.25, webbclose: 1.1, webbaurora: 1.05, newmoon: 1.15, v2disc: 0.85, v2pair: 1.0, v2crescent: 1.35, v2rings: 1.1,
  miranda: 1.05, mirandaclose: 1.0, verona: 1.0, ariel: 1.05, arielcolor: 1.1, hstaurora: 1.0, hst2021: 0.85, hst2007: 1.05, neptune: 1.0,
  hst2014: 1.0, hst2022: 1.0, v2approach: 1.0, webbfield: 1.2, oberon: 1.0, titania: 1.0, umbriel: 1.25, arielrow: 1.05, kao: 1.0, v2approachfc: 1.0,
  v2crescent2: 1.35, titaniaclose: 1.05, rings10: 1.2, neptune2: 1.0, arieltransit: 1.0, mirandarow: 1.05,
};
export const ready = Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'earth', 'jupiter', 'saturn', 'uranus', 'neptune', 'moon'])]).then(() => {
  for (const [k, img] of Object.entries(raw)) {
    P[k] = grade(img, false, lifts[k] ?? 1.05);
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    cv.getContext('2d')!.drawImage(img, 0, 0);
    O[k] = cv;
  }
});

/** The frame being drawn, set by the episode's frame wrapper. */
export const frameNow = { key: '', t: 0, prev: '' as string | undefined };
export const mosaicKeys = new Set<string>();
/**
 * Captions are laid out where the scene puts them, but drawn on the HUD layer, unzoomed, so every
 * caption stays inside the 104 px safe margin whatever the camera does.
 * - The outgoing shot's captions fade out at the start of any transition.
 * - An incoming mosaic shot keeps its captions back until its tiles have landed.
 * - Text in {braces} takes `color` (e.g. lime on a spoken number); the rest of that line is ink.
 */
export function label(s: string, x: number, y: number, a: number, size = 22, color = muted, align: CanvasTextAlign = 'left', style: 'sans' | 'title' | 'italic' | 'caps' = 'sans') {
  let f = 1;
  const base = frameNow.key.split('~')[0];
  const outgoing = shotCue.key === frameNow.prev && shotCue.key !== frameNow.key && frameNow.prev?.split('~')[0] !== base;
  if (outgoing) f = 1 - ease(frameNow.t, 0, mosaicKeys.has(base) ? 0.12 : 0.18);
  else if (frameNow.prev && mosaicKeys.has(base) && frameNow.prev.split('~')[0] !== base) f = ease(frameNow.t, 1.0, 1.3);
  const alpha = a * f * c.globalAlpha;
  if (alpha <= 0.01) return;
  const m = c.getTransform(),
    sx = m.a * x + m.c * y + m.e,
    sy = m.b * x + m.d * y + m.f;
  // bottom-left credit lines get a scrim, so bright rings behind them don't wash them out
  if (sy >= 620 && align === 'left' && sx < 160 && size <= 18) scrimLeft(alpha);
  hud(() => {
    c.save();
    c.globalAlpha = 1;
    if (!s.includes('{')) {
      kitLabel(s, sx, sy, alpha, size, color, align, style);
    } else {
      // A highlighted number inside a sentence: measure the runs and lay them out in a row.
      const runs = s.split(/[{}]/).map((t, i) => [t, i % 2 ? color : ink] as [string, string]);
      const px = style === 'caps' || size >= 26 ? size : Math.round(size * 1.15);
      c.font = style === 'title' ? px + 'px Georgia, serif' : style === 'italic' ? 'italic ' + px + 'px Georgia, serif' : '500 ' + px + 'px "Helvetica Neue", Arial, sans-serif';
      const widths = runs.map(([t]) => c.measureText(t).width),
        total = widths.reduce((p, q) => p + q, 0);
      let left = align === 'left' ? sx : align === 'center' ? sx - total / 2 : sx - total;
      left = Math.min(Math.max(left, 104), W - 104 - total);
      const yy = Math.min(Math.max(sy, 84 + size), H - 84);
      c.globalAlpha = Math.min(1, alpha);
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      runs.forEach(([t, col], i) => {
        c.fillStyle = col;
        c.fillText(t, left, yy);
        left += widths[i];
      });
    }
    c.restore();
  });
}
/** A soft dark band under the bottom-left credit, so it reads over bright pictures. */
export function scrimLeft(a = 1) {
  if (a <= 0.01) return;
  hud(() => {
    c.save();
    c.globalAlpha = 0.6 * a;
    const g = c.createLinearGradient(0, 560, 0, 690);
    g.addColorStop(0, '#0d0a1e00');
    g.addColorStop(0.55, '#0d0a1ee0');
    g.addColorStop(1, '#0d0a1e00');
    c.fillStyle = g;
    c.fillRect(0, 560, W, 130);
    c.restore();
  });
}
export const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const bg = '#0d0a1e';
export const plum = '#5a2a4a',
  wine = '#7a2f45',
  brick = '#b4574a',
  ice = '#bfe7ef',
  cyan = '#9fd8e0';

export function night(g: number, warm = 0.35, seed = 7) {
  dusk(g, warm);
  stars(g, 110, seed, 0.4);
}
export function black() {
  c.fillStyle = bg;
  c.fillRect(-40, -40, W + 80, H + 80);
}
/** A photo filling the frame; `natural` mixes the original colours back in. */
export function photo(key: string, zoom: number, fx = 0.5, fy = 0.5, natural = 0) {
  black();
  framed(P[key], W / 2, H / 2, W + 80, H + 80, zoom, fx, fy);
  if (natural > 0.01) {
    c.save();
    c.globalAlpha = natural;
    framed(O[key], W / 2, H / 2, W + 80, H + 80, zoom, fx, fy);
    c.restore();
  }
}
/** A round subject (moon, planet disc) cut out with a soft circular alpha edge, so it
 * never shows a square of dark sky over a coloured backdrop. */
const discCanvas = document.createElement('canvas');
export function discImage(key: string, cx: number, cy: number, d: number, zoom = 1, natural = 0, inner = 0.4, fx = 0.5, fy = 0.5) {
  const img = P[key],
    k = 1.5,
    n = Math.ceil(d * k);
  if (discCanvas.width !== n) discCanvas.width = discCanvas.height = n;
  const x = discCanvas.getContext('2d')!;
  x.globalCompositeOperation = 'source-over';
  x.globalAlpha = 1;
  x.clearRect(0, 0, n, n);
  const s = Math.max(n / img.width, n / img.height) * zoom,
    iw = img.width * s,
    ih = img.height * s;
  x.drawImage(img, n / 2 - fx * iw, n / 2 - fy * ih, iw, ih);
  if (natural > 0.01) {
    x.globalAlpha = natural;
    x.drawImage(O[key], n / 2 - fx * iw, n / 2 - fy * ih, iw, ih);
    x.globalAlpha = 1;
  }
  x.globalCompositeOperation = 'destination-in';
  const e = x.createRadialGradient(n / 2, n / 2, n * inner, n / 2, n / 2, n * 0.5);
  e.addColorStop(0, '#000');
  e.addColorStop(1, '#0000');
  x.fillStyle = e;
  x.fillRect(0, 0, n, n);
  x.globalCompositeOperation = 'source-over';
  c.drawImage(discCanvas, cx - d / 2, cy - d / 2, d, d);
}
/** A dark-sky image shown whole, at or below its native size, so it stays sharp. */
const ROUND: Record<string, number> = { v2disc: 0.425 };
export function skyImage(key: string, cx: number, cy: number, size: number, zoom = 1, fx = 0.5, fy = 0.5, natural = 0) {
  const img = P[key],
    w = size * (img.width >= img.height ? 1 : img.width / img.height),
    h = size * (img.height >= img.width ? 1 : img.height / img.width);
  framed(img, cx, cy, w, h, zoom, fx, fy);
  if (natural > 0.01) {
    c.save();
    c.globalAlpha = natural;
    framed(O[key], cx, cy, w, h, zoom, fx, fy);
    c.restore();
  }
  // a disc that nearly fills its square gets a round feather, so no straight edge cuts the planet
  const round = ROUND[key];
  if (round) {
    const s = Math.min(w, h),
      e = c.createRadialGradient(cx, cy, s * round, cx, cy, s * 0.5);
    e.addColorStop(0, bg + '00');
    e.addColorStop(1, bg);
    c.fillStyle = e;
    c.fillRect(cx - w / 2 - 1, cy - h / 2 - 1, w + 2, h + 2);
    return;
  }
  // a wide feather so the square of dark sky melts into the backdrop
  const f = Math.min(170, w * 0.22);
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
    [cx - w / 2, 0, cx - w / 2 + f, 0, cx - w / 2, cy - h / 2, f, h],
    [cx + w / 2, 0, cx + w / 2 - f, 0, cx + w / 2 - f, cy - h / 2, f, h],
    [0, cy - h / 2, 0, cy - h / 2 + f, cx - w / 2, cy - h / 2, w, f],
    [0, cy + h / 2, 0, cy + h / 2 - f, cx - w / 2, cy + h / 2 - f, w, f],
  ]) {
    const e = c.createLinearGradient(x0, y0, x1, y1);
    e.addColorStop(0, bg);
    e.addColorStop(1, bg + '00');
    c.fillStyle = e;
    c.fillRect(rx, ry, rw, rh);
  }
}
export function window2(key: string, cx: number, cy: number, w: number, h: number, zoom: number, fx = 0.5, fy = 0.5, natural = 0) {
  framed(P[key], cx, cy, w, h, zoom, fx, fy);
  if (natural > 0.01) {
    c.save();
    c.globalAlpha = natural;
    framed(O[key], cx, cy, w, h, zoom, fx, fy);
    c.restore();
  }
}
export function credit(s: string, a: number) {
  label(s, 104, 636, a, 18, muted);
}
export function tag(s: string, a = 1) {
  label(s, W - 104, 636, a, 18, muted, 'right', 'italic');
}
export function ringAt(x: number, y: number, r: number, a: number, col = '#fff4e8', w = 3) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.stroke();
  c.restore();
}
export function sunAt(x: number, y: number, r: number, a = 1) {
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 5, '#ffe1cf', 0.75);
  sphere(x, y, r, ['#ffffff', '#fff4d8', '#ffd9a8', '#f0878f']);
  c.restore();
}
/** Voyager 2: dish, bus, booms. */
export function probe(x: number, y: number, s = 1, rot = 0, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  lensGlow(0, 0, 44, '#a99cf0', 0.35);
  c.fillStyle = grad(-20, -20, 40, 40, ['#fff4ea', '#c9b9dd', '#6d5fc4']);
  c.beginPath();
  c.ellipse(0, -7, 20, 8, 0, 0, tau);
  c.fill();
  c.fillStyle = '#e8dcef';
  c.fillRect(-7, -2, 14, 10);
  line([[7, 3], [42, 15]], '#e8dcef', 2);
  line([[-7, 3], [-32, 13]], '#e8dcef', 2);
  line([[0, 7], [-6, 36]], '#e8dcefaa', 1.4);
  dot(42, 15, 2.4, '#ffd9a8');
  c.restore();
}
/** Uranus as a lit globe, its axis tilted by `tilt` (screen radians from vertical), rings around its equator. */
export function uranus(x: number, y: number, r: number, o: { tilt?: number; spin?: number; rings?: number; open?: number; axis?: number; light?: [number, number, number]; lat?: number } = {}) {
  const tilt = o.tilt ?? 0,
    open = o.open ?? 0.22,
    ra = o.rings ?? 0;
  const ring = (front: boolean) => {
    if (ra <= 0.01) return;
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    for (let i = 0; i < 9; i++) {
      const rr = r * (1.55 + i * 0.05 + (i === 8 ? 0.08 : 0));
      c.strokeStyle = i === 8 ? `rgba(244,236,246,${0.85 * ra})` : `rgba(201,185,221,${(0.28 + 0.04 * i) * ra})`;
      c.lineWidth = i === 8 ? 3 : 1.4;
      c.beginPath();
      c.ellipse(0, 0, rr, rr * open, 0, front ? 0 : Math.PI, front ? Math.PI : tau);
      c.stroke();
    }
    c.restore();
  };
  ring(false);
  globe('uranus', x, y, r, { roll: tilt, lon: o.spin ?? 0, lat: o.lat ?? 0.05, light: o.light ?? [-0.8, -0.2, 0.55] });
  ring(true);
  if ((o.axis ?? 0) > 0.01) {
    c.save();
    c.globalAlpha *= o.axis!;
    c.translate(x, y);
    c.rotate(tilt);
    c.setLineDash([10, 8]);
    line([[0, -r * 1.7], [0, r * 1.7]], '#fff4e8', 2.5);
    c.setLineDash([]);
    c.fillStyle = '#fff4e8';
    c.beginPath();
    c.moveTo(0, -r * 1.7 - 14);
    c.lineTo(-8, -r * 1.7 + 2);
    c.lineTo(8, -r * 1.7 + 2);
    c.fill();
    c.restore();
  }
}
/** Dipole field lines r = L sin²θ, tilted by `tilt` and shifted by (ox, oy) in units of r. */
export function fieldLines(x: number, y: number, r: number, tilt: number, ox = 0, oy = 0, a = 1, n = 5, col = '#a99cf0', spread = 1) {
  if (a <= 0.01) return;
  c.save();
  c.translate(x + ox * r, y + oy * r);
  c.rotate(tilt);
  c.globalAlpha *= a;
  for (let k = 0; k < n; k++) {
    const L = r * (1.5 + k * 0.75) * spread;
    for (const side of [1, -1]) {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 80; i++) {
        const th = 0.08 + (i / 80) * (Math.PI - 0.16),
          rr = L * Math.sin(th) ** 2;
        pts.push([side * rr * Math.sin(th), -rr * Math.cos(th)]);
      }
      line(pts, col + (k < 2 ? 'cc' : '88'), k < 2 ? 2.2 : 1.6);
    }
  }
  c.restore();
}
/** A magnetosphere boundary (Shue-type flaring), Sun to the left; R is the nose distance. */
export function bubblePath(cx: number, cy: number, R: number, tail = 900, flare = 0.6) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 160; i++) {
    const a = -2.55 + (i / 160) * 5.1,
      r = R * (2 / (1 + Math.cos(a))) ** flare,
      x = cx - r * Math.cos(a),
      y = cy + r * Math.sin(a);
    if (x - cx < tail) pts.push([x, y]);
  }
  return pts;
}
export function fillPath(pts: [number, number][], fill: string | CanvasGradient, stroke?: string, w = 2) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke();
  }
}
/** Solar wind: streaks blowing to the right; `force` scales speed and density. */
export function wind(g: number, x0: number, x1: number, y0: number, y1: number, force = 1, a = 1) {
  c.save();
  c.globalAlpha *= a;
  const n = Math.round(46 * Math.min(2.4, force));
  for (let i = 0; i < n; i++) {
    const sp = 90 + 140 * hash(i + 3),
      u = ((hash(i * 5 + 1) * (x1 - x0) + g * sp * force) % (x1 - x0) + (x1 - x0)) % (x1 - x0),
      x = x0 + u,
      y = mix(y0, y1, hash(i * 9 + 2)),
      len = 26 + 30 * force;
    const gr = c.createLinearGradient(x - len, y, x, y);
    gr.addColorStop(0, '#ffd9c900');
    gr.addColorStop(1, '#ffd9c9cc');
    c.strokeStyle = gr;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - len, y);
    c.lineTo(x, y);
    c.stroke();
  }
  c.restore();
}
/** A labelled horizontal bar that grows to `v` of `max`. */
export function bar(x: number, y: number, wMax: number, v: number, max: number, grow: number, col: string, h = 34) {
  const w = (wMax * v * grow) / max;
  c.fillStyle = grad(x, y, w, 0, [col + '88', col]);
  c.fillRect(x, y - h / 2, Math.max(0, w), h);
  lensGlow(x + w, y, 30, col, 0.4 * grow);
}
export function panel(x: number, y: number, w: number, h: number, a = 1) {
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = '#1a1430cc';
  c.fillRect(x, y, w, h);
  c.strokeStyle = '#c9b9dd44';
  c.lineWidth = 1.5;
  c.strokeRect(x, y, w, h);
  c.restore();
}
export function count(t: number, t0: number, t1: number, v: number) {
  return v * ease(t, t0, t1);
}
export { ink, muted };
