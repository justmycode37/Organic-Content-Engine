// Shared drawing kit for the late-2026 Titan-only episodes: dusk backgrounds,
// palette-graded lit globes, feathered photo windows, labels and cue helpers.
import { c, W, H, lensGlow, line, grad } from './stage.ts';
import { drawPlanet, type PlanetName } from '../index.ts';
import { tau, ease, clamp, muted, text, space, at } from './aurora-core.ts';
import { dot } from './aurora-scenes.ts';

export const lime = '#ddf65e'; // the one accent: measured values only
export const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Local time of a phrase in this shot; absent phrases keep their element hidden. */
export const cue = (phrase: string, after = 0) => {
  const v = at(phrase, after);
  return Number.isFinite(v) ? v : 1e4;
};
export const on = (t: number, phrase: string, d = 0.8) => ease(t, cue(phrase) - 0.2, cue(phrase) + d);

/** Deep night with a warm dusk horizon underneath. */
export function dusk(g: number, warm = 1) {
  space(g, 1);
  const h = c.createLinearGradient(0, H * 0.55, 0, H);
  h.addColorStop(0, '#63374a00');
  h.addColorStop(0.7, `rgba(135,63,64,${0.22 * warm})`);
  h.addColorStop(1, `rgba(196,109,101,${0.3 * warm})`);
  c.fillStyle = h;
  c.fillRect(-40, -40, W + 80, H + 80);
}
const ramp = ['#0d0a1e', '#1e1f55', '#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffe1cf'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const lut = Array.from({ length: 256 }, (_, v) => {
  const f = clamp((v / 255) ** 0.8 * 1.15) * 6,
    k = Math.min(5, Math.floor(f)),
    u = f - k;
  return [0, 1, 2].map((j) => ramp[k][j] + (ramp[k + 1][j] - ramp[k][j]) * u);
});
const gs = document.createElement('canvas'),
  gx = gs.getContext('2d', { willReadFrequently: true })!;
/** A lit, palette-graded globe from the planet renderer. */
export function globe(body: PlanetName, x: number, y: number, r: number, o: { lon?: number; lat?: number; light?: [number, number, number]; roll?: number } = {}) {
  const size = Math.ceil(2.1 * r + 4);
  gs.width = gs.height = size;
  drawPlanet(gx, { body, center: [size / 2, size / 2], radius: r, longitude: o.lon ?? 0, latitude: o.lat ?? 0.1, roll: o.roll ?? 0, light: o.light ?? [-0.75, 0.3, 0.6], ambient: 0.03 });
  const d = gx.getImageData(0, 0, size, size),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const m = lut[Math.round(0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2])];
    p[i] = m[0];
    p[i + 1] = m[1];
    p[i + 2] = m[2];
  }
  gx.putImageData(d, 0, 0);
  lensGlow(x, y, r * 1.5, '#6d5fc4', 0.28);
  c.drawImage(gs, x - size / 2, y - size / 2);
}
/** A shaded sphere drawn with gradients: soft terminator, rim light. */
export function sphere(x: number, y: number, r: number, colors = ['#fff4ea', '#c9b6ff', '#3b3c9a', '#120f2c'], lx = -0.4, ly = -0.45) {
  const g = c.createRadialGradient(x + lx * r, y + ly * r, r * 0.05, x, y, r);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
/** A real image inside a soft-edged window, slowly pushing in. */
export function framed(img: HTMLCanvasElement, cx: number, cy: number, w: number, h: number, zoom: number, fx = 0.5, fy = 0.5) {
  c.save();
  c.beginPath();
  c.rect(cx - w / 2, cy - h / 2, w, h);
  c.clip();
  const s = Math.max(w / img.width, h / img.height) * zoom,
    iw = img.width * s,
    ih = img.height * s;
  const x = Math.min(cx - w / 2, Math.max(cx + w / 2 - iw, cx - fx * iw)),
    y = Math.min(cy - h / 2, Math.max(cy + h / 2 - ih, cy - fy * ih));
  c.drawImage(img, x, y, iw, ih);
  const f = 46;
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
    [cx - w / 2, 0, cx - w / 2 + f, 0, cx - w / 2, cy - h / 2, f, h],
    [cx + w / 2, 0, cx + w / 2 - f, 0, cx + w / 2 - f, cy - h / 2, f, h],
    [0, cy - h / 2, 0, cy - h / 2 + f, cx - w / 2, cy - h / 2, w, f],
    [0, cy + h / 2, 0, cy + h / 2 - f, cx - w / 2, cy + h / 2 - f, w, f],
  ]) {
    const e = c.createLinearGradient(x0, y0, x1, y1);
    e.addColorStop(0, '#0d0a1e');
    e.addColorStop(1, '#0d0a1e00');
    c.fillStyle = e;
    c.fillRect(rx, ry, rw, rh);
  }
  c.restore();
}
/** Where a point of the image lands inside a framed() window. */
export function framedPoint(img: HTMLCanvasElement, cx: number, cy: number, w: number, h: number, zoom: number, fx: number, fy: number, px: number, py: number) {
  const s = Math.max(w / img.width, h / img.height) * zoom,
    iw = img.width * s,
    ih = img.height * s;
  const x = Math.min(cx - w / 2, Math.max(cx + w / 2 - iw, cx - fx * iw)),
    y = Math.min(cy - h / 2, Math.max(cy + h / 2 - ih, cy - fy * ih));
  return [x + px * iw, y + py * ih] as [number, number];
}
/** A soft dark band at the bottom so captions read over bright photos. */
export function scrim(h = 220) {
  const g = c.createLinearGradient(0, H - h, 0, H);
  g.addColorStop(0, '#0d0a1e00');
  g.addColorStop(1, '#0d0a1ed0');
  c.fillStyle = g;
  c.fillRect(-40, H - h, W + 80, h + 40);
}
export function arrow(x0: number, y0: number, x1: number, y1: number, color: string, w = 3) {
  line([[x0, y0], [x1, y1]], color, w);
  const a = Math.atan2(y1 - y0, x1 - x0),
    s = 8 + w * 2;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x1 + Math.cos(a) * 4, y1 + Math.sin(a) * 4);
  c.lineTo(x1 - Math.cos(a - 0.45) * s, y1 - Math.sin(a - 0.45) * s);
  c.lineTo(x1 - Math.cos(a + 0.45) * s, y1 - Math.sin(a + 0.45) * s);
  c.fill();
}
export function label(s: string, x: number, y: number, a: number, size = 22, color = muted, align: CanvasTextAlign = 'left', style: 'sans' | 'title' | 'italic' | 'caps' = 'sans') {
  if (a <= 0.01) return;
  // Keep every caption inside a 64 px safe margin, whatever the layout asked for.
  // Labels are drawn under the drifting, slightly zoomed camera, so the
  // margin includes the camera's worst-case crop.
  const w = s.length * size * (style === 'caps' ? 0.75 : 0.52),
    left = align === 'left' ? x : align === 'center' ? x - w / 2 : x - w,
    fixed = Math.min(Math.max(left, 104), W - 104 - w);
  x += fixed - left;
  y = Math.min(Math.max(y, 84 + size), H - 84);
  c.save();
  c.globalAlpha *= Math.min(1, a);
  text(s, x, y, size, color, align, style);
  c.restore();
}
export function stars(g: number, n = 140, seed = 3, drift = 4) {
  for (let i = 0; i < n; i++) {
    const x = ((hash(i + seed) * W + g * drift * (0.3 + hash(i + 7))) % (W + 40)) - 20,
      y = hash(i + seed + 50) * H,
      m = 0.6 + 2.2 * hash(i + seed + 9) ** 4;
    c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(g * (0.4 + hash(i)) + i));
    dot(x, y, m, '#e8e4ff');
  }
  c.globalAlpha = 1;
}
/** A plain photo shot: cover the frame, push slowly, small caption. */
export function photoShot(img: () => HTMLCanvasElement, fx: number, fy: number, caption: string, zoom = 1.05, rate = 0.03) {
  return (t: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    framed(img(), W / 2, H / 2, W + 80, H + 80, zoom + rate * t, fx, fy);
    scrim();
    label(caption, 80, 670, ease(t, 0.5, 1.5), 22, muted);
  };
}
/** A paper chart strip with an ink trace drawn by a moving pen. */
export function chartStrip(x: number, y: number, w: number, h: number, trace: (u: number) => number, scroll: number, ink = '#2a1d3a') {
  const paper = c.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, '#e9e2d6');
  paper.addColorStop(1, '#d9cfc0');
  c.fillStyle = paper;
  c.fillRect(x, y, w, h);
  for (let gx2 = 0; gx2 < w; gx2 += 24) {
    const xx = x + ((gx2 - scroll) % w + w) % w;
    line([[xx, y], [xx, y + h]], '#b9a99033', 1);
  }
  for (let gy = y + h / 4; gy < y + h; gy += h / 4) line([[x, gy], [x + w, gy]], '#b9a99033', 1);
  line(
    Array.from({ length: 300 }, (_, i) => [x + (i / 299) * w, y + h / 2 - (h / 2.4) * trace(i / 299)] as [number, number]),
    ink,
    1.6,
  );
}
export { grad, line, lensGlow };
