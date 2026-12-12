// "Voyager 1, One Light-Day Away". The Pale Blue Dot (1990 and 2020), the family
// portrait, the launch, the proof test model, the Earth–Moon crescent, Jupiter, the
// Great Red Spot, Io's plumes, Saturn, Titan, the Golden Record, the Empire State
// Building in gold and DSS-43 are real NASA/JPL images, palette-graded. Routes, the
// heliosphere, the plasma "bell", charts, memory chips and signal delays are schematic.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { cue as phraseAt, lime, hash, on, dusk, sphere, framed, framedPoint, label, stars, photoShot, grad, line, lensGlow, arrow, globe, scrim, chartStrip } from './sky-kit.ts';
import { preparePlanets } from '../index.ts';
import words from './voyager-1/words.json';
import pbd2020Url from './voyager-1/pbd2020.jpg';
import pbd1990Url from './voyager-1/pbd1990.jpg';
import familyUrl from './voyager-1/family.jpg';
import launchUrl from './voyager-1/launch.jpg';
import modelUrl from './voyager-1/testmodel.jpg';
import earthMoonUrl from './voyager-1/earthmoon.jpg';
import jupiterUrl from './voyager-1/jupiter.jpg';
import grsUrl from './voyager-1/grs.jpg';
import ioPlumeUrl from './voyager-1/ioplume.jpg';
import ioLokiUrl from './voyager-1/ioloki.jpg';
import saturnUrl from './voyager-1/saturn.jpg';
import crescentUrl from './voyager-1/saturncrescent.jpg';
import titanDiscUrl from './voyager-1/titandisc.jpg';
import titanHazeUrl from './voyager-1/titanhaze.jpg';
import ringletsUrl from './voyager-1/ringlets.jpg';
import spectroUrl from './voyager-1/spectro.jpg';
import ockerUrl from './voyager-1/ocker.jpg';
import teamUrl from './voyager-1/team.jpg';
import assemblyUrl from './voyager-1/assembly.jpg';
import recordPrepUrl from './voyager-1/recordprep.jpg';
import recordUrl from './voyager-1/record.jpg';
import esbUrl from './voyager-1/esb.jpg';
import dssUrl from './voyager-1/dss43.jpg';

setTimeline(words as [string, number][]);
const raw = {
  pbd: load(pbd2020Url),
  pbd90: load(pbd1990Url),
  family: load(familyUrl),
  launch: load(launchUrl),
  model: load(modelUrl),
  earthMoon: load(earthMoonUrl),
  jupiter: load(jupiterUrl),
  grs: load(grsUrl),
  ioPlume: load(ioPlumeUrl),
  ioLoki: load(ioLokiUrl),
  saturn: load(saturnUrl),
  crescent: load(crescentUrl),
  titan: load(titanDiscUrl),
  titanHaze: load(titanHazeUrl),
  ringlets: load(ringletsUrl),
  spectro: load(spectroUrl),
  ocker: load(ockerUrl),
  team: load(teamUrl),
  assembly: load(assemblyUrl),
  recordPrep: load(recordPrepUrl),
  record: load(recordUrl),
  esb: load(esbUrl),
  dss: load(dssUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
const lifts: Record<string, number> = { pbd: 1.35, pbd90: 1.45, family: 1.3, earthMoon: 1.5, ioPlume: 1.1, titan: 1.0, titanHaze: 1.1, esb: 1.25, crescent: 1.2, spectro: 1.2, team: 0.95, assembly: 0.95 };
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['sun', 'earth', 'jupiter', 'saturn', 'uranus', 'neptune', 'moon'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) {
      if (k === 'ocker') {
        // a real science figure: kept in its own colours so the thin red line stays readable
        const cv = document.createElement('canvas');
        cv.width = img.naturalWidth;
        cv.height = img.naturalHeight;
        cv.getContext('2d')!.drawImage(img, 0, 0);
        P[k] = cv;
      } else P[k] = grade(img, false, lifts[k] ?? 1.05);
    }
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const plateInk = '#2a1d3a';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
// Where Earth sits in each Pale Blue Dot frame (fractions of the image).
const DOT20: [number, number] = [0.5946, 0.5194];
const DOT90: [number, number] = [0.7605, 0.5608];
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function night() {
  c.fillStyle = grad(0, 0, 0, H, ['#07061a', '#0d0a1e', '#160f2a']);
  c.fillRect(-40, -40, W + 80, H + 80);
}
/** A small Voyager silhouette: dish, bus, booms. */
function probe(x: number, y: number, s = 1, rot = 0, a = 1, col = ink) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  lensGlow(0, 0, 40, '#a99cf0', 0.35);
  c.fillStyle = grad(-18, -18, 36, 36, ['#fff4ea', '#c9b9dd', '#6d5fc4']);
  c.beginPath();
  c.ellipse(0, -6, 18, 7, 0, 0, tau);
  c.fill();
  c.fillStyle = col;
  c.fillRect(-6, -2, 12, 9);
  line([[6, 3], [38, 14]], col, 1.6);
  line([[-6, 3], [-30, 12]], col, 1.6);
  line([[0, 6], [-6, 34]], col + 'aa', 1);
  line([[2, 6], [14, 32]], col + 'aa', 1);
  dot(38, 14, 2.2, '#ffd9a8');
  c.restore();
}
function sunAt(x: number, y: number, r: number, a = 1) {
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 5, '#ffe1cf', 0.7);
  sphere(x, y, r, ['#ffffff', '#fff4d8', '#ffd9a8', '#f0878f']);
  c.restore();
}
/** A data stream: little packets marching along a line, which can stop. */
function packets(x0: number, x1: number, y: number, t: number, alive: number, col = blush, dir = 1) {
  for (let i = 0; i < 14; i++) {
    const u = ((t * 0.18 + i / 14) % 1),
      x = dir > 0 ? mix(x0, x1, u) : mix(x1, x0, u);
    c.globalAlpha = alive * Math.sin(u * Math.PI);
    c.fillStyle = col;
    c.fillRect(x - 12, y - 8, 24, 16);
  }
  c.globalAlpha = 1;
}
function carrier(x0: number, x1: number, y: number, t: number, a = 1) {
  c.globalAlpha = a;
  line(path((u) => [mix(x0, x1, u), y + 6 * Math.sin(u * 90 - t * 6)], 360), '#a99cf0', 1.6);
  c.globalAlpha = 1;
}
/** Heliosphere outline: nose to the right, tail to the left; `tail` stretches it. */
function helioShape(cx: number, cy: number, R: number, tail = 1.6, wob = 0, g = 0) {
  return path((u) => {
    const a = u * tau;
    const back = Math.max(0, -Math.cos(a));
    const r = R * (1 + (tail - 1) * back ** 1.5) * (1 + wob * 0.03 * Math.sin(a * 9 + g * 0.6));
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * R * (0.82 + 0.1 * back)];
  }, 220);
}
function fillShape(pts: number[][], fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
function axes(x0: number, y0: number, x1: number, y1: number, xl: string, yl: string) {
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label(xl, x1, y1 + 64, 1, 18, muted, 'right');
  label(yl, x0 - 8, y0 - 16, 1, 18, muted, 'left');
}
/** A real photo in a window on one side, with a title and a line of text on the other. */
function sidePhoto(key: string, title: string, sub: string, o: { x?: number; w?: number; h?: number; fx?: number; fy?: number; z?: number; rate?: number; left?: boolean } = {}) {
  return (t: number, g: number) => {
    dusk(g, 0.45);
    stars(g, 70, 23, 0.4);
    const w = o.w ?? 560,
      h = o.h ?? 640,
      x = o.x ?? (o.left ? 360 : 900);
    framed(P[key], x, 360, w, h, (o.z ?? 1.02) + (o.rate ?? 0.015) * t, o.fx ?? 0.5, o.fy ?? 0.5);
    const tx = o.left ? 720 : 100;
    label(title, tx, 540, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
    label(sub, tx + 2, 590, ease(t, 0.8, 1.7), 22, muted);
  };
}

// ── 01 A day away ─────────────────────────────────────────────────────────
function openPlate(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 2.2 + 0.05 * t,
    fx = DOT20[0] - 0.09;
  framed(P.pbd, W / 2, H / 2, W + 80, H + 80, z, fx, DOT20[1]);
  c.fillStyle = grad(0, 0, W * 0.6, 0, ['#0d0a1ecc', '#0d0a1e55', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.7, H + 80);
  const [ex, ey] = framedPoint(P.pbd, W / 2, H / 2, W + 80, H + 80, z, fx, DOT20[1], DOT20[0], DOT20[1]);
  c.globalAlpha = ease(t, 0.6, 1.6);
  c.strokeStyle = '#fff4e8';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(ex, ey, 30, 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('Earth · 1990', ex, ey + 64, ease(t, 1, 2), 20, ink, 'center');
  label('18 Nov 2026', 110, 520, ease(t, 0.5, 1.5), 40, ink, 'left', 'title');
  label('one light-day from Earth', 112, 566, ease(t, 1, 2), 22, ink);
  label('Pale Blue Dot, 1990 · NASA/JPL-Caltech', 112, 636, ease(t, 1.5, 2.5), 16, muted);
  const size = W / 16,
    fill = ease(t, 3, 6) * 0.3 + ease(t, 6.5, 9.5) * 0.7;
  for (let i = 0; i < 16 * 9; i++) {
    const a2 = hash(i * 3 + 11),
      kind = hash(i * 7 + 5);
    if (a2 > fill) continue;
    const qx = (i % 16) * size,
      qy = Math.floor(i / 16) * size,
      sz = size * (0.55 + 0.45 * clamp((fill - a2) * 8));
    c.save();
    c.beginPath();
    c.rect(qx + (size - sz) / 2, qy + (size - sz) / 2, sz, sz);
    c.clip();
    cover(kind < 0.3 ? P.jupiter : kind < 0.5 ? P.saturn : kind < 0.7 ? P.family : kind < 0.85 ? P.grs : P.pbd, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
}
function signalTrip(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 5, 0.6);
  const ex = 190,
    vx = 1090,
    y = 330;
  globe('earth', ex, y, 70, { lon: g * 0.2 });
  probe(vx, y, 2.2, -0.2);
  c.setLineDash([4, 10]);
  line([[ex + 90, y], [vx - 60, y]], '#c9b9dd55', 1.5);
  c.setLineDash([]);
  const go = lim((t - 0.8) / 5, 0, 1),
    back = lim((t - phraseAt('its answer')) / 5, 0, 1);
  if (go > 0 && go < 1) lensGlow(mix(ex + 90, vx - 60, go), y, 26, '#f0878f', 0.9);
  if (back > 0 && back < 1) lensGlow(mix(vx - 60, ex + 90, back), y + 40, 26, '#ffd9c9', 0.9);
  label('command', mix(ex, vx, 0.5), y - 60, ease(t, 0.8, 1.6), 24, ink, 'center');
  label('24 hours one way', mix(ex, vx, 0.5), y - 24, ease(t, 1.5, 2.5), 26, lime, 'center');
  label('answer: another 24 hours', mix(ex, vx, 0.5), y + 96, on(t, 'its answer', 1), 26, lime, 'center');
  label('Earth', ex, y + 120, 1, 20, muted, 'center');
  label('Voyager 1', vx, y + 120, 1, 20, muted, 'center');
  const hrs = Math.floor(24 * go);
  label(`${String(hrs).padStart(2, '0')} h`, 640, 600, go > 0 && back <= 0 ? 1 : 0, 44, ink, 'center', 'title');
}
function carrierOnly(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 80, 9, 0.4);
  const y1 = 300,
    y2 = 420;
  globe('earth', 150, 360, 80, { lon: g * 0.2 });
  probe(1120, 360, 2.2, -0.2);
  label('data', 260, y1 - 44, 1, 22, muted);
  label('carrier tone', 260, y2 + 60, 1, 22, muted);
  const stop = 1 - ease(t, 2.2, 3.4);
  packets(1040, 250, y1, t, Math.max(0.1, stop), blush, -1);
  carrier(250, 1040, y2, t);
  label('no data since 14 Nov 2026', 1040, y1 - 44, ease(t, 3, 4), 26, coral, 'right');
  label('still there', 1040, y2 + 60, on(t, 'still out there', 1), 26, ink, 'right');
  label('a bare radio tone', 640, 620, on(t, 'bare radio tone', 1), 26, ink, 'center', 'italic');
}
function pbdHero(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.pbd, W / 2, H / 2, W + 80, H + 80, 1.15 + 0.03 * t, DOT20[0], DOT20[1]);
  scrim(200);
  label('Pale Blue Dot Revisited · NASA/JPL-Caltech', 80, 670, ease(t, 0.5, 1.5), 20, muted);
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.pbd, 880, 360, 860, 820, 1.6 + 0.03 * t, DOT20[0], DOT20[1]);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('Voyager 1', 76, 378, ease(t, 0.7, 1.8), 76, ink, 'left', 'title');
  label('One Light-Day Away', 76, 458, ease(t, 0.9, 2), 56, ink, 'left', 'title');
}

// ── 02 The faster twin ────────────────────────────────────────────────────
const launchPhoto = sidePhoto('launch', '5 Sep 1977', 'Voyager 1 lifts off · Titan-Centaur, Cape Canaveral', { w: 520, h: 680, fy: 0.3 });
function twinRoutes(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 90, 11, 0.4);
  const sx = 260,
    sy = 400,
    q = 0.42;
  sunAt(sx, sy, 30);
  const orbit = (r: number) => {
    c.strokeStyle = '#c9b9dd44';
    c.lineWidth = 1.4;
    c.beginPath();
    c.ellipse(sx, sy, r, r * q, 0, 0, tau);
    c.stroke();
  };
  orbit(130);
  orbit(780);
  const at = (r: number, a: number) => [sx + r * Math.cos(a), sy + r * q * Math.sin(a)];
  const start = at(130, 2.2),
    endV2 = at(780, -0.55),
    endV1 = at(780, -0.75);
  label('Earth’s orbit', start[0] - 10, start[1] + 50, 1, 18, muted, 'center');
  label('Jupiter’s orbit', sx + 560, sy + 300, 1, 18, muted, 'center');
  globe('jupiter', at(780, -0.65)[0], at(780, -0.65)[1], 26, { lon: g * 0.3 });
  const curve = (end: number[], bow: number) => (u: number) => [mix(start[0], end[0], u) + bow * Math.sin(u * Math.PI) * 0.3, mix(start[1], end[1], u) - bow * Math.sin(u * Math.PI)] as [number, number];
  const v2 = curve(endV2, 170),
    v1 = curve(endV1, 90);
  line(path(v2, 80), '#a99cf088', 2);
  line(path(v1, 80), '#f0878f88', 2);
  const k = lim(t / 18, 0, 1);
  const p2 = v2(lim(0.1 + k * 0.75, 0, 1)),
    p1 = v1(lim(k * 1.05, 0, 1));
  probe(p2[0], p2[1], 1.1, 0, 1, '#c9b6ff');
  probe(p1[0], p1[1], 1.1, 0, k > 0.03 ? 1 : 0);
  label('Voyager 2 · left 20 Aug', p2[0], p2[1] - 50, 1, 20, lilac, 'center');
  label('Voyager 1 · left 5 Sep', p1[0], p1[1] + 64, k > 0.03 ? 1 : 0, 20, coral, 'center');
  label('a faster route to Jupiter', 1100, 610, ease(t, 0.5, 1.5), 24, ink, 'right');
  label('Dec 1977: Voyager 1 pulls ahead', 1100, 150, on(t, 'by december', 1), 26, ink, 'right');
}
function alignment(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 13, 0.4);
  const sx = 130,
    sy = 640;
  sunAt(sx, sy, 34);
  const bodies: [string, number, number, number][] = [
    ['jupiter', 260, -1.0, 34],
    ['saturn', 480, -0.7, 30],
    ['uranus', 720, -0.5, 22],
    ['neptune', 960, -0.38, 22],
  ];
  bodies.forEach(([, r]) => {
    c.strokeStyle = '#c9b9dd33';
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(sx, sy, r, -Math.PI / 2, 0);
    c.stroke();
  });
  const spin = 0.12 * (1 - ease(t, 0.3, 6));
  const pts = bodies.map(([n, r, a, s], i) => {
    const aa = a - spin * (4 - i);
    const x = sx + r * Math.cos(aa),
      y = sy + r * Math.sin(aa);
    globe(n as 'jupiter', x, y, s, { lon: g * 0.3 });
    label(n[0].toUpperCase() + n.slice(1), x, y + s + 30, 1, 18, muted, 'center');
    return [x, y];
  });
  const k = ease(t, 4, 12);
  const route = path((u) => {
    const f = u * 3,
      i = Math.min(2, Math.floor(f)),
      v = f - i;
    return [mix(pts[i][0], pts[i + 1][0], v), mix(pts[i][1], pts[i + 1][1], v) - 40 * Math.sin(v * Math.PI)];
  }, 90);
  line(route.slice(0, Math.floor(90 * k) + 1), '#ffd9c9cc', 2.2);
  label('one swing to the next', 1080, 150, ease(t, 4, 5), 24, ink, 'right');
  label('about once every 175 years', 1080, 200, on(t, 'once every', 1), 26, ink, 'right', 'italic');
}

