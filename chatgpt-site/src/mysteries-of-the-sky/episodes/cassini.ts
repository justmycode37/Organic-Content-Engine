// "Cassini's Final Dives". Every photograph is a real NASA/JPL/SSI Cassini image or an
// ESA/NASA Huygens DISR image, palette-graded; the two NASA illustrations are labelled
// on screen. Trajectories, orbits, cross-sections, charts and timelines are schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets, drawPlanet } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo, cue as shotCue } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, globe, sphere, framed, framedPoint, label, stars, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './cassini/words.json';
import launchUrl from './cassini/launch.jpg';
import portraitUrl from './cassini/portrait.jpg';
import jewelUrl from './cassini/jewel.jpg';
import lastTitanUrl from './cassini/lastTitan.jpg';
import hFishUrl from './cassini/hFish.jpg';
import hRiverUrl from './cassini/hRiver.jpg';
import hSurfaceUrl from './cassini/hSurface.jpg';
import lakesIRUrl from './cassini/lakesIR.jpg';
import ligeiaUrl from './cassini/ligeia.jpg';
import glintUrl from './cassini/glint.jpg';
import encApproachUrl from './cassini/encApproach.jpg';
import tectonicUrl from './cassini/tectonic.jpg';
import fountainsUrl from './cassini/fountains.jpg';
import geysersUrl from './cassini/geysers.jpg';
import jetBlueUrl from './cassini/jetBlue.jpg';
import aglowUrl from './cassini/aglow.jpg';
import oceanArtUrl from './cassini/oceanArt.jpg';
import ventsUrl from './cassini/vents.jpg';
import smiledUrl from './cassini/smiled.jpg';
import finaleArtUrl from './cassini/finaleArt.jpg';
import overLimbUrl from './cassini/overLimb.jpg';
import ringscapeUrl from './cassini/ringscape.jpg';
import beforePlungeUrl from './cassini/beforePlunge.jpg';
import encSetUrl from './cassini/encSet.jpg';
import finalUrl from './cassini/final.jpg';
import earthCropUrl from './cassini/earthCrop.jpg';

setTimeline(words as [string, number][]);
const raw = {
  launch: load(launchUrl),
  portrait: load(portraitUrl),
  jewel: load(jewelUrl),
  lastTitan: load(lastTitanUrl),
  hFish: load(hFishUrl),
  hRiver: load(hRiverUrl),
  hSurface: load(hSurfaceUrl),
  lakesIR: load(lakesIRUrl),
  ligeia: load(ligeiaUrl),
  glint: load(glintUrl),
  encApproach: load(encApproachUrl),
  tectonic: load(tectonicUrl),
  fountains: load(fountainsUrl),
  geysers: load(geysersUrl),
  jetBlue: load(jetBlueUrl),
  aglow: load(aglowUrl),
  oceanArt: load(oceanArtUrl),
  vents: load(ventsUrl),
  smiled: load(smiledUrl),
  finaleArt: load(finaleArtUrl),
  overLimb: load(overLimbUrl),
  ringscape: load(ringscapeUrl),
  beforePlunge: load(beforePlungeUrl),
  encSet: load(encSetUrl),
  final: load(finalUrl),
  earthCrop: load(earthCropUrl),
};
const lift: Record<string, number> = { final: 1.5, smiled: 1.35, ringscape: 1.05, glint: 1.25, aglow: 1.7, earthCrop: 1.6, fountains: 1.1, geysers: 1.05, overLimb: 0.95, encSet: 0.95, jewel: 1.1 };
const P: Record<string, HTMLCanvasElement> = {};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['saturn', 'earth', 'jupiter'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = grade(img, false, lift[k] ?? 1.05);
    P.plumeHi = grade(raw.fountains, false, 1.75);
    P.geysersHi = grade(raw.geysers, false, 1.3);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const plateInk = '#2a1d3a';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const fill = (colors: string[], x0 = 0, y0 = 0, x1 = 0, y1 = H) => {
  c.fillStyle = grad(x0, y0, x1 - x0, y1 - y0, colors);
  c.fillRect(-60, -60, W + 120, H + 120);
};
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
/** A photograph that fills the frame, pushing slowly. The caption fades before the
 * shot ends, and never shows while this shot is the outgoing half of a mosaic. */
function photo(key: string, img: () => HTMLCanvasElement, fx: number, fy: number, caption: string, zoom = 1.05, rate = 0.03, extra?: (t: number, g: number) => void) {
  const fn = (t: number, g: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    framed(img(), W / 2, H / 2, W + 80, H + 80, zoom + rate * t, fx, fy);
    scrim();
    const mine = shotCue.key.split('~')[0] === key;
    const out = mine ? clamp((shotCue.left - 0.5) / 0.8) : 0;
    label(caption, 80, 670, ease(t, 0.5, 1.5) * out, 21, muted);
    extra?.(t, g);
  };
  return fn;
}
// Palette-graded Saturn with its rings (the shared globe() crops the rings).
const sc = document.createElement('canvas'),
  sx = sc.getContext('2d', { willReadFrequently: true })!;
const ramp = ['#0d0a1e', '#1e1f55', '#3b3c9a', '#6d5fc4', '#b073c4', '#f0878f', '#ffe1cf'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const lut = Array.from({ length: 256 }, (_, v) => {
  const f = clamp((v / 255) ** 0.8 * 1.15) * 6,
    k = Math.min(5, Math.floor(f)),
    u = f - k;
  return [0, 1, 2].map((j) => ramp[k][j] + (ramp[k + 1][j] - ramp[k][j]) * u);
});
const satCache = new Map<string, HTMLCanvasElement>();
function saturn(x: number, y: number, r: number, o: { lat?: number; roll?: number; lon?: number; rings?: boolean; light?: [number, number, number] } = {}) {
  const lon = Math.round((o.lon ?? 0.1) * 20) / 20;
  const key = [Math.round(r), o.lat ?? 0.44, o.roll ?? -0.2, lon, o.rings ?? true, (o.light ?? []).join(':')].join('|');
  let img = satCache.get(key);
  if (!img) {
    const size = Math.ceil((o.rings === false ? 2.2 : 4.9) * r + 4);
    sc.width = sc.height = size;
    drawPlanet(sx, { body: 'saturn', center: [size / 2, size / 2], radius: r, longitude: lon, latitude: o.lat ?? 0.44, roll: o.roll ?? -0.2, rings: o.rings ?? true, light: o.light ?? [-0.64, 0.35, 0.69], ambient: 0.03 });
    const d = sx.getImageData(0, 0, size, size),
      p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const m = lut[Math.round(0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2])];
      p[i] = m[0];
      p[i + 1] = m[1];
      p[i + 2] = m[2];
    }
    sx.putImageData(d, 0, 0);
    img = document.createElement('canvas');
    img.width = img.height = size;
    img.getContext('2d')!.drawImage(sc, 0, 0);
    if (satCache.size > 12) satCache.delete(satCache.keys().next().value!);
    satCache.set(key, img);
  }
  lensGlow(x, y, r * 1.7, '#6d5fc4', 0.22);
  c.drawImage(img, x - img.width / 2, y - img.height / 2);
}
/** Saturn from a real Cassini portrait (PIA06193), graded, placed so its globe sits at
 * (x, y) with equatorial radius r. Black sky drops out ('lighten'); a dark globe
 * underneath hides whatever passes behind the planet. */
const SAT = { fx: 0.495, fy: 0.489, fr: 0.1875, pol: 0.9 };
function realSaturn(x: number, y: number, r: number, a = 1) {
  const img = P.portrait;
  const s = r / (SAT.fr * img.width),
    w = img.width * s,
    h = img.height * s;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 1.7, '#6d5fc4', 0.16);
  c.fillStyle = '#0d0a1e';
  c.beginPath();
  c.ellipse(x, y, r * 0.98, r * SAT.pol * 0.98, 0, 0, tau);
  c.fill();
  c.globalCompositeOperation = 'lighten';
  c.drawImage(img, x - SAT.fx * w, y - SAT.fy * h, w, h);
  c.restore();
}
/** Cassini, schematic but in proportion: high-gain dish (pointing along +x), the
 * equipment bus, the tall propellant stack, engines, three RTGs and the 11 m
 * magnetometer boom. `sil` draws it as a dark silhouette with a warm rim. */
function ship(x: number, y: number, s: number, ang = 0, a = 1, sil = false) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(ang);
  const body = sil ? grad(0, -0.4 * s, 0, 0.8 * s, ['#4a3550', '#1b1328']) : grad(0, -0.3 * s, 0, 0.6 * s, ['#ffe1cf', '#c9a0a0', '#63374a']);
  const rim = sil ? '#ffd9c9' : '#2e1d2d';
  const lw = Math.max(1, s * (sil ? 0.045 : 0.035));
  // Magnetometer boom, sideways from the bus.
  line([[-0.32 * s, 0.3 * s], [-0.55 * s, 2.3 * s]], sil ? '#ffd9c9aa' : '#c9b9dd', Math.max(1, s * 0.03));
  // RTGs: three short finned cylinders at the base.
  for (const k of [-1, 1]) {
    c.save();
    c.translate(-1.25 * s, k * 0.22 * s);
    c.rotate(k * 0.9);
    c.fillStyle = body;
    c.fillRect(-0.06 * s, 0, 0.12 * s, 0.5 * s);
    c.restore();
  }
  // Engines.
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(-1.45 * s, -0.1 * s);
  c.lineTo(-1.72 * s, -0.2 * s);
  c.lineTo(-1.72 * s, 0.2 * s);
  c.lineTo(-1.45 * s, 0.1 * s);
  c.fill();
  // Propellant stack and lower equipment module.
  c.fillRect(-1.45 * s, -0.22 * s, 1.12 * s, 0.44 * s);
  // Equipment bus (wider ring) under the dish.
  c.fillRect(-0.36 * s, -0.34 * s, 0.3 * s, 0.68 * s);
  c.strokeStyle = rim;
  c.lineWidth = lw;
  c.strokeRect(-1.45 * s, -0.22 * s, 1.12 * s, 0.44 * s);
  c.strokeRect(-0.36 * s, -0.34 * s, 0.3 * s, 0.68 * s);
  // High-gain antenna: a shallow dish, 4 m across, with its feed.
  c.fillStyle = sil ? grad(0, -0.7 * s, 0, 1.4 * s, ['#63374a', '#2e1d2d']) : grad(0, -0.7 * s, 0, 1.4 * s, ['#fff4ea', '#e8e4ff', '#a99cf0']);
  c.beginPath();
  c.moveTo(-0.04 * s, -0.75 * s);
  c.quadraticCurveTo(0.42 * s, 0, -0.04 * s, 0.75 * s);
  c.quadraticCurveTo(0.1 * s, 0, -0.04 * s, -0.75 * s);
  c.fill();
  c.strokeStyle = sil ? '#ffe1cf' : '#6d5fc4';
  c.stroke();
  line([[0.14 * s, -0.4 * s], [0.5 * s, 0]], rim, lw * 0.8);
  line([[0.14 * s, 0.4 * s], [0.5 * s, 0]], rim, lw * 0.8);
  c.restore();
}
/** A small photograph shown as large as the frame allows: a blurred, darkened copy
 * fills the frame, the sharp image sits on top at full height. */
