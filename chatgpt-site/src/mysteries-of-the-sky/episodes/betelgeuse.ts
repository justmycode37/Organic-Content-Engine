// "The Hidden Star Beside Betelgeuse". Real, palette-graded images: Gemini North/'Alopeke
// (NOIRLab), VLT/SPHERE and VISIR (ESO), ALMA, Hubble 1996, the Digitized Sky
// Survey and an Orion photograph (Wikimedia Commons). The NASA wake illustration is shown as an
// artist's impression. Size, light-curve, orbit, wobble, wake and timeline diagrams are schematic.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, sphere, framed, framedPoint, label, stars, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './betelgeuse/words.json';
import geminiUrl from './betelgeuse/gemini.jpg';
import geminiCleanUrl from './betelgeuse/gemini-clean.jpg';
import geminiOrionUrl from './betelgeuse/gemini-orion.jpg';
import sphereCompUrl from './betelgeuse/sphere-companion.jpg';
import sphereWideUrl from './betelgeuse/sphere-wide.jpg';
import dimmingUrl from './betelgeuse/dimming.jpg';
import jan2019Url from './betelgeuse/jan2019.jpg';
import mar2020Url from './betelgeuse/mar2020.jpg';
import beforeAfterUrl from './betelgeuse/before-after.jpg';
import almaUrl from './betelgeuse/alma.jpg';
import hubble96Url from './betelgeuse/hubble1996.jpg';
import orionUrl from './betelgeuse/orion.jpg';
import dssUrl from './betelgeuse/dss.jpg';
import orionLinesUrl from './betelgeuse/orion-lines.jpg';
import wakeUrl from './betelgeuse/wake.jpg';
import visirUrl from './betelgeuse/visir.jpg';