// ── 03 A last look home ───────────────────────────────────────────────────
function earthMoon(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 50, 17, 0.2);
  framed(P.earthMoon, 840, 360, 560, 700, 1.0 + 0.01 * t, 0.4, 0.5);
  label('18 Sep 1977', 100, 470, ease(t, 0.5, 1.4), 40, ink, 'left', 'title');
  label('11.66 million km', 102, 520, on(t, 'eleven and a half', 1) || ease(t, 6, 7), 26, lime);
  label('first spacecraft picture of Earth and Moon together', 102, 566, on(t, 'first picture', 1), 20, muted);
  const [ex, ey] = framedPoint(P.earthMoon, 840, 360, 560, 700, 1.0 + 0.01 * t, 0.4, 0.5, 0.49, 0.86);
  const [mx, my] = framedPoint(P.earthMoon, 840, 360, 560, 700, 1.0 + 0.01 * t, 0.4, 0.5, 0.26, 0.17);
  label('Earth', ex + 60, ey + 10, on(t, 'two thin crescents', 1), 18, ink);
  label('Moon', mx + 40, my + 6, on(t, 'the moon smaller', 1), 18, ink);
}
function pbdTease(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 120, 19, 0.3);
  const z = 1.6 + 0.03 * t;
  framed(P.pbd90, 760, 360, 820, 640, z, DOT90[0], DOT90[1]);
  const [ex, ey] = framedPoint(P.pbd90, 760, 360, 820, 640, z, DOT90[0], DOT90[1], DOT90[0], DOT90[1]);
  c.globalAlpha = ease(t, 1, 2);
  c.strokeStyle = '#fff4e8';
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(ex, ey, 26, 0, tau);
  c.stroke();
  c.globalAlpha = 1;
  label('1990', 110, 380, ease(t, 0.5, 1.5), 72, ink, 'left', 'title');
  label('a picture still to come', 114, 430, ease(t, 1, 2), 22, muted);
}

// ── 04 A machine for the dark ─────────────────────────────────────────────
const modelPhoto = sidePhoto('model', 'Voyager', 'the proof test model at JPL, 1976', { w: 540, h: 690, fy: 0.4 });
function bus(x: number, y: number, s: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = grad(-140, -60, 280, 60, ['#fff4ea', '#c9b9dd', '#6d5fc4']);
  c.beginPath();
  c.ellipse(0, -70, 150, 38, 0, 0, tau);
  c.fill();
  c.fillStyle = '#3b3c9a';
  c.beginPath();
  c.moveTo(-60, -40);
  c.lineTo(60, -40);
  c.lineTo(70, 20);
  c.lineTo(-70, 20);
  c.closePath();
  c.fill();
  c.restore();
}
function rtg(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 70, 21, 0.3);
  bus(500, 380, 1.2);
  line([[580, 390], [980, 470]], '#c9b9dd', 3);
  for (let i = 0; i < 3; i++) {
    const x = 760 + i * 80,
      y = 430 + i * 16;
    const heat = 0.6 + 0.3 * Math.sin(g * 3 + i);
    lensGlow(x, y, 70, '#f0878f', 0.35 * heat);
    c.fillStyle = grad(x - 22, y - 34, 44, 68, ['#ffd9c9', '#c46d65', '#63374a']);
    c.fillRect(x - 22, y - 34, 44, 68);
    for (let k = 0; k < 4; k++) {
      const u = (t * 0.6 + k / 4 + i * 0.3) % 1;
      c.globalAlpha = Math.sin(u * Math.PI) * 0.7;
      line(path((v) => [x - 10 + 20 * v, y - 44 - u * 70 + 4 * Math.sin(v * 12 + t * 4)], 20), '#ffd9a8', 1.6);
      c.globalAlpha = 1;
    }
  }
  label('three plutonium generators', 840, 300, ease(t, 0.4, 1.4), 24, ink, 'center');
  label('heat of radioactive decay → electricity', 840, 600, on(t, 'heat of radioactive', 1), 22, muted, 'center');
  label('≈ 470 W at launch', 840, 640, on(t, 'at launch', 1), 28, lime, 'center');
  label('no solar panels', 300, 160, ease(t, 0.4, 1.4), 22, coral);
}
function transmitter(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 90, 27, 0.4);
  bus(360, 380, 1.4);
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.25 + i / 7) % 1;
    c.globalAlpha = (1 - u) * 0.8;
    c.strokeStyle = '#ffd9c9';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(360, 280, 60 + u * 800, -0.45, 0.45);
    c.stroke();
  }
  c.globalAlpha = 1;
  label('radio signal ≈ 23 W', 1150, 330, ease(t, 0.5, 1.5), 34, lime, 'right');
  label('less than many household bulbs', 1150, 384, on(t, 'household', 1), 22, ink, 'right');
  label('3.7 m dish, always pointed home', 1150, 600, ease(t, 1, 2), 20, muted, 'right');
}