function bleed(img: HTMLCanvasElement, cx: number, zoom: number, fy = 0.5, width = 0) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.save();
  c.filter = 'blur(28px) brightness(0.32)';
  cover(img, 1.15, 0.5, fy);
  c.restore();
  c.filter = 'none';
  const h = H + 40,
    w = width || (img.width / img.height) * h;
  framed(img, cx, H / 2, w, h, zoom, 0.5, fy);
}
function huygensProbe(x: number, y: number, s: number, chute = 0) {
  if (chute > 0.01) {
    c.save();
    c.globalAlpha *= chute;
    line([[x - s, y], [x - 2.4 * s, y - 3.2 * s]], '#c9b9dd99', 1);
    line([[x + s, y], [x + 2.4 * s, y - 3.2 * s]], '#c9b9dd99', 1);
    c.fillStyle = grad(x, y - 4.6 * s, 0, 1.6 * s, ['#ffe1cf', '#f0878f']);
    c.beginPath();
    c.ellipse(x, y - 3.2 * s, 2.6 * s, 1.4 * s, 0, Math.PI, tau);
    c.fill();
    c.restore();
  }
  c.fillStyle = grad(x, y - s, 0, 2 * s, ['#fff4ea', '#c9b9dd', '#63374a']);
  c.beginPath();
  c.ellipse(x, y, 1.3 * s, 0.55 * s, 0, 0, tau);
  c.fill();
}
function titanBall(x: number, y: number, r: number) {
  lensGlow(x, y, r * 1.5, '#f0878f', 0.35);
  sphere(x, y, r * 1.04, ['#ffd9c988', '#f0878f55', '#873f4033', '#2e1d2d00'], -0.3, -0.3);
  sphere(x, y, r, ['#ffe1cf', '#f0878f', '#873f40', '#2e1d2d'], -0.45, -0.35);
}
/** A real full-disc image clipped to a circle. */
function disc(img: HTMLCanvasElement, x: number, y: number, r: number, cx: number, cy: number, cr: number) {
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.clip();
  const s = r / (cr * img.width);
  c.drawImage(img, x - cx * img.width * s, y - cy * img.height * s, img.width * s, img.height * s);
  c.restore();
}
const enceladus = (x: number, y: number, r: number) => disc(P.encApproach, x, y, r, 0.5, 0.5, 0.405);
function counter(v: number, x: number, y: number, a: number, size: number, color: string, align: CanvasTextAlign = 'left') {
  label(Math.round(v).toLocaleString('en-US'), x, y, a, size, color, align, 'title');
}

/** A Grand Finale orbit seen nearly edge-on: periapsis just outside the clouds,
 * inside the rings. `phi` turns the loop; `squash` flattens it toward the viewer. */
function finaleLoop(cx: number, cy: number, Rp: number, phi: number, a = 380, e = 0.55, squash = 0.5) {
  const b = a * Math.sqrt(1 - e * e) * squash;
  return path((u) => {
    const E = u * tau,
      x = a * (Math.cos(E) - e),
      y = b * Math.sin(E);
    const k = (Rp * 1.14) / (a * (1 - e));
    return [cx + k * (x * Math.cos(phi) - y * Math.sin(phi)), cy + k * (x * Math.sin(phi) + y * Math.cos(phi))];
  }, 160);
}

// ── 01 Cold open ──────────────────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(P.beforePlunge, 800, 360, 680, 520, 1.04 + 0.03 * t, 0.5, 0.5);
  label('13 September 2017', 110, 540, ease(t, 0.4, 1.4), 28, plateInk, 'left', 'title');
  label('one of Cassini’s last views', 112, 584, ease(t, 0.9, 1.9), 20, plateInk);
  label('of Saturn', 112, 612, ease(t, 0.9, 1.9), 20, plateInk);
  const size = W / 16,
    f = ease(t, 2.2, 4.4) * 0.35 + ease(t, 4.4, 6.6) * 0.65;
  const pool = [P.beforePlunge, P.ringscape, P.aglow, P.encSet, P.jewel, P.lastTitan];
  if (f > 0.97) {
    cover(P.beforePlunge, 1.12 + 0.02 * t, 0.5, 0.5);
    return;
  }
  for (let i = 0; i < 16 * 9; i++) {
    const a2 = hash(i * 3 + 11),
      kind = hash(i * 7 + 5);
    if (a2 > f) continue;
    const qx = (i % 16) * size,
      qy = Math.floor(i / 16) * size,
      sz = size * (0.55 + 0.45 * clamp((f - a2) * 8));
    c.save();
    c.beginPath();
    c.rect(qx + (size - sz) / 2, qy + (size - sz) / 2, sz, sz);
    c.clip();
    // The tiles settle on the same photograph, full frame.
    const img = f > 0.92 ? P.beforePlunge : pool[Math.floor(kind * pool.length)];
    cover(img, 1.12 + 0.02 * t, 0.5, 0.5);
    c.restore();
  }
}
function plungeStreak(t: number, g: number) {
  fill(['#040411', '#14102a', '#2e1d2d']);
  stars(g, 120, 3, 1);
  realSaturn(860, 470, 250);
  // Cassini's last path, falling toward the planet's limb.
  const u = ease(t, 0.3, 6.5);
  const pts = path((q) => [mix(120, 690, q), mix(90, 300, q) + 40 * Math.sin(q * 2.4)], 80).slice(0, Math.max(2, Math.floor(80 * u)));
  line(pts, '#f0878fbb', 2.2);
  const [px, py] = pts[pts.length - 1];
  const burn = on(t, 'burned up', 1.2);
  ship(px, py, 16, 0.42, 1 - burn);
  lensGlow(px, py, 40 + 160 * burn, '#ffd9c9', 0.25 + 0.8 * burn * (1 - 0.6 * ease(t, cue('burned up') + 1.2, cue('burned up') + 3)));
  label('15 September 2017', 110, 600, ease(t, 0.6, 1.6), 30, ink, 'left', 'title');
  label('> 100,000 km/h', 112, 640, on(t, 'per hour', 1), 22, lime);
  label('still working', 1180, 120, on(t, 'it still worked', 1), 24, coral, 'right');
  label('steered there on purpose', 1180, 156, on(t, 'on purpose', 1), 20, muted, 'right');
  label('Saturn: Cassini image · path: schematic', 1180, 50, 1, 15, muted, 'right');
}
function squarePhoto(key: string, img: () => HTMLCanvasElement, caption: string, extra?: (t: number, g: number) => void, size = 760) {
  return (t: number, g: number) => {
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    framed(img(), 640, 360, size, size, 1.0 + 0.025 * t, 0.5, 0.5);
    scrim();
    const mine = shotCue.key.split('~')[0] === key;
    label(caption, 80, 670, ease(t, 0.5, 1.5) * (mine ? clamp((shotCue.left - 0.5) / 0.8) : 0), 21, muted);
    extra?.(t, g);
  };
}
const plumeOpen = photo('plumeOpen', () => P.geysersHi, 0.55, 0.55, 'Jets of ice from Enceladus’s south pole · NASA/JPL/SSI', 1.04, 0.035, (t) => {
  label('a small icy moon that might hold life', 640, 110, on(t, 'might hold life', 1) * (1 - on(t, 'by the end', 1)), 26, ink, 'center');
  label('what did Cassini find in its final dives?', 640, 110, on(t, 'by the end', 1), 26, ink, 'center');
});
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  cover(P.finaleArt, 1.08 + 0.03 * t, 0.55, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('Cassini’s', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('Final Dives', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
  label('2017: diving between Saturn and its rings · illustration, NASA/JPL-Caltech', 80, 670, ease(t, 0.8, 1.8), 17, muted);
}

// ── 02 Seven years to arrive ──────────────────────────────────────────────
const launchPhoto = photo('launchPhoto', () => P.launch, 0.5, 0.3, 'Launch, 15 October 1997, Cape Canaveral · NASA', 1.04, 0.025, (t) => {
  label('twenty years before the final dives', 80, 110, ease(t, 0.3, 1.2) * (1 - on(t, 'with its fuel', 1)), 22, ink, 'left', 'caps');
  label('≈ 5.7 tonnes with fuel', 1180, 130, on(t, 'with its fuel', 1), 22, lime, 'right');
  label('one of the heaviest planetary spacecraft', 1180, 166, on(t, 'one of the heaviest', 1), 20, ink, 'right');
});
// Display radius (pixels) for a distance in AU, compressed so Saturn fits.
const R = (au: number) => 118 * au ** 0.62;
const tiltC = 0.42;
const pp = (au: number, a: number, cx = 640, cy = 380): [number, number] => [cx + R(au) * Math.cos(a), cy + R(au) * tiltC * Math.sin(a)];
function orbitC(au: number, col = '#c9b6ff44', cx = 640, cy = 380) {
  c.strokeStyle = col;
  c.lineWidth = 1.3;
  c.beginPath();
  c.ellipse(cx, cy, R(au), R(au) * tiltC, 0, 0, tau);
  c.stroke();
}
function sunGlow(x: number, y: number, r: number) {
  lensGlow(x, y, r * 4, '#ffe1cf', 0.55);
  sphere(x, y, r, ['#fffbe8', '#ffe1cf', '#f0878f', '#873f40']);
}
function cruise(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 90, 5, 1);
  [0.72, 1, 5.2, 9.5].forEach((r) => orbitC(r));
  sunGlow(640, 380, 12);
  // Waypoints: Earth 1997, Venus 1998, Venus 1999, Earth 1999, Jupiter 2000, Saturn 2004.
  const wp: [number, number, string, string, string][] = [
    [1, 2.0, 'Earth · Oct 1997', '', ''],
    [0.72, -0.6, 'Venus · Apr 1998', 'past venus', 'Venus'],
    [0.72, 1.1, 'Venus · Jun 1999', 'past venus', ''],
    [1, 1.9, 'Earth · Aug 1999', 'then past earth', 'Earth'],
    [5.2, 3.6, 'Jupiter · Dec 2000', 'then past jupiter', 'Jupiter'],
    [9.5, 5.6, 'Saturn · Jul 2004', 'borrowing speed', 'Saturn'],
  ];
  const times = wp.map((w, i) => (i === 0 ? 0.5 : Math.max(cue(w[3]) + 0.6, 1 + i)));
  const pts = wp.map(([r, a]) => pp(r, a));
  // Piecewise path with a gentle outward bow between waypoints.
  const curve: [number, number][] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const k = clamp((t - times[i]) / (times[i + 1] - times[i]));
    if (t < times[i]) break;
    const [x0, y0] = pts[i],
      [x1, y1] = pts[i + 1];
    const mx = (x0 + x1) / 2 + (y1 - y0) * 0.25,
      my = (y0 + y1) / 2 - (x1 - x0) * 0.25;
    for (let q = 0; q <= k; q += 0.02) curve.push([(1 - q) ** 2 * x0 + 2 * (1 - q) * q * mx + q * q * x1, (1 - q) ** 2 * y0 + 2 * (1 - q) * q * my + q * q * y1]);
  }
  if (curve.length > 1) line(curve, '#f0878fcc', 2);
  wp.forEach(([r, a, lbl], i) => {
    const [x, y] = pts[i];
    const k = ease(t, times[i] - 0.2, times[i] + 0.8);
    if (i === 5) saturn(x, y, 12 * (0.6 + 0.4 * k), { lat: 0.4, lon: 0.1 });
    else if (i === 4) globe('jupiter', x, y, 10, { lon: g * 0.1 });
    else {
      c.globalAlpha = 0.6 + 0.4 * k;
      dot(x, y, 4, i === 0 || i === 3 ? '#a99cf0' : '#ffd9c9');
      c.globalAlpha = 1;
    }
    label(lbl, x + (x > 640 ? 16 : -16), y - 16 - (i === 2 ? 22 : 0) + (i === 0 ? 40 : 0), k * (i === 0 ? 1 - ease(t, times[3] - 0.4, times[3] + 0.4) : 1), 17, i === 5 ? ink : muted, x > 640 ? 'left' : 'right');
  });
  const end = curve[curve.length - 1];
  if (end) ship(end[0], end[1], 7, 0.3);
  label('too heavy to fly straight there', 640, 110, on(t, 'no rocket could', 1), 22, ink, 'center');
  label('schematic, distances compressed', 1180, 670, 1, 15, muted, 'right');
}
const arrival = photo('arrival', () => P.portrait, 0.5, 0.5, 'Saturn three months after arrival, October 2004 · NASA/JPL/SSI', 1.06, 0.03, (t) => {
  label('arrival: 1 July 2004', 640, 110, ease(t, 0.4, 1.4), 30, ink, 'center', 'title');
  label('engine burn ≈ 96 minutes', 640, 150, on(t, 'main engine', 1), 22, lime, 'center');
  label('the first spacecraft to orbit Saturn', 640, 600, on(t, 'first spacecraft', 1), 24, ink, 'center');
});

