// "What the Apollo Landing Sites Look Like Today". Apollo Hasselblad frames (NASA/JSC),
// LROC NAC images and mosaics (NASA/GSFC/Arizona State University) and Artemis II frames
// (NASA) are real, palette-graded. The pushbroom camera, shadow geometry, blast, soil,
// telescope, laser, tide, gardening, halo, impact and timeline diagrams are schematic.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo, continuous } from './aurora-core.ts';
import { dot } from './aurora-scenes.ts';
import { cue, lime, hash, on, dusk, sphere, framed, framedPoint, label, stars, grad, line, lensGlow, arrow, globe, scrim } from './sky-kit.ts';
import { preparePlanets } from '../index.ts';
import words from './apollo-sites/words.json';
import a11CloseUrl from './apollo-sites/a11Close.jpg';
import a11HighUrl from './apollo-sites/a11High.jpg';
import a11LowUrl from './apollo-sites/a11Low.jpg';
import a11MidUrl from './apollo-sites/a11Mid.jpg';
import a11ModUrl from './apollo-sites/a11Mod.jpg';
import a11WideUrl from './apollo-sites/a11Wide.jpg';
import a12CloseUrl from './apollo-sites/a12Close.jpg';
import a12LowUrl from './apollo-sites/a12Low.jpg';
import a12MidUrl from './apollo-sites/a12Mid.jpg';
import a12SurvUrl from './apollo-sites/a12Surv.jpg';
import a14CloseUrl from './apollo-sites/a14Close.jpg';
import a14ConeUrl from './apollo-sites/a14Cone.jpg';
import a14LmUrl from './apollo-sites/a14Lm.jpg';
import a14MidUrl from './apollo-sites/a14Mid.jpg';
import a14RimUrl from './apollo-sites/a14Rim.jpg';
import a15CloseUrl from './apollo-sites/a15Close.jpg';
import a15HaloUrl from './apollo-sites/a15Halo.jpg';
import a15LowUrl from './apollo-sites/a15Low.jpg';
import a15MidUrl from './apollo-sites/a15Mid.jpg';
import a16CloseUrl from './apollo-sites/a16Close.jpg';
import a16LmUrl from './apollo-sites/a16Lm.jpg';
import a16LowUrl from './apollo-sites/a16Low.jpg';
import a16LowCloseUrl from './apollo-sites/a16LowClose.jpg';
import a16MidUrl from './apollo-sites/a16Mid.jpg';
import a17CloseUrl from './apollo-sites/a17Close.jpg';
import a17FlagUrl from './apollo-sites/a17Flag.jpg';
import a17HighUrl from './apollo-sites/a17High.jpg';
import a17LowUrl from './apollo-sites/a17Low.jpg';
import a17MidUrl from './apollo-sites/a17Mid.jpg';
import a17WideUrl from './apollo-sites/a17Wide.jpg';
import aldrinUrl from './apollo-sites/aldrin.jpg';
import aldrinFlagUrl from './apollo-sites/aldrinFlag.jpg';
import aldrinLegUrl from './apollo-sites/aldrinLeg.jpg';
import artemisViewUrl from './apollo-sites/artemisView.jpg';
import artemisWindowUrl from './apollo-sites/artemisWindow.jpg';
import bootprintUrl from './apollo-sites/bootprint.jpg';
import cernanLrvUrl from './apollo-sites/cernanLrv.jpg';
import coneBoulderUrl from './apollo-sites/coneBoulder.jpg';
import coneFlankUrl from './apollo-sites/coneFlank.jpg';
import earthsetUrl from './apollo-sites/earthset.jpg';
import easepUrl from './apollo-sites/easep.jpg';
import flagWindowUrl from './apollo-sites/flagWindow.jpg';
import flip0Url from './apollo-sites/flip0.jpg';
import flip1Url from './apollo-sites/flip1.jpg';
import flip2Url from './apollo-sites/flip2.jpg';
import flip3Url from './apollo-sites/flip3.jpg';
import flip4Url from './apollo-sites/flip4.jpg';
import flip5Url from './apollo-sites/flip5.jpg';
import hadleyUrl from './apollo-sites/hadley.jpg';
import irwinUrl from './apollo-sites/irwin.jpg';
import liftoffUrl from './apollo-sites/liftoff.jpg';
import lrrrUrl from './apollo-sites/lrrr.jpg';
import orangeUrl from './apollo-sites/orange.jpg';
import orientaleUrl from './apollo-sites/orientale.jpg';
import rilleUrl from './apollo-sites/rille.jpg';
import schmittUrl from './apollo-sites/schmitt.jpg';
import sivb13Url from './apollo-sites/sivb13.jpg';
import sivb14Url from './apollo-sites/sivb14.jpg';
import sivb15Url from './apollo-sites/sivb15.jpg';
import sivb17Url from './apollo-sites/sivb17.jpg';
import surveyorUrl from './apollo-sites/surveyor.jpg';
import surveyorBeanUrl from './apollo-sites/surveyorBean.jpg';
import surveyorCraterUrl from './apollo-sites/surveyorCrater.jpg';
import t11Url from './apollo-sites/t11.jpg';
import t12Url from './apollo-sites/t12.jpg';
import t14Url from './apollo-sites/t14.jpg';
import t15Url from './apollo-sites/t15.jpg';
import t16Url from './apollo-sites/t16.jpg';
import t17Url from './apollo-sites/t17.jpg';
import tracyUrl from './apollo-sites/tracy.jpg';
import youngUrl from './apollo-sites/young.jpg';

setTimeline(words as [string, number][]);
const raw = {a11Close: load(a11CloseUrl), a11High: load(a11HighUrl), a11Low: load(a11LowUrl), a11Mid: load(a11MidUrl), a11Mod: load(a11ModUrl), a11Wide: load(a11WideUrl), a12Close: load(a12CloseUrl), a12Low: load(a12LowUrl), a12Mid: load(a12MidUrl), a12Surv: load(a12SurvUrl), a14Close: load(a14CloseUrl), a14Cone: load(a14ConeUrl), a14Lm: load(a14LmUrl), a14Mid: load(a14MidUrl), a14Rim: load(a14RimUrl), a15Close: load(a15CloseUrl), a15Halo: load(a15HaloUrl), a15Low: load(a15LowUrl), a15Mid: load(a15MidUrl), a16Close: load(a16CloseUrl), a16Lm: load(a16LmUrl), a16Low: load(a16LowUrl), a16LowClose: load(a16LowCloseUrl), a16Mid: load(a16MidUrl), a17Close: load(a17CloseUrl), a17Flag: load(a17FlagUrl), a17High: load(a17HighUrl), a17Low: load(a17LowUrl), a17Mid: load(a17MidUrl), a17Wide: load(a17WideUrl), aldrin: load(aldrinUrl), aldrinFlag: load(aldrinFlagUrl), aldrinLeg: load(aldrinLegUrl), artemisView: load(artemisViewUrl), artemisWindow: load(artemisWindowUrl), bootprint: load(bootprintUrl), cernanLrv: load(cernanLrvUrl), coneBoulder: load(coneBoulderUrl), coneFlank: load(coneFlankUrl), earthset: load(earthsetUrl), easep: load(easepUrl), flagWindow: load(flagWindowUrl), flip0: load(flip0Url), flip1: load(flip1Url), flip2: load(flip2Url), flip3: load(flip3Url), flip4: load(flip4Url), flip5: load(flip5Url), hadley: load(hadleyUrl), irwin: load(irwinUrl), liftoff: load(liftoffUrl), lrrr: load(lrrrUrl), orange: load(orangeUrl), orientale: load(orientaleUrl), rille: load(rilleUrl), schmitt: load(schmittUrl), sivb13: load(sivb13Url), sivb14: load(sivb14Url), sivb15: load(sivb15Url), sivb17: load(sivb17Url), surveyor: load(surveyorUrl), surveyorBean: load(surveyorBeanUrl), surveyorCrater: load(surveyorCraterUrl), t11: load(t11Url), t12: load(t12Url), t14: load(t14Url), t15: load(t15Url), t16: load(t16Url), t17: load(t17Url), tracy: load(tracyUrl), young: load(youngUrl)};

const P: Record<string, HTMLCanvasElement> = {};
// Lunar greys map onto a dusk ramp with plum, wine and brick in the shadows.
const rampHex = ['#0b0818', '#211027', '#3d162e', '#5f2234', '#86373b', '#ad5d4f', '#d29276', '#efc9ae', '#fff1e4'];
const ramp = rampHex.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
function gradeMoon(img: HTMLImageElement, lift = 1, gamma = 0.9) {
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
// Colour photographs keep part of their own colour: the narration names flags, orange soil and Earth.
function soft(img: HTMLImageElement, lift: number, keep: number) {
  const g = gradeMoon(img, lift),
    cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const x = cv.getContext('2d')!;
  x.drawImage(img, 0, 0);
  x.globalAlpha = 1 - keep;
  x.drawImage(g, 0, 0);
  return cv;
}
const keepColour: Record<string, number> = {
  aldrinFlag: 0.55, a17Flag: 0.55, schmitt: 0.6, young: 0.5, irwin: 0.5, orange: 0.75, earthset: 0.6, artemisView: 0.35, artemisWindow: 0.5,
  aldrin: 0.45, aldrinLeg: 0.45, easep: 0.45, flagWindow: 0.55, bootprint: 0.3, surveyor: 0.45, surveyorBean: 0.45, surveyorCrater: 0.4,
  a14Lm: 0.45, coneFlank: 0.35, coneBoulder: 0.4, rille: 0.4, hadley: 0.4, a16Lm: 0.45, cernanLrv: 0.5, tracy: 0.45, liftoff: 0.5, lrrr: 0.45, orientale: 0.3,
};
const lifts: Record<string, number> = { a14Cone: 1.25, a14Rim: 1.05, sivb13: 1.15, a11Low: 1.1, a16LowClose: 1.1, flagWindow: 1.1, liftoff: 1.2, artemisWindow: 1.15, coneFlank: 1.05 };
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['moon', 'earth'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = k in keepColour ? soft(img, lifts[k] ?? 1.05, keepColour[k]) : gradeMoon(img, lifts[k] ?? 1.08);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const night = '#0d0a1e';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const LROC = 'LROC NAC · NASA/GSFC/Arizona State University';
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
  lensGlow(x, y, r * 1.6, col, 0.18);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.arc(x, y, r * (1 + 0.2 * (1 - a)), 0, tau);
  c.stroke();
  c.restore();
}
/** A label joined to a point by a short leader. */
function tagAt(x: number, y: number, s: string, a: number, dx = 70, dy = -50, size = 20, col = ink) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  line([[x + Math.sign(dx) * 10, y + Math.sign(dy) * 8], [x + dx, y + dy]], '#fff4e8cc', 2);
  c.restore();
  label(s, x + dx + (dx >= 0 ? 8 : -8), y + dy + (dy < 0 ? -4 : size), a, size, col, dx >= 0 ? 'left' : 'right');
}
/** A measured number, in the one accent colour, only while it is spoken. */
function num(s: string, x: number, y: number, a: number, size = 30, align: CanvasTextAlign = 'left') {
  label(s, x, y, a, size, lime, align, 'title');
}
function panel(x: number, y: number, w: number, h: number, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a * 0.84;
  c.fillStyle = grad(x, y, w, h, ['#2a1424ee', '#140d22ee']);
  c.beginPath();
  c.roundRect(x, y, w, h, 14);
  c.fill();
  c.restore();
}
function schematic(a = 1, s = 'schematic', x = 1176, y = 116) {
  label(s, x, y, a, 18, muted, 'right');
}
function counter(v: number, digits = 0) {
  return v.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
/** A photo filling the frame with a slow push, caption, optional overlay in image coordinates. */
type Over = (t: number, g: number, pt: (px: number, py: number) => [number, number], s: number) => void;
function photo(key: string, fx: number, fy: number, caption: string, o: { z?: number; rate?: number; over?: Over; title?: string; sub?: string; dark?: number } = {}) {
  return (t: number, g: number) => {
    fill();
    const z = (o.z ?? 1.05) + (o.rate ?? 0.012) * t;
    framed(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy);
    if (o.dark) {
      c.fillStyle = grad(0, 0, W * 0.62, 0, [`rgba(13,10,30,${o.dark})`, 'rgba(13,10,30,0)']);
      c.fillRect(-40, -40, W * 0.7, H + 80);
    }
    scrim(210);
    const img = P[key],
      s = Math.max((W + 80) / img.width, (H + 80) / img.height) * z;
    o.over?.(t, g, (px, py) => framedPoint(img, W / 2, H / 2, W + 80, H + 80, z, fx, fy, px, py), img.width * s);
    if (o.title) label(o.title, 104, 150, ease(t, 0.3, 1.1), 36, ink, 'left', 'title');
    if (o.sub) label(o.sub, 106, 192, ease(t, 0.7, 1.5), 20, blush);
    label(caption, 104, 636, ease(t, 0.5, 1.5), 18, muted);
  };
}
/** A real image in a window with a thin warm border. */
function tile(key: string, cx: number, cy: number, w: number, h: number, z = 1.02, fx = 0.5, fy = 0.5, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  framed(P[key], cx, cy, w, h, z, fx, fy);
  c.strokeStyle = '#efc9ae55';
  c.lineWidth = 2;
  c.strokeRect(cx - w / 2, cy - h / 2, w, h);
  c.restore();
}
function tilePoint(key: string, cx: number, cy: number, w: number, h: number, z: number, fx: number, fy: number, px: number, py: number) {
  return framedPoint(P[key], cx, cy, w, h, z, fx, fy, px, py);
}
function sunAt(x: number, y: number, r: number, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 6, '#ffe1cf', 0.6);
  lensGlow(x, y, r * 3, '#f0878f', 0.45);
  sphere(x, y, r, ['#ffffff', '#fff4d8', '#ffd9a8', '#f0878f']);
  c.restore();
}
function moonGlobe(x: number, y: number, r: number, g: number, light: [number, number, number] = [-0.7, 0.2, 0.68]) {
  globe('moon', x, y, r, { lon: 0.05 * Math.sin(g * 0.05), lat: 0.05, light });
}
function earthGlobe(x: number, y: number, r: number, g: number) {
  globe('earth', x, y, r, { lon: g * 0.04, lat: 0.2, light: [0.6, -0.2, 0.75] });
}
/** Ground seen side-on: a regolith band with grain texture. */
function groundBand(y: number, a = 1, seed = 1) {
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = grad(0, y, 0, H - y + 40, ['#8e5a52', '#5f2a34', '#2a1424']);
  c.fillRect(-40, y, W + 80, H - y + 40);
  for (let i = 0; i < 260; i++) {
    const x = hash(i * 3 + seed) * (W + 80) - 40,
      yy = y + 4 + hash(i * 7 + seed) ** 1.6 * (H - y);
    dot(x, yy, 0.8 + 2.2 * hash(i * 11 + seed), i % 3 ? '#c0827088' : '#2a142488');
  }
  line([[-40, y], [W + 40, y]], '#efc9ae', 2.5);
  c.restore();
}
/** A lunar module seen side-on: gold-foil descent stage, legs, optional ascent stage. */
function drawLM(x: number, y: number, s = 1, a = 1, ascent = true, lift = 0) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.scale(s, s);
  lensGlow(0, -60, 110, '#ffd9a8', 0.18);
  // legs and pads
  for (const sd of [-1, 1]) {
    line([[sd * 34, -44], [sd * 66, -4]], '#c9b9dd', 4);
    line([[sd * 30, -26], [sd * 66, -4]], '#9c8db0', 2.5);
    c.fillStyle = '#d9cfc0';
    c.beginPath();
    c.ellipse(sd * 66, -2, 12, 3.5, 0, 0, tau);
    c.fill();
  }
  // descent stage
  c.fillStyle = grad(-38, -70, 76, 48, ['#fff1c2', '#e8b94e', '#a86b23', '#e2a843']);
  c.beginPath();
  c.moveTo(-38, -66);
  c.lineTo(38, -66);
  c.lineTo(44, -48);
  c.lineTo(38, -28);
  c.lineTo(-38, -28);
  c.lineTo(-44, -48);
  c.closePath();
  c.fill();
  for (let k = -30; k <= 30; k += 12) line([[k, -64], [k + 4, -30]], '#fff4d855', 1.5);
  c.fillStyle = '#3a2a36';
  c.beginPath();
  c.moveTo(-9, -28);
  c.lineTo(9, -28);
  c.lineTo(13, -16);
  c.lineTo(-13, -16);
  c.closePath();
  c.fill();
  if (ascent) {
    c.save();
    c.translate(0, -lift);
    c.fillStyle = grad(-30, -118, 60, 52, ['#f4ecf6', '#b8aec4', '#6d6580']);
    c.beginPath();
    c.moveTo(-30, -66);
    c.lineTo(-34, -94);
    c.lineTo(-18, -116);
    c.lineTo(20, -116);
    c.lineTo(34, -96);
    c.lineTo(30, -66);
    c.closePath();
    c.fill();
    c.fillStyle = '#2a1d3a';
    c.beginPath();
    c.moveTo(-16, -106);
    c.lineTo(-4, -106);
    c.lineTo(-6, -94);
    c.lineTo(-20, -96);
    c.closePath();
    c.fill();
    line([[22, -116], [26, -130]], '#c9b9dd', 2);
    c.restore();
  }
  c.restore();
}
/** A flag on a pole; tilt in radians (0 upright, π/2 lying flat); fade toward white. */
function drawFlag(x: number, y: number, s = 1, tilt = 0, a = 1, fade = 0) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(s, s);
  line([[0, 0], [0, -120]], '#e9e2d6', 3.5);
  line([[0, -118], [62, -118]], '#e9e2d6', 2.5);
  const red = `rgb(${Math.round(mix(190, 244, fade))},${Math.round(mix(60, 236, fade))},${Math.round(mix(70, 230, fade))})`,
    blue = `rgb(${Math.round(mix(52, 240, fade))},${Math.round(mix(58, 236, fade))},${Math.round(mix(120, 238, fade))})`;
  for (let k = 0; k < 7; k++) {
    c.fillStyle = k % 2 ? '#f4ecf0' : red;
    c.fillRect(2, -118 + k * 6, 60, 6);
  }
  c.fillStyle = blue;
  c.fillRect(2, -118, 26, 24);
  c.restore();
}