// ── 05 Jupiter ────────────────────────────────────────────────────────────
const jupiterPhoto = photoShot(() => P.jupiter, 0.5, 0.5, 'Jupiter, Io and Europa · Voyager 1, 13 Feb 1979', 1.04, 0.025);
const grsPhoto = photoShot(() => P.grs, 0.55, 0.38, 'The Great Red Spot · Voyager 1, 25 Feb 1979', 1.05, 0.03);
function jupiterFlyby(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 90, 29, 0.4);
  const jx = 470,
    jy = 380,
    R = 210;
  const ring = on(t, 'a thin faint ring', 1.5);
  c.save();
  c.globalAlpha = 0.7 * ring;
  c.strokeStyle = '#ffd9c9';
  c.lineWidth = 1.2;
  c.beginPath();
  c.ellipse(jx, jy, R * 1.8, R * 0.22, -0.08, Math.PI, tau);
  c.stroke();
  c.restore();
  globe('jupiter', jx, jy, R, { lon: g * 0.25, lat: 0.05 });
  c.save();
  c.globalAlpha = 0.7 * ring;
  c.strokeStyle = '#ffd9c9';
  c.beginPath();
  c.ellipse(jx, jy, R * 1.8, R * 0.22, -0.08, 0, Math.PI);
  c.stroke();
  c.restore();
  const route = path((u) => [mix(1180, 140, u), jy - 260 + 230 * (1 - (2 * u - 1) ** 2) + 40 * u], 120);
  const k = ease(t, 0.3, 10);
  line(route.slice(0, Math.floor(120 * k) + 1), '#f0878fcc', 2.2);
  const p = route[Math.floor(120 * k)];
  probe(p[0], p[1], 1, 0);
  label('closest: ≈ 280,000 km · 5 Mar 1979', 1080, 620, ease(t, 1, 2), 26, lime, 'right');
  label('a faint ring, unseen from Earth', 1080, 160, ring, 24, ink, 'right');
}