// ── 03 A moon as a steering wheel ─────────────────────────────────────────
function petal(k: number, cx: number, cy: number, s: number) {
  const a = 2.2 + 0.18 * (hash(k) - 0.5) * 2 + k * 0.6,
    e = 0.45 + 0.4 * hash(k + 9),
    q = 0.55 + 1.2 * hash(k + 3),
    inc = (hash(k + 5) - 0.5) * 0.7;
  const A = q / (1 - e);
  return path((u) => {
    const E = u * tau,
      x = A * (Math.cos(E) - e),
      y = A * Math.sqrt(1 - e * e) * Math.sin(E);
    const X = x * Math.cos(a) - y * Math.sin(a),
      Y = x * Math.sin(a) + y * Math.cos(a);
    return [cx + X * s, cy + Y * s * 0.42 - Y * s * inc];
  }, 120);
}
function rosette(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 100, 7, 1);
  const cx = 640,
    cy = 380,
    s = 110;
  const n = Math.floor(lim(t * 0.9, 0, 26));
  for (let k = 0; k < n; k++) line(petal(k, cx, cy, s), `rgba(201,182,255,${0.08 + 0.3 * (k === n - 1 ? 1 : 0.4)})`, k === n - 1 ? 2 : 1);
  if (n > 0) line(petal(n - 1, cx, cy, s), '#f0878f', 2);
  // Titan's orbit and Titan.
  c.strokeStyle = '#ffd9c966';
  c.lineWidth = 1.4;
  c.beginPath();
  c.ellipse(cx, cy, 2.2 * s, 2.2 * s * 0.42, 0, 0, tau);
  c.stroke();
  const ta = t * 0.25 + 1;
  titanBall(cx + 2.2 * s * Math.cos(ta), cy + 2.2 * s * 0.42 * Math.sin(ta), 11);
  realSaturn(cx, cy, 34);
  label('Titan', cx + 2.2 * s * Math.cos(ta), cy + 2.2 * s * 0.42 * Math.sin(ta) - 22, ease(t, 1, 2), 18, blush, 'center');
  label('each Titan pass reshapes the orbit', 640, 110, on(t, 'every close pass', 1), 22, ink, 'center');
  label('tilting · stretching · shrinking', 640, 650, on(t, 'tilting it', 1), 20, muted, 'center');
}
function tallies(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.jewel, 900, 360, 760, 760, 1.05 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef5', '#0d0a1ec0', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.85, H + 80);
  const rows: [number, string, string][] = [
    [127, 'Titan flybys', 'past titan'],
    [294, 'orbits of Saturn', 'looped around saturn'],
    [453048, 'images', 'it took more than'],
  ];
  rows.forEach(([v, what, ph], i) => {
    const a = on(t, ph, 0.8),
      k = ease(t, cue(ph), cue(ph) + 1.4);
    counter(v * k, 110, 250 + i * 130, a, 64, ink);
    label(what, 112, 290 + i * 130, a, 22, muted);
  });
  label('13 years at Saturn', 112, 150, ease(t, 0.4, 1.4), 22, muted, 'left', 'caps');
}
function lastBend(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 100, 9, 1);
  // The final orbits: loops whose closest point threads between planet and rings.
  const k = ease(t, 0.5, 4);
  for (let i = 0; i < 6; i++) line(finaleLoop(560, 380, 150, -0.3 + i * 0.03, 560, 0.62), `rgba(240,135,143,${(i === 5 ? 0.9 : 0.15) * k})`, i === 5 ? 2 : 1);
  realSaturn(560, 380, 150);
  const gap = on(t, 'the gap between', 1);
  c.globalAlpha = gap;
  arrow(900, 250, 735, 338, '#c9b9ddaa', 2);
  c.globalAlpha = 1;
  label('the gap between Saturn and its rings', 905, 236, gap, 22, ink);
  label('schematic', 1180, 670, 1, 15, muted, 'right');
}

// ── 04 Falling through orange haze ────────────────────────────────────────
function separation(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 11, 1);
  titanBall(990 - 3 * t, 420, 240 + 3 * t);
  const rel = on(t, 'let it go', 2);
  const drift = clamp((t - cue('let it go')) / 14);
  ship(260 - 30 * drift, 250, 34, 0.15);
  const hx = mix(310, 780, drift * rel),
    hy = mix(262, 420, drift * rel);
  if (rel > 0) line([[310, 262], [hx, hy]], '#ffd9c966', 1.2);
  huygensProbe(rel > 0 ? hx : 300, rel > 0 ? hy : 262, 7, 0);
  label('Christmas 2004: Huygens released', 110, 600, rel, 22, ink);
  label('14 January 2005: into Titan’s atmosphere', 110, 636, on(t, 'three weeks later', 1), 22, ink);
  label('Huygens · ESA', 300, 300, ease(t, 0.5, 1.5) * (1 - rel), 18, muted, 'center');
}
function descent(t: number, g: number) {
  // Layers of haze from top to bottom; the probe sinks through them on a parachute.
  fill(['#2e1d2d', '#63374a', '#873f40', '#c46d65'], 0, 0, 0, H);
  for (let i = 0; i < 7; i++) {
    const y = 100 + i * 80 + 6 * Math.sin(g * 0.3 + i);
    c.fillStyle = `rgba(255,217,201,${0.04 + 0.02 * (i % 3)})`;
    c.fillRect(-40, y, W + 80, 30 + 10 * hash(i));
  }
  const u = ease(t, 0.5, 24);
  const y = mix(80, 560, u);
  huygensProbe(640 + 20 * Math.sin(t * 0.7), y, 15, ease(t, 0.4, 1.4));
  // Camera flashes: triplets of images all the way down.
  if (Math.floor(t * 2) % 5 === 0) lensGlow(640, y + 10, 40, '#fff4ea', 0.4);
  c.fillStyle = grad(0, 600, 0, 120, ['#2e1d2d', '#130c1a']);
  c.fillRect(-40, 610, W + 80, 140);
  line([[180, 80], [180, 600]], '#ffd9c966', 1.5);
  label('top of atmosphere', 196, 96, 1, 16, muted);
  label('surface', 196, 596, 1, 16, muted);
  const mins = Math.round(147 * u);
  label(`${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, '0')} min`, 1100, 140, ease(t, 1, 2), 28, mins >= 147 ? lime : ink, 'right', 'title');
  label('on parachutes', 1100, 176, ease(t, 1, 2), 18, muted, 'right');
  label('nitrogen air, thicker than Earth’s', 1100, 560, on(t, 'mostly nitrogen', 1), 20, ink, 'right');
  label('an orange smog no orbiter could see through', 1100, 596, on(t, 'orange smog', 1), 20, blush, 'right');
}
const hFishPhoto = photo('hFishPhoto', () => P.hFish, 0.5, 0.5, 'Titan below Huygens, fish-eye view · ESA/NASA/JPL/University of Arizona', 1.0, 0.035);

// ── 05 Pebbles on an alien riverbed ───────────────────────────────────────
function hRiverPhoto(t: number, g: number) {
  fill(['#0d0a1e', '#1b1328', '#2e1d2d']);
  framed(P.hRiver, 720, 340, 640, 600, 1.12 + 0.03 * t, 0.5, 0.5);
  const out = shotCue.key.split('~')[0] === 'hRiverPhoto' ? clamp((shotCue.left - 0.5) / 0.8) : 0;
  label('Huygens descent images · ESA/NASA/JPL/University of Arizona', 80, 676, ease(t, 0.5, 1.5) * out, 20, muted);
  label('pale highlands', 110, 200, on(t, 'pale highlands', 1), 20, ink);
  label('branching channels', 110, 236, on(t, 'branching channels', 1), 20, ink);
  label('a dark, flat plain', 1120, 520, on(t, 'flat plain', 1), 20, ink, 'right');
}
function hSurfaceShot(t: number, g: number) {
  bleed(P.hSurface, 360, 1.02 + 0.02 * t, 0.78, 660);
  const out = shotCue.key.split('~')[0] === 'hSurfaceShot' ? clamp((shotCue.left - 0.5) / 0.8) : 0;
  label('Titan’s surface, Huygens · ESA/NASA/JPL/Univ. Arizona', 730, 670, ease(t, 0.5, 1.5) * out, 18, muted);
  label('soft ground, like damp sand', 730, 200, on(t, 'soft thud', 1), 24, ink);
  label('rounded pebbles, ≈ 4–15 cm', 730, 270, on(t, 'rounded pebbles', 1), 24, lime);
  label('probably water ice', 730, 306, on(t, 'probably made of', 1), 20, muted);
  label('−179 °C', 730, 400, on(t, 'the temperature', 1), 44, lime, 'left', 'title');
  label('more than an hour of data from the surface', 730, 470, on(t, 'from the surface', 1), 20, ink);
}
function farthest(t: number, g: number) {
  dusk(g, 0.25);
  const rows: [string, number][] = [
    ['Venus', 0.72],
    ['the Moon', 1],
    ['Mars', 1.52],
    ['comet 67P (Philae)', 3.0],
    ['Titan (Huygens)', 9.5],
  ];
  const x0 = 360,
    span = 760;
  rows.forEach(([n, au], i) => {
    const y = 200 + i * 86,
      a = ease(t, 0.4 + i * 0.35, 1.4 + i * 0.35);
    c.fillStyle = grad(x0, y, span, 0, i === 4 ? ['#f0878f', '#ffd9c9'] : ['#3b3c9a', '#a99cf0']);
    c.fillRect(x0, y - 16, (au / 10) * span * a, 32);
    label(n, x0 - 16, y + 7, a, 21, i === 4 ? ink : muted, 'right');
    label(`${au} AU`, x0 + (au / 10) * span * a + 12, y + 7, a, 19, lime);
  });
  label('where we have landed, by distance from the Sun', 640, 120, ease(t, 0.3, 1.3), 22, ink, 'center');
  label('the most distant landing ever made', 640, 650, on(t, 'most distant', 1), 22, coral, 'center');
}

