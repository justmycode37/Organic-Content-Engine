// "Mercury, the Hardest Planet to Reach". MESSENGER, Mariner 10, New Horizons, SDO and
// BepiColombo (ESA/JAXA M-CAM, SIMBIO-SYS) images are real, palette-graded. Orbits,
// speeds, the bowl, the fuel tank, gravity assists, the clockwork orbit, fields, cores,
// faults, flyby staircase, thrusters, capture and orbit diagrams are schematic.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { cue as phraseAt, lime, hash, on, dusk, sphere, framed, framedPoint, label, stars, grad, line, lensGlow, arrow, globe, scrim } from './sky-kit.ts';
import { preparePlanets } from '../index.ts';
import words from './mercury/words.json';
import heroUrl from './mercury/hero.jpg';
import trueUrl from './mercury/truecolor.jpg';
import plutoUrl from './mercury/pluto.jpg';
import venusUrl from './mercury/venus-m10.jpg';
import m10CraftUrl from './mercury/mariner10-craft.jpg';
import m10InUrl from './mercury/mariner10-inbound.jpg';
import m10OutUrl from './mercury/mariner10-outbound.jpg';
import transitUrl from './mercury/transit.jpg';
import limbUrl from './mercury/limb-edge.jpg';
import msgLaunchUrl from './mercury/messenger-launch.jpg';
import msgCleanUrl from './mercury/messenger-cleanroom.jpg';
import firstOrbitUrl from './mercury/first-orbit.jpg';
import colorMapUrl from './mercury/color-map.jpg';
import calorisUrl from './mercury/caloris.jpg';
import hollowsUrl from './mercury/hollows.jpg';
import limbColorUrl from './mercury/limb-color.jpg';
import poleMosaicUrl from './mercury/pole-mosaic.jpg';
import radarUrl from './mercury/radar-deposits.jpg';
import icePsrUrl from './mercury/ice-psr.jpg';
import prokUrl from './mercury/prokofiev.jpg';
import beagleUrl from './mercury/beagle-rupes.jpg';
import enterpriseUrl from './mercury/enterprise-rupes.jpg';
import youngUrl from './mercury/young-scarp.jpg';
import impactUrl from './mercury/impact-region.jpg';
import crescentUrl from './mercury/crescent.jpg';
import bepiLaunchUrl from './mercury/bepi-launch.jpg';
import bepiStackUrl from './mercury/bepi-stack.jpg';
import mcam1Url from './mercury/mcam-flyby1.jpg';
import mcam4Url from './mercury/mcam-flyby4.jpg';
import mcam4cUrl from './mercury/mcam4-closest.jpg';
import bepiStack2Url from './mercury/bepi-stack2.jpg';
import mcamPoleUrl from './mercury/mcam-pole.jpg';
import mcamEarthUrl from './mercury/mcam-earth.jpg';
import simbioUrl from './mercury/simbio.jpg';
import rachUrl from './mercury/rachmaninoff.jpg';