// ── 06 The moon that erupts ───────────────────────────────────────────────
function ioPlume(t: number, g: number) {
  c.fillStyle = '#0a0918';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.02 + 0.25 * on(t, 'strange crescent', 4) + 0.01 * t;
  framed(P.ioPlume, 820, 360, 680, 680, z, 0.33, 0.4);
  const [px, py] = framedPoint(P.ioPlume, 820, 360, 680, 680, z, 0.33, 0.4, 0.318, 0.405);
  const k = on(t, 'strange crescent', 1.2);
  c.strokeStyle = `rgba(221,246,94,${0.8 * k})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(px, py, 46, 0, tau);
  c.stroke();
  label('8 Mar 1979', 100, 480, ease(t, 0.4, 1.3), 40, ink, 'left', 'title');
  label('Linda Morabito, navigation team', 102, 530, on(t, 'linda morabito', 1), 22, muted);
  label('looking for background stars', 102, 570, on(t, 'background stars', 1), 20, muted, 'left', 'italic');
}
const ioLoki = photoShot(() => P.ioLoki, 0.45, 0.45, 'Io, with the plume of Loki on its edge · Voyager 1', 1.05, 0.03);
function ioPlumeZoom(t: number, g: number) {
  c.fillStyle = '#0a0918';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 40, 25, 0.2);
  framed(P.ioPlume, 760, 340, 720, 600, 1.3 + 0.01 * t, 0.3, 0.42);
  label('the first active volcano', 100, 560, on(t, 'for the first time', 1) || ease(t, 2, 3), 32, ink, 'left', 'title');
  label('seen on another world', 102, 604, on(t, 'for the first time', 1) || ease(t, 2, 3), 22, muted);
}

// ── 07 The rings of Saturn ────────────────────────────────────────────────
const saturnPhoto = photoShot(() => P.saturn, 0.62, 0.5, 'Saturn, with Tethys and Dione · Voyager 1, 3 Nov 1980', 1.04, 0.025);
function ringletsZoom(t: number) {
  c.fillStyle = '#0a0918';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.ringlets, 640, 360, W + 80, H + 80, 1.15 + 0.03 * t, 0.45, 0.42);
  scrim(220);
  label('many narrow ringlets', 80, 610, ease(t, 0.4, 1.4), 26, ink);
  label('Saturn’s B and C rings, enhanced colour · Voyager 2, Aug 1981 · NASA/JPL', 80, 650, ease(t, 0.6, 1.6), 16, muted);
  label('closest: ≈ 126,000 km · 12 Nov 1980', 1200, 640, on(t, 'it passed about', 1), 26, lime, 'right');
}
const titanPhoto = sidePhoto('titan', 'Titan', 'wrapped in haze · Voyager 1, 12 Nov 1980 · NASA/JPL', { w: 500, h: 600, fx: 0.6, fy: 0.45, z: 1.0, rate: 0.01 });

// ── 08 The choice at Titan ────────────────────────────────────────────────
function titanBend(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 90, 31, 0.4);
  const y = 470;
  line([[80, y], [1200, y]], '#c9b9dd55', 1.5);
  label('the plane the planets orbit in', 1100, y + 110, 1, 18, muted, 'right');
  sunAt(110, y, 26);
  const xs: [string, number, number][] = [
    ['jupiter', 300, 32],
    ['saturn', 520, 28],
    ['uranus', 780, 20],
    ['neptune', 1020, 20],
  ];
  xs.forEach(([n, x, r]) => {
    globe(n as 'jupiter', x, y, r, { lon: g * 0.3 });
    label(n[0].toUpperCase() + n.slice(1), x, y + r + 40, 1, 18, muted, 'center');
  });
  sphere(558, y - 30, 6, ['#ffe1cf', '#c46d65', '#63374a']);
  label('Titan', 560, y - 50, ease(t, 0.5, 1.5), 18, blush);
  const k1 = ease(t, 0.5, 8);
  const v1 = path((u) => [mix(120, 1120, u), u < 0.4 ? y - 6 : y - 6 - 900 * (u - 0.4) ** 1.6], 120);
  line(v1.slice(0, Math.floor(120 * k1) + 1), coral, 2.6);
  const k2 = on(t, 'its twin would visit', 4);
  line(path((u) => [mix(120, 1040, u), y + 8 + 6 * Math.sin(u * 20)], 120).slice(0, Math.floor(120 * k2) + 1), '#a99cf0', 2);
  label('Voyager 1: up and out', 900, 160, ease(t, 4, 5), 24, coral, 'right');
  label('Voyager 2: on to Uranus and Neptune', 1100, 620, k2, 22, lilac, 'right');
}
function nitrogen(t: number, g: number) {
  dusk(g, 0.35);
  stars(g, 70, 33, 0.3);
  framed(P.titanHaze, 360, 360, 520, 620, 1.05 + 0.015 * t, 0.45, 0.5);
  label('Titan’s haze layers, false colour · Voyager 1, 12 Nov 1980', 360, 690, ease(t, 0.5, 1.5), 15, muted, 'center');
  const k = on(t, 'nitrogen', 2);
  c.fillStyle = '#c9b9dd33';
  c.fillRect(720, 330, 440, 28);
  c.fillStyle = lime;
  c.fillRect(720, 330, 440 * 0.9 * k, 28);
  label('Titan’s air: ≈ 90% nitrogen', 720, 300, on(t, 'nitrogen', 1), 28, lime);
  label('like the air on Earth: mostly nitrogen', 720, 410, on(t, 'like the air', 1), 22, ink);
  label('haze hides the surface', 720, 470, ease(t, 0.5, 1.5), 22, muted);
  label('the surface: hidden until Cassini–Huygens, 2004–05', 720, 600, on(t, 'quarter of a century', 1), 22, ink, 'left', 'italic');
}

// ── 09 Heading north ──────────────────────────────────────────────────────
const crescentPhoto = photoShot(() => P.crescent, 0.5, 0.5, 'Crescent Saturn, four days after closest approach · Voyager 1, 16 Nov 1980', 1.05, 0.03);
function climbNorth(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 120, 35, 0.6);
  const y = 520;
  c.fillStyle = grad(0, y - 40, 0, 80, ['#6d5fc400', '#6d5fc422', '#6d5fc400']);
  c.fillRect(-40, y - 40, W + 80, 80);
  line([[60, y], [1220, y]], '#c9b9dd55', 1.5);
  label('plane of the planets', 80, y + 40, 1, 18, muted);
  sunAt(140, y, 22);
  const k = ease(t, 0.5, 14);
  const route = path((u) => [mix(380, 1100, u), mix(y, 130, u ** 0.85)], 100);
  c.setLineDash([3, 9]);
  line(route, '#f0878f44', 1.6);
  c.setLineDash([]);
  line(route.slice(0, Math.floor(100 * k) + 1), coral, 2.6);
  globe('saturn', 380, y, 40, { lon: g * 0.3 });
  for (let i = 1; i <= 8; i++) {
    const u = i / 8;
    if (u > k) break;
    const [x, yy] = route[Math.floor(100 * u)];
    dot(x, yy, 2.6, '#ffd9c9');
  }
  const p = route[Math.floor(100 * k)];
  probe(p[0], p[1], 1.8);
  label('north, out of the plane', 140, 160, ease(t, 0.5, 1.5), 28, ink, 'left', 'title');
  label('≈ 3.5 AU every year', 140, 230, on(t, 'astronomical units', 1), 30, lime, 'left');
  label('1 AU = Earth–Sun distance', 142, 274, on(t, 'the distance from', 1), 20, muted);
}
function pioneerRace(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 200,
    x1 = 1100,
    y0 = 150,
    y1 = 560;
  axes(x0, y0, x1, y1, '', 'distance from the Sun');
  const X = (yr: number) => mix(x0, x1, (yr - 1972) / 30),
    Y = (au: number) => mix(y1, y0, au / 110);
  [1980, 1990, 2000].forEach((yr) => label(String(yr), X(yr), y1 + 34, 1, 16, muted, 'center'));
  const k = ease(t, 0, 5);
  const p10 = path((u) => [X(1972.2 + u * 29.8), Y(((1972.2 + u * 29.8 - 1972.2) / 25.9) * 69.4)], 100);
  const v1 = path((u) => {
    const yr = 1977.7 + u * 24.3;
    const au = yr < 1980.9 ? ((yr - 1977.7) / 3.2) * 10 : 10 + ((69.4 - 10) / (1998.1 - 1980.9)) * (yr - 1980.9);
    return [X(yr), Y(au)];
  }, 100);
  line(p10.slice(0, Math.floor(100 * k) + 1), '#a99cf0', 2.2);
  line(v1.slice(0, Math.floor(100 * k) + 1), coral, 2.6);
  label('Pioneer 10', X(1990), Y(41) + 40, k, 20, lilac, 'left');
  label('Voyager 1', X(1990), Y(43) - 34, k, 20, coral, 'right');
  const m = on(t, 'in february 1998', 1.2);
  lensGlow(X(1998.1), Y(69.4), 26, '#ddf65e', m);
  label('17 Feb 1998 · 69.4 AU', X(1998.1) - 30, Y(69.4) - 30, m, 24, lime, 'right');
  label('most distant human-made object since', 640, 120, on(t, 'held that title', 1), 22, ink, 'center');
}

// ── 10 Turning around ─────────────────────────────────────────────────────
function turnAround(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 140, 37, 0.5);
  sunAt(260, 400, 16);
  for (const r of [26, 40, 70, 120]) {
    c.strokeStyle = '#c9b9dd2a';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(260, 400, r * 1.6, r * 0.5, 0, 0, tau);
    c.stroke();
  }
  const vx = 1040,
    vy = 210;
  const turn = ease(t, 1.5, 7);
  probe(vx, vy, 2, mix(-0.4, Math.PI - 0.5, turn));
  const a = Math.atan2(400 - vy, 260 - vx);
  c.save();
  c.globalAlpha = 0.25 * on(t, 'turn its cameras', 1.5);
  c.fillStyle = '#ffd9c9';
  c.beginPath();
  c.moveTo(vx, vy);
  c.arc(vx, vy, 900, a - 0.08, a + 0.08);
  c.closePath();
  c.fill();
  c.restore();
  label('1981: Carl Sagan’s idea', 150, 170, ease(t, 0.5, 1.5), 30, ink, 'left', 'title');
  label('turn around and look home', 152, 216, on(t, 'turn its cameras', 1), 22, muted);
  label('it took nine years', 152, 610, on(t, 'it took nine years', 1), 24, ink, 'left', 'italic');
}
function familyPhoto(t: number, g: number) {
  dusk(g, 0.2);
  framed(P.family, 640, 340, 1240, 380, 1.0 + 0.02 * t, 0.5, 0.5);
  label('14 Feb 1990', 100, 610, ease(t, 0.4, 1.3), 36, ink, 'left', 'title');
  label('60 frames · ≈ 6 billion km from the Sun', 1180, 610, ease(t, 0.8, 1.8), 24, lime, 'right');
  label('Solar System Portrait · NASA/JPL', 640, 110, ease(t, 1, 2), 18, muted, 'center');
}
function familySix(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 60, 39, 0.3);
  const names = ['Venus', 'Earth', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
  const phrases = ['venus', 'earth', 'jupiter', 'saturn', 'uranus', 'neptune'];
  sunAt(640, 190, 34);
  label('the Sun', 640, 262, 1, 20, muted, 'center');
  names.forEach((n, i) => {
    const x = 170 + i * 188,
      y = 440,
      a = Math.max(on(t, phrases[i], 0.6), ease(t, 1 + i * 0.4, 1.6 + i * 0.4) * 0.35);
    c.globalAlpha = a;
    c.fillStyle = '#07061a';
    c.fillRect(x - 84, y - 84, 168, 168);
    c.strokeStyle = n === 'Earth' ? '#fff4e8' : '#c9b9dd66';
    c.lineWidth = 1.5;
    c.strokeRect(x - 84, y - 84, 168, 168);
    const r = n === 'Jupiter' ? 9 : n === 'Saturn' ? 7 : n === 'Uranus' || n === 'Neptune' ? 4 : 2;
    dot(x, y, r, n === 'Earth' ? '#c9e4ff' : '#ffd9c9');
    c.globalAlpha = 1;
    label(n, x, y + 118, a, 20, n === 'Earth' ? ink : muted, 'center');
    line([[x, y - 80], [640, 228]], `rgba(201,185,221,${0.18 * a})`, 1);
  });
  label('six planets, seen from outside', 640, 140, ease(t, 0.5, 1.5), 22, ink, 'center');
}

// ── 11 The pale blue dot ──────────────────────────────────────────────────
function pbdOriginal(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.pbd90, 640, 360, W + 80, H + 80, 1.1 + 0.05 * t, DOT90[0], DOT90[1]);
  const z = 1.1 + 0.05 * t;
  const [x, y] = framedPoint(P.pbd90, 640, 360, W + 80, H + 80, z, DOT90[0], DOT90[1], DOT90[0], DOT90[1]);
  const k = ease(t, 1, 2.5);
  c.strokeStyle = `rgba(221,246,94,${0.75 * k})`;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, 30, 0, tau);
  c.stroke();
  scrim(200);
  label('Earth: 0.12 of a pixel', x + 50, y - 40, on(t, 'smaller than a single pixel', 1) || ease(t, 3, 4), 26, lime);
  label('Pale Blue Dot, 14 Feb 1990 · NASA/JPL', 80, 670, ease(t, 0.5, 1.5), 20, muted);
}
function camerasOff(t: number, g: number) {
  dusk(g, 0.2);
  stars(g, 100, 41, 0.3);
  const fade = 1 - ease(t, 3, 6);
  c.globalAlpha = Math.max(0.05, fade);
  framed(P.pbd90, 640, 320, 300, 380, 1.4, DOT90[0], DOT90[1]);
  c.globalAlpha = 1;
  label('04:48 GMT · Earth imaged', 640, 560, ease(t, 0.3, 1.2), 26, ink, 'center');
  label('34 minutes later: cameras off, forever', 640, 610, ease(t, 1.5, 2.5), 26, coral, 'center');
}
function pbdQuote(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.pbd, 860, 360, 860, 820, 1.25 + 0.04 * t, DOT20[0], DOT20[1]);
  c.fillStyle = grad(0, 0, W * 0.75, 0, ['#0d0a1ef5', '#0d0a1eaa', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.85, H + 80);
  label('“the pale blue dot”', 90, 200, ease(t, 0.4, 1.4), 40, ink, 'left', 'title');
  label('everyone you love, everyone you know,', 92, 330, on(t, 'everyone you love', 1), 24, ink, 'left', 'italic');
  label('everyone you ever heard of … lived out their lives', 92, 372, on(t, 'everyone you ever', 1), 24, ink, 'left', 'italic');
  label('on a mote of dust suspended in a sunbeam', 92, 414, on(t, 'a mote of dust', 1), 24, ink, 'left', 'italic');
  label('Carl Sagan, Pale Blue Dot (1994)', 92, 480, on(t, 'a mote of dust', 1), 18, muted);
}
const pbdRevisited = (t: number, g: number) => {
  pbdHero(t);
  void g;
  label('reprocessed for the 30th anniversary, 2020', 1200, 620, ease(t, 0.8, 1.8), 22, ink, 'right');
};

// ── 12 A message in gold ──────────────────────────────────────────────────
const recordPrep = sidePhoto('recordPrep', 'The Golden Record', 'preparing Voyager 1’s copy, 1977 · NASA/JPL', { w: 540, h: 690, fy: 0.55 });
function disc(x: number, y: number, r: number, spin: number) {
  c.fillStyle = grad(x - r, y - r, 2 * r, 2 * r, ['#ffe1a8', '#c99a4a', '#8a6020', '#e9c27a']);
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
  for (let i = 0; i < 26; i++) {
    c.strokeStyle = `rgba(80,50,20,${0.12 + 0.08 * (i % 2)})`;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(x, y, r * (0.34 + i * 0.025), spin + i, spin + i + 5.4);
    c.stroke();
  }
  c.fillStyle = '#e9d7b0';
  c.beginPath();
  c.arc(x, y, r * 0.3, 0, tau);
  c.fill();
  lensGlow(x - r * 0.4, y - r * 0.4, r * 0.8, '#fff4d8', 0.35);
}
function recordContents(t: number, g: number) {
  dusk(g, 0.35);
  stars(g, 60, 43, 0.3);
  disc(380, 360, 250, t * 0.4);
  const rows: [string, string][] = [
    ['115 images', 'fifteen images'],
    ['greetings in 55 languages', 'fiftyfive languages'],
    ['surf, wind, thunder, birds, whales', 'surf wind'],
    ['90 minutes of music', 'ninety minutes'],
  ];
  rows.forEach(([s, ph], i) => label(s, 720, 250 + i * 70, Math.max(on(t, ph, 1), ease(t, 2 + i * 2.5, 3 + i * 2.5) * 0), 30, ink));
  label('chosen by a committee chaired by Carl Sagan', 660, 590, ease(t, 0.5, 1.5), 20, muted);
  label('gold-plated copper · 30 cm', 380, 660, ease(t, 0.8, 1.8), 20, muted, 'center');
}
function pulsarMap(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 45, 0.3);
  disc(330, 360, 230, 0.2);
  const cx = 840,
    cy = 360;
  for (let i = 0; i < 14; i++) {
    const a = hash(i + 3) * tau,
      L = 120 + 200 * hash(i + 4);
    const k = ease(t, 0.5 + i * 0.25, 1.2 + i * 0.25);
    line([[cx, cy], [cx + Math.cos(a) * L * k, cy + Math.sin(a) * L * k]], '#ffd9c9cc', 1.4);
    for (let b = 0; b < 8; b++) {
      const u = 0.35 + b * 0.07;
      if (hash(i * 9 + b) > 0.5 && u < k) {
        const x = cx + Math.cos(a) * L * u,
          y = cy + Math.sin(a) * L * u;
        line([[x - Math.sin(a) * 6, y + Math.cos(a) * 6], [x + Math.sin(a) * 6, y - Math.cos(a) * 6]], '#ffd9c9', 1.4);
      }
    }
  }
  lensGlow(cx, cy, 30, '#fff4d8', 0.9);
  label('the Sun, located by 14 pulsars', cx, 640, ease(t, 1, 2), 22, ink, 'center');
  label('pulsar map on the cover (redrawn, schematic)', cx, 100, ease(t, 1.5, 2.5), 18, muted, 'center');
  label('playing instructions', 330, 640, on(t, 'instructions for playing', 1), 20, muted, 'center');
}
function recordCloseup(t: number, g: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.record, W / 2, H / 2, W + 80, H + 80, 1.25 + 0.03 * t, 0.38, 0.45);
  scrim(220);
  void g;
  label('≈ 40,000 years to another planetary system', 120, 580, ease(t, 0.6, 1.6), 26, ink);
  label('The Golden Record · NASA/JPL illustration', 120, 630, ease(t, 0.5, 1.5), 18, muted);
}

// ── 13 The Sun's bubble ───────────────────────────────────────────────────
function helioBase(t: number, g: number, o: { cx: number; cy: number; R: number; wind: number; ism: number; bubble: number; shock?: number; tail?: number; wob?: number }) {
  const { cx, cy, R } = o;
  // interstellar gas flowing in from the right
  for (let i = 0; i < 70; i++) {
    const yy = hash(i + 101) * H,
      x = W + 80 - (((t * 60 + hash(i + 7) * 1400) % 1400));
    const inside = Math.hypot(x - cx, (yy - cy) / 0.85) < R * 1.08 && x < cx + R * 1.1;
    if (inside) continue;
    c.globalAlpha = 0.45 * o.ism;
    line([[x, yy], [x + 26, yy]], '#a99cf0', 1.4);
  }
  c.globalAlpha = 1;
  if (o.bubble > 0) {
    const pts = helioShape(cx, cy, R, o.tail ?? 1.7, o.wob ?? 0, g);
    c.save();
    c.globalAlpha = o.bubble;
    fillShape(pts, c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6));
    const rg = c.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.5);
    rg.addColorStop(0, '#6d5fc455');
    rg.addColorStop(0.7, '#3b3c9a33');
    rg.addColorStop(1, '#1e1f5500');
    fillShape(pts, rg);
    line(pts, '#ffd9c9cc', 2.2);
    c.restore();
  }
  if (o.shock) {
    c.save();
    c.globalAlpha = o.shock;
    c.setLineDash([8, 8]);
    line(helioShape(cx - R * 0.08, cy, R * 0.72, 1.35), '#f0878fcc', 1.8);
    c.setLineDash([]);
    c.restore();
  }
  // solar wind streaming out
  for (let i = 0; i < 90; i++) {
    const a = hash(i + 11) * tau,
      u = (t * 0.22 + hash(i + 13)) % 1;
    const limitR = R * (1 + 0.6 * Math.max(0, -Math.cos(a)) ** 1.5);
    const shockR = R * 0.72;
    const rr = u < 0.6 ? (u / 0.6) * shockR : shockR + ((u - 0.6) / 0.4) * (limitR - shockR) * 0.95;
    c.globalAlpha = o.wind * (rr < shockR ? 0.8 : 0.5) * Math.sin(u * Math.PI);
    dot(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85, rr < shockR ? 1.8 : 2.4, rr < shockR ? '#ffd9a8' : '#f0878f');
  }
  c.globalAlpha = 1;
  sunAt(cx, cy, 18);
}
function helioBuild(t: number, g: number) {
  night();
  stars(g, 120, 47, 0.3);
  const cx = 560,
    cy = 370,
    R = 250;
  helioBase(t, g, { cx, cy, R, wind: ease(t, 0.3, 2), ism: on(t, 'thin gas between', 2), bubble: on(t, 'enormous bubble', 2) });
  label('solar wind: hundreds of km per second', cx, 110, on(t, 'solar wind is', 1), 22, ink, 'center');
  label('interstellar gas', 1080, 150, on(t, 'thin gas between', 1), 22, lilac, 'right');
  label('heliosphere', cx - 120, cy + 6, on(t, 'heliosphere', 1), 26, ink, 'center', 'title');
  label('heliopause', cx + R + 20, cy - 150, on(t, 'heliopause', 1), 24, blush);
  label('interstellar space', 1080, 600, on(t, 'interstellar space', 1), 26, ink, 'right');
  const pl = on(t, 'every planet', 1);
  if (pl > 0) {
    c.globalAlpha = pl;
    for (const r of [8, 14, 24, 32]) {
      c.strokeStyle = '#ffffff55';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(cx, cy, 22 + r, 0, tau);
      c.stroke();
    }
    c.globalAlpha = 1;
    label('all the planets', cx, cy + 90, pl, 18, muted, 'center');
  }
  label('schematic, not to scale', 104, 636, 1, 16, muted);
}

// ── 14 The speed bump ─────────────────────────────────────────────────────
function shockZoom(t: number, g: number) {
  night();
  stars(g, 100, 49, 0.3);
  const cx = 320,
    cy = 380,
    R = 560;
  helioBase(t, g, { cx, cy, R, wind: 1, ism: 1, bubble: 1, shock: on(t, 'termination shock', 1.5) || ease(t, 2, 3) * 0.3 });
  const shockX = cx - R * 0.08 + R * 0.72,
    pauseX = cx + R;
  label('termination shock', shockX - 10, 150, on(t, 'termination shock', 1), 24, coral, 'right');
  label('heliosheath', mix(shockX, pauseX, 0.5), 150, on(t, 'heliosheath', 1), 24, ink, 'center');
  label('heliopause', pauseX + 10, 150, on(t, 'heliosheath', 1), 22, blush);
  const cross = on(t, 'crossed it on', 1);
  const across = on(t, 'nearly eight more years', 6);
  const vx = mix(shockX - 140, shockX, ease(t, 0.5, Math.max(1, Math.min(phraseAt('crossed it on'), 60)))) + (pauseX - shockX) * across;
  probe(vx, cy - 90, 1.3);
  label('16 Dec 2004 · 94 AU (≈ 14 billion km)', shockX, 580, cross, 24, lime, 'center');
  label('faster than sound → slower than sound', 640, 660, on(t, 'faster than sound', 1), 20, ink, 'center');
}

// ── 15 Something changed ──────────────────────────────────────────────────
function particles2012(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 180,
    x1 = 1100,
    y0 = 140,
    y1 = 500;
  axes(x0, y0, x1, y1, '2012 →', 'particle counts (schematic)');
  ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'].forEach((m, i) => label(m, mix(x0, x1, (i + 0.5) / 6), y1 + 34, 1, 16, muted, 'center'));
  const xa = mix(x0, x1, 3.8 / 6);
  const k = ease(t, 0.4, 8);
  const solar = path((u) => [mix(x0, x1, u), u < 3.8 / 6 ? mix(y0, y1, 0.25 + 0.05 * Math.sin(u * 60)) : mix(y0, y1, 0.92 + 0.02 * Math.sin(u * 80))], 160);
  const cosmic = path((u) => [mix(x0, x1, u), u < 3.8 / 6 ? mix(y0, y1, 0.62 + 0.02 * Math.sin(u * 50)) : mix(y0, y1, 0.48 + 0.02 * Math.sin(u * 70))], 160);
  line(solar.slice(0, Math.floor(160 * k) + 1), coral, 2.4);
  line(cosmic.slice(0, Math.floor(160 * on(t, 'cosmic rays', 6)) + 1), '#a99cf0', 2.4);
  label('from the Sun', x0 + 20, mix(y0, y1, 0.25) - 18, 1, 20, coral);
  label('cosmic rays from the galaxy', x0 + 20, mix(y0, y1, 0.62) + 36, on(t, 'cosmic rays', 1), 20, lilac);
  c.setLineDash([5, 7]);
  line([[xa, y0], [xa, y1]], `rgba(221,246,94,${0.7 * ease(t, 2, 3)})`, 1.5);
  c.setLineDash([]);
  label('25 Aug 2012', xa, y0 - 16, ease(t, 2, 3), 22, lime, 'center');
  label('solar particles: down > 1000 ×', x1 - 30, mix(y0, y1, 0.92) - 20, on(t, 'almost vanished', 1), 20, lime, 'right');
  // the magnetic field compass
  const mf = on(t, 'magnetic field', 1);
  if (mf > 0) {
    c.globalAlpha = mf;
    c.strokeStyle = '#c9b9dd88';
    c.beginPath();
    c.arc(1040, 600, 40, 0, tau);
    c.stroke();
    c.globalAlpha = 1;
    arrow(1000, 600, 1080, 600, '#ffd9c9', 2.4);
    label('field direction: barely changed', 980, 610, mf, 20, ink, 'right');
  }
  label('plasma sensor: not working', 180, 610, on(t, 'plasma sensor', 1), 20, coral);
}

// ── 17 The Sun rings a bell ───────────────────────────────────────────────
function eruption(t: number, g: number) {
  night();
  stars(g, 140, 51, 0.4);
  const sx = 120,
    sy = 380;
  sunAt(sx, sy, 60);
  const burst = ease(t, 0.5, 2.5);
  lensGlow(sx + 70, sy - 30, 120 * burst, '#f0878f', burst);
  const arrive = Math.min(phraseAt('months later'), 40);
  const front = lim((t - 1) / Math.max(1, arrive - 1), 0, 1);
  c.strokeStyle = `rgba(240,135,143,${0.8 * (front > 0 ? 1 : 0)})`;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(sx, sy, 80 + front * 900, -0.5, 0.5);
  c.stroke();
  const vx = 1080,
    vy = 380;
  probe(vx, vy, 1.6);
  const ring = on(t, 'began to vibrate', 1);
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.6 + i / 4) % 1;
    c.globalAlpha = ring * (1 - u);
    c.strokeStyle = '#ffd9c9';
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(vx, vy, 40 + u * 120, 0, tau);
    c.stroke();
  }
  c.globalAlpha = 1;
  label('March 2012: eruption on the Sun', 100, 150, ease(t, 0.5, 1.5), 24, ink);
  label('April 2013: it reaches Voyager 1', 1080, 150, on(t, 'months later', 1), 24, ink, 'right');
  label('the gas rings like a bell', 1180, 600, ring, 24, ink, 'right', 'italic');
}
function bellPitch(t: number, g: number) {
  dusk(g, 0.25);
  const hi = on(t, 'the denser the gas', 3);
  const wave = (y: number, f: number, col: string, a: number) => {
    c.globalAlpha = a;
    line(path((u) => [140 + u * 1000, y + 50 * Math.sin(u * f * tau - t * 5) * Math.exp(-u * 1.2)], 500), col, 2.4);
    c.globalAlpha = 1;
  };
  wave(250, 6, '#a99cf0', 1);
  label('inside the bubble: thin gas, low note', 140, 170, ease(t, 0.5, 1.5), 22, lilac);
  wave(480, 6 + 32 * hi, coral, hi > 0 ? 1 : 0.2);
  label('outside: dense gas, high note', 140, 400, hi, 22, coral);
  label('pitch ↔ density', 1140, 170, on(t, 'its pitch depends', 1), 26, ink, 'right');
  label('> 40 × denser', 1140, 640, on(t, 'forty times', 1), 40, lime, 'right', 'title');
}

// ── 18 Interstellar ───────────────────────────────────────────────────────
function interstellarMap(t: number, g: number) {
  night();
  stars(g, 120, 53, 0.3);
  const cx = 440,
    cy = 380,
    R = 260;
  helioBase(t, g, { cx, cy, R, wind: 0.8, ism: 1, bubble: 1 });
  const k = ease(t, 0.3, 4);
  const v1 = path((u) => [cx + u * 560, cy - u * 210], 80);
  line(v1.slice(0, Math.floor(80 * k) + 1), coral, 2.4);
  const p = v1[Math.floor(80 * k)];
  probe(p[0], p[1], 1.3);
  label('25 Aug 2012 · ≈ 18 billion km', 1080, 560, on(t, '25th of august', 1) || ease(t, 3, 4), 26, lime, 'right');
  label('announced September 2013', 1080, 605, on(t, 'nasa announced', 1), 22, ink, 'right');
  label('first human-made object in interstellar space', 640, 640, on(t, 'first humanmade', 1), 24, ink, 'center');
}
function twoExits(t: number, g: number) {
  night();
  stars(g, 120, 55, 0.3);
  const cx = 440,
    cy = 380,
    R = 260;
  helioBase(t, g, { cx, cy, R, wind: 0.8, ism: 1, bubble: 1 });
  line(path((u) => [cx + u * 560, cy - u * 210], 80), coral, 2.4);
  probe(cx + 560, cy - 210, 1.3);
  const k = ease(t, 0.3, 4);
  const v2 = path((u) => [cx + u * 470, cy + u * 260], 80);
  line(v2.slice(0, Math.floor(80 * k) + 1), '#a99cf0', 2.4);
  const p = v2[Math.floor(80 * k)];
  probe(p[0], p[1], 1.2, 0, 1, '#c9b6ff');
  label('Voyager 1 · 2012', cx + 580, cy - 250, 1, 22, coral);
  label('Voyager 2 · late 2018', cx + 490, cy + 300, ease(t, 2, 3), 22, lilac);
}

// ── 19 A hum between the stars ────────────────────────────────────────────
function spectro(t: number) {
  c.fillStyle = '#05040f';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.0 + 0.012 * t;
  framed(P.spectro, 640, 360, 1024 * z, 576 * z, 1, 0.5, 0.5);
  label('Voyager 1 plasma wave data, Oct 2012 – May 2013 · NASA/JPL-Caltech/Univ. of Iowa', 640, 100, ease(t, 0.5, 1.5), 14, muted, 'center');
  label('> 40 × denser than inside the bubble', 640, 636, ease(t, 1, 2), 26, lime, 'center');
}
function humStrip(t: number, g: number) {
  dusk(g, 0.25);
  const z = 1.0 + 0.004 * t;
  c.fillStyle = '#fbf8f2';
  c.fillRect(80, 160, 1120, 400);
  framed(P.ocker, 640, 360, 1100, 380, z, 0.5, 0.5);
  const pt = (u: number, v: number) => framedPoint(P.ocker, 640, 360, 1100, 380, z, 0.5, 0.5, u, v);
  const loud = ease(t, 0.8, 1.8);
  const [lx, ly] = pt(0.235, 0.4);
  arrow(lx + 70, 130, lx + 6, ly - 50, `rgba(240,135,143,${loud})`, 2);
  label('loud: shock waves from the Sun, ≈ once a year', 110, 120, ease(t, 0.4, 1.4), 22, ink);
  const k = on(t, 'something quieter', 1);
  const [qx, qy] = pt(0.6, 0.42);
  if (k > 0) {
    lensGlow(qx, qy, 120, '#ddf65e', 0.25 * k);
    arrow(qx + 40, 600, qx + 4, qy + 20, `rgba(221,246,94,${k})`, 2);
    label('quiet, almost continuous signal', qx + 50, 608, k, 24, lime, 'left');
  }
  label('Stella Ocker, Cornell, 2021', 1180, 120, on(t, 'stella ocker', 1), 20, muted, 'right');
  label('density of interstellar gas, almost all the time', 640, 650, on(t, 'almost all the time', 1), 22, ink, 'center');
  label('Voyager 1 plasma wave data, 2015–2020 · NASA/JPL-Caltech/Stella Ocker', 1180, 146, ease(t, 1, 2), 14, muted, 'right');
}
function twoInstruments(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 100, 57, 0.4);
  bus(640, 400, 1.5);
  const m = ease(t, 0.5, 2),
    w = on(t, 'vibrations', 1) || ease(t, 1.2, 2.5);
  line([[700, 400], [700 + 460 * m, 230]], '#a99cf0', 3);
  label('magnetometer boom', 1120, 210, m, 24, lilac, 'right');
  line([[620, 420], [620 - 380 * w, 600]], '#ffd9c9', 2);
  line([[660, 420], [660 - 320 * w, 640]], '#ffd9c9', 2);
  label('plasma wave antennas', 120, 600, w, 24, blush);
  label('what Voyager 1 still measures', 640, 140, ease(t, 0.3, 1.3), 28, ink, 'center', 'title');
}

// ── 20 A fault, 24 billion km away ────────────────────────────────────────
function garbled(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  void g;
  const bad = ease(t, 2, 4);
  const glyphs = '01';
  const junk = '#%&@?§¤‡※¶';
  for (let r = 0; r < 14; r++) {
    let s = '';
    for (let i = 0; i < 46; i++) {
      const h = hash(r * 97 + i + Math.floor(t * 6) * 13);
      s += h < bad * 0.6 ? junk[Math.floor(h * 1000) % junk.length] : glyphs[Math.floor(h * 2)];
    }
    label(s, 104, 120 + r * 36, 0.5 + 0.3 * hash(r), 20, bad > 0.5 && hash(r + 5) > 0.5 ? coral : muted);
  }
  label('Nov 2023: data no longer readable', 640, 640, ease(t, 1, 2), 28, ink, 'center', 'title');
}
function memoryChip(t: number, g: number) {
  dusk(g, 0.3);
  const cols = 8,
    rows = 4,
    cw = 120,
    ch = 90,
    x0 = 640 - (cols * cw) / 2,
    y0 = 200;
  const bad = 13;
  const split = on(t, 'split the affected code', 6);
  for (let i = 0; i < cols * rows; i++) {
    const x = x0 + (i % cols) * cw,
      y = y0 + Math.floor(i / cols) * ch;
    const broken = i === bad;
    c.fillStyle = broken ? `rgba(240,135,143,${0.35 + 0.25 * Math.sin(g * 6)})` : '#1e1f5588';
    c.fillRect(x + 6, y + 6, cw - 12, ch - 12);
    c.strokeStyle = broken ? coral : '#6d5fc488';
    c.lineWidth = 1.5;
    c.strokeRect(x + 6, y + 6, cw - 12, ch - 12);
  }
  const bx = x0 + (bad % cols) * cw + cw / 2,
    by = y0 + Math.floor(bad / cols) * ch + ch / 2;
  const targets = [3, 22, 28, 9];
  targets.forEach((j, k) => {
    const tx = x0 + (j % cols) * cw + cw / 2,
      ty = y0 + Math.floor(j / cols) * ch + ch / 2;
    const u = lim(split * 1.2 - k * 0.15, 0, 1);
    c.fillStyle = '#a99cf0';
    c.fillRect(mix(bx, tx, u) - 18 + k * 2, mix(by, ty, u) - 10, 36, 20);
  });
  label('flight data subsystem memory (schematic)', 640, 150, ease(t, 0.5, 1.5), 22, muted, 'center');
  label('one failing chip', bx, by + 70, (on(t, 'single failing chip', 1) || ease(t, 2, 3)) * (1 - split), 22, coral, 'center');
  label('code split and moved', 640, 620, split, 26, lilac, 'center');
  label('≈ 24 billion km away', 1080, 110, on(t, 'billion kilometers away', 1), 24, lime, 'right');
}
function dataBack(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 59, 0.3);
  globe('earth', 170, 360, 70, { lon: g * 0.2 });
  probe(1100, 360, 2);
  packets(1040, 260, 360, t, ease(t, 0.3, 1.5), '#ffd9c9', -1);
  label('20 Apr 2024: engineering data back', 640, 200, ease(t, 0.4, 1.4), 28, lime, 'center');
  label('June 2024: all four instruments sending science', 640, 560, on(t, 'by june', 1), 24, ink, 'center');
}

function teamPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.team, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.02 * t, 0.5, 0.4);
  scrim(260);
  c.fillStyle = grad(0, 0, 0, 200, ['#0d0a1ec0', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 240);
  label('20 Apr 2024: engineering data back', 640, 90, ease(t, 0.3, 1.3), 30, lime, 'center');
  label('June 2024: all four instruments sending science', 80, 610, on(t, 'by june', 1), 24, ink);
  label('The Voyager team at JPL, the morning the data returned · NASA/JPL-Caltech', 80, 660, ease(t, 0.6, 1.6), 18, muted);
}

// ── 21 The fading power ───────────────────────────────────────────────────
function powerCurve(t: number, g: number) {
  dusk(g, 0.25);
  const x0 = 200,
    x1 = 1100,
    y0 = 150,
    y1 = 540;
  axes(x0, y0, x1, y1, 'year →', 'electrical power');
  const X = (yr: number) => mix(x0, x1, (yr - 1977) / 55),
    Y = (w: number) => mix(y1, y0, w / 500);
  [1980, 1990, 2000, 2010, 2020, 2030].forEach((yr) => label(String(yr), X(yr), y1 + 32, 1, 16, muted, 'center'));
  const watts = (yr: number) => 470 * Math.exp(-(yr - 1977) / 85) - 0.9 * (yr - 1977);
  const k = ease(t, 0.4, 7);
  const pts = path((u) => [X(1977 + u * 49.5), Y(watts(1977 + u * 49.5))], 120);
  line(pts.slice(0, Math.floor(120 * k) + 1), coral, 2.6);
  label('≈ 470 W', X(1977) + 10, Y(470) - 16, 1, 22, lime);
  label('≈ −4 W every year', X(2010), Y(watts(2010)) - 40, on(t, 'four watts', 1), 26, lime, 'center');
  const offs: [number, string, string][] = [
    [1990, 'cameras', 'the cameras'],
    [2025.15, 'cosmic rays', 'cosmic ray'],
    [2026.3, 'particles', 'particle instrument'],
  ];
  offs.forEach(([yr, s, ph]) => {
    const a = on(t, ph, 1);
    c.setLineDash([4, 6]);
    line([[X(yr), Y(watts(yr)) - 10], [X(yr), y1]], `rgba(240,135,143,${0.6 * a})`, 1.2);
    c.setLineDash([]);
    label(s + ' off', X(yr) + 6, Y(watts(yr)) - 30, a, 18, ink, yr > 2020 ? 'right' : 'left');
  });
  label('schematic curve', 1100, 120, 1, 16, muted, 'right');
}
function offTimeline(t: number, g: number) {
  dusk(g, 0.3);
  const rows: [string, string, string][] = [
    ['25 Feb 2025', 'cosmic ray telescopes switched off', 'cosmic ray'],
    ['27 Feb 2026', 'unexpected power drop during a routine roll', 'routine roll'],
    ['17 Apr 2026', 'particle instrument off, after almost 49 years', 'shut off'],
  ];
  line([[220, 170], [220, 560]], '#c9b9dd55', 2);
  rows.forEach(([d, s, ph], i) => {
    const a = Math.max(on(t, ph, 1), i === 0 ? ease(t, 0.4, 1.2) : 0);
    const y = 210 + i * 150;
    dot(220, y, 7, i === 1 ? '#f0878f' : '#ffd9c9');
    label(d, 260, y - 10, a, 30, ink, 'left', 'title');
    label(s, 262, y + 30, a, 22, i === 1 ? coral : muted);
  });
  framed(P.assembly, 990, 360, 420, 560, 1.06 + 0.012 * t, 0.55, 0.45);
  label('Voyager 2 in assembly, March 1977 · NASA/JPL-Caltech', 990, 662, ease(t, 0.5, 1.5), 14, muted, 'center');
  label('“the best option available”', 262, 640, on(t, 'best option', 1), 22, ink, 'left', 'italic');
  void g;
}

// ── 22 The big bang ───────────────────────────────────────────────────────
function tenLamps(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 60, 61, 0.3);
  const names = ['magnetometer', 'plasma waves'];
  for (let i = 0; i < 10; i++) {
    const x = 190 + (i % 5) * 225,
      y = 260 + Math.floor(i / 5) * 200,
      live = i === 0 || i === 1;
    if (live) lensGlow(x, y, 80, '#ffd9c9', 0.5 + 0.15 * Math.sin(g * 2 + i));
    sphere(x, y, 34, live ? ['#ffffff', '#fff4d8', '#ffd9a8', '#c46d65'] : ['#3b3c9a', '#1e1f55', '#120f2c', '#07061a']);
    if (live) label(names[i], x, y + 74, on(t, i ? 'plasma wave instrument' : 'a magnetometer', 1) || ease(t, 2 + i, 3 + i), 20, ink, 'center');
  }
  label('10 instrument sets · 2 still working on Voyager 1', 640, 120, ease(t, 0.4, 1.4), 24, ink, 'center');
}
function bigBang(t: number, g: number) {
  dusk(g, 0.35);
  stars(g, 60, 63, 0.3);
  const swap = on(t, 'replacing them', 3) || ease(t, 6, 9);
  for (let i = 0; i < 3; i++) {
    const x = 330 + i * 310,
      y = 340;
    const s = mix(1, 0.6, swap);
    lensGlow(x, y, 120, '#f0878f', 0.25);
    c.globalAlpha = 1 - swap;
    c.fillStyle = grad(x - 70, y - 70, 140, 140, ['#c46d65', '#63374a']);
    c.fillRect(x - 70, y - 70, 140, 140);
    c.globalAlpha = swap;
    c.fillStyle = grad(x - 70 * s, y - 70 * s, 140 * s, 140 * s, ['#d6d0ff', '#5a4fb0']);
    c.fillRect(x - 70 * s, y - 70 * s, 140 * s, 140 * s);
    c.globalAlpha = 1;
  }
  label('“the Big Bang”: swap devices for lower-power ones', 640, 140, ease(t, 0.5, 1.5), 26, ink, 'center');
  label('3 devices swapped on Voyager 1, 2026', 640, 560, on(t, 'three devices', 1), 24, ink, 'center');
  label('instruments expected to run to at least summer 2027', 640, 610, on(t, 'fiftieth anniversary', 1), 24, ink, 'center');
}

// ── 23 One light-day ──────────────────────────────────────────────────────
function lightScale(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 140, 65, 0.4);
  const y = 360,
    xs = 230,
    xe = 1060;
  const X = (hours: number) => mix(xs, xe, Math.log10(1 + hours * 3600) / Math.log10(1 + 24 * 3600));
  globe('earth', xs - 30, y, 26, { lon: g * 0.2 });
  label('Earth', xs - 30, y - 60, 1, 22, ink, 'center');
  line([[xs, y], [xe, y]], '#c9b9dd44', 1.5);
  const marks: [number, string, string, string][] = [
    [1.3 / 3600, 'Moon', '1.3 s', 'the moon'],
    [4, 'Neptune', '≈ 4 h', 'neptune'],
    [24, 'Voyager 1', '≈ 24 h', 'to reach voyager'],
  ];
  marks.forEach(([h, n, tt, ph]) => {
    const a = Math.max(on(t, ph, 1), n === 'Voyager 1' ? 0 : 0.25);
    const x = X(h);
    if (n === 'Voyager 1') probe(x - 10, y - 4, 1.4, 0, a);
    else dot(x, y, n === 'Moon' ? 4 : 8, n === 'Moon' ? '#e8e4ff' : '#a9c4ff');
    label(n, x, y - 60, a, 22, ink, 'center');
    label(tt, x, y + 70, a, 28, lime, 'center');
  });
  const u = (t % 8) / 8;
  lensGlow(mix(xs, xe, u), y, 22, '#fff4d8', 0.9);
  label('light’s travel time from Earth (log scale)', 640, 160, ease(t, 0.3, 1.3), 20, muted, 'center');
  label('18 Nov 2026, 10:16 UT · 25.9 billion km', 640, 560, ease(t, 0.5, 1.5), 26, lime, 'center');
  label('still moving at ≈ 17 km every second', 640, 610, on(t, 'still moving', 1), 22, ink, 'center');
}
function esbPhoto(t: number, g: number) {
  dusk(g, 0.3);
  framed(P.esb, 640, 330, 1200, 560, 1.05 + 0.02 * t, 0.57, 0.45);
  c.save();
  c.beginPath();
  c.rect(40, 50, 1200, 560);
  c.clip();
  c.globalCompositeOperation = 'color';
  c.fillStyle = grad(640, 50, 0, 560, ['#e8b04a00', '#e8b04acc', '#d9963acc', '#e8b04a33']);
  c.fillRect(380, 50, 520, 560);
  c.globalCompositeOperation = 'screen';
  lensGlow(640 + (0.5 - 0.57) * 1200 * 0.2, 300, 160, '#f2c46a', 0.25);
  c.restore();
  label('17 Nov 2026: the Empire State Building in gold, for Voyager 1 · NASA', 640, 660, ease(t, 0.5, 1.5), 20, muted, 'center');
}

// ── 24 Silence on the line ────────────────────────────────────────────────
const dssPhoto = photoShot(() => P.dss, 0.42, 0.45, 'DSS-43, a 70-metre Deep Space Network dish, Canberra · NASA/JPL-Caltech', 1.04, 0.025);
function carrierTrack(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 67, 0.4);
  globe('earth', 160, 380, 64, { lon: g * 0.2 });
  probe(1110, 300, 1.8);
  carrier(240, 1050, 360, t);
  c.setLineDash([3, 9]);
  line(path((u) => [mix(700, 1180, u), mix(420, 230, u) + 20 * Math.sin(u * 3)], 40), '#a99cf088', 1.6);
  c.setLineDash([]);
  label('carrier tone only: no data', 640, 250, ease(t, 0.4, 1.4), 26, coral, 'center');
  label('+ the known path → milestone confirmed', 640, 560, on(t, 'known path', 1), 24, ink, 'center');
}
function records1981(t: number, g: number) {
  creamPaper();
  void g;
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(360 + i * 300, 360 + i * 8);
    c.rotate(-0.06 + i * 0.05);
    c.fillStyle = i === 1 ? '#f6f0e4' : '#ece3d2';
    c.fillRect(-150, -210, 300, 420);
    for (let r = 0; r < 16; r++) {
      const w = 80 + 180 * hash(r + i * 31);
      c.fillStyle = '#2a1d3a55';
      c.fillRect(-120, -170 + r * 22, w, 6);
    }
    c.restore();
  }
  label('1981', 360, 120, ease(t, 0.4, 1.4), 44, plateInk, 'center', 'title');
  label('a list of settings, scrambled', 900, 640, on(t, 'a list of settings', 1), 24, plateInk, 'center');
  label('illustration', 1180, 120, 1, 16, '#2a1d3a99', 'right');
}

// ── 25 It spoke again ─────────────────────────────────────────────────────
function resetData(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 69, 0.3);
  globe('earth', 170, 380, 70, { lon: g * 0.2 });
  probe(1100, 380, 2);
  carrier(250, 1040, 440, t, 0.6);
  packets(1040, 260, 380, t, on(t, 'began sending', 1.5) || ease(t, 2, 3), '#ffd9c9', -1);
  label('8 Dec 2026: engineering data again', 640, 200, ease(t, 0.5, 1.5), 28, lime, 'center');
  label('science data: still paused', 640, 560, on(t, 'not yet returning science', 1), 24, coral, 'center');
  label('next: a full readout of its memory', 640, 610, on(t, 'full readout', 1), 22, ink, 'center');
}
function roundTrip(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 71, 0.3);
  globe('earth', 220, 360, 60, { lon: g * 0.2 });
  probe(1060, 360, 1.8);
  const u = (t % 6) / 6;
  c.strokeStyle = '#c9b9dd55';
  c.lineWidth = 1.5;
  c.beginPath();
  c.ellipse(640, 360, 420, 110, 0, 0, tau);
  c.stroke();
  const a = Math.PI + u * tau;
  lensGlow(640 + Math.cos(a) * 420, 360 + Math.sin(a) * 110, 24, '#ffd9c9', 0.9);
  label('question: 24 h', 640, 220, ease(t, 0.3, 1.2), 26, lime, 'center');
  label('answer: 24 h', 640, 530, ease(t, 0.8, 1.7), 26, lime, 'center');
  label('diagnosis: weeks or longer', 640, 620, on(t, 'weeks or longer', 1), 24, ink, 'center');
}

// ── 26 When it falls silent ───────────────────────────────────────────────
function powerFade(t: number, g: number) {
  dusk(g, 0.25);
  stars(g, 100, 73, 0.4);
  const x0 = 200,
    x1 = 1100,
    y = 360;
  const X = (yr: number) => mix(x0, x1, (yr - 2020) / 20);
  line([[x0, y], [x1, y]], '#c9b9dd44', 1.5);
  [2020, 2025, 2030, 2035, 2040].forEach((yr) => label(String(yr), X(yr), y + 40, 1, 18, muted, 'center'));
  const k = ease(t, 0.5, 6);
  for (let i = 0; i < 120 * k; i++) {
    const yr = 2020 + i / 6;
    c.globalAlpha = yr < 2027 ? 0.9 : Math.max(0, 1 - (yr - 2027) / 10);
    dot(X(yr), y - 60, 2, yr < 2031 ? '#ffd9c9' : '#a99cf0');
  }
  c.globalAlpha = 1;
  // the probe rides the head of the track; its two working instruments dim as the power runs down
  const hx = X(2020 + 20 * k),
    fade = clamp(1 - (2020 + 20 * k - 2027) / 10);
  probe(hx, y - 60, 1.1, 0, 0.5 + 0.5 * fade);
  ['magnetometer', 'plasma waves'].forEach((n, i) => {
    const lx = 470 + i * 340,
      ly = 560;
    lensGlow(lx, ly, 70, '#ffd9c9', 0.45 * fade);
    sphere(lx, ly, 26, fade > 0.3 ? ['#ffffff', '#fff4d8', '#ffd9a8', '#c46d65'] : ['#3b3c9a', '#1e1f55', '#120f2c', '#07061a']);
    label(n, lx, ly + 58, ease(t, 1, 2), 18, muted, 'center');
  });
  label('power: ≈ 4 W less every year', 1100, 160, ease(t, 1.5, 2.5), 22, lime, 'right');
  label('schematic', 200, 160, 1, 16, muted, 'left');
  label('at least one instrument into the 2030s?', X(2031), y - 110, on(t, 'into the', 1) || ease(t, 2, 3), 24, ink, 'center');
  label('unforeseen problems could cut it short', X(2031), y + 96, on(t, 'unforeseen', 1), 20, coral, 'center');
}
function coasting(t: number, g: number) {
  c.fillStyle = '#05040f';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 220, 75, 1.2);
  const x = mix(300, 980, ease(t, 0, 20));
  const sr = mix(16, 5, ease(t, 0, 20));
  sunAt(mix(150, 90, ease(t, 0, 20)), 420, sr);
  c.setLineDash([3, 9]);
  line([[mix(150, 90, ease(t, 0, 20)) + 30, 418], [x - 40, 360 - 40 * Math.sin(t * 0.1) + 6]], '#c9b9dd33', 1.2);
  c.setLineDash([]);
  label('Voyager 1', x, 300 - 40 * Math.sin(t * 0.1), ease(t, 1, 2), 20, muted, 'center');
  label('the Sun', mix(150, 90, ease(t, 0, 20)) + 10, 470, ease(t, 1, 2) * 0.8, 16, muted, 'left');
  probe(x, 360 - 40 * Math.sin(t * 0.1), 1.6, 0.1 * Math.sin(t * 0.3));
  label('≈ 17 km/s, on and on', 640, 620, ease(t, 1, 2), 22, muted, 'center');
}
function ambassador(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.record, 860, 360, 860, 820, 1.15 + 0.02 * t, 0.55, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef5', '#0d0a1eaa', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('“humanity’s silent', 90, 330, on(t, 'silent ambassador', 1) || ease(t, 3, 4), 40, ink, 'left', 'title');
  label('ambassador to the stars”', 90, 384, on(t, 'silent ambassador', 1) || ease(t, 3, 4), 40, ink, 'left', 'title');
  label('Suzanne Dodd, Voyager project manager', 92, 450, on(t, 'suzanne dodd', 1) || ease(t, 2, 3), 20, muted);
}

// ── 27 What we cannot measure ─────────────────────────────────────────────
function senses(t: number, g: number) {
  dusk(g, 0.3);
  stars(g, 80, 77, 0.3);
  bus(640, 380, 1.3);
  const yes: [string, number, number][] = [
    ['magnetic field', 1000, 220],
    ['gas density', 280, 220],
  ];
  const no: [string, number, number][] = [
    ['heat and flow of the gas', 300, 560],
    ['most particles', 640, 612],
    ['a camera on the boundary', 980, 560],
  ];
  yes.forEach(([s, x, y]) => {
    lensGlow(x, y, 60, '#ffd9c9', 0.3);
    label(s, x, y, ease(t, 0.5, 1.5), 24, ink, 'center');
  });
  no.forEach(([s, x, y], i) => {
    const a = on(t, i === 0 ? 'heat or flow' : i === 1 ? 'most of the particles' : 'never carried a camera', 1);
    label(s, x, y, a, 22, muted, 'center');
    if (a > 0) line([[x - s.length * 6, y - 8], [x + s.length * 6, y - 8]], `rgba(240,135,143,${a})`, 2);
  });
}
function helioWindsock(t: number, g: number) {
  night();
  stars(g, 100, 79, 0.3);
  const shape = 0.5 + 0.5 * Math.sin(t * 0.5);
  const tail = mix(1.05, 2.3, on(t, 'windsock', 3) > 0 ? mix(shape, 1, on(t, 'windsock', 3)) : shape);
  helioBase(t, g, { cx: 640, cy: 370, R: 210, wind: 0.7, ism: 1, bubble: 1, tail, wob: on(t, 'scalloped', 2) * 3 });
  label('round, or a long tail?', 640, 120, ease(t, 0.5, 1.5), 28, ink, 'center', 'title');
  label('IMAP, Dec 2026: scalloped, changing edges', 640, 600, on(t, 'imap', 1), 22, ink, 'center');
  label('hints of a windsock shape', 640, 640, on(t, 'windsock', 1), 22, ink, 'center');
  label('schematic, not to scale', 1100, 120, ease(t, 0.5, 1.5), 16, muted, 'right');
}
function oortCloud(t: number, g: number) {
  c.fillStyle = '#05040f';
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 160, 81, 0.6);
  const z = ease(t, 0, 9);
  const R = mix(160, 14, z);
  fillShape(helioShape(640, 360, R, 1.6), '#6d5fc455');
  sunAt(640, 360, mix(10, 3, z));
  const shell = ease(t, 2, 8);
  for (let i = 0; i < 700; i++) {
    const a = hash(i + 201) * tau,
      rr = mix(200, 300, hash(i + 202));
    c.globalAlpha = shell * (0.3 + 0.5 * hash(i + 203)) * (0.7 + 0.3 * Math.sin(g + i));
    dot(640 + Math.cos(a) * rr * 1.6, 360 + Math.sin(a) * rr, 1.2, '#d6d0ff');
  }
  c.globalAlpha = 1;
  label('a vast cloud of icy bodies', 640, 120, on(t, 'icy bodies', 1) || ease(t, 3, 4), 26, ink, 'center');
  label('no spacecraft has ever reached it', 640, 636, on(t, 'no spacecraft', 1), 22, muted, 'center');
  label('schematic, not to scale', 1176, 120, shell, 16, muted, 'right');
}

function credits(t: number) {
  cover(P.pbd, 1.3 + 0.01 * t, DOT20[0], DOT20[1]);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb8', '#0d0a1e40']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Pale Blue Dot 1990 and Revisited 2020, Solar System Portrait · NASA/JPL-Caltech',
    'Launch, assembly, test model, Earth and Moon, Jupiter, Io, Saturn, rings, Titan · NASA, NASA/JPL-Caltech',
    'Plasma wave data · NASA/JPL-Caltech/Univ. of Iowa, Stella Ocker · Voyager team, 2024 · NASA/JPL-Caltech',
    'Golden Record · NASA/JPL · Empire State Building · NASA · DSS-43 · NASA/JPL-Caltech',
    'Facts: NASA/JPL Voyager pages and releases (to 10 Dec 2026), Science 2013, Nature Astronomy 2021',
    'Routes, heliosphere, plasma pitch, charts, memory and signal diagrams are schematic',
  ];
  text('Voyager 1, One Light-Day Away', 80, 200, 46, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 17));
  text('Mysteries of the Sky', 82, 570, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  signalTrip,
  carrierOnly,
  pbdHero: (t) => pbdHero(t),
  title: (t) => title(t),
  launchPhoto,
  twinRoutes,
  alignment,
  earthMoon,
  pbdTease,
  modelPhoto,
  rtg,
  transmitter,
  jupiterPhoto,
  grsPhoto,
  jupiterFlyby,
  ioPlume,
  ioPlumeZoom,
  ioLoki,
  saturnPhoto,
  ringletsZoom: (t) => ringletsZoom(t),
  titanPhoto,
  titanBend,
  nitrogen,
  crescentPhoto,
  climbNorth,
  pioneerRace,
  turnAround,
  familyPhoto,
  familySix,
  pbdOriginal: (t) => pbdOriginal(t),
  camerasOff,
  pbdQuote: (t) => pbdQuote(t),
  pbdRevisited,
  recordPrep,
  recordContents,
  pulsarMap,
  recordCloseup,
  helioBuild,
  shockZoom,
  particles2012,
  eruption,
  bellPitch,
  spectro: (t) => spectro(t),
  interstellarMap,
  twoExits,
  humStrip,
  twoInstruments,
  garbled,
  memoryChip,
  dataBack,
  teamPhoto: (t) => teamPhoto(t),
  powerCurve,
  offTimeline,
  tenLamps,
  bigBang,
  lightScale,
  esbPhoto,
  dssPhoto,
  carrierTrack,
  records1981,
  resetData,
  roundTrip,
  powerFade,
  coasting,
  ambassador: (t) => ambassador(t),
  senses,
  helioWindsock,
  oortCloud,
  credits: (t) => credits(t),
};
void mix;
arriveByMosaic(['title', 'launchPhoto', 'earthMoon', 'modelPhoto', 'jupiterPhoto', 'grsPhoto', 'ioPlume', 'ioLoki', 'saturnPhoto', 'titanPhoto', 'crescentPhoto', 'familyPhoto', 'pbdOriginal', 'pbdRevisited', 'recordPrep', 'recordCloseup', 'esbPhoto', 'dssPhoto', 'ambassador', 'pbdHero', 'spectro', 'teamPhoto']);
cutTo(['signalTrip', 'garbled']);
Object.assign(window, { voyagerFrame: episodeFrame(scenes) });