// ── 01 One shadow is missing ──────────────────────────────────────────────
const openFlag = photo('aldrinFlag', 0.46, 0.42, 'Buzz Aldrin and the first flag on the Moon, 20 July 1969 · AS11-40-5875 · NASA/JSC', {
  z: 1.04,
  rate: 0.01,
  over: (t, _g, pt) => {
    const [fx, fy] = pt(0.37, 0.33);
    ringAt(fx, fy, 70, on(t, 'the first flag ever', 0.8), '#fff4e8');
    label('Three Apollo flags still cast shadows.', 104, 548, on(t, 'three apollo flags', 1), 28, ink, 'left', 'title');
    label('The first one does not.', 104, 590, on(t, 'cannot', 0.7), 28, coral, 'left', 'italic');
  },
});
function a11Open(t: number, g: number) {
  photo('a11Close', 0.5, 0.5, 'Apollo 11 landing site from orbit · ' + LROC, {
    z: 1.06,
    rate: 0.018,
    title: 'Tranquility Base',
    sub: 'photographed from lunar orbit',
    over: (tt, _g, pt) => {
      const [x, y] = pt(0.505, 0.497);
      ringAt(x, y, 34, on(tt, 'the lander is still', 0.8));
      tagAt(x, y, 'Eagle’s descent stage', on(tt, 'the lander is still', 0.8), -90, -80);
      const k = on(tt, 'so are the paths', 1.6);
      if (k > 0) {
        const pts = [[0.505, 0.497], [0.56, 0.515], [0.62, 0.535], [0.665, 0.548]].map(([u, v]) => pt(u, v));
        const n = Math.max(2, Math.ceil(pts.length * k));
        c.save();
        c.setLineDash([8, 8]);
        line(pts.slice(0, n), '#ffd9c9', 3);
        c.restore();
        tagAt(pts[2][0], pts[2][1], 'the paths they walked', k, 60, 70);
      }
    },
  })(t, g);
}
const siteRows: [string, string, string][] = [
  ['a11Mid', 'Apollo 11', 'July 1969'],
  ['a12Mid', 'Apollo 12', 'Nov 1969'],
  ['a14Mid', 'Apollo 14', 'Feb 1971'],
  ['a15Mid', 'Apollo 15', 'July 1971'],
  ['a16Mid', 'Apollo 16', 'April 1972'],
  ['a17Mid', 'Apollo 17', 'Dec 1972'],
];
function sixSites(t: number, g: number) {
  bg(g, 0.3, 60, 7);
  label('Six landing sites, seen from orbit', 104, 118, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
  siteRows.forEach(([key, name, when], i) => {
    const cx = 280 + (i % 3) * 360,
      cy = 266 + Math.floor(i / 3) * 236,
      a = ease(t, 0.25 + i * 0.35, 0.9 + i * 0.35);
    tile(key, cx, cy, 344, 214, 1.05 + 0.02 * t, 0.5, 0.5, a);
    ringAt(cx, cy, 16, a * ease(t, 1.2 + i * 0.35, 1.8 + i * 0.35), '#ffd9c9', 2);
    label(name, cx - 160, cy + 96, a, 20, ink);
    label(when, cx + 160, cy + 96, a, 18, blush, 'right');
  });
  label('the lander sits at the centre of every frame', 104, 636, ease(t, 2.6, 3.4), 18, muted);
}
function promise(t: number, g: number) {
  bg(g, 0.4, 50, 9);
  const out = 1 - ease(t, cue('and how long') + 2.0, cue('and how long') + 2.4);
  tile('aldrinLeg', 340, 312, 520, 440, 1.04 + 0.01 * t, 0.42, 0.38, ease(t, 0, 0.6));
  tile('a11Mod', 940, 312, 520, 440, 1.3 + 0.015 * t, 0.5, 0.5, ease(t, 0.3, 0.9));
  const [lx, ly] = tilePoint('a11Mod', 940, 312, 520, 440, 1.3 + 0.015 * t, 0.5, 0.5, 0.495, 0.5);
  ringAt(lx, ly, 22, ease(t, 0.9, 1.5));
  label('1969 · on the surface', 92, 562, ease(t, 0.3, 1), 20, ink);
  label('today · from orbit', 692, 562, ease(t, 0.6, 1.3), 20, ink);
  const qs: [string, string][] = [
    ['what changed?', 'what half'],
    ['why no telescope?', 'why no telescope'],
    ['the first flag?', 'what happened to'],
    ['how long will it last?', 'and how long'],
  ];
  qs.forEach(([q, ph], i) => {
    const a = on(t, ph, 0.6) * out,
      x = 104 + i * 272;
    panel(x - 12, 600, 256, 52, a);
    label(q, x, 634, a, 20, i === 2 ? coral : blush);
  });
}
function title(t: number) {
  fill();
  framed(P.a11Wide, 820, 360, 1000, 800, 1.08 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef4', '#0d0a1e99', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 104, 260, ease(t, 0.1, 0.7), 20, muted, 'left', 'caps');
  label('The Apollo Landing Sites', 100, 352, ease(t, 0.25, 0.9), 64, ink, 'left', 'title');
  label('what they look like today', 104, 412, ease(t, 0.45, 1.1), 34, blush, 'left', 'italic');
}

// ── 02 A camera that never stops ──────────────────────────────────────────
const footprintQ = photo('bootprint', 0.5, 0.5, 'Bootprint in the Sea of Tranquility · AS11-40-5877 · NASA/JSC', {
  z: 1.12,
  rate: 0.03,
  title: 'How do you photograph a footprint',
  sub: 'from orbit?',
});
function drawLRO(x: number, y: number, s = 1, a = 1, hi = 0, rot = 0) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  lensGlow(0, 0, 90, '#ffd9a8', 0.25);
  // solar array on a boom
  line([[-30, -10], [-70, -40]], '#c9b9dd', 3);
  c.fillStyle = grad(-150, -80, 90, 60, ['#3d2a5c', '#6d5fc4', '#2a1d3a']);
  c.fillRect(-150, -78, 92, 56);
  for (let k = 1; k < 4; k++) line([[-150 + k * 23, -78], [-150 + k * 23, -22]], '#c9b9dd44', 1);
  // body in gold foil
  c.fillStyle = grad(-34, -34, 68, 68, ['#fff1c2', '#e2a843', '#8a5520']);
  c.fillRect(-34, -34, 68, 64);
  line([[-34, -2], [34, -2]], '#fff4d866', 1.5);
  // two narrow-angle cameras: white barrels looking down
  for (const dx of [-12, 12]) {
    c.fillStyle = grad(dx - 8, 30, 16, 40, ['#ffffff', '#c9b9dd', '#8a7fa0']);
    c.fillRect(dx - 8, 30, 16, 40);
    dot(dx, 72, 6, '#2a1d3a');
    if (hi > 0) ringAt(dx, 52, 22, hi, '#ffd9c9', 2);
  }
  // antenna dish
  line([[34, -20], [64, -48]], '#c9b9dd', 2.5);
  c.fillStyle = '#e9e2d6';
  c.beginPath();
  c.ellipse(70, -54, 22, 9, -0.7, 0, tau);
  c.fill();
  c.restore();
}
function lroLaunch(t: number, g: number) {
  bg(g, 0.25, 140, 12);
  moonGlobe(980, 860, 620, g);
  c.save();
  c.strokeStyle = '#efc9ae55';
  c.lineWidth = 2;
  c.setLineDash([6, 10]);
  c.beginPath();
  c.ellipse(980, 860, 690, 690, 0, Math.PI * 1.02, Math.PI * 1.65);
  c.stroke();
  c.restore();
  const ang = Math.PI * 1.18 + 0.012 * t;
  drawLRO(980 + 690 * Math.cos(ang), 860 + 690 * Math.sin(ang), 0.55, ease(t, 0.2, 0.8), 0, ang + Math.PI / 2);
  drawLRO(340, 330, 1.7, ease(t, 0.4, 1.2), on(t, 'narrowangle cameras', 0.8), 0.06 * Math.sin(g * 0.3));
  label('Lunar Reconnaissance Orbiter', 104, 118, ease(t, 0.2, 0.9), 34, ink, 'left', 'title');
  label('launched June 2009, still in lunar orbit', 106, 158, ease(t, 0.5, 1.2), 20, blush);
  label('two narrow-angle cameras', 220, 520, on(t, 'narrowangle cameras', 0.8), 22, ink);
  label('no shutter in the usual sense', 220, 556, on(t, 'no shutter', 0.8), 20, coral, 'left', 'italic');
  schematic(ease(t, 0.5, 1));
}
function lineSensor(t: number, g: number) {
  bg(g, 0.3, 80, 14);
  // the camera barrel, end-on, behind the sensor line
  c.save();
  c.globalAlpha = 0.9;
  c.fillStyle = grad(240, 160, 800, 400, ['#2a1d3a', '#4a2f4f', '#1c1229']);
  c.beginPath();
  c.roundRect(170, 210, 940, 300, 40);
  c.fill();
  c.restore();
  lensGlow(640, 360, 420, '#86373b', 0.35);
  const k = ease(t, 0.2, 3.0),
    cells = 48,
    cw = 880 / cells;
  for (let i = 0; i < cells; i++) {
    const on1 = i / cells < k;
    c.fillStyle = on1 ? (i % 2 ? '#efc9ae' : '#d29276') : '#3d162e';
    c.fillRect(200 + i * cw + 1, 344, cw - 2, 32);
  }
  lensGlow(200 + 880 * k, 360, 60, '#ffd9c9', 0.6);
  label('one line of light-sensitive pixels', 200, 320, ease(t, 0.2, 0.9), 22, ink);
  num(counter(Math.round(5000 * ease(t, cue('5000') - 0.4, cue('5000') + 0.6))) + ' pixels', 200, 430, on(t, '5000', 0.6), 34);
  label('(drawn here 48 of them)', 200, 466, on(t, '5000', 0.8), 18, muted);
  label('the camera', 104, 118, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1));
}
function scan(t: number, g: number) {
  bg(g, 0.3, 50, 15);
  const x0 = 180,
    y0 = 120,
    w = 920,
    h = 518;
  const r = lim(t / 8.4, 0, 1),
    yLine = y0 + h * r;
  c.save();
  c.beginPath();
  c.rect(x0, y0, w, yLine - y0);
  c.clip();
  framed(P.a11Mid, x0 + w / 2, y0 + h / 2, w, h, 1.02, 0.5, 0.5);
  c.restore();
  c.strokeStyle = '#efc9ae44';
  c.lineWidth = 2;
  c.strokeRect(x0, y0, w, h);
  line([[x0 - 20, yLine], [x0 + w + 20, yLine]], '#ffd9c9', 3);
  lensGlow(x0 + w / 2, yLine, 200, '#ffd9c9', 0.35);
  drawLRO(x0 + w + 70, yLine - 20, 0.42, 1, 0, Math.PI / 2);
  arrow(x0 + w + 70, yLine + 50, x0 + w + 70, yLine + 110, '#efc9ae', 3);
  label('the ground slides past', x0 + w - 4, y0 - 14, on(t, 'the ground slides', 0.8), 20, ink, 'right');
  label('one line at a time', 104, 604, on(t, 'one line at a', 0.8), 24, ink);
  label('like a document passing through a scanner', 104, 640, on(t, 'like a document', 0.8), 20, blush, 'left', 'italic');
  label('Apollo 11 site · ' + LROC, x0, y0 - 14, ease(t, 0.3, 1), 18, muted);
}
function pixelGrid(t: number, g: number) {
  fill();
  const z = 1.1 + 2.9 * ease(t, 0.2, 3.2);
  framed(P.a11High, W / 2, H / 2, W + 80, H + 80, z, 0.495, 0.5);
  const img = P.a11High,
    s = Math.max((W + 80) / img.width, (H + 80) / img.height) * z,
    pxm = (img.width * s) / 260;
  const [lx, ly] = framedPoint(img, W / 2, H / 2, W + 80, H + 80, z, 0.495, 0.5, 0.495, 0.5);
  const ga = on(t, 'each pixel covers', 1);
  if (ga > 0) {
    c.save();
    c.globalAlpha = ga * 0.55;
    const step = pxm * 0.5;
    for (let x = lx - Math.ceil(lx / step) * step; x < W; x += step) line([[x, 0], [x, H]], '#ffd9c9', 1);
    for (let y = ly - Math.ceil(ly / step) * step; y < H; y += step) line([[0, y], [W, y]], '#ffd9c9', 1);
    c.restore();
  }
  ringAt(lx, ly, 4.3 * pxm * 0.8, on(t, 'enough to see a lander', 0.8));
  tagAt(lx, ly, 'descent stage, 4.3 m wide', on(t, 'enough to see a lander', 0.8), 120, -110);
  // a flag drawn to scale: about 0.9 m tall, a pole a few centimetres thick
  const fa = on(t, 'not enough to see a flag', 0.8),
    fxp = lx - 7 * pxm,
    fyp = ly + 5 * pxm;
  if (fa > 0) {
    c.save();
    c.globalAlpha = fa;
    line([[fxp, fyp], [fxp, fyp - 1.8 * pxm]], '#fff4e8', Math.max(1, 0.04 * pxm));
    c.fillStyle = '#fff4e8cc';
    c.fillRect(fxp, fyp - 1.8 * pxm, 0.9 * pxm, 0.05 * pxm + 1);
    c.restore();
    tagAt(fxp, fyp - pxm, 'a flag, seen from above: thinner than one pixel', fa, -60, 90, 20, coral);
  }
  scrim(160);
  num('about 50 km up', 104, 590, on(t, 'from about 50', 1), 28);
  num('1 pixel = 0.5 m', 104, 636, on(t, 'half a meter', 1), 28);
  label(LROC, 1176, 690, ease(t, 0.5, 1.2), 16, muted, 'right');
}