setTimeline(words as [string, number][]);
const raw = {
  gemini: load(geminiUrl),
  geminiClean: load(geminiCleanUrl),
  geminiOrion: load(geminiOrionUrl),
  sphereComp: load(sphereCompUrl),
  sphereWide: load(sphereWideUrl),
  dimming: load(dimmingUrl),
  jan2019: load(jan2019Url),
  mar2020: load(mar2020Url),
  beforeAfter: load(beforeAfterUrl),
  alma: load(almaUrl),
  hubble96: load(hubble96Url),
  orion: load(orionUrl),
  dss: load(dssUrl),
  orionLines: load(orionLinesUrl),
  wake: load(wakeUrl),
  visir: load(visirUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
const lifts: Record<string, number> = { gemini: 1.35, geminiClean: 1.35, sphereComp: 0.95, orion: 1.2, dss: 1.05, hubble96: 0.95, alma: 1.0, wake: 0.95 };
// Warm grade (night, plum, wine, brick, coral, cream) for surface and sky photographs, so the
// film is not one violet; `keep` mixes back some of the image's own colour (Gemini's orange/blue).
const warmRamp = ['#040411', '#2e1d2d', '#63374a', '#873f40', '#c46d65', '#f3b9a2', '#fff1ea'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
function warmGrade(img: HTMLImageElement, lift = 1, keep = 0, stretch = 0) {
  const g2 = document.createElement('canvas');
  g2.width = img.width;
  g2.height = img.height;
  const x = g2.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, g2.width, g2.height),
    p2 = d.data;
  for (let i = 0; i < p2.length; i += 4) {
    let lum = clamp((((0.3 * p2[i] + 0.55 * p2[i + 1] + 0.15 * p2[i + 2]) / 255) ** 0.85) * lift);
    if (stretch) lum = clamp((lum - stretch) / (1 - stretch * 0.6));
    const
      f = lum * (warmRamp.length - 1),
      k = Math.min(warmRamp.length - 2, Math.floor(f)),
      u = f - k;
    for (let j = 0; j < 3; j++) {
      const v = warmRamp[k][j] + (warmRamp[k + 1][j] - warmRamp[k][j]) * u;
      p2[i + j] = v + (Math.min(255, p2[i + j] * lift) - v) * keep;
    }
  }
  x.putImageData(d, 0, 0);
  return g2;
}
const warmKeys = ['dimming', 'jan2019', 'mar2020', 'beforeAfter', 'alma', 'hubble96', 'dss', 'visir', 'orion'];
Object.assign(window, {
  motionAssetsReady: Promise.all(Object.values(raw).map((i) => i.decode())).then(() => {
    for (const [k, img] of Object.entries(raw)) {
      if (k === 'gemini' || k === 'geminiClean') P[k] = warmGrade(img, 1.25, 0.6);
      else if (warmKeys.includes(k)) P[k] = warmGrade(img, lifts[k] ?? 1.05);
      else P[k] = grade(img, false, lifts[k] ?? 1.05);
      if (k === 'alma' || k === 'jan2019' || k === 'mar2020') P[k + 'Tex'] = warmGrade(img, 1.1, 0, 0.35);
    }
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const plateInk = '#2a1d3a';
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function deep(g: number, warm = 0.35, n = 120) {
  dusk(g, warm);
  stars(g, n, 5, 1);
}
/** Betelgeuse drawn with a real, graded surface image (ALMA or VLT/SPHERE) clipped to a disk,
 * slowly turning, with its extended atmosphere as soft glows. Positions and sizes are schematic. */
const disks: Record<string, [number, number, number]> = { alma: [0.482, 0.502, 0.212], jan2019: [0.516, 0.514, 0.14], mar2020: [0.507, 0.509, 0.114] };
function giant(x: number, y: number, r: number, t: number, halo = 1, a = 1, tex?: 'alma' | 'jan2019' | 'mar2020') {
  if (a <= 0.01 || r <= 0.5) return;
  const key = tex ?? (r > 115 ? 'alma' : 'jan2019');
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 3.4, '#873f40', 0.3 * halo);
  lensGlow(x, y, r * 2.1, '#c46d65', 0.32 * halo);
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.clip();
  c.fillStyle = '#873f40';
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  const img = P[key + 'Tex'] ?? P[key],
    [fx, fy, fr] = disks[key];
  if (img) {
    const s2 = (r / (fr * img.width)) * 1.12;
    c.save();
    c.translate(x, y);
    c.rotate(0.015 * t + (key === 'alma' ? 0.4 : 1.9));
    c.drawImage(img, -fx * img.width * s2, -fy * img.height * s2, img.width * s2, img.height * s2);
    c.restore();
  }
  const limb = c.createRadialGradient(x, y, r * 0.6, x, y, r);
  limb.addColorStop(0, '#2e1d2d00');
  limb.addColorStop(1, '#2e1d2daa');
  c.fillStyle = limb;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
/** The companion: a small blue-white young star. */
function buddy(x: number, y: number, r = 7, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 7, '#a99cf0', 0.7);
  sphere(x, y, r, ['#ffffff', '#e8e4ff', '#a99cf0', '#3b3c9a'], -0.3, -0.3);
  c.restore();
}
function ellipse(cx: number, cy: number, a: number, b: number, color: string, w = 1.5, dash: number[] = [], from = 0, to = tau) {
  c.save();
  c.setLineDash(dash);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.ellipse(cx, cy, a, b, 0, from, to);
  c.stroke();
  c.restore();
}
function axes(x0: number, y0: number, x1: number, y1: number, xl: string, yl: string, a = 1) {
  c.save();
  c.globalAlpha *= a;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  c.restore();
  label(xl, x1, y1 + 32, a, 18, muted, 'right');
  label(yl, x0 - 8, y0 - 14, a, 18, muted, 'left');
}
// Light curve: a ~400-day pulse on top of a ~2,100-day long secondary period (schematic).
const pulse = (d: number) => Math.sin((tau * d) / 400 + 0.6) * (0.75 + 0.25 * Math.sin(d * 0.0013 + 1));
const slow = (d: number) => Math.sin((tau * d) / 2100 - 1.2);
function lightCurve(x0: number, x1: number, yMid: number, amp: number, days: number, draw: number, kP: number, kL: number, color: string, w = 2.6, offset = 0) {
  const n = Math.max(2, Math.floor(400 * draw));
  const pts = path((u) => [mix(x0, x1, u), yMid - amp * (0.42 * kP * pulse(offset + u * days) + 0.58 * kL * slow(offset + u * days))], 400).slice(0, n);
  line(pts, color, w);
  const e = pts[pts.length - 1];
  lensGlow(e[0], e[1], 16, '#ffd9c9', 0.8);
  return pts;
}
function photoCaption(s: string, t: number, a = 1) {
  scrim();
  label(s, 80, 670, ease(t, 0.5, 1.5) * a, 20, muted);
}
function photo(img: () => HTMLCanvasElement, fx: number, fy: number, caption: string, zoom = 1.05, rate = 0.03, drift = 0) {
  return (t: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    framed(img(), W / 2, H / 2, W + 80, H + 80, zoom + rate * t, fx + drift * t, fy);
    photoCaption(caption, t);
  };
}
function artist(t: number) {
  label("artist's impression", W - 110, 120, ease(t, 0.2, 1), 18, blush, 'right', 'caps');
}

// ── 01 Cold open ──────────────────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  const z = 1.45 + 0.07 * t;
  framed(P.geminiClean, 860, 360, 620, 620, z, 0.41, 0.585);
  const [qx, qy] = framedPoint(P.geminiClean, 860, 360, 620, 620, z, 0.41, 0.585, 0.358, 0.613);
  const ring = Math.max(on(t, 'faint point of light', 1.2), ease(t, 1.2, 2.4));
  c.strokeStyle = '#f0878f';
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(qx, qy, 34 + 4 * Math.sin(t * 2), -Math.PI / 2, -Math.PI / 2 + tau * ring);
  c.stroke();
  label('companion', qx - 44, qy + 70, ring, 18, '#fff1ea', 'center', 'caps');
  label('α Orionis', 110, 520, ease(t, 0.5, 1.5), 44, plateInk, 'left', 'title');
  label('Betelgeuse, and something beside it', 112, 566, ease(t, 1, 2), 22, plateInk);
  label('Gemini North · December 2024', 112, 604, ease(t, 1.4, 2.4), 18, '#5b4a63');
  const size = W / 16,
    fill = ease(t, 5.4, 6.6) * 0.3 + ease(t, 6.6, 8.6) * 0.7;
  for (let i = 0; i < 16 * 9; i++) {
    const a2 = hash(i * 3 + 11),
      kind = hash(i * 7 + 5);
    if (a2 > fill) continue;
    const qx2 = (i % 16) * size,
      qy2 = Math.floor(i / 16) * size,
      sz = size * (0.55 + 0.45 * clamp((fill - a2) * 8));
    c.save();
    c.beginPath();
    c.rect(qx2 + (size - sz) / 2, qy2 + (size - sz) / 2, sz, sz);
    c.clip();
    cover(kind < 0.3 ? P.orion : kind < 0.55 ? P.alma : kind < 0.8 ? P.jan2019 : P.sphereComp, 1.4 + 0.02 * t, 0.2 + 0.6 * kind, 0.3 + 0.4 * hash(i));
    c.restore();
  }
}
function lightPulse(t: number, g: number) {
  deep(g, 0.3, 80);
  axes(150, 160, 1130, 560, 'years →', 'brightness', ease(t, 0, 0.8));
  lightCurve(150, 1130, 360, 160, 6300, ease(t, 0.2, 7), 1, 1, coral, 2.6);
  const k = ease(t, 2.5, 4);
  c.globalAlpha = 0.6 * k;
  line(path((u) => [mix(150, 1130, u), 360 - 160 * 0.58 * slow(u * 6300)], 200).slice(0, Math.floor(200 * ease(t, 0.2, 7))), '#a99cf0', 2);
  c.globalAlpha = 1;
  label('a slow second rhythm, every ~6 years', 1130, 130, k, 22, lime, 'right');
  label('schematic', 160, 620, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}
function wakeArt(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.wake, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.025 * t, 0.46, 0.62);
  artist(t);
  photoCaption('The wake of a companion inside Betelgeuse’s outer atmosphere · NASA, ESA, E. Wheatley (STScI)', t);
}
function orionPush(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.3 + 0.03 * t;
  framed(P.orion, W / 2, H / 2, W + 80, H + 80, z, 0.297, 0.196);
  const [bx, by] = framedPoint(P.orion, W / 2, H / 2, W + 80, H + 80, z, 0.297, 0.196, 0.297, 0.196);
  const a = ease(t, 0.6, 1.6);
  c.strokeStyle = `rgba(255,217,201,${0.85 * a})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(bx, by, 40, 0, tau);
  c.stroke();
  label('Betelgeuse', bx + 56, by + 8, a, 24, blush, 'left', 'caps');
  photoCaption('Orion · photograph by Mouser, CC BY-SA 3.0', t);
}
function duo(t: number, g: number) {
  deep(g, 0.35, 90);
  const s2 = 1 + 0.12 * ease(t, 0, 12);
  c.save();
  c.translate(560, 380);
  c.scale(s2, s2);
  c.translate(-560, -380);
  const R = 140,
    a = R * 2.43,
    tilt = 0.36,
    th = -0.6 + t * 0.42;
  lensGlow(560, 380, R * 3.6, '#873f40', 0.35);
  ellipse(560, 380, a, a * tilt, '#a99cf066', 1.5, [6, 8]);
  for (let k = 1; k < 34; k++) {
    const tt = th - k * 0.035;
    lensGlow(560 + a * Math.cos(tt), 380 + a * tilt * Math.sin(tt), 10 + k * 0.5, '#ffd9c9', 0.18 * (1 - k / 34));
  }
  const bx = 560 + a * Math.cos(th),
    by = 380 + a * tilt * Math.sin(th);
  if (Math.sin(th) < 0) buddy(bx, by, 10);
  giant(560, 380, R, t, 0.6, 1, 'alma');
  if (Math.sin(th) >= 0) buddy(bx, by, 10);
  c.restore();
  label('Betelgeuse', 560, 140, ease(t, 0.5, 1.5), 22, ink, 'center', 'caps');
  label('the companion', bx + 30, by - 24, ease(t, 1.5, 2.5) * (1 - on(t, 'which of the two', 1)), 18, muted);
  label('which one survives?', 1120, 610, on(t, 'which of the two', 1), 34, ink, 'right', 'title');
  label('schematic', 110, 640, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.alma, 880, 360, 860, 820, 1.25 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Hidden Star', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('Beside Betelgeuse', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
}

// ── 02 The shoulder of Orion ──────────────────────────────────────────────
function orionPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const k = ease(t, 6, 16),
    z = mix(1.0, 1.6, k),
    fx = mix(0.5, 0.44, k),
    fy = mix(0.5, 0.3, k);
  framed(P.orionLines, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const [bx, by] = framedPoint(P.orionLines, W / 2, H / 2, W + 80, H + 80, z, fx, fy, 0.436, 0.2);
  const [ox, oy] = framedPoint(P.orionLines, W / 2, H / 2, W + 80, H + 80, z, fx, fy, 0.5, 0.62);
  label('Betelgeuse', bx + 40, by + 8, Math.max(on(t, 'is betelgeuse', 1), ease(t, 7, 8)), 24, blush, 'left', 'caps');
  label('the belt', ox + 50, oy + 8, on(t, 'belt of three', 1) * (1 - k), 20, ink);
  photoCaption('Orion, Betelgeuse circled · ESO/N. Risinger (skysurvey.org)', t);
}
function colourStars(t: number, g: number) {
  deep(g, 0.25, 90);
  const push = 1 + 0.06 * ease(t, 0, 10);
  giant(380, 320, 170 * push, t, 0.7, 1, 'alma');
  lensGlow(940, 320, 170, '#a99cf0', 0.7);
  sphere(940, 320, 34 * push, ['#ffffff', '#e8e4ff', '#a99cf0', '#3b3c9a']);
  label('Betelgeuse', 380, 540, ease(t, 0.4, 1.2), 26, ink, 'center', 'title');
  label('Rigel', 940, 540, ease(t, 0.8, 1.6), 26, ink, 'center', 'title');
  // a temperature scale with two sliding markers
  const x0 = 260,
    x1 = 1060,
    y = 610,
    k = ease(t, 2, 4);
  c.fillStyle = grad(x0, 0, x1 - x0, 0, ['#c46d65', '#f3b9a2', '#fff1ea', '#c9d4ff', '#8f9cff']);
  c.globalAlpha = k;
  c.fillRect(x0, y, x1 - x0, 8);
  c.globalAlpha = 1;
  const mB = mix(x0 + 300, x0 + 60, ease(t, 3, 6)),
    mR = mix(x0 + 300, x1 - 40, ease(t, 3.5, 6.5));
  dot(mB, y + 4, 7 * k, '#fff1ea');
  dot(mR, y + 4, 7 * k, '#fff1ea');
  label('cooler', x0, y - 14, k, 16, muted);
  label('hotter', x1, y - 14, k, 16, muted, 'right');
  label('≈ 3,600 K', mB, y + 36, Math.max(on(t, 'cool on the outside', 1), ease(t, 6, 7)), 18, lime, 'center');
  label('near the end of its life', 640, 110, on(t, 'near the end', 1), 24, coral, 'center');
}
function distanceBar(t: number, g: number) {
  deep(g, 0.3, 140);
  const x0 = 180,
    x1 = 1080,
    y = 360;
  dot(x0, y, 7, '#a9d6ff');
  lensGlow(x0, y, 30, '#a9d6ff', 0.6);
  label('Earth', x0, y + 50, 1, 20, ink, 'center');
  const k = ease(t, 0.3, 2.5);
  line([[x0, y], [mix(x0, x1, k), y]], '#c9b9dd88', 1.5);
  giant(x1, y, 60, t, 0.8, ease(t, 1.5, 2.5), 'jan2019');
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.12 + i / 6) % 1);
    lensGlow(mix(x1 - 70, x0 + 20, u), y, 14, '#f3b9a2', 0.8 * k);
  }
  const a = mix(x0, x1, 550 / 650);
  c.fillStyle = grad(a, 0, x1 - a, 0, ['#ddf65e00', '#ddf65e33', '#ddf65e00']);
  c.fillRect(a - 40, y - 90, x1 - a + 80, 180 * ease(t, 2, 3.5));
  label('≈ 550 – 650 light-years', 640, y - 110, ease(t, 2.5, 3.5), 26, lime, 'center');
  label('estimates differ', 640, y - 76, ease(t, 3.5, 4.5), 18, muted, 'center');
}

// ── 03 A star the size of a solar system ──────────────────────────────────
const planets: [string, number, string][] = [
  ['Mercury', 0.39, '#c9b9dd'],
  ['Venus', 0.72, '#ffd9c9'],
  ['Earth', 1, '#a9d6ff'],
  ['Mars', 1.52, '#f0878f'],
  ['Jupiter', 5.2, '#ffe1cf'],
];
function sizeOrbits(t: number, g: number) {
  deep(g, 0.25, 140);
  const cx = 600,
    cy = 380,
    s = 96,
    tilt = 0.34;
  const c0 = cue('if you put');
  const grow = ease(t, c0, c0 + 7);
  const R = mix(3, 3.5 * s, grow);
  // asteroid belt
  for (let i = 0; i < 260; i++) {
    const r = (2.2 + 1.1 * hash(i)) * s,
      a = hash(i + 5) * tau + g * 0.02;
    c.globalAlpha = 0.5 * on(t, 'asteroid belt', 1) + 0.25;
    dot(cx + r * Math.cos(a), cy + r * tilt * Math.sin(a), 1.2, '#c9b9dd');
  }
  c.globalAlpha = 1;
  for (const [, au] of planets) ellipse(cx, cy, au * s, au * s * tilt, '#c9b9dd55', 1.2);
  if (grow > 0.02) giant(cx, cy, R, t, 0.35);
  else {
    lensGlow(cx, cy, 30, '#ffe1cf', 0.9);
    dot(cx, cy, 3, '#fff4ea');
  }
  planets.forEach(([n, au, col], i) => {
    const a = 0.8 + i * 1.3 + g * (0.2 / Math.sqrt(au));
    const px = cx + au * s * Math.cos(a),
      py = cy + au * s * tilt * Math.sin(a);
    const gone = R > au * s * 1.02 ? 0.15 : 1;
    c.globalAlpha = gone;
    dot(px, py, 4, col);
    c.globalAlpha = 1;
  });
  label('Sun', cx, cy + 40, (1 - grow) * ease(t, 0.4, 1.2), 18, muted, 'center');
  label('Jupiter’s orbit', cx + 5.2 * s - 10, cy - 5.2 * s * tilt - 12, ease(t, 1, 2), 18, muted, 'right');
  label('radius ≈ 750 × the Sun', 1150, 600, on(t, 'radius about', 1), 24, lime, 'right');
  label('reaches beyond the asteroid belt', 1150, 636, on(t, 'beyond the asteroid belt', 1), 20, ink, 'right');
  label('schematic', 110, 120, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}
function massScale(t: number, g: number) {
  deep(g, 0.3, 80);
  // a balance of masses against a balloon of volume
  const k = ease(t, 0.3, 3);
  const n = Math.round(mix(0, 18, k));
  for (let i = 0; i < 19; i++) {
    const x = 160 + (i % 10) * 44,
      y = 300 + Math.floor(i / 10) * 48;
    const a = i < n ? 1 : i < 19 && k > 0.95 ? 0.35 : 0;
    c.globalAlpha = a;
    sphere(x, y, 16, ['#fff4ea', '#ffe1cf', '#f0878f', '#63374a']);
    c.globalAlpha = 1;
  }
  label('mass ≈ 16 – 19 Suns', 160, 440, ease(t, 2, 3), 26, lime);
  giant(900, 360, 210, t, 0.9);
  label('spread through a thin, cool envelope', 900, 636, Math.max(on(t, 'very thin', 1), ease(t, 5, 6)), 20, ink, 'center');
}

// ── 04 Young, and already dying ───────────────────────────────────────────
function lifeClock(t: number, g: number) {
  deep(g, 0.3, 80);
  const x0 = 160,
    x1 = 1120;
  label('age', x0, 170, ease(t, 0.2, 1), 20, muted, 'left', 'caps');
  const k = ease(t, 0.8, 4);
  c.fillStyle = grad(x0, 0, x1 - x0, 0, ['#3b3c9a', '#ffe1cf']);
  c.fillRect(x0, 250, (x1 - x0) * k, 28);
  label('the Sun: 4.6 billion years', x0, 238, ease(t, 1.5, 2.5), 22, lime);
  const b = ease(t, 3, 4.5);
  c.fillStyle = coral;
  c.fillRect(x0, 400, Math.max(3, (x1 - x0) * (10 / 4600)) * b, 28);
  lensGlow(x0 + 2, 414, 40, '#f0878f', b);
  label('Betelgeuse: under 10 million years', x0, 388, b, 22, lime);
  label('massive stars live fast', 640, 560, on(t, 'massive stars live fast', 1), 30, ink, 'center', 'title');
}
function coreLayers(t: number, g: number) {
  deep(g, 0.35, 60);
  const cx = 640,
    cy = 370;
  giant(cx, cy, 250, t, 0.6, 0.55);
  const k = ease(t, 0.3, 2);
  sphere(cx, cy, 95 * k, ['#ffe1cf', '#b073c4', '#6d5fc4', '#1e1f55']);
  sphere(cx, cy, 40 * k, ['#ffffff', '#fffbe8', '#ffd9a8', '#c46d65']);
  label('helium burning in the core', cx, cy + 6, on(t, 'now burning helium', 1), 18, plateInk, 'center');
  label('hydrogen in the core: used up', 1120, 130, on(t, 'used up the hydrogen', 1), 22, coral, 'right');
}
function collapseHint(t: number, g: number) {
  deep(g, 0.3, 120);
  const boom = on(t, 'explode as a supernova', 1.4);
  const s = 1 - 0.85 * on(t, 'core will collapse', 1.2);
  giant(640, 360, 220 * (boom > 0 ? 1 - boom * 0.6 : 1), t, 0.6, 1 - boom);
  sphere(640, 360, 34 * s, ['#ffffff', '#fffbe8', '#ffd9a8']);
  if (boom > 0) {
    lensGlow(640, 360, 700 * boom, '#fffbe8', boom);
    lensGlow(640, 360, 220 * boom, '#ffffff', boom);
  }
  label('probably the closest supernova in recorded history', 640, 636, on(t, 'recorded history', 1), 22, ink, 'center');
}

// ── 05 A star with a face ─────────────────────────────────────────────────
function pointVsDisk(t: number, g: number) {
  deep(g, 0.3, 160);
  const k = ease(t, 0.3, 1.5);
  lensGlow(360, 340, 60, '#e8e4ff', k);
  dot(360, 340, 3, '#ffffff');
  label('almost every star: a point', 360, 520, k, 22, muted, 'center');
  const d = Math.max(on(t, 'actually see', 1.5), ease(t, 3, 4.5));
  giant(900, 340, mix(4, 130, d), t, 0.6);
  label('Betelgeuse: a disk', 900, 520, d, 22, ink, 'center');
}
function hubble96Photo(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.hubble96, 820, 360, 560, 560, 1.1 + 0.07 * t, 0.5, 0.5);
  label('Betelgeuse', 100, 520, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
  label('Hubble, 1990s: the first image', 102, 566, ease(t, 0.8, 1.7), 22, muted);
  label('of another star’s disk', 102, 600, ease(t, 0.9, 1.8), 22, muted);
  label('NASA, ESA, A. Dupree, R. Gilliland', 102, 636, ease(t, 1.2, 2), 16, muted);
}
function almaPhoto(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.alma, 420, 360, 600, 600, 1.2 + 0.03 * t, 0.5, 0.5);
  label('ALMA', 1180, 520, ease(t, 0.4, 1.3), 40, ink, 'right', 'title');
  label('Betelgeuse in millimetre light', 1178, 566, ease(t, 0.8, 1.7), 22, muted, 'right');
  label('ALMA (ESO/NAOJ/NRAO)/E. O’Gorman/P. Kervella', 1178, 610, ease(t, 1.2, 2), 16, muted, 'right');
}
function surfaceCells(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.jan2019, 380, 360, 560, 600, 1.5 + 0.03 * t, 0.5, 0.5);
  giant(950, 360, 190, t * 3, 0.4);
  label('VLT/SPHERE · ESO/M. Montargès et al.', 380, 690, ease(t, 0.5, 1.5), 16, muted, 'center');
  label('giant rising and sinking cells', 950, 610, ease(t, 0.8, 1.8), 20, ink, 'center');
  label('schematic', 950, 120, ease(t, 0.8, 1.8), 16, muted, 'center', 'caps');
}

// ── 06 The breathing star ─────────────────────────────────────────────────
function pulseCurve(t: number, g: number) {
  deep(g, 0.25, 70);
  axes(150, 170, 1130, 560, 'time →', 'brightness');
  const kL = on(t, 'riding on top', 3);
  lightCurve(150, 1130, 365, 150, 6300, ease(t, 0.3, 6), 1, kL, coral);
  label('pulse ≈ 400 days', 170, 620, Math.max(on(t, 'pulse of about', 1), ease(t, 2, 3)), 22, lime);
  label('long cycle ≈ 2,100 days', 1130, 620, on(t, 'riding on top', 1), 22, lime, 'right');
  label('a “long secondary period”', 1130, 140, on(t, 'long secondary period', 1), 24, ink, 'right', 'italic');
  // the whole star swelling and shrinking, top left
  const r = 34 + 6 * Math.sin(t * 1.4);
  giant(1000, 250, r, t, 0.5, ease(t, 0.5, 1.5) * (1 - kL));
}

// ── 07 The rhythm nobody could explain ────────────────────────────────────
function ideas(t: number, g: number) {
  deep(g, 0.3, 80);
  // phase A: many pulsating giants, each with its own slow cycle
  const cardsIn = Math.max(on(t, 'ideas came', 1), ease(t, 12, 13));
  const many = 1 - cardsIn;
  if (many > 0.01) {
    for (let i = 0; i < 12; i++) {
      const x = 220 + (i % 4) * 280,
        y = 190 + Math.floor(i / 4) * 170,
        a = ease(t, 0.2 + i * 0.25, 0.9 + i * 0.25) * many;
      giant(x - 60, y, 26 + 4 * Math.sin(t * 1.3 + i), t + i * 3, 0.4, a);
      c.globalAlpha = a;
      line(path((u) => [x - 20 + u * 130, y - 26 * Math.sin(u * tau * 1.2 + i + t * 0.2)], 60), '#f0878faa', 1.6);
      c.globalAlpha = 1;
    }
    label('many giant stars show a slow cycle', 640, 636, ease(t, 1.5, 2.5) * many, 22, ink, 'center');
  }
  const cards: [string, string, number][] = [
    ['giant spots?', 'carried around', 250],
    ['dust clouds?', 'forming and clearing', 640],
    ['slow vibrations?', 'deep inside', 1030],
  ];
  cards.forEach(([h, s2, x], i) => {
    const a = Math.max(on(t, ['giant spots', 'dust clouds', 'strange slow'][i], 0.8), ease(t, 13 + i * 1.5, 14 + i * 1.5)) * cardsIn;
    const fade = 1 - 0.6 * on(t, 'one idea kept', 1);
    giant(x, 330, 90, t + i * 4, 0.5, a * fade);
    if (i === 1 && a > 0) for (let k = 0; k < 40; k++) dot(x - 80 + hash(k) * 160, 300 + hash(k + 3) * 60 + Math.sin(t + k) * 4, 2, '#2e1d2d');
    if (i === 0 && a > 0) dot(x + 50 * Math.cos(t * 0.6), 320, 18, '#63374acc');
    label(h, x, 480, a * fade, 26, ink, 'center', 'title');
    label(s2, x, 516, a * fade, 18, muted, 'center');
  });
}
function orbitHint(t: number, g: number) {
  deep(g, 0.3, 90);
  giant(640, 360, 120, t, 0.8);
  const th = t * 0.5;
  const k = ease(t, 0.5, 2);
  ellipse(640, 360, 330, 120, '#a99cf066', 1.5, [6, 8]);
  const bx = 640 + 330 * Math.cos(th),
    by = 360 + 120 * Math.sin(th);
  c.globalAlpha = k;
  lensGlow(bx, by, 40, '#a99cf0', 0.6);
  label('?', bx, by - 26, k, 30, ink, 'center', 'title');
  c.globalAlpha = 1;
  label('something going around it?', 640, 620, on(t, 'going around it', 1), 26, ink, 'center', 'title');
}

// ── 08 The Great Dimming ──────────────────────────────────────────────────
function dssPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.dss, W / 2, H / 2, W + 80, H + 80, 1.1 + 0.05 * t, 0.5, 0.5);
  const fade = on(t, 'began to fade', 4);
  c.fillStyle = `rgba(13,10,30,${0.55 * fade})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  photoCaption('Betelgeuse · ESO/Digitized Sky Survey 2, D. De Martin', t);
}
function dimCurve(t: number, g: number) {
  deep(g, 0.3, 70);
  const x0 = 180,
    x1 = 1100,
    y0 = 170,
    y1 = 560;
  axes(x0, y0, x1, y1, '2019 → 2020', 'brightness');
  const B = (u: number) => {
    const dip = Math.exp(-(((u - 0.55) / 0.16) ** 2));
    return 1 - 0.64 * dip + 0.04 * Math.sin(u * 30);
  };
  const Y = (b: number) => mix(y1, y0, b / 1.1);
  const n = Math.floor(200 * ease(t, 0.2, 6));
  line(path((u) => [mix(x0, x1, u), Y(B(u))], 200).slice(0, n + 1), coral, 2.8);
  c.setLineDash([5, 7]);
  line([[x0, Y(1)], [x1, Y(1)]], '#c9b9dd66', 1.2);
  c.setLineDash([]);
  label('normal', x1, Y(1) - 10, 1, 16, muted, 'right');
  label('≈ 36% of normal, February 2020', mix(x0, x1, 0.55), Y(0.36) + 40, ease(t, 2.5, 3.5), 22, lime, 'center');
  label('recovered by April', x1, Y(1.02) + 40, on(t, 'it had recovered', 1), 20, ink, 'right');
}
function beforeAfter(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.beforeAfter, W / 2, 330, 1100, 550, 1.0 + 0.02 * t, 0.5, 0.5);
  label('VLT/SPHERE: January 2019 and December 2019 · ESO/M. Montargès et al.', 640, 650, ease(t, 0.5, 1.5), 18, muted, 'center');
}

// ── 09 A veil of dust ─────────────────────────────────────────────────────
function dimmingStrip(t: number, g: number) {
  dusk(g, 0.35);
  framed(P.dimming, W / 2, 340, 1120, 527, 1.0 + 0.03 * t, 0.5, 0.5);
  ['Jan 2019', 'Dec 2019', 'Jan 2020', 'Mar 2020'].forEach((s2, i) => label(s2, 220 + i * 280, 130, ease(t, 0.5 + i * 0.3, 1.2 + i * 0.3), 20, ink, 'center'));
  label('the southern part goes dark · VLT/SPHERE · ESO/M. Montargès et al.', 640, 636, Math.max(on(t, 'southern part', 1), ease(t, 2, 3)), 18, muted, 'center');
}
function dustVeil(t: number, g: number) {
  deep(g, 0.3, 70);
  const cx = 520,
    cy = 330,
    R = 190;
  giant(cx, cy, R, t, 0.6);
  const b = on(t, 'bubble of gas', 2.5);
  lensGlow(cx + 30, mix(cy + R * 0.7, cy + R + 70, b), 130 * b, '#ffd9c9', 0.5 * b);
  const cool = on(t, 'surface cooled', 1.5);
  const dust = on(t, 'condense into solid dust', 2);
  const veil = on(t, 'drifted across', 3);
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.clip();
  const sh = c.createRadialGradient(cx + 20, cy + R * 0.75, 0, cx + 20, cy + R * 0.75, R * (0.5 + 0.7 * veil));
  sh.addColorStop(0, `rgba(30,18,34,${0.75 * Math.max(cool * 0.6, veil)})`);
  sh.addColorStop(1, 'rgba(30,18,34,0)');
  c.fillStyle = sh;
  c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  c.restore();
  for (let i = 0; i < 260; i++) {
    const a = hash(i) * tau,
      r = Math.sqrt(hash(i + 1));
    const x = cx + 20 + r * 150 * Math.cos(a),
      y = mix(cy + R + 60, cy + R * 0.55, veil) + r * 70 * Math.sin(a) + 3 * Math.sin(t + i);
    dot(x, y, 2.2, `rgba(${hash(i + 2) > 0.5 ? '99,55,74' : '201,185,221'},${0.7 * dust})`);
  }
  label('1 · a bubble of gas is thrown off', 860, 220, b, 20, ink);
  label('2 · a patch of surface cools', 860, 270, cool, 20, ink);
  label('3 · gas condenses into dust', 860, 320, dust, 20, ink);
  label('4 · a veil hides part of the star', 860, 370, veil, 20, coral);
  label('schematic', 110, 120, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}

// ── 10 The star that blew its top ─────────────────────────────────────────
function visirPhoto(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.visir, 820, 360, 600, 600, 1.1 + 0.03 * t, 0.5, 0.5);
  label('a piece of the surface,', 100, 500, ease(t, 0.5, 1.5), 30, ink, 'left', 'title');
  label('blasted away', 100, 545, ease(t, 0.8, 1.8), 30, ink, 'left', 'title');
  label('several Moon masses', 102, 590, on(t, 'several times as much', 1), 22, lime);
  label('dust plumes in infrared · VLT/VISIR · ESO/P. Kervella/M. Montargès et al.', 640, 690, ease(t, 1, 2), 16, muted, 'center');
}
function smeScale(t: number, g: number) {
  deep(g, 0.3, 60);
  const k = ease(t, 0.3, 4);
  const sun = 26;
  lensGlow(300, 360, 60, '#ffe1cf', 0.8);
  sphere(300, 360, sun, ['#fffbe8', '#ffe1cf', '#f0878f']);
  lensGlow(300 + sun + 12, 340, 14, '#ffd9c9', 0.8);
  label('typical solar eruption', 300, 450, ease(t, 0.3, 1), 20, muted, 'center');
  const r = mix(10, 230, k);
  lensGlow(840, 360, r * 1.3, '#f0878f', 0.5);
  sphere(840, 360, r * 0.7, ['#ffe1cf', '#f0878f', '#873f40', '#2e1d2d']);
  label('≈ 400 billion × more material', 840, 636, ease(t, 2, 3), 24, lime, 'center');
  label('schematic', 110, 120, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}
function pulseGone(t: number, g: number) {
  deep(g, 0.25, 70);
  axes(150, 170, 1130, 560, 'time →', 'brightness');
  const n = Math.floor(400 * ease(t, 0.2, 6));
  const pts = path((u) => {
    const d = u * 3000,
      k = u < 0.4 ? 1 : Math.max(0.12, 1 - (u - 0.4) * 4);
    return [mix(150, 1130, u), 365 - 130 * k * pulse(d)];
  }, 400).slice(0, n + 1);
  line(pts, coral, 2.6);
  label('the 400-day pulse fades out', 1130, 150, on(t, 'seemed to vanish', 1), 22, ink, 'right');
  label('“watching stellar evolution in real time”', 640, 636, on(t, 'in real time', 1), 22, ink, 'center', 'italic');
}

// ── 11 Not the end ────────────────────────────────────────────────────────
function mar2020Photo(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.mar2020, 380, 360, 560, 600, 1.5 + 0.03 * t, 0.5, 0.5);
  label('March 2020', 760, 330, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
  label('brightening again', 762, 376, ease(t, 0.8, 1.7), 22, muted);
  label('not about to explode', 762, 420, on(t, 'not a sign', 1), 22, coral);
  label('VLT/SPHERE · ESO/M. Montargès et al.', 380, 690, ease(t, 0.5, 1.5), 16, muted, 'center');
}
function futureLine(t: number, g: number) {
  deep(g, 0.3, 90);
  const x0 = 160,
    x1 = 1120,
    y = 380;
  line([[x0, y], [mix(x0, x1, ease(t, 0.3, 3)), y]], '#c9b9ddaa', 2);
  giant(x0, y, 30, t, 0.6);
  label('today', x0, y + 60, 1, 18, muted, 'center');
  label('burning helium', x0 + 50, y - 40, on(t, 'burning helium', 1), 20, ink);
  const b = ease(t, 3, 5);
  lensGlow(x1, y, 120 * b, '#fffbe8', b);
  label('supernova: ≈ 100,000 years from now', x1, y + 80, b, 22, lime, 'right');
  label('Joyce et al. 2020', x1, y + 116, b, 16, muted, 'right');
}
function lspQuestion(t: number, g: number) {
  deep(g, 0.25, 70);
  lightCurve(150, 1130, 360, 160, 6300, 1, 0.35, 1, '#c46d65aa', 2);
  line(path((u) => [mix(150, 1130, u), 360 - 160 * 0.58 * slow(u * 6300)], 200), '#a99cf0', 2.4);
  label('?', 640 + 10 * Math.sin(t), 230, ease(t, 0.5, 1.5), 120, ink, 'center', 'title');
  label('the six-year cycle: still unexplained', 640, 620, ease(t, 0.5, 1.5), 24, ink, 'center');
}

// ── 12 A buddy for Betelgeuse ─────────────────────────────────────────────
function system(cx: number, cy: number, R: number, t: number, o: { a?: number; th?: number; tilt?: number; buddyA?: number; trail?: number; atmo?: number } = {}) {
  const a = (o.a ?? 2.43) * R,
    tilt = o.tilt ?? 0.38,
    th = o.th ?? -0.4 + t * 0.32;
  // extended outer atmosphere, drawn as soft rings beyond the photosphere
  if (o.atmo) {
    lensGlow(cx, cy, R * 3.8, '#873f40', 0.35 * o.atmo);
  }
  ellipse(cx, cy, a, a * tilt, '#a99cf077', 1.5, [6, 8]);
  const bx = cx + a * Math.cos(th),
    by = cy + a * tilt * Math.sin(th);
  const front = Math.sin(th) >= 0;
  if (o.trail) {
    for (let k = 1; k < 40; k++) {
      const tt = th - k * 0.03;
      c.globalAlpha = o.trail * (1 - k / 40) * 0.6;
      lensGlow(cx + a * Math.cos(tt), cy + a * tilt * Math.sin(tt), 16 + k * 0.6, '#ffd9c9', 0.5);
    }
    c.globalAlpha = 1;
  }
  if (!front) buddy(bx, by, 8, o.buddyA ?? 1);
  giant(cx, cy, R, t, o.atmo ? 0.3 : 0.7);
  if (front) buddy(bx, by, 8, o.buddyA ?? 1);
  return [bx, by, th] as const;
}
function buddyOrbit(t: number, g: number) {
  deep(g, 0.3, 90);
  const atmo = on(t, 'extended outer atmosphere', 2);
  const kB = Math.max(on(t, 'a companion star', 1.2), ease(t, 6, 7));
  system(600, 380, 120, t, { buddyA: kB, atmo });
  label('“A Buddy for Betelgeuse”', 110, 140, ease(t, 0.5, 1.5), 28, ink, 'left', 'italic');
  label('Goldberg, Joyce & Molnár, 2024', 112, 178, ease(t, 0.8, 1.8), 18, muted);
  label('≈ 1 solar mass (predicted)', 1170, 520, on(t, 'roughly as heavy', 1), 22, lime, 'right');
  label('orbit ≈ 2.4 × the giant’s radius', 1170, 560, Math.max(on(t, 'two and a half', 1), on(t, 'a distance of', 1)), 22, lime, 'right');
  label('inside the outer atmosphere', 1170, 600, atmo, 22, coral, 'right');
  label('schematic', 1170, 140, ease(t, 0.5, 1.5), 16, muted, 'right', 'caps');
}

// ── 13 The star that sways ────────────────────────────────────────────────
function wobble(t: number, g: number) {
  deep(g, 0.3, 70);
  const th = t * 0.45;
  const cx = 360,
    cy = 300;
  const sx = cx - 26 * Math.cos(th),
    sy = cy - 10 * Math.sin(th);
  ellipse(cx, cy, 26, 10, '#ddf65e99', 1.5);
  giant(sx, sy, 110, t, 0.5);
  dot(cx, cy, 3, lime);
  label('the giant sways in a small orbit', cx, 470, ease(t, 0.5, 1.5), 20, ink, 'center');
  // radial-velocity curve
  const x0 = 640,
    x1 = 1160,
    y0 = 200,
    y1 = 420;
  axes(x0, y0, x1, y1, 'time →', 'speed towards / away', Math.max(on(t, 'speed towards', 1), ease(t, 3, 4)));
  const k = Math.max(on(t, 'speed towards', 4), ease(t, 3, 7));
  const n = Math.floor(200 * k);
  line(path((u) => [mix(x0, x1, u), mix(y0, y1, 0.5) - 80 * Math.sin(u * tau * 2.3 + 0.4)], 200).slice(0, n + 1), coral, 2.4);
  label('period ≈ 2,110 days', 1160, 520, on(t, 'with a period', 1), 24, lime, 'right');
  label('MacLeod et al., 2024', 1160, 560, ease(t, 1, 2), 18, muted, 'right');
}
function faintRatio(t: number, g: number) {
  deep(g, 0.3, 110);
  giant(420, 360, 200, t, 0.9);
  buddy(900, 360, 5, 1);
  label('companion', 900, 420, ease(t, 0.5, 1.5), 20, muted, 'center');
  label('≈ 1,000,000 × fainter', 900, 470, Math.max(on(t, 'million times fainter', 1), ease(t, 2, 3)), 24, lime, 'center');
  label('≈ 20 × less massive', 900, 510, Math.max(on(t, 'far less massive', 1), ease(t, 1.5, 2.5)), 20, lime, 'center');
  const hide = on(t, 'why no one had seen it', 1.5);
  lensGlow(420, 360, 900 * hide, '#ffe1cf', 0.9 * hide);
}

// ── 14 Two rhythms, two causes ────────────────────────────────────────────
function twoRhythms(t: number, g: number) {
  deep(g, 0.3, 60);
  const cx = 330,
    cy = 330,
    R = 80,
    a = 2.43 * R,
    tilt = 0.42;
  const p = ease(t, 0.5, 26) * 0.97 + 0.03;
  const th = -Math.PI / 2 + 4 * Math.PI * p;
  ellipse(cx, cy, a, a * tilt, '#a99cf077', 1.5, [6, 8]);
  const bx = cx + a * Math.cos(th),
    by = cy + a * tilt * Math.sin(th);
  const front = Math.sin(th) >= 0;
  for (let k = 1; k < 30; k++) {
    const tt = th - k * 0.035;
    lensGlow(cx + a * Math.cos(tt), cy + a * tilt * Math.sin(tt), 12 + k, '#2e1d2d', 0.25 * (1 - k / 30));
  }
  if (!front) buddy(bx, by, 7);
  giant(cx, cy, R, t, 0.5);
  if (front) buddy(bx, by, 7);
  arrow(cx, cy + a * tilt + 40, cx, cy + a * tilt + 110, '#c9b9dd', 2);
  label('to Earth', cx + 16, cy + a * tilt + 100, 1, 18, muted);
  label('far side: faintest', cx, cy - a * tilt - 26, Math.max(on(t, 'far side of the giant', 1), ease(t, 1, 2)), 18, coral, 'center');
  label('nearest us: brightest', cx + 150, cy + a * tilt + 60, ease(t, 4, 5), 18, '#fff1ea');
  const near = clamp((Math.sin(th) - 0.85) / 0.15);
  lensGlow(bx, by, 40, '#fff1ea', 0.8 * near);
  const x0 = 640,
    x1 = 1180,
    yM = 350;
  axes(x0, 180, x1, 520, 'time →', 'brightness');
  const kp = on(t, 'on top of the stars', 1);
  const pts = path((u) => {
    const ph = -Math.PI / 2 + u * 4 * Math.PI;
    return [mix(x0, x1, u), yM - 110 * (0.65 * Math.sin(ph) + 0.35 * kp * pulse(u * 4200))];
  }, 400).slice(0, Math.max(2, Math.floor(400 * p)));
  line(pts, coral, 2.4);
  const e = pts[pts.length - 1];
  lensGlow(e[0], e[1], 16 + 26 * near, '#ffd9c9', 0.8);
  c.save();
  c.setLineDash([4, 6]);
  line([[e[0], 180], [e[0], 520]], `rgba(255,241,234,${0.15 + 0.6 * near})`, 1.2);
  c.restore();
  label('each lap of the orbit: one slow wave', 1180, 590, Math.max(on(t, 'lap adds', 1), ease(t, 8, 9)), 20, ink, 'right');
  label('+ the star’s own ~400-day pulse', 1180, 626, kp, 20, lime, 'right');
  label('schematic', 110, 120, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}

// ── 15 Looking for the invisible ──────────────────────────────────────────
function glare(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.1 + 0.9 * ease(t, 0, 12);
  framed(P.dss, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5);
  const [sx, sy] = framedPoint(P.dss, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5, 0.5, 0.5);
  c.save();
  c.setLineDash([6, 8]);
  c.lineDashOffset = -t * 8;
  c.strokeStyle = 'rgba(240,135,143,0.8)';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(sx, sy, 70, 0, tau);
  c.stroke();
  c.restore();
  label('the companion is somewhere inside the glare', 640, 120, ease(t, 1, 2), 24, ink, 'center');
  label('a tiny angle away', 640, 600, on(t, 'tiny angle away', 1), 24, ink, 'center');
  photoCaption('Betelgeuse in a sky-survey image · ESO/Digitized Sky Survey 2, D. De Martin', t);
}
function hstSearch(t: number, g: number) {
  deep(g, 0.3, 60);
  // an ultraviolet band, the giant's real surface, and an empty search box beside it
  const band = c.createLinearGradient(0, 120, 0, 600);
  band.addColorStop(0, '#6d5fc400');
  band.addColorStop(0.5, '#6d5fc455');
  band.addColorStop(1, '#6d5fc400');
  c.fillStyle = band;
  c.fillRect(-40, 120, W + 80, 480);
  for (let i = 0; i < 40; i++) {
    const x = ((i * 37 + t * 60) % (W + 80)) - 40;
    line([[x, 150], [x, 570]], 'rgba(185,170,255,0.08)', 2);
  }
  giant(420, 360, 150, t, 0.6, 1, 'jan2019');
  const k = ease(t, 1, 2);
  c.save();
  c.setLineDash([8, 8]);
  c.strokeStyle = `rgba(201,185,221,${0.9 * k})`;
  c.lineWidth = 2;
  c.strokeRect(660, 260, 200, 200);
  c.restore();
  label('Hubble · ultraviolet, 2025', 900, 230, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('expected companion position', 760, 490, k, 18, muted, 'center');
  label('no ultraviolet signal: not a hot, heavy star', 640, 620, ease(t, 2, 3), 22, coral, 'center');
}
function xraySearch(t: number, g: number) {
  c.fillStyle = '#05040d';
  c.fillRect(-40, -40, W + 80, H + 80);
  void g;
  // an X-ray field: sparse background photons arrive one by one; none at the star's position
  const n = Math.floor(ease(t, 0, 16) * 520);
  for (let i = 0; i < n; i++) {
    let x = hash(i * 3 + 1) * W,
      y = hash(i * 3 + 2) * H;
    if (Math.hypot(x - 640, y - 340) < 90) x += 200;
    const age = clamp((t - (i / 520) * 16) * 1.5);
    lensGlow(x, y, 10 * (1 - age), '#fff1ea', 0.8 * (1 - age));
    dot(x, y, 2.2, `rgba(255,241,234,${0.35 + 0.5 * (1 - age)})`);
  }
  c.strokeStyle = 'rgba(240,135,143,0.85)';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(640, 340, 80, 0, tau);
  c.stroke();
  label('Betelgeuse and companion', 640, 452, ease(t, 0.5, 1.5), 18, muted, 'center');
  label('Chandra · X-rays, 2025', 110, 140, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('none found at the star: not a dead star feeding on gas', 640, 620, ease(t, 2, 3), 22, coral, 'center');
  label('schematic', 1170, 140, ease(t, 0.5, 1.5), 16, muted, 'right', 'caps');
}

// ── 17 Born together ──────────────────────────────────────────────────────
function suspects(t: number, g: number) {
  deep(g, 0.3, 80);
  const cards: [string, number, boolean][] = [
    ['white dwarf', 270, false],
    ['neutron star', 640, false],
    ['young star', 1010, true],
  ];
  cards.forEach(([n, x, ok], i) => {
    const a = ease(t, 0.3 + i * 0.5, 1 + i * 0.5);
    if (ok) buddy(x, 330, 26, a);
    else {
      lensGlow(x, 330, 60, '#c9b9dd', 0.4 * a);
      dot(x, 330, i === 0 ? 10 : 5, `rgba(233,226,255,${a})`);
    }
    label(n, x, 440, a, 26, ink, 'center', 'title');
    const verdict = ok ? on(t, 'young star', 1) : ease(t, 1, 2);
    label(ok ? 'still contracting, warming up' : 'ruled out', x, 480, verdict, 20, ok ? ink : coral, 'center');
    if (!ok) line([[x - 70, 300], [x + 70, 360]], `rgba(240,135,143,${0.8 * verdict})`, 3);
  });
}
function twinLives(t: number, g: number) {
  deep(g, 0.3, 80);
  const x0 = 180,
    x1 = 1100;
  label('born together, less than ten million years ago', 640, 120, ease(t, 0.3, 1.3), 24, ink, 'center');
  const k = ease(t, 2, 12);
  // ticks every two million years
  for (let m = 0; m <= 10; m += 2) {
    const x = mix(x0, x1, m / 10);
    line([[x, 520], [x, 532]], '#c9b9dd77', 1.5);
    label(m + ' Myr', x, 560, ease(t, 1, 2), 14, muted, 'center');
  }
  line([[x0, 526], [x1, 526]], '#c9b9dd55', 1);
  const head = mix(x0, x1 * 0.98, k);
  line([[x0, 250], [head, 250]], coral, 6);
  giant(head, 250, mix(10, 70, k), t, 0.7, 1, 'jan2019');
  label('the massive star: already a dying supergiant', x0, 196, Math.max(on(t, 'already dying', 1), ease(t, 10, 11)), 20, ink);
  const small = mix(x0, x0 + 140, k);
  line([[x0, 420], [small, 420]], '#a99cf0', 6);
  buddy(small, 420, 9);
  for (let i = 0; i < 30; i++) {
    const a = hash(i) * tau + t * (0.6 + hash(i + 1));
    dot(small + Math.cos(a) * 26, 420 + Math.sin(a) * 9, 1.4, '#c9b9dd99');
  }
  label('the smaller star: still growing up', small + 60, 426, Math.max(on(t, 'smaller one', 1), ease(t, 6, 7)), 20, ink);
}

// ── 18 A probable sighting ────────────────────────────────────────────────
function geminiOrion(t: number, g: number) {
  deep(g, 0.3, 140);
  // sky-plane view: the orbit seen almost edge-on, the companion at its greatest separation
  const cx = 600,
    cy = 360,
    R = 90,
    a = 2.43 * R;
  ellipse(cx, cy, a, a * 0.12, '#a99cf077', 1.5, [6, 8]);
  const th = mix(0.6, Math.PI, ease(t, 0.5, 6));
  const bx = cx + a * Math.cos(th),
    by = cy + a * 0.12 * Math.sin(th);
  if (Math.sin(th) < 0) buddy(bx, by, 8);
  giant(cx, cy, R, t, 0.7, 1, 'alma');
  if (Math.sin(th) >= 0) buddy(bx, by, 8);
  const k = ease(t, 5, 6.5);
  arrow(cx, cy + 130, cx - a + 6, cy + 130, `rgba(240,135,143,${k})`, 2);
  label('greatest separation on the sky', cx - a / 2, cy + 172, k, 20, ink, 'center');
  label('December 2024', cx - a / 2, cy + 206, k, 18, blush, 'center');
  label('Gemini North, Maunakea · Steve Howell (NASA Ames) and colleagues', 640, 120, ease(t, 1, 2), 20, muted, 'center');
  label('schematic', 1170, 640, ease(t, 0.5, 1.5), 16, muted, 'right', 'caps');
}
function speckle(t: number, g: number) {
  deep(g, 0.25, 40);
  for (let i = 0; i < 5; i++) {
    const x = 220 + i * 210,
      sharp = on(t, 'freezing the twinkling', 2);
    c.save();
    c.fillStyle = '#07061a';
    c.fillRect(x - 90, 260, 180, 180);
    c.strokeStyle = '#c9b9dd55';
    c.strokeRect(x - 90, 260, 180, 180);
    for (let k = 0; k < 14; k++) {
      const jx = (hash(k + i * 31 + Math.floor(t * 8)) - 0.5) * 80 * (1 - sharp),
        jy = (hash(k + i * 17 + 7 + Math.floor(t * 8)) - 0.5) * 80 * (1 - sharp);
      lensGlow(x + jx, 350 + jy, 26, '#ffe1cf', 0.35);
    }
    lensGlow(x, 350, 40 * sharp, '#fff4ea', sharp);
    c.restore();
  }
  label('thousands of very short exposures', 640, 520, ease(t, 0.5, 1.5), 24, ink, 'center');
  label('speckle imaging · ‘Alopeke camera', 640, 560, ease(t, 1, 2), 18, muted, 'center');
}
function geminiPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.25 + 0.03 * t;
  framed(P.geminiClean, W / 2, H / 2, W + 80, H + 80, z, 0.41, 0.585);
  const [qx, qy] = framedPoint(P.geminiClean, W / 2, H / 2, W + 80, H + 80, z, 0.41, 0.585, 0.358, 0.613);
  const [bx, by] = framedPoint(P.geminiClean, W / 2, H / 2, W + 80, H + 80, z, 0.41, 0.585, 0.46, 0.557);
  const ring = ease(t, 0.8, 2.2);
  c.strokeStyle = '#f0878f';
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(qx, qy, 46, -Math.PI / 2, -Math.PI / 2 + tau * ring);
  c.stroke();
  label('companion', qx - 60, qy + 84, ring, 20, '#fff1ea', 'center', 'caps');
  label('Betelgeuse', bx + 90, by - 60, ease(t, 0.5, 1.5), 20, '#fff1ea', 'left', 'caps');
  label('≈ 6 magnitudes fainter: ≈ 250 × dimmer', 1120, 140, Math.max(on(t, 'six magnitudes', 1), ease(t, 3, 4)), 22, lime, 'right');
  label('a “probable detection”', 1120, 180, on(t, 'probable detection', 1), 22, ink, 'right', 'italic');
  photoCaption('Gemini North/‘Alopeke, 9 Dec 2024, processed and colour-coded · NOIRLab/NSF/AURA', t);
}

// ── 19 Her bracelet ───────────────────────────────────────────────────────
function nameCard(t: number, g: number) {
  deep(g, 0.4, 90);
  const cx = 860,
    cy = 360,
    s2 = 1 + 0.08 * ease(t, 0, 18);
  giant(cx, cy, 120 * s2, t, 0.8, 1, 'alma');
  const ringK = Math.max(on(t, 'her bracelet', 2), ease(t, 9, 11));
  const a = 2.43 * 120 * s2 * 0.85,
    b = a * 0.3;
  c.save();
  c.strokeStyle = `rgba(243,185,162,${0.9 * ringK})`;
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(cx, cy, a, b, -0.25, Math.PI, Math.PI + tau * ringK);
  c.stroke();
  c.restore();
  const th = Math.PI + tau * ringK + t * 0.25 * ringK;
  const px = cx + a * Math.cos(th) * Math.cos(-0.25) - b * Math.sin(th) * Math.sin(-0.25),
    py = cy + a * Math.cos(th) * Math.sin(-0.25) + b * Math.sin(th) * Math.cos(-0.25);
  buddy(px, py, 9, ringK);
  label('Siwarha', px + 22, py - 20, ringK, 20, blush, 'left', 'caps');
  label('Betelgeuse', 100, 250, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
  label('“the hand” of a giant figure', 102, 292, Math.max(on(t, 'hand of a giant', 1), ease(t, 2, 3)), 22, muted);
  label('Siwarha', 100, 410, Math.max(on(t, 'would be siwarha', 1), on(t, 'siwarha', 1)), 44, blush, 'left', 'title');
  label('“her bracelet”', 102, 452, on(t, 'her bracelet', 1), 22, muted);
  label('approved by the IAU, September 2025', 102, 520, on(t, 'approved it', 1), 20, ink);
}
function geminiZoom(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.7 + 0.04 * t;
  framed(P.geminiClean, W / 2, H / 2, W + 80, H + 80, z, 0.41, 0.585);
  const [qx, qy] = framedPoint(P.geminiClean, W / 2, H / 2, W + 80, H + 80, z, 0.41, 0.585, 0.358, 0.613);
  c.strokeStyle = 'rgba(240,135,143,0.85)';
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(qx, qy, 64, 0, tau);
  c.stroke();
  label('seen once, at low confidence', 1120, 600, ease(t, 0.5, 1.5), 24, ink, 'right');
  photoCaption('Gemini North/‘Alopeke · NOIRLab/NSF/AURA', t);
}

// ── 20 The wake ───────────────────────────────────────────────────────────
function wakeArt2(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.wake, W / 2, H / 2, W + 80, H + 80, 1.3 + 0.03 * t, 0.5, 0.65);
  artist(t);
  label('Hubble + Arizona + Canary Islands, nearly 8 years', 110, 140, ease(t, 1, 2), 20, ink);
  photoCaption('Artwork: NASA, ESA, E. Wheatley (STScI); science: A. Dupree (CfA)', t);
}
function wakeDiagram(t: number, g: number) {
  deep(g, 0.3, 60);
  const w = 0.3,
    th0 = -0.2,
    th = th0 + t * w;
  const [bx, by] = system(380, 330, 100, t, { th, tilt: 0.2, trail: 1, atmo: 0.8 });
  const front = Math.sin(th) > 0 && Math.abs(bx - 380) < 110;
  label('passes in front', bx, by + 46, front ? 1 : 0, 18, '#fff1ea', 'center', 'caps');
  // time since the last passage in front (th = π/2 mod 2π)
  const since = (((th - Math.PI / 2) % tau) + tau) % tau / w;
  const shift = ease(since, 0.6, 2.2) * (1 - ease(since, 9, 13)) * (t > (Math.PI / 2 - th0) / w ? 1 : 0);
  const x0 = 760,
    x1 = 1160,
    y = 430;
  axes(x0, 200, x1, y, 'wavelength →', 'iron line', ease(t, 0.5, 1.5));
  line(path((u) => [mix(x0, x1, u), y - 160 * Math.exp(-(((u - 0.45) / 0.07) ** 2))], 120), '#a99cf0', 2);
  line(path((u) => [mix(x0, x1, u), y - 160 * (1 - 0.25 * shift) * Math.exp(-(((u - 0.45 - 0.06 * shift) / 0.07) ** 2))], 120), coral, 2.4);
  label('just after it passes in front, the line shifts', 960, 500, Math.max(shift, on(t, 'line of iron', 1) * 0.6), 18, ink, 'center');
  label('like a boat’s wake', 380, 620, on(t, 'like a boat', 1), 26, ink, 'center', 'title');
  label('schematic', 110, 120, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}

// ── 21 Caught on camera ───────────────────────────────────────────────────
function sphereWide(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const k = ease(t, 2, 14);
  framed(P.sphereWide, W / 2, H / 2, W + 80, H + 80, mix(1.05, 1.7, k), mix(0.55, 0.3, k), mix(0.45, 0.32, k));
  photoCaption('VLT/SPHERE, December 2024 · ESO/M. Montargès et al.; background N. Risinger', t);
}
function sphereComp(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.sphereComp, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.025 * t, 0.42, 0.56);
  label('crosshair: the companion', 110, 130, ease(t, 0.8, 1.8), 22, ink);
  label('circle: Betelgeuse, its light removed', 110, 168, ease(t, 1.4, 2.4), 20, muted);
  label('“I jumped from my chair”', 1150, 560, on(t, 'jumped from his chair', 1), 28, blush, 'right', 'italic');
  photoCaption('VLT/SPHERE · ESO/M. Montargès et al.', t);
}

// ── 22 Heavier than expected ──────────────────────────────────────────────
function massBars(t: number, g: number) {
  deep(g, 0.3, 70);
  const base = 600,
    s = 150;
  const k1 = ease(t, 0.3, 1.5),
    k2 = Math.max(on(t, 'two to three times', 2), ease(t, 4, 6));
  c.fillStyle = grad(330, base - s, 0, s, ['#a99cf0', '#3b3c9a']);
  c.fillRect(300, base - s * k1, 160, s * k1);
  label('predicted ≈ 1', 380, base + 36, k1, 22, muted, 'center');
  c.fillStyle = grad(860, base - 3 * s, 0, 3 * s, ['#ffe1cf', '#c46d65']);
  c.fillRect(800, base - 2.5 * s * k2, 160, 2.5 * s * k2);
  c.globalAlpha = 0.35;
  c.fillRect(800, base - 3 * s * k2, 160, 0.5 * s * k2);
  c.globalAlpha = 1;
  label('measured ≈ 2 – 3 solar masses', 880, base + 36, k2, 22, lime, 'center');
  label('brighter than predicted, so heavier', 640, 130, on(t, 'brighter than predicted', 1), 24, ink, 'center');
}
function separation(t: number, g: number) {
  deep(g, 0.3, 80);
  const [bx, by] = system(520, 370, 110, t, { th: Math.PI - 0.05 + 0.02 * Math.sin(t * 0.3), atmo: 0.5 });
  const k = ease(t, 0.5, 2);
  arrow(520, 370 + 150, mix(520, bx, k), 370 + 150, '#ddf65e', 2);
  line([[520, 360], [520, 530]], '#ddf65e55', 1);
  label('≈ 8.8 au from the giant’s centre', 520, 590, k, 24, lime, 'center');
  label('close to the predicted orbit', 1150, 140, ease(t, 1.5, 2.5), 22, ink, 'right');
  void by;
}
function radioShape(t: number, g: number) {
  deep(g, 0.3, 80);
  const th = t * 0.4;
  const cx = 520,
    cy = 360;
  const e = 0.18 * Math.cos(2 * th);
  for (let i = 4; i >= 0; i--) {
    c.fillStyle = `rgba(${[99, 135, 196, 240, 255][i]},${[55, 63, 109, 135, 225][i]},${[74, 64, 101, 143, 207][i]},${0.25 + i * 0.12})`;
    c.beginPath();
    c.ellipse(cx, cy, (230 - i * 38) * (1 + e), (230 - i * 38) * (1 - e), th, 0, tau);
    c.fill();
  }
  const bx = cx + 330 * Math.cos(th),
    by = cy + 330 * 0.35 * Math.sin(th);
  buddy(bx, by, 7);
  label('VLA + ALMA radio images, 2021 – 2026', 1150, 140, ease(t, 0.5, 1.5), 20, ink, 'right');
  label('the atmosphere’s shape follows the orbit', 1150, 600, Math.max(on(t, 'in step with', 1), ease(t, 3, 4)), 22, ink, 'right');
  label('schematic', 110, 120, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}

// ── 23 One more look ──────────────────────────────────────────────────────
function orbitNext(t: number, g: number) {
  deep(g, 0.3, 90);
  const z = 1 + 0.15 * ease(t, 4, 9) + 0.75 * ease(t, 9, 22);
  const cx = 600,
    cy = 360,
    R = 100,
    a = 2.43 * R,
    tilt = 0.5;
  c.save();
  c.translate(cx + a * 0.9 * ease(t, 6, 24), cy);
  c.scale(z, z);
  c.translate(-cx - a * 0.9 * ease(t, 6, 24), -cy);
  ellipse(cx, cy, a, a * tilt, '#a99cf077', 1.5, [6, 8]);
  giant(cx, cy, R, t, 0.5, 1, 'jan2019');
  // year ticks along the half orbit from Dec 2024 to late 2027
  ['2025', '2026', '2027'].forEach((yv, i) => {
    const tt = Math.PI + (Math.PI * (i + 0.6)) / 3.1;
    const x = cx + a * Math.cos(tt),
      y = cy + a * tilt * Math.sin(tt);
    dot(x, y, 3, '#c9b9dd');
    label(yv, x, y + (Math.sin(tt) > 0 ? 30 : -14), ease(t, 1 + i, 2 + i), 16, muted, 'center');
  });
  const th = Math.PI + ease(t, 1, 8) * Math.PI;
  buddy(cx + a * Math.cos(th), cy + a * tilt * Math.sin(th), 8);
  c.globalAlpha = 0.6;
  buddy(cx - a, cy, 5);
  c.globalAlpha = 1;
  const look = ease(t, 8, 9);
  c.strokeStyle = `rgba(240,135,143,${look})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(cx + a, cy, 30 + 8 * Math.sin(t * 3), 0, tau);
  c.stroke();
  c.restore();
  label('December 2024', 220, 470, ease(t, 0.5, 1.5), 20, blush, 'center');
  label('around November 2027: look again', 1100, 470, Math.max(on(t, 'around november', 1), look), 20, blush, 'right');
  label('the other side', 1100, 250, on(t, 'other side', 1), 22, ink, 'right');
  label('schematic', 110, 120, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}
function lspPopulation(t: number, g: number) {
  deep(g, 0.3, 60);
  for (let i = 0; i < 36; i++) {
    const x = 180 + (i % 9) * 115,
      y = 190 + Math.floor(i / 9) * 100,
      a = ease(t, 0.2 + i * 0.05, 0.8 + i * 0.05);
    giant(x, y, 18 + 8 * hash(i), t + i, 0.4, a);
    if (hash(i + 9) > 0.6) buddy(x + 30, y - 10, 3, a * on(t, 'cannot explain', 1));
  }
  label('Gaia: companions can’t explain every long secondary period', 640, 636, Math.max(on(t, 'many other giant', 1), ease(t, 2, 3)), 22, ink, 'center');
}

// ── 24 Swallowed ──────────────────────────────────────────────────────────
function inspiral(t: number, g: number) {
  deep(g, 0.35, 90);
  const cx = 600,
    cy = 360,
    R = 120;
  const k = ease(t, 2, 22);
  const pts = path((u) => {
    const th = u * tau * 4,
      r = mix(2.43, 0.95, u) * R;
    return [cx + r * Math.cos(th), cy + r * 0.42 * Math.sin(th)];
  }, 400);
  line(pts, '#a99cf055', 1.4);
  giant(cx, cy, R * (1 + 0.04 * Math.sin(t)), t, 0.8);
  const [bx, by] = pts[Math.floor(399 * k)];
  const behind = by < cy && Math.hypot(bx - cx, (by - cy) / 0.42) < R * 1.2;
  if (k < 0.995) buddy(bx, by, 7, behind ? 0.3 : 1);
  label('within ≈ 10,000 years', 1160, 560, Math.max(on(t, 'swallow it', 1), ease(t, 6, 7)), 24, lime, 'right');
  label('orbit shrinking', 1160, 600, on(t, 'orbit is shrinking', 1), 20, ink, 'right');
  label('the companion goes first', 120, 140, on(t, 'goes first', 1), 26, ink, 'left', 'title');
  label('schematic', 1160, 140, ease(t, 0.5, 1.5), 16, muted, 'right', 'caps');
}
function flash(t: number, g: number) {
  deep(g, 0.3, 120);
  const f = ease(t, 0.8, 2) * (1 - ease(t, 6, 10) * 0.6);
  giant(640, 360, 120, t, 1, 1 - 0.7 * f);
  lensGlow(640, 360, 500 * f, '#ffe1cf', f);
  lensGlow(640, 360, 140 * f, '#ffffff', f);
  label('a brief outburst, brighter than Venus', 640, 600, ease(t, 1.5, 2.5), 24, ink, 'center');
  label('one model (Leonhardes-Barboza et al., 2026)', 640, 636, ease(t, 2, 3), 18, muted, 'center');
}
const orionClose = photo(() => P.orion, 0.3, 0.2, 'Betelgeuse in Orion · photograph by Mouser, CC BY-SA 3.0', 2.0, 0.05);

// ── 25 The explosion ──────────────────────────────────────────────────────
function supernovaSky(t: number, g: number) {
  // a dusk sky with Orion's stars and one brilliant point
  const sky = c.createLinearGradient(0, 0, 0, H);
  const day = ease(t, 4, 9);
  sky.addColorStop(0, day > 0 ? '#3b3c9a' : '#0d0a1e');
  sky.addColorStop(0.7, '#6d5fc4');
  sky.addColorStop(1, '#f0878f');
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.globalAlpha = 0.25 + 0.75 * day;
  c.fillStyle = sky;
  c.fillRect(-40, -40, W + 80, H + 80);
  c.globalAlpha = 1;
  stars(g, 120 * (1 - day), 9, 0.3);
  const orionStars: [number, number][] = [[560, 470], [640, 455], [720, 440], [880, 280], [450, 600], [830, 620], [480, 250]];
  orionStars.forEach(([x, y]) => dot(x, y, 3, `rgba(233,226,255,${1 - 0.7 * day})`));
  const b = ease(t, 0.5, 2.5);
  lensGlow(480, 250, 260 * b, '#fffbe8', b);
  lensGlow(480, 250, 60 * b, '#ffffff', b);
  label('≈ as bright as a half Moon', 1160, 140, Math.max(on(t, 'halfmoon', 1), ease(t, 3, 4)), 24, ink, 'right');
  label('visible even in daylight', 1160, 180, on(t, 'even in daylight', 1), 22, muted, 'right');
  label('schematic', 110, 660, ease(t, 0.5, 1.5), 16, muted, 'left', 'caps');
}
function safeDistance(t: number, g: number) {
  deep(g, 0.3, 140);
  dot(180, 360, 7, '#a9d6ff');
  label('Earth', 180, 410, 1, 20, ink, 'center');
  const k = ease(t, 0.3, 3);
  line([[180, 360], [mix(180, 1100, k), 360]], '#c9b9dd88', 1.5);
  lensGlow(1100, 360, 120 * k, '#fffbe8', k);
  label('> 500 light-years: no danger to us', 640, 300, ease(t, 1.5, 2.5), 24, lime, 'center');
}
function orionFade(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.orionLines, W / 2, H / 2, W + 80, H + 80, 1.1 + 0.03 * t, 0.42, 0.35);
  c.fillStyle = grad(0, 0, 0, 260, ['#0d0a1ee0', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 300);
  label('does the companion change how, or when, it dies?', 640, 140, Math.max(on(t, 'whether swallowing', 1), ease(t, 3, 4)), 24, ink, 'center', 'italic');
  photoCaption('ESO/N. Risinger', t);
}

// ── 26 The bracelet and the hand ──────────────────────────────────────────
function almaEnd(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.alma, W / 2, 360, W + 80, H + 80, 1.4 + 0.03 * t, 0.5, 0.5);
  photoCaption('Betelgeuse · ALMA (ESO/NAOJ/NRAO)/E. O’Gorman/P. Kervella', t);
}
const sphereComp2 = photo(() => P.sphereComp, 0.42, 0.56, 'Hidden in plain sight · VLT/SPHERE, ESO/M. Montargès et al.', 1.05, 0.03);
function orionEnd(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.orion, W / 2, H / 2, W + 80, H + 80, mix(1.9, 1.0, ease(t, 0, 10)), mix(0.3, 0.45, ease(t, 0, 10)), mix(0.2, 0.45, ease(t, 0, 10)));
  label('the next mystery', 640, 360, on(t, 'the next mystery', 1.5), 44, ink, 'center', 'title');
}

function credits(t: number) {
  cover(P.alma, 1.3 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Gemini North/‘Alopeke · International Gemini Observatory/NOIRLab/NSF/AURA, CC BY 4.0',
    'VLT/SPHERE, VISIR, Digitized Sky Survey · ESO/M. Montargès et al., P. Kervella, N. Risinger, CC BY 4.0',
    'ALMA (ESO/NAOJ/NRAO)/E. O’Gorman/P. Kervella · Hubble 1996: NASA, ESA, A. Dupree, R. Gilliland',
    'Orion: Mouser, CC BY-SA 3.0',
    'Artist’s impression of the wake: NASA, ESA, E. Wheatley (STScI); science A. Dupree (CfA)',
    'Size, orbit, light-curve and timeline diagrams are schematic',
  ];
  text('The Hidden Star Beside Betelgeuse', 80, 190, 44, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 258 + i * 42, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 17));
  text('Mysteries of the Sky', 82, 540, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  lightPulse,
  wakeArt: (t) => wakeArt(t),
  orionPush: (t) => orionPush(t),
  duo,
  title: (t) => title(t),
  orionPhoto: (t) => orionPhoto(t),
  colourStars,
  distanceBar,
  sizeOrbits,
  massScale,
  lifeClock,
  coreLayers,
  collapseHint,
  pointVsDisk,
  hubble96Photo,
  almaPhoto,
  surfaceCells,
  pulseCurve,
  ideas,
  orbitHint,
  dssPhoto: (t) => dssPhoto(t),
  dimCurve,
  beforeAfter,
  dimmingStrip,
  dustVeil,
  visirPhoto,
  smeScale,
  pulseGone,
  mar2020Photo,
  futureLine,
  lspQuestion,
  buddyOrbit,
  wobble,
  faintRatio,
  twoRhythms,
  glare: (t) => glare(t),
  hstSearch,
  xraySearch,
  suspects,
  twinLives,
  geminiOrion,
  speckle,
  geminiPhoto: (t) => geminiPhoto(t),
  nameCard,
  geminiZoom: (t) => geminiZoom(t),
  wakeArt2: (t) => wakeArt2(t),
  wakeDiagram,
  sphereWide: (t) => sphereWide(t),
  sphereComp: (t) => sphereComp(t),
  massBars,
  separation,
  radioShape,
  orbitNext,
  lspPopulation,
  inspiral,
  flash,
  orionClose: (t) => orionClose(t),
  supernovaSky,
  safeDistance,
  orionFade: (t) => orionFade(t),
  almaEnd,
  sphereComp2: (t) => sphereComp2(t),
  orbitNext2: orbitNext,
  orionEnd: (t) => orionEnd(t),
  credits: (t) => credits(t),
};
void lim;
arriveByMosaic([
  'title',
  'wakeArt',
  'orionPush',
  'orionPhoto',
  'hubble96Photo',
  'almaPhoto',
  'dssPhoto',
  'beforeAfter',
  'dimmingStrip',
  'visirPhoto',
  'mar2020Photo',
  'geminiOrion',
  'geminiPhoto',
  'nameCard',
  'wakeArt2',
  'sphereWide',
  'sphereComp',
  'orionClose',
  'orionFade',
  'almaEnd',
  'sphereComp2',
  'orionEnd',
]);
cutTo(['lightPulse']);
Object.assign(window, { betelgeuseFrame: episodeFrame(scenes) });