setTimeline(words as [string, number][]);
const raw = {
  hero: load(heroUrl),
  truecolor: load(trueUrl),
  pluto: load(plutoUrl),
  venus: load(venusUrl),
  m10craft: load(m10CraftUrl),
  m10in: load(m10InUrl),
  m10out: load(m10OutUrl),
  transit: load(transitUrl),
  limb: load(limbUrl),
  msgLaunch: load(msgLaunchUrl),
  msgClean: load(msgCleanUrl),
  firstOrbit: load(firstOrbitUrl),
  colorMap: load(colorMapUrl),
  caloris: load(calorisUrl),
  hollows: load(hollowsUrl),
  limbColor: load(limbColorUrl),
  poleMosaic: load(poleMosaicUrl),
  radar: load(radarUrl),
  icePsr: load(icePsrUrl),
  prok: load(prokUrl),
  beagle: load(beagleUrl),
  enterprise: load(enterpriseUrl),
  young: load(youngUrl),
  impact: load(impactUrl),
  crescent: load(crescentUrl),
  bepiLaunch: load(bepiLaunchUrl),
  bepiStack: load(bepiStackUrl),
  mcam1: load(mcam1Url),
  mcam4: load(mcam4Url),
  mcam4c: load(mcam4cUrl),
  bepiStack2: load(bepiStack2Url),
  mcamPole: load(mcamPoleUrl),
  mcamEarth: load(mcamEarthUrl),
  simbio: load(simbioUrl),
  rach: load(rachUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
// Lift faint subjects; ease the grade where the narration names ice or colour.
const lifts: Record<string, number> = { hero: 1.15, truecolor: 1.2, limb: 1.25, firstOrbit: 1.2, poleMosaic: 1.1, prok: 1.3, crescent: 1.35, mcamPole: 1.25, mcam1: 1.2, simbio: 1.3, young: 1.1, venus: 1.0 };
// Plates kept close to their own colours (the narration names colour or ice in them).
const natural = new Set(['colorMap', 'radar', 'icePsr', 'pluto', 'transit']);
function soft(img: HTMLImageElement, lift: number) {
  // A gentle grade: the dusk ramp mixed with the plate's own colour.
  const g = grade(img, false, lift),
    cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const x = cv.getContext('2d')!;
  x.drawImage(img, 0, 0);
  x.globalAlpha = 0.55;
  x.drawImage(g, 0, 0);
  return cv;
}
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'mercury', 'venus', 'earth', 'mars', 'moon', 'jupiter', 'saturn', 'uranus', 'neptune'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = natural.has(k) ? soft(img, lifts[k] ?? 1.05) : grade(img, false, lifts[k] ?? 1.05);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const plateInk = '#2a1d3a';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const night = '#0d0a1e';
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function fill() {
  c.fillStyle = night;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function bg(g: number, warm = 0.35, n = 110, seed = 3) {
  dusk(g, warm);
  stars(g, n, seed, 0.4);
}
function ringAt(x: number, y: number, r: number, a: number, col = '#fff4e8', w = 3) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.arc(x, y, r * (1 + 0.15 * (1 - a)), 0, tau);
  c.stroke();
  c.restore();
}
function sunAt(x: number, y: number, r: number, a = 1) {
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 6, '#ffe1cf', 0.75);
  lensGlow(x, y, r * 3, '#f0878f', 0.5);
  sphere(x, y, r, ['#ffffff', '#fff4d8', '#ffd9a8', '#f0878f']);
  c.restore();
}
function merc(x: number, y: number, r: number, g: number, lat = 0.1, light: [number, number, number] = [-0.8, 0.25, 0.55]) {
  globe('mercury', x, y, r, { lon: g * 0.05, lat, light });
}
/** BepiColombo's stack: transfer module, planetary orbiter, sunshield with Mio, long solar wings. */
function bepi(x: number, y: number, s = 1, rot = 0, a = 1, wings = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  lensGlow(0, 0, 70, '#a99cf0', 0.35);
  // solar wings
  for (const side of [-1, 1]) {
    const L = 120 * wings;
    c.fillStyle = grad(side * 14, -10, side * L, 20, ['#3b3c9a', '#6d5fc4', '#2e1d2d']);
    c.fillRect(side > 0 ? 14 : -14 - L, -9, L, 18);
    for (let k = 1; k < 6; k++) line([[side * (14 + (L * k) / 6), -9], [side * (14 + (L * k) / 6), 9]], '#c9b9dd55', 1);
  }
  // stack
  c.fillStyle = grad(-16, -44, 32, 90, ['#fff4ea', '#c9b9dd', '#6d5fc4']);
  c.fillRect(-16, -40, 32, 24);
  c.fillStyle = grad(-16, -16, 32, 30, ['#ffd9c9', '#c46d65', '#63374a']);
  c.fillRect(-16, -16, 32, 30);
  c.fillStyle = grad(-14, 14, 28, 26, ['#e9e2d6', '#b073c4', '#3b3c9a']);
  c.beginPath();
  c.moveTo(-14, 14);
  c.lineTo(14, 14);
  c.lineTo(10, 40);
  c.lineTo(-10, 40);
  c.closePath();
  c.fill();
  c.restore();
}
/** A small Mariner/MESSENGER-like probe glyph. */
function probe(x: number, y: number, s = 1, a = 1, col = ink) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.scale(s, s);
  lensGlow(0, 0, 34, '#ffd9c9', 0.4);
  c.fillStyle = col;
  c.fillRect(-6, -6, 12, 12);
  c.fillStyle = grad(-28, -4, 56, 8, ['#3b3c9a', '#a99cf0', '#3b3c9a']);
  c.fillRect(-28, -3, 20, 6);
  c.fillRect(8, -3, 20, 6);
  c.restore();
}
function orbitE(cx: number, cy: number, a: number, b: number, col = '#c9b9dd55', w = 1.6, dash: number[] = []) {
  c.save();
  c.setLineDash(dash);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.ellipse(cx, cy, a, b, 0, 0, tau);
  c.stroke();
  c.restore();
}
function panel(x: number, y: number, w: number, h: number, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a * 0.82;
  c.fillStyle = grad(x, y, w, h, ['#2e1d2dee', '#16132eee']);
  c.beginPath();
  c.roundRect(x, y, w, h, 14);
  c.fill();
  c.restore();
}
/** A photo filling the frame with a slow push, caption, optional overlay. */
function photo(key: string, fx: number, fy: number, caption: string, o: { z?: number; rate?: number; over?: (t: number, g: number, pt: (px: number, py: number) => [number, number]) => void; dark?: number } = {}) {
  return (t: number, g: number) => {
    fill();
    const z = (o.z ?? 1.05) + (o.rate ?? 0.012) * t;
    framed(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy);
    if (o.dark) {
      c.fillStyle = grad(0, 0, W * 0.6, 0, [`rgba(13,10,30,${o.dark})`, 'rgba(13,10,30,0)']);
      c.fillRect(-40, -40, W * 0.7, H + 80);
    }
    scrim(200);
    o.over?.(t, g, (px, py) => framedPoint(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy, px, py));
    label(caption, 104, 636, ease(t, 0.5, 1.5), 18, muted);
  };
}
/** A real image in a large window beside a column of words. */
function side(key: string, o: { x?: number; w?: number; h?: number; fx?: number; fy?: number; z?: number; rate?: number }, words: (t: number, g: number) => void, caption = '') {
  return (t: number, g: number) => {
    bg(g, 0.4, 70, 23);
    const w = o.w ?? 640,
      h = o.h ?? 660,
      x = o.x ?? 880;
    framed(P[key], x, 360, w, h, (o.z ?? 1.02) + (o.rate ?? 0.012) * t, o.fx ?? 0.5, o.fy ?? 0.5);
    words(t, g);
    if (caption) label(caption, x < 640 ? 720 : 104, 636, ease(t, 0.6, 1.6), 18, muted);
  };
}
function gauge(x: number, y: number, r: number, frac: number, col: string, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.lineCap = 'round';
  c.strokeStyle = '#c9b9dd33';
  c.lineWidth = 16;
  c.beginPath();
  c.arc(x, y, r, Math.PI * 0.75, Math.PI * 2.25);
  c.stroke();
  c.strokeStyle = col;
  c.beginPath();
  c.arc(x, y, r, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * clamp(frac)));
  c.stroke();
  c.restore();
}
function thermo(x: number, y: number, h: number, frac: number, col: string, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = '#16132e';
  c.strokeStyle = '#c9b9dd88';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(x - 14, y - h, 28, h, 14);
  c.fill();
  c.stroke();
  c.fillStyle = grad(x, y, 0, -h, ['#f0878f', col]);
  c.beginPath();
  c.roundRect(x - 8, y - 8 - (h - 16) * clamp(frac), 16, (h - 16) * clamp(frac) + 4, 8);
  c.fill();
  dot(x, y + 10, 22, col);
  lensGlow(x, y + 10, 60, col, 0.4);
  c.restore();
}
function schematic(a = 1, x = 1176, y = 120, s = 'schematic') {
  label(s, x, y, a, 18, muted, 'right');
}
function counter(v: number, digits = 0) {
  return v.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// ── 01 Closest, and hardest ───────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.hero, 820, 360, 620, 620, 1.04 + 0.02 * t, 0.5, 0.5);
  label('Mercury', 110, 470, ease(t, 0.2, 1), 56, plateInk, 'left', 'title');
  label('closest to the Sun', 112, 520, ease(t, 0.6, 1.4), 24, plateInk);
  label('hardest to stop at', 112, 560, on(t, 'hardest planet', 0.8), 24, '#873f40');
  const size = W / 16,
    fillP = ease(t, 2.2, 3.6) * 0.3 + ease(t, 3.6, 5) * 0.7;
  for (let i = 0; i < 16 * 9; i++) {
    const a2 = hash(i * 3 + 11),
      kind = hash(i * 7 + 5);
    if (a2 > fillP) continue;
    const qx = (i % 16) * size,
      qy = Math.floor(i / 16) * size,
      sz = size * (0.55 + 0.45 * clamp((fillP - a2) * 8));
    const settled = t > 4.4 + 0.8 * hash(i * 5 + 2);
    c.save();
    c.beginPath();
    c.rect(qx + (size - sz) / 2, qy + (size - sz) / 2, sz, sz);
    c.clip();
    if (settled) {
      fill();
      framed(P.hero, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.02 * t, 0.5, 0.5);
    } else cover(kind < 0.4 ? P.hero : kind < 0.6 ? P.limbColor : kind < 0.8 ? P.caloris : P.mcam4, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
}
function plutoGap(t: number, g: number) {
  bg(g, 0.3, 120, 5);
  sunAt(110, 380, 46);
  const mx = 300,
    my = 380;
  orbitE(110, 380, 190, 60, '#c9b9dd44');
  merc(mx, my, 34, g);
  label('Mercury', mx, my + 74, 1, 20, ink, 'center');
  const px = 1130,
    py = 380;
  lensGlow(px, py, 40, '#d6d0ff', 0.4);
  sphere(px, py, 12, ['#fff4ea', '#e9cbb8', '#873f40', '#2e1d2d']);
  label('Pluto', px, py + 50, 1, 20, ink, 'center');
  label('about 100 times farther from the Sun', px - 20, py + 84, ease(t, 0.8, 1.8), 18, muted, 'right');
  // two energy bars
  const k = ease(t, 0.6, 3);
  const bar = (y: number, frac: number, col: string, s: string, a: number) => {
    if (a <= 0) return;
    c.save();
    c.globalAlpha *= a;
    c.fillStyle = '#c9b9dd22';
    c.fillRect(340, y, 640, 26);
    c.fillStyle = grad(340, y, 640 * frac, 0, ['#63374a', col]);
    c.fillRect(340, y, 640 * frac * k, 26);
    c.restore();
    label(s, 340, y - 14, a, 22, ink);
  };
  bar(160, 1, coral, 'energy to orbit Mercury', 1);
  bar(560, 0.86, lilac, 'energy to send a probe to Pluto', ease(t, 1.2, 2));
  label('ESA: orbiting Mercury takes more energy than reaching Pluto', 640, 660, ease(t, 2.4, 3.4), 18, muted, 'center');
  schematic(ease(t, 0.5, 1.5), 1176, 110, 'schematic, not to scale');
}
function arrival(t: number, g: number) {
  photo('mcam4', 0.3, 0.5, 'Mercury from BepiColombo’s monitoring camera 2, 5 Sep 2024 · ESA/BepiColombo/MTM, CC BY-SA 3.0 IGO', { z: 1.0, rate: 0.01, dark: 0.0 })(t, g);
  label('21 Nov 2026', 110, 280, ease(t, 0.3, 1.2), 64, ink, 'left', 'title');
  label('in orbit around Mercury', 114, 330, ease(t, 0.8, 1.7), 26, ink);
  label('8 years · 9 flybys', 114, 400, on(t, 'eight years', 1), 30, ink);
  label('the European–Japanese BepiColombo mission', 114, 446, on(t, 'european and japanese', 1), 22, muted);
  const b = on(t, 'main burn', 0.6);
  if (b > 0) {
    const fr = Math.min(0.77, 0.77 * ease(t, phraseAt('main burn'), phraseAt('main burn') + 1.2));
    panel(104, 486, 420, 86, b);
    label('orbit-insertion burn', 124, 518, b, 20, ink);
    c.save();
    c.globalAlpha *= b;
    c.fillStyle = '#c9b9dd33';
    c.fillRect(124, 534, 380, 14);
    c.fillStyle = coral;
    c.fillRect(124, 534, 380 * fr, 14);
    c.restore();
    label('stopped early', 504, 518, on(t, 'stopped early', 0.6), 20, coral, 'right');
  }
}
function heatIce(t: number, g: number) {
  bg(g, 0.5, 80, 9);
  const k = on(t, 'hiding ice', 1.2);
  framed(P.hero, 860, 360, 680, 680, 1.06 + 0.02 * t, 0.5, 0.42);
  if (k > 0) {
    c.save();
    c.globalAlpha = k;
    framed(P.icePsr, 860, 360, 680, 680, 1.25 + 0.03 * t, 0.43, 0.35);
    c.restore();
  }
  label('nearest planet,', 110, 230, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('hardest to reach', 110, 282, on(t, 'hardest to reach', 0.8), 40, coral, 'left', 'title');
  thermo(170, 560, 200, ease(t, phraseAt('430') - 0.3, phraseAt('430') + 1), '#ffd9a8', on(t, 'a world that bakes', 0.6));
  label('430 °C', 230, 470, on(t, '430', 0.6), 44, lime, 'left', 'title');
  label('in the daytime', 232, 506, on(t, '430', 0.8), 20, muted);
  label('ice in the shadows near the north pole (yellow)', 232, 590, k, 20, ink);
  label(k > 0.5 ? 'NASA/JHUAPL/Carnegie Inst. Washington, Arecibo radar' : 'MESSENGER · NASA/JHUAPL/Carnegie Inst. Washington', 232, 636, ease(t, 0.5, 1.5), 16, muted);
}
function title(t: number) {
  fill();
  framed(P.hero, 900, 360, 820, 820, 1.08 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 250, ease(t, 0.1, 0.8), 20, muted, 'left', 'caps');
  label('Mercury', 76, 360, ease(t, 0.3, 1.1), 84, ink, 'left', 'title');
  label('the Hardest Planet to Reach', 80, 430, ease(t, 0.5, 1.3), 40, ink, 'left', 'title');
}

// ── 02 Falling is the easy part ───────────────────────────────────────────
function transitPhoto(t: number, g: number) {
  bg(g, 0.45, 60, 11);
  const tz = 1.0 + 0.012 * t;
  framed(P.transit, 760, 360, 900, 506, tz, 0.5, 0.6);
  const [dx, dy] = framedPoint(P.transit, 760, 360, 900, 506, tz, 0.5, 0.6, 0.392, 0.69);
  ringAt(dx, dy, 26, ease(t, 1.3, 2.1), coral, 2.5);
  label('Mercury', dx + 36, dy + 6, ease(t, 1.5, 2.3), 18, ink);
  label('Mercury crossing the Sun', 104, 160, ease(t, 0.4, 1.3), 34, ink, 'left', 'title');
  label('9 May 2016: the small black dot', 106, 200, ease(t, 0.8, 1.7), 20, muted);
  label('it only has to fall toward the Sun…', 104, 560, on(t, 'fall toward', 1), 24, ink);
  label('so why is that hard?', 104, 600, on(t, 'why is that hard', 0.8), 28, coral, 'left', 'italic');
  label('photo: NASA/Bill Ingalls', 104, 650, ease(t, 1, 2), 16, muted);
}
const SX = 160,
  SY = 640;
function sideways(t: number, g: number) {
  bg(g, 0.3, 100, 13);
  sunAt(SX, SY, 60);
  // Earth's orbit: a huge arc around the Sun at lower left
  const R = 720;
  c.save();
  c.strokeStyle = '#a99cf066';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(SX, SY, R, -Math.PI * 0.5, -0.02);
  c.stroke();
  c.restore();
  const ang = -1.0 - 0.02 * t,
    ex = SX + R * Math.cos(ang),
    ey = SY + R * Math.sin(ang);
  globe('earth', ex, ey, 46, { lon: g * 0.3 });
  label('Earth', ex - 60, ey - 62, 1, 20, ink, 'center');
  // velocity: tangent, pointing "sideways"
  const tx = Math.sin(-ang),
    ty = Math.cos(ang);
  const v = 230 * ease(t, 0.6, 2);
  arrow(ex + tx * 60, ey + ty * 60, ex + tx * (60 + v), ey + ty * (60 + v), lilac, 5);
  label('≈ 30 km/s', ex + tx * (80 + v), ey + ty * (80 + v) + 40, on(t, '30 kilometers', 0.6) || ease(t, 2, 3), 30, on(t, '30 kilometers', 0.6) > 0 ? lime : ink, 'left');
  label('sideways', ex + tx * (80 + v), ey + ty * (80 + v) + 76, on(t, 'sideways', 0.6), 22, muted);
  // spacecraft riding along
  const sp = on(t, 'a spacecraft leaving', 1);
  probe(ex + tx * 20 + 40 * sp, ey + ty * 20 - 70 * sp, 1.3, sp);
  label('a spacecraft leaving Earth keeps that speed', 1176, 640, on(t, 'keeps that speed', 0.8), 22, ink, 'right');
  label('the Sun', SX + 70, SY - 30, 1, 20, muted);
  schematic(ease(t, 0.5, 1.5), 1176, 110, 'schematic, not to scale');
}
function dropIn(t: number, g: number) {
  bg(g, 0.35, 100, 13);
  sunAt(SX + 260, SY - 140, 54);
  const ox = SX + 260,
    oy = SY - 140;
  orbitE(ox, oy, 620, 380, '#a99cf055', 2);
  orbitE(ox, oy, 240, 150, '#f0878f44', 2, [6, 8]);
  label("Earth's orbit", ox + 470, oy - 300, 1, 18, muted);
  label("Mercury's orbit", ox + 120, oy - 170, 1, 18, muted);
  // spacecraft falls from the outer ellipse toward the inner one
  const u = lim((t - 0.4) / 6.5, 0, 1);
  const pts = path((s) => {
    const a = -Math.PI * 0.42 + s * Math.PI * 1.0;
    const r = mix(1, 0.39, s);
    return [ox + 620 * r * Math.cos(a), oy + 380 * r * Math.sin(a)];
  }, 120);
  line(pts.slice(0, Math.floor(120 * u) + 1), '#ffd9c9cc', 2.4);
  const p = pts[Math.floor(120 * u)];
  probe(p[0], p[1], 1.2);
  // speed bar: drops first (cancel), then climbs (falling)
  const cancel = ease(t, 0.3, 2.2),
    gain = on(t, 'speeds up again', 3);
  const v = 30 - 7.5 * cancel + 35 * gain;
  panel(840, 470, 340, 120);
  label('speed around the Sun', 860, 506, 1, 20, muted);
  label(`${counter(v)} km/s`, 860, 560, 1, 40, ink, 'left', 'title');
  label('cancel part of it', 860, 440, ease(t, 0.5, 1.5) * (1 - gain), 22, coral);
  label('…then speed up again', 860, 440, gain, 22, coral);
  schematic(ease(t, 0.5, 1.5), 1176, 110, 'schematic, speeds rounded');
}
function bowl(t: number, g: number) {
  bg(g, 0.45, 80, 15);
  const cx = 640,
    top = 210,
    depth = 360,
    R = 520;
  // the bowl surface: a shaded funnel seen side-on
  const prof = (x: number) => top + depth * (1 - 1 / (1 + ((x / R) * 7) ** 2) ** 0.5) * 0 + depth / (1 + Math.abs((x / R) * 7));
  c.save();
  const shade = c.createLinearGradient(0, top, 0, top + depth);
  shade.addColorStop(0, '#3b3c9a55');
  shade.addColorStop(0.6, '#63374a88');
  shade.addColorStop(1, '#873f40cc');
  c.fillStyle = shade;
  c.beginPath();
  for (let i = 0; i <= 200; i++) {
    const x = -R + (2 * R * i) / 200;
    c.lineTo(cx + x, prof(x));
  }
  c.lineTo(cx + R, top + depth + 80);
  c.lineTo(cx - R, top + depth + 80);
  c.closePath();
  c.fill();
  c.restore();
  // contour rings (ellipses) on the bowl
  for (const x of [480, 300, 180, 110, 70]) orbitE(cx, prof(x), x, x * 0.16, '#c9b9dd55', 1.4);
  line(path((u) => [cx - R + 2 * R * u, prof(-R + 2 * R * u)], 200), '#ffd9c9aa', 2.2);
  sunAt(cx, prof(0) + 18, 26);
  // marble rolling down and around
  const roll = ease(t, 0.6, 4.4);
  const xr = mix(470, 110, roll),
    a = g * mix(0.6, 2.2, roll);
  const mx = cx + xr * Math.cos(a),
    my = prof(xr) + xr * 0.16 * Math.sin(a) - 16;
  sphere(mx, my, 16, ['#fff4ea', '#c9b9dd', '#3b3c9a', '#120f2c']);
  lensGlow(mx, my, 40, '#ffd9c9', 0.4);
  label('Earth: ≈ 30 km/s', cx + 470, prof(470) - 40, 1, 22, ink, 'right');
  const mm = on(t, 'mercury lives deep', 1);
  if (mm > 0) merc(cx - 110, prof(110) - 8, 18, g);
  label('Mercury', cx - 150, prof(110) + 10, mm, 22, ink, 'right');
  label('≈ 47 km/s', cx - 150, prof(110) + 46, on(t, '47', 0.6), 30, lime, 'right', 'title');
  label('the deeper you go, the faster you must circle', 640, 140, ease(t, 1, 2), 24, ink, 'center');
  schematic(ease(t, 0.5, 1.5), 1176, 110, "schematic: the Sun's gravity as a bowl");
}

// ── 03 Too fast to stop ───────────────────────────────────────────────────
function hohmann(t: number, g: number) {
  bg(g, 0.3, 120, 17);
  const ox = 520,
    oy = 380,
    rE = 300,
    rM = 116;
  sunAt(ox, oy, 30);
  orbitE(ox, oy, rE, rE * 0.82, '#a99cf066', 2);
  orbitE(ox, oy, rM, rM * 0.82, '#f0878f66', 2);
  // half ellipse from Earth (left, aphelion) to Mercury (right, perihelion)
  const a = (rE + rM) / 2,
    cxE = ox - rE + a;
  const half = path((u) => {
    const th = Math.PI - u * Math.PI;
    return [cxE + a * Math.cos(th), oy - a * 0.82 * Math.sin(th) * 0.95];
  }, 120);
  const k = lim((t - 0.6) / 4.5, 0, 1);
  line(half.slice(0, Math.floor(120 * k) + 1), '#ffd9c9dd', 2.6);
  globe('earth', ox - rE, oy, 18, { lon: g * 0.3 });
  label('Earth', ox - rE, oy + 40, 1, 18, muted, 'center');
  merc(ox + rM, oy, 14, g);
  label('Mercury', ox + rM + 10, oy + 40, 1, 18, muted, 'center');
  const p = half[Math.floor(120 * k)];
  probe(p[0], p[1], 0.9);
  label('the most economical path: half an ellipse', 104, 140, ease(t, 0.8, 1.8), 24, ink);
  // arrival comparison
  const arr = on(t, 'it arrives', 1);
  panel(820, 380, 380, 220, arr);
  label('at Mercury', 840, 418, arr, 20, muted);
  label('Mercury ≈ 48 km/s', 840, 462, arr, 22, ink);
  label('spacecraft ≈ 57 km/s', 840, 500, arr, 22, ink);
  label('nearly 10 km/s too fast', 840, 556, on(t, 'nearly 10', 0.8), 28, coral, 'left', 'title');
  label('race past', 840, 590, on(t, 'race past', 0.6), 20, muted, 'left', 'italic');
  schematic(ease(t, 0.5, 1.5), 1176, 110, 'schematic · speeds: our calculation, circular orbits');
}
function smallWorld(t: number, g: number) {
  side('truecolor', { x: 860, w: 620, h: 620, z: 1.08 }, (tt) => {
    globe('earth', 220, 300, 110, { lon: g * 0.2 });
    label('Earth', 220, 452, 1, 20, muted, 'center');
    label('1 g', 220, 490, ease(tt, 0.5, 1.5), 30, ink, 'center', 'title');
    label('0.38 g', 420, 490, on(tt, 'twofifths', 0.6), 30, lime, 'center', 'title');
    label("Mercury's gravity", 420, 452, ease(tt, 0.5, 1.5), 20, muted, 'center');
    label('less than two fifths of Earth’s', 104, 560, on(tt, 'twofifths', 0.8), 22, ink);
    label('barely bends a fast path', 104, 600, on(tt, 'barely bends', 0.8), 22, muted, 'left', 'italic');
  }, 'Mercury in true colour · MESSENGER, NASA/JHUAPL/Carnegie')(t, g);
}
function airless(t: number, g: number) {
  photo('limb', 0.6, 0.45, 'Mercury’s airless horizon · MESSENGER, NASA/JHUAPL/Carnegie', { z: 1.05, rate: 0.015, dark: 0.6 })(t, g);
  label('no thick atmosphere', 104, 320, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('nothing to brake against', 106, 370, ease(t, 0.8, 1.7), 24, ink);
  label('(spacecraft have braked in the air of Mars)', 106, 410, on(t, 'used at mars', 0.8), 20, muted);
}
function racePast(t: number, g: number) {
  bg(g, 0.35, 120, 19);
  merc(640, 380, 120, g);
  const u = (t * 0.35) % 1.4;
  const pts = path((s) => [mix(-80, 1360, s), 160 + 50 * Math.exp(-(((s - 0.5) / 0.12) ** 2))], 120);
  line(pts, '#ffd9c966', 1.6);
  const p = pts[Math.floor(120 * clamp(u))];
  for (let k = 0; k < 10; k++) {
    const q = pts[Math.max(0, Math.floor(120 * clamp(u)) - k * 2)];
    c.globalAlpha = 0.5 * (1 - k / 10);
    dot(q[0], q[1], 4, '#ffd9c9');
  }
  c.globalAlpha = 1;
  probe(p[0], p[1], 1.2);
  label('too much speed: the spacecraft must shed it itself', 640, 620, ease(t, 0.5, 1.5), 24, ink, 'center');
  schematic(ease(t, 0.5, 1.5));
}

// ── 04 The fuel bill ──────────────────────────────────────────────────────
function fuelBar(t: number, g: number) {
  bg(g, 0.35, 90, 21);
  merc(880, 400, 170, g);
  const k = ease(t, 0.3, 4.5);
  const px = mix(80, 560, k),
    py = mix(180, 330, k);
  probe(px, py, 1.4);
  const v = mix(300, 120, ease(t, 2, 4.5));
  arrow(px + 40, py + 12, px + 40 + v, py + 12 + v * 0.3, coral, 5);
  label('with ordinary rocket fuel', 104, 140, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('more than 6 km/s to cancel', 104, 560, on(t, 'more than six', 0.8), 32, ink, 'left', 'title');
  label('close to the planet, to be caught', 106, 600, on(t, 'close to the planet', 0.8), 22, muted);
  schematic(ease(t, 0.5, 1.5), 1176, 660, 'schematic · our estimate for a chemical rocket');
}
function fuelTank(t: number, g: number) {
  bg(g, 0.35, 90, 21);
  // a big cutaway spacecraft: tank fills to ~87 %
  const x = 360,
    y = 360,
    w = 300,
    h = 440;
  c.save();
  c.fillStyle = grad(x - w / 2, y - h / 2, w, h, ['#2e1d2d', '#16132e']);
  c.strokeStyle = '#c9b9dd88';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, 40);
  c.fill();
  c.stroke();
  const fr = 0.87 * ease(t, phraseAt('ninetenths') - 0.4, phraseAt('ninetenths') + 1.6);
  const fh = (h - 20) * fr;
  c.beginPath();
  c.roundRect(x - w / 2 + 10, y + h / 2 - 10 - fh, w - 20, fh, 30);
  c.clip();
  c.fillStyle = grad(0, y + h / 2, 0, -h, ['#873f40', '#f0878f', '#ffd9c9']);
  c.fillRect(x - w / 2, y - h / 2, w, h);
  for (let i = 0; i < 18; i++) {
    const bx = x - w / 2 + 20 + hash(i) * (w - 40),
      by = y + h / 2 - ((t * 30 + hash(i + 9) * h) % fh);
    c.globalAlpha = 0.4;
    dot(bx, by, 3 + 3 * hash(i + 3), '#fff4ea');
  }
  c.restore();
  // what's left: instruments
  const top = y - h / 2 + 10;
  c.fillStyle = grad(x - 60, top, 120, 40, ['#c9b6ff', '#6d5fc4']);
  c.fillRect(x - 60, top + 8, 120, 34);
  label('cameras, instruments', x, top - 18, on(t, 'very little', 0.8), 20, ink, 'center');
  label('propellant', x, y + 150, fr > 0.2 ? 1 : 0, 24, night, 'center', 'title');
  label('nearly nine tenths', 620, 300, on(t, 'ninetenths', 0.8), 40, coral, 'left', 'title');
  label('of the arriving spacecraft: propellant', 622, 346, on(t, 'ninetenths', 1), 24, ink);
  label('(≈ 87 %, our estimate)', 622, 384, on(t, 'ninetenths', 1.2), 20, muted);
  label('leaving very little', 620, 480, on(t, 'very little', 0.8), 30, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1.5), 1176, 110, 'schematic estimate: chemical rocket, our calculation');
}
const ROW = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const;
function noHarder(t: number, g: number) {
  bg(g, 0.35, 110, 22);
  const sizes = [44, 52, 54, 46, 70, 64, 56, 56];
  ROW.forEach((b, i) => {
    const x = 150 + i * 140,
      y = 380 + (i === 0 ? -10 * ease(t, 1, 2) : 0),
      a = ease(t, 0.2 + i * 0.12, 0.8 + i * 0.12);
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha = i === 0 ? 1 : a * mix(1, 0.45, on(t, 'no planet is harder', 1));
    globe(b, x, y, sizes[i], { lon: g * 0.1 + i });
    c.restore();
    label(b[0].toUpperCase() + b.slice(1), x, y + sizes[i] + 34, a, 18, muted, 'center');
  });
  ringAt(150, 370, 70, on(t, 'no planet is harder', 0.8), coral, 4);
  label('counted by the change in speed it takes', 640, 150, ease(t, 0.3, 1.2), 28, ink, 'center');
  label('no planet is harder to stop at', 640, 600, on(t, 'no planet is harder', 0.8), 36, coral, 'center', 'title');
  schematic(ease(t, 0.5, 1.5), 1176, 680, 'schematic, sizes not to scale');
}
function plutoPhoto(t: number, g: number) {
  bg(g, 0.4, 60, 25);
  framed(P.truecolor, 340, 340, 430, 430, 1.12 + 0.01 * t, 0.5, 0.5);
  framed(P.pluto, 940, 340, 430, 430, 1.05 + 0.01 * t, 0.5, 0.5);
  label('orbiting Mercury', 340, 596, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
  label('reaching Pluto', 940, 596, ease(t, 0.6, 1.5), 28, ink, 'center', 'title');
  label('>', 640, 360, on(t, 'more energy', 0.8), 120, coral, 'center', 'title');
  label('“more energy than sending a mission to Pluto” · ESA', 640, 636, on(t, 'puts it simply', 1), 18, muted, 'center');
  label('Pluto: New Horizons, NASA/JHUAPL/SwRI', 940, 102, ease(t, 1, 2), 16, muted, 'center');
}
function assistTease(t: number, g: number) {
  bg(g, 0.35, 120, 27);
  sunAt(640, 380, 34);
  orbitE(640, 380, 200, 160, '#f0b48a55');
  orbitE(640, 380, 300, 240, '#a99cf055');
  const va = g * 0.2,
    ea = g * 0.12 + 2;
  globe('venus', 640 + 200 * Math.cos(va), 380 + 160 * Math.sin(va), 26, { lon: g * 0.1 });
  globe('earth', 640 + 300 * Math.cos(ea), 380 + 240 * Math.sin(ea), 24, { lon: g * 0.3 });
  const u = ease(t, 0.3, 5);
  const pts = path((s) => {
    const r = mix(300, 120, s),
      a = ea - s * 5.5;
    return [640 + r * Math.cos(a), 380 + r * 0.8 * Math.sin(a)];
  }, 150);
  line(pts.slice(0, Math.floor(150 * u) + 1), '#ffd9c9aa', 2);
  label('borrow from the planets', 640, 120, on(t, 'borrowing', 0.8) || ease(t, 2, 3), 32, ink, 'center', 'title');
  label('instead of fighting the Sun with fuel', 640, 640, ease(t, 0.5, 1.5), 22, muted, 'center');
  schematic(ease(t, 0.5, 1.5));
}

// ── 05 Borrowing from planets ─────────────────────────────────────────────
function assist(t: number, g: number) {
  bg(g, 0.3, 100, 29);
  const px = mix(420, 700, ease(t, 0, 16)),
    py = 400;
  globe('venus', px, py, 150, { lon: g * 0.05 });
  label('a planet, moving around the Sun', px, py + 200, ease(t, 0.5, 1.5), 22, ink, 'center');
  arrow(px - 120, py + 236, px + 120, py + 236, '#f0b48a', 4);
  // the spacecraft swings across the path in front of the planet
  const k = lim((t - 1) / 8, 0, 1);
  const pts = path((s) => {
    const a = mix(-2.2, 1.6, s);
    const r = 230 + 140 * Math.abs(s - 0.5) ** 1.5 * 4;
    return [px + 40 + r * Math.cos(a) * 0.9, py + r * Math.sin(a) * 0.8 - 40];
  }, 120);
  line(pts.slice(0, Math.floor(120 * k) + 1), '#ffd9c9cc', 2.4);
  const p = pts[Math.floor(120 * k)];
  probe(p[0], p[1], 1.2);
  const tug = on(t, 'tugs you backwards', 0.8);
  if (tug > 0) arrow(p[0], p[1], p[0] - 70 * tug, p[1] + 10 * tug, coral, 4);
  label('gravity tugs backwards', p[0] - 90, p[1] - 30, tug, 20, coral, 'right');
  panel(860, 120, 330, 130, on(t, 'slower than you came', 0.8));
  label('before', 880, 160, on(t, 'slower than you came', 0.8), 20, muted);
  label('after', 880, 210, on(t, 'slower than you came', 0.8), 20, muted);
  c.save();
  c.globalAlpha = on(t, 'slower than you came', 0.8);
  c.fillStyle = lilac;
  c.fillRect(960, 146, 200, 14);
  c.fillStyle = coral;
  c.fillRect(960, 196, 200 * mix(1, 0.72, on(t, 'slower than you came', 1.5)), 14);
  c.restore();
  label('speed measured against the Sun', 880, 236, on(t, 'measured against', 0.8), 16, muted);
  schematic(ease(t, 0.5, 1.5), 1176, 290);
}
function planetGain(t: number, g: number) {
  bg(g, 0.35, 90, 31);
  // a balance: spacecraft vs planet, equal and opposite trade
  const tilt = 0.0;
  c.save();
  c.translate(640, 420);
  c.rotate(tilt);
  line([[-420, 0], [420, 0]], '#c9b9dd', 4);
  c.restore();
  c.fillStyle = grad(610, 420, 60, 120, ['#c9b9dd', '#3b3c9a']);
  c.beginPath();
  c.moveTo(640, 424);
  c.lineTo(600, 520);
  c.lineTo(680, 520);
  c.closePath();
  c.fill();
  probe(260, 380, 1.6);
  label('spacecraft loses speed', 260, 320, ease(t, 0.4, 1.3), 22, ink, 'center');
  globe('venus', 1010, 290, 120, { lon: g * 0.05 });
  label('planet gains exactly that', 1010, 460, on(t, 'gains exactly', 0.8), 22, ink, 'center');
  label('change: far too small to notice', 1010, 494, on(t, 'far too small', 0.8), 20, muted, 'center');
  const nf = on(t, 'costs no fuel', 0.8);
  panel(140, 520, 420, 90, nf);
  label('fuel used: 0', 160, 574, nf, 34, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1.5));
}
function yearsAhead(t: number, g: number) {
  bg(g, 0.35, 90, 33);
  const x0 = 120,
    x1 = 1160,
    y = 380;
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  const off = 120 * ease(t, 0, 8);
  for (let yr = 0; yr <= 12; yr++) {
    const x = x0 + ((x1 - x0) * yr) / 12 - off * 0.2;
    if (x < x0 - 10 || x > x1 + 10) continue;
    line([[x, y - 10], [x, y + 10]], '#c9b9dd88', 2);
    label(`year ${yr}`, x, y + 46, 1, 18, muted, 'center');
  }
  const passes = [1.4, 3.1, 4.6, 6.3, 8.1, 9.4];
  passes.forEach((p, i) => {
    const x = x0 + ((x1 - x0) * p) / 12 - off * 0.2,
      a = ease(t, 0.6 + i * 0.5, 1.2 + i * 0.5);
    lensGlow(x, y, 40, '#ffd9c9', 0.6 * a);
    dot(x, y, 7 * a, '#ffd9c9');
  });
  label('the catch is time', 640, 200, on(t, 'catch is time', 0.8) || ease(t, 0.3, 1.2), 40, ink, 'center', 'title');
  label('each pass lined up years in advance', 640, 250, on(t, 'lined up', 0.8), 24, ink, 'center');
  label('each takes off only a little speed', 640, 560, on(t, 'only takes off', 0.8), 24, muted, 'center');
  schematic(ease(t, 0.5, 1.5));
}

// ── 06 The first slingshot ────────────────────────────────────────────────
const marinerCraft = side('m10craft', { x: 840, w: 700, h: 560, z: 1.02 }, (t) => {
  label('Mariner 10', 104, 300, ease(t, 0.3, 1.2), 56, ink, 'left', 'title');
  label('NASA · launched Nov 1973', 106, 350, ease(t, 0.8, 1.7), 24, ink);
  label('artist’s impression', 840, 110, 1, 18, muted, 'center');
}, 'Mariner 10 illustration · NASA');
const venusPhoto = photo('venus', 0.5, 0.5, 'Venus from Mariner 10, 5 Feb 1974 · NASA/JPL-Caltech (reprocessed 2020)', {
  z: 1.0,
  rate: 0.01,
  over: (t) => {
    label('5 Feb 1974', 800, 300, ease(t, 0.3, 1.2), 48, ink, 'left', 'title');
    label('first gravity assist', 802, 350, on(t, 'first time a gravity', 0.8), 26, ink);
    label('used to reach another planet', 802, 390, on(t, 'reach another planet', 0.8), 22, muted);
  },
});
function marinerRoute(t: number, g: number) {
  bg(g, 0.35, 110, 35);
  const ox = 640,
    oy = 400;
  sunAt(ox, oy, 26);
  orbitE(ox, oy, 330, 250, '#a99cf055');
  orbitE(ox, oy, 240, 180, '#f0b48a55');
  orbitE(ox, oy, 130, 98, '#f0878f55');
  const E = [ox - 330, oy],
    V = [ox + 240 * Math.cos(-2.3), oy + 180 * Math.sin(-2.3)],
    M = [ox + 130 * Math.cos(-0.4), oy + 98 * Math.sin(-0.4)];
  globe('earth', E[0], E[1], 16, { lon: g * 0.3 });
  globe('venus', V[0], V[1], 18, { lon: g * 0.1 });
  merc(M[0], M[1], 12, g);
  const k1 = ease(t, 0.3, 2),
    k2 = ease(t, 1.8, 3.5);
  const leg1 = path((u) => [mix(E[0], V[0], u) - 40 * Math.sin(u * Math.PI), mix(E[1], V[1], u) - 30 * Math.sin(u * Math.PI)], 60);
  const leg2 = path((u) => [mix(V[0], M[0], u) + 20 * Math.sin(u * Math.PI), mix(V[1], M[1], u) - 50 * Math.sin(u * Math.PI)], 60);
  line(leg1.slice(0, Math.floor(60 * k1) + 1), '#ffd9c9cc', 2.4);
  if (k2 > 0) line(leg2.slice(0, Math.floor(60 * k2) + 1), coral, 3);
  label('Venus bends the path inward', V[0], V[1] - 50, ease(t, 1.5, 2.5), 22, ink, 'center');
  label('Mercury, 7 weeks later', M[0] + 30, M[1] + 60, ease(t, 3, 4), 20, ink);
  schematic(ease(t, 0.5, 1.5));
}
const marinerMercury = photo('m10in', 0.5, 0.5, 'Mercury from Mariner 10, 1974 (gaps: never imaged) · NASA/JPL', {
  z: 1.0,
  rate: 0.012,
  dark: 0.6,
  over: (t) => {
    label('29 Mar 1974', 104, 280, ease(t, 0.3, 1.2), 48, ink, 'left', 'title');
    label('703 km', 106, 340, on(t, '700', 0.6), 36, lime, 'left', 'title');
    label('above Mercury', 108, 380, on(t, '700', 0.8), 22, ink);
    label('grey, cratered… like the Moon?', 108, 430, on(t, 'like our moon', 0.6), 22, muted, 'left', 'italic');
  },
});

// ── 07 Colombo's clockwork ────────────────────────────────────────────────
const colombo = side('m10in', { x: 860, w: 600, h: 640, z: 1.2, fx: 0.5, fy: 0.4 }, (t) => {
  label('Giuseppe Colombo', 104, 260, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
  label('Italian mathematician, Padua', 106, 306, ease(t, 0.7, 1.6), 24, ink);
  label('known to everyone as “Bepi”', 106, 346, on(t, 'known to everyone', 0.8), 24, muted);
  label('…noticed something', 106, 420, on(t, 'noticed something', 0.8), 28, coral, 'left', 'italic');
}, 'Mercury from Mariner 10, 1974 · NASA/JPL');
function clockwork(t: number, g: number) {
  bg(g, 0.35, 90, 37);
  const ox = 520,
    oy = 380;
  sunAt(ox, oy, 26);
  const rM = 150,
    aS = 238;
  // Mercury's orbit (circle-ish) and the spacecraft's longer orbit, both touching at the meeting point (left)
  orbitE(ox, oy, rM, rM * 0.9, '#f0878f77', 2);
  const cS = ox - rM + aS;
  orbitE(cS, oy, aS, aS * 0.72, '#a99cf077', 2);
  const days = 176 * lim((t - 1) / 9, 0, 1.2);
  const am = Math.PI + (days / 88) * tau,
    as = Math.PI + (days / 176) * tau;
  const mx = ox + rM * Math.cos(am),
    my = oy + rM * 0.9 * Math.sin(am);
  const sx = cS + aS * Math.cos(as),
    sy = oy + aS * 0.72 * Math.sin(as);
  merc(mx, my, 16, g);
  probe(sx, sy, 1.1);
  const meet = [ox - rM, oy];
  lensGlow(meet[0], meet[1], 60, '#ffd9c9', 0.3 + 0.3 * Math.sin(g * 2));
  label('meeting point', meet[0] - 20, meet[1] - 40, 1, 20, ink, 'right');
  panel(860, 160, 330, 300, ease(t, 0.5, 1.5));
  label('day', 880, 200, ease(t, 0.5, 1.5), 20, muted);
  label(`${Math.min(176, Math.floor(days))}`, 880, 260, ease(t, 0.5, 1.5), 56, days >= 175.5 ? lime : ink, 'left', 'title');
  label('Mercury: 2 laps (88 days each)', 880, 320, ease(t, 1, 2), 20, ink);
  label('spacecraft: 1 lap (176 days)', 880, 354, ease(t, 1, 2), 20, ink);
  label('same place, again', 880, 410, on(t, 'same place', 0.8), 24, coral, 'left', 'italic');
  label('one flyby becomes three', 880, 446, on(t, 'become three', 0.8), 20, ink);
  label('Colombo’s clockwork', 104, 140, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1.5), 1176, 640);
}
function threePasses(t: number, g: number) {
  bg(g, 0.4, 80, 39);
  framed(P.m10out, 860, 360, 560, 680, 1.02 + 0.01 * t, 0.5, 0.5);
  const rows: [string, string, string][] = [
    ['29 Mar 1974', '703 km', ''],
    ['21 Sep 1974', '48,069 km', 'september 1974'],
    ['16 Mar 1975', '327 km', 'march 1975'],
  ];
  rows.forEach(([d, km, ph], i) => {
    const a = ph ? on(t, ph, 0.8) : ease(t, 0.3, 1.2);
    label(d, 104, 260 + i * 110, a, 40, ink, 'left', 'title');
    label(`closest approach ${km}`, 106, 296 + i * 110, a, 20, muted);
  });
  label('Mariner 10, outbound view · NASA/JPL', 104, 636, ease(t, 0.6, 1.6), 16, muted);
}
const halfMapped = photo('m10out', 0.5, 0.5, 'Mariner 10 saw the same sunlit side on every pass · NASA/JPL', {
  z: 1.0,
  rate: 0.01,
  dark: 0.55,
  over: (t) => {
    label('less than half', 104, 300, on(t, 'less than half', 0.6) || ease(t, 2.5, 3.5), 48, ink, 'left', 'title');
    label('of Mercury mapped', 106, 352, on(t, 'less than half', 0.8) || ease(t, 2.8, 3.8), 26, ink);
    label('about 40–45 %', 106, 396, on(t, 'less than half', 1), 26, lime);
  },
});

// ── 08 A magnet that should not exist ────────────────────────────────────
function windParticles(t: number, x1: (y: number) => number, a = 1) {
  for (let i = 0; i < 90; i++) {
    const y = 60 + hash(i + 300) * 600,
      sp = 220 + 120 * hash(i + 301);
    let x = ((t * sp + hash(i + 302) * 1400) % 1400) - 100;
    const stop = x1(y);
    if (x > stop) x = stop - ((x - stop) % 40);
    c.globalAlpha = a * (0.35 + 0.4 * hash(i + 303));
    line([[x - 18, y], [x, y]], '#ffd9a8', 1.6);
  }
  c.globalAlpha = 1;
}
function bowShock(t: number, g: number) {
  bg(g, 0.3, 70, 41);
  const mx = 820,
    my = 360;
  const shock = on(t, 'shockwave', 1);
  const nose = mx - 200;
  windParticles(t, (y) => (shock > 0 ? nose + ((y - my) / 300) ** 2 * 260 : 1400), 1);
  label('solar wind', 104, 140, ease(t, 0.3, 1.2), 26, ink, 'left', 'title');
  if (shock > 0) {
    c.save();
    c.globalAlpha = shock;
    line(path((u) => {
      const y = my - 340 + 680 * u;
      return [nose + ((y - my) / 300) ** 2 * 260, y];
    }, 80), '#ffd9c9', 3);
    c.restore();
  }
  merc(mx, my, 90, g);
  label('bow shock', nose - 20, my - 200, shock, 24, coral, 'right');
  label('a magnetic field pushes the wind aside', 640, 640, on(t, 'pushing the wind', 0.8), 22, ink, 'center');
  const k = ease(t, 0.2, 5);
  probe(mix(200, 1100, k), mix(560, 140, k), 1);
  label('Mariner 10, 29 Mar 1974', mix(200, 1100, k), mix(560, 140, k) + 40, 1, 16, muted, 'center');
  schematic(ease(t, 0.5, 1.5));
}
function dipoleLines(mx: number, my: number, r: number, a: number, offset = 0) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  for (const L of [1.6, 2.2, 3, 4.2]) {
    for (const s of [-1, 1]) {
      line(path((u) => {
        const th = 0.08 + u * (Math.PI - 0.16);
        const rr = L * r * Math.sin(th) ** 2;
        return [mx + s * rr * Math.sin(th), my - offset - rr * Math.cos(th)];
      }, 80), '#a99cf0aa', 2);
    }
  }
  c.restore();
}
function fieldLines(t: number, g: number) {
  bg(g, 0.3, 90, 43);
  const mx = 640,
    my = 380,
    r = 120;
  dipoleLines(mx, my, r, ease(t, 0.3, 2));
  merc(mx, my, r, g);
  label('a global magnetic field', 640, 110, ease(t, 0.3, 1.2), 34, ink, 'center', 'title');
  label('≈ 1 % of Earth’s', 1000, 560, on(t, 'as strong as', 0.6) || on(t, '1', 0.6), 34, lime, 'left', 'title');
  label('field strength at the surface', 1002, 596, on(t, 'as strong as', 0.8), 18, muted);
  label('a surprise', 104, 560, on(t, 'surprise', 0.6), 28, coral, 'left', 'italic');
  schematic(ease(t, 0.5, 1.5), 1176, 140);
}
function coreCut(t: number, g: number) {
  bg(g, 0.4, 80, 45);
  const cx = 560,
    cy = 380,
    R = 260;
  merc(cx, cy, R, g * 0.4);
  // cutaway wedge
  c.save();
  c.beginPath();
  c.moveTo(cx, cy);
  c.arc(cx, cy, R + 2, -Math.PI * 0.5, 0);
  c.closePath();
  c.clip();
  c.fillStyle = '#2e1d2d';
  c.fillRect(cx, cy - R, R, R);
  sphere(cx, cy, R * 0.97, ['#c46d65', '#873f40', '#63374a', '#2e1d2d']);
  const core = R * 0.85;
  const fr = 1 - 0.55 * on(t, 'frozen solid', 2);
  sphere(cx, cy, core, ['#fff4d8', '#ffd9a8', '#f0878f', '#873f40']);
  for (let i = 0; i < 40; i++) {
    const a = -Math.PI * 0.5 + hash(i + 500) * Math.PI * 0.5,
      rr = core * (0.2 + 0.75 * hash(i + 501));
    const sw = g * (0.6 + hash(i + 502)) * fr;
    c.globalAlpha = 0.5 * fr;
    dot(cx + rr * Math.cos(a + 0.2 * Math.sin(sw)), cy + rr * Math.sin(a + 0.2 * Math.sin(sw)), 4, '#fff4ea');
  }
  c.globalAlpha = 1;
  c.restore();
  label('iron core', cx + 140, cy - 110, ease(t, 0.5, 1.5), 22, night);
  label('churning liquid metal makes a field', 900, 200, on(t, 'churning liquid', 0.8), 24, ink);
  label('a small planet should cool fast…', 900, 300, on(t, 'cooled long ago', 0.8), 24, ink);
  label('…its core frozen solid?', 900, 340, on(t, 'frozen solid', 0.8), 24, coral, 'left', 'italic');
  label('but the field is still there', 900, 440, on(t, 'still has one', 0.8), 24, ink);
  schematic(ease(t, 0.5, 1.5));
}
function offsetTease(t: number, g: number) {
  bg(g, 0.3, 90, 47);
  const mx = 640,
    my = 400,
    r = 140,
    off = 0.2 * r * ease(t, 0.6, 2.4);
  dipoleLines(mx, my, r, 1, off);
  merc(mx, my, r, g);
  line([[mx - r - 40, my], [mx + r + 40, my]], '#c9b9dd66', 1.5);
  dot(mx, my - off, 8, coral);
  lensGlow(mx, my - off, 40, coral, 0.6);
  label('field centre', mx + 30, my - off - 12, ease(t, 0.6, 1.5), 20, coral);
  label('not even centred', 640, 120, ease(t, 0.3, 1.2), 34, ink, 'center', 'title');
  schematic(ease(t, 0.5, 1.5));
}

// ── 09 Six years of falling ───────────────────────────────────────────────
const messengerLaunch = photo('msgLaunch', 0.5, 0.45, 'MESSENGER on its Delta II, Cape Canaveral, Aug 2004 · NASA', {
  z: 1.0,
  rate: 0.015,
  dark: 0.6,
  over: (t) => {
    label('MESSENGER', 104, 300, ease(t, 0.3, 1.2), 56, ink, 'left', 'title');
    label('NASA · launched 3 Aug 2004', 106, 350, ease(t, 0.8, 1.7), 24, ink);
  },
});
const messengerShade = side('msgClean', { x: 820, w: 760, h: 520, fx: 0.5, fy: 0.45 }, (t) => {
  label('a sunshade', 104, 300, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
  label('of ceramic cloth', 106, 350, ease(t, 0.6, 1.5), 26, ink);
}, 'MESSENGER in the clean room, 2004 · NASA/JHUAPL');
const STEPS_M: [string, string, string][] = [
  ['earth', 'Earth', 'Aug 2005'],
  ['venus', 'Venus', 'Oct 2006'],
  ['venus', 'Venus', 'Jun 2007'],
  ['mercury', 'Mercury', 'Jan 2008'],
  ['mercury', 'Mercury', 'Oct 2008'],
  ['mercury', 'Mercury', 'Sep 2009'],
];
/** The flyby staircase: each pass is one step down the Sun's slope. */
function stair(t: number, g: number, steps: [string, string, string][], cues: (string | null)[], x0: number, y0: number, sw: number, sh: number, startAt: number) {
  steps.forEach(([body, name, date], i) => {
    const ph = cues[i],
      a = ph ? on(t, ph, 0.8) : ease(t, startAt + i * 0.45, startAt + 0.6 + i * 0.45);
    const x = x0 + i * sw,
      y = y0 + i * sh;
    c.save();
    c.globalAlpha = 0.25 + 0.75 * a;
    c.fillStyle = grad(x, y, sw, 260, ['#63374acc', '#2e1d2dcc', '#16132e00']);
    c.fillRect(x, y, sw - 6, 260);
    line([[x, y], [x + sw - 6, y]], '#ffd9c9aa', 2.5);
    c.restore();
    if (a > 0.01) {
      globe(body as 'earth', x + sw / 2 - 3, y - 34, 24, { lon: g * 0.2 });
      label(name, x + sw / 2 - 3, y + 34, a, 18, ink, 'center');
      label(date, x + sw / 2 - 3, y + 60, a, 18, muted, 'center');
    }
  });
}
function messengerSteps(t: number, g: number) {
  bg(g, 0.4, 70, 49);
  stair(t, g, STEPS_M, [null, 'two of venus', 'two of venus', 'three of mercury', 'three of mercury', 'three of mercury'], 150, 200, 165, 52, 0.2);
  label('6 flybys to shed speed', 104, 120, ease(t, 0.3, 1.2), 34, ink, 'left', 'title');
  label('each step: a little less speed', 1176, 640, on(t, 'shaved off', 0.8), 22, ink, 'right');
  sunAt(1220, 700, 40, 0.8);
  schematic(ease(t, 0.5, 1.5), 1176, 120);
}
const firstOrbit = side('firstOrbit', { x: 860, w: 600, h: 600, z: 1.04 }, (t) => {
  label('18 Mar 2011', 104, 280, ease(t, 0.3, 1.2), 52, ink, 'left', 'title');
  label('15-minute engine burn', 106, 336, on(t, '15 minutes', 0.8), 26, ink);
  label('first spacecraft', 106, 420, on(t, 'first spacecraft', 0.8), 30, ink, 'left', 'title');
  label('ever to orbit Mercury', 106, 458, on(t, 'first spacecraft', 1), 26, ink);
}, 'first image from Mercury orbit, 29 Mar 2011 · NASA/JHUAPL/Carnegie');

// ── 10 The whole planet at last ───────────────────────────────────────────
function colorMap(t: number, g: number) {
  fill();
  // the whole planet, unrolled: a slow pan across the global colour map
  const img = P.colorMap,
    s = (H + 80) / img.height,
    w = img.width * s;
  const x = -40 - (w - W - 80) * ease(t, 0, 10);
  c.drawImage(img, x, -40, w, H + 80);
  scrim(220);
  label('4,105 orbits', 104, 540, on(t, '4000 times', 0.6) || ease(t, 2, 3), 36, lime, 'left', 'title');
  label('more than 250,000 pictures', 106, 586, on(t, 'quarter of a million', 0.6), 26, lime);
  label('the whole planet, mapped in enhanced colour · MESSENGER, NASA/JHUAPL/Carnegie', 104, 640, ease(t, 0.6, 1.6), 16, muted);
}
const plains = photo('rach', 0.5, 0.55, 'smooth volcanic plains inside Rachmaninoff basin · MESSENGER, NASA/JHUAPL/Carnegie', {
  z: 1.3,
  rate: 0.02,
  dark: 0.5,
  over: (t) => {
    label('a world with a history', 104, 280, ease(t, 0.2, 1), 40, ink, 'left', 'title');
    label('smooth plains of ancient lava', 106, 330, ease(t, 0.5, 1.4), 26, ink);
  },
});
const caloris = photo('caloris', 0.5, 0.5, 'Caloris basin, enhanced colour · MESSENGER, NASA/JHUAPL/Carnegie', {
  z: 1.02,
  rate: 0.02,
  over: (t) => {
    label('Caloris basin', 104, 120, ease(t, 0.2, 1), 40, ink, 'left', 'title');
    label('≈ 1,550 km across', 106, 166, on(t, '1500', 0.6), 30, lime);
  },
});
const hollows = photo('hollows', 0.5, 0.45, 'bright hollows in Tyagaraja crater · MESSENGER, NASA/JHUAPL/Carnegie', {
  z: 1.1,
  rate: 0.03,
  dark: 0.6,
  over: (t, g, pt) => {
    label('hollows', 104, 280, ease(t, 0.2, 1), 48, ink, 'left', 'title');
    label('as if the ground evaporated', 106, 330, on(t, 'evaporated', 0.8), 24, ink);
    label('may still be forming today', 106, 372, on(t, 'still be forming', 0.8), 24, coral, 'left', 'italic');
    const [x, y] = pt(0.5, 0.42);
    ringAt(x, y, 90, on(t, 'pits that look', 0.8));
  },
});
const limbColor = photo('limbColor', 0.82, 0.5, 'Mercury in enhanced colour · MESSENGER, NASA/JHUAPL/Carnegie', {
  z: 1.0,
  rate: 0.015,
  over: (t) => label('not a dead Moon look-alike', 104, 300, ease(t, 0.2, 1), 40, ink, 'left', 'title'),
});
const northMosaic = side('poleMosaic', { x: 860, w: 620, h: 620, z: 1.06 }, (t) => {
  label('the poles', 104, 300, ease(t, 0.3, 1.2), 52, ink, 'left', 'title');
  label('something stranger', 106, 352, ease(t, 0.8, 1.7), 26, coral, 'left', 'italic');
}, 'north polar mosaic · MESSENGER, NASA/JHUAPL/Carnegie');

// ── 11 Ice beside the Sun ─────────────────────────────────────────────────
const radarPole = side('radar', { x: 840, w: 720, h: 600, z: 1.1 }, (t) => {
  label('1991', 104, 260, ease(t, 0.3, 1.2), 64, ink, 'left', 'title');
  label('radar from Earth', 106, 312, ease(t, 0.8, 1.7), 26, ink);
  label('bright echoes at the poles', 106, 352, on(t, 'bright patches', 0.8), 24, ink);
  label('…the way ice echoes', 106, 392, on(t, 'way ice does', 0.8), 24, coral, 'left', 'italic');
}, 'radar-bright deposits (yellow) on a MESSENGER mosaic · NASA/JHUAPL/Carnegie, Arecibo');
function heat430(t: number, g: number) {
  bg(g, 0.7, 60, 51);
  sunAt(1180, 120, 70);
  const ang = 0.6;
  for (let i = 0; i < 16; i++) {
    const y = 60 + i * 40;
    c.globalAlpha = 0.25;
    line([[1180, 120], [1180 - 1400 * Math.cos(ang - i * 0.03), 120 + 1400 * Math.sin(ang - i * 0.03)]], '#ffd9a8', 2);
    void y;
  }
  c.globalAlpha = 1;
  merc(520, 420, 220, g, 0.1, [0.8, -0.4, 0.5]);
  thermo(160, 560, 300, ease(t, 0.3, 1.8), '#ffd9a8');
  label('430 °C', 220, 330, on(t, '430', 0.6) || ease(t, 0.5, 1.2), 56, lime, 'left', 'title');
  label('daytime ground', 222, 372, ease(t, 0.8, 1.6), 22, ink);
  label('ice? absurd', 900, 600, on(t, 'seemed absurd', 0.8), 32, coral, 'left', 'italic');
}
function tiltAxis(t: number, g: number) {
  bg(g, 0.35, 90, 53);
  // Earth tilted, Mercury upright
  globe('earth', 330, 380, 130, { lon: g * 0.3, roll: -0.41 });
  line([[330 + 190 * Math.sin(0.41), 380 - 190 * Math.cos(0.41)], [330 - 190 * Math.sin(0.41), 380 + 190 * Math.cos(0.41)]], '#c9b9dd', 3);
  label('Earth: 23.4°', 330, 600, ease(t, 0.3, 1.2), 26, ink, 'center');
  merc(900, 380, 130, g);
  line([[900, 190], [900, 570]], lime, 3);
  label('Mercury: ≈ 1/30 of a degree', 900, 600, on(t, 'a 30th of a degree', 0.6) || ease(t, 2.5, 3.5), 26, on(t, 'a 30th of a degree', 0.6) > 0 ? lime : ink, 'center');
  label('almost perfectly upright', 640, 120, on(t, 'perfectly upright', 0.6) || ease(t, 1.5, 2.5), 34, ink, 'center', 'title');
  label('Sun', 1176, 380, 1, 20, muted, 'right');
  arrow(1176, 410, 1060, 410, '#ffd9a8', 3);
  schematic(ease(t, 0.5, 1.5), 1176, 660);
}
function craterShadow(t: number, g: number) {
  bg(g, 0.3, 60, 55);
  const hz = 400;
  // grazing sunlight from the left horizon
  sunAt(-10, hz - 30, 60, 0.9);
  // terrain profile with a deep crater
  const prof = (x: number) => hz + 30 * Math.sin(x * 0.01) + (x > 420 && x < 980 ? 230 * Math.sin(((x - 420) / 560) * Math.PI) ** 0.8 : 0) - (Math.abs(x - 420) < 40 ? 40 * (1 - Math.abs(x - 420) / 40) : 0) - (Math.abs(x - 980) < 40 ? 40 * (1 - Math.abs(x - 980) / 40) : 0);
  c.fillStyle = grad(0, hz, 0, 340, ['#c46d65', '#63374a', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, H + 40);
  for (let x = -40; x <= W + 40; x += 6) c.lineTo(x, prof(x));
  c.lineTo(W + 40, H + 40);
  c.closePath();
  c.fill();
  // permanent shadow: below the line from the left rim
  const rimY = prof(420);
  c.save();
  c.beginPath();
  for (let x = 420; x <= 980; x += 6) c.lineTo(x, prof(x));
  c.lineTo(980, rimY + 10);
  c.closePath();
  c.clip();
  c.fillStyle = '#0d0a1ef2';
  c.fillRect(380, rimY - 60, 640, 400);
  // ice glints on the floor
  for (let i = 0; i < 40; i++) {
    const x = 560 + hash(i + 600) * 300,
      y = prof(x) - 4 - 6 * hash(i + 601);
    c.globalAlpha = on(t, 'never see direct', 1.5) * (0.5 + 0.5 * Math.sin(g * 3 + i));
    dot(x, y, 2.2, '#e8f4ff');
  }
  c.globalAlpha = 1;
  c.restore();
  // sunbeam skimming over the rim
  line([[0, hz - 30], [1280, rimY - 14]], '#ffd9a8aa', 3);
  label('the Sun skims the horizon', 104, 200, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('crater floor: never in direct sunlight', 700, 690, on(t, 'never see direct', 0.8), 22, ink, 'center');
  label('below −170 °C', 700, 560, on(t, 'minus 170', 0.6), 40, lime, 'center', 'title');
  schematic(ease(t, 0.5, 1.5), 1176, 120, 'schematic, heights exaggerated');
}

// ── 12 Proof under a dark blanket ────────────────────────────────────────
function evidence3(t: number, g: number) {
  bg(g, 0.35, 60, 57);
  framed(P.poleMosaic, 920, 360, 600, 620, 1.12 + 0.012 * t, 0.5, 0.5);
  const cards: [string, string, string][] = [
    ['neutrons', 'hydrogen near the north pole', 'neutron instrument'],
    ['laser', 'bright ice on the coldest floors', 'its laser'],
    ['temperatures', 'where ice can survive', 'a temperature model'],
  ];
  cards.forEach(([h, s, ph], i) => {
    const a = on(t, ph, 0.8),
      y = 190 + i * 150;
    panel(96, y - 54, 500, 116, a);
    label(h, 120, y, a, 30, ink, 'left', 'title');
    label(s, 122, y + 38, a, 20, muted);
    dot(560, y - 8, 10 * a, i === 0 ? lilac : i === 1 ? coral : blush);
  });
  label('three independent tests', 104, 100, ease(t, 0.3, 1.2), 26, ink);
  label('MESSENGER north polar mosaic · NASA/JHUAPL/Carnegie', 1176, 690, ease(t, 0.6, 1.6), 16, muted, 'right');
}
const iceMap = photo('icePsr', 0.42, 0.42, 'water ice (yellow) at Mercury’s north pole · NASA/JHUAPL/Carnegie Inst. Washington/NAIC Arecibo', {
  z: 1.1,
  rate: 0.015,
  over: (t) => {
    panel(90, 120, 560, 190, ease(t, 0.3, 1.2));
    label('water ice', 116, 180, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
    label('20 billion – 1 trillion tonnes', 118, 232, on(t, '20 billion', 0.8), 30, lime);
    label('much of it under a dark, organic-rich layer', 118, 276, on(t, 'dark layer', 0.8), 20, ink);
    // inset: layer cross-section
    const a = on(t, 'dark layer', 0.8);
    if (a > 0) {
      panel(860, 420, 320, 170, a);
      c.save();
      c.globalAlpha = a;
      c.fillStyle = '#2e1d2d';
      c.fillRect(880, 470, 280, 26);
      c.fillStyle = grad(880, 496, 0, 70, ['#e8f4ff', '#a99cf0']);
      c.fillRect(880, 496, 280, 70);
      c.restore();
      label('dark layer, 10–20 cm', 1160, 462, a, 18, ink, 'right');
      label('ice', 900, 540, a, 22, night, 'left', 'title');
      label('schematic', 1160, 608, a, 16, muted, 'right');
    }
  },
});
const prokofiev = photo('prok', 0.4, 0.35, 'Prokofiev crater · MESSENGER, NASA/JHUAPL/Carnegie', {
  z: 1.05,
  rate: 0.02,
  dark: 0.5,
  over: (t, g, pt) => {
    label('2014', 104, 300, ease(t, 0.3, 1.2), 56, ink, 'left', 'title');
    label('the ice, photographed', 106, 350, ease(t, 0.8, 1.7), 26, ink);
    label('lit by light from the crater walls', 106, 390, on(t, 'bouncing off', 0.8), 22, muted);
    const [x, y] = pt(0.4, 0.3);
    ringAt(x, y, 120, on(t, 'prokofiev', 1));
    label('Prokofiev', x + 130, y - 90, on(t, 'prokofiev', 1), 22, ink);
  },
});

// ── 13 The shrinking planet ──────────────────────────────────────────────
const scarpPhoto = photo('beagle', 0.5, 0.5, 'long cliffs (lobate scarps) · MESSENGER, NASA/JHUAPL/Carnegie', {
  z: 1.02,
  rate: 0.02,
  over: (t) => label('lobate scarps', 104, 140, on(t, 'lobate scarps', 0.8), 44, ink, 'left', 'title'),
});
const enterprise = photo('enterprise', 0.42, 0.42, 'Enterprise Rupes · MESSENGER, NASA/JHUAPL/Carnegie', {
  z: 1.12,
  rate: 0.015,
  dark: 0.6,
  over: (t) => {
    label('Enterprise Rupes', 104, 280, ease(t, 0.2, 1), 48, ink, 'left', 'title');
    label('≈ 1,000 km long', 106, 334, on(t, 'a thousand', 0.6), 30, lime);
    label('> 3 km high', 106, 376, on(t, 'three kilometers high', 0.6), 30, lime);
  },
});
function thrustFault(t: number, g: number) {
  bg(g, 0.4, 50, 59);
  const k = ease(t, 0.2, 3.2);
  const y = 430;
  // lower block
  c.fillStyle = grad(0, y, 0, 260, ['#873f40', '#63374a', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, y);
  c.lineTo(640, y);
  c.lineTo(880, H + 40);
  c.lineTo(-40, H + 40);
  c.closePath();
  c.fill();
  // upper block slides up the ramp to the left
  const dx = -170 * k,
    dy = -110 * k;
  c.fillStyle = grad(0, y - 60, 0, 300, ['#c46d65', '#873f40', '#2e1d2d']);
  c.beginPath();
  c.moveTo(640 + dx, y + dy);
  c.quadraticCurveTo(700 + dx, y - 40 + dy, 820 + dx * 0.5, y - 60 + dy * 0.6);
  c.lineTo(W + 40, y - 60);
  c.lineTo(W + 40, H + 40);
  c.lineTo(880 + dx, H + 40 + dy);
  c.closePath();
  c.fill();
  line([[640 + dx, y + dy], [880 + dx, H + 40 + dy]], '#ffd9c9', 2.5);
  arrow(1120, 560, 1000, 560, ink, 3);
  arrow(160, 560, 280, 560, ink, 3);
  label('squeezed', 1120, 600, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('crust shoved up over itself', 640, 160, on(t, 'shoved up', 0.8) || ease(t, 1, 2), 30, ink, 'center', 'title');
  label('a cliff: a lobate scarp', 640 + dx, y + dy - 70, ease(t, 2.2, 3), 22, coral, 'center');
  schematic(ease(t, 0.5, 1.5));
}
function coreShrink(t: number, g: number) {
  bg(g, 0.35, 80, 61);
  const cx = 500,
    cy = 380,
    R = 250 * (1 - 0.06 * on(t, 'slowly cools', 4));
  sphere(cx, cy, R, ['#c46d65', '#873f40', '#63374a', '#2e1d2d']);
  sphere(cx, cy, R * 0.85, ['#fff4d8', '#ffd9a8', '#f0878f', '#873f40']);
  orbitE(cx, cy, 250, 250, '#c9b9dd66', 1.5, [6, 8]);
  label('core: ≈ 85 % of the radius', 820, 260, on(t, '85', 0.6) || ease(t, 1.5, 2.5), 30, on(t, '85', 0.6) > 0 ? lime : ink, 'left', 'title');
  label('as it cools, the planet contracts', 820, 330, on(t, 'slowly cools', 0.8), 24, ink);
  label('dashed: earlier size (exaggerated)', 820, 380, on(t, 'slowly cools', 2), 20, muted);
  schematic(ease(t, 0.5, 1.5));
}
function shrinkRange(t: number, g: number) {
  bg(g, 0.35, 80, 63);
  const x0 = 200,
    x1 = 1080,
    X = (km: number) => mix(x0, x1, km / 8);
  line([[x0, 500], [x1, 500]], '#c9b9dd88', 2);
  for (let k = 0; k <= 8; k++) {
    line([[X(k), 492], [X(k), 508]], '#c9b9dd88', 2);
    label(`${k}`, X(k), 540, 1, 18, muted, 'center');
  }
  label('km of radius lost', x1, 580, 1, 18, muted, 'right');
  const rows: [number, number, string, number][] = [
    [0.8, 3, 'Mariner 10 era estimates', 0.5],
    [0, 7, 'Byrne et al. 2014: up to 7', 2],
    [2.7, 5.6, 'Loveless & Klimczak 2025: 2.7–5.6', 3.5],
  ];
  rows.forEach(([a, b, s, at], i) => {
    const k = ease(t, at, at + 1);
    const y = 220 + i * 90;
    c.save();
    c.globalAlpha = k;
    c.fillStyle = [lilac, coral, blush][i];
    c.fillRect(X(a), y, (X(b) - X(a)) * k, 18);
    c.restore();
    label(s, X(a), y - 12, k, 20, ink);
  });
  label('still argued about', 640, 650, on(t, 'still argue', 0.8), 28, coral, 'center', 'italic');
  label('estimates of how much Mercury has shrunk', 640, 120, ease(t, 0.3, 1.2), 26, ink, 'center');
}

// ── 14 Still shrinking ───────────────────────────────────────────────────
function lowPass(t: number, g: number) {
  bg(g, 0.35, 100, 64);
  // A curved strip of Mercury's surface; MESSENGER's closest passes dip lower and lower.
  const cx = 640,
    cy = 2300,
    R = 1800;
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.clip();
  c.fillStyle = grad(0, cy - R, 0, 260, ['#c46d65', '#873f40', '#2e1d2d']);
  c.fillRect(-40, cy - R - 10, W + 80, 400);
  for (let i = 0; i < 70; i++) {
    const x = hash(i + 800) * W,
      y = cy - Math.sqrt(R * R - (x - cx) ** 2) + 18 + hash(i + 801) * 200,
      r = 3 + 14 * hash(i + 802) ** 2;
    c.globalAlpha = 0.5;
    c.strokeStyle = '#ffd9c9';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.4, 0, 0, tau);
    c.stroke();
  }
  c.restore();
  c.globalAlpha = 1;
  const ground = (x: number) => cy - Math.sqrt(R * R - (x - cx) ** 2);
  const dips = [230, 160, 95, 38];
  dips.forEach((h, i) => {
    const a = ease(t, 0.4 + i * 0.9, 1.2 + i * 0.9);
    if (a <= 0.01) return;
    const last = i === dips.length - 1;
    c.save();
    c.globalAlpha = a * (last ? 1 : 0.45);
    line(path((u) => {
      const x = mix(-40, W + 40, u),
        dx = (x - cx) / 560;
      return [x, ground(x) - h - 220 * dx * dx];
    }, 80), last ? '#ffd9c9' : '#c9b9dd', last ? 3 : 1.6);
    c.restore();
  });
  const k = ease(t, 3.6, 6.5),
    px = mix(160, 640, k);
  probe(px, ground(px) - 38 - 220 * ((px - cx) / 560) ** 2, 1.2, ease(t, 3.4, 4));
  label('near the end: lower than ever', 104, 140, ease(t, 0.3, 1.2), 32, ink, 'left', 'title');
  label('≈ 15 km above the ground', 640, 300, on(t, '15 kilometers', 0.6), 32, lime, 'center', 'title');
  schematic(ease(t, 0.5, 1.5), 1176, 140, 'schematic, heights exaggerated');
}
const youngScarps = photo('young', 0.55, 0.5, 'a small, young scarp (shadowed step) · MESSENGER, NASA/JHUAPL/Carnegie/Smithsonian', {
  z: 1.12,
  rate: 0.02,
  dark: 0.55,
  over: (t) => {
    label('tens of metres high', 104, 280, on(t, 'tens of meters', 0.8) || ease(t, 2, 3), 40, ink, 'left', 'title');
    label('far smaller scarps', 106, 326, ease(t, 0.5, 1.4), 26, ink);
    label('probably < 50 million years old', 106, 376, on(t, '50 million', 0.6), 26, ink);
  },
});
function stillMoving(t: number, g: number) {
  bg(g, 0.35, 70, 65);
  const x0 = 140,
    x1 = 1140,
    y = 400;
  line([[x0, y], [x1, y]], '#c9b9dd88', 3);
  label('4.5 billion years ago', x0, y + 50, 1, 18, muted);
  label('today', x1, y + 50, 1, 18, muted, 'right');
  const z = ease(t, 0.5, 3);
  const w = mix(1000 * (0.05 / 4.5), 260, z);
  c.fillStyle = coral;
  c.fillRect(x1 - w, y - 12, w, 24);
  label('last 50 million years', x1 - w / 2, y - 30, z, 22, coral, 'center');
  label('a surface still moving', 640, 200, ease(t, 0.8, 1.8), 36, ink, 'center', 'title');
  label('like Earth', 640, 250, on(t, 'like earth', 0.6), 26, muted, 'center', 'italic');
  label('timeline, zoomed', 1176, 660, ease(t, 0.5, 1.5), 16, muted, 'right');
}
const impact = photo('impact', 0.5, 0.5, 'MESSENGER’s final target region · NASA/JHUAPL/Carnegie', {
  z: 1.05,
  rate: 0.015,
  dark: 0.55,
  over: (t) => {
    label('30 Apr 2015', 104, 260, ease(t, 0.3, 1.2), 52, ink, 'left', 'title');
    label('out of fuel', 106, 310, on(t, 'out of fuel', 0.8), 26, ink);
    label('≈ 14,000 km/h', 106, 380, on(t, '14000', 0.6), 40, lime, 'left', 'title');
    label('a crater of its own', 106, 430, on(t, 'crater of its own', 0.8), 24, coral, 'left', 'italic');
  },
});

// ── 15 Three questions left behind (mid-point re-hook) ─────────────────────
const QS: [string, string][] = [
  ['why a magnetic field, shifted north?', 'magnetic field'],
  ['how much ice, and from where?', 'how much ice'],
  ['how much still shrinking?', 'still shrinking'],
];
/** The three questions; those asked before this shot (index < shown) stay on screen. */
function questions(t: number, shown = 0) {
  QS.forEach(([s, ph], i) => {
    const a = i < shown ? 1 : on(t, ph, 0.8);
    label(`${i + 1}`, 110, 470 + i * 52, a, 30, coral, 'left', 'title');
    label(s, 150, 470 + i * 52, a, 24, ink);
  });
}
const poleMcam = photo('mcamPole', 0.5, 0.45, 'Mercury’s north pole, BepiColombo M-CAM 1, 8 Jan 2025 · ESA/BepiColombo/MTM, CC BY-SA 3.0 IGO', {
  z: 1.05,
  rate: 0.02,
  dark: 0.5,
  over: (t) => {
    label('three questions', 104, 200, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
    questions(t);
  },
});
function offsetField(t: number, g: number) {
  bg(g, 0.3, 90, 67);
  const mx = 640,
    my = 400,
    r = 160,
    off = 0.2 * r * ease(t, 0.3, 1.8);
  dipoleLines(mx, my, r, 1, off);
  merc(mx, my, r, g);
  line([[mx - r - 40, my], [mx + r + 40, my]], '#c9b9dd66', 1.5);
  dot(mx, my - off, 8, coral);
  lensGlow(mx, my - off, 40, coral, 0.6);
  line([[mx + r + 20, my], [mx + r + 20, my - off]], ink, 2);
  label('≈ 480 km north', mx + r + 40, my - off / 2 + 8, on(t, '480', 0.6) || ease(t, 1.5, 2.5), 30, lime, 'left', 'title');
  label('the field’s centre', mx - r - 50, my - off, ease(t, 0.8, 1.6), 20, coral, 'right');
  schematic(ease(t, 0.5, 1.5));
}
const iceShadows = photo('icePsr', 0.62, 0.4, 'polar shadows holding ice (yellow) · NASA/JHUAPL/Carnegie/NAIC Arecibo', {
  z: 1.35,
  rate: 0.02,
  dark: 0.6,
  over: (t) => {
    label('three questions', 104, 200, 1, 44, ink, 'left', 'title');
    questions(t, 1);
  },
});
const bepiTest = photo('bepiStack2', 0.5, 0.5, 'BepiColombo stacked at ESA’s test centre, July 2017 · ESA, CC BY-SA 3.0 IGO', {
  z: 1.02,
  rate: 0.015,
  dark: 0.55,
  over: (t) => {
    label('go back', 104, 280, ease(t, 0.3, 1.2), 52, ink, 'left', 'title');
    label('sharper instruments', 106, 330, on(t, 'sharper', 0.8), 26, ink);
    label('two spacecraft, not one', 106, 370, on(t, 'two spacecraft', 0.8), 26, ink);
  },
});
function callback(t: number, g: number) {
  bg(g, 0.4, 80, 69);
  framed(P.crescent, 860, 360, 640, 640, 1.04 + 0.02 * t, 0.6, 0.5);
  label('the hardest trip', 104, 300, ease(t, 0.3, 1.2), 48, ink, 'left', 'title');
  label('to any planet,', 106, 350, ease(t, 0.6, 1.5), 28, ink);
  label('all over again', 106, 392, ease(t, 0.9, 1.8), 28, coral, 'left', 'italic');
  label('Mercury crescent · MESSENGER, NASA/JHUAPL/Carnegie', 104, 636, ease(t, 0.6, 1.6), 16, muted);
}

// ── 17 Four machines in one ──────────────────────────────────────────────
const bepiLaunch = photo('bepiLaunch', 0.5, 0.42, 'the full stack in ESA’s acoustic test chamber, 2017 · ESA, CC BY-SA 3.0 IGO', {
  z: 1.0,
  rate: 0.015,
  dark: 0.6,
  over: (t) => {
    label('BepiColombo', 104, 280, ease(t, 0.3, 1.2), 56, ink, 'left', 'title');
    label('20 Oct 2018 · Ariane 5', 106, 330, ease(t, 0.8, 1.7), 26, ink);
    label('named after the mathematician', 106, 372, ease(t, 1.2, 2.1), 20, muted);
  },
});
function stackExplode(t: number, g: number) {
  bg(g, 0.35, 90, 71);
  const parts: [string, string, string, string][] = [
    ['Mercury Planetary Orbiter', 'ESA · surface and interior', 'planetary orbiter', '#c46d65'],
    ['Mio', 'JAXA · magnetic field', 'japans mio', '#b073c4'],
    ['sunshield', 'kept Mio cool', 'a sun shield', '#e9e2d6'],
    ['transfer module', 'electric engines: the driving', 'a transfer module', '#6d5fc4'],
  ];
  const sep = ease(t, phraseAt('stack of four') - 0.2, phraseAt('stack of four') + 2);
  // the stack, vertical, then pulled apart
  const order = [3, 0, 2, 1];
  order.forEach((pi, i) => {
    const [name, role, ph, col] = parts[pi];
    const y = mix(200 + i * 70, 140 + i * 140, sep),
      x = mix(420, 380, sep);
    const a = on(t, ph, 0.8);
    c.save();
    c.fillStyle = grad(x - 80, y - 30, 160, 60, [col, '#2e1d2d']);
    c.beginPath();
    if (pi === 1) {
      // Mio: an octagonal prism
      for (let k = 0; k < 8; k++) c.lineTo(x + 70 * Math.cos((k / 8) * tau), y + 26 * Math.sin((k / 8) * tau));
    } else c.roundRect(x - 80, y - 28, 160, 56, 8);
    c.closePath();
    c.fill();
    c.restore();
    if (pi === 3) {
      for (const s of [-1, 1]) {
        c.fillStyle = grad(x, y, s * 240, 0, ['#3b3c9a', '#6d5fc4']);
        c.fillRect(s > 0 ? x + 84 : x - 84 - 220, y - 10, 220, 20);
      }
    }
    label(name, 760, y - 4, a, 26, ink, 'left', 'title');
    label(role, 762, y + 26, a, 18, muted);
    if (a > 0) line([[x + 90, y], [740, y]], `rgba(201,185,221,${0.5 * a})`, 1.5);
  });
  schematic(ease(t, 0.5, 1.5), 1176, 680);
}
const stackPhoto = photo('bepiStack', 0.5, 0.45, 'the stack, more than 6 m tall, at ESA’s test centre, 2017 · ESA, CC BY-SA 3.0 IGO', {
  z: 1.12,
  rate: 0.02,
  dark: 0.55,
  over: (t) => {
    label('4,100 kg', 104, 300, on(t, '4100', 0.6) || ease(t, 0.3, 1.2), 52, lime, 'left', 'title');
    label('at launch', 106, 346, ease(t, 0.6, 1.5), 24, ink);
    label('solar wings ≈ 30 m across', 106, 400, on(t, '30 meters', 0.6), 26, ink);
  },
});

// ── 18 An engine like a breath ───────────────────────────────────────────
function ionThruster(t: number, g: number) {
  bg(g, 0.3, 60, 73);
  // a thruster head-on from the side: grid, blue plume
  const x = 360,
    y = 380;
  c.fillStyle = grad(x - 160, y - 120, 160, 240, ['#e9e2d6', '#6d5fc4', '#16132e']);
  c.beginPath();
  c.roundRect(x - 200, y - 110, 200, 220, 18);
  c.fill();
  for (let i = -4; i <= 4; i++) line([[x, y + i * 22], [x + 6, y + i * 22]], '#c9b9dd', 2);
  const plume = ease(t, 0.3, 1.2);
  c.save();
  c.globalAlpha = plume;
  const pg = c.createLinearGradient(x, 0, x + 800, 0);
  pg.addColorStop(0, '#a6b8ffdd');
  pg.addColorStop(1, '#6d5fc400');
  c.fillStyle = pg;
  c.beginPath();
  c.moveTo(x, y - 100);
  c.lineTo(x + 800, y - 220);
  c.lineTo(x + 800, y + 220);
  c.lineTo(x, y + 100);
  c.closePath();
  c.fill();
  for (let i = 0; i < 70; i++) {
    const u = (t * 1.6 + hash(i + 700)) % 1,
      yy = y + (hash(i + 701) - 0.5) * 200 * (1 + u);
    dot(x + 20 + u * 760, yy, 2.4, '#e8f0ff');
  }
  c.restore();
  label('ion thrusters', 104, 140, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('charged xenon gas', 720, 230, on(t, 'xenon', 0.8), 24, ink);
  label('≈ 50 km/s', 720, 290, on(t, '50 kilometers', 0.6), 40, lime, 'left', 'title');
  label('exhaust speed', 722, 326, on(t, '50 kilometers', 0.8), 20, muted);
  schematic(ease(t, 0.5, 1.5), 1176, 660);
}
function coins(t: number, g: number) {
  bg(g, 0.35, 70, 75);
  // three coins dropping onto a palm-like plate
  const plateY = 470;
  c.fillStyle = grad(380, plateY, 520, 60, ['#c46d65', '#63374a']);
  c.beginPath();
  c.ellipse(640, plateY + 20, 300, 50, 0, 0, tau);
  c.fill();
  for (let i = 0; i < 3; i++) {
    const land = ease(t, 0.5 + i * 0.5, 1.1 + i * 0.5);
    const y = mix(120, plateY - 6 - i * 16, land);
    c.fillStyle = grad(560, y - 20, 160, 40, ['#fff4d8', '#ffd9a8', '#c46d65']);
    c.beginPath();
    c.ellipse(640, y, 80, 22, 0, 0, tau);
    c.fill();
    c.strokeStyle = '#873f40';
    c.lineWidth = 2;
    c.stroke();
  }
  label('≈ 250 millinewtons', 640, 140, on(t, '250', 0.6) || ease(t, 0.3, 1), 44, lime, 'center', 'title');
  label('the weight of three coins in your hand', 640, 620, on(t, 'three coins', 0.8), 26, ink, 'center');
  label('sounds useless', 1100, 300, on(t, 'sounds useless', 0.6), 26, coral, 'right', 'italic');
}
function pushAdds(t: number, g: number) {
  bg(g, 0.35, 70, 77);
  const x0 = 160,
    y0 = 560,
    w = 920,
    h = 380;
  line([[x0, y0], [x0 + w, y0]], '#c9b9dd88', 2);
  line([[x0, y0], [x0, y0 - h]], '#c9b9dd88', 2);
  label('months of thrusting', x0 + w, y0 + 40, 1, 18, muted, 'right');
  label('speed change', x0, y0 - h - 20, 1, 18, muted);
  const k = ease(t, 0.3, 6);
  line(path((u) => [x0 + w * u * k, y0 - h * u * k * 0.95], 60), coral, 4);
  line(path((u) => [x0 + w * u, y0 - 18 - 0 * u], 10).slice(0, 2), '#c9b9dd00', 1);
  label('a gentle push that hardly stops adds up', 640, 120, on(t, 'gentle push', 0.8) || ease(t, 1, 2), 28, ink, 'center', 'title');
  schematic(ease(t, 0.5, 1.5), 1176, 660, 'schematic');
}
function efficiency(t: number, g: number) {
  bg(g, 0.35, 70, 79);
  const bars: [string, number, string][] = [
    ['chemical rocket', 1, lilac],
    ['ion thruster', 15, coral],
  ];
  bars.forEach(([s, v, col], i) => {
    const y = 300 + i * 140,
      k = ease(t, 0.3 + i * 0.6, 1.5 + i * 0.6);
    c.fillStyle = col;
    c.fillRect(380, y, (v / 15) * 720 * k, 50);
    label(s, 360, y + 34, 1, 24, ink, 'right');
  });
  label('15 ×', 1100, 520, on(t, '15 times', 0.6), 48, lime, 'right', 'title');
  label('more efficient, per kilogram of propellant', 640, 160, ease(t, 0.3, 1.2), 28, ink, 'center');
  label('they did the braking the flybys could not', 640, 650, on(t, 'did the braking', 0.8), 24, ink, 'center');
}

// ── 19 Nine flybys ───────────────────────────────────────────────────────
const earthFlyby = photo('mcamEarth', 0.5, 0.5, 'Earth from BepiColombo’s monitoring camera, 10 Apr 2020 · ESA/BepiColombo/MTM, CC BY-SA 3.0 IGO', {
  z: 1.05,
  rate: 0.02,
  dark: 0.5,
  over: (t) => {
    label('the long fall inward', 104, 280, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
    label('Earth flyby, 10 Apr 2020', 106, 330, on(t, 'earth in april', 0.6), 26, ink);
  },
});
const STEPS_B: [string, string, string][] = [
  ['earth', 'Earth', 'Apr 2020'],
  ['venus', 'Venus', 'Oct 2020'],
  ['venus', 'Venus', 'Aug 2021'],
  ['mercury', 'Mercury', 'Oct 2021'],
  ['mercury', 'Mercury', 'Jun 2022'],
  ['mercury', 'Mercury', 'Jun 2023'],
  ['mercury', 'Mercury', 'Sep 2024'],
  ['mercury', 'Mercury', 'Dec 2024'],
  ['mercury', 'Mercury', 'Jan 2025'],
];
function flybyStair(t: number, g: number) {
  bg(g, 0.4, 70, 81);
  stair(t, g, STEPS_B, [null, 'venus in october', 'august 2021', 'october 2021', 'june 2022', 'june 2023', 'september and december', 'september and december', 'finally january'], 80, 150, 124, 44, 0.2);
  label('9 flybys', 1176, 140, ease(t, 0.3, 1.2), 48, ink, 'right', 'title');
  label('1 Earth · 2 Venus · 6 Mercury', 1176, 186, on(t, 'six times', 0.8), 22, ink, 'right');
  label('MESSENGER needed 6', 1176, 222, ease(t, 1, 2), 18, muted, 'right');
  sunAt(1240, 720, 46, 0.8);
  schematic(ease(t, 0.5, 1.5), 1176, 690);
}
function orbitsMerge(t: number, g: number) {
  bg(g, 0.35, 90, 83);
  const ox = 640,
    oy = 380;
  sunAt(ox, oy, 28);
  orbitE(ox, oy, 200, 170, '#f0878f88', 2.5);
  const k = ease(t, 0.3, 7);
  for (let i = 0; i < 6; i++) {
    const s = mix(1.9, 1.04, (i / 5) * k);
    orbitE(ox, oy, 200 * s, 170 * s * mix(0.8, 1, k), `rgba(169,156,240,${0.15 + 0.15 * (i / 5)})`, 1.5);
  }
  const a = g * 0.35;
  const s = mix(1.9, 1.04, k);
  merc(ox + 200 * Math.cos(a), oy + 170 * Math.sin(a), 16, g);
  bepi(ox + 200 * s * Math.cos(a - 0.25 * (1 - k)), oy + 170 * s * Math.sin(a - 0.25 * (1 - k)), 0.25, a);
  label('each pass: an orbit closer to Mercury’s', 640, 110, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
  label('until they travel almost side by side', 640, 660, on(t, 'side by side', 0.8), 24, ink, 'center');
  schematic(ease(t, 0.5, 1.5), 1176, 660);
}

// ── 20 Eyes on the way past ──────────────────────────────────────────────
function mcamCams(t: number, g: number) {
  bg(g, 0.35, 90, 85);
  bepi(560, 380, 2.6, 0, 1, 1.1);
  const cams: [number, number, string][] = [
    [600, 250, 'M-CAM 1'],
    [520, 480, 'M-CAM 2'],
    [640, 470, 'M-CAM 3'],
  ];
  cams.forEach(([x, y, s], i) => {
    const a = on(t, 'three small', 0.6 + i * 0.3);
    ringAt(x, y, 18, a, coral, 2.5);
    label(s, x + 30, y + 6, a, 18, ink);
  });
  label('science cameras: hidden inside', 900, 220, ease(t, 0.3, 1.2), 24, ink);
  label('three monitoring cameras', 900, 280, on(t, 'monitoring cameras', 0.8), 24, ink);
  label('built to check antennas and booms', 900, 316, on(t, 'antennas and booms', 0.8), 20, muted);
  label('they became its eyes', 900, 400, on(t, 'became its eyes', 0.8), 28, coral, 'left', 'italic');
  schematic(ease(t, 0.5, 1.5), 1176, 660);
}
const mcam1 = side('mcam1', { x: 860, w: 620, h: 620, z: 1.0, rate: 0.008 }, (t) => {
  label('1 Oct 2021', 104, 260, ease(t, 0.3, 1.2), 52, ink, 'left', 'title');
  label('first Mercury flyby', 106, 310, ease(t, 0.6, 1.5), 26, ink);
  label('seen from a few thousand km', 106, 352, ease(t, 0.9, 1.8), 22, muted);
  label('spacecraft parts in the foreground', 106, 430, on(t, 'foreground', 0.8), 22, ink);
}, 'monitoring camera 2, 1–2 Oct 2021 · ESA/BepiColombo/MTM, CC BY-SA 3.0 IGO')
const mcamPole = photo('mcamPole', 0.48, 0.42, 'north pole, sixth flyby, 8 Jan 2025, M-CAM 1 · ESA/BepiColombo/MTM, CC BY-SA 3.0 IGO', {
  z: 1.2,
  rate: 0.025,
  over: (t, g, pt) => {
    label('8 Jan 2025', 104, 140, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
    label('craters that never see the Sun', 106, 184, on(t, 'never see the sun', 0.8), 22, ink);
    const names: [string, number, number][] = [
      ['prokofiev', 0, 0],
      ['kandinsky', 0, 0],
      ['tolkien', 0, 0],
      ['gordimer', 0, 0],
    ];
    names.forEach(([n], i) => label(n[0].toUpperCase() + n.slice(1), 1176, 460 + i * 40, on(t, n, 0.6), 24, ink, 'right'));
    void pt;
  },
});

// ── 21 The engine that faltered ──────────────────────────────────────────
function powerDrop(t: number, g: number) {
  bg(g, 0.4, 70, 87);
  const fr = 1 - 0.65 * ease(t, phraseAt('suddenly lost') - 0.2, phraseAt('suddenly lost') + 0.8);
  gauge(400, 400, 170, fr, coral);
  label('thrust', 400, 420, 1, 26, ink, 'center', 'title');
  label('26 Apr 2024', 104, 140, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
  label('power lost as a manoeuvre began', 106, 186, on(t, 'lost power', 0.8), 22, ink);
  label('unexpected currents between', 760, 320, on(t, 'unexpected electrical', 0.8), 24, ink);
  label('a solar wing and the power unit', 760, 356, on(t, 'unexpected electrical', 1), 24, ink);
  // a flicker of sparks along a wire
  const sp = on(t, 'unexpected electrical', 1);
  line([[760, 420], [1160, 420]], '#c9b9dd66', 3);
  for (let i = 0; i < 6; i++) {
    const x = 760 + ((g * 160 + i * 70) % 400);
    c.globalAlpha = sp * (0.5 + 0.5 * Math.sin(g * 20 + i));
    dot(x, 420, 4, '#ffd9a8');
  }
  c.globalAlpha = 1;
}
function thrust90(t: number, g: number) {
  bg(g, 0.4, 70, 89);
  const fr = mix(0.35, 0.9, ease(t, 0.2, 1.6));
  gauge(400, 400, 170, fr, coral);
  label('≈ 90 %', 400, 420, ease(t, 0.3, 1.2), 44, lime, 'center', 'title');
  // minimum needed line
  const minA = Math.PI * (0.75 + 1.5 * 0.95);
  line([[400 + 140 * Math.cos(minA), 400 + 140 * Math.sin(minA)], [400 + 200 * Math.cos(minA), 400 + 200 * Math.sin(minA)]], ink, 4);
  label('minimum to arrive Dec 2025', 760, 320, on(t, 'below the minimum', 0.8), 26, ink);
  label('not enough', 760, 370, on(t, 'below the minimum', 1), 30, coral, 'left', 'italic');
}
const flyby4 = photo('mcam4c', 0.3, 0.4, 'closest view, fourth Mercury flyby, 4 Sep 2024 · ESA/BepiColombo/MTM, CC BY-SA 3.0 IGO', {
  z: 1.15,
  rate: 0.02,
  dark: 0.55,
  over: (t) => {
    label('another clever orbit', 104, 260, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
    label('flyby 4: 35 km closer', 106, 310, on(t, '35 kilometers', 0.6), 28, ink);
    label('165 km up', 106, 360, on(t, '165', 0.6), 40, lime, 'left', 'title');
    label('the closest pass of all', 106, 400, on(t, '165', 1), 20, muted);
  },
});
function delayBar(t: number, g: number) {
  bg(g, 0.4, 70, 91);
  const x0 = 160,
    x1 = 1120,
    X = (y: number) => mix(x0, x1, (y - 2025) / 2);
  line([[x0, 400], [x1, 400]], '#c9b9dd88', 2);
  for (const y of [2025, 2026, 2027]) label(`${y}`, X(y), 450, 1, 20, muted, 'center');
  const k = ease(t, 0.2, 1.2);
  dot(X(2025.95), 400, 12, '#c9b9dd');
  label('planned: Dec 2025', X(2025.95), 360, 1, 20, muted, 'center');
  const xs = mix(X(2025.95), X(2026.89), k);
  dot(xs, 400, 14, coral);
  lensGlow(xs, 400, 40, coral, 0.6);
  label('arrival: Nov 2026', X(2026.89), 520, k, 24, coral, 'center');
  label('the price: almost a year', 640, 200, ease(t, 0.3, 1.2), 40, ink, 'center', 'title');
}

// ── 22 Caught, gently ────────────────────────────────────────────────────
function blueGlow(t: number, g: number) {
  bg(g, 0.3, 90, 93);
  const off = 1 - ease(t, 2, 3.5);
  bepi(560, 380, 2.2, 0, 1, 1.2);
  c.save();
  c.globalAlpha = off;
  const pg = c.createLinearGradient(560, 470, 560, 720);
  pg.addColorStop(0, '#a6b8ffcc');
  pg.addColorStop(1, '#6d5fc400');
  c.fillStyle = pg;
  c.beginPath();
  c.moveTo(540, 470);
  c.lineTo(500, 740);
  c.lineTo(620, 740);
  c.lineTo(580, 470);
  c.closePath();
  c.fill();
  c.restore();
  label('15 Jun 2026', 860, 300, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
  label('engines off for good', 862, 346, ease(t, 0.8, 1.7), 24, ink);
  label('3 Sep 2026: transfer module cast away', 862, 420, on(t, 'transfer module', 0.8), 22, ink);
  schematic(ease(t, 0.5, 1.5), 1176, 660);
}
function capture(t: number, g: number) {
  bg(g, 0.35, 100, 95);
  const mx = 640,
    my = 380;
  // Mercury's region of influence
  orbitE(mx, my, 330, 250, '#a99cf044', 2, [8, 10]);
  merc(mx, my, 70, g);
  const k = lim((t - 0.3) / 12, 0, 1);
  // a slow drift that curls into loose loops
  const pts = path((s) => {
    const a = -2.6 + s * 9,
      r = mix(560, 200, Math.min(1, s * 1.6)) * (1 + 0.25 * Math.sin(s * 9));
    return [mx + r * Math.cos(a), my + r * 0.75 * Math.sin(a)];
  }, 300);
  line(pts.slice(0, Math.floor(300 * k) + 1), '#ffd9c9cc', 2.2);
  const p = pts[Math.floor(300 * k)];
  bepi(p[0], p[1], 0.3, 0);
  panel(880, 120, 310, 120);
  label('speed relative to Mercury', 900, 156, 1, 18, muted);
  label('almost Mercury’s own pace', 900, 206, on(t, 'own pace', 0.8), 22, ink);
  label('no desperate braking burn', 640, 640, on(t, 'desperate braking', 0.8), 24, ink, 'center');
  label('captured, for several orbits', 640, 680, on(t, 'captured it', 0.8), 22, coral, 'center', 'italic');
  label('never done at another planet', 104, 140, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1.5), 1176, 280, 'schematic path');
}

function moonCompare(t: number, g: number) {
  bg(g, 0.35, 100, 96);
  globe('earth', 300, 400, 120, { lon: g * 0.2 });
  globe('moon', 640, 300, 50, { lon: 0.3 });
  const k = (t * 0.08) % 1;
  const pts = path((u) => [mix(420, 600, u) + 40 * Math.sin(u * 9), mix(440, 330, u) + 30 * Math.cos(u * 7)], 120);
  line(pts, '#c9b9dd66', 1.5, );
  const p = pts[Math.floor(119 * k)];
  probe(p[0], p[1], 0.8);
  label('before: only missions to the Moon', 300, 600, on(t, 'missions to the moon', 0.8) || ease(t, 3, 4), 24, ink, 'center');
  merc(1000, 400, 110, g);
  bepi(1000 + 190 * Math.cos(g * 0.2), 400 + 120 * Math.sin(g * 0.2), 0.25, 0);
  orbitE(1000, 400, 190, 120, '#ffd9c988', 1.6, [6, 8]);
  label('BepiColombo: the first at a planet', 1000, 600, ease(t, 0.6, 1.6), 24, coral, 'center');
  label('weak stability capture', 640, 140, on(t, 'weak stability', 0.8) || ease(t, 0.3, 1.2), 36, ink, 'center', 'title');
  schematic(ease(t, 0.5, 1.5), 1176, 680);
}

// ── 23 The burn that stopped early ───────────────────────────────────────
/** The orbit-insertion burn: an arc of thrust along the path past Mercury. */
function burnArc(g: number, fr: number, firing: boolean) {
  const mx = 480,
    my = 400;
  merc(mx, my, 100, g);
  orbitE(mx + 150, my, 430, 270, '#a99cf044', 1.5, [8, 10]);
  c.save();
  c.lineWidth = 10;
  c.lineCap = 'round';
  c.strokeStyle = '#c9b9dd33';
  c.beginPath();
  c.arc(mx, my, 170, Math.PI * 0.75, Math.PI * 1.55);
  c.stroke();
  c.strokeStyle = coral;
  c.beginPath();
  c.arc(mx, my, 170, Math.PI * 0.75, Math.PI * (0.75 + 0.8 * fr));
  c.stroke();
  c.restore();
  const a = Math.PI * (0.75 + 0.8 * fr),
    x = mx + 170 * Math.cos(a),
    y = my + 170 * Math.sin(a);
  bepi(x, y, 0.32, a + Math.PI / 2);
  if (firing) lensGlow(x, y, 50, '#a6b8ff', 0.6 + 0.2 * Math.sin(g * 9));
}
function insertionBurn(t: number, g: number) {
  bg(g, 0.35, 100, 97);
  burnArc(g, 0.77 * ease(t, phraseAt('fired its own'), phraseAt('fired its own') + 10), t > phraseAt('fired its own'));
  label('to make the capture permanent', 104, 140, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('21 Nov 2026, from 18:24 UTC', 820, 300, on(t, 'on the 21st', 0.8), 26, ink);
  label('≈ 635 km above the surface', 820, 344, on(t, '635', 0.6), 28, lime);
  label('the planetary orbiter fires its thrusters', 820, 400, on(t, 'fired its own', 0.8), 20, muted);
  schematic(ease(t, 0.5, 1.5), 1176, 680, 'schematic path');
}
function burnStop(t: number, g: number) {
  bg(g, 0.35, 100, 98);
  burnArc(g, 0.77, false);
  panel(800, 120, 400, 150, ease(t, 0.2, 1));
  label('planned change in speed', 820, 156, ease(t, 0.2, 1), 18, muted);
  c.save();
  c.globalAlpha = ease(t, 0.2, 1);
  c.fillStyle = '#c9b9dd33';
  c.fillRect(820, 172, 360, 18);
  c.fillStyle = coral;
  c.fillRect(820, 172, 360 * 0.77 * ease(t, 0.4, 1.8), 18);
  c.restore();
  label('ended early at ≈ 77 %', 820, 236, on(t, '77', 0.6) || ease(t, 2, 3), 30, lime, 'left', 'title');
  const sm = on(t, 'safe mode', 0.6);
  label('SAFE MODE', 820, 360, sm * (0.6 + 0.4 * Math.sin(g * 6)), 30, coral, 'left', 'caps');
  label('cause: software for attitude guidance', 822, 404, on(t, 'software problem', 0.8), 20, ink);
  label('but it was enough', 820, 520, on(t, 'but it was enough', 0.8), 30, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1.5), 1176, 680, 'schematic path');
}
function orbit75(t: number, g: number) {
  bg(g, 0.35, 100, 99);
  const mx = 420,
    my = 380;
  merc(mx, my, 60, g);
  orbitE(mx + 250, my, 330, 150, '#c9b9dd66', 2, [6, 8]);
  orbitE(mx + 330, my, 420, 190, coral, 3);
  const a = g * 0.5;
  bepi(mx + 330 + 420 * Math.cos(a), my + 190 * Math.sin(a), 0.25, a);
  label('in orbit', 104, 140, ease(t, 0.3, 1.2), 52, ink, 'left', 'title');
  label('75 h per loop', 900, 560, on(t, '75 hours', 0.6) || ease(t, 2, 3), 36, lime, 'left', 'title');
  label('instead of 58 h', 902, 600, on(t, 'instead of 58', 0.6), 24, ink);
  label('later burns reworked', 902, 640, on(t, 'reworked', 0.6), 20, muted);
  schematic(ease(t, 0.5, 1.5), 1176, 120, 'schematic orbits');
}

// ── 24 Two orbiters at Mercury (payoff) ──────────────────────────────────
function separation(t: number, g: number) {
  bg(g, 0.35, 90, 101);
  const k = ease(t, phraseAt('split in two') - 0.2, phraseAt('split in two') + 3);
  merc(1060, 560, 180, g);
  const x = 460,
    y = 320;
  // MPO stays, Mio (with its sunshield) drifts away
  c.fillStyle = grad(x - 60, y - 30, 120, 60, ['#ffd9c9', '#c46d65', '#63374a']);
  c.fillRect(x - 60, y - 26, 120, 52);
  c.save();
  c.translate(x + 0 * k, y + 70 + 120 * k);
  c.rotate(0.3 * k);
  c.fillStyle = grad(-60, -26, 120, 52, ['#e9e2d6', '#b073c4', '#3b3c9a']);
  c.beginPath();
  for (let i = 0; i < 8; i++) c.lineTo(60 * Math.cos((i / 8) * tau), 22 * Math.sin((i / 8) * tau));
  c.closePath();
  c.fill();
  c.restore();
  label('Mercury Planetary Orbiter', x, y - 50, 1, 20, ink, 'center');
  label('Mio', x + 90, y + 90 + 120 * k, k, 22, ink, 'left', 'title');
  label('9 Dec 2026', 104, 140, ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
  label('≈ 9,000 km above Mercury', 106, 186, on(t, '9000', 0.6), 26, lime);
  label('first signal: Usuda, Japan', 106, 600, on(t, 'first signal', 0.8), 22, ink);
  schematic(ease(t, 0.5, 1.5), 1176, 680);
}
const twoAtOnce = photo('mcamPole', 0.25, 0.6, 'Mercury from BepiColombo’s monitoring camera 1, 8 Jan 2025 · ESA/BepiColombo/MTM, CC BY-SA 3.0 IGO', {
  z: 1.25,
  rate: 0.02,
  dark: 0.45,
  over: (t) => {
    label('two spacecraft', 104, 280, ease(t, 0.3, 1.2), 52, ink, 'left', 'title');
    label('orbiting Mercury at once', 106, 330, ease(t, 0.6, 1.5), 28, ink);
    label('a first', 106, 376, ease(t, 1, 2), 24, coral, 'left', 'italic');
  },
});
const simbio = photo('simbio', 0.74, 0.62, 'first SIMBIO-SYS image, 18 Oct 2026 · ESA & JAXA/BepiColombo/SIMBIO-SYS, CC BY-SA 3.0 IGO', {
  z: 1.3,
  rate: 0.014,
  over: (t) => {
    label('as BepiColombo sees it', 104, 120, on(t, 'this is mercury', 0.8), 34, ink, 'left', 'title');
  },
});

// ── 25 What Bepi will test ───────────────────────────────────────────────
const payoffWide = photo('rach', 0.5, 0.5, 'Rachmaninoff basin, enhanced colour · MESSENGER, NASA/JHUAPL/Carnegie', {
  z: 1.04,
  rate: 0.02,
  over: (t) => label('the coming months', 104, 120, ease(t, 0.3, 1.2), 34, ink, 'left', 'title'),
});
const payoffHollows = photo('hollows', 0.35, 0.6, 'bright hollows, enhanced colour · MESSENGER, NASA/JHUAPL/Carnegie/Smithsonian', {
  z: 1.0,
  rate: 0.02,
  over: (t) => label('Mio: out to more than 11,000 km', 104, 120, ease(t, 0.3, 1.2), 30, ink, 'left', 'title'),
});
function workOrbits(t: number, g: number) {
  bg(g, 0.35, 90, 103);
  const mx = 420,
    my = 380,
    R = 80;
  merc(mx, my, R, g);
  // Mio: 590 × 11,640 km; MPO: 480 × 1,500 km (scaled: Mercury radius 2,440 km)
  const sc = R / 2440;
  const mio = { rp: 2440 + 590, ra: 2440 + 11640 },
    mpo = { rp: 2440 + 480, ra: 2440 + 1500 };
  const ell = (o: { rp: number; ra: number }) => {
    const a = ((o.rp + o.ra) / 2) * sc,
      e = (o.ra - o.rp) / (o.ra + o.rp),
      b = a * Math.sqrt(1 - e * e);
    return { a, b, cx: mx + a * e };
  };
  const m = ell(mio),
    p = ell(mpo);
  c.save();
  c.translate(m.cx, my);
  orbitE(0, 0, m.a, m.b, '#b073c4cc', 2.5);
  c.restore();
  c.save();
  c.translate(mx, my);
  c.rotate(Math.PI / 2);
  orbitE((p.cx - mx), 0, p.a, p.b, coral, 2.5);
  c.restore();
  const am = g * 0.15;
  dot(m.cx + m.a * Math.cos(am), my + m.b * Math.sin(am), 7, '#e9e2d6');
  label('Mio: 590 × 11,640 km, 9.3 h', 760, 200, on(t, '11000', 0.6) || ease(t, 0.5, 1.5), 24, '#e9cbf0');
  label('Planetary Orbiter: 480 × 1,500 km', 760, 520, on(t, '480', 0.6), 24, coral);
  label('one loop every 2.3 hours', 762, 556, on(t, 'once every', 0.6), 22, lime);
  label('science from April 2027', 760, 640, on(t, 'science begins', 0.6), 24, ink);
  schematic(ease(t, 0.5, 1.5), 1176, 120, 'planned orbits, to scale');
}
function twoPoints(t: number, g: number) {
  bg(g, 0.3, 80, 105);
  const mx = 780,
    my = 380;
  windParticles(t, (y) => 560 + ((y - my) / 300) ** 2 * 240, 0.8);
  dipoleLines(mx, my, 90, 0.9, 18);
  merc(mx, my, 90, g);
  const a1 = g * 0.6,
    a2 = g * 0.2;
  const p1 = [mx + 130 * Math.cos(a1), my + 130 * Math.sin(a1)],
    p2 = [mx + 300 * Math.cos(a2), my + 200 * Math.sin(a2)];
  dot(p1[0], p1[1], 7, coral);
  dot(p2[0], p2[1], 7, '#e9cbf0');
  line([p1, p2], '#ffffff55', 1.5);
  label('two places at once', 104, 140, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('what Mercury makes vs what the Sun is doing', 106, 186, on(t, 'what mercury makes', 0.8), 22, ink);
  schematic(ease(t, 0.5, 1.5), 1176, 660);
}
function laserMap(t: number, g: number) {
  bg(g, 0.3, 60, 107);
  // terrain strip with a scarp and a crater, scanned by a laser from above
  const base = 520;
  const prof = (x: number) => base - (x > 360 ? 60 : 0) * clamp((x - 360) / 30) + (x > 760 && x < 1040 ? 90 * Math.sin(((x - 760) / 280) * Math.PI) : 0);
  c.fillStyle = grad(0, base - 80, 0, 300, ['#c46d65', '#63374a', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, H + 40);
  for (let x = -40; x <= W + 40; x += 6) c.lineTo(x, prof(x));
  c.lineTo(W + 40, H + 40);
  c.closePath();
  c.fill();
  const sx = 120 + ((t * 120) % 1000);
  bepi(sx, 150, 0.35, 0);
  line([[sx, 170], [sx, prof(sx)]], coral, 2);
  dot(sx, prof(sx), 5, coral);
  line(path((u) => [120 + u * (sx - 120), prof(120 + u * (sx - 120)) - 6], 120), '#ffd9c9cc', 2);
  label('a laser maps the heights', 104, 120, on(t, 'a laser', 0.8) || ease(t, 1, 2), 30, ink, 'left', 'title');
  label('scarps: how much it shrank', 380, 400, on(t, 'shrunk', 0.8), 22, ink, 'center');
  label('polar craters: how much ice', 900, 380, on(t, 'how much ice', 0.8), 22, ink, 'center');
  schematic(ease(t, 0.5, 1.5), 1176, 120);
}

// ── 26 Where the ice came from ───────────────────────────────────────────
const prokofiev2 = photo('prok', 0.55, 0.45, 'Prokofiev crater · MESSENGER, NASA/JHUAPL/Carnegie', {
  z: 1.25,
  rate: 0.02,
  dark: 0.55,
  over: (t) => {
    label('sharp edges', 104, 280, on(t, 'sharp edges', 0.8) || ease(t, 0.3, 1.2), 44, ink, 'left', 'title');
    label('young, or recently renewed', 106, 330, on(t, 'young', 0.8), 24, ink);
    label('but where did it come from?', 106, 400, on(t, 'where did it', 0.8), 26, coral, 'left', 'italic');
  },
});
function delivery(t: number, g: number) {
  bg(g, 0.35, 110, 109);
  merc(900, 460, 200, g);
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.25 + i * 0.33) % 1;
    const x = mix(80, 840, u),
      y = mix(80 + i * 60, 400, u);
    lensGlow(x, y, 30, '#e8f4ff', 0.8);
    line([[x, y], [x - 120, y - 60]], '#e8f4ff55', 3);
    dot(x, y, 6, '#fff');
  }
  label('comets and water-rich asteroids', 104, 560, ease(t, 0.3, 1.2), 28, ink, 'left', 'title');
  label('most likely', 106, 600, ease(t, 0.6, 1.5), 22, muted, 'left', 'italic');
  schematic(ease(t, 0.5, 1.5), 1176, 120, 'schematic');
}
function solarWind(t: number, g: number) {
  bg(g, 0.45, 80, 111);
  windParticles(t, () => 640, 0.9);
  // ground strip
  c.fillStyle = grad(0, 520, 0, 200, ['#c46d65', '#63374a']);
  c.fillRect(-40, 520, W + 80, 240);
  // molecules hopping to a shadowed crater at right
  c.fillStyle = '#0d0a1ef0';
  c.beginPath();
  c.ellipse(1060, 540, 160, 40, 0, 0, Math.PI);
  c.fill();
  for (let i = 0; i < 8; i++) {
    const u = (t * 0.3 + i / 8) % 1,
      x = mix(640, 1060, u),
      y = 520 - 120 * Math.abs(Math.sin(u * Math.PI * 3));
    dot(x, y, 5, '#e8f4ff');
  }
  label('hydrogen in the solar wind + hot ground → water', 104, 140, ease(t, 0.3, 1.2), 26, ink);
  label('drifting into the shadows', 1060, 640, on(t, 'drifts into', 0.8), 22, ink, 'center');
  label('possibly part of the ice', 104, 180, ease(t, 0.8, 1.6), 20, muted);
  schematic(ease(t, 0.5, 1.5), 1176, 680, 'schematic');
}
function mixQ(t: number, g: number) {
  bg(g, 0.35, 90, 113);
  const cx = 640,
    cy = 380,
    r = 170;
  const split = 0.75 + 0.1 * Math.sin(g * 0.7);
  c.fillStyle = lilac;
  c.beginPath();
  c.moveTo(cx, cy);
  c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + tau * split);
  c.fill();
  c.fillStyle = coral;
  c.beginPath();
  c.moveTo(cx, cy);
  c.arc(cx, cy, r, -Math.PI / 2 + tau * split, Math.PI * 1.5);
  c.fill();
  label('?', cx, cy + 40, 1, 120, ink, 'center', 'title');
  label('impacts', cx - r - 30, cy, 1, 24, ink, 'right');
  label('solar wind', cx + r + 30, cy - 60, 1, 24, ink);
  label('nobody knows the mix', 640, 640, ease(t, 0.3, 1.2), 30, ink, 'center', 'title');
}
function heroEnd(t: number) {
  fill();
  framed(P.hero, W / 2, H / 2, W + 80, H + 80, mix(1.25, 0.95, ease(t, 0, 12)), 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.6, 0, ['#0d0a1ecc', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.7, H + 80);
  label('closest to the Sun', 104, 300, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('hardest to reach', 104, 352, ease(t, 1, 2), 40, coral, 'left', 'title');
  label('and finally, reached', 104, 404, on(t, 'finally there', 0.8), 28, ink, 'left', 'italic');
  label('the next mystery is waiting', 104, 600, on(t, 'next mystery', 0.8), 22, muted);
  label('MESSENGER, NASA/JHUAPL/Carnegie', 104, 650, ease(t, 0.6, 1.6), 16, muted);
}

function credits(t: number) {
  fill();
  cover(P.hero, 1.3 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef4', '#0d0a1ebb', '#0d0a1e44']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'MESSENGER images · NASA/Johns Hopkins APL/Carnegie Institution of Washington',
    'Opening footage · NASA/JHUAPL/CIW · ESA/BepiColombo/MTM (G. Jones), CC BY-SA 3.0 IGO',
    'MESSENGER flyby animation · Andrea Luck, CC BY 2.0',
    'Mariner 10, Venus (reprocessed) · NASA/JPL-Caltech · Mercury transit photo · NASA/Bill Ingalls',
    'Pluto · NASA/JHUAPL/SwRI · polar radar · NAIC Arecibo',
    'BepiColombo monitoring cameras · ESA/BepiColombo/MTM · stack photos · ESA (all CC BY-SA 3.0 IGO)',
    'SIMBIO-SYS · ESA & JAXA/BepiColombo/SIMBIO-SYS, E. Simioni & A. Tullo, CC BY-SA 3.0 IGO',
    'Facts: ESA BepiColombo updates (to 10 Dec 2026), NASA, JHUAPL, Science 2011–2013,',
    'Nature Geoscience 2014/2016, AGU Advances 2025',
    'Orbits, speeds, bowl, fuel, assists, fields, cores, faults and capture diagrams are schematic',
  ];
  text('Mercury, the Hardest Planet to Reach', 80, 180, 44, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 240 + i * 34, ease(t, 0.5 + i * 0.3, 1.2 + i * 0.3), 17));
  text('Mysteries of the Sky', 82, 620, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  plutoGap,
  arrival,
  heatIce,
  title: (t) => title(t),
  transitPhoto,
  sideways,
  dropIn,
  bowl,
  hohmann,
  smallWorld,
  airless,
  racePast,
  fuelBar,
  fuelTank,
  noHarder,
  plutoPhoto,
  assistTease,
  assist,
  planetGain,
  yearsAhead,
  marinerCraft,
  venusPhoto,
  marinerRoute,
  marinerMercury,
  colombo,
  clockwork,
  threePasses,
  halfMapped,
  bowShock,
  fieldLines,
  coreCut,
  offsetTease,
  messengerLaunch,
  messengerShade,
  messengerSteps,
  firstOrbit,
  colorMap,
  plains,
  caloris,
  hollows,
  limbColor,
  northMosaic,
  radarPole,
  heat430,
  tiltAxis,
  craterShadow,
  evidence3,
  iceMap,
  prokofiev,
  scarpPhoto,
  enterprise,
  thrustFault,
  coreShrink,
  shrinkRange,
  lowPass,
  youngScarps,
  stillMoving,
  impact,
  poleMcam,
  offsetField,
  iceShadows,
  bepiTest,
  callback,
  bepiLaunch,
  stackExplode,
  stackPhoto,
  ionThruster,
  coins,
  pushAdds,
  efficiency,
  earthFlyby,
  flybyStair,
  orbitsMerge,
  mcamCams,
  mcam1,
  mcamPole,
  powerDrop,
  thrust90,
  flyby4,
  delayBar,
  blueGlow,
  capture,
  moonCompare,
  insertionBurn,
  burnStop,
  orbit75,
  separation,
  twoAtOnce,
  simbio,
  payoffWide,
  payoffHollows,
  workOrbits,
  twoPoints,
  laserMap,
  prokofiev2,
  delivery,
  solarWind,
  mixQ,
  heroEnd: (t) => heroEnd(t),
  credits: (t) => credits(t),
};
void blush;
arriveByMosaic(['title', 'arrival', 'transitPhoto', 'smallWorld', 'airless', 'plutoPhoto', 'marinerCraft', 'venusPhoto', 'marinerMercury', 'threePasses', 'halfMapped', 'messengerLaunch', 'messengerShade', 'firstOrbit', 'colorMap', 'plains', 'caloris', 'hollows', 'limbColor', 'northMosaic', 'radarPole', 'iceMap', 'prokofiev', 'scarpPhoto', 'enterprise', 'youngScarps', 'impact', 'poleMcam', 'iceShadows', 'bepiTest', 'callback', 'bepiLaunch', 'stackPhoto', 'earthFlyby', 'mcam1', 'mcamPole', 'flyby4', 'twoAtOnce', 'simbio', 'payoffWide', 'payoffHollows', 'prokofiev2', 'heroEnd']);
cutTo(['powerDrop', 'burnStop']);
Object.assign(window, { mercuryFrame: episodeFrame(scenes) });