// ── 03 Reading the shadows ────────────────────────────────────────────────
const sunLow = photo('a11Low', 0.5, 0.5, 'Apollo 11 site, low Sun · ' + LROC, {
  z: 1.06,
  rate: 0.02,
  title: 'No air, so shadows are black',
  over: (t) => label('the Sun is the trick', 104, 590, on(t, 'the trick is the sun', 0.8), 24, blush, 'left', 'italic'),
});
function shadowTrig(t: number, g: number) {
  bg(g, 0.5, 60, 16);
  const gy = 520;
  groundBand(gy, 1, 4);
  const lm = ease(t, cue('the descent stage') - 0.3, cue('the descent stage') + 0.9);
  // pole phase: 1 m = 120 px, Sun 20° up → shadow 2.75 m. Lander phase: 1 m = 36 px, Sun 9° up → ~20 m.
  const m = mix(120, 36, lm),
    elev = (mix(20, 9.2, ease(t, cue('with the sun low') - 0.3, cue('with the sun low') + 1.2)) * Math.PI) / 180,
    bx = mix(300, 200, lm);
  const hgt = mix(1, 3.23, lm) * m,
    shadowLen = hgt / Math.tan(elev);
  const sa = ease(t, cue('when the sun sits') - 0.2, cue('when the sun sits') + 1.0);
  // the Sun far to the left, low in the sky
  const sx = bx - 520 * Math.cos(elev) * 1.4,
    sy = gy - 520 * Math.sin(elev) * 1.4;
  sunAt(lim(sx, 60, 1200), lim(sy, 120, gy - 30), 26, sa);
  // shadow
  const sh = ease(t, 0.6, 2.2);
  c.save();
  c.globalAlpha = sh;
  c.fillStyle = grad(bx, gy, shadowLen, 0, ['#05030bff', '#05030bee']);
  c.beginPath();
  c.moveTo(bx - 6, gy);
  c.lineTo(bx + shadowLen, gy + 2);
  c.lineTo(bx + shadowLen, gy + 10);
  c.lineTo(bx - 6, gy + 14);
  c.closePath();
  c.fill();
  c.restore();
  // ray grazing the top of the object to the tip of the shadow
  c.save();
  c.globalAlpha = sa * 0.8;
  c.setLineDash([8, 8]);
  line([[bx - 300 * Math.cos(elev), gy - hgt - 300 * Math.sin(elev)], [bx + shadowLen, gy]], '#ffe1cf', 2);
  c.restore();
  // the object
  if (lm < 1) {
    c.save();
    c.globalAlpha = 1 - lm;
    line([[bx, gy], [bx, gy - hgt]], '#fff4e8', 6);
    dot(bx, gy - hgt, 6, '#fff4e8');
    c.restore();
  }
  drawLM(bx, gy, (hgt / 130) * 1.0, lm);
  // angle arc at the shadow tip
  c.save();
  c.globalAlpha = sa;
  c.strokeStyle = '#ffd9c9';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(bx + shadowLen, gy, 70, Math.PI, Math.PI + elev);
  c.stroke();
  c.restore();
  label(Math.round((elev * 180) / Math.PI) + '°', bx + shadowLen - 110, gy - 14, sa, 22, ink, 'right');
  label('Sun', lim(sx, 60, 1200) + 40, lim(sy, 120, gy - 30) - 30, sa, 20, ink);
  label('pole 1 m high', bx + 18, gy - hgt - 10, on(t, 'raise a pole', 0.8) * (1 - lm), 22, ink);
  num('shadow ≈ 2.75 m', bx + 40, gy + 70, on(t, 'almost three meters', 0.8) * (1 - lm), 30);
  num('≈ 3.2 m tall', bx + 80, gy - hgt - 6, on(t, 'about three meters tall', 0.8), 28);
  num('shadow ≈ 20 m', bx + shadowLen - 260, gy + 70, on(t, 'nearly 20 meters', 0.8), 30);
  label('descent stage of a lunar module', 104, 118, lm, 28, ink, 'left', 'title');
  label('a long shadow from a low Sun', 104, 118, ease(t, 0.3, 1) * (1 - lm), 28, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · to scale within each step');
}
const shadowFind = photo('a16LowClose', 0.5, 0.5, 'Apollo 16 site, low Sun · ' + LROC, {
  z: 1.4,
  rate: 0.03,
  over: (t, _g, pt) => {
    const [x, y] = pt(0.5, 0.5);
    ringAt(x, y, 40, ease(t, 0.6, 1.4));
    label('too small for pixels, found by the lines they draw', 104, 590, ease(t, 0.8, 1.6), 24, ink);
  },
});

// ── 04 Tranquility Base, 1969 ─────────────────────────────────────────────
const eagleLeg = photo('aldrinLeg', 0.4, 0.4, 'Buzz Aldrin beside Eagle’s footpad · AS11-40-5902 · NASA/JSC', {
  z: 1.05,
  rate: 0.015,
  title: 'Tranquility Base',
  sub: '20 July 1969 · lunar module Eagle',
});
function evaClock(t: number, g: number) {
  bg(g, 0.4, 70, 18);
  const cx = 820,
    cy = 370,
    r = 230;
  tile('aldrin', 270, 360, 330, 480, 1.04 + 0.01 * t, 0.5, 0.18, ease(t, 0, 0.6));
  c.save();
  c.lineCap = 'butt';
  c.strokeStyle = '#3d162e';
  c.lineWidth = 46;
  c.beginPath();
  c.arc(cx, cy, r, 0, tau);
  c.stroke();
  const total = ease(t, cue('21 and a half') - 0.3, cue('21 and a half') + 1.6) * (21.5 / 24),
    out = ease(t, cue('two and a half') - 0.2, cue('two and a half') + 1.0) * (2.5 / 24);
  c.strokeStyle = grad(cx - r, cy - r, 2 * r, 2 * r, ['#86373b', '#ad5d4f']);
  c.beginPath();
  c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + tau * total);
  c.stroke();
  c.strokeStyle = '#efc9ae';
  c.lineWidth = 58;
  c.beginPath();
  c.arc(cx, cy, r, -Math.PI / 2 + tau * (6 / 24), -Math.PI / 2 + tau * (6 / 24 + out));
  c.stroke();
  c.restore();
  for (let h = 0; h < 24; h += 3) {
    const a = -Math.PI / 2 + (tau * h) / 24;
    line([[cx + Math.cos(a) * (r - 36), cy + Math.sin(a) * (r - 36)], [cx + Math.cos(a) * (r - 24), cy + Math.sin(a) * (r - 24)]], '#c9b9dd88', 2);
  }
  num('21½ hours on the surface', cx, cy - 10, on(t, '21 and a half', 0.8), 30, 'center');
  num('2½ hours outside', cx, cy + 34, on(t, 'two and a half', 0.8), 30, 'center');
  label('Apollo 11 on the Moon', 104, 96 + 22, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('time on the surface, as a 24-hour dial', 1176, 650, ease(t, 0.6, 1.3), 18, muted, 'right');
}
const easepPhoto = photo('easep', 0.45, 0.45, 'Aldrin with the experiments, Eagle and the flag behind · AS11-40-5948 · NASA/JSC', {
  z: 1.04,
  rate: 0.014,
  over: (t, _g, pt) => {
    const [fx, fy] = pt(0.49, 0.4);
    ringAt(fx, fy, 24, on(t, 'planted a flag', 0.8));
    tagAt(fx, fy, 'flag', on(t, 'planted a flag', 0.8), 60, -70);
    const [sx, sy] = pt(0.42, 0.56);
    tagAt(sx, sy, 'seismometer', on(t, 'set up experiments', 0.8), -80, 90);
    const [lx, ly] = pt(0.7, 0.3);
    tagAt(lx, ly, 'Eagle', ease(t, 0.6, 1.4), 80, -40);
  },
});
function flagBoot(t: number, g: number) {
  bg(g, 0.3, 40, 19);
  tile('aldrinFlag', 340, 340, 560, 560, 1.06 + 0.012 * t, 0.5, 0.4, ease(t, 0, 0.5));
  tile('bootprint', 940, 340, 560, 560, 1.1 + 0.015 * t, 0.5, 0.5, on(t, 'a single boot', 0.6));
  label('the flag', 80, 660, ease(t, 0.3, 1), 20, ink);
  label('a single bootprint', 680, 660, on(t, 'a single boot', 0.8), 20, ink);
  label('AS11-40-5875 · AS11-40-5877 · NASA/JSC', 1176, 696, ease(t, 0.5, 1.2), 16, muted, 'right');
}
const visor = photo('aldrin', 0.5, 0.12, 'Aldrin, with Armstrong and the lander reflected in his visor · AS11-40-5903 · NASA/JSC', {
  z: 1.06,
  rate: 0.03,
  over: (t, _g, pt) => {
    const [x, y] = pt(0.5, 0.085);
    ringAt(x, y, 40, on(t, 'armstrong carried the camera', 0.8));
    tagAt(x, y, 'Armstrong, in the visor', on(t, 'armstrong carried the camera', 0.8), 110, 40);
    label('almost every picture shows Aldrin', 104, 590, on(t, 'almost every picture', 0.8), 24, ink);
  },
});

// ── 05 Tranquility Base, today ────────────────────────────────────────────
const a11Today = photo('a11Wide', 0.5, 0.5, 'Apollo 11 site, about 1.6 km across · ' + LROC, {
  z: 1.04,
  rate: 0.035,
  title: 'The whole first moonwalk',
  sub: 'fits inside a small patch of ground',
  over: (t, _g, pt) => {
    const [x, y] = pt(0.5, 0.5);
    ringAt(x, y, 46, ease(t, 1.2, 2.2), '#ffd9c9', 2);
  },
});
// One continuous look at the Apollo 11 site (moderate Sun, 300 m across).
function a11Map(t: number, g: number) {
  fill();
  const lw = ease(t, cue('near the end') - 0.4, cue('near the end') + 2.5),
    cb = ease(t, cue('all their tracks') - 0.3, cue('all their tracks') + 1.5);
  const z = 1.25 + 0.02 * t - 0.12 * lw - 0.1 * cb,
    fx = mix(0.5, 0.6, lw) - 0.05 * cb,
    fy = 0.52;
  framed(P.a11Mod, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const pt = (u: number, v: number) => framedPoint(P.a11Mod, W / 2, H / 2, W + 80, H + 80, z, fx, fy, u, v);
  const s = Math.max((W + 80) / P.a11Mod.width, (H + 80) / P.a11Mod.height) * z,
    pxm = (P.a11Mod.width * s) / 300;
  scrim(200);
  const [lx, ly] = pt(0.495, 0.5);
  ringAt(lx, ly, 26, on(t, 'the descent stage', 0.8) * (1 - cb));
  tagAt(lx, ly, 'Eagle’s descent stage', on(t, 'the descent stage', 0.8) * (1 - cb), -110, -70);
  tagAt(lx + 18, ly + 4, 'its shadow', on(t, 'its long shadow', 0.8) * (1 - lw), 110, -60, 18, blush);
  const ea = on(t, 'nearby are the two', 0.8) * (1 - cb);
  for (const v of [0.62, 0.68]) ringAt(...pt(0.5, v), 12, ea, '#ffd9c9', 2);
  tagAt(...pt(0.5, 0.65), 'seismometer and mirror panel', ea, -120, 70, 18);
  // Armstrong's path east to Little West
  const pk = on(t, 'thin line running east', 2.0) * (1 - cb * 0.6);
  if (pk > 0) {
    const pts = [[0.5, 0.545], [0.57, 0.548], [0.63, 0.547], [0.69, 0.55]].map(([u, v]) => pt(u, v));
    c.save();
    c.globalAlpha = 0.9;
    c.setLineDash([10, 8]);
    line(pts.slice(0, Math.max(2, Math.ceil(pts.length * pk))), '#ffd9c9', 3);
    c.restore();
  }
  const [cx, cy] = pt(0.75, 0.47);
  ringAt(cx, cy, 0.17 * P.a11Mod.width * s * 0.5, on(t, 'little west', 0.8) * (1 - cb), '#efc9ae', 2);
  tagAt(cx, cy - 60, 'Little West crater', on(t, 'little west', 0.8) * (1 - cb), 80, -60);
  num('≈ 50 m', (lx + cx) / 2 - 40, ly + 60, on(t, 'about 50 meters', 1) * (1 - cb), 30);
  label('the farthest either man went', 104, 590, on(t, 'it was the farthest', 0.8) * (1 - cb), 24, ink);
  label('his path is still visible', 104, 590, on(t, 'his path is still', 0.8) * (1 - cb), 24, blush);
  // all their tracks: one shaded patch, about 100 m by 60 m
  if (cb > 0) {
    c.save();
    c.globalAlpha = cb * 0.32;
    c.fillStyle = '#ffd9c9';
    c.beginPath();
    c.ellipse(lx + 40 * pxm * 0.5, ly + 10, 62 * pxm, 32 * pxm, 0, 0, tau);
    c.fill();
    c.restore();
    label('every track from the first moonwalk', 104, 590, cb, 24, ink);
    label('less ground than a city block', 104, 628, ease(t, cue('city block') - 0.2, cue('city block') + 0.8), 24, blush, 'left', 'italic');
  }
  label('Apollo 11 site, moderate Sun · ' + LROC, 1176, 690, ease(t, 0.5, 1.2), 16, muted, 'right');
}

// ── 06 The flag that fell ─────────────────────────────────────────────────
const a11Gone = photo('a11Close', 0.505, 0.5, 'Apollo 11 site · ' + LROC, {
  z: 2.4,
  rate: 0.05,
  over: (t, _g, pt) => {
    const [x, y] = pt(0.505, 0.497);
    ringAt(x, y, 70, ease(t, 0.4, 1.2), coral);
    label('something is missing', 104, 590, ease(t, 0.5, 1.2), 26, coral, 'left', 'italic');
  },
});
function threeFlags(t: number, g: number) {
  bg(g, 0.3, 40, 21);
  const keys: [string, string, boolean][] = [
    ['t12', 'Apollo 12', true],
    ['t16', 'Apollo 16', true],
    ['t17', 'Apollo 17', true],
    ['t11', 'Apollo 11', false],
  ];
  const none = ease(t, cue('at tranquility base') - 0.2, cue('at tranquility base') + 0.8);
  keys.forEach(([k, name, ok], i) => {
    const cx = 352 + (i % 2) * 576,
      cy = 214 + Math.floor(i / 2) * 290,
      a = ok ? ease(t, 0.1 + i * 0.3, 0.7 + i * 0.3) * (1 - 0.6 * none) : none;
    tile(k, cx, cy, 540, 270, 2.0 + 0.03 * t, 0.5, 0.5, a);
    ringAt(cx, cy, 34, a, ok ? '#ffd9c9' : coral, 2.5);
    label(name, cx - 256, cy + 122, a, 20, ink);
    label(ok ? 'flag shadow found' : 'no flag shadow', cx + 256, cy + 122, a, 20, ok ? blush : coral, 'right');
  });
  label('the flags show themselves by their shadows', 104, 96 + 6, ease(t, 0.2, 0.9) * (1 - none), 26, ink, 'left', 'title');
  label(LROC, 1176, 700, ease(t, 0.5, 1.2), 16, muted, 'right');
}
const flagWindow = photo('flagWindow', 0.45, 0.4, 'The Apollo 11 flag seen from Eagle’s window · AS11-37-5545 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  over: (t, _g, pt) => {
    const [x, y] = pt(0.43, 0.37);
    ringAt(x, y, 60, on(t, 'see the flag fall', 0.8), coral);
    label('“…long enough to see the flag fall over”', 104, 548, on(t, 'as he later wrote', 0.8), 26, ink, 'left', 'italic');
    label('Buzz Aldrin, Return to Earth (1973)', 106, 590, on(t, 'as he later wrote', 1.2), 18, blush);
  },
});
function blast(t: number, g: number) {
  bg(g, 0.5, 60, 22);
  const gy = 540;
  groundBand(gy, 1, 7);
  const up = ease(t, 0.4, 3.2);
  drawLM(520, gy, 1.6, 1, true, 200 * up * up);
  // exhaust fan from the ascent engine, sweeping across the ground
  const ex = 520,
    ey = gy - (66 + 200 * up * up) * 1.6;
  for (let i = 0; i < 26; i++) {
    const a = Math.PI / 2 + (hash(i * 3) - 0.5) * 1.3,
      L = 120 + 260 * hash(i * 7) * ease(t, 0.5, 1.4);
    c.save();
    c.globalAlpha = 0.35 * ease(t, 0.4, 1) * (1 - ease(t, 4, 5));
    line([[ex, ey], [ex + Math.cos(a) * L * 2.2, Math.min(gy, ey + Math.sin(a) * L)]], '#ffd9a8', 3);
    c.restore();
  }
  lensGlow(ex, ey + 30, 120, '#ffd9a8', 0.5 * ease(t, 0.4, 1) * (1 - ease(t, 4, 5)));
  // the flag close by, toppling
  const fall = ease(t, 1.0, 2.0);
  drawFlag(860, gy, 1.2, (Math.PI / 2) * 0.96 * fall, 1);
  label('planted close to the lander', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('in the path of the exhaust', 104, 158, on(t, 'in the path', 0.8), 22, blush);
  schematic(ease(t, 0.5, 1), 'schematic · not to scale');
}
function flagDown(t: number, g: number) {
  fill();
  const z = 2.8 + 0.06 * t;
  framed(P.a11High, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5);
  const [x, y] = framedPoint(P.a11High, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5, 0.495, 0.5);
  scrim(200);
  ringAt(x, y, 90, ease(t, 0.3, 1), coral);
  label('the first flag: probably lying in the dust', 104, 590, ease(t, 0.4, 1.2), 26, ink);
  label('a flag lying flat casts no shadow', 104, 632, on(t, 'a flag lying flat', 0.8), 24, coral, 'left', 'italic');
  label('Apollo 11 site, high Sun · ' + LROC, 1176, 690, ease(t, 0.5, 1.2), 16, muted, 'right');
  void g;
}

// ── 07 Two spacecraft, one crater ─────────────────────────────────────────
const a12Wide = photo('a12Mid', 0.5, 0.5, 'Apollo 12 site, about 700 m across · ' + LROC, {
  z: 1.05,
  rate: 0.02,
  title: 'Apollo 12 · Ocean of Storms',
  sub: 'land next to another spacecraft',
});
const surveyorCrater = photo('surveyorCrater', 0.6, 0.48, 'Surveyor 3 in its crater · AS12-48-7121 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  title: 'Surveyor 3',
  sub: 'a robotic lander, down since April 1967',
  over: (t, _g, pt) => ringAt(...pt(0.62, 0.45), 110, ease(t, 0.6, 1.4)),
});
const landingGap = photo('a12Surv', 0.5, 0.5, 'Intrepid and Surveyor 3 from orbit · ' + LROC, {
  z: 1.06,
  rate: 0.015,
  title: '19 November 1969',
  over: (t, _g, pt) => {
    const [lx, ly] = pt(0.32, 0.22),
      [sx, sy] = pt(0.68, 0.8);
    ringAt(lx, ly, 26, on(t, 'lunar module intrepid', 0.8));
    tagAt(lx, ly, 'Intrepid', on(t, 'lunar module intrepid', 0.8), -80, 60);
    ringAt(sx, sy, 22, on(t, 'away from it', 0.8), '#ffd9c9');
    tagAt(sx, sy, 'Surveyor 3', on(t, 'away from it', 0.8), 90, 30);
    const k = on(t, 'less than 200', 1.2);
    if (k > 0) {
      c.save();
      c.setLineDash([10, 8]);
      line([[lx, ly], [mix(lx, sx, k), mix(ly, sy, k)]], '#efc9ae', 2.5);
      c.restore();
    }
    num('less than 200 m apart', 104, 590, on(t, 'less than 200', 0.8), 30);
  },
});
const surveyorBean = photo('surveyorBean', 0.42, 0.55, 'Alan Bean at Surveyor 3, Intrepid on the horizon · AS12-48-7136 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  over: (t, _g, pt) => {
    tagAt(...pt(0.5, 0.52), 'Alan Bean', on(t, 'conrad and alan bean', 0.8), 120, -40);
    ringAt(...pt(0.36, 0.5), 50, on(t, 'television camera', 0.8), '#ffd9c9');
    tagAt(...pt(0.36, 0.5), 'TV camera, cut off to bring home', on(t, 'television camera', 0.8), -40, 130);
    ringAt(...pt(0.79, 0.36), 24, ease(t, 1.5, 2.3));
  },
});
const bothCraft = photo('surveyor', 0.48, 0.55, 'Conrad at Surveyor 3, Intrepid behind · AS12-48-7133 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  over: (t, _g, pt) => {
    ringAt(...pt(0.62, 0.36), 26, ease(t, 0.3, 1));
    tagAt(...pt(0.62, 0.36), 'Intrepid', ease(t, 0.3, 1), 70, -40);
    tagAt(...pt(0.35, 0.62), 'Surveyor 3', ease(t, 0.6, 1.3), -60, 80);
  },
});