// ── 06 Rain that is not water ─────────────────────────────────────────────
function methaneCycle(t: number, g: number) {
  fill(['#2e1d2d', '#63374a', '#873f40'], 0, 0, 0, H);
  lensGlow(1080, 90, 260, '#ffd9c9', 0.2);
  // Ground: highlands on the left sloping to a lake on the right.
  const ground = (x: number) => 430 + 120 * (1 / (1 + Math.exp(-(x - 620) / 90))) - 40 * Math.sin(x / 70) * (x < 600 ? 1 : 0.2);
  c.fillStyle = grad(0, 380, 0, 340, ['#873f40', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, H + 40);
  for (let x = -40; x <= W + 40; x += 10) c.lineTo(x, ground(x));
  c.lineTo(W + 40, H + 40);
  c.fill();
  const lake = on(t, 'can be a liquid', 2);
  c.fillStyle = grad(0, 540, 0, 180, ['#3b3c9a', '#1e1f55']);
  c.globalAlpha = 0.3 + 0.7 * lake;
  c.fillRect(780, 548, 560, 200);
  c.globalAlpha = 1;
  // Rivers drain down the slope.
  for (let j = 0; j < 3; j++) {
    const pts = path((u) => [120 + j * 140 + u * (660 - j * 100), ground(120 + j * 140 + u * (660 - j * 100)) + 2 + 8 * Math.sin(u * 9 + j)], 60);
    line(pts, '#a99cf0', 2.5);
  }
  // Evaporation, cloud, rain.
  const cyc = on(t, 'evaporates', 1.5);
  for (let i = 0; i < 40; i++) {
    const ph = (t * 0.3 + hash(i)) % 1,
      x = 820 + hash(i + 1) * 420,
      y = 540 - ph * 380;
    c.globalAlpha = cyc * (1 - ph) * 0.8;
    dot(x, y, 2, '#d6d0ff');
  }
  c.globalAlpha = cyc;
  for (let i = 0; i < 9; i++) lensGlow(380 + i * 55 + 10 * Math.sin(g * 0.2 + i), 150 + 14 * Math.sin(i * 2.1), 70, '#ffe1cf', 0.35);
  const rain = on(t, 'falls again as rain', 1.5);
  c.globalAlpha = rain;
  for (let i = 0; i < 70; i++) {
    const x = 360 + hash(i) * 520,
      y = 190 + ((t * 160 + hash(i + 3) * 300) % 260);
    line([[x, y], [x - 4, y + 14]], '#a99cf0aa', 1.4);
  }
  c.globalAlpha = 1;
  label('at −179 °C, water ice is as hard as rock', 640, 66, on(t, 'hard as rock', 1) * (1 - cyc), 22, ink, 'center');
  label('liquid methane', 1010, 640, lake, 22, ink, 'center');
  label('evaporates · clouds · rain', 640, 66, cyc, 22, ink, 'center');
  label('the only other world where rain reaches the ground', 640, 660, on(t, 'only other world', 1), 20, blush, 'center');
  label('schematic', 104, 680, 1, 15, muted);
}

// ── 07 Seas of methane ────────────────────────────────────────────────────
const lakesPhoto = photo('lakesPhoto', () => P.lakesIR, 0.5, 0.42, 'Titan’s northern lakes, infrared · NASA/JPL-Caltech/University of Arizona/University of Idaho', 1.05, 0.03, (t) => {
  label('radar sees through the haze', 1180, 120, on(t, 'radar can see', 1), 22, ink, 'right');
});
const ligeiaPhoto = photo('ligeiaPhoto', () => P.ligeia, 0.5, 0.5, 'Ligeia Mare, Cassini radar, false colour · NASA/JPL-Caltech/ASI/Cornell', 1.04, 0.03, (t) => {
  label('Kraken Mare ≈ the size of the Caspian Sea', 1180, 120, on(t, 'kraken mare', 1) * (1 - on(t, 'ligeia mare', 1)), 21, ink, 'right');
  label('Ligeia Mare', 1180, 120, on(t, 'ligeia mare', 1), 24, ink, 'right', 'title');
});
function radarEcho(t: number, g: number) {
  fill(['#0d0a1e', '#1e1f55', '#2e1d2d']);
  // Cross-section of the sea.
  c.fillStyle = grad(0, 360, 0, 220, ['#3b3c9acc', '#1e1f55']);
  c.fillRect(-40, 360, W + 80, 210);
  c.fillStyle = grad(0, 560, 0, 160, ['#63374a', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, 580);
  for (let x = -40; x <= W + 40; x += 20) c.lineTo(x, 570 + 14 * Math.sin(x / 90));
  c.lineTo(W + 40, H + 40);
  c.lineTo(-40, H + 40);
  c.fill();
  line([[-40, 360], [W + 40, 360]], '#d6d0ff', 1.5);
  ship(640, 110, 30, Math.PI / 2);
  // Pulse down, two echoes back.
  const ph = (t * 0.45) % 1;
  const yDown = 110 + ph * 470;
  if (yDown < 570) {
    c.strokeStyle = `rgba(221,246,94,${0.8 - ph * 0.4})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(640, 110, yDown - 110, Math.PI * 0.38, Math.PI * 0.62);
    c.stroke();
  }
  const echo = (y: number, a: number) => {
    c.globalAlpha = a;
    lensGlow(640, y, 40, '#ddf65e', 0.6);
    c.globalAlpha = 1;
  };
  echo(360, ph > 0.5 && ph < 0.7 ? 1 : 0.15);
  echo(570, on(t, 'off the seabed', 1) * (ph > 0.95 || ph < 0.15 ? 1 : 0.15));
  label('surface echo', 700, 350, ease(t, 1, 2), 18, muted);
  label('seabed echo', 700, 600, on(t, 'off the seabed', 1), 18, muted);
  const d = on(t, 'off the seabed', 1);
  arrow(1060, 372, 1060, 560, `rgba(221,246,94,${d})`, 2);
  label('≈ 160 m', 1080, 470, d, 30, lime, 'left', 'title');
  label('the only open liquid found on any surface beyond Earth', 640, 670, on(t, 'outside earth', 1), 20, ink, 'center');
}

// ── 08 A flash of sunlight ────────────────────────────────────────────────
function glintGeometry(t: number, g: number) {
  fill(['#2e1d2d', '#63374a', '#873f40']);
  sunGlow(200, 150, 26);
  c.fillStyle = grad(0, 470, 0, 260, ['#3b3c9a', '#1e1f55']);
  c.fillRect(-40, 470, W + 80, 300);
  for (let i = 0; i < 20; i++) line([[hash(i) * W, 490 + hash(i + 2) * 200], [hash(i) * W + 60, 490 + hash(i + 2) * 200]], '#a99cf033', 1);
  const k = ease(t, 0.6, 3.5);
  const hit: [number, number] = [640, 470];
  line([[220, 165], [mix(220, hit[0], Math.min(1, k * 2)), mix(165, hit[1], Math.min(1, k * 2))]], '#ffe1cfcc', 2.5);
  if (k > 0.5) line([hit, [mix(hit[0], 1060, (k - 0.5) * 2), mix(hit[1], 160, (k - 0.5) * 2)]], '#ffe1cfcc', 2.5);
  const flash = ease(t, 3, 4) * (0.7 + 0.3 * Math.sin(t * 5));
  lensGlow(hit[0], hit[1], 90, '#fff4ea', flash);
  ship(1080, 150, 18, Math.PI * 0.75);
  label('a mirror-like glint: only a smooth liquid does this', 640, 640, on(t, 'only a smooth liquid', 1), 22, ink, 'center');
  label('8 July 2009', 1180, 250, ease(t, 1, 2), 22, ink, 'right');
}
const glintPhoto = photo('glintPhoto', () => P.glint, 0.5, 0.2, 'The first sunglint seen off a Titan sea, 8 July 2009 · NASA/JPL/University of Arizona/DLR', 1.05, 0.02);
const encApproachPhoto = photo('encApproachPhoto', () => P.encApproach, 0.5, 0.5, 'Enceladus · NASA/JPL-Caltech/SSI', 1.0, 0.03);

// ── 09 A moon too small to be alive ───────────────────────────────────────
function encSize(t: number, g: number) {
  fill(['#040411', '#14102a', '#1e1f55']);
  stars(g, 140, 13, 1);
  enceladus(760, 340, 250 + 6 * ease(t, 0, 20));
  const a = on(t, 'only about', 1);
  arrow(510, 630, 1010, 630, `rgba(221,246,94,${a})`, 2);
  arrow(1010, 630, 510, 630, `rgba(221,246,94,${a})`, 2);
  label('≈ 504 km across', 760, 618, a, 26, lime, 'center', 'title');
  label('fresh, bright ice', 110, 200, on(t, 'fresh ice', 1), 22, ink);
  label('reflects almost all its sunlight', 110, 236, on(t, 'reflects almost', 1), 20, muted);
  label('should have frozen solid', 110, 300, on(t, 'frozen solid', 1), 22, coral);
}
function fieldDrape(t: number, g: number) {
  fill(['#040411', '#14102a', '#2e1d2d']);
  stars(g, 80, 17, 1);
  const cx = 640,
    cy = 380,
    r = 90;
  const bend = on(t, 'bending around', 3);
  for (let i = -6; i <= 6; i++) {
    const y0 = cy + i * 42;
    const pts = path((u) => {
      const x = -40 + u * (W + 80);
      const dx = (x - cx) / 260;
      const push = bend * 70 * Math.exp(-dx * dx) * Math.sign(i || 0.01) * Math.exp(-Math.abs(i) * 0.25);
      return [x + ((t * 40) % 42) * 0, y0 + push];
    }, 80);
    line(pts, `rgba(169,156,240,${0.45 - Math.abs(i) * 0.03})`, 1.6);
  }
  // Flow markers along the field.
  for (let i = 0; i < 24; i++) {
    const x = ((t * 70 + hash(i) * W) % (W + 80)) - 40,
      y = cy + (Math.round(hash(i + 1) * 12) - 6) * 42;
    dot(x, y, 2, '#d6d0ff');
  }
  enceladus(cx, cy, r);
  const gas = on(t, 'thin atmosphere', 2);
  c.globalAlpha = gas;
  lensGlow(cx, cy + r * 0.9, 120, '#d6d0ff', 0.5);
  c.globalAlpha = 1;
  label('Saturn’s magnetic field, flowing past', 640, 110, ease(t, 0.5, 1.5), 22, muted, 'center');
  label('the field bends around Enceladus', 640, 600, bend * (1 - on(t, 'thin atmosphere', 1)), 22, ink, 'center');
  label('something is escaping', 640, 600, on(t, 'thin atmosphere', 1), 22, coral, 'center');
  label('magnetometer, 2005 · schematic', 1180, 670, 1, 15, muted, 'right');
}

// ── 10 Fountains at the south pole ────────────────────────────────────────
const fountainsPhoto = photo('fountainsPhoto', () => P.fountains, 0.5, 0.5, 'Fountains of Enceladus, backlit by the Sun, 2005 · NASA/JPL/SSI', 1.04, 0.03);
const geysersPhoto = photo('geysersPhoto', () => P.geysers, 0.55, 0.6, 'Jets along the tiger stripes · NASA/JPL/SSI', 1.06, 0.03, (t) => {
  label('four long, warm fractures: the “tiger stripes”', 640, 120, on(t, 'tiger stripes', 1), 22, ink, 'center');
});
const stripes = [0, 1, 2, 3].map((k) => path((u) => [-220 + u * 440 + 20 * k, -110 + k * 75 + 30 * Math.sin(u * 3 + k) - 40 * u], 60));
function geyserCount(t: number, g: number) {
  fill(['#040411', '#14102a', '#2e1d2d']);
  const cx = 640,
    cy = 380;
  sphere(cx, cy, 290, ['#fff4ea', '#c9b9dd', '#6d5fc4', '#1e1f55'], -0.1, -0.2);
  stripes.forEach((s) => line(s.map(([x, y]) => [cx + x, cy + y]), '#2a1d3a', 4));
  const n = Math.round(101 * ease(t, cue('counted') - 0.2, cue('counted') + 5));
  for (let i = 0; i < n; i++) {
    const s = stripes[i % 4],
      p = s[Math.floor(hash(i + 50) * 60)];
    const x = cx + p[0],
      y = cy + p[1];
    lensGlow(x, y, 14, '#fff4ea', 0.6 + 0.3 * Math.sin(g * 3 + i));
    dot(x, y, 2.2, '#ffffff');
  }
  counter(n, 1150, 160, on(t, 'counted', 1), 64, ink, 'right');
  label('separate geysers', 1150, 200, on(t, 'counted', 1), 20, muted, 'right');
  label('the south pole, from below · schematic', 110, 670, 1, 16, muted);
  label('≈ 135 km long each', 110, 160, ease(t, 0.6, 1.6), 22, lime);
}
function eRing(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 100, 19, 1);
  const cx = 640,
    cy = 380;
  for (let r = 300; r < 540; r += 6) {
    c.strokeStyle = `rgba(169,156,240,${0.05 * Math.exp(-(((r - 420) / 90) ** 2)) * (0.3 + 0.7 * on(t, 'supply one', 3))})`;
    c.lineWidth = 6;
    c.beginPath();
    c.ellipse(cx, cy, r, r * 0.2, 0, 0, tau);
    c.stroke();
  }
  realSaturn(cx, cy, 110);
  const a = t * 0.3;
  const ex = cx + 420 * Math.cos(a),
    ey = cy + 420 * 0.2 * Math.sin(a);
  for (let i = 0; i < 90; i++) {
    const back = hash(i) * 2.2,
      aa = a - back;
    dot(cx + (420 + (hash(i + 1) - 0.5) * 60 * back) * Math.cos(aa), cy + 420 * 0.2 * Math.sin(aa) + (hash(i + 2) - 0.5) * 20 * back, 1.4, '#d6d0ff');
  }
  sphere(ex, ey, 8, ['#ffffff', '#d6d0ff', '#6d5fc4']);
  label('Enceladus', ex, ey - 20, 1, 16, ink, 'center');
  label('the E ring, made from its spray', 640, 110, on(t, 'supply one', 1), 22, ink, 'center');
  label('where was all that water coming from?', 640, 650, on(t, 'where was all', 1), 24, coral, 'center');
}

// ── 11 The wobble that gave it away ───────────────────────────────────────
function layered(x: number, y: number, r: number, rock: number, ocean: number) {
  // Shell, optional ocean, rocky core; the shell is rotated by `rock`.
  if (ocean > 0) sphere(x, y, r * 0.86, ['#a99cf0', '#3b3c9a', '#1e1f55'], -0.3, -0.3);
  sphere(x, y, r * (ocean > 0 ? 0.62 : 0.86), ['#c46d65', '#873f40', '#2e1d2d'], -0.3, -0.3);
  c.save();
  c.translate(x, y);
  c.rotate(rock);
  c.strokeStyle = '#f4ecf6';
  c.lineWidth = r * 0.14;
  c.beginPath();
  c.arc(0, 0, r * 0.93, 0, tau);
  c.stroke();
  c.fillStyle = '#2a1d3a';
  c.beginPath();
  c.arc(0, -r * 0.93, r * 0.06, 0, tau);
  c.fill();
  c.restore();
}
function wobble(t: number, g: number) {
  fill(['#040411', '#14102a', '#2e1d2d']);
  stars(g, 80, 23, 1);
  const solid = on(t, 'too large', 1.2),
    float = on(t, 'only made sense', 1.2);
  const sw = Math.sin(t * 1.8);
  if (solid < 0.05) {
    layered(640, 370, 200, 0.12 * sw, 0);
    label('a crater, tracked over seven years', 640, 650, on(t, 'tracking craters', 1), 22, ink, 'center');
    label('measured wobble', 640, 110, on(t, 'measured that wobble', 1), 22, lime, 'center');
  } else {
    c.globalAlpha = solid;
    layered(360, 370, 170, 0.03 * sw, 0);
    label('if frozen solid: a tiny wobble', 360, 600, 1, 21, muted, 'center');
    c.globalAlpha = float;
    layered(920, 370, 170, 0.12 * sw, 1);
    label('if the shell floats on an ocean', 920, 600, 1, 21, ink, 'center');
    label('matches the measurement', 920, 636, on(t, 'separated from the', 1), 21, lime, 'center');
    c.globalAlpha = 1;
    label('2015: a global ocean beneath the ice', 640, 110, on(t, 'the team announced', 1), 24, ink, 'center');
  }
  label('schematic, wobble exaggerated', 160, 680, 1, 15, muted);
}
const oceanArtPhoto = photo('oceanArtPhoto', () => P.oceanArt, 0.55, 0.5, 'Enceladus’s ocean, an artist’s rendering (not to scale) · NASA/JPL-Caltech', 1.04, 0.03);

// ── 12 Tasting an ocean from orbit ────────────────────────────────────────
const jetBluePhoto = photo('jetBluePhoto', () => P.jetBlue, 0.6, 0.6, 'Jets of ice above the south pole · NASA/JPL/SSI', 1.0, 0.025);
function plumeScene(t: number, g: number, cx = 520) {
  fill(['#040411', '#14102a', '#1e1f55']);
  stars(g, 80, 29, 1);
  // The moon's limb and a fan of spray.
  sphere(cx, 1150, 560, ['#fff4ea', '#c9b9dd', '#6d5fc4', '#1e1f55'], 0, -0.6);
  for (let i = 0; i < 520; i++) {
    const ph = (t * 0.18 + hash(i)) % 1,
      ang = -Math.PI / 2 + (hash(i + 1) - 0.5) * 0.9;
    const d = ph * 560;
    const x = cx + (hash(i + 2) - 0.5) * 220 + Math.cos(ang) * d,
      y = 600 + Math.sin(ang) * d;
    c.globalAlpha = (1 - ph) * 0.85;
    dot(x, y, 2, '#e8e4ff');
  }
  c.globalAlpha = 1;
}
function flythrough(t: number, g: number) {
  plumeScene(t, g);
  const lap = (t * 0.16) % 1;
  const sx2 = mix(-60, 1100, lap),
    sy2 = 300 + 30 * Math.sin(lap * 3);
  line(path((u) => [mix(-60, 1100, u), 300 + 30 * Math.sin(u * 3)], 40), '#f0878f55', 1.4);
  ship(sx2, sy2, 22, 0);
  const items: [string, string][] = [
    ['water vapour', 'its instruments found'],
    ['salt', 'salt'],
    ['carbon dioxide', 'carbon dioxide'],
    ['ammonia', 'ammonia'],
    ['organic molecules', 'organic molecules'],
  ];
  items.forEach(([s, ph], i) => label(s, 1100, 170 + i * 40, on(t, ph, 1), 22, i === 4 ? blush : ink, 'right'));
  label('flying through the spray, again and again', 180, 660, on(t, 'flew straight through', 1), 20, muted);
}
function silica(t: number, g: number) {
  fill(['#1e1f55', '#14102a', '#2e1d2d']);
  // Sea floor with warm water seeping through rock.
  c.fillStyle = grad(0, 520, 0, 200, ['#873f40', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, H + 40);
  for (let x = -40; x <= W + 40; x += 16) c.lineTo(x, 540 + 18 * Math.sin(x / 50) + 10 * hash(Math.floor(x / 16)));
  c.lineTo(W + 40, H + 40);
  c.fill();
  lensGlow(640, 560, 180, '#f0878f', 0.5);
  for (let i = 0; i < 60; i++) {
    const ph = (t * 0.2 + hash(i)) % 1;
    const x = 640 + (hash(i + 1) - 0.5) * 260 * (0.4 + ph),
      y = 540 - ph * 420;
    c.globalAlpha = 1 - ph;
    dot(x, y, 2.4, '#fff4ea');
    c.globalAlpha = 1;
  }
  label('tiny grains of silica, traced to Enceladus', 640, 110, on(t, 'grains of silica', 1), 22, ink, 'center');
  label('they form where hot water flows through rock', 640, 650, on(t, 'hot water flows', 1), 22, blush, 'center');
  label('schematic', 1180, 680, 1, 15, muted, 'right');
}

// ── 13 Hydrogen from the deep ─────────────────────────────────────────────
function deepPass(t: number, g: number) {
  plumeScene(t, g, 640);
  const u = ease(t, 0.3, 9);
  const x = mix(-40, 1320, u),
    y = 560 - 200 * (1 - Math.sin(u * Math.PI));
  line(path((q) => [mix(-40, 1320, q * u), 560 - 200 * (1 - Math.sin(q * u * Math.PI))], 60), '#f0878fcc', 2);
  ship(x, y, 20, Math.atan2(-200 * Math.PI * Math.cos(u * Math.PI), 1360));
  const a = ease(t, 3.5, 4.5);
  arrow(700, 562, 700, 606, `rgba(221,246,94,${a})`, 2);
  label('49 km above the surface', 724, 590, a, 24, lime);
  label('28 October 2015 · the deepest pass', 640, 110, ease(t, 0.5, 1.5), 24, ink, 'center');
}
function hydrogen(t: number, g: number) {
  fill(['#040411', '#14102a', '#2e1d2d']);
  const x0 = 180,
    w = 920,
    y = 330;
  const k = ease(t, 0.4, 2);
  c.fillStyle = grad(x0, 0, w, 0, ['#3b3c9a', '#a99cf0']);
  c.fillRect(x0, y, w * 0.98 * k, 60);
  c.fillStyle = lime;
  c.globalAlpha = on(t, 'about one', 1) || ease(t, 2, 3);
  c.fillRect(x0 + w * 0.98, y, w * 0.01 * 1, 60);
  c.globalAlpha = 1;
  c.fillStyle = '#f0878f';
  c.fillRect(x0 + w * 0.99, y, w * 0.01, 60);
  label('the plume’s gas', 640, 200, ease(t, 0.3, 1.3), 22, muted, 'center');
  label('water ≈ 98 %', x0 + 20, y + 40, k, 24, ink);
  const h = ease(t, 2, 3);
  arrow(1060, 470, x0 + w * 0.985, y + 66, `rgba(221,246,94,${h})`, 2);
  label('molecular hydrogen ≈ 1 %', 1090, 500, h, 26, lime, 'right');
}
const ventsPhoto = photo('ventsPhoto', () => P.vents, 0.5, 0.62, 'Hydrothermal activity on Enceladus, an illustration · NASA/JPL-Caltech/SwRI', 1.04, 0.025, (t) => {
  label('on Earth: microbes live on hydrogen + carbon dioxide', 640, 110, on(t, 'on earth', 1), 22, ink, 'center');
});

// ── 14 Almost everything life needs ───────────────────────────────────────
function needs(t: number, g: number) {
  dusk(g, 0.3);
  const cols: [string, string, number][] = [
    ['liquid water', 'had the water', 300],
    ['a source of energy', 'the energy', 640],
    ['the right chemistry', 'phosphates', 980],
  ];
  cols.forEach(([s, ph, x], i) => {
    const a = ease(t, 0.5 + i * 0.5, 1.5 + i * 0.5);
    c.globalAlpha = a;
    c.strokeStyle = '#c9b9dd55';
    c.lineWidth = 1.5;
    c.strokeRect(x - 145, 200, 290, 300);
    c.globalAlpha = 1;
    label(s, x, 250, a, 24, ink, 'center');
    const ok = on(t, ph, 1);
    label('✓', x, 440, ok, 64, i === 2 ? blush : ink, 'center', 'title');
  });
  // Elements of life; phosphorus lights last.
  const els = ['C', 'H', 'N', 'O', 'P', 'S'];
  els.forEach((e, i) => {
    const lit = e === 'P' ? on(t, 'phosphates', 1) : 1;
    label(e, 920 + (i % 3) * 60, 305 + Math.floor(i / 3) * 42, ease(t, 1.5, 2.5) * (0.35 + 0.65 * lit), 30, e === 'P' ? coral : muted, 'center', 'title');
  });
  label('phosphates in the plume’s ice grains (2023)', 640, 590, on(t, 'phosphates', 1), 22, ink, 'center');
}
const tectonicPhoto = photo('tectonicPhoto', () => P.tectonic, 0.55, 0.55, 'Enceladus, October 2008 · NASA/JPL/SSI', 1.05, 0.03, (t) => {
  label('one of the best places to look for life', 640, 120, ease(t, 0.8, 1.8), 24, ink, 'center');
});

// ── 15 The day the Earth smiled ───────────────────────────────────────────
const earthAt = [0.614, 0.723];
function smiledView(t: number, zoomTo: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = mix(1.0 + 0.02 * t, 2.6, zoomTo);
  const fx = mix(0.5, earthAt[0], zoomTo),
    fy = mix(0.5, earthAt[1], zoomTo);
  framed(P.smiled, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  return framedPoint(P.smiled, W / 2, H / 2, W + 80, H + 80, z, fx, fy, earthAt[0], earthAt[1]);
}
function smiledPhoto(t: number) {
  smiledView(t, 0);
  scrim();
  const mine = shotCue.key.split('~')[0] === 'smiledPhoto';
  label('The Day the Earth Smiled, 19 July 2013 · NASA/JPL-Caltech/SSI', 80, 670, ease(t, 0.5, 1.5) * (mine ? clamp((shotCue.left - 0.5) / 0.8) : 0), 21, muted);
  label('Saturn hides the Sun; the rings glow', 640, 110, on(t, 'the sun was hidden', 1), 22, ink, 'center');
}
function smiledEarth(t: number) {
  const z = ease(t, 0, 7);
  const [x, y] = smiledView(t, z);
  const a = ease(t, 3, 4.5);
  c.strokeStyle = `rgba(255,217,201,${a})`;
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(x, y, 26, 0, tau);
  c.stroke();
  label('Earth', x + 36, y + 6, a, 22, ink);
  const ins = ease(t, 4.5, 6);
  if (ins > 0.01) {
    c.save();
    c.globalAlpha = ins;
    framed(P.earthCrop, 1020, 380, 300, 300, 1.0 + 0.01 * t, 0.5, 0.5);
    c.strokeStyle = '#ffd9c988';
    c.lineWidth = 1.2;
    c.strokeRect(870, 230, 300, 300);
    c.restore();
    label('enlarged from the mosaic', 1020, 560, ins, 17, muted, 'center');
  }
  label('≈ 1.44 billion km away', 640, 110, on(t, 'billion', 1) || a, 22, lime, 'center');
  label('people around the world waved', 640, 640, on(t, 'invited to step', 1), 22, ink, 'center');
}

// ── 17 The problem with a working spacecraft ──────────────────────────────
function fuelGauge(t: number, g: number) {
  dusk(g, 0.3);
  const cx = 640,
    cy = 420,
    r = 220;
  c.strokeStyle = '#c9b9dd55';
  c.lineWidth = 18;
  c.beginPath();
  c.arc(cx, cy, r, Math.PI, tau);
  c.stroke();
  c.strokeStyle = '#f0878f';
  c.beginPath();
  c.arc(cx, cy, r, Math.PI, Math.PI * 1.12);
  c.stroke();
  const v = mix(0.55, 0.04, ease(t, 0.5, 6));
  const a = Math.PI + v * Math.PI;
  line([[cx, cy], [cx + (r - 30) * Math.cos(a), cy + (r - 30) * Math.sin(a)]], ink, 4);
  dot(cx, cy, 8, ink);
  label('E', cx - r, cy + 40, 1, 24, coral, 'center', 'title');
  label('F', cx + r, cy + 40, 1, 24, muted, 'center', 'title');
  label('fuel', cx, cy + 50, 1, 22, muted, 'center', 'caps');
  label('no fuel: no steering', cx, 140, on(t, 'no longer be steered', 1), 24, ink, 'center');
  label('schematic', 1180, 680, 1, 15, muted, 'right');
}
function drift(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 80, 31, 1);
  const cx = 640,
    cy = 380;
  [[150, 'Enceladus'], [440, 'Titan']].forEach(([r, n], i) => {
    c.strokeStyle = i ? '#ffd9c966' : '#d6d0ff66';
    c.lineWidth = 1.4;
    c.beginPath();
    c.ellipse(cx, cy, r as number, (r as number) * 0.42, 0, 0, tau);
    c.stroke();
    const a = 0.8 + i * 2 + t * (i ? 0.12 : 0.5);
    const x = cx + (r as number) * Math.cos(a),
      y = cy + (r as number) * 0.42 * Math.sin(a);
    if (i) titanBall(x, y, 13);
    else sphere(x, y, 8, ['#ffffff', '#d6d0ff', '#6d5fc4']);
    label(n as string, x, y - 22, 1, 16, muted, 'center');
  });
  realSaturn(cx, cy, 50);
  // Uncontrolled orbit precessing for decades.
  for (let k = 0; k < 14; k++) {
    const rot = k * 0.45 + t * 0.05;
    const pts = path((u) => {
      const E = u * tau,
        x = 300 * (Math.cos(E) - 0.5),
        y = 300 * 0.86 * Math.sin(E);
      return [cx + (x * Math.cos(rot) - y * Math.sin(rot)), cy + (x * Math.sin(rot) + y * Math.cos(rot)) * 0.42];
    }, 90);
    line(pts, `rgba(240,135,143,${0.05 + 0.35 * ease(t, k * 0.6, k * 0.6 + 1) * (k === 13 ? 2 : 0.5)})`, 1);
  }
  const risk = on(t, 'crash into a moon', 1);
  label('uncontrolled, for decades', 640, 110, on(t, 'an uncontrolled', 1), 22, ink, 'center');
  label('might still carry hardy microbes from Earth', 640, 610, on(t, 'hardy microbes', 1), 22, coral, 'center');
  label('could one day crash into a moon', 640, 646, risk, 20, muted, 'center');
  label('schematic', 1180, 680, 1, 15, muted, 'right');
}
function disposal(t: number, g: number) {
  fill(['#040411', '#14102a', '#2e1d2d']);
  stars(g, 100, 37, 1);
  realSaturn(760, 400, 230);
  const u = ease(t, 0.5, 6);
  const pts = path((q) => [mix(120, 640, q * u), mix(120, 360, q * u) - 60 * Math.sin(q * u * Math.PI)], 50);
  line(pts, '#f0878fcc', 2);
  const end = pts[pts.length - 1];
  ship(end[0], end[1], 14, 0.5, 1 - ease(t, 6, 7));
  label('the only safe place left: Saturn itself', 110, 640, on(t, 'saturn itself', 1), 26, ink);
}

// ── 18 Into the gap ───────────────────────────────────────────────────────
const finaleArtPhoto = photo('finaleArtPhoto', () => P.finaleArt, 0.5, 0.5, 'Cassini diving between Saturn and its rings, an illustration · NASA/JPL-Caltech', 1.04, 0.03, (t) => {
  label('where no spacecraft had ever been', 640, 110, on(t, 'had ever been', 1), 22, ink, 'center');
});
function finaleOrbit(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 100, 41, 1);
  const cx = 420,
    cy = 380;
  const bent = on(t, 'a final close pass', 3);
  line(finaleLoop(cx, cy, 120 * 2.6, -0.3, 520, 0.4), `rgba(201,182,255,${0.5 - 0.35 * bent})`, 1.5);
  line(finaleLoop(cx, cy, 120, -0.3, 520, 0.62), `rgba(240,135,143,${bent})`, 2.2);
  realSaturn(cx, cy, 120);
  titanBall(1060, 200, 26);
  label('Titan, 22 April 2017', 1060, 250, ease(t, 0.6, 1.6), 18, blush, 'center');
  const gap = on(t, 'narrow gap', 1);
  c.strokeStyle = `rgba(221,246,94,${gap})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(cx + 120 * 1.14 * Math.cos(-0.3), cy + 120 * 1.14 * Math.sin(-0.3), 34, 0, tau);
  c.stroke();
  // Magnified inset of the gap.
  c.globalAlpha = gap;
  c.fillStyle = '#0d0a1ee0';
  c.fillRect(760, 440, 420, 180);
  c.fillStyle = grad(760, 0, 120, 0, ['#ffe1cf', '#c46d65']);
  c.fillRect(760, 440, 90, 180);
  c.fillStyle = grad(1020, 0, 160, 0, ['#a99cf0', '#6d5fc4']);
  c.fillRect(1030, 440, 150, 180);
  arrow(860, 530, 1020, 530, '#ddf65e', 2);
  arrow(1020, 530, 860, 530, '#ddf65e', 2);
  c.globalAlpha = 1;
  label('clouds', 805, 650, gap, 16, muted, 'center');
  label('rings', 1105, 650, gap, 16, muted, 'center');
  label('≈ 2,000 km', 940, 510, gap, 22, lime, 'center');
  label('schematic', 104, 680, 1, 15, muted);
}
function shield(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  // Saturn's limb below, the rings above: the gap, from a real Cassini view.
  c.save();
  c.globalAlpha = 0.85;
  cover(P.beforePlunge, 1.25 + 0.02 * t, 0.35, 0.6);
  c.restore();
  c.fillStyle = grad(0, 0, 0, H, ['#0d0a1e55', '#0d0a1e99', '#0d0a1e33']);
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 140; i++) {
    const x = W + 40 - ((t * (320 + 320 * hash(i)) + hash(i + 1) * W) % (W + 120)),
      y = 120 + hash(i + 2) * 480;
    line([[x, y], [x + 26, y]], '#e8e4ff66', 1);
  }
  const bob = 6 * Math.sin(t * 0.8);
  lensGlow(720, 380 + bob, 160, '#ffd9c9', 0.12);
  ship(700, 380 + bob, 120, 0, 1, true);
  label('dish antenna forward, as a shield', 640, 140, on(t, 'as a shield', 1), 24, ink, 'center');
  const quiet = on(t, 'then it went', 1);
  for (let k = 0; k < 3; k++) {
    c.strokeStyle = `rgba(201,185,221,${(1 - quiet) * 0.5})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(820, 380 + bob, 90 + k * 30 + ((t * 30) % 30), Math.PI * 1.1, Math.PI * 1.4);
    c.stroke();
  }
  label('radio silence', 640, 190, quiet, 26, coral, 'center');
  label('Saturn and rings: Cassini image · spacecraft: schematic', 1180, 690, 1, 14, muted, 'right');
  label('no one knew how much debris was in the gap', 640, 190, on(t, 'no one knew', 1) * (1 - quiet), 22, muted, 'center');
}

// ── 19 Twenty-two dives ───────────────────────────────────────────────────
function diveCount(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 100, 43, 1);
  const cx = 470,
    cy = 380;
  const n = Math.min(22, Math.floor(lim((t - 0.8) * 1.3, 0, 22)));
  for (let k = 0; k < n; k++) line(finaleLoop(cx, cy, 130, -0.3 + k * 0.012, 520, 0.62), `rgba(240,135,143,${k === n - 1 ? 0.95 : 0.16})`, k === n - 1 ? 2 : 1);
  realSaturn(cx, cy, 130);
  counter(n, 1090, 170, ease(t, 0.8, 1.6), 72, ink, 'right');
  label('dives of 22', 1090, 206, ease(t, 0.8, 1.6), 20, muted, 'right');
  label('one every ≈ 6.5 days', 1090, 560, on(t, 'six and a half', 1) || ease(t, 3, 4), 20, ink, 'right');
  label('> 100,000 km/h through the gap', 1090, 600, on(t, 'per hour', 1), 22, lime, 'right');
  label('it made it through', 1090, 640, on(t, 'made it through', 1), 20, blush, 'right');
  label('schematic', 104, 680, 1, 15, muted);
}
const overLimbPhoto = photo('overLimbPhoto', () => P.overLimb, 0.5, 0.5, 'The rings, seen from just above Saturn’s clouds, 28 May 2017 · NASA/JPL-Caltech/SSI', 1.03, 0.03, (t) => {
  label('emptier than feared: grains like smoke', 640, 120, on(t, 'like smoke', 1), 22, ink, 'center');
});

// ── 20 Rain from the rings ────────────────────────────────────────────────
function ringRain(t: number, g: number) {
  fill(['#040411', '#14102a', '#1e1f55']);
  // Innermost ring above, the planet's limb below; grains fall along curved field lines.
  c.fillStyle = grad(0, 70, 0, 60, ['#a99cf000', '#a99cf0aa', '#a99cf000']);
  c.fillRect(-40, 70, W + 80, 70);
  label('innermost ring', 110, 170, ease(t, 0.5, 1.5), 18, muted);
  c.fillStyle = grad(0, 520, 0, 220, ['#c46d65', '#63374a', '#2e1d2d']);
  c.beginPath();
  c.ellipse(640, 1500, 1500, 960, 0, 0, tau);
  c.fill();
  lensGlow(640, 560, 500, '#f0878f', 0.25);
  label('Saturn’s upper atmosphere', 110, 660, ease(t, 0.5, 1.5), 18, muted);
  for (let j = 0; j < 7; j++) {
    const x0 = 140 + j * 170;
    line(path((u) => [x0 + 80 * Math.sin(u * 1.6), mix(110, 560, u)], 30), '#a99cf033', 1.2);
  }
  const k = on(t, 'raining into', 2);
  for (let i = 0; i < 160 * k; i++) {
    const j = i % 7,
      ph = (t * (0.12 + 0.1 * hash(i)) + hash(i + 3)) % 1;
    const x = 140 + j * 170 + 80 * Math.sin(ph * 1.6) + (hash(i + 4) - 0.5) * 30,
      y = mix(110, 560, ph);
    dot(x, y, 1.8, i % 5 ? '#e8e4ff' : '#ffd9c9');
  }
  label('ice, dust, methane, ammonia', 1100, 260, on(t, 'ice grains', 1), 22, ink, 'right');
  label('up to ≈ 10,000 kg every second', 1100, 300, on(t, 'every second', 1), 24, lime, 'right');
  label('schematic', 1100, 680, 1, 15, muted, 'right');
}
function beltAndField(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 100, 47, 1);
  const cx = 520,
    cy = 380;
  const belt = on(t, 'radiation belt', 1.5);
  const torus = (from: number, to: number) => {
    for (const [wd, al] of [[22, 0.12], [12, 0.25], [5, 0.6]] as [number, number][]) {
      c.strokeStyle = `rgba(240,135,143,${al * belt * (0.8 + 0.2 * Math.sin(g * 2))})`;
      c.lineWidth = wd;
      c.beginPath();
      c.ellipse(cx, cy, 140 * 1.1, 140 * 0.3, 0, from, to);
      c.stroke();
    }
  };
  torus(Math.PI, tau);
  realSaturn(cx, cy, 140);
  torus(0, Math.PI);
  arrow(cx + 250, cy + 150, cx + 150, cy + 50, `rgba(240,135,143,${belt})`, 2);
  label('a new radiation belt, just inside the rings', cx + 250, cy + 176, belt, 20, coral, 'center');
  const f = on(t, 'magnetic field', 1.2);
  line([[cx, cy - 260], [cx, cy + 260]], `rgba(244,236,246,${f})`, 2);
  line([[cx - 2, cy - 260], [cx + 2, cy + 260]], `rgba(240,135,143,${on(t, 'lined up', 1)})`, 2);
  label('spin axis', cx + 14, cy - 240, f, 18, ink);
  label('magnetic axis', cx + 14, cy - 214, on(t, 'lined up', 1), 18, coral);
  label('tilt < 0.0095°', 1100, 330, on(t, 'lined up', 1), 34, lime, 'right', 'title');
  label('Earth’s: ≈ 11°', 1100, 372, on(t, 'no theory', 1), 20, muted, 'right');
  label('no theory predicted this', 1100, 410, on(t, 'no theory', 1), 20, ink, 'right');
}

// ── 21 Weighing the rings ─────────────────────────────────────────────────
function weigh(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 80, 53, 1);
  saturn(160, 380, 300, { lat: 0.05, roll: 0, lon: 0.1, rings: false });
  for (let i = 0; i < 40; i++) {
    c.fillStyle = `rgba(${169 - i},${156 - i},240,${0.25 + 0.6 * hash(i + 80)})`;
    c.fillRect(920 + i * 10, 300, 8, 160);
  }
  label('rings', 1100, 490, 1, 18, muted, 'center');
  const sxp = 640 + 20 * Math.sin(t * 0.5);
  ship(sxp, 380, 24, 0);
  const a = on(t, 'felt the pull', 1);
  arrow(sxp - 40, 380, 520, 380, `rgba(244,236,246,${a})`, 3);
  arrow(sxp + 40, 380, 860, 380, `rgba(169,156,240,${a})`, 2);
  const r = on(t, 'radio signal', 1);
  for (let k = 0; k < 4; k++) {
    const yy = 380 - 60 - k * 40 - ((t * 40) % 40);
    c.strokeStyle = `rgba(221,246,94,${r * (0.8 - k * 0.18)})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(sxp, 380, 340 - yy, Math.PI * 1.35, Math.PI * 1.65);
    c.stroke();
  }
  label('tiny shifts in the radio signal, back to Earth', 640, 120, r, 22, ink, 'center');
  label('schematic', 1180, 680, 1, 15, muted, 'right');
}
function ringsVsMimas(t: number, g: number) {
  dusk(g, 0.3);
  const tip = 0.12 * ease(t, 1, 3);
  const cx = 640,
    cy = 330;
  const L = [cx - 320 * Math.cos(tip), cy + 320 * Math.sin(tip)],
    Rr = [cx + 320 * Math.cos(tip), cy - 320 * Math.sin(tip)];
  line([L, Rr], ink, 4);
  for (let i = 0; i < 12; i++) {
    c.fillStyle = `rgba(169,156,240,${0.4 + 0.5 * hash(i + 3)})`;
    c.fillRect(L[0] - 80 + i * 13, L[1] - 30, 11, 26);
  }
  label('all the rings', L[0], L[1] - 50, 1, 20, ink, 'center');
  sphere(Rr[0], Rr[1] - 70, 66, ['#fff4ea', '#c9b9dd', '#3b3c9a', '#120f2c']);
  label('Mimas', Rr[0], Rr[1] - 156, 1, 20, ink, 'center');
  c.fillStyle = '#c9b9dd';
  c.beginPath();
  c.moveTo(cx, cy);
  c.lineTo(cx - 40, cy + 140);
  c.lineTo(cx + 40, cy + 140);
  c.fill();
  label('rings ≈ 0.41 × the mass of Mimas', 640, 560, on(t, 'less than half', 1) || ease(t, 1, 2), 26, lime, 'center');
  label('maybe only tens of millions of years old · still debated', 640, 610, on(t, 'tens of millions', 1), 20, ink, 'center');
}
function windDepth(t: number, g: number) {
  fill(['#040411', '#14102a', '#2e1d2d']);
  const cx = 640,
    cy = 720,
    r = 560;
  c.fillStyle = grad(0, cy - r, 0, r, ['#ffe1cf', '#c46d65', '#63374a', '#2e1d2d']);
  c.beginPath();
  c.arc(cx, cy, r, Math.PI, tau);
  c.fill();
  const d = on(t, 'reach about', 2);
  const depth = r * (9000 / 58232) * d;
  c.fillStyle = `rgba(240,135,143,${0.35 * d})`;
  c.beginPath();
  c.arc(cx, cy, r, Math.PI, tau);
  c.arc(cx, cy, r - depth, tau, Math.PI, true);
  c.fill();
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + 0.2 + (i / 14) * (Math.PI - 0.4),
      rr = r - 20 - (i % 3) * depth * 0.3;
    const x = cx + rr * Math.cos(a),
      y = cy + rr * Math.sin(a);
    arrow(x, y, x - 30 * Math.sin(a), y + 30 * Math.cos(a), `rgba(255,244,234,${0.3 + 0.5 * ease(t, 0.5, 1.5)})`, 2);
  }
  label('Saturn’s bands of wind', 640, 110, ease(t, 0.3, 1.3), 22, ink, 'center');
  label('≈ 9,000 km deep', 640, 560, d, 30, lime, 'center', 'title');
  label('cross-section, schematic', 1180, 680, 1, 15, muted, 'right');
}

// ── 22 The last look around ───────────────────────────────────────────────
function goodbyeKiss(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 100, 59, 1);
  titanBall(1040, 220, 70);
  realSaturn(300, 470, 110);
  const u = ease(t, 0.5, 9);
  const pts = path((q) => {
    const s = q * u;
    return [mix(1240, 360, s) - 140 * Math.sin(s * Math.PI), mix(80, 470, s * s)];
  }, 70);
  line(pts, '#f0878fcc', 2);
  const e = pts[pts.length - 1];
  ship(e[0], e[1], 12, 2.3);
  label('11 September 2017: the “goodbye kiss”', 640, 640, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('≈ 119,000 km from Titan', 1040, 330, on(t, 'from far away', 1), 20, lime, 'center');
  label('schematic', 1180, 680, 1, 15, muted, 'right');
}
const encSetPhoto = photo('encSetPhoto', () => P.encSet, 0.5, 0.42, 'Enceladus sets behind Saturn, 13 September 2017 · NASA/JPL-Caltech/SSI', 1.06, 0.035);
const lastTitanPhoto = squarePhoto('lastTitanPhoto', () => P.lastTitan, 'A last look at Titan, 13 September 2017 · NASA/JPL-Caltech/SSI');
const ringscapePhoto = photo('ringscapePhoto', () => P.ringscape, 0.5, 0.55, 'Finale ringscape, 13 September 2017 · NASA/JPL-Caltech/SSI', 1.05, 0.03);
function finalPhoto(t: number, g: number) {
  cover(P.final, 1.0 + 0.012 * t, 0.5, 0.5);
  scrim(200);
  const mine = shotCue.key.split('~')[0] === 'finalPhoto';
  label('Cassini’s final image: the entry site, on the night side', 640, 676, ease(t, 0.5, 1.5) * (mine ? clamp((shotCue.left - 0.5) / 0.8) : 0), 20, muted, 'center');
  label('14 September 2017, 19:59 UTC', 640, 110, ease(t, 0.8, 1.8), 22, ink, 'center');
}

// ── 23 The final signal ───────────────────────────────────────────────────
function entryStreak(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const stop = cue('the signal stopped'),
    black = ease(t, stop + 0.5, stop + 1.3);
  // Saturn's curved limb from one of Cassini's last views, pushing in slowly.
  cover(P.beforePlunge, 1.35 + 0.012 * t, 0.3, 0.42);
  c.fillStyle = grad(0, 0, W, H, ['#0d0a1e88', '#0d0a1e22']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const sink = ease(t, 0.5, stop);
  const push = on(t, 'push it off course', 1),
    lost = on(t, 'and then lost', 1);
  // Attitude: steady, then nudged by the thin air, then fought, then gone.
  const wob = 0.06 * Math.sin(t * 1.3) + push * 0.18 * Math.sin(t * 3.1) * (1 - 0.5 * on(t, 'thrusters fought', 1)) + lost * 1.4 * ease(t, cue('and then lost'), stop + 1);
  const x = mix(520, 600, sink),
    y = mix(250, 330, sink);
  const heat = ease(t, 2, stop);
  lensGlow(x + 70, y + 20, 60 + 120 * heat, '#ffd9c9', 0.2 + 0.6 * heat);
  for (let i = 0; i < 40; i++) {
    const ph = (t * 1.6 + hash(i)) % 1;
    const yy = y + (hash(i + 1) - 0.5) * 90;
    line([[x + 60 + ph * 560, yy], [x + 100 + ph * 560, yy]], `rgba(255,225,207,${(1 - ph) * (0.2 + 0.8 * heat)})`, 1.5);
  }
  ship(x, y, 78, -0.35 + wob, 1, true);
  const thr = on(t, 'thrusters fought', 1) * (1 - lost);
  if (thr > 0.05) for (let k = 0; k < 3; k++) lensGlow(x - 60 + k * 34, y - 34, 14, '#ffffff', thr * (Math.sin(t * 9 + k) > 0.3 ? 0.8 : 0));
  // Telemetry: a live carrier trace that goes flat when the signal stops.
  const ty = 600,
    alive = 1 - clamp((t - stop) / 0.25);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 220; i++) {
    const xx = 110 + i * 4.8;
    const age = (220 - i) / 220 * 2.4; // trace scrolls right to left over 2.4 s
    const live = t - age < stop ? 1 : 0;
    const amp = live * (10 + 6 * Math.sin((t - age) * 1.7)) * (1 + 1.5 * push * Math.abs(Math.sin((t - age) * 5)));
    pts.push([xx, ty + amp * Math.sin((t - age) * 38 + i * 0.4) * (i > 2 ? 1 : 0)]);
  }
  line(pts, `rgba(244,236,246,${0.8 - 0.3 * (1 - alive)})`, 1.6);
  label('signal from Cassini (illustrative trace)', 110, 640, ease(t, 1, 2), 15, muted);
  label('sending everything home, in real time', 110, 120, ease(t, 0.6, 1.6) * (1 - lost), 22, ink);
  label('mass spectrometer sampling the air', 110, 156, on(t, 'mass spectrometer', 1) * (1 - lost), 20, muted);
  label('≈ 111,637 km/h', 1180, 120, on(t, 'per hour', 1), 30, lime, 'right', 'title');
  label('keeping the antenna on Earth', 1180, 160, thr, 20, coral, 'right');
  label('Saturn: Cassini image · spacecraft: schematic', 1180, 690, 1 - black, 14, muted, 'right');
  // The held dark beat after the last signal.
  c.fillStyle = `rgba(4,4,17,${black})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  label('signal lost', 640, 360, ease(t, stop + 0.9, stop + 1.4) * (1 - ease(t, stop + 2.3, stop + 2.9)), 28, ink, 'center', 'title');
}
function lightDelay(t: number, g: number) {
  fill(['#040411', '#0d0a1e', '#14102a']);
  stars(g, 140, 61, 0.5);
  realSaturn(170, 380, 70);
  globe('earth', 1110, 380, 34, { lon: g * 0.05 });
  // The last signal crossing the gap.
  const u = ease(t, 0.5, 10);
  const x = mix(260, 1060, u);
  line([[260, 380], [x, 380]], '#ddf65e55', 2);
  lensGlow(x, 380, 18, '#ddf65e', 0.9 * (1 - ease(t, 10, 11)));
  label('83 minutes at the speed of light', 640, 330, ease(t, 0.6, 1.6), 24, lime, 'center');
  label('15 September 2017 · 11:55 UTC', 900, 460, on(t, 'arrived at', 1) || ease(t, 9.5, 10.5), 24, lime, 'center');
  label('Canberra, Australia', 900, 496, on(t, 'in australia', 1), 20, ink, 'center');
  label('the last signal', 640, 600, on(t, 'the last signal', 1), 22, ink, 'center');
  label('Cassini was already gone', 640, 640, on(t, 'already gone', 1), 22, coral, 'center');
}

// ── 24 Fresh from the ocean ───────────────────────────────────────────────
function grainHit(t: number, g: number) {
  plumeScene(t, g, 260);
  // The dust analyser, drawn as a drum on the spacecraft.
  ship(980, 300, 46, Math.PI);
  c.fillStyle = grad(880, 380, 0, 80, ['#c9b9dd', '#3b3c9a']);
  c.fillRect(880, 360, 90, 70);
  label('dust analyser', 925, 460, ease(t, 0.6, 1.6), 18, muted, 'center');
  const ph = (t * 0.4) % 1;
  const gx = mix(360, 890, ph),
    gy = mix(330, 395, ph);
  dot(gx, gy, 4, '#ffffff');
  line([[gx - 40, gy - 5], [gx, gy]], '#ffffff66', 2);
  if (ph > 0.9) lensGlow(890, 395, 50, '#ddf65e', (1 - (ph - 0.9) * 10) * 0.9);
  label('≈ 18 km/s', 620, 300, on(t, 'per second', 1) || ease(t, 2, 3), 28, lime, 'center', 'title');
  label('a 2008 flight through the plume, reanalysed in 2025', 640, 110, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('grains only minutes old', 640, 640, on(t, 'minutes old', 1), 22, blush, 'center');
}
function spectrum(t: number, g: number) {
  fill(['#040411', '#14102a', '#2e1d2d']);
  const x0 = 160,
    x1 = 1120,
    y0 = 560;
  line([[x0, y0], [x1, y0]], '#c9b9dd88', 1.5);
  label('mass →', x1, y0 + 34, 1, 16, muted, 'right');
  for (let i = 0; i < 60; i++) {
    const x = mix(x0 + 20, x1 - 20, i / 59);
    const water = [3, 7, 11, 15].includes(i) ? 1 : 0;
    const neu = [22, 27, 31, 38, 44, 51].includes(i) ? 1 : 0;
    const h = (water ? 300 : neu ? 170 + 70 * hash(i) : 20 + 30 * hash(i + 1)) * ease(t, 0.5 + i * 0.03, 1.5 + i * 0.03);
    const a = neu ? on(t, 'never been seen', 1) || ease(t, 4, 5) : 1;
    c.fillStyle = neu ? `rgba(240,135,143,${a})` : water ? '#a99cf0' : '#c9b9dd66';
    c.fillRect(x - 5, y0 - h, 10, h);
  }
  label('water', 260, 220, ease(t, 1, 2), 18, muted, 'center');
  label('new organic molecules for Enceladus', 820, 300, on(t, 'never been seen', 1) || ease(t, 4, 5), 22, coral, 'center');
  label('chains and rings of carbon', 820, 336, on(t, 'chains and rings', 1), 20, ink, 'center');
  label('the chemistry comes from the ocean', 640, 650, on(t, 'from the ocean', 1), 22, ink, 'center');
  label('illustrative spectrum, not the measured one', 1110, 110, 1, 15, muted, 'right');
}

// ── 25 Going back ─────────────────────────────────────────────────────────
function rotorcraft(x: number, y: number, s: number, a: number) {
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = '#f4ecf6';
  c.fillRect(x - s, y - s * 0.25, s * 2, s * 0.5);
  for (const dx of [-1.2, 1.2]) {
    line([[x + dx * s, y - s * 0.25], [x + dx * s, y - s * 0.6]], '#c9b9dd', 2);
    line([[x + dx * s - s * 0.7, y - s * 0.6], [x + dx * s + s * 0.7, y - s * 0.6]], '#c9b9dd', 2);
  }
  c.restore();
}
function dragonfly(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.lakesIR, 360, 360, 680, 720, 1.02 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(560, 0, 200, 0, ['#0d0a1e00', '#0d0a1e']);
  c.fillRect(560, -40, 220, H + 80);
  c.fillStyle = '#0d0a1e';
  c.fillRect(760, -40, W, H + 80);
  label('NASA Dragonfly', 800, 170, ease(t, 0.5, 1.5), 34, ink, 'left', 'title');
  label('a nuclear-powered rotorcraft', 800, 210, ease(t, 0.8, 1.8), 20, muted);
  const k = ease(t, 1.5, 6);
  line([[800, 360], [mix(800, 1170, k), 360]], '#c9b9dd88', 2);
  label('launch: July 2028', 800, 330, on(t, 'due to launch', 1) || ease(t, 2, 3), 22, ink);
  label('Titan: late 2034', 1170, 400, on(t, 'reach titan', 1) || ease(t, 4, 5), 22, ink, 'right');
  const hop = (t * 0.25) % 1;
  rotorcraft(mix(820, 1150, hop), 520 - 60 * Math.sin(hop * Math.PI), 18, on(t, 'from site to site', 1));
  line([[800, 560], [1180, 560]], '#873f40', 3);
  label('schematic', 1180, 680, 1, 15, muted, 'right');
}
function l4Plan(t: number, g: number) {
  fill(['#040411', '#14102a', '#1e1f55']);
  stars(g, 120, 67, 1);
  const cx = 470,
    cy = 370,
    r = 230;
  enceladus(cx, cy, r);
  const a = t * 0.5;
  c.strokeStyle = '#c9b9dd66';
  c.lineWidth = 1.4;
  c.beginPath();
  c.ellipse(cx, cy, r * 1.35, r * 0.35, -0.5, 0, tau);
  c.stroke();
  ship(cx + r * 1.35 * Math.cos(a) * Math.cos(-0.5) - r * 0.35 * Math.sin(a) * Math.sin(-0.5), cy + r * 1.35 * Math.cos(a) * Math.sin(-0.5) + r * 0.35 * Math.sin(a) * Math.cos(-0.5), 12, a, on(t, 'an orbiter', 1));
  const land = on(t, 'a lander', 1.5);
  lensGlow(cx + 20, cy + r * 0.92, 30, '#ffd9c9', land);
  dot(cx + 20, cy + r * 0.92, 5 * land, '#ffd9c9');
  label('ESA’s proposed Enceladus mission', 800, 170, ease(t, 0.5, 1.5), 26, ink, 'left', 'title');
  label('orbiter + lander, south-pole region', 800, 220, land, 20, ink);
  label('under study · launch 2042, if approved', 800, 280, on(t, 'under study', 1), 22, ink);
  label('Dec 2026: instrument ideas invited', 800, 330, on(t, 'a workshop invited', 1), 20, muted);
  label('schematic', 1180, 680, 1, 15, muted, 'right');
}

// ── 26 The question it left behind ────────────────────────────────────────
const plumeEnd = photo('plumeEnd', () => P.geysersHi, 0.32, 0.62, 'Jets of ice from Enceladus’s south pole · NASA/JPL/SSI', 1.16, 0.03, (t) => {
  label('is anything alive in that ocean?', 640, 110, ease(t, 0.5, 1.6), 30, ink, 'center', 'title');
  label('water · energy · nearly every ingredient', 640, 150, on(t, 'liquid water', 1), 20, muted, 'center');
});
function jewelEnd(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.jewel, W / 2, H / 2, W + 80, H + 80, 1.12 + 0.02 * t, 0.5, 0.5);
  scrim(300);
  label('Cassini · 1997–2017', 640, 600, ease(t, 0.8, 2), 30, ink, 'center', 'title');
  label('anything we find will have started there', 640, 640, on(t, 'started there', 1), 20, muted, 'center');
}

function credits(t: number) {
  cover(P.beforePlunge, 1.2 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb0', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Cassini images · NASA/JPL-Caltech/Space Science Institute, public domain',
    'Huygens DISR images · ESA/NASA/JPL/University of Arizona',
    'Titan radar and infrared · NASA/JPL-Caltech/ASI/Cornell, Univ. of Arizona, Univ. of Idaho, DLR',
    'Illustrations, labelled on screen · NASA/JPL-Caltech, SwRI · Launch photo · NASA',
    'Orbits, trajectories, cross-sections, charts and the spectrum are schematic',
  ];
  text('Cassini’s Final Dives', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 18));
  text('Mysteries of the Sky', 82, 530, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  plungeStreak,
  plumeOpen,
  title: (t) => title(t),
  launchPhoto,
  cruise,
  arrival,
  rosette,
  tallies,
  lastBend,
  separation,
  descent,
  hFishPhoto,
  hRiverPhoto,
  hSurfaceShot,
  farthest,
  methaneCycle,
  lakesPhoto,
  ligeiaPhoto,
  radarEcho,
  glintGeometry,
  glintPhoto,
  encApproachPhoto,
  encSize,
  fieldDrape,
  fountainsPhoto,
  geysersPhoto,
  geyserCount,
  eRing,
  wobble,
  oceanArtPhoto,
  jetBluePhoto,
  flythrough,
  silica,
  deepPass,
  hydrogen,
  ventsPhoto,
  needs,
  tectonicPhoto,
  smiledPhoto: (t) => smiledPhoto(t),
  smiledEarth: (t) => smiledEarth(t),
  fuelGauge,
  drift,
  disposal,
  finaleArtPhoto,
  finaleOrbit,
  shield,
  diveCount,
  overLimbPhoto,
  ringRain,
  beltAndField,
  weigh,
  ringsVsMimas,
  windDepth,
  goodbyeKiss,
  encSetPhoto,
  lastTitanPhoto,
  ringscapePhoto,
  finalPhoto,
  entryStreak,
  lightDelay,
  grainHit,
  spectrum,
  dragonfly,
  l4Plan,
  plumeEnd,
  jewelEnd,
  credits: (t) => credits(t),
};
arriveByMosaic(['title', 'plumeOpen', 'launchPhoto', 'arrival', 'hFishPhoto', 'hRiverPhoto', 'lakesPhoto', 'ligeiaPhoto', 'glintPhoto', 'encApproachPhoto', 'fountainsPhoto', 'geysersPhoto', 'oceanArtPhoto', 'jetBluePhoto', 'ventsPhoto', 'tectonicPhoto', 'smiledPhoto', 'finaleArtPhoto', 'overLimbPhoto', 'encSetPhoto', 'lastTitanPhoto', 'ringscapePhoto', 'finalPhoto', 'plumeEnd']);
cutTo(['plungeStreak']);
Object.assign(window, { cassiniFrame: episodeFrame(scenes) });