// ── 08 The same scene from above ─────────────────────────────────────────
function a12Orbit(t: number, g: number) {
  fill();
  const pk = on(t, 'and between them', 2.2);
  const z = 1.06 + 0.012 * t + 0.25 * ease(t, cue('below it inside') - 0.3, cue('below it inside') + 2) * (1 - pk),
    fx = mix(0.5, 0.62, ease(t, cue('below it inside') - 0.3, cue('below it inside') + 2) * (1 - pk)),
    fy = mix(0.5, 0.7, ease(t, cue('below it inside') - 0.3, cue('below it inside') + 2) * (1 - pk));
  framed(P.a12Surv, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const pt = (u: number, v: number) => framedPoint(P.a12Surv, W / 2, H / 2, W + 80, H + 80, z, fx, fy, u, v);
  scrim(200);
  const [lx, ly] = pt(0.32, 0.22),
    [sx, sy] = pt(0.68, 0.8);
  ringAt(lx, ly, 26, on(t, 'the descent stage', 0.8));
  tagAt(lx, ly, 'Intrepid, on the rim', on(t, 'the descent stage', 0.8), 90, -40);
  ringAt(sx, sy, 22, on(t, 'the small bright', 0.8), '#ffd9c9');
  tagAt(sx, sy, 'Surveyor 3', on(t, 'the small bright', 0.8), 90, 30);
  if (pk > 0) {
    const pts = [[0.32, 0.22], [0.45, 0.17], [0.6, 0.14], [0.67, 0.24], [0.71, 0.42], [0.71, 0.6], [0.68, 0.78]].map(([u, v]) => pt(u, v));
    c.save();
    c.globalAlpha = 0.85;
    c.setLineDash([10, 8]);
    line(pts.slice(0, Math.max(2, Math.ceil(pts.length * pk))), '#ffd9c9', 3);
    c.restore();
    label('their footpaths, still there', 104, 590, pk, 24, ink);
    label('dark lines looping down into the crater and back', 104, 628, on(t, 'dark lines in the soil', 0.8), 20, blush, 'left', 'italic');
  }
  label('Apollo 12 site · ' + LROC, 1176, 690, ease(t, 0.5, 1.2), 16, muted, 'right');
  void g;
}
function soilFlip(t: number, g: number) {
  bg(g, 0.4, 40, 24);
  // cross-section: bright fluffy top layer over darker, packed soil
  const top = 360;
  c.fillStyle = grad(0, top, 0, H - top, ['#5f2234', '#3d162e', '#211027']);
  c.fillRect(-40, top, W + 80, H - top + 40);
  const dent = ease(t, 0.6, 1.8);
  c.fillStyle = grad(0, top - 40, 0, 50, ['#fff1e4', '#efc9ae', '#d29276']);
  c.beginPath();
  c.moveTo(-40, top - 36);
  for (let x = -40; x <= W + 40; x += 10) {
    const inBoot = Math.abs(x - 700) < 170;
    const y = top - 36 + (inBoot ? 34 * dent : 0) + 3 * Math.sin(x * 0.11 + 1.3) * hash(x);
    c.lineTo(x, y);
  }
  for (let x = W + 40; x >= -40; x -= 10) {
    const inBoot = Math.abs(x - 700) < 170;
    c.lineTo(x, top + (inBoot ? 6 * dent : 0));
  }
  c.closePath();
  c.fill();
  for (let i = 0; i < 160; i++) {
    const x = hash(i) * W,
      y = top - 30 + hash(i + 9) * 34;
    if (Math.abs(x - 700) < 170 && dent > 0.5) continue;
    dot(x, y, 1 + 1.6 * hash(i + 3), '#fff4e8aa');
  }
  // the boot sole, pressing down
  const by = top - 120 + 84 * dent;
  c.fillStyle = grad(530, by - 50, 340, 60, ['#e9e2d6', '#b8aec4', '#6d6580']);
  c.beginPath();
  c.roundRect(530, by - 46, 340, 50, 18);
  c.fill();
  for (let k = 0; k < 9; k++) c.fillRect(546 + k * 36, by + 2, 22, 8);
  lensGlow(700, top, 260, '#86373b', 0.3 * dent);
  label('bright, fluffy top layer', 104, top - 60, ease(t, 0.2, 0.9), 22, ink);
  label('darker soil underneath', 104, top + 90, ease(t, 0.5, 1.2), 22, blush);
  label('a boot turns it over: the trail looks dark from orbit', 104, 118, on(t, 'where boots turned', 0.8), 26, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · cross-section');
}
const a12Trails = photo('a12Close', 0.5, 0.5, 'Apollo 12 site, close up · ' + LROC, {
  z: 1.08,
  rate: 0.025,
  over: (t) => label('a visit of a few hours, still clear decades later', 104, 590, ease(t, 0.5, 1.3), 24, ink),
});

// ── 09 What thirty-one months did ─────────────────────────────────────────
const surveyorCam = photo('surveyorBean', 0.37, 0.5, 'Surveyor 3’s television camera before removal · AS12-48-7136 · NASA/JSC', {
  z: 1.7,
  rate: 0.03,
  over: (t, _g, pt) => {
    ringAt(...pt(0.36, 0.5), 120, ease(t, 0.4, 1.2), '#ffd9c9');
    label('the only hardware ever brought back after years on the Moon', 104, 548, ease(t, 0.6, 1.4), 24, ink);
    label('our best evidence of what the Moon does to what we leave', 104, 590, on(t, 'so it is our best', 0.8), 22, blush, 'left', 'italic');
  },
});
function swatch(x: number, y: number, w: number, h: number, col: string, dust: number, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = grad(x, y, w, h, [col, col, '#00000033']);
  c.beginPath();
  c.roundRect(x, y, w, h, 16);
  c.fill();
  for (let i = 0; i < 260 * dust; i++) dot(x + hash(i * 5) * w, y + hash(i * 9 + 1) * h, 0.8 + 1.4 * hash(i), '#8e5a5299');
  c.restore();
}
function paint(t: number, g: number) {
  bg(g, 0.4, 50, 25);
  swatch(150, 210, 420, 300, '#f6f2ea', 0, ease(t, 0.1, 0.7));
  label('white paint, 1967', 150, 548, ease(t, 0.2, 0.9), 22, ink);
  const tan = ease(t, cue('turned tan') - 0.3, cue('turned tan') + 1.2);
  swatch(710, 210, 420, 300, `rgb(${Math.round(mix(246, 205, tan))},${Math.round(mix(242, 176, tan))},${Math.round(mix(234, 128, tan))})`, on(t, 'coated with fine dust', 1.2), ease(t, 0.5, 1.1));
  label('the same paint, 1969: tan', 710, 548, on(t, 'turned tan', 0.8), 22, ink);
  sunAt(1150, 170, 22, on(t, 'darkened by sunlight', 0.8));
  label('darkened by sunlight', 1110, 140, on(t, 'darkened by sunlight', 0.8), 20, blush, 'right');
  label('coated with fine dust', 710, 584, on(t, 'coated with fine dust', 0.8), 20, blush);
  arrow(590, 360, 690, 360, '#efc9ae', 4);
  label('what 31 months did to the paint', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · colours approximate');
}
function pits(t: number, g: number) {
  bg(g, 0.4, 50, 26);
  swatch(150, 170, 980, 420, '#cdb080', 0.7, 1);
  // a magnifier sweeping across the surface, finding nothing
  const mx = 300 + 640 * ease(t, 0.3, 3.4),
    my = 360 + 60 * Math.sin(t * 1.4);
  c.save();
  c.beginPath();
  c.arc(mx, my, 130, 0, tau);
  c.clip();
  swatch(150, 170, 980, 420, '#d9bf90', 0.3, 1);
  c.restore();
  c.strokeStyle = '#fff4e8';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(mx, my, 130, 0, tau);
  c.stroke();
  line([[mx + 92, my + 92], [mx + 170, my + 170]], '#fff4e8', 14);
  label('micrometeorite pits: not one confirmed', 104, 118, ease(t, 0.3, 1), 28, ink, 'left', 'title');
  label('looked for under the microscope', 104, 636, ease(t, 0.8, 1.5), 20, blush);
  schematic(ease(t, 0.5, 1));
}
function sandblast(t: number, g: number) {
  bg(g, 0.4, 40, 27);
  // top view of the crater with Surveyor inside and Intrepid on the rim
  const cx = 700,
    cy = 390;
  c.fillStyle = grad(cx - 300, cy - 250, 600, 500, ['#86373b', '#3d162e', '#5f2234']);
  c.beginPath();
  c.ellipse(cx, cy, 330, 250, 0, 0, tau);
  c.fill();
  c.strokeStyle = '#d2927688';
  c.lineWidth = 3;
  c.stroke();
  const lx = cx - 300,
    ly = cy - 190,
    sx = cx + 80,
    sy = cy + 90;
  // Surveyor glyph
  c.save();
  c.translate(sx, sy);
  c.fillStyle = '#e9e2d6';
  c.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * tau - Math.PI / 2;
    c.moveTo(0, 0);
    c.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
  }
  c.strokeStyle = '#e9e2d6';
  c.lineWidth = 5;
  c.stroke();
  c.fillRect(-12, -12, 24, 24);
  c.restore();
  const side = on(t, 'side facing apollo 12', 1);
  c.save();
  c.globalAlpha = side;
  c.strokeStyle = '#ffd9c9';
  c.lineWidth = 8;
  c.beginPath();
  c.arc(sx, sy, 44, Math.PI * 1.05, Math.PI * 1.55);
  c.stroke();
  c.restore();
  drawLM(lx, ly + 30, 0.55, 1, false);
  // dust spray when Intrepid landed
  const spray = on(t, 'its rocket had sprayed', 2.0);
  for (let i = 0; i < 70; i++) {
    const u = (hash(i * 3) + spray * 1.3) % 1,
      a = Math.atan2(sy - ly, sx - lx) + (hash(i * 7) - 0.5) * 0.5;
    const d = u * Math.hypot(sx - lx, sy - ly) * 1.1;
    c.globalAlpha = spray * 0.8 * (1 - u * 0.6);
    dot(lx + Math.cos(a) * d, ly + Math.sin(a) * d, 2 + 2 * hash(i), '#efc9ae');
  }
  c.globalAlpha = 1;
  const k = on(t, '155 meters', 1);
  c.save();
  c.setLineDash([8, 8]);
  line([[lx, ly], [mix(lx, sx, k), mix(ly, sy, k)]], '#efc9ae', 2);
  c.restore();
  num('155 m', (lx + sx) / 2 + 30, (ly + sy) / 2 - 20, on(t, '155 meters', 0.8), 34);
  label('Intrepid', lx - 70, ly - 50, ease(t, 0.3, 1), 22, ink);
  label('Surveyor 3', sx + 50, sy + 50, ease(t, 0.3, 1), 22, ink);
  label('sandblasted on the side facing Apollo 12', 104, 118, side, 28, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · top view');
}
const bothCraft2 = photo('surveyor', 0.36, 0.62, 'Surveyor 3, Intrepid behind · AS12-48-7133 · NASA/JSC', {
  z: 1.35,
  rate: 0.03,
  over: (t) => label('the worst damage came from the visitors themselves', 104, 590, ease(t, 0.3, 1), 26, coral, 'left', 'italic'),
});

// ── 10 The cart and the crater ───────────────────────────────────────────
const a14Lm = photo('a14Lm', 0.55, 0.45, 'Antares at Fra Mauro, into the Sun · AS14-66-9306 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  title: 'Apollo 14 · Fra Mauro',
  sub: '5 February 1971',
});
function coneRoute(t: number, g: number) {
  fill();
  const z = 1.06 + 0.02 * t;
  framed(P.a14Cone, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.2);
  const pt = (u: number, v: number) => framedPoint(P.a14Cone, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.2, u, v);
  scrim(220);
  const [cx, cy] = pt(0.758, 0.075);
  ringAt(cx, cy, 120, on(t, 'cone crater', 0.8), '#ffd9c9');
  tagAt(cx - 120, cy + 60, 'Cone crater, about 340 m across', on(t, 'cone crater', 0.8), -60, 70);
  const k = on(t, 'about a kilometer', 2.2);
  if (k > 0) {
    const pts = [[0.0, 0.92], [0.18, 0.8], [0.36, 0.62], [0.5, 0.45], [0.63, 0.3], [0.7, 0.2]].map(([u, v]) => pt(u, v));
    c.save();
    c.setLineDash([12, 10]);
    line(pts.slice(0, Math.max(2, Math.ceil(pts.length * k))), '#efc9ae', 3);
    c.restore();
    const n = Math.min(pts.length - 1, Math.floor(k * (pts.length - 1)));
    // the two-wheeled cart
    const [qx, qy] = pts[n];
    c.fillStyle = '#e9e2d6';
    c.fillRect(qx - 16, qy - 14, 32, 14);
    dot(qx - 12, qy + 2, 7, '#2a1d3a');
    dot(qx + 12, qy + 2, 7, '#2a1d3a');
  }
  label('a goal: the rim of Cone crater', 104, 118, ease(t, 0.3, 1), 30, ink, 'left', 'title');
  label('a two-wheeled cart for the tools', 106, 156, on(t, 'twowheeled cart', 0.8), 20, blush);
  num('about 1 km away, uphill', 104, 590, on(t, 'about a kilometer', 0.8), 30);
  label('from the lander, below left', 104, 632, k, 18, muted);
  label('Apollo 14 site, low Sun · ' + LROC, 1176, 690, ease(t, 0.5, 1.2), 16, muted, 'right');
  void g;
}
const coneFlank = photo('coneFlank', 0.5, 0.55, 'On the flank of Cone crater · AS14-64-9099 · NASA/JSC', {
  z: 1.05,
  rate: 0.025,
  over: (t) => {
    label('steep', 104, 548, on(t, 'the slope was steep', 0.6), 26, ink, 'left', 'title');
    label('rough', 210, 548, on(t, 'the ground was rough', 0.6), 26, ink, 'left', 'title');
    label('every crater looked the same', 104, 590, on(t, 'every crater looked', 0.6), 24, blush, 'left', 'italic');
  },
});
const coneBoulder = photo('coneBoulder', 0.45, 0.45, 'Boulders near Cone crater · AS14-68-9451 · NASA/JSC', {
  z: 1.06,
  rate: 0.03,
  over: (t) => label('they turned back without finding the rim', 104, 590, ease(t, 0.3, 1), 26, coral, 'left', 'italic'),
});
function coneOrbit(t: number, g: number) {
  fill();
  const z = 1.08 + 0.03 * t,
    fx = 0.55,
    fy = 0.42;
  framed(P.a14Rim, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const pt = (u: number, v: number) => framedPoint(P.a14Rim, W / 2, H / 2, W + 80, H + 80, z, fx, fy, u, v);
  const s = Math.max((W + 80) / P.a14Rim.width, (H + 80) / P.a14Rim.height) * z,
    iw = P.a14Rim.width * s;
  scrim(220);
  const [cx, cy] = pt(0.63, 0.27);
  ringAt(cx, cy, 0.19 * iw, on(t, 'what the crew could not', 1), '#ffd9c9', 2.5);
  tagAt(cx + 0.19 * iw * 0.7, cy - 0.19 * iw * 0.7, 'the rim of Cone crater', on(t, 'what the crew could not', 1), 70, -20);
  const [ex, ey] = pt(0.497, 0.507),
    [tx, ty] = pt(0.474, 0.55);
  const k = on(t, 'only about 30 meters', 0.8);
  dot(tx, ty, 9, '#fff4e8');
  ringAt(tx, ty, 18, ease(t, 0.6, 1.3));
  tagAt(tx, ty, 'where they turned back', ease(t, 0.6, 1.3), -80, 70);
  c.save();
  c.globalAlpha = k;
  c.setLineDash([6, 6]);
  line([[tx, ty], [ex, ey]], '#efc9ae', 3);
  c.restore();
  num('≈ 30 m from the edge', 104, 590, k, 30);
  label('positions approximate · Apollo 14 · ' + LROC, 104, 636, ease(t, 0.6, 1.3), 18, muted);
  void g;
}

// ── 11 The first car on the Moon ──────────────────────────────────────────
const hadley = photo('hadley', 0.5, 0.42, 'Hadley Rille from the Apollo 15 site · AS15-85-11425 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  title: 'Apollo 15 · Hadley Rille',
  sub: '30 July 1971, between the Apennines and a winding valley',
});
function odometer(x: number, y: number, v: number, a: number) {
  if (a <= 0.01) return;
  panel(x, y, 360, 120, a);
  label('rover odometer', x + 22, y + 36, a, 18, muted, 'left', 'caps');
  num(v.toFixed(1) + ' km', x + 22, y + 94, a, 44);
}
const roverOdo = photo('rille', 0.5, 0.5, 'Boulders on the edge of Hadley Rille · AS15-89-12100 · NASA/JSC', {
  z: 1.06,
  rate: 0.025,
  over: (t) => {
    label('the first lunar rover', 104, 150, ease(t, 0.2, 0.9), 34, ink, 'left', 'title');
    odometer(104, 470, 27.9 * ease(t, cue('almost 28') - 1.4, cue('almost 28') + 0.4), on(t, 'drove it for', 0.6) * (1 - ease(t, cue('almost 28') + 2.4, cue('almost 28') + 2.9)));
  },
});
const irwin = photo('irwin', 0.48, 0.48, 'Jim Irwin salutes the flag, Falcon and the rover beside him · AS15-88-11866 · NASA/JSC', {
  z: 1.04,
  rate: 0.015,
  over: (t, _g, pt) => {
    tagAt(...pt(0.2, 0.55), 'Jim Irwin', on(t, 'irwin salutes', 0.8), 60, -90);
    tagAt(...pt(0.55, 0.4), 'Falcon', on(t, 'the lander and', 0.8), 40, -90);
    tagAt(...pt(0.85, 0.58), 'rover', on(t, 'and the rover', 0.8), -40, -110);
    tagAt(...pt(0.32, 0.14), 'Mount Hadley', on(t, 'mount hadley', 0.8), 80, 40);
  },
});
const a15Orbit = photo('a15Close', 0.6, 0.52, 'Apollo 15 site from orbit · ' + LROC, {
  z: 1.08,
  rate: 0.02,
  over: (t, _g, pt) => {
    const [lx, ly] = pt(0.495, 0.5),
      [rx, ry] = pt(0.895, 0.61);
    ringAt(lx, ly, 30, on(t, 'lander falcon', 0.8));
    tagAt(lx, ly, 'Falcon’s descent stage', on(t, 'lander falcon', 0.8), -90, -80);
    ringAt(rx, ry, 24, on(t, 'so is the rover', 0.8), '#ffd9c9');
    tagAt(rx, ry, 'the rover, where Scott left it', on(t, 'so is the rover', 0.8), -60, 90);
    label('its tracks still run back to the lander', 104, 590, on(t, 'with its tracks', 0.8), 24, ink);
  },
});

// ── 12 The highlands ──────────────────────────────────────────────────────
const a16Wide = photo('a16Mid', 0.5, 0.5, 'Apollo 16 site, about 700 m across · ' + LROC, {
  z: 1.05,
  rate: 0.02,
  title: 'Apollo 16 · Descartes highlands',
  sub: 'April 1972, the only landing in the bright highlands',
});
const a16Odo = photo('a16Lm', 0.5, 0.5, 'Orion and the rover in the highlands · AS16-116-18607 · NASA/JSC', {
  z: 1.06,
  rate: 0.025,
  over: (t) => odometer(104, 470, 26.7 * ease(t, cue('more than 26') - 1.6, cue('more than 26') + 0.4), ease(t, 0.2, 0.8)),
});
const youngJump = photo('young', 0.55, 0.32, 'John Young’s jump salute · AS16-113-18339 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  over: (t, _g, pt) => {
    ringAt(...pt(0.65, 0.33), 90, on(t, 'young jumps', 0.8));
    label('off the ground, with a full backpack', 104, 590, on(t, 'comes off the ground', 0.8), 24, ink);
  },
});
function familyPhoto(t: number, g: number) {
  bg(g, 0.4, 40, 28);
  groundBand(470, 1, 9);
  // a photograph sealed in plastic, lying on the soil (illustration)
  c.save();
  c.translate(640, 470);
  c.scale(1, 0.42);
  c.rotate(-0.18);
  lensGlow(0, 0, 300, '#ffd9a8', 0.25);
  c.fillStyle = '#f4ecf0';
  c.fillRect(-260, -190, 520, 380);
  c.fillStyle = grad(-230, -160, 460, 300, ['#7a5a6a', '#ad8a7a', '#d2b49a']);
  c.fillRect(-230, -160, 460, 300);
  for (let k = 0; k < 4; k++) {
    const x = -150 + k * 100;
    dot(x, -60 + (k % 2) * 16, 30 - (k > 1 ? 8 : 0), '#3d2a36');
    c.fillStyle = '#3d2a36';
    c.fillRect(x - 32, -30 + (k % 2) * 16, 64, 130);
  }
  c.strokeStyle = '#ffffff55';
  c.lineWidth = 8;
  c.strokeRect(-280, -210, 560, 420);
  c.restore();
  label('Charlie Duke left a family photograph', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('sealed in plastic', 104, 158, on(t, 'sealed in plastic', 0.8), 22, blush);
  schematic(ease(t, 0.5, 1), 'illustration');
}
function a16Orbit(t: number, g: number) {
  photo('a16Close', 0.55, 0.48, 'Apollo 16 site from orbit · ' + LROC, {
    z: 1.08,
    rate: 0.02,
    over: (tt, _g, pt, iw) => {
      const [lx, ly] = pt(0.49, 0.5),
        [rx, ry] = pt(0.74, 0.41);
      ringAt(lx, ly, 30, on(tt, 'the lander orion', 0.8));
      tagAt(lx, ly, 'Orion', on(tt, 'the lander orion', 0.8), -90, 70);
      ringAt(rx, ry, 22, on(tt, 'and its rover', 0.8), '#ffd9c9');
      tagAt(rx, ry, 'rover', on(tt, 'and its rover', 0.8), 70, -50);
      // a single 0.5 m pixel against the photograph (about 13 cm), drawn at this scale
      const k = on(tt, 'far too small', 0.8),
        pxm = iw / 320;
      if (k > 0) {
        panel(860, 430, 316, 190, k);
        c.save();
        c.globalAlpha = k;
        const big = 240 / 0.5;
        c.strokeStyle = '#ffd9c9';
        c.lineWidth = 2;
        c.strokeRect(890, 450, 0.5 * big * 0.3, 0.5 * big * 0.3);
        c.fillStyle = '#f4ecf0';
        c.fillRect(890 + 4, 450 + 4, 0.13 * big * 0.3, 0.1 * big * 0.3);
        c.restore();
        label('one pixel, 0.5 m', 980, 490, k, 18, ink);
        label('the photo, ~13 cm', 980, 526, k, 18, blush);
        void pxm;
      }
      label('whether its colour survived: anyone’s guess', 104, 590, on(tt, 'whether its color', 0.8), 24, coral, 'left', 'italic');
    },
  })(t, g);
}

// ── 13 The last footprints ────────────────────────────────────────────────
const a17FlagPhoto = photo('a17Flag', 0.5, 0.5, 'Taurus–Littrow: flag, Challenger and the rover · AS17-134-20382 · NASA/JSC', {
  z: 1.04,
  rate: 0.015,
  title: 'Apollo 17 · Taurus–Littrow',
  sub: '11 December 1972',
});
const cernanRover = photo('cernanLrv', 0.42, 0.5, 'Gene Cernan on the rover · AS17-147-22526 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  over: (t) => {
    label('Gene Cernan and Harrison Schmitt, a geologist', 104, 150, ease(t, 0.2, 0.9), 26, ink, 'left', 'title');
    num('3 days on the surface', 104, 548, on(t, 'stayed three days', 0.8) * (1 - ease(t, cue('almost 36') - 0.6, cue('almost 36') - 0.2)), 28);
    odometer(104, 470, 35.9 * ease(t, cue('almost 36') - 1.6, cue('almost 36') + 0.4), on(t, 'drove the rover', 0.6));
  },
});
const orangeSoil = photo('orange', 0.45, 0.6, 'Orange soil at Shorty crater · AS17-137-20990 · NASA/JSC', {
  z: 1.05,
  rate: 0.025,
  over: (t, _g, pt) => {
    ringAt(...pt(0.45, 0.72), 120, on(t, 'soil that was orange', 0.8), '#ffd9c9');
    label('orange soil: tiny beads of volcanic glass', 104, 590, on(t, 'tiny beads', 0.8), 24, ink);
  },
});
const schmittFlag = photo('schmitt', 0.5, 0.38, 'Schmitt, the flag and Earth · AS17-134-20384 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  over: (t, _g, pt) => {
    ringAt(...pt(0.62, 0.1), 40, ease(t, 0.8, 1.6), '#ffd9c9');
    label('14 December 1972', 104, 548, ease(t, 0.2, 0.9), 26, ink, 'left', 'title');
    label('Cernan climbs the ladder last', 104, 590, on(t, 'cernan climbed the ladder', 0.8), 24, blush);
  },
});
function liftoffTv(t: number, g: number) {
  photo('liftoff', 0.55, 0.62, 'Challenger’s ascent stage lifting off, filmed by the rover’s camera · NASA', {
    z: 1.1,
    rate: 0.03,
    over: (tt) => {
      const a = ease(tt, 0.4, 1.1);
      panel(760, 92, 416, 170, a);
      c.save();
      c.globalAlpha = a;
      drawLM(830, 210, 0.36, 1, true, 30 * ease(tt, 4.5, 6));
      c.fillStyle = '#e9e2d6';
      c.fillRect(1100, 192, 40, 14);
      dot(1106, 212, 6, '#2a1d3a');
      dot(1134, 212, 6, '#2a1d3a');
      c.setLineDash([6, 6]);
      line([[860, 214], [1096, 214]], '#efc9ae', 2);
      c.setLineDash([]);
      c.restore();
      label('lander', 800, 246, a, 18, ink);
      label('rover camera', 1150, 246, a, 18, ink, 'right');
      num('≈ 160 m east', 968, 186, on(tt, 'about 160 meters', 0.8), 26, 'center');
    },
  })(t, g);
}
const since72 = photo('tracy', 0.5, 0.5, 'Tracy’s Rock, Taurus–Littrow · AS17-140-21496 · NASA/JSC', {
  z: 1.05,
  rate: 0.03,
  over: (t) => {
    label('No one has walked on the Moon since.', 104, 548, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    num('54 years ago this week', 104, 590, on(t, '54 years', 0.8), 30);
  },
});

// ── 14 Taurus–Littrow from 21 km ─────────────────────────────────────────
function lowPass(t: number, g: number) {
  bg(g, 0.25, 140, 30);
  moonGlobe(640, 1500, 1050, g, [0.1, -0.6, 0.8]);
  const R = 1050,
    k = ease(t, 0.8, 3.6);
  const alt = mix(150, 64, k);
  c.save();
  c.strokeStyle = '#c9b9dd55';
  c.lineWidth = 2;
  c.setLineDash([6, 10]);
  c.beginPath();
  c.arc(640, 1500, R + 150, Math.PI * 1.3, Math.PI * 1.7);
  c.stroke();
  c.setLineDash([]);
  c.strokeStyle = '#efc9ae';
  c.beginPath();
  c.arc(640, 1500, R + alt, Math.PI * 1.3, Math.PI * 1.7);
  c.stroke();
  c.restore();
  const ang = Math.PI * 1.36 + 0.02 * t;
  drawLRO(640 + (R + alt) * Math.cos(ang), 1500 + (R + alt) * Math.sin(ang), 0.5, 1, 0, ang + Math.PI / 2);
  label('usual orbit, about 50 km', 1176, 300, ease(t, 0.2, 0.9), 20, muted, 'right');
  num('dipped to about 21 km', 640, 230, on(t, '21 kilometers', 0.8), 34, 'center');
  label('August 2011: the sharpest views of the Apollo sites', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · heights exaggerated');
}
function a17Orbit(t: number, g: number) {
  fill();
  const east = ease(t, cue('to the east') - 0.3, cue('to the east') + 2.2),
    specks = ease(t, cue('dark specks') - 0.3, cue('dark specks') + 2.2);
  const z = 1.06 + 0.012 * t + 0.25 * specks,
    fx = mix(mix(0.5, 0.68, east), 0.475, specks),
    fy = mix(mix(0.5, 0.6, east), 0.48, specks);
  framed(P.a17Close, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const pt = (u: number, v: number) => framedPoint(P.a17Close, W / 2, H / 2, W + 80, H + 80, z, fx, fy, u, v);
  scrim(200);
  const [lx, ly] = pt(0.475, 0.48),
    [rx, ry] = pt(0.905, 0.73);
  ringAt(lx, ly, 30, on(t, 'the descent stage', 0.8) * (1 - east * 0.5));
  tagAt(lx, ly, 'Challenger’s descent stage', on(t, 'the descent stage', 0.8) * (1 - east), -100, -90);
  tagAt(lx + 18, ly + 6, 'its shadow', on(t, 'its shadow stretches', 0.8) * (1 - east), 90, 70, 18, blush);
  ringAt(rx, ry, 24, on(t, 'the rover sits', 0.8) * (1 - specks), '#ffd9c9');
  tagAt(rx, ry, 'the rover, where Cernan parked it', on(t, 'the rover sits', 0.8) * (1 - specks), -80, -90);
  label('rover tracks fan out in every direction', 104, 590, on(t, 'rover tracks fan', 0.8) * (1 - specks), 24, ink);
  const [ax, ay] = pt(0.02, 0.4);
  const ea = on(t, 'to the experiment station', 0.8) * (1 - specks);
  if (ea > 0) arrow(ax + 200, ay, Math.max(110, ax + 40), ay, '#efc9ae', 3);
  label('to the experiment station', Math.max(120, ax + 60), ay - 22, ea, 20, ink);
  label('dark specks: the footpaths around the lander', 104, 590, specks, 24, ink);
  label('Apollo 17 site from about 21 km · ' + LROC, 1176, 690, ease(t, 0.5, 1.2), 16, muted, 'right');
  void g;
}
const a17Wider = photo('a17Low', 0.5, 0.5, 'Taurus–Littrow, low Sun · ' + LROC, {
  z: 1.05,
  rate: 0.02,
  over: (t) => {
    num('almost 40 years later', 104, 548, on(t, 'almost 40 years', 0.8), 30);
    label('every trail is still legible', 104, 590, on(t, 'every trail', 0.8), 26, ink, 'left', 'title');
  },
});

// ── 15 How we know the flags stand ────────────────────────────────────────
const rehook = photo('young', 0.42, 0.3, 'The Apollo 16 flag · AS16-113-18339 · NASA/JSC', {
  z: 1.5,
  rate: 0.03,
  over: (t, _g, pt) => {
    ringAt(...pt(0.42, 0.3), 110, ease(t, 0.3, 1));
    label('back to the opening claim', 104, 150, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
    label('a flag is too thin to see from orbit…', 104, 548, on(t, 'a flag is too thin', 0.8), 26, ink);
    label('…but the orbiter passes over many times', 104, 590, on(t, 'the orbiter passes', 0.8), 26, blush, 'left', 'italic');
  },
});
const flips: [string, number, number][] = [
  ['flip1', 0.531, 0.445],
  ['flip3', 0.528, 0.43],
  ['flip2', 0.5, 0.445],
  ['flip4', 0.5, 0.434],
  ['flip5', 0.5, 0.438],
  ['flip0', 0.5, 0.438],
];
function flipbook(t: number, g: number) {
  bg(g, 0.35, 40, 31);
  const i = Math.floor(t / 0.9) % flips.length,
    [key, fx, fy] = flips[i];
  const cx = 430,
    cy = 330,
    w = 600,
    h = 338;
  tile(key, cx, cy, w, h, 1.22, fx, fy, 1);
  ringAt(cx, cy, 30, ease(t, 0.4, 1.0), '#ffd9c9', 2);
  // frame strip: which of the six frames is showing
  flips.forEach((_, k) => {
    c.fillStyle = k === i ? '#efc9ae' : '#3d162e';
    c.fillRect(cx - w / 2 + k * 104, cy + h / 2 + 18, 92, 10);
  });
  label('six LRO frames of the Apollo 16 lander, different times of day', 130, cy + h / 2 + 60, ease(t, 0.3, 1), 18, muted);
  // schematic: a small upright object's shadow swinging around its base
  const px = 1000,
    py = 360,
    sw = on(t, 'swings around a fixed', 1.2);
  panel(822, 150, 356, 380, ease(t, 0.6, 1.2));
  const az = -2.6 + ((t * 0.9) % 6) * 0.42;
  c.save();
  c.globalAlpha = sw;
  c.fillStyle = '#05030b';
  c.beginPath();
  c.moveTo(px, py);
  c.lineTo(px + Math.cos(az) * 120 - 5, py + Math.sin(az) * 120);
  c.lineTo(px + Math.cos(az) * 120 + 5, py + Math.sin(az) * 120);
  c.closePath();
  c.fill();
  c.restore();
  dot(px, py, 7, '#fff4e8');
  ringAt(px, py, 16, sw, '#ffd9c9', 2);
  label('a shadow pivoting on one point', 1000, 512, sw, 18, ink, 'center');
  label('schematic', 1160, 180, sw, 16, muted, 'right');
  label('something upright, about as tall as a flag', 104, 118, on(t, 'something is standing', 0.8), 26, ink, 'left', 'title');
  label(LROC, 1176, 700, ease(t, 0.5, 1.2), 16, muted, 'right');
}
function scoreboard(t: number, g: number) {
  bg(g, 0.3, 40, 32);
  const rows: [string, string, string, string][] = [
    ['t11', 'Apollo 11', 'none', 'at tranquility base'],
    ['t12', 'Apollo 12', 'yes', 'at apollo 12'],
    ['t14', 'Apollo 14', 'unclear', 'at 14 and 15'],
    ['t15', 'Apollo 15', 'unclear', 'at 14 and 15'],
    ['t16', 'Apollo 16', 'yes', '16 and 17'],
    ['t17', 'Apollo 17', 'yes', '16 and 17'],
  ];
  label('flag shadows, site by site', 104, 104, ease(t, 0.1, 0.8), 28, ink, 'left', 'title');
  rows.forEach(([key, name, verdict, ph], i) => {
    const cx = 282 + (i % 3) * 358,
      cy = 258 + Math.floor(i / 3) * 236,
      a = ease(t, 0.1 + i * 0.15, 0.6 + i * 0.15),
      v = on(t, ph, 0.6);
    tile(key, cx, cy, 340, 196, 1.6 + 0.02 * t, 0.5, 0.5, a);
    label(name, cx - 156, cy + 88, a, 20, ink);
    const col = verdict === 'yes' ? '#ffd9c9' : verdict === 'none' ? coral : muted;
    panel(cx + 30, cy + 58, 136, 40, v);
    label(verdict === 'yes' ? 'standing' : verdict === 'none' ? 'no shadow' : 'unclear', cx + 156, cy + 86, v, 20, col, 'right');
  });
  label(LROC, 1176, 700, ease(t, 0.5, 1.2), 16, muted, 'right');
}

// ── 17 Why not just use a telescope? ──────────────────────────────────────
function scope(x: number, y: number, s = 1, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(-0.5);
  c.fillStyle = grad(-20, -80, 40, 120, ['#f4ecf6', '#b8aec4', '#6d6580']);
  c.fillRect(-22, -90, 44, 120);
  c.fillStyle = '#2a1d3a';
  c.fillRect(-26, -96, 52, 10);
  c.restore();
  c.save();
  c.globalAlpha *= a;
  line([[x, y + 10 * s], [x - 30 * s, y + 70 * s]], '#c9b9dd', 4);
  line([[x, y + 10 * s], [x + 30 * s, y + 70 * s]], '#c9b9dd', 4);
  c.restore();
}
function earthMoon(t: number, g: number) {
  bg(g, 0.25, 160, 33);
  earthGlobe(230, 400, 150, g);
  moonGlobe(1080, 330, 90, g);
  scope(300, 230, 0.9, ease(t, 0.3, 1));
  c.save();
  c.setLineDash([6, 10]);
  c.globalAlpha = ease(t, 0.6, 1.4);
  line([[330, 210], [990, 320]], '#efc9ae', 2);
  c.restore();
  label('the hardware is still there…', 104, 118, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
  label('why can’t a telescope on Earth show it?', 104, 600, on(t, 'why cant a telescope', 0.8), 26, blush, 'left', 'italic');
  schematic(ease(t, 0.5, 1), 'schematic · not to scale');
}
const tinyBlur = document.createElement('canvas');
tinyBlur.width = 22;
tinyBlur.height = 12;
function magnify(t: number, g: number) {
  bg(g, 0.3, 30, 34);
  const tc = tinyBlur.getContext('2d')!;
  tc.drawImage(P.a15Low, 0, 0, 22, 12);
  const z = 1 + 1.4 * ease(t, 0.4, 4.4);
  c.save();
  c.beginPath();
  c.rect(140, 110, 1000, 520);
  c.clip();
  c.imageSmoothingEnabled = true;
  c.drawImage(tinyBlur, 640 - 500 * z, 370 - 281 * z, 1000 * z, 562 * z);
  c.restore();
  c.strokeStyle = '#efc9ae55';
  c.lineWidth = 2;
  c.strokeRect(140, 110, 1000, 520);
  label('more magnification only enlarges the blur', 104, 680, ease(t, 0.6, 1.3), 24, ink);
  label('×' + z.toFixed(1), 1120, 160, ease(t, 0.4, 1), 30, blush, 'right', 'title');
  label('simulated view', 160, 150, ease(t, 0.4, 1), 18, muted);
}
function aperture(t: number, g: number) {
  bg(g, 0.3, 40, 35);
  const ox = 520,
    gap = 120;
  // plane waves arriving from the left
  for (let k = 0; k < 7; k++) {
    const x = ((t * 80 + k * 60) % 420) + 80;
    if (x < ox) line([[x, 180], [x, 540]], '#efc9ae66', 3);
  }
  // the opening (mirror width D)
  c.fillStyle = '#c9b9dd';
  c.fillRect(ox - 8, 110, 16, 360 - gap / 2 - 110);
  c.fillRect(ox - 8, 360 + gap / 2, 16, 610 - (360 + gap / 2));
  // spreading wavefronts after the opening
  for (let k = 0; k < 7; k++) {
    const r = ((t * 80 + k * 60) % 420) + 10;
    c.save();
    c.globalAlpha = 0.6 * (1 - r / 430);
    c.strokeStyle = '#efc9ae';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(ox, 360, r, -0.9, 0.9);
    c.stroke();
    c.restore();
  }
  // the blur pattern on a screen: a bright disc with faint rings
  const sx = 1060;
  for (let r = 6; r < 200; r += 2) {
    const v = Math.pow(Math.sin(r * 0.06) / (r * 0.06), 2);
    c.fillStyle = `rgba(255,225,207,${0.9 * v})`;
    c.fillRect(sx - 20, 360 - r, 40, 2);
    c.fillRect(sx - 20, 360 + r, 40, 2);
  }
  lensGlow(sx, 360, 90, '#ffd9c9', 0.6);
  label('D', ox + 24, 366, ease(t, 0.3, 1), 26, ink, 'left', 'italic');
  label('light spreads out a little after any opening', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('that sets the finest detail a telescope can see', 104, 640, on(t, 'that sets the finest', 0.8), 24, blush);
  schematic(ease(t, 0.5, 1));
}
function formula(t: number, g: number) {
  bg(g, 0.35, 60, 36);
  const a1 = ease(t, 0.2, 1),
    a2 = on(t, 'divide the wavelength', 0.8),
    a3 = on(t, 'the answer is an angle', 0.8),
    a4 = on(t, 'multiply that angle', 0.8),
    a5 = on(t, 'smallest thing', 0.8);
  panel(140, 150, 1000, 400, a1);
  label('smallest detail', 200, 230, a1, 26, muted, 'left', 'caps');
  label('angle  =  wavelength ÷ mirror width', 200, 310, a2, 40, ink, 'left', 'title');
  label('an angle', 200, 352, a3, 22, blush, 'left', 'italic');
  label('size on the Moon  =  angle × distance', 200, 440, a4, 40, ink, 'left', 'title');
  num('384,000 km', 760, 500, on(t, '384000 kilometers', 0.8), 32);
  label('the smallest thing the telescope can show there', 104, 640, a5, 22, ink);
  // a small Earth–Moon line as a reminder of the distance
  earthGlobe(1060, 230, 34, g);
  label('the rule is simple', 104, 118, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
}

// ── 18 Circles on the Moon ────────────────────────────────────────────────
function blurDisc(x: number, y: number, r: number, a: number, smudge = 0) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha = a * smudge * 0.85;
  const gr = c.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, '#ad5d4f');
  gr.addColorStop(1, '#ad5d4f00');
  c.fillStyle = gr;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
  c.restore();
  c.save();
  c.globalAlpha = a;
  c.strokeStyle = '#fff4e8';
  c.lineWidth = 3;
  c.setLineDash([12, 8]);
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.stroke();
  c.restore();
}
const circles2km = photo('a17Wide', 0.5, 0.5, 'Taurus–Littrow, about 2.6 km across · ' + LROC, {
  z: 1.04,
  rate: 0.01,
  over: (t, _g, pt, iw) => {
    const [x, y] = pt(0.5, 0.5);
    const r = ((iw * 2000) / 2600) * 0.5 * ease(t, 1.4, 3.2);
    blurDisc(x, y, Math.max(1, r), ease(t, 1.4, 2.2), on(t, 'one smudge', 1));
    ringAt(x, y, 10, ease(t, 0.4, 1), '#ffd9c9', 2);
    label('a good backyard telescope, through our turbulent air', 104, 150, ease(t, 0.3, 1), 26, ink, 'left', 'title');
    num('blur circle ≈ 2 km', 104, 590, on(t, 'about two kilometers', 0.8), 30);
    label('the whole site is one smudge', 104, 632, on(t, 'one smudge', 0.8), 24, blush, 'left', 'italic');
  },
});
const circlesHubble = photo('a17Mid', 0.5, 0.5, 'Taurus–Littrow, about 700 m across · ' + LROC, {
  z: 1.05,
  rate: 0.012,
  over: (t, _g, pt, iw) => {
    const [x, y] = pt(0.495, 0.495);
    blurDisc(x, y, ((iw * 80) / 700) * 0.5, on(t, '80 meters wide', 1), 0.7);
    label('the Hubble Space Telescope, above the air', 104, 150, ease(t, 0.3, 1), 26, ink, 'left', 'title');
    num('mirror 2.4 m', 104, 548, on(t, 'a mirror 24', 0.8) * (1 - on(t, '80 meters wide', 0.4)), 30);
    num('blur circle ≈ 80 m', 104, 590, on(t, '80 meters wide', 0.8), 30);
    label('still swallows the lander, the rover and the paths', 104, 632, on(t, 'still swallows', 0.8), 22, blush, 'left', 'italic');
  },
});
const circles45 = photo('a17Close', 0.475, 0.48, 'Challenger’s descent stage · ' + LROC, {
  z: 1.3,
  rate: 0.02,
  over: (t, _g, pt, iw) => {
    const [x, y] = pt(0.475, 0.48);
    blurDisc(x, y, ((iw * 4.3) / 320) * 0.5 * 1.2, ease(t, 0.5, 1.2), 0);
    tagAt(x, y, 'one dot: 4.3 m', ease(t, 0.5, 1.2), 90, -70);
    label('to see the descent stage as a single dot…', 104, 150, ease(t, 0.2, 0.9), 26, ink, 'left', 'title');
    num('a mirror ≈ 45 m across', 104, 590, on(t, '45 meters across', 0.8), 30);
  },
});
function mirrorBars(t: number, g: number) {
  bg(g, 0.35, 40, 37);
  const base = 170,
    scale = 900 / 45;
  const bars: [string, number, string, string][] = [
    ['Hubble', 2.4, '#ad5d4f', ''],
    ['largest telescope being built', 39, '#d29276', 'even the largest'],
    ['needed for one dot', 45, '#efc9ae', ''],
  ];
  bars.forEach(([name, d, col, ph], i) => {
    const y = 250 + i * 120,
      a = ease(t, 0.2 + i * 0.4, 0.8 + i * 0.4) * (ph ? on(t, ph, 0.6) : 1),
      w = d * scale * ease(t, 0.3 + i * 0.4, 1.4 + i * 0.4);
    c.save();
    c.globalAlpha = a;
    c.fillStyle = grad(base, y, w, 0, ['#5f2234', col]);
    c.beginPath();
    c.roundRect(base, y - 26, Math.max(4, w), 52, 10);
    c.fill();
    c.restore();
    label(name, base, y - 38, a, 20, ink);
    if (d !== 39) label(d + ' m', base + w + 16, y + 10, a, 24, blush);
  });
  num('39 m', base + 39 * scale + 16, 380, on(t, '39 meters', 0.8), 28);
  label('mirror width', 104, 118, ease(t, 0.1, 0.8), 28, ink, 'left', 'title');
  label('even the largest would fall short', 104, 640, on(t, 'would fall short', 0.8), 24, coral, 'left', 'italic');
}

// ── 19 A light that comes back ────────────────────────────────────────────
function laserIntro(t: number, g: number) {
  bg(g, 0.25, 160, 38);
  earthGlobe(220, 420, 170, g);
  moonGlobe(1060, 300, 110, g);
  const k = (t * 0.7) % 1;
  c.save();
  c.globalAlpha = 0.5;
  line([[300, 330], [1000, 300]], '#f0878f', 2);
  c.restore();
  dot(mix(300, 1000, k), mix(330, 300, k), 6, '#ffd9c9');
  lensGlow(mix(300, 1000, k), mix(330, 300, k), 40, '#ffd9c9', 0.6);
  label('and yet, observatories on Earth', 104, 118, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
  label('touch the Apollo sites on many clear nights', 104, 156, ease(t, 0.6, 1.3), 22, blush);
  schematic(ease(t, 0.5, 1), 'schematic · not to scale');
}
const lrrrPhoto = photo('lrrr', 0.5, 0.55, 'The Apollo 11 laser reflector · NASA', {
  z: 1.05,
  rate: 0.025,
  over: (t) => {
    label('a panel of corner mirrors', 104, 548, ease(t, 0.3, 1), 28, ink, 'left', 'title');
    label('left by Apollo 11, 14 and 15', 104, 590, ease(t, 0.6, 1.3), 24, blush);
  },
});
function cornerCube(t: number, g: number) {
  bg(g, 0.35, 40, 39);
  const cx = 760,
    cy = 380;
  // two mirrors at a right angle (a corner cube seen side-on)
  c.save();
  c.translate(cx, cy);
  c.rotate(Math.PI / 4);
  c.fillStyle = grad(-10, -260, 20, 260, ['#f4ecf6', '#b8aec4']);
  c.fillRect(-10, -260, 20, 260);
  c.fillRect(-10, -10, 260, 20);
  c.restore();
  // incoming and returning beams for a few angles
  for (const off of [-60, 0, 60]) {
    const k = ease(t, 0.3, 2.4);
    const y0 = cy - 40 + off;
    const pts: [number, number][] = [
      [180, y0],
      [cx - 40 + off * 0.3, y0],
    ];
    const hit = [cx + 10 + off * 0.3, cy + 40 - off];
    const back = [180, cy + 40 - off];
    c.save();
    c.globalAlpha = 0.9;
    line([pts[0], [mix(pts[0][0], pts[1][0], lim(k * 2, 0, 1)), y0]], '#f0878f', 3);
    if (k > 0.5) line([pts[1], [mix(pts[1][0], hit[0], lim((k - 0.5) * 4, 0, 1)), mix(y0, hit[1], lim((k - 0.5) * 4, 0, 1))]], '#f0878f', 3);
    if (k > 0.75) line([hit as [number, number], [mix(hit[0], back[0], lim((k - 0.75) * 4, 0, 1)), back[1]]], '#ffd9c9', 3);
    c.restore();
  }
  label('a corner mirror sends light straight back where it came from', 104, 118, ease(t, 0.2, 0.9), 26, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · two of the three mirrors shown');
}
function laserFan(t: number, g: number) {
  bg(g, 0.25, 140, 40);
  earthGlobe(170, 380, 150, g);
  const sites: [string, number, string][] = [
    ['France', -70, 'observatories in france'],
    ['Italy', -20, 'italy'],
    ['United States', 40, 'and the united states'],
  ];
  sites.forEach(([n, dy, ph], i) => {
    const a = on(t, ph, 0.6);
    dot(290, 380 + dy, 7, '#ffd9c9');
    label(n, 312, 386 + dy, a, 20, ink);
    void i;
  });
  // the beam widening all the way to the Moon
  const mx = 1110,
    my = 380,
    spread = on(t, 'the beam is more', 1.2);
  c.save();
  c.globalAlpha = 0.35;
  c.fillStyle = grad(300, 0, mx - 300, 0, ['#f0878fcc', '#f0878f33']);
  c.beginPath();
  c.moveTo(300, 376);
  c.lineTo(mx, my - 20 - 150 * spread);
  c.lineTo(mx, my + 20 + 150 * spread);
  c.lineTo(300, 384);
  c.closePath();
  c.fill();
  c.restore();
  // the Moon end: a 2 km spot against a reflector about the size of a suitcase
  panel(1010, 180, 200, 400, ease(t, 0.3, 1));
  ringAt(mx, my, 20 + 150 * spread, spread, '#ffd9c9', 2);
  c.fillStyle = '#fff4e8';
  c.fillRect(mx - 3, my - 3, 6, 6);
  label('reflector', mx, my + 200, spread, 18, ink, 'center');
  num('beam > 2 km wide', 104, 600, on(t, 'more than two kilometers', 0.8), 30);
  label('almost all of the light misses', 104, 640, on(t, 'almost all of the light', 0.8), 24, coral, 'left', 'italic');
  schematic(ease(t, 0.5, 1), 'schematic · not to scale');
}
function photons(t: number, g: number) {
  bg(g, 0.3, 60, 41);
  const n = 900,
    gone = ease(t, 2.5, 5.5);
  for (let i = 0; i < n; i++) {
    const a = hash(i) * tau,
      d = 30 + gone * (200 + 900 * hash(i + 3));
    c.globalAlpha = (1 - gone * 0.95) * 0.8;
    dot(640 + Math.cos(a) * d * (0.3 + hash(i + 7)), 340 + Math.sin(a) * d * 0.6 * (0.3 + hash(i + 7)), 1.6, '#ffd9c9');
  }
  c.globalAlpha = 1;
  const back = on(t, 'about one of them', 0.8);
  if (back > 0) {
    dot(640, 340, 9, '#fff4e8');
    lensGlow(640, 340, 80, '#ffd9c9', back);
  }
  num('≈ 3 × 10¹⁷ photons in one pulse', 640, 150, on(t, '300 million billion', 0.8) * (1 - on(t, 'about one of them', 0.4)), 34, 'center');
  num('about 1 comes back', 640, 150, back, 34, 'center');
  label('drawn: 900 of them', 1176, 690, ease(t, 0.4, 1), 16, muted, 'right');
  label('one is enough to time it', 640, 560, on(t, 'one is enough', 0.8), 28, ink, 'center', 'title');
}

// ── 20 The mirrors are fading ─────────────────────────────────────────────
function ranging(t: number, g: number) {
  bg(g, 0.3, 100, 42);
  earthGlobe(200, 380, 120, g);
  moonGlobe(1080, 380, 80, g);
  line([[330, 380], [1000, 380]], '#efc9ae88', 2);
  for (let k = 0; k <= 20; k++) line([[330 + k * 33.5, 372], [330 + k * 33.5, 388]], '#efc9ae88', 2);
  // a zoomed ruler: millimetres
  const z = ease(t, 0.6, 2.4);
  panel(420, 450, 520, 150, z);
  c.save();
  c.globalAlpha = z;
  for (let k = 0; k <= 30; k++) line([[450 + k * 15, 520], [450 + k * 15, k % 5 ? 540 : 556]], '#fff4e8', 2);
  c.restore();
  num('to within a few millimetres', 450, 500, on(t, 'a few millimeters', 0.8), 26);
  label('timing the light measures the distance to the Moon', 104, 118, ease(t, 0.2, 0.9), 26, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1));
}
function recession(t: number, g: number) {
  bg(g, 0.3, 100, 43);
  const drift = 60 * ease(t, 0.6, 7);
  earthGlobe(220, 380, 130, g);
  // tidal bulge, leading the Moon
  const tide = on(t, 'as the tides', 1);
  c.save();
  c.globalAlpha = 0.35 * tide;
  c.fillStyle = '#efc9ae';
  c.beginPath();
  c.ellipse(220, 380, 180, 136, 0.25, 0, tau);
  c.fill();
  c.restore();
  moonGlobe(960 + drift, 380, 70, g);
  c.save();
  c.setLineDash([6, 6]);
  line([[960, 300], [960, 460]], '#efc9ae88', 2);
  c.restore();
  arrow(1040, 260, 1040 + drift + 30, 260, '#ffd9c9', 3);
  num('≈ 3.8 cm farther every year', 700, 560, on(t, '38 centimeters', 0.8), 30);
  label('the Moon is slowly moving away', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('tides pass Earth’s spin to the Moon’s orbit', 104, 640, tide, 22, blush);
  schematic(ease(t, 0.5, 1), 'schematic · drift exaggerated');
}
const easepMirror = photo('lrrr', 0.48, 0.5, 'The Apollo 11 laser reflector · NASA', {
  z: 1.4,
  rate: 0.03,
  over: (t) => {
    label('the last Apollo experiment still working', 104, 548, ease(t, 0.3, 1), 28, ink, 'left', 'title');
    label('but they have changed', 104, 590, on(t, 'but they have changed', 0.8), 24, coral, 'left', 'italic');
  },
});
function fading(t: number, g: number) {
  bg(g, 0.35, 40, 44);
  const b1 = ease(t, 0.2, 1.2),
    b2 = ease(t, 0.8, 2.0);
  const base = 560;
  c.fillStyle = grad(300, base - 380, 0, 380, ['#efc9ae', '#86373b']);
  c.fillRect(300, base - 380 * b1, 200, 380 * b1);
  c.fillStyle = grad(700, base - 38, 0, 38, ['#efc9ae', '#86373b']);
  c.fillRect(700, base - 38 * b2, 200, 38 * b2);
  label('1970s', 400, base + 40, b1, 22, ink, 'center');
  label('today', 800, base + 40, b2, 22, ink, 'center');
  label('light returned', 104, 118, ease(t, 0.1, 0.8), 28, ink, 'left', 'title');
  num('about 10 × less', 800, base - 80, on(t, '10 times less', 0.8), 32, 'center');
  sunAt(1100, 180, 26, on(t, 'at full moon', 0.8));
  label('worst at full Moon, when the Sun heats them', 1176, 250, on(t, 'at full moon', 0.8), 20, blush, 'right');
  schematic(ease(t, 0.5, 1), 'schematic · approximate ratio');
}
function dustFilm(t: number, g: number) {
  bg(g, 0.35, 30, 45);
  // a corner-cube prism face, then a thin dust layer settling on it
  c.fillStyle = grad(240, 200, 800, 320, ['#c9b9dd', '#6d5fc4', '#2a1d3a']);
  c.beginPath();
  c.moveTo(240, 520);
  c.lineTo(640, 200);
  c.lineTo(1040, 520);
  c.closePath();
  c.fill();
  const k = ease(t, 0.4, 2.4);
  for (let i = 0; i < 900 * k; i++) {
    const u = hash(i),
      x = 240 + u * 800,
      yTop = 520 - (1 - Math.abs(u - 0.5) * 2) * 320;
    dot(x, yTop + 4 + hash(i + 5) * 10, 1.2 + hash(i + 2), '#8e5a52');
  }
  label('the most likely culprit: a thin film of dust', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1));
}

// ── 21 Sunlight without a sky ─────────────────────────────────────────────
const flagsQ = photo('a17Flag', 0.68, 0.42, 'The Apollo 17 flag · AS17-134-20382 · NASA/JSC', {
  z: 1.6,
  rate: 0.03,
  over: (t) => {
    label('what about the flags themselves?', 104, 548, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    label('ordinary nylon', 104, 590, on(t, 'ordinary nylon', 0.8), 24, blush);
  },
});
function uvSky(t: number, g: number) {
  bg(g, 0.3, 80, 46);
  sunAt(640, 90, 34, 1);
  // left: Earth's air and ozone stop most ultraviolet; right: the Moon has none
  const k = ease(t, 0.3, 2.2);
  c.save();
  c.globalAlpha = 0.5;
  c.fillStyle = grad(0, 300, 0, 120, ['#6d5fc400', '#6d5fc4aa', '#6d5fc455']);
  c.fillRect(120, 300, 440, 120);
  c.restore();
  label('air + ozone', 140, 336, ease(t, 0.2, 0.8), 20, ink);
  groundBand(560, 1, 12);
  for (let i = 0; i < 5; i++) {
    const x0 = 200 + i * 80,
      x1 = 760 + i * 80;
    arrow(x0 + 40, 150, x0, mix(150, 320, k), '#b073c4', 3);
    arrow(x1 - 40, 150, x1, mix(150, 520, k), '#b073c4', 3);
  }
  drawFlag(980, 560, 0.9, 0, 1, 0);
  label('Earth', 200, 620, ease(t, 0.2, 0.8), 22, ink);
  label('Moon: no air, no ozone', 720, 620, on(t, 'no air and no ozone', 0.8), 22, ink);
  label('full ultraviolet sunlight, two weeks at a time', 104, 118, on(t, 'for two weeks', 0.8), 26, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · ultraviolet drawn in violet');
}
function thermo(t: number, g: number) {
  bg(g, 0.35, 40, 47);
  const x = 640,
    top = 140,
    bot = 600;
  c.fillStyle = '#16132e';
  c.strokeStyle = '#c9b9dd88';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(x - 24, top, 48, bot - top, 24);
  c.fill();
  c.stroke();
  const zero = top + (bot - top) * (120 / 290);
  line([[x - 60, zero], [x + 60, zero]], '#c9b9dd88', 2);
  label('0 °C', x - 80, zero + 8, 1, 20, muted, 'right');
  const hot = on(t, 'about 120 degrees', 1),
    cold = on(t, '170 below', 1);
  const level = mix(zero, top + 10, hot) + (bot - 10 - mix(zero, top + 10, hot)) * cold;
  c.fillStyle = grad(x, bot, 0, -(bot - top), ['#3b3c9a', '#ad5d4f', '#efc9ae']);
  c.beginPath();
  c.roundRect(x - 12, level, 24, bot - level, 12);
  c.fill();
  num('about +120 °C', x + 60, top + 30, hot * (1 - cold), 30);
  num('below −170 °C', x + 60, bot - 10, cold, 30);
  label('the ground swings between', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('surface temperatures, day and night', 104, 640, ease(t, 0.5, 1.2), 18, muted);
}
function fadeGuess(t: number, g: number) {
  bg(g, 0.4, 50, 48);
  groundBand(560, 1, 14);
  const f = 0.5 + 0.5 * Math.sin(t * 0.9 - 1.4);
  drawFlag(560, 560, 2.6, 0, 1, f);
  label('faded to white?', 900, 300, ease(t, 0.4, 1.1), 34, ink, 'left', 'title');
  label('a reasonable guess from nylon on Earth', 900, 344, on(t, 'that is a reasonable', 0.8), 20, blush);
  label('no colour camera has looked', 900, 380, on(t, 'no camera that can see', 0.8), 20, blush);
  label('Nobody knows.', 900, 450, on(t, 'nobody knows', 0.6), 40, coral, 'left', 'italic');
  schematic(ease(t, 0.5, 1), 'illustration');
}

// ── 22 A rain of tiny stones ─────────────────────────────────────────────
function grains(t: number, g: number) {
  bg(g, 0.3, 120, 49);
  groundBand(520, 1, 16);
  for (let i = 0; i < 90; i++) {
    const u = (hash(i * 3) + t * (0.5 + hash(i * 5))) % 1,
      x0 = hash(i * 7) * W * 1.3 - 100,
      x = x0 + u * 260,
      y = -40 + u * 560;
    c.save();
    c.globalAlpha = 0.8;
    line([[x - 40, y - 86], [x, y]], '#ffd9c966', 1.6);
    c.restore();
    dot(x, y, 2, '#fff4e8');
    if (u > 0.97) lensGlow(x, 520, 30, '#ffd9a8', 0.8);
  }
  label('struck all the time by grains of rock', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('most smaller than sand', 104, 156, on(t, 'smaller than sand', 0.8), 22, blush);
  label('many kilometres per second', 104, 190, on(t, 'many kilometers per', 0.8), 22, blush);
  schematic(ease(t, 0.5, 1));
}
function blink(t: number, g: number) {
  bg(g, 0.3, 30, 50);
  const after = Math.floor(t / 1.1) % 2 === 1 && t > 1.2;
  const cx = 640,
    cy = 340,
    w = 1000,
    h = 520;
  tile('a16Low', cx, cy, w, h, 1.25, 0.4, 0.4, 1);
  if (after) {
    dot(cx + 120, cy - 40, 9, '#fff4e8');
    lensGlow(cx + 120, cy - 40, 60, '#fff4e8', 0.6);
    c.save();
    c.globalAlpha = 0.25;
    c.fillStyle = '#fff4e8';
    c.beginPath();
    c.ellipse(cx + 120, cy - 40, 70, 34, 0.3, 0, tau);
    c.fill();
    c.restore();
  }
  label(after ? 'after' : 'before', cx - w / 2 + 20, cy - h / 2 + 36, 1, 22, ink, 'left', 'caps');
  num(counter(Math.round(222 * ease(t, cue('222') - 0.8, cue('222') + 0.4))) + ' new craters', 104, 650, on(t, '222', 0.8) * (1 - on(t, '47000', 0.4)), 30);
  num(counter(Math.round(47000 * ease(t, cue('47000') - 1, cue('47000') + 0.4))) + '+ fresh scuff marks', 104, 650, on(t, '47000', 0.8), 30);
  label('illustration of a before/after pair · Apollo 16 area · ' + LROC, 1176, 690, ease(t, 0.5, 1.2), 16, muted, 'right');
}
function garden(t: number, g: number) {
  bg(g, 0.35, 40, 51);
  // a soil column; the top 2 cm keeps being overturned
  const x0 = 300,
    x1 = 980,
    top = 200,
    bot = 620,
    layer = 120;
  c.fillStyle = grad(0, top, 0, bot - top, ['#86373b', '#3d162e', '#211027']);
  c.fillRect(x0, top, x1 - x0, bot - top);
  for (let i = 0; i < 400; i++) {
    const inTop = i < 220,
      jitter = inTop ? Math.sin(t * 2 + i) * 6 : 0;
    const x = x0 + hash(i) * (x1 - x0) + jitter,
      y = inTop ? top + hash(i + 3) * layer + Math.cos(t * 1.7 + i * 2) * 4 : top + layer + hash(i + 3) * (bot - top - layer);
    dot(x, y, 1.5 + 2 * hash(i + 9), inTop ? '#efc9ae' : '#ad5d4f88');
  }
  line([[x0, top + layer], [x1, top + layer]], '#ffd9c9', 2);
  // a footprint profile in the top layer, filling in
  const fillIn = ease(t, 0.6, 5.5);
  c.fillStyle = night;
  c.beginPath();
  c.moveTo(520, top);
  c.quadraticCurveTo(640, top + 90 * (1 - fillIn), 760, top);
  c.closePath();
  c.fill();
  label('top 2 cm', x1 + 20, top + layer / 2 + 8, ease(t, 0.2, 0.9), 22, ink);
  label('a footprint', 640, top - 16, ease(t, 0.4, 1.1), 20, blush, 'center');
  num(counter(Math.round(81000 * ease(t, cue('81000') - 1.2, cue('81000') + 0.3))) + ' years to churn it', 104, 666, on(t, '81000 years', 0.8), 30);
  label('their estimate', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · cross-section, depth exaggerated');
}
function faster(t: number, g: number) {
  bg(g, 0.35, 40, 52);
  const a = ease(t, 0.2, 1),
    k = ease(t, 0.4, 1.8);
  c.fillStyle = grad(200, 300, 880, 0, ['#5f2234', '#ad5d4f']);
  c.fillRect(200, 280, 880 * k, 60);
  c.fillStyle = '#efc9ae';
  c.fillRect(200, 420, Math.max(4, 8.8 * k), 60);
  label('time to churn the top 2 cm: older models', 200, 268, a, 20, ink);
  label('the new estimate', 200, 408, a, 20, ink);
  num('about 100 × faster', 200, 560, on(t, '100 times faster', 0.8), 34);
  schematic(ease(t, 0.5, 1), 'schematic · bar lengths 100 : 1');
}

// ── 23 A halo around every lander ────────────────────────────────────────
const haloPhoto = photo('a15Halo', 0.5, 0.52, 'Apollo 15 site, high Sun, about 1.1 km across · ' + LROC, {
  z: 1.05,
  rate: 0.02,
  over: (t, _g, pt, iw) => {
    const [x, y] = pt(0.5, 0.52);
    ringAt(x, y, 14, ease(t, 0.3, 1), '#ffd9c9', 2);
    const a = on(t, 'a faint bright halo', 1);
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = '#fff4e8';
    c.lineWidth = 3;
    c.setLineDash([12, 10]);
    c.beginPath();
    c.ellipse(x, y + 0.02 * iw, 0.14 * iw, 0.1 * iw, 0, 0, tau);
    c.stroke();
    c.restore();
    label('look closely around each descent stage', 104, 548, ease(t, 0.3, 1), 26, ink, 'left', 'title');
    label('a faint, bright halo', 104, 590, a, 24, blush, 'left', 'italic');
  },
});
function plume(t: number, g: number) {
  bg(g, 0.45, 50, 53);
  const gy = 540;
  groundBand(gy, 1, 18);
  const down = ease(t, 0, 3.5);
  const ly = mix(330, gy, down);
  drawLM(640, ly, 1.5, 1, true);
  const nozzleY = ly - 16 * 1.5;
  for (let i = 0; i < 120; i++) {
    const side = i % 2 ? 1 : -1,
      u = (hash(i * 3) + t * (0.7 + hash(i))) % 1,
      x = 640 + side * u * 640,
      y = gy - 6 - 30 * u * hash(i + 5);
    c.globalAlpha = (1 - u) * 0.8 * ease(t, 0.5, 1.2);
    dot(x, y, 1.6 + 1.4 * hash(i + 2), '#efc9ae');
  }
  c.globalAlpha = 1;
  lensGlow(640, gy - 8, 200, '#ffd9a8', 0.5 * ease(t, 0.5, 1.2));
  c.save();
  c.globalAlpha = 0.5 * ease(t, 0.5, 1.2);
  line([[640, nozzleY], [640, gy]], '#ffd9a8', 8);
  c.restore();
  label('the engine scoured the surface', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('smoothing the soil, blowing the finest dust outward', 104, 156, on(t, 'smoothing the soil', 0.8), 22, blush);
  schematic(ease(t, 0.5, 1), 'schematic · not to scale');
}
const haloMap = photo('a17High', 0.5, 0.52, 'Apollo 17 site, high Sun, about 900 m across · ' + LROC, {
  z: 1.05,
  rate: 0.025,
  over: (t, _g, pt, iw) => {
    const [x, y] = pt(0.495, 0.5);
    ringAt(x, y, 14, ease(t, 0.3, 1), '#ffd9c9', 2);
    const a = on(t, 'each landing site sits', 1.2);
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = '#fff4e8';
    c.lineWidth = 3;
    c.setLineDash([12, 10]);
    c.beginPath();
    c.ellipse(x + 0.02 * iw, y + 0.04 * iw, 0.11 * iw, 0.08 * iw, 0, 0, tau);
    c.stroke();
    c.restore();
    label('disturbed ground reflects sunlight differently', 104, 548, ease(t, 0.3, 1), 26, ink, 'left', 'title');
    label('a soft bright patch, much larger than the lander', 104, 590, on(t, 'much larger than', 0.8), 24, blush, 'left', 'italic');
  },
});
function kaguyaCraft(x: number, y: number, s: number, a: number) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.scale(s, s);
  lensGlow(0, 0, 80, '#ffd9a8', 0.3);
  c.fillStyle = grad(-30, -30, 60, 60, ['#fff1c2', '#e2a843', '#8a5520']);
  c.fillRect(-30, -30, 60, 60);
  c.fillStyle = grad(30, -14, 130, 28, ['#3d2a5c', '#6d5fc4']);
  c.fillRect(34, -14, 130, 28);
  line([[0, -30], [0, -80]], '#c9b9dd', 2);
  c.restore();
}
function kaguyaScene(t: number, g: number, again = false) {
  bg(g, 0.3, 120, 54);
  moonGlobe(640, 1260, 900, g, [0.2, -0.6, 0.8]);
  kaguyaCraft(380 + 30 * t, 230, 1.1, ease(t, 0.2, 0.9));
  tile('a15Halo', 900, 320, 420, 300, 1.5 + 0.02 * t, 0.5, 0.52, ease(t, 0.6, 1.3) * (again ? 0 : 1));
  label('Kaguya (JAXA), 2008', 104, 118, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
  label(again ? 'found the Apollo 15 blast halo independently' : 'picked out the halo at the Apollo 15 site', 104, 156, ease(t, 0.5, 1.2), 22, blush);
  label('a mark you can see even when the lander is too small', 104, 600, on(t, 'the landers have left', 0.8), 24, ink);
  schematic(ease(t, 0.5, 1), again ? 'schematic' : 'schematic · inset: LROC, not Kaguya');
}
const kaguya = (t: number, g: number) => kaguyaScene(t, g);
const kaguyaAgain = (t: number, g: number) => kaguyaScene(t, g, true);

// ── 24 The craters we made ────────────────────────────────────────────────
function sivbArc(t: number, g: number) {
  bg(g, 0.3, 140, 55);
  earthGlobe(170, 560, 120, g);
  moonGlobe(1000, 330, 150, g);
  const k = ease(t, 0.5, 5.5);
  const pts = Array.from({ length: 41 }, (_, i) => {
    const u = (i / 40) * k;
    return [mix(260, 880, u), 520 - Math.sin(u * Math.PI * 0.9) * 280 + u * 40] as [number, number];
  });
  c.save();
  c.setLineDash([8, 8]);
  line(pts, '#efc9ae', 2.5);
  c.restore();
  const [hx, hy] = pts[pts.length - 1];
  c.fillStyle = '#e9e2d6';
  c.fillRect(hx - 18, hy - 7, 36, 14);
  const hit = ease(t, 5.6, 6.6);
  lensGlow(870, 360, 120 * hit, '#ffd9a8', hit * (1 - ease(t, 8, 10)));
  for (let r = 0; r < 4; r++) {
    const rr = ((t - 6) * 60 + r * 40) % 200;
    if (t > 6) {
      c.save();
      c.globalAlpha = 0.6 * (1 - rr / 200);
      c.strokeStyle = '#ffd9c9';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(870, 360, rr, 0, tau);
      c.stroke();
      c.restore();
    }
  }
  label('the Saturn rocket’s third stage, steered into the Moon', 104, 118, ease(t, 0.2, 0.9), 26, ink, 'left', 'title');
  label('seismometers left by earlier crews listened to the ringing', 104, 640, on(t, 'so the seismometers', 0.8), 22, blush);
  schematic(ease(t, 0.5, 1), 'schematic · not to scale');
}
function sivb4(t: number, g: number) {
  bg(g, 0.3, 30, 56);
  const keys = ['sivb13', 'sivb14', 'sivb15', 'sivb17'],
    names = ['Apollo 13', 'Apollo 14', 'Apollo 15', 'Apollo 17'];
  keys.forEach((k, i) => {
    const cx = 352 + (i % 2) * 576,
      cy = 214 + Math.floor(i / 2) * 290,
      a = ease(t, 0.1 + i * 0.25, 0.6 + i * 0.25);
    tile(k, cx, cy, 540, 270, 1.05 + 0.02 * t, 0.5, 0.5, a);
    label(names[i] + ' third stage', cx - 256, cy + 122, a, 20, ink);
  });
  label('four of the five, from orbit (the fifth, Apollo 16’s, was found in 2015)', 104, 700, ease(t, 0.6, 1.3), 18, muted);
}
const sivb17Win = (t: number, g: number) => {
  bg(g, 0.3, 30, 57);
  tile('sivb17', 640, 330, 700, 394, 1.0 + 0.03 * t, 0.5, 0.5, 1);
  label('irregular scars, a few tens of metres across', 104, 600, ease(t, 0.3, 1), 26, ink, 'left', 'title');
  label('Apollo 17 S-IVB impact crater · ' + LROC, 104, 640, ease(t, 0.5, 1.2), 18, muted);
};
function ascent(t: number, g: number) {
  bg(g, 0.3, 120, 58);
  moonGlobe(640, 1100, 700, g, [0.2, -0.6, 0.8]);
  const k = ease(t, 0.3, 3.4);
  const x = mix(200, 820, k),
    y = mix(160, 430, k * k);
  c.save();
  c.translate(x, y);
  c.rotate(0.6 * k);
  drawLM(0, 60, 0.6, 1, true, 0);
  c.restore();
  lensGlow(820, 430, 120 * ease(t, 3.3, 3.8), '#ffd9a8', 1 - ease(t, 4, 4.6));
  label('most ascent stages were crashed too', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('once their crews had transferred back', 104, 156, on(t, 'once their crews', 0.8), 22, blush);
  schematic(ease(t, 0.5, 1), 'schematic · lander shown whole for clarity');
}
const sivb15Win = (t: number, g: number) => {
  bg(g, 0.3, 30, 59);
  tile('sivb15', 640, 330, 700, 394, 1.04 + 0.03 * t, 0.5, 0.5, 1);
  label('among the clearest signs of Apollo from orbit', 104, 600, ease(t, 0.3, 1), 26, ink, 'left', 'title');
  label('wounds we made deliberately, to learn what lies beneath', 104, 640, on(t, 'wounds we made', 0.8), 22, blush, 'left', 'italic');
  void g;
};

// ── 25 Seen by other eyes ─────────────────────────────────────────────────
const askCalm = photo('a12Close', 0.5, 0.5, 'Apollo 12 site · ' + LROC, {
  z: 1.12,
  rate: 0.015,
  over: (t) => {
    label('did the landings really happen?', 104, 548, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    label('the evidence does not rest on one source', 104, 590, on(t, 'the evidence does not', 0.8), 24, blush);
  },
});
const publicImg = photo('a14Close', 0.5, 0.5, 'Apollo 14 site · ' + LROC, {
  z: 1.08,
  rate: 0.02,
  over: (t, _g, pt) => {
    ringAt(...pt(0.5, 0.5), 26, ease(t, 0.3, 1));
    label('these images are public', 104, 548, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    label('anyone can download and inspect them', 104, 590, on(t, 'anyone can inspect', 0.8), 24, blush);
  },
});
const easepAgain = photo('easep', 0.55, 0.45, 'The Apollo 11 experiments, Eagle behind · AS11-40-5948 · NASA/JSC', {
  z: 1.3,
  rate: 0.02,
  over: (t) => {
    label('lasers from France and Italy', 104, 548, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
    label('light comes back from exactly where Apollo left the mirrors', 104, 590, ease(t, 0.6, 1.3), 22, blush);
  },
});
const rocks = photo('orange', 0.5, 0.6, 'Sampling at Shorty crater · AS17-137-20990 · NASA/JSC', {
  z: 1.25,
  rate: 0.02,
  over: (t) => {
    num('382 kg of rock brought home', 104, 548, on(t, '382 kilograms', 0.8), 30);
    label('still studied in laboratories around the world', 104, 590, on(t, 'still being studied', 0.8), 24, ink);
  },
});
const sites: [string, number, number][] = [
  ['11', 23.47, 0.67],
  ['12', -23.42, -3.01],
  ['14', -17.47, -3.65],
  ['15', 3.63, 26.13],
  ['16', 15.5, -8.97],
  ['17', 30.77, 20.19],
];
function sixPoints(t: number, g: number) {
  bg(g, 0.3, 120, 60);
  const cx = 640,
    cy = 380,
    R = 250;
  moonGlobe(cx, cy, R, g, [0.15, -0.2, 0.95]);
  sites.forEach(([n, lon, lat], i) => {
    const x = cx + R * Math.cos((lat * Math.PI) / 180) * Math.sin((lon * Math.PI) / 180),
      y = cy - R * Math.sin((lat * Math.PI) / 180);
    const a = ease(t, 0.2 + i * 0.2, 0.7 + i * 0.2);
    dot(x, y, 6, '#fff4e8');
    ringAt(x, y, 14, a, '#ffd9c9', 2);
    label(n, x + 16, y - 10, a, 18, ink);
  });
  const ev = ['orbital images', 'Kaguya', 'laser ranging', 'rock samples'];
  ev.forEach((s, i) => {
    const x = i < 2 ? 150 : 1130,
      y = 220 + (i % 2) * 300,
      a = ease(t, 0.8 + i * 0.3, 1.4 + i * 0.3);
    label(s, x, y, a, 20, ink, i < 2 ? 'left' : 'right');
    c.save();
    c.globalAlpha = a * 0.6;
    line([[i < 2 ? x + 180 : x - 180, y - 8], [cx, cy]], '#efc9ae', 1.5);
    c.restore();
  });
  label('every line of evidence points to the same six places', 104, 660, ease(t, 0.4, 1.1), 24, ink);
  schematic(ease(t, 0.5, 1), 'schematic · site positions approximate');
}

// ── 26 Human eyes again ───────────────────────────────────────────────────
const artemisCrew = photo('artemisWindow', 0.55, 0.45, 'Artemis II crew view of the Moon, April 2026 · art002e024097 · NASA', {
  z: 1.05,
  rate: 0.02,
  title: 'Artemis II · April 2026',
  sub: 'four astronauts around the Moon',
});
const earthsetA = photo('earthset', 0.5, 0.45, 'Earthset seen by the Artemis II crew · art002e021278 · NASA', {
  z: 1.05,
  rate: 0.02,
  over: (t) => label('the first people to see it up close since 1972', 104, 590, ease(t, 0.3, 1), 26, ink, 'left', 'title'),
});
function closest(t: number, g: number) {
  bg(g, 0.3, 140, 61);
  const cx = 360,
    cy = 380,
    R = 200;
  moonGlobe(cx, cy, R, g);
  // Apollo orbits hugged the surface; Artemis II passed ~6,500 km up (Moon radius 1,737 km)
  c.save();
  c.strokeStyle = '#c9b9dd88';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(cx, cy, R * (1 + 110 / 1737), 0, tau);
  c.stroke();
  c.restore();
  const k = ease(t, 0.3, 3.8),
    rr = R * (1 + 6545 / 1737);
  c.save();
  c.strokeStyle = '#efc9ae';
  c.lineWidth = 3;
  c.setLineDash([10, 8]);
  c.beginPath();
  c.arc(cx, cy, rr, -0.62, -0.62 + 1.24 * k);
  c.stroke();
  c.restore();
  label('Apollo orbit, about 110 km', cx + R + 20, cy + 60, ease(t, 0.3, 1), 18, muted);
  num('closest pass ≈ 6,500 km above the surface', 104, 640, on(t, 'six and a half thousand', 0.8), 28);
  label('they did not land', 104, 118, on(t, 'they did not land', 0.6), 30, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · distances to scale');
}
const farSide = photo('artemisView', 0.5, 0.5, 'The Moon’s far side from Artemis II · art002e024311 · NASA', {
  z: 1.15,
  rate: 0.02,
  over: (t) => label('the far side, through their own cameras', 104, 590, ease(t, 0.3, 1), 26, ink, 'left', 'title'),
});
const orientale = photo('orientale', 0.5, 0.5, 'Orientale basin from Artemis II · art002e012090 · NASA', {
  z: 1.05,
  rate: 0.03,
  over: (t) => label('the great rings of the Orientale basin', 104, 590, ease(t, 0.3, 1), 26, ink, 'left', 'title'),
});
const earthsetB = photo('earthset', 0.62, 0.55, 'Earthset, Artemis II · art002e021278 · NASA', {
  z: 1.5,
  rate: 0.03,
  over: (t) => label('a crescent Earth sinking behind the lunar horizon', 104, 590, ease(t, 0.3, 1), 24, ink),
});
const artemisEnd = photo('artemisWindow', 0.7, 0.4, 'Artemis II · art002e024097 · NASA', {
  z: 1.3,
  rate: 0.03,
  over: (t) => label('human eyes, back near the footprints', 104, 590, ease(t, 0.3, 1), 26, ink, 'left', 'title'),
});

// ── 27 How long will they last? ──────────────────────────────────────────
const footprintEnd = photo('aldrin', 0.5, 0.85, 'Bootprints around Aldrin, Tranquility Base · AS11-40-5903 · NASA/JSC', {
  z: 1.1,
  rate: 0.03,
  over: (t) => {
    label('so how long will the traces last?', 104, 548, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    label('footprints: a few centimetres deep', 104, 590, on(t, 'a few centimeters deep', 0.8), 24, blush);
  },
});
function blurAway(t: number, g: number) {
  bg(g, 0.35, 40, 62);
  const top = 300,
    k = ease(t, cue('the paths we saw') - 0.3, cue('the paths we saw') + 4);
  c.fillStyle = grad(0, top, 0, 300, ['#86373b', '#3d162e']);
  c.fillRect(160, top, 960, 260);
  for (let i = 0; i < 220; i++) dot(160 + hash(i) * 960, top + hash(i + 4) * 60, 1.4 + 1.6 * hash(i + 8), '#efc9ae');
  // footprint cross-section filling in over time
  c.fillStyle = night;
  c.beginPath();
  c.moveTo(460, top);
  c.quadraticCurveTo(640, top + 110 * (1 - k), 820, top);
  c.closePath();
  c.fill();
  // a timeline below
  line([[160, 620], [1120, 620]], '#c9b9dd88', 2);
  dot(160 + 960 * k, 620, 8, '#ffd9c9');
  label('now', 160, 650, 1, 18, muted);
  label('a few tens of thousands of years', 1120, 650, ease(t, cue('the paths we saw') - 0.2, cue('the paths we saw') + 0.8), 18, blush, 'right');
  num('top 2 cm churned in ≈ 81,000 years', 104, 160, on(t, '81000 years', 0.8), 28);
  label('not the millions often quoted', 104, 220, on(t, 'not the millions', 0.8), 26, coral, 'left', 'italic');
  schematic(ease(t, 0.5, 1), 'schematic · depth exaggerated');
}
const hardware = photo('a15Close', 0.5, 0.5, 'Apollo 15 site · ' + LROC, {
  z: 1.15,
  rate: 0.02,
  over: (t, _g, pt) => {
    ringAt(...pt(0.495, 0.5), 30, ease(t, 0.3, 1));
    ringAt(...pt(0.895, 0.61), 24, on(t, 'the rovers', 0.8), '#ffd9c9');
    label('the landers, rovers and mirrors will last far longer', 104, 590, ease(t, 0.4, 1.1), 24, ink);
  },
});
const lastFlag = photo('flagWindow', 0.43, 0.4, 'The Apollo 11 flag from Eagle’s window, 1969 · AS11-37-5545 · NASA/JSC', {
  z: 1.08,
  rate: 0.025,
  over: (t) => {
    label('what do the flags look like now?', 104, 548, on(t, 'what the flags look', 0.8), 30, ink, 'left', 'title');
    label('someone has to go and look', 104, 590, on(t, 'the only way to know', 0.8), 26, blush, 'left', 'italic');
  },
});

function credits(t: number) {
  fill();
  cover(P.a17Wide, 1.3 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef4', '#0d0a1ebb', '#0d0a1e44']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'LROC images and mosaics · NASA/GSFC/Arizona State University',
    'Apollo Hasselblad photographs and TV frame · NASA/JSC (Apollo Lunar Surface Journal)',
    'Artemis II photographs · NASA · laser reflector photograph · NASA',
    'Facts: LROC team posts, NASA NSSDC, ALSJ, NASA SP-284, Speyerer et al. Nature 2016,',
    'Murphy et al. 2010 Icarus, JAXA 2008, NASA Artemis II mission blog (April 2026)',
    'All diagrams are schematic; the family photograph is an illustration',
  ];
  text('What the Apollo Landing Sites Look Like Today', 80, 200, 40, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 17));
  text('Mysteries of the Sky', 82, 570, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openFlag, a11Open, sixSites, promise, title: (t) => title(t),
  footprintQ, lroLaunch, lineSensor, scan, pixelGrid,
  sunLow, shadowTrig, shadowFind,
  eagleLeg, evaClock, easepPhoto, flagBoot, visor,
  a11Today, a11Map,
  a11Gone, threeFlags, flagWindow, blast, flagDown,
  a12Wide, surveyorCrater, landingGap, surveyorBean, bothCraft,
  a12Orbit, soilFlip, a12Trails,
  surveyorCam, paint, pits, sandblast, bothCraft2,
  a14Lm, coneRoute, coneFlank, coneBoulder, coneOrbit,
  hadley, roverOdo, irwin, a15Orbit,
  a16Wide, a16Odo, youngJump, familyPhoto, a16Orbit,
  a17FlagPhoto, cernanRover, orangeSoil, schmittFlag, liftoffTv, since72,
  lowPass, a17Orbit, a17Wider,
  rehook, flipbook, scoreboard,
  earthMoon, magnify, aperture, formula,
  circles2km, circlesHubble, circles45, mirrorBars,
  laserIntro, lrrrPhoto, cornerCube, laserFan, photons,
  ranging, recession, easepMirror, fading, dustFilm,
  flagsQ, uvSky, thermo, fadeGuess,
  grains, blink, garden, faster,
  haloPhoto, plume, haloMap, kaguya,
  sivbArc, sivb4, sivb17Win, ascent, sivb15Win,
  askCalm, publicImg, kaguyaAgain, easepAgain, rocks, sixPoints,
  artemisCrew, earthsetA, closest, farSide, orientale, earthsetB, artemisEnd,
  footprintEnd, blurAway, hardware, lastFlag,
  credits: (t) => credits(t),
};
void mix;
void sphere;
void continuous;
arriveByMosaic(['title', 'a11Open', 'footprintQ', 'sunLow', 'eagleLeg', 'a11Today', 'a11Gone', 'a12Wide', 'a12Orbit', 'surveyorCam', 'a14Lm', 'hadley', 'a16Wide', 'a17FlagPhoto', 'a17Orbit', 'rehook', 'earthMoon', 'circles2km', 'laserIntro', 'ranging', 'flagsQ', 'grains', 'haloPhoto', 'sivbArc', 'askCalm', 'artemisCrew', 'footprintEnd', 'lastFlag']);
cutTo(['flagDown', 'photons']);
Object.assign(window, { apolloSitesFrame: episodeFrame(scenes) });
