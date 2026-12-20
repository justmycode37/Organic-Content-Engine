// "What the Apollo Landing Sites Look Like Today". Apollo Hasselblad frames (NASA/JSC),
// LROC NAC images and mosaics (NASA/GSFC/Arizona State University) and Artemis II frames
// (NASA) are real, palette-graded. The pushbroom camera, shadow geometry, blast, soil,
// telescope, laser, tide, gardening, halo, impact and timeline diagrams are schematic.
import { c, W, H } from './stage.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo, continuous, lockCamera, cue as shotCue } from './aurora-core.ts';
import { dot } from './aurora-scenes.ts';
import { cue, lime, hash, on, dusk, sphere, framed, framedPoint, label as kitLabel, stars, grad, line, lensGlow, arrow, globe, scrim } from './sky-kit.ts';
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
import a17PassUrl from './apollo-sites/a17Pass.jpg';
import a17HaloSUrl from './apollo-sites/a17HaloS.jpg';
import a15HaloSUrl from './apollo-sites/a15HaloS.jpg';
import flag16Url from './apollo-sites/flag16.jpg';
import flag17Url from './apollo-sites/flag17.jpg';
import t12Url from './apollo-sites/t12.jpg';
import t14Url from './apollo-sites/t14.jpg';
import t15Url from './apollo-sites/t15.jpg';
import t16Url from './apollo-sites/t16.jpg';
import t17Url from './apollo-sites/t17.jpg';
import tracyUrl from './apollo-sites/tracy.jpg';
import youngUrl from './apollo-sites/young.jpg';
import a11NacUrl from './apollo-sites/a11Nac.jpg';
import fs160Url from './apollo-sites/fs16_0.jpg';
import fs161Url from './apollo-sites/fs16_1.jpg';
import fs162Url from './apollo-sites/fs16_2.jpg';
import fs163Url from './apollo-sites/fs16_3.jpg';
import fs164Url from './apollo-sites/fs16_4.jpg';
import fs110Url from './apollo-sites/fs11_0.jpg';
import fs111Url from './apollo-sites/fs11_1.jpg';
import fs112Url from './apollo-sites/fs11_2.jpg';
import fs113Url from './apollo-sites/fs11_3.jpg';
import laserUrl from './apollo-sites/laser.jpg';
import lrrr14Url from './apollo-sites/lrrr14.jpg';
import imp0Url from './apollo-sites/imp0.jpg';
import sivb16Url from './apollo-sites/sivb16.jpg';
import imp1Url from './apollo-sites/imp1.jpg';
import familyUrl from './apollo-sites/family.jpg';
import rover15Url from './apollo-sites/rover15.jpg';
import haloSUrl from './apollo-sites/haloS.jpg';
import survCloseUrl from './apollo-sites/survClose.jpg';

setTimeline(words as [string, number][]);
const raw = {a11Close: load(a11CloseUrl), a11High: load(a11HighUrl), a11Low: load(a11LowUrl), a11Mid: load(a11MidUrl), a11Mod: load(a11ModUrl), a11Wide: load(a11WideUrl), a12Close: load(a12CloseUrl), a12Low: load(a12LowUrl), a12Mid: load(a12MidUrl), a12Surv: load(a12SurvUrl), a14Close: load(a14CloseUrl), a14Cone: load(a14ConeUrl), a14Lm: load(a14LmUrl), a14Mid: load(a14MidUrl), a14Rim: load(a14RimUrl), a15Close: load(a15CloseUrl), a15Halo: load(a15HaloUrl), a15Low: load(a15LowUrl), a15Mid: load(a15MidUrl), a16Close: load(a16CloseUrl), a16Lm: load(a16LmUrl), a16Low: load(a16LowUrl), a16LowClose: load(a16LowCloseUrl), a16Mid: load(a16MidUrl), a17Close: load(a17CloseUrl), a17Flag: load(a17FlagUrl), a17High: load(a17HighUrl), a17Low: load(a17LowUrl), a17Mid: load(a17MidUrl), a17Wide: load(a17WideUrl), aldrin: load(aldrinUrl), aldrinFlag: load(aldrinFlagUrl), aldrinLeg: load(aldrinLegUrl), artemisView: load(artemisViewUrl), artemisWindow: load(artemisWindowUrl), bootprint: load(bootprintUrl), cernanLrv: load(cernanLrvUrl), coneBoulder: load(coneBoulderUrl), coneFlank: load(coneFlankUrl), earthset: load(earthsetUrl), easep: load(easepUrl), flagWindow: load(flagWindowUrl), flip0: load(flip0Url), flip1: load(flip1Url), flip2: load(flip2Url), flip3: load(flip3Url), flip4: load(flip4Url), flip5: load(flip5Url), hadley: load(hadleyUrl), irwin: load(irwinUrl), liftoff: load(liftoffUrl), lrrr: load(lrrrUrl), orange: load(orangeUrl), orientale: load(orientaleUrl), rille: load(rilleUrl), schmitt: load(schmittUrl), sivb13: load(sivb13Url), sivb14: load(sivb14Url), sivb15: load(sivb15Url), sivb17: load(sivb17Url), surveyor: load(surveyorUrl), surveyorBean: load(surveyorBeanUrl), surveyorCrater: load(surveyorCraterUrl), t11: load(t11Url), t12: load(t12Url), t14: load(t14Url), t15: load(t15Url), t16: load(t16Url), t17: load(t17Url), tracy: load(tracyUrl), young: load(youngUrl), a11Nac: load(a11NacUrl), fs16_0: load(fs160Url), fs16_1: load(fs161Url), fs16_2: load(fs162Url), fs16_3: load(fs163Url), fs16_4: load(fs164Url), fs11_0: load(fs110Url), fs11_1: load(fs111Url), fs11_2: load(fs112Url), fs11_3: load(fs113Url), laser: load(laserUrl), lrrr14: load(lrrr14Url), family: load(familyUrl), rover15: load(rover15Url), haloS: load(haloSUrl), survClose: load(survCloseUrl), imp0: load(imp0Url), sivb16: load(sivb16Url), imp1: load(imp1Url), a17Pass: load(a17PassUrl), a17HaloS: load(a17HaloSUrl), a15HaloS: load(a15HaloSUrl), flag16: load(flag16Url), flag17: load(flag17Url)};

const P: Record<string, HTMLCanvasElement> = {};
// Lunar greys map onto a dusk ramp with plum, wine and brick in the shadows.
const rampHex = ['#0b0818', '#1f1027', '#391a31', '#552a3d', '#704250', '#8e6168', '#b28d8f', '#d9bfba', '#f7ece6'];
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
  laser: 0.7, lrrr14: 0.45, family: 0.7, rover15: 0.5,
};
const lifts: Record<string, number> = { a11Mod: 0.92, a17Low: 1.3, a14Cone: 1.25, a14Rim: 1.05, sivb13: 1.15, a11Low: 1.1, a16LowClose: 1.1, flagWindow: 1.1, liftoff: 1.2, artemisWindow: 1.15, coneFlank: 1.05 };
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['moon', 'earth'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = k in keepColour ? soft(img, lifts[k] ?? 1.05, keepColour[k]) : gradeMoon(img, lifts[k] ?? 1.08);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const night = '#0d0a1e';
// Text belongs to its own shot: while a shot is being replaced (mosaic or dissolve), its words are gone.
const leaving = () => !!shotCue.prev && shotCue.key === shotCue.prev;
// Shots that arrive tile by tile; their words wait until every tile has landed (no half-words).
const MOSAIC = ['title', 'a11Open', 'footprintQ', 'sunLow', 'eagleLeg', 'a11Today', 'a11Gone', 'a12Wide', 'a12Orbit', 'surveyorCam', 'a14Lm', 'hadley', 'a16Wide', 'a17FlagPhoto', 'a17Orbit', 'rehook', 'earthMoon', 'circles2km', 'ranging', 'flagsQ', 'grains', 'haloPhoto', 'sivbArc', 'askCalm', 'artemisCrew', 'footprintEnd'];
const mosaicSet = new Set(MOSAIC);
function label(...args: Parameters<typeof kitLabel>) {
  if (leaving()) return;
  const arriving = shotCue.prev && shotCue.key !== shotCue.prev && mosaicSet.has(shotCue.key.split('~')[0]);
  if (arriving) args[3] *= ease(shotCue.t, 1.05, 1.45);
  // Nothing on screen smaller than 18 px.
  if (args[4] !== undefined && args[4] < 18) args[4] = 18;
  kitLabel(...args);
}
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
  if (a <= 0.01 || leaving()) return;
  c.save();
  c.globalAlpha *= a;
  line([[x + Math.sign(dx) * 10, y + Math.sign(dy) * 8], [x + dx, y + dy]], '#fff4e8cc', 2);
  c.restore();
  const tx = x + dx + (dx >= 0 ? 8 : -8),
    ty = y + dy + (dy < 0 ? -4 : size),
    tw = s.length * size * 0.5 + 16;
  panel(dx >= 0 ? tx - 8 : tx - tw + 8, ty - size - 4, tw, size + 14, a * 0.8);
  label(s, tx, ty, a, size, col, dx >= 0 ? 'left' : 'right');
}
/** A measured number, in the one accent colour, only while it is spoken. */
function num(s: string, x: number, y: number, a: number, size = 30, align: CanvasTextAlign = 'left', said = '') {
  // Lime only while the value is being said: after 1.8 s it settles to ink.
  const k = said ? 1 - ease(shotCue.t, cue(said) + 1.8, cue(said) + 2.4) : 1;
  label(s, x, y, a * k, size, lime, align, 'title');
  if (k < 1) label(s, x, y, a * (1 - k), size, ink, align, 'title');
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
/** A hard cut to a full-frame photo for a few seconds inside a long hold; returns true while it is on screen. */
function cutaway(t: number, t0: number, t1: number, key: string, fx: number, fy: number, caption: string, z0 = 1.04) {
  if (!(t >= t0 && t < t1)) return false;
  fill();
  framed(P[key], W / 2, H / 2, W + 80, H + 80, z0 + 0.012 * (t - t0), fx, fy);
  c.fillStyle = grad(0, H - 160, 0, 160, ['rgba(13,10,30,0)', 'rgba(13,10,30,0.7)']);
  c.fillRect(-40, H - 160, W + 80, 200);
  label(caption, 104, 636, 1, 18, muted);
  return true;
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
/** The ascent stage alone, centred on (x, y). */
function drawAscent(x: number, y: number, s = 1) {
  c.save();
  c.translate(x, y + 91 * s);
  c.scale(s, s);
  lensGlow(0, -90, 80, '#ffd9a8', 0.18);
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
  c.fillStyle = '#3a2a36';
  c.fillRect(-8, -66, 16, 6);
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
const NAC11 = 'LROC NAC frame M175124932R, 5 Nov 2011, from 24 km · NASA/GSFC/Arizona State University';
// A single dated frame, flipped east-right; Eagle at (0.5, 0.543), Armstrong's track runs east to Little West.
const A11_LM: [number, number] = [0.5, 0.543];
const A11_TRACK: [number, number][] = [[0.515, 0.575], [0.56, 0.585], [0.61, 0.59], [0.655, 0.592]];
// The proof under the claim: a raw LROC frame of the Apollo 16 site (no third-party marks), the flag ringed,
// with our own enlargement of the few pixels around it. Source 1000 px wide, shown at <= 1.5x.
const A16_FLAG: [number, number] = [481 / 1000, 214 / 562];
function flagProof(t: number, g: number) {
  fill();
  const im = P.flag16,
    z = 1.0 + 0.05 * ease(t, 0, 2.2);
  framed(im, W / 2, H / 2, W + 80, H + 80, z, A16_FLAG[0], A16_FLAG[1]);
  const [x, y] = framedPoint(im, W / 2, H / 2, W + 80, H + 80, z, A16_FLAG[0], A16_FLAG[1], ...A16_FLAG);
  scrim(220);
  ringAt(x, y, 18, ease(t, 0.1, 0.4), coral, 3);
  // enlargement inset: 44 x 30 source pixels around the flag, drawn 6x
  const ia = ease(t, 0.3, 0.6);
  if (ia > 0) {
    c.save();
    c.globalAlpha *= ia;
    panel(864, 96, 312, 236, 1);
    c.imageSmoothingEnabled = true;
    c.drawImage(im, 481 - 22, 214 - 13, 44, 30, 880, 110, 280, 190);
    c.strokeStyle = '#efc9ae88';
    c.lineWidth = 2;
    c.strokeRect(880, 110, 280, 190);
    c.restore();
    ringAt(880 + 22 * (280 / 44), 110 + 13 * (190 / 30), 26, ia, coral, 3);
    label('6× enlargement: flag and shadow', 1160, 324, ia, 18, ink, 'right');
  }
  label('Three Apollo flags cast clear shadows.', 104, 590, ease(t, 0.05, 0.3), 30, ink, 'left', 'title');
  label('Apollo 16 site · LROC NAC M175179080L · NASA/GSFC/Arizona State University', 104, 636, 1, 18, muted);
  void g;
}
function a11Open(t: number, g: number) {
  photo('a11Nac', 0.5, 0.54, NAC11, {
    z: 1.08,
    rate: 0.022,
    title: 'Tranquility Base',
    sub: 'photographed from orbit on 5 November 2011',
    dark: 0.55,
    over: (tt, _g, pt) => {
      const [x, y] = pt(...A11_LM);
      tagAt(x, y, 'no flag shadow here', ease(tt, cue('decades later') + 0.1, cue('decades later') + 0.6) * (1 - on(tt, 'the lander is still', 0.4)), 90, -70, 20, coral);
      ringAt(x, y, 30, on(tt, 'the lander is still', 0.8));
      tagAt(x, y, 'Eagle’s descent stage', on(tt, 'the lander is still', 0.8), -90, -80);
      const k = on(tt, 'so are the paths', 1.6);
      if (k > 0) {
        const pts = A11_TRACK.map(([u, v]) => pt(u, v));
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
const siteRows: [string, string, string, number, number][] = [
  ['a11Mid', 'Apollo 11', 'July 1969', 0.5, 0.5],
  ['a12Mid', 'Apollo 12', 'November 1969', 0.5, 0.5],
  ['a14Mid', 'Apollo 14', 'February 1971', 0.5, 0.5],
  ['a15Mid', 'Apollo 15', 'July 1971', 0.5, 0.5],
  ['a16Mid', 'Apollo 16', 'April 1972', 0.5, 0.5],
  ['a17Pass', 'Apollo 17', 'December 1972', 0.7071, 0.503],
];
/** Six fast full-frame cuts, one landing site each, the lander ringed. */
function sixSites(t: number, g: number) {
  fill();
  const step = Math.max(0.45, (cue('half a century') - 0.05) / 6),
    i = Math.min(5, Math.floor(t / step)),
    [key, name, when, u, v] = siteRows[i],
    tt = t - i * step;
  const z = (key === 'a17Pass' ? 1.9 : 1.2) + 0.05 * tt;
  framed(P[key], W / 2, H / 2, W + 80, H + 80, z, u, v);
  const [x, y] = framedPoint(P[key], W / 2, H / 2, W + 80, H + 80, z, u, v, u, v);
  scrim(200);
  c.fillStyle = grad(0, 0, 0, 230, ['rgba(13,10,30,0.75)', 'rgba(13,10,30,0)']);
  c.fillRect(-40, -40, W + 80, 270);
  ringAt(x, y, 22, ease(tt, 0.05, 0.3), '#ffd9c9', 2.5);
  text('six landing sites, seen from orbit', 104, 118, 28, ink, 'left', 'title');
  text(name, 104, 170, 34, ink, 'left', 'title');
  text(when, 104, 206, 22, blush);
  siteRows.forEach((_, k) => {
    c.fillStyle = k === i ? '#efc9ae' : '#3d162e';
    c.fillRect(1176 - (6 - k) * 50, 112, 42, 8);
  });
  text('lander ringed · ' + LROC, 104, 636, 18, muted);
  void g;
}
/** Then and now, full frame: the 1969 surface photograph wipes into the view from orbit, then the first flag. */
function thenNow(t: number, g: number) {
  fill();
  const w = ease(t, 0.15, 1.25);
  framed(P.aldrinLeg, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.012 * t, 0.42, 0.42);
  const xw = W + 40 - (W + 80) * w,
    zo = 1.22 + 0.014 * t;
  c.save();
  c.beginPath();
  c.rect(xw, -40, W + 80, H + 80);
  c.clip();
  framed(P.a11Mod, W / 2, H / 2, W + 80, H + 80, zo, 0.5, 0.5);
  c.restore();
  if (w > 0.01 && w < 0.99) {
    lensGlow(xw, H / 2, 260, '#ffd9c9', 0.25);
    line([[xw, -40], [xw, H + 40]], '#fff4e8', 3);
  }
  // a hard cut to the first flag, so the two lines never overlap
  const f1 = t >= cue('what happened to') - 0.1 ? 1 : 0;
  if (f1) framed(P.flagWindow, W / 2, H / 2, W + 80, H + 80, 1.1 + 0.02 * t, 0.43, 0.4);
  scrim(210);
  const [lx, ly] = framedPoint(P.a11Mod, W / 2, H / 2, W + 80, H + 80, zo, 0.5, 0.5, 0.495, 0.5);
  ringAt(lx, ly, 24, ease(t, 1.0, 1.5) * (1 - f1));
  label('1969 · on the surface', 104, 150, ease(t, 0.0, 0.3) * (1 - w), 30, ink, 'left', 'title');
  label('decades later · from orbit', 1176, 150, w * (1 - f1), 30, ink, 'right', 'title');
  label('what has changed', 104, 590, ease(t, 0.2, 0.7) * (1 - f1), 28, ink, 'left', 'title');
  label('and what happened to that first flag', 104, 590, f1, 28, ink, 'left', 'title');
  label(f1 > 0.5 ? 'The Apollo 11 flag from Eagle’s window · AS11-37-5545 · NASA/JSC' : w < 0.5 ? 'AS11-40-5902 · NASA/JSC' : 'Apollo 11 site · ' + LROC, 104, 636, 1, 18, muted);
  void g;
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
    c.fillRect(200 + i * cw + 1, 320, cw - 2, 80);
  }
  lensGlow(200 + 880 * k, 360, 90, '#ffd9c9', 0.6);
  label('one line of light-sensitive pixels', 200, 296, ease(t, 0.2, 0.9), 22, ink);
  num(counter(Math.round(5000 * ease(t, cue('5000') - 0.4, cue('5000') + 0.6))) + ' pixels', 200, 430, on(t, '5000', 0.6), 40, 'left', '5000');
  label('(drawn here 48 of them)', 200, 476, on(t, '5000', 0.8), 18, muted);
  label('the camera', 104, 118, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1));
}
function scan(t: number, g: number) {
  // The real Apollo 11 site builds up full frame, one line at a time, under a moving scan line.
  fill();
  const z = 1.04 + 0.008 * t;
  c.save();
  c.filter = 'blur(14px) brightness(0.35)';
  framed(P.a11Mid, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5);
  c.restore();
  const r = ease(t, 0.2, cue('like a document') + 1.6),
    yLine = -40 + (H + 80) * r;
  c.save();
  c.beginPath();
  c.rect(-40, -40, W + 80, yLine + 40);
  c.clip();
  framed(P.a11Mid, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5);
  c.restore();
  if (r < 1) {
    lensGlow(W / 2, yLine, 380, '#ffd9c9', 0.35);
    line([[-40, yLine], [W + 40, yLine]], '#ffd9c9', 3);
  }
  scrim(230);
  c.fillStyle = grad(0, 0, 0, 230, ['rgba(13,10,30,0.7)', 'rgba(13,10,30,0)']);
  c.fillRect(-40, -40, W + 80, 270);
  label('Lunar Reconnaissance Orbiter, launched June 2009', 104, 150, ease(t, 0.1, 0.6) * (1 - on(t, 'as the spacecraft', 0.5)), 30, ink, 'left', 'title');
  label('its cameras have no shutter in the usual sense', 104, 196, on(t, 'no shutter', 0.6) * (1 - on(t, 'each one is a single', 0.4)), 22, blush);
  num(counter(Math.round(5000 * ease(t, cue('5000') - 0.4, cue('5000') + 0.6))) + ' pixels in one line', 104, 196, on(t, '5000', 0.6) * (1 - on(t, 'as the spacecraft', 0.5)), 28, 'left', '5000');
  label('the ground slides past underneath', 104, 150, on(t, 'the ground slides', 0.8), 30, ink, 'left', 'title');
  label('one line at a time', 104, 548, on(t, 'one line at a', 0.8), 26, ink, 'left', 'title');
  label('like a document passing through a scanner', 104, 590, on(t, 'like a document', 0.8), 22, blush, 'left', 'italic');
  label('Apollo 11 site, built line by line · ' + LROC, 104, 636, ease(t, 0.3, 1), 18, muted);
  void g;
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
    tagAt(fxp, fyp - pxm, 'a flag, seen from above: thinner than one pixel', fa, -40, -170, 22, coral);
  }
  scrim(160);
  num('about 50 km up', 104, 590, on(t, 'from about 50', 1) * (1 - on(t, 'half a meter', 0.4)), 28, 'left', 'from about 50');
  num('1 pixel = 0.5 m', 104, 590, on(t, 'half a meter', 1) * (1 - on(t, 'enough to see a lander', 0.5)), 28, 'left', 'half a meter');
  label(LROC, 1176, 636, ease(t, 0.5, 1.2), 16, muted, 'right');
}

// ── 03 Reading the shadows ────────────────────────────────────────────────
const sunLow = photo('a11Low', 0.5, 0.5, 'Apollo 11 site, low Sun · ' + LROC, {
  z: 1.06,
  rate: 0.02,
  title: 'No air, so shadows are black',
  over: (t) => label('the Sun is the trick', 104, 590, on(t, 'the trick is the sun', 0.8), 24, blush, 'left', 'italic'),
});
function shadowTrig(t: number, g: number) {
  // a real Taurus-Littrow surface photograph behind the to-scale diagram, dimmed
  fill();
  framed(P.tracy, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.01 * t, 0.5, 0.62);
  c.fillStyle = 'rgba(13,10,30,0.62)';
  c.fillRect(0, 0, W, H);
  void g;
  const gy = 560;
  groundBand(gy, 1, 4);
  const lm = ease(t, cue('the descent stage') - 0.3, cue('the descent stage') + 0.9);
  // pole phase: 1 m = 120 px, Sun 20° up → shadow 2.75 m. Lander phase: 1 m = 36 px, Sun 9° up → ~20 m.
  const m = mix(220, 40, lm),
    elev = (mix(20, 9.2, ease(t, cue('with the sun low') - 0.3, cue('with the sun low') + 1.2)) * Math.PI) / 180,
    bx = mix(260, 330, lm);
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
  c.lineTo(bx + shadowLen, gy + 16);
  c.lineTo(bx - 6, gy + 20);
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
    line([[bx, gy], [bx, gy - hgt]], '#fff4e8', 10);
    dot(bx, gy - hgt, 9, '#fff4e8');
    c.restore();
  }
  // only the descent stage, legs to top 3.23 m (66 drawing units)
  drawLM(bx, gy, hgt / 66, lm, false);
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
  num('shadow almost 3 m', bx + 40, gy + 70, on(t, 'almost three meters', 0.8) * (1 - lm), 30, 'left', 'almost three meters');
  num('about 3 m tall', bx + 80, gy - hgt - 6, on(t, 'about three meters tall', 0.8) * (1 - on(t, 'nearly 20 meters', 0.4)), 28, 'left', 'about three meters tall');
  num('shadow ≈ 20 m', Math.min(bx + shadowLen - 260, 860), gy + 70, on(t, 'nearly 20 meters', 0.8), 30, 'left', 'nearly 20 meters');
  label('descent stage of a lunar module', 104, 118, Math.max(0, lm * 2 - 1), 28, ink, 'left', 'title');
  label('a long shadow from a low Sun', 104, 118, ease(t, 0.3, 1) * (1 - Math.min(1, lm * 2)), 28, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · to scale within each step');
  label('behind: Taurus–Littrow, AS17-140-21496 · NASA/JSC', 104, 636, ease(t, 0.5, 1.5), 18, muted);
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
const eagleLeg = photo('aldrinLeg', 0.4, 0.16, 'Buzz Aldrin beside Eagle’s footpad · AS11-40-5902 · NASA/JSC', {
  z: 1.05,
  rate: 0.015,
  title: 'Tranquility Base',
  sub: '20 July 1969 · lunar module Eagle',
});
function evaClock(t: number, g: number) {
  fill();
  framed(P.a11Close, W / 2, H / 2, W + 80, H + 80, 1.1 + 0.015 * t, 0.5, 0.5);
  c.fillStyle = 'rgba(13,10,30,0.6)';
  c.fillRect(0, 0, W, H);
  label('Apollo 11 site behind · ' + LROC, 104, 636, ease(t, 0.5, 1.5), 18, muted);
  void g;
  const cx = 640,
    cy = 390,
    r = 250;
  c.save();
  c.lineCap = 'butt';
  c.strokeStyle = '#3d162e';
  c.lineWidth = 46;
  c.beginPath();
  c.arc(cx, cy, r, 0, tau);
  c.stroke();
  const total = ease(t, cue('twentyone and a half') - 0.3, cue('twentyone and a half') + 1.6) * (21.5 / 24),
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
  num('21½ hours on the surface', cx, cy - 10, on(t, 'twentyone and a half', 0.8) * (1 - on(t, 'two and a half', 0.4)), 32, 'center', 'twentyone and a half');
  label('21½ hours on the surface', cx, cy - 10, on(t, 'two and a half', 0.6), 24, muted, 'center');
  num('2½ hours outside', cx, cy + 34, on(t, 'two and a half', 0.8), 30, 'center', 'two and a half');
  label('Apollo 11 on the Moon', 104, 96 + 22, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('time on the surface, as a 24-hour dial', 1176, 636, ease(t, 0.6, 1.3), 18, muted, 'right');
}
const easepPhoto = photo('easep', 0.45, 0.45, 'Aldrin with the experiments, Eagle and the flag behind · AS11-40-5948 · NASA/JSC', {
  z: 1.04,
  rate: 0.014,
  over: (t, _g, pt) => {
    const [fx, fy] = pt(0.49, 0.4);
    ringAt(fx, fy, 24, on(t, 'planted a flag', 0.8));
    tagAt(fx, fy, 'flag', on(t, 'planted a flag', 0.8), 60, -70);
    const [sx, sy] = pt(0.42, 0.56);
    tagAt(sx, sy, 'seismometer', on(t, 'set up experiments', 0.8), -60, -120);
    const [lx, ly] = pt(0.7, 0.3);
    tagAt(lx, ly, 'Eagle', ease(t, 0.6, 1.4), 80, -40);
  },
});
function flagBoot(t: number, g: number) {
  bg(g, 0.3, 40, 19);
  tile('aldrinFlag', 350, 340, 520, 500, 1.06 + 0.012 * t, 0.5, 0.4, ease(t, 0, 0.5));
  tile('bootprint', 930, 340, 520, 500, 1.1 + 0.015 * t, 0.5, 0.5, on(t, 'a single bootprint', 0.6));
  label('the flag', 104, 632, ease(t, 0.3, 1), 22, ink);
  label('a single bootprint', 684, 632, on(t, 'a single bootprint', 0.8), 22, ink);
  label('AS11-40-5875 · AS11-40-5877 · NASA/JSC', 1176, 100, ease(t, 0.5, 1.2), 16, muted, 'right');
}
const visor = photo('aldrin', 0.5, 0.0, 'Aldrin, with Armstrong and the lander reflected in his visor · AS11-40-5903 · NASA/JSC', {
  z: 1.5,
  dark: 0.6,
  rate: 0.02,
  over: (t, _g, pt) => {
    const [x, y] = pt(0.5, 0.085);
    ringAt(x, y, 40, on(t, 'so he appears', 0.8));
    tagAt(x, y, 'Armstrong, in the visor', on(t, 'so he appears', 0.8), 150, 60, 22);
    label('Armstrong took most of the surface photographs', 104, 590, on(t, 'armstrong took most', 0.8), 24, ink);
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
  tagAt(lx, ly, 'Eagle’s descent stage', on(t, 'the descent stage', 0.8) * (1 - cb) * (1 - lw), -110, -70);
  tagAt(lx + 18, ly + 4, 'its shadow', on(t, 'its long shadow', 0.8) * (1 - lw), 110, -60, 18, blush);
  const ea = on(t, 'nearby are the two', 0.8) * (1 - cb);
  for (const v of [0.62, 0.68]) ringAt(...pt(0.5, v), 12, ea, '#ffd9c9', 2);
  tagAt(...pt(0.5, 0.65), 'seismometer and mirror panel', ea * (1 - lw), -120, 70, 18);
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
  tagAt(cx, cy - 60, 'Little West crater', on(t, 'little west', 0.8) * (1 - cb), -80, -70);
  num('≈ 50 m', (lx + cx) / 2 - 40, ly + 60, on(t, 'about 50 meters', 1) * (1 - cb) * (1 - ease(t, cue('about 50 meters') + 2.5, cue('about 50 meters') + 3.2)), 30, 'left', 'about 50 meters');
  label('≈ 50 m', (lx + cx) / 2 - 40, ly + 60, ease(t, cue('about 50 meters') + 2.5, cue('about 50 meters') + 3.2) * (1 - cb), 26, ink);
  label('the farthest either man went', 104, 590, on(t, 'it was the farthest', 0.8) * (1 - cb) * (1 - on(t, 'his path is still', 0.4)), 24, ink);
  label('his path is still visible', 104, 590, on(t, 'his path is still', 0.8) * (1 - cb), 24, blush);
  // all their tracks: one shaded patch, about 100 m by 60 m
  if (cb > 0) {
    c.save();
    c.globalAlpha = cb * 0.18;
    c.fillStyle = '#ffd9c9';
    c.beginPath();
    c.ellipse((lx + cx) / 2, ly + 5, 38 * pxm, 22 * pxm, 0, 0, tau);
    c.fill();
    c.restore();
    label('every track from the first moonwalk', 104, 548, cb, 24, ink);
    label('less ground than a city block', 104, 590, ease(t, cue('city block') - 0.2, cue('city block') + 0.8), 24, blush, 'left', 'italic');
  }
  label('Apollo 11 site, moderate Sun · ' + LROC, 1176, 636, ease(t, 0.5, 1.2), 16, muted, 'right');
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
  // Left: raw LROC NAC frame of the Apollo 16 site at native pixels (1:1), flag ringed, with our 4x inset.
  // Right: the Apollo 11 site at native pixels (1:1), Eagle ringed, no flag shadow beside it.
  const la = ease(t, 0.1, 0.6),
    ra = 0.35 + 0.65 * ease(t, cue('at tranquility base') - 0.2, cue('at tranquility base') + 0.6);
  const im = P.flag16,
    sx0 = 270,
    sy0 = 12;
  c.save();
  c.globalAlpha *= la;
  c.drawImage(im, sx0, sy0, 440, 440, 104, 150, 440, 440);
  c.strokeStyle = '#efc9ae55';
  c.lineWidth = 2;
  c.strokeRect(104, 150, 440, 440);
  // inset: 30 x 30 source pixels around the flag, 4x
  c.imageSmoothingEnabled = true;
  c.drawImage(im, 481 - 15, 214 - 15, 30, 30, 112, 462, 120, 120);
  c.strokeStyle = '#efc9ae99';
  c.strokeRect(112, 462, 120, 120);
  c.restore();
  ringAt(104 + 481 - sx0, 150 + 214 - sy0, 14, la, coral, 2.5);
  ringAt(112 + 60, 462 + 60, 18, la, coral, 2.5);
  label('4×', 226, 578, la, 18, ink, 'right');
  label('Apollo 16 · the flag and its shadow', 104, 136, la, 20, ink);
  const t11 = P.t11;
  c.save();
  c.globalAlpha *= ra;
  c.drawImage(t11, 285, 61, 440, 440, 736, 150, 440, 440);
  c.strokeStyle = '#efc9ae55';
  c.lineWidth = 2;
  c.strokeRect(736, 150, 440, 440);
  c.restore();
  const rk = ease(t, cue('at tranquility base') - 0.2, cue('at tranquility base') + 0.6);
  ringAt(736 + 220, 150 + 220, 20, rk, coral, 2.5);
  label('Apollo 11 · Eagle, and no flag shadow', 736, 136, rk, 20, coral);
  label('Apollo 11', 736, 136, ra * (1 - rk), 20, ink);
  label('the flags show themselves by their shadows', 104, 100, ease(t, 0.2, 0.9), 26, ink, 'left', 'title');
  label('Apollo 16: LROC NAC M175179080L · Apollo 11 site · ' + LROC + ' · both at native pixels', 104, 636, ease(t, 0.5, 1.2), 18, muted);
  void g;
}
const flagWindow = photo('flagWindow', 0.44, 0.34, 'The Apollo 11 flag seen from Eagle’s window · AS11-37-5545 · NASA/JSC', {
  z: 1.04,
  rate: 0.04,
  dark: 0.6,
  over: (t, _g, pt) => {
    const [x, y] = pt(0.43, 0.3);
    ringAt(x, y, 60, Math.max(ease(t, 0.3, 0.9) * 0.6, on(t, 'see the flag fall', 0.8)), coral);
    label('Buzz Aldrin, looking out of Eagle’s window', 104, 150, ease(t, 0.2, 0.8) * (1 - on(t, 'as he later wrote', 0.4)), 28, ink, 'left', 'title');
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
  label('the first flag: probably lying in the dust', 104, 548, ease(t, 0.4, 1.2), 26, ink);
  label('a flag lying flat casts no shadow', 104, 590, on(t, 'a flag lying flat', 0.8), 24, coral, 'left', 'italic');
  label('Apollo 11 site, high Sun · ' + LROC, 1176, 636, ease(t, 0.5, 1.2), 16, muted, 'right');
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
  over: (t, _g, pt) => ringAt(...pt(0.5, 0.56), 130, ease(t, 0.6, 1.4)),
});
const landingGap = photo('a12Surv', 0.5, 0.5, 'Intrepid and Surveyor 3 from orbit · ' + LROC, {
  z: 1.0,
  rate: 0.004,
  over: (t, _g, pt) => {
    label('19 November 1969', 1176, 118, ease(t, 0.3, 1.1), 30, ink, 'right', 'title');
    const [lx, ly] = pt(0.32, 0.22),
      [sx, sy] = pt(0.68, 0.8);
    ringAt(lx, ly, 26, on(t, 'lunar module intrepid', 0.8));
    tagAt(lx, ly, 'Intrepid', on(t, 'lunar module intrepid', 0.8), -80, 60);
    ringAt(sx, sy, 22, on(t, 'away from it', 0.8), '#ffd9c9');
    tagAt(sx, sy, 'Surveyor 3', on(t, 'away from it', 0.8), -100, -40);
    const k = on(t, 'less than 200', 1.2);
    if (k > 0) {
      c.save();
      c.setLineDash([10, 8]);
      line([[lx, ly], [mix(lx, sx, k), mix(ly, sy, k)]], '#efc9ae', 2.5);
      c.restore();
    }
    num('less than 200 m apart', 104, 590, on(t, 'less than 200', 0.8), 30, 'left', 'less than 200');
  },
});
const surveyorBean = photo('surveyorBean', 0.42, 0.47, 'An Apollo 12 astronaut at Surveyor 3, Intrepid on the horizon · AS12-48-7136 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  over: (t, _g, pt) => {
    tagAt(...pt(0.79, 0.33), 'Intrepid', ease(t, 1.5, 2.3), -60, 60);
    ringAt(...pt(0.355, 0.6), 46, on(t, 'television camera', 0.8), '#ffd9c9');
    tagAt(...pt(0.355, 0.6), 'TV camera, brought home', on(t, 'television camera', 0.8), -90, -110);
    ringAt(...pt(0.79, 0.33), 24, ease(t, 1.5, 2.3));
  },
});
const bothCraft = photo('surveyor', 0.48, 0.55, 'Conrad at Surveyor 3, Intrepid behind · AS12-48-7133 · NASA/JSC', {
  z: 1.02,
  rate: 0.006,
  over: (t, _g, pt) => {
    ringAt(...pt(0.62, 0.36), 22, ease(t, 0.3, 1));
    tagAt(...pt(0.62, 0.36), 'Intrepid', ease(t, 0.3, 1), 80, 70);
    tagAt(...pt(0.35, 0.62), 'Surveyor 3', ease(t, 0.6, 1.3), -60, 80);
  },
});

// ── 08 The same scene from above ─────────────────────────────────────────
function a12Orbit(t: number, g: number) {
  // break the long orbital hold: Surveyor 3 from the ground while it is named
  if (cutaway(t, cue('the small bright') - 0.1, cue('and between them') - 0.1, 'surveyorCrater', 0.55, 0.52, 'Surveyor 3, photographed by the Apollo 12 crew · AS12-48-7121 · NASA/JSC', 1.12)) return;
  fill();
  const pk = on(t, 'and between them', 2.2);
  // z near 1 keeps Intrepid (top) and Surveyor 3 (bottom) both inside the frame and clear of the caption
  const z = 1.0 + 0.003 * t + 0.3 * ease(t, cue('below it inside') - 0.3, cue('below it inside') + 2) * (1 - pk),
    fx = mix(0.5, 0.62, ease(t, cue('below it inside') - 0.3, cue('below it inside') + 2) * (1 - pk)),
    fy = mix(0.45, 0.7, ease(t, cue('below it inside') - 0.3, cue('below it inside') + 2) * (1 - pk));
  framed(P.a12Surv, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const pt = (u: number, v: number) => framedPoint(P.a12Surv, W / 2, H / 2, W + 80, H + 80, z, fx, fy, u, v);
  // tame the sunlit crater wall so labels never sit on a washed-out patch
  c.fillStyle = 'rgba(13,10,30,0.22)';
  c.fillRect(0, 0, W, H);
  scrim(200);
  const [lx, ly] = pt(0.32, 0.22),
    [sx, sy] = pt(0.68, 0.8);
  // Intrepid's ring and label are gone before the push carries them off the top edge
  const away = ease(t, cue('below it inside') - 0.7, cue('below it inside') + 0.1) * (1 - pk);
  ringAt(lx, ly, 26, on(t, 'the descent stage', 0.8) * (1 - away));
  tagAt(lx, ly, 'Intrepid, on the rim', on(t, 'the descent stage', 0.8) * (1 - away), 90, 70, 22);
  ringAt(sx, sy, 22, on(t, 'the small bright', 0.8), '#ffd9c9');
  panel(sx - 100 - 150, sy - 50 - 32, 156, 42, on(t, 'the small bright', 0.8));
  tagAt(sx, sy, 'Surveyor 3', on(t, 'the small bright', 0.8), -100, -50);
  if (pk > 0) {
    const pts = [[0.32, 0.22], [0.45, 0.17], [0.6, 0.14], [0.67, 0.24], [0.71, 0.42], [0.71, 0.6], [0.68, 0.78]].map(([u, v]) => pt(u, v));
    c.save();
    c.globalAlpha = 0.85;
    c.setLineDash([10, 8]);
    line(pts.slice(0, Math.max(2, Math.ceil(pts.length * pk))), '#ffd9c9', 3);
    c.restore();
    label('their footpaths, still there', 104, 548, pk, 26, ink);
    label('dark lines looping down into the crater and back', 104, 590, on(t, 'dark lines in the soil', 0.8), 20, blush, 'left', 'italic');
  }
  label('Apollo 12 site · ' + LROC, 104, 636, ease(t, 0.5, 1.2), 18, muted);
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
const surveyorCam = photo('surveyorBean', 0.34, 0.56, 'Surveyor 3’s television camera before removal · AS12-48-7136 · NASA/JSC', {
  z: 1.7,
  dark: 0.6,
  rate: 0.03,
  over: (t, _g, pt) => {
    ringAt(...pt(0.355, 0.6), 100, ease(t, 0.4, 1.2), '#ffd9c9');
    label('the only hardware ever brought back after years on the Moon', 104, 548, ease(t, 0.6, 1.4), 24, ink);
    label('our best evidence of what the Moon does to what we leave', 104, 590, on(t, 'so they are our best', 0.8), 22, blush, 'left', 'italic');
  },
});
const SURV = 'Surveyor 3’s footpad and leg, photographed by the Apollo 12 crew · AS12-48-7110 · NASA/JSC';
/** A paint chip with depth: bevel, soft shadow and dust. */
function chip(x: number, y: number, w: number, h: number, col: string, dust: number, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.shadowColor = '#0d0a1ecc';
  c.shadowBlur = 30;
  c.shadowOffsetY = 10;
  c.fillStyle = col;
  c.beginPath();
  c.roundRect(x, y, w, h, 14);
  c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = grad(x, y, w, h, ['#ffffff44', '#ffffff00', '#00000044']);
  c.fill();
  for (let i = 0; i < 320 * dust; i++) dot(x + hash(i * 5) * w, y + hash(i * 9 + 1) * h, 0.8 + 1.6 * hash(i), '#6b4a3a88');
  c.restore();
}
function paint(t: number, g: number) {
  photo('survClose', 0.5, 0.5, SURV, { z: 1.08, rate: 0.02, dark: 0.7 })(t, g);
  c.fillStyle = grad(0, 0, 0, 230, ['rgba(13,10,30,0.8)', 'rgba(13,10,30,0)']);
  c.fillRect(-40, -40, W + 80, 270);
  panel(540, 456, 380, 128, ease(t, cue('turned tan') - 0.3, cue('turned tan') + 1.0));
  label('what 31 months did to the paint', 104, 118, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
  chip(104, 200, 250, 250, '#f4f0e8', 0, ease(t, 0.1, 0.7));
  label('1967: white, as launched', 104, 490, ease(t, 0.2, 0.9), 22, ink);
  const tan = ease(t, cue('turned tan') - 0.3, cue('turned tan') + 1.0);
  chip(560, 200, 250, 250, '#c9a06c', on(t, 'coated with fine dust', 1.2), tan);
  label('1969: tan, when it came home', 560, 490, tan, 22, ink);
  label('darkened by sunlight', 560, 528, on(t, 'darkened by sunlight', 0.8), 22, blush);
  label('coated with fine dust', 560, 564, on(t, 'coated with fine dust', 0.8), 22, blush);
  schematic(ease(t, 0.5, 1), 'paint colours approximate');
}
function pits(t: number, g: number) {
  fill();
  const z = 1.3 + 0.02 * t;
  framed(P.survClose, W / 2, H / 2, W + 80, H + 80, z, 0.3, 0.45);
  scrim(220);
  // a magnifier sweeping along the painted tubes, finding no pits
  const mx = 300 + 600 * ease(t, 0.3, 3.6),
    my = 300 + 50 * Math.sin(t * 1.2);
  c.save();
  c.beginPath();
  c.arc(mx, my, 150, 0, tau);
  c.clip();
  framed(P.survClose, W / 2 + (W / 2 - mx) * 1.5, H / 2 + (H / 2 - my) * 1.5, (W + 80) * 2.5, (H + 80) * 2.5, z, 0.3, 0.45);
  c.restore();
  lensGlow(mx, my, 170, '#ffd9c9', 0.15);
  c.strokeStyle = '#fff4e8';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(mx, my, 150, 0, tau);
  c.stroke();
  line([[mx + 106, my + 106], [mx + 190, my + 190]], '#fff4e8', 14);
  label('micrometeorite pits: not one confirmed', 104, 118, ease(t, 0.3, 1), 30, ink, 'left', 'title');
  label('searched for under the microscope, back on Earth', 104, 590, ease(t, 0.8, 1.5), 24, ink);
  label(SURV, 104, 636, ease(t, 0.5, 1.2), 18, muted);
  void g;
}
function sandblast(t: number, g: number) {
  fill();
  const z = 2.2 + 0.03 * t;
  framed(P.a12Low, W / 2, H / 2, W + 80, H + 80, z, 0.58, 0.64);
  const pt = (u: number, v: number) => framedPoint(P.a12Low, W / 2, H / 2, W + 80, H + 80, z, 0.58, 0.64, u, v);
  c.fillStyle = grad(0, 0, W * 0.6, 0, ['rgba(13,10,30,0.55)', 'rgba(13,10,30,0)']);
  c.fillRect(-40, -40, W * 0.65, H + 80);
  c.fillStyle = grad(0, H - 220, 0, 220, ['rgba(13,10,30,0)', 'rgba(13,10,30,0.6)']);
  c.fillRect(-40, H - 220, W + 80, 260);
  scrim(210);
  const [lx, ly] = pt(0.497, 0.496),
    [sx, sy] = pt(0.668, 0.765);
  ringAt(lx, ly, 24, ease(t, 0.3, 1));
  tagAt(lx, ly, 'Intrepid', ease(t, 0.3, 1), -80, 50);
  ringAt(sx, sy, 22, ease(t, 0.5, 1.2), '#ffd9c9');
  tagAt(sx, sy, 'Surveyor 3', ease(t, 0.5, 1.2), 90, 30);
  // the side of Surveyor that faced the landing
  const side = on(t, 'side facing apollo twelve', 1);
  const face = Math.atan2(ly - sy, lx - sx);
  c.save();
  c.globalAlpha = side;
  c.strokeStyle = coral;
  c.lineWidth = 7;
  c.beginPath();
  c.arc(sx, sy, 34, face - 0.8, face + 0.8);
  c.stroke();
  c.restore();
  // the descent engine's spray, crossing the crater
  const spray = on(t, 'its rocket had sprayed', 2.4);
  for (let i = 0; i < 160; i++) {
    const u = (hash(i * 3) + spray * 1.4 + 0.05 * t) % 1,
      a = Math.atan2(sy - ly, sx - lx) + (hash(i * 7) - 0.5) * 0.55,
      d = u * Math.hypot(sx - lx, sy - ly) * 1.15;
    c.globalAlpha = spray * 0.85 * (1 - u * 0.7);
    dot(lx + Math.cos(a) * d, ly + Math.sin(a) * d, 1.5 + 2.5 * hash(i), i % 4 ? '#efc9ae' : '#fff4e8');
  }
  c.globalAlpha = 1;
  const k = on(t, 'fiftyfive metres', 1);
  c.save();
  c.setLineDash([8, 8]);
  line([[lx, ly], [mix(lx, sx, k), mix(ly, sy, k)]], '#fff4e8', 2.5);
  c.restore();
  num('155 m', (lx + sx) / 2 + 40, (ly + sy) / 2 - 10, on(t, 'fiftyfive metres', 0.8), 34, 'left', 'fiftyfive metres');
  label('sandblasted on the side facing Apollo 12', 104, 548, side, 28, ink, 'left', 'title');
  label('Intrepid and Surveyor 3 from orbit · ' + LROC, 104, 636, ease(t, 0.5, 1.2), 18, muted);
  void g;
}
const bothCraft2 = photo('surveyor', 0.36, 0.62, 'Surveyor 3, Intrepid behind · AS12-48-7133 · NASA/JSC', {
  z: 1.35,
  rate: 0.03,
  dark: 0.55,
  over: (t) => label('the worst damage came from the visitors themselves', 104, 590, ease(t, 0.3, 1), 26, ink, 'left', 'italic'),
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
  num('about 1 km away, uphill', 104, 590, on(t, 'about a kilometer', 0.8), 30, 'left', 'about a kilometer');
  label('from the lander, below left', 104, 632, k, 18, muted);
  label('Apollo 14 site, low Sun · ' + LROC, 1176, 636, ease(t, 0.5, 1.2), 16, muted, 'right');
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
  dark: 0.6,
  over: (t) => label('they turned back without finding the rim', 104, 590, ease(t, 0.3, 1), 26, ink, 'left', 'italic'),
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
  tagAt(tx, ty, 'where they turned back', ease(t, 0.6, 1.3), -90, -60);
  c.save();
  c.globalAlpha = k;
  c.setLineDash([6, 6]);
  line([[tx, ty], [ex, ey]], '#efc9ae', 3);
  c.restore();
  num('≈ 30 m from the edge', 104, 590, k, 30, 'left', 'only about 30');
  label('positions approximate · Apollo 14 · ' + LROC, 104, 636, ease(t, 0.6, 1.3), 18, muted);
  void g;
}

// ── 11 The first car on the Moon ──────────────────────────────────────────
const hadley = photo('hadley', 0.5, 0.42, 'Hadley Rille from the Apollo 15 site · AS15-85-11425 · NASA/JSC', {
  z: 1.05,
  dark: 0.55,
  rate: 0.02,
  title: 'Apollo 15 · Hadley Rille',
  sub: '30 July 1971, between the Apennines and a winding valley',
  over: (t, _g, pt) => tagAt(...pt(0.66, 0.3), 'Hadley Rille: the dark valley', on(t, 'a winding valley', 0.8), 60, 90, 22),
});
function odometer(x: number, y: number, v: number, a: number, said = '') {
  if (a <= 0.01) return;
  panel(x, y, 360, 120, a);
  label('rover odometer', x + 22, y + 36, a, 18, muted, 'left', 'caps');
  num(v.toFixed(1) + ' km', x + 22, y + 94, a, 44, 'left', said);
}
const roverOdo = photo('rover15', 0.5, 0.42, 'Apollo 15’s rover at Hadley · AS15-86-11603 · NASA/JSC', {
  z: 1.04,
  rate: 0.03,
  dark: 0.5,
  over: (t) => {
    label('the first crewed lunar rover', 104, 150, ease(t, 0.2, 0.9), 34, ink, 'left', 'title');
    odometer(104, 400, 27.9 * ease(t, cue('almost twentyeight') - 1.4, cue('almost twentyeight') + 0.4), on(t, 'drove it for', 0.6) * (1 - ease(t, cue('almost twentyeight') + 2.4, cue('almost twentyeight') + 2.9)), 'almost twentyeight');
  },
});
const irwin = photo('irwin', 0.48, 0.48, 'Jim Irwin salutes the flag, Falcon and the rover beside him · AS15-88-11866 · NASA/JSC', {
  z: 1.04,
  rate: 0.015,
  over: (t, _g, pt) => {
    tagAt(...pt(0.2, 0.55), 'Jim Irwin', on(t, 'irwin salutes', 0.8), 60, -90);
    tagAt(...pt(0.55, 0.4), 'Falcon', on(t, 'the lander and', 0.8), 40, -90);
    tagAt(...pt(0.85, 0.58), 'rover', on(t, 'and the rover', 0.8), -40, -110);
    tagAt(...pt(0.32, 0.14), 'Hadley Delta', on(t, 'hadley delta', 0.8), 80, 40);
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
  sub: 'April 1972, the only landing in the central highlands',
});
const a16Odo = photo('a16Lm', 0.5, 0.15, 'Apollo 16’s rover at a geology stop · AS16-116-18607 · NASA/JSC', {
  z: 1.06,
  rate: 0.025,
  over: (t) => odometer(104, 400, 26.7 * ease(t, cue('more than twentysix') - 1.6, cue('more than twentysix') + 0.4), ease(t, 0.2, 0.8), 'more than twentysix'),
});
const youngJump = photo('young', 0.55, 0.5, 'John Young’s jump salute · AS16-113-18339 · NASA/JSC', {
  z: 1.0,
  rate: 0.02,
  over: (t, _g, pt) => {
    ringAt(...pt(0.65, 0.33), 90, on(t, 'young jumps', 0.8));
    label('off the ground, with a full backpack', 104, 590, on(t, 'comes off the ground', 0.8), 24, ink);
  },
});
const familyPhoto = photo('family', 0.5, 0.5, 'The Duke family photograph, left on the surface · AS16-117-18841 · NASA/JSC', {
  z: 1.03,
  rate: 0.03,
  dark: 0.55,
  title: 'Charlie Duke left a family photograph',
  over: (t) => label('sealed in plastic', 106, 192, on(t, 'sealed in plastic', 0.8), 22, blush),
});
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
      label('whether its colour survived: anyone’s guess', 104, 590, on(tt, 'whether its colours', 0.8), 24, coral, 'left', 'italic');
    },
  })(t, g);
}

// ── 13 The last footprints ────────────────────────────────────────────────
const a17FlagPhoto = photo('a17Flag', 0.5, 0.5, 'Taurus–Littrow: flag, Challenger and the rover · AS17-134-20382 · NASA/JSC', {
  z: 1.04,
  dark: 0.55,
  rate: 0.015,
  title: 'Apollo 17 · Taurus–Littrow',
  sub: '11 December 1972',
});
const cernanRover = photo('cernanLrv', 0.42, 0.5, 'Gene Cernan on the rover · AS17-147-22526 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  dark: 0.5,
  over: (t) => {
    label('Gene Cernan and Harrison Schmitt, a geologist', 104, 150, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
    num('3 days on the surface', 104, 196, on(t, 'stayed three days', 0.8), 26, 'left', 'stayed three days');
    odometer(104, 470, 35.9 * ease(t, cue('almost thirtysix') - 1.6, cue('almost thirtysix') + 0.4), on(t, 'drove the rover', 0.6), 'almost thirtysix');
  },
});
const orangeSoil = photo('orange', 0.45, 0.6, 'Orange soil at Shorty crater · AS17-137-20990 · NASA/JSC', {
  z: 1.05,
  rate: 0.025,
  over: (t, _g, pt) => {
    ringAt(...pt(0.55, 0.65), 110, on(t, 'soil that was orange', 0.8), '#ffd9c9');
    label('orange soil: tiny beads of volcanic glass', 104, 590, on(t, 'tiny beads', 0.8), 24, ink);
  },
});
const schmittFlag = photo('schmitt', 0.5, 0.38, 'Schmitt, the flag and Earth · AS17-134-20384 · NASA/JSC', {
  z: 1.05,
  rate: 0.02,
  over: (t, _g, pt) => {
    ringAt(...pt(0.62, 0.1), 40, ease(t, 0.8, 1.6), '#ffd9c9');
    label('14 December 1972', 104, 150, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    label('Cernan climbs the ladder last', 106, 196, on(t, 'cernan climbed the ladder', 0.8), 24, blush);
  },
});
/** Where Cernan parked the rover, seen from orbit: the lander and the rover's last stop. */
const liftoffTv = photo('a17Mid', 0.55, 0.53, 'Taurus–Littrow, about 700 m across · ' + LROC, {
  z: 1.12,
  rate: 0.02,
  dark: 0.55,
  title: 'the rover’s last parking spot',
  over: (t, _g, pt) => {
    const [lx, ly] = pt(0.495, 0.495),
      [rx, ry] = pt(0.692, 0.609);
    const a = ease(t, 0.5, 1.1),
      k = on(t, 'a hundred and sixty metres', 1.2);
    ringAt(lx, ly, 22, a, '#fff4e8', 2.5);
    tagAt(lx, ly, 'Challenger’s descent stage', a, -120, -70, 22);
    c.save();
    c.globalAlpha = k;
    c.setLineDash([8, 8]);
    line([[lx, ly], [mix(lx, rx, k), mix(ly, ry, k)]], '#efc9ae', 2.5);
    c.restore();
    ringAt(rx, ry, 18, k, '#ffd9c9', 2.5);
    tagAt(rx, ry, 'the rover, camera aimed at the lander', on(t, 'so its camera', 0.8), 40, 70, 22);
    num('≈ 160 m east', 104, 548, k, 30, 'left', 'a hundred and sixty metres');
  },
});
const since72 = photo('tracy', 0.5, 0.5, 'Tracy’s Rock, Taurus–Littrow · AS17-140-21496 · NASA/JSC', {
  z: 1.05,
  rate: 0.03,
  dark: 0.7,
  over: (t) => {
    label('No one has walked on the Moon since.', 104, 548, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    label('December 1972: fifty-four years ago', 104, 590, on(t, 'fiftyfour years', 0.8), 26, blush);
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
  num('dipped to about 21 km', 640, 230, on(t, 'twentyone kilometres', 0.8), 34, 'center', 'twentyone kilometres');
  label('August 2011: some of the sharpest views of the Apollo sites', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · heights exaggerated', 1176, 170);
}
function a17Orbit(t: number, g: number) {
  // break the long orbital hold: the rover on the ground while it is named
  if (cutaway(t, cue('the rover sits') - 0.15, cue('rover tracks fan') - 0.1, 'cernanLrv', 0.42, 0.5, 'Gene Cernan and the rover, December 1972 · AS17-147-22526 · NASA/JSC', 1.1)) return;
  fill();
  // One frame from the August 2011 low pass: M168000580R, 22.4 km up, 0.45 m pixels (map-projected).
  const east = ease(t, cue('to the east') - 0.3, cue('to the east') + 2.2),
    back = ease(t, cue('to the experiment station') - 0.4, cue('to the experiment station') + 2.4),
    specks = ease(t, cue('dark specks') - 0.3, cue('dark specks') + 2.2);
  const z = mix(mix(mix(2.15, 2.0, east), 1.12, back), 2.5, specks) + 0.01 * t,
    fx = mix(mix(mix(0.707, 0.77, east), 0.66, back), 0.707, specks),
    fy = mix(mix(mix(0.503, 0.54, east), 0.5, back), 0.503, specks);
  framed(P.a17Pass, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const pt = (u: number, v: number) => framedPoint(P.a17Pass, W / 2, H / 2, W + 80, H + 80, z, fx, fy, u, v);
  scrim(200);
  c.fillStyle = grad(0, 0, 0, 230, ['rgba(13,10,30,0.75)', 'rgba(13,10,30,0)']);
  c.fillRect(-40, -40, W + 80, 270);
  c.fillStyle = grad(0, 0, W * 0.5, 0, ['rgba(13,10,30,0.5)', 'rgba(13,10,30,0)']);
  c.fillRect(-40, -40, W * 0.55, H + 80);
  const [lx, ly] = pt(0.7071, 0.503),
    [rx, ry] = pt(0.83, 0.575),
    [sx, sy] = pt(0.526, 0.431);
  label('one of those passes: 14 August 2011', 104, 150, ease(t, 0.2, 0.9) * (1 - back), 28, ink, 'left', 'title');
  num('about 22 km up', 104, 196, on(t, 'twentytwo kilometres', 0.6) * (1 - back), 26, 'left', 'twentytwo kilometres');
  ringAt(lx, ly, 26, on(t, 'the descent stage', 0.8) * (1 - east * 0.5));
  tagAt(lx, ly, 'Challenger’s descent stage', on(t, 'the descent stage', 0.8) * (1 - east), -100, -90);
  tagAt(lx + 14, ly + 4, 'its shadow', on(t, 'its shadow stretches', 0.8) * (1 - east), 90, 70, 18, blush);
  const ra = on(t, 'the rover sits', 0.8) * (1 - specks);
  ringAt(rx, ry, 20, ra, '#ffd9c9');
  tagAt(rx, ry, 'the rover, where Cernan parked it', ra * (1 - back), -60, 90);
  label('rover tracks fan out in every direction', 104, 590, on(t, 'rover tracks fan', 0.8) * (1 - back), 24, ink);
  const ea = back * (1 - specks);
  ringAt(sx, sy, 24, ea, '#ffd9c9');
  tagAt(sx, sy, 'the experiment station', ea, -90, -80);
  tagAt(lx, ly, 'lander', ea, 70, -80, 20);
  label('dark specks: the footpaths around the lander', 104, 590, Math.max(0, specks * 2 - 1), 24, ink);
  label('LROC NAC M168000580R, 14 Aug 2011, from 22 km · NASA/GSFC/Arizona State University', 104, 636, ease(t, 0.5, 1.2), 18, muted);
  void g;
}
const a17Wider = photo('a17Low', 0.5, 0.5, 'Taurus–Littrow, low Sun · ' + LROC, {
  z: 1.05,
  rate: 0.02,
  over: (t) => {
    num('almost 40 years later', 104, 548, on(t, 'almost forty years', 0.8), 30, 'left', 'almost forty years');
    label('the trails are still there', 104, 590, on(t, 'the trails are still', 0.8), 26, ink, 'left', 'title');
  },
});

// ── 15 How we know the flags stand ────────────────────────────────────────
const rehook = photo('aldrinFlag', 0.46, 0.4, 'Buzz Aldrin and the first flag on the Moon · AS11-40-5875 · NASA/JSC', {
  z: 1.04,
  rate: 0.03,
  dark: 0.6,
  over: (t, _g, pt) => {
    ringAt(...pt(0.37, 0.33), 80, ease(t, 0.6, 1.4));
    label('back to the opening claim', 104, 150, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
    label('a flag is thin…', 104, 548, on(t, 'a flag is thin', 0.8), 28, ink, 'left', 'title');
    label('…its shadow is usually easier to find', 104, 590, on(t, 'its shadow is usually', 0.8), 26, blush, 'left', 'italic');
  },
});
/** The LROC team's own Apollo 17 frame (M113751661L), flag and shadow marked, shown at about 1:1. */
const A17_FLAG: [number, number] = [526 / 1000, 228 / 562];
function flag17(t: number, g: number) {
  fill();
  const im = P.flag17,
    z = 1.02 + 0.06 * ease(t, 0, 4);
  framed(im, W / 2, H / 2, W + 80, H + 80, z, A17_FLAG[0], A17_FLAG[1]);
  const [x, y] = framedPoint(im, W / 2, H / 2, W + 80, H + 80, z, A17_FLAG[0], A17_FLAG[1], ...A17_FLAG);
  c.fillStyle = grad(0, 0, W * 0.62, 0, ['rgba(13,10,30,0.72)', 'rgba(13,10,30,0)']);
  c.fillRect(-40, -40, W * 0.7, H + 80);
  scrim(220);
  ringAt(x, y, 16, on(t, 'the flag and', 0.6), coral, 2.5);
  const ia = on(t, 'the flag and', 0.6);
  if (ia > 0) {
    c.save();
    c.globalAlpha *= ia;
    panel(864, 96, 312, 236, 1);
    c.imageSmoothingEnabled = true;
    c.drawImage(im, 526 - 22, 228 - 15, 44, 30, 880, 110, 280, 190);
    c.strokeStyle = '#efc9ae88';
    c.lineWidth = 2;
    c.strokeRect(880, 110, 280, 190);
    c.restore();
    ringAt(880 + 22 * (280 / 44), 110 + 15 * (190 / 30), 24, on(t, 'and its shadow', 0.6), coral, 3);
    label('6× enlargement', 1160, 324, ia, 18, ink, 'right');
  }
  label('At Apollo 17', 104, 150, ease(t, 0.1, 0.7), 36, ink, 'left', 'title');
  label('the camera team found both', 104, 196, on(t, 'the camera team', 0.6), 22, blush);
  label('the lit flag', 104, 300, on(t, 'the flag and', 0.6), 28, '#ffd9c9', 'left', 'title');
  label('and its shadow', 104, 344, on(t, 'and its shadow', 0.6), 28, coral, 'left', 'title');
  label('but the orbiter passes over', 104, 548, on(t, 'but the orbiter', 0.8), 26, ink, 'left', 'title');
  label('each site many times', 104, 590, on(t, 'many times', 0.8), 26, blush, 'left', 'italic');
  label('LROC NAC M113751661L, LRO slewed toward the lit side · NASA/GSFC/Arizona State University', 104, 636, ease(t, 0.5, 1.2), 18, muted);
  void g;
}
// Five raw LROC NAC frames of the Apollo 16 site, 480 x 200 native pixels around the lander (frame list after J. Fincannon, ALSJ).
const flips16: [string, string, string][] = [
  ['fs16_0', 'Sun 8° up, in the east', 'M116215545R'],
  ['fs16_1', 'Sun 43° up, in the east', 'M144524996L'],
  ['fs16_2', 'Sun 69° up, in the east', 'M142164190R'],
  ['fs16_3', 'Sun 61° up, in the west', 'M122108795L'],
  ['fs16_4', 'Sun 7° up, in the west', 'M117392541L'],
];
const FLAG16: [number, number] = [598 / 1280, 295 / 720],
  LM16: [number, number] = [670 / 1280, 395 / 720];
function flipFrame(key: string, t: number, fx: number, fy: number) {
  const z = 1.02 + 0.006 * t;
  framed(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  return (u: number, v: number) => framedPoint(P[key], W / 2, H / 2, W + 80, H + 80, z, fx, fy, u, v);
}
function flipbook(t: number, g: number) {
  bg(g, 0.3, 40, 9);
  // Raw LROC NAC frames (the five listed by J. Fincannon), 480 x 200 native pixels each, registered on the lander,
  // drawn at 1.5x. The ring marks the flag; its shadow swings around it as the Sun crosses the sky.
  const step = Math.max(1.6, (cue('these moving shadows') - 0.2) / flips16.length),
    i = Math.min(flips16.length - 1, Math.floor(t / step)),
    [key, sun] = flips16[i];
  const x0 = 280,
    y0 = 214,
    k = 1.5;
  c.drawImage(P[key], x0, y0, 480 * k, 200 * k);
  c.strokeStyle = '#efc9ae66';
  c.lineWidth = 2;
  c.strokeRect(x0, y0, 480 * k, 200 * k);
  const tt = t - i * step;
  ringAt(x0 + 241 * k, y0 + 97 * k, 22, ease(tt, 0.05, 0.3) * ease(t, 0.3, 0.8), coral, 2.5);
  tagAt(x0 + 241 * k, y0 + 97 * k, 'the flag', ease(t, 0.4, 0.9) * (1 - ease(t, step - 0.2, step)), -70, -60, 20);
  flips16.forEach((_, j) => {
    c.fillStyle = j === i ? '#efc9ae' : j < i ? '#8a5a6e' : '#3d162e';
    c.fillRect(x0 + j * 146, y0 + 318, 130, 8);
  });
  label(sun, x0 + i * 146, y0 + 352, ease(tt, 0.05, 0.3), 18, ink);
  label('sunrise', x0, y0 + 384, 1, 18, muted);
  label('sunset', x0 + 720, y0 + 384, 1, 18, muted, 'right');
  label('Apollo 16 · the same spot, sunrise to sunset', 104, 150, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('a small dark line swings around a fixed point', 104, 196, on(t, 'a small dark line', 0.8) * (1 - on(t, 'something is standing', 0.5)), 22, blush);
  label('something upright, about as tall as a flag', 104, 196, on(t, 'something is standing', 0.8), 22, ink);
  label('LROC NAC ' + flips16[i][2] + ' · NASA/GSFC/Arizona State University · frame list after J. Fincannon, ALSJ', 104, 636, 1, 18, muted);
  void g;
}
// Site by site, full frame, lander ringed where it really is.
const sites15: [string, string, string, number, number, string][] = [
  ['t12', 'Apollo 12', 'shadow clear', 0.566, 0.409, ''],
  ['t16', 'Apollo 16', 'shadow clear', 0.496, 0.434, 'sixteen and'],
  ['t17', 'Apollo 17', 'shadow clear', 0.54, 0.463, 'seventeen'],
  ['t14', 'Apollo 14', 'hard to make out', 0.49, 0.48, 'at fourteen'],
  ['t15', 'Apollo 15', 'hard to make out', 0.5, 0.441, 'the rovers camera'],
];
function scoreboard(t: number, g: number) {
  fill();
  let i = 0;
  sites15.forEach((r, k) => {
    if (k && t >= cue(r[5]) - 0.1) i = k;
  });
  const [key, name, verdict, u, v] = sites15[i],
    t0 = i ? cue(sites15[i][5]) - 0.1 : 0,
    tt = t - t0;
  const z = 1.0 + 0.02 * tt;
  framed(P[key], W / 2, H / 2, W + 80, H + 80, z, u, v);
  const [x, y] = framedPoint(P[key], W / 2, H / 2, W + 80, H + 80, z, u, v, u, v);
  scrim(210);
  c.fillStyle = grad(0, 0, 0, 230, ['rgba(13,10,30,0.75)', 'rgba(13,10,30,0)']);
  c.fillRect(-40, -40, W + 80, 270);
  const clear = verdict === 'shadow clear';
  ringAt(x, y, 24, ease(tt, 0.05, 0.35), clear ? '#ffd9c9' : '#c9b9dd', 2.5);
  label('flag shadows, site by site', 104, 118, 1, 26, muted, 'left', 'title');
  text(name, 104, 170, 36, ink, 'left', 'title');
  text(verdict, 104, 208, 24, clear ? '#ffd9c9' : blush);
  if (name === 'Apollo 14') label('camera team: those flags stand too', 104, 590, on(t, 'the camera team', 0.8), 24, ink);
  if (name === 'Apollo 15') label('the rover’s TV saw its flag standing after liftoff', 104, 590, ease(tt, 0.2, 0.8), 24, ink);
  sites15.forEach((_, k) => {
    c.fillStyle = k === i ? '#efc9ae' : '#3d162e';
    c.fillRect(1176 - (5 - k) * 50, 112, 42, 8);
  });
  label(name + ' site, lander ringed · ' + LROC, 104, 636, 1, 18, muted);
  void g;
}
const flips11 = ['fs11_0', 'fs11_1', 'fs11_2', 'fs11_3'];
function flip11(t: number, g: number) {
  bg(g, 0.3, 40, 11);
  const i = Math.floor(t / 1.6) % flips11.length;
  // native LROC pixels at 1.5x, registered on Eagle
  const x0 = 265,
    y0 = 196,
    k = 1.5;
  c.drawImage(P[flips11[i]], x0, y0, 500 * k, 281 * k);
  c.strokeStyle = '#efc9ae66';
  c.lineWidth = 2;
  c.strokeRect(x0, y0, 500 * k, 281 * k);
  ringAt(x0 + 250 * k, y0 + 140 * k, 26, ease(t, 0.3, 1), coral, 2.5);
  label('Apollo 11 · four LRO frames, different Sun angles', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('beside Eagle, nothing swings', 104, 166, ease(t, 0.6, 1.3) * (1 - on(t, 'it cannot tell us', 0.4)), 26, coral, 'left', 'title');
  label('a shadow cannot tell us what is left of the cloth', 104, 166, on(t, 'it cannot tell us', 0.8), 24, ink, 'left', 'italic');
  flips11.forEach((_, j) => {
    c.fillStyle = j === i ? '#efc9ae' : '#3d162e';
    c.fillRect(1176 - (4 - j) * 56, 150, 46, 8);
  });
  label('LROC NAC M117338434R, M119699983R, M109080308R, M113799518R · NASA/GSFC/ASU', 104, 636, 1, 18, muted);
  void g;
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
function magnify(t: number, g: number) {
  fill();
  // the real site, blurred the way a telescope's limit blurs it: more magnification only enlarges the blur
  const z = 1 + 1.4 * ease(t, 0.4, 4.4),
    b = 9 * z * ease(t, 0, 0.7);
  c.save();
  c.filter = `blur(${b.toFixed(1)}px)`;
  framed(P.a15Low, W / 2, H / 2, W + 160, H + 160, 1.1 * z, 0.5, 0.5);
  c.restore();
  scrim(210);
  label('more magnification only enlarges the blur', 104, 596, ease(t, 0.6, 1.3), 24, ink);
  label('×' + z.toFixed(1), 1176, 160, ease(t, 0.4, 1), 30, blush, 'right', 'title');
  label('schematic: the Apollo 15 site as a telescope’s limit blurs it', 104, 150, ease(t, 0.4, 1), 20, ink);
  label('Apollo 15 site · ' + LROC + ' · blur: schematic', 104, 636, ease(t, 0.5, 1.2), 18, muted);
  void g;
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
  label('that sets the finest detail a telescope can see', 104, 590, on(t, 'that sets the finest', 0.8), 24, blush);
  schematic(ease(t, 0.5, 1));
}
// The rule, written over the real Moon it is about.
const formula = photo('a16Low', 0.5, 0.5, 'Apollo 16 site · ' + LROC, {
  z: 1.08,
  rate: 0.015,
  over: (t, g) => {
    const a1 = ease(t, 0.2, 1),
      a2 = on(t, 'divide the wavelength', 0.8),
      a3 = on(t, 'the answer is an angle', 0.8),
      a4 = on(t, 'multiply that angle', 0.8),
      a5 = on(t, 'smallest thing', 0.8);
    panel(140, 190, 1000, 340, a1 * 0.9);
    label('smallest detail', 200, 250, a1, 26, muted, 'left', 'caps');
    label('angle  =  wavelength ÷ mirror width', 200, 320, a2, 40, ink, 'left', 'title');
    label('an angle', 200, 362, a3, 22, blush, 'left', 'italic');
    label('size on the Moon  =  angle × distance', 200, 440, a4, 40, ink, 'left', 'title');
    num('384,000 km', 760, 496, on(t, '384000 kilometers', 0.8), 32, 'left', '384000 kilometers');
    label('the smallest thing the telescope can show there', 104, 590, a5, 22, ink);
    earthGlobe(1060, 250, 30, g);
    label('the rule is simple', 104, 150, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
  },
});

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
    num('blur circle ≈ 2 km', 104, 590, on(t, 'about two kilometres', 0.8), 30, 'left', 'about two kilometres');
    label('the whole site is one smudge', 104, 632, on(t, 'one smudge', 0.8), 24, blush, 'left', 'italic');
  },
});
const circlesHubble = photo('a17Mid', 0.5, 0.5, 'Taurus–Littrow, about 700 m across · ' + LROC, {
  z: 1.05,
  rate: 0.012,
  over: (t, _g, pt, iw) => {
    const [x, y] = pt(0.495, 0.495),
      [rx, ry] = pt(0.692, 0.609);
    // the blur circle shrinks from the backyard 2 km down to Hubble's 80 m
    const k = ease(t, 0.3, cue('eighty metres wide') + 0.4),
      r = ((iw * mix(600, 80, k)) / 700) * 0.5;
    blurDisc(x, y, r, ease(t, 0.4, 1.2), 0.5 + 0.2 * k);
    num('mirror 2.4 m', 104, 548, on(t, 'a mirror two point four', 0.8) * (1 - on(t, 'eighty metres wide', 0.4)), 30, 'left', 'a mirror two point four');
    num('blur circle ≈ 80 m', 104, 548, on(t, 'eighty metres wide', 0.8), 30, 'left', 'eighty metres wide');
    label('the Hubble Space Telescope, above the air', 104, 150, ease(t, 0.3, 1), 26, ink, 'left', 'title');
    const la = on(t, 'a lander is only', 0.8);
    ringAt(x, y, 14, la, '#fff4e8', 2);
    tagAt(x, y, 'the lander: about 4 m across', la, -100, -90, 22);
    // the rover, about 158 m east: its own blur circle
    blurDisc(rx, ry, ((iw * 80) / 700) * 0.5, la, 0.5);
    tagAt(rx, ry, 'the rover, ≈ 158 m away', la, 70, 80, 22);
    label('each would be a blur of its own, 80 m wide', 104, 590, la, 24, blush, 'left', 'italic');
  },
});
/** Detecting is not resolving: a star still shows; a lander melts into the soil (schematic Hubble view). */
function detect(t: number, g: number) {
  fill();
  const z = 1.05 + 0.01 * t,
    melt = ease(t, cue('a lander is not') - 0.2, cue('a lander is not') + 1.6);
  framed(P.a17Close, W / 2, H / 2, W + 80, H + 80, z, 0.475, 0.48);
  if (melt > 0) {
    const iw = Math.max((W + 80) / P.a17Close.width, (H + 80) / P.a17Close.height) * z * P.a17Close.width;
    c.save();
    c.globalAlpha = 0.92 * melt;
    c.filter = `blur(${(3 + Math.min(34, (iw * 80) / 320 / 2.4) * melt).toFixed(1)}px)`;
    framed(P.a17Close, W / 2, H / 2, W + 80, H + 80, z, 0.475, 0.48);
    c.restore();
  }
  scrim(210);
  const [x, y] = framedPoint(P.a17Close, W / 2, H / 2, W + 80, H + 80, z, 0.475, 0.48, 0.475, 0.48);
  ringAt(x, y, 40, on(t, 'its light blends', 0.8), coral, 2.5);
  // inset: a star is a point far brighter than its surroundings, so even blurred it shows
  const sa = on(t, 'something that small', 0.8) * (1 - melt);
  if (sa > 0) {
    panel(800, 110, 376, 300, sa);
    c.save();
    c.globalAlpha = sa;
    for (let i = 0; i < 40; i++) dot(820 + hash(i * 3 + 7) * 336, 130 + hash(i * 5 + 1) * 260, 0.6 + hash(i), '#c9b9dd88');
    lensGlow(988, 260, 70, '#fff4e8', 0.9);
    dot(988, 260, 5, '#ffffff');
    c.restore();
    blurDisc(988, 260, 60, sa * on(t, 'like a star', 0.6), 0);
    label('a star: far brighter than its surroundings', 988, 384, sa * on(t, 'like a star', 0.6), 20, ink, 'center');
  }
  label('small, but bright enough to notice?', 104, 150, ease(t, 0.2, 0.9) * (1 - melt), 28, ink, 'left', 'title');
  label('a lander is not: it melts into the soil', 104, 150, melt, 28, ink, 'left', 'title');
  label('and its tracks vanish completely', 104, 590, on(t, 'its tracks vanish', 0.8), 26, coral, 'left', 'italic');
  label(melt > 0.5 ? 'schematic: the site blurred toward Hubble’s 80 m · ' + LROC : 'Challenger’s site, about 320 m across · ' + LROC, 104, 636, 1, 18, muted);
  void g;
}
const circles45 = photo('a17Close', 0.475, 0.48, 'Challenger’s descent stage · ' + LROC, {
  z: 1.3,
  rate: 0.02,
  over: (t, _g, pt, iw) => {
    const [x, y] = pt(0.475, 0.48);
    blurDisc(x, y, ((iw * 4.3) / 320) * 0.5 * 1.2, ease(t, 0.5, 1.2), 0);
    tagAt(x, y, 'one dot: 4.3 m', ease(t, 0.5, 1.2), 90, -70);
    label('to see the descent stage as a dot of its own…', 104, 150, ease(t, 0.2, 0.9), 26, ink, 'left', 'title');
    num('a mirror ≈ 45 m across', 104, 590, on(t, 'fortyfive metres across', 0.8), 30, 'left', 'fortyfive metres across');
  },
});
function mirrorBars(t: number, g: number) {
  // over the real Apollo 15 site, dimmed, so the cut never lands on an empty frame
  fill();
  framed(P.a15Low, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.012 * t, 0.5, 0.5);
  c.fillStyle = 'rgba(13,10,30,0.6)';
  c.fillRect(0, 0, W, H);
  void g;
  const base = 170,
    scale = 900 / 45;
  const bars: [string, number, string, string][] = [
    ['Hubble', 2.4, '#ad5d4f', ''],
    ['largest telescope being built', 39, '#d29276', 'even the largest'],
    ['needed for one dot', 45, '#efc9ae', ''],
  ];
  bars.forEach(([name, d, col, ph], i) => {
    const y = 250 + i * 120,
      a = ease(t, i * 0.3, 0.4 + i * 0.3) * (ph ? on(t, ph, 0.6) : 1),
      w = d * scale * ease(t, 0.05 + i * 0.3, 1.0 + i * 0.3);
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
  num('39 m', base + 39 * scale + 16, 380, on(t, 'thirtynine metres', 0.8), 28, 'left', 'thirtynine metres');
  label('mirror width', 104, 118, ease(t, 0.1, 0.8), 28, ink, 'left', 'title');
  label('even the largest would fall short', 104, 590, on(t, 'would fall short', 0.8), 26, coral, 'left', 'italic');
  label('Apollo 15 site behind · ' + LROC, 104, 636, ease(t, 0.5, 1.5), 18, muted);
}

// ── 19 A light that comes back ────────────────────────────────────────────
const laserPhoto = photo('laser', 0.6, 0.45, 'A laser station at NASA Goddard aims its beam at the Moon · NASA/GSFC', {
  z: 1.04,
  rate: 0.03,
  dark: 0.45,
  over: (t) => {
    label('observatories fire laser pulses at them', 104, 150, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    const sites: [string, string][] = [
      ['France', 'france'],
      ['Italy', 'italy'],
      ['Germany', 'germany'],
      ['the United States', 'the united states'],
    ];
    sites.forEach(([n, ph], i) => label(n, 106, 200 + i * 34, on(t, ph, 0.5), 24, blush));
  },
});
const lrrrPhoto = photo('lrrr14', 0.45, 0.6, 'The Apollo 14 laser reflector · AS14-67-09386 · NASA/JSC', {
  z: 1.08,
  dark: 0.5,
  rate: 0.025,
  over: (t, _g, pt) => {
    ringAt(...pt(0.39, 0.42), 150, on(t, 'corner mirrors', 0.8), '#fff4e8', 2);
    label('a panel of corner mirrors', 104, 150, ease(t, 0.3, 1), 32, ink, 'left', 'title');
    label('left by Apollo 11, 14 and 15', 106, 196, ease(t, 0.6, 1.3), 24, blush);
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
  schematic(ease(t, 0.5, 1), 'schematic · two of the three mirrors shown', 1176, 160);
}
function laserFan(t: number, g: number) {
  bg(g, 0.25, 140, 40);
  earthGlobe(170, 380, 150, g);
  dot(290, 380, 7, '#ffd9c9');
  lensGlow(290, 380, 30, '#ffd9c9', 0.7);
  label('one observatory', 170, 212, ease(t, 0.3, 0.9), 20, ink, 'center');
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
  num('beam > 2 km wide', 104, 548, on(t, 'more than two kilometres', 0.8), 30, 'left', 'more than two kilometres');
  label('by the time a pulse reaches the Moon', 104, 150, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('almost all of the light misses', 104, 590, on(t, 'almost all of the light', 0.8), 26, coral, 'left', 'italic');
  schematic(ease(t, 0.5, 1), 'schematic · not to scale');
}
function photons(t: number, g: number) {
  bg(g, 0.3, 60, 41);
  earthGlobe(-40, 360, 250, g);
  moonGlobe(1210, 360, 300, g);
  const tx = 205,
    ty = 360,
    mx = 925;
  // one pulse: a cloud of photons racing out and spreading wider and wider
  const go = ease(t, 0.3, 3.4),
    gone = on(t, 'on a good night', 1.6);
  const cx = mix(tx, mx, go),
    spread = 12 + 300 * go * go;
  c.save();
  for (let i = 0; i < 900; i++) {
    const a = hash(i) * tau,
      r = Math.sqrt(hash(i + 3)) * spread;
    c.globalAlpha = (1 - gone * 0.97) * 0.85;
    dot(cx + Math.cos(a) * r * 0.35 + (hash(i + 9) - 0.5) * 14, ty + Math.sin(a) * r, 1.7, '#ffd9c9');
  }
  c.restore();
  lensGlow(cx, ty, 60 + spread * 0.4, '#ffd9c9', 0.35 * (1 - gone));
  // a single photon comes home and is timed
  const back = on(t, 'about one of them', 0.6),
    home = ease(t, cue('about one of them') + 0.2, cue('each one that returns') + 0.2);
  if (back > 0) {
    const x = mix(mx, tx, home);
    dot(x, ty, 7, '#fff4e8');
    lensGlow(x, ty, 70, '#ffd9c9', back);
  }
  const timed = on(t, 'each one that returns', 0.6);
  ringAt(tx, ty, 34, timed, '#fff4e8', 2.5);
  label('round trip ≈ 2.5 s, timed', tx + 50, ty + 80, timed, 24, ink, 'left');
  label('the telescope', tx + 50, ty - 60, ease(t, 0.3, 1) * (1 - back), 20, ink);
  num('≈ 3 × 10¹⁷ photons in one pulse', 640, 150, on(t, 'three hundred million billion', 0.8) * (1 - on(t, 'about one of them', 0.4)), 34, 'center', 'three hundred million billion');
  num('about 1 comes back', 640, 150, back, 34, 'center', 'about one of them');
  label('each one that returns is timed', 640, 560, timed, 28, ink, 'center', 'title');
  label('drawn: 900 photons · schematic, not to scale', 1176, 636, ease(t, 0.4, 1), 16, muted, 'right');
}

// ── 20 The mirrors are fading ─────────────────────────────────────────────
function ranging(t: number, g: number) {
  fill();
  framed(P.laser, W / 2, H / 2, W + 80, H + 80, 1.12 + 0.008 * t, 0.6, 0.45);
  c.fillStyle = 'rgba(13,10,30,0.7)';
  c.fillRect(-40, -40, W + 80, H + 80);
  void g;
  // returns pile up along a distance axis; their average pins it down
  const x0 = 140,
    x1 = 1140,
    base = 520,
    mid = 640;
  line([[x0, base], [x1, base]], '#efc9ae88', 2);
  for (let k = 0; k <= 20; k++) line([[x0 + k * 50, base], [x0 + k * 50, base + (k % 5 ? 8 : 16)]], '#efc9ae88', 2);
  label('measured distance to the Moon →', x1, base + 48, ease(t, 0.3, 1), 18, muted, 'right');
  const many = cue('thousands of them'),
    n = t < many ? (t > 0.5 ? 1 : 0) : Math.floor(1 + 1999 * Math.pow(ease(t, many, many + 3.2), 2));
  const bins = new Array(100).fill(0);
  for (let i = 0; i < n; i++) {
    const z = hash(i * 4) + hash(i * 4 + 1) + hash(i * 4 + 2) + hash(i * 4 + 3) - 2;
    const x = mid + z * 260;
    const b = Math.floor((x - x0) / 10);
    if (b < 0 || b >= 100) continue;
    bins[b]++;
    if (i < 400) dot(x, base - 4 - (bins[b] - 1) * 6, 2.6, i === 0 ? '#fff4e8' : '#ffd9c9');
  }
  if (n > 400) {
    const peak = Math.max(...bins);
    c.save();
    c.fillStyle = '#ffd9c955';
    bins.forEach((v, b) => c.fillRect(x0 + b * 10 + 1, base - (v / peak) * 300, 8, (v / peak) * 300));
    c.restore();
  }
  // the uncertainty of the average shrinks as the returns add up
  const err = n ? 260 / Math.sqrt(Math.max(1, n / 2)) : 0;
  if (n) {
    const a = ease(t, 0.5, 1.1);
    c.save();
    c.globalAlpha = a;
    line([[mid - err, 190], [mid + err, 190]], '#fff4e8', 3);
    line([[mid - err, 178], [mid - err, 202]], '#fff4e8', 3);
    line([[mid + err, 178], [mid + err, 202]], '#fff4e8', 3);
    c.setLineDash([4, 6]);
    line([[mid, 202], [mid, base]], '#fff4e866', 2);
    c.restore();
  }
  label('one photon: within a few centimetres', 104, 150, on(t, 'a few centimetres', 0.8) * (1 - on(t, 'thousands of them', 0.4)), 28, ink, 'left', 'title');
  label('thousands averaged: within a few millimetres', 104, 150, on(t, 'a few millimetres', 0.8), 28, ink, 'left', 'title');
  label('returns: ' + n.toLocaleString('en-US'), 1176, 150, ease(t, 0.5, 1.1), 22, blush, 'right');
  label('schematic · spread not to scale', 1176, 636, ease(t, 0.5, 1), 16, muted, 'right');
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
  num('≈ 3.8 cm farther every year', 700, 560, on(t, 'three point eight', 0.8), 30, 'left', 'three point eight');
  label('the Moon is slowly moving away', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  label('tides pass Earth’s spin to the Moon’s orbit', 104, 604, tide, 22, blush);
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
  fill();
  framed(P.lrrr, W / 2, H / 2, W + 80, H + 80, 1.4 + 0.01 * t, 0.48, 0.5);
  c.fillStyle = 'rgba(13,10,30,0.72)';
  c.fillRect(0, 0, W, H);
  const b1 = ease(t, 0.6, 1.6),
    b2 = ease(t, cue('ten times less') - 0.2, cue('ten times less') + 0.9);
  const base = 540;
  c.fillStyle = grad(360, base - 340, 0, 340, ['#efc9ae', '#86373b']);
  c.fillRect(360, base - 340 * b1, 180, 340 * b1);
  c.fillStyle = grad(740, base - 34, 0, 34, ['#efc9ae', '#86373b']);
  c.fillRect(740, base - 34 * b2, 180, 34 * b2);
  line([[300, base], [980, base]], '#efc9ae88', 2);
  label('expected', 450, base + 36, b1, 22, ink, 'center');
  label('measured', 830, base + 36, b2, 22, ink, 'center');
  label('light returned by the reflectors', 104, 150, ease(t, 0.1, 0.8), 30, ink, 'left', 'title');
  label('a 2010 study (Murphy et al., Icarus)', 106, 192, ease(t, 0.4, 1.1), 22, blush);
  num('about 10 × less', 830, base - 70, b2, 32, 'center', 'ten times less');
  sunAt(1080, 300, 26, on(t, 'at full moon', 0.8));
  label('less still at full Moon', 1080, 380, on(t, 'at full moon', 0.8), 22, blush, 'center');
  label('The Apollo 11 reflector · NASA · bars: ratio from the 2010 study', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function dustFilm(t: number, g: number) {
  fill();
  const z = 2.1 + 0.02 * t;
  framed(P.lrrr14, W / 2, H / 2, W + 80, H + 80, z, 0.42, 0.38);
  scrim(210);
  // a thin film of dust settling over the corner mirrors (illustration)
  const k = ease(t, 0.6, 3.2);
  c.save();
  for (let i = 0; i < 6000 * k; i++) {
    const x = hash(i * 2) * W,
      y = hash(i * 2 + 1) * H;
    c.globalAlpha = 0.45 + 0.45 * hash(i + 11);
    dot(x, y, 1 + hash(i + 5) * 1.8, i % 3 ? '#5e4c40' : '#8e7a6a');
  }
  c.restore();
  c.fillStyle = `rgba(96,78,64,${0.42 * k})`;
  c.fillRect(0, 0, W, H);
  label('the most likely culprit: a thin film of dust', 104, 150, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
  label('Apollo 14 corner mirrors · AS14-67-09386 · NASA/JSC · dust: artist’s impression', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}

// ── 21 Sunlight without a sky ─────────────────────────────────────────────
const flagsQ = photo('irwin', 0.35, 0.45, 'The Apollo 15 flag, with Jim Irwin · AS15-88-11866 · NASA/JSC', {
  z: 1.35,
  dark: 0.6,
  rate: 0.03,
  over: (t) => {
    label('what about the flags themselves?', 104, 548, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    label('ordinary nylon', 104, 590, on(t, 'ordinary nylon', 0.8), 24, blush);
  },
});
function uvSky(t: number, g: number) {
  photo('schmitt', 0.5, 0.4, 'Schmitt, the flag and Earth · AS17-134-20384 · NASA/JSC', {
    z: 1.08,
    rate: 0.02,
    dark: 0.5,
    over: (tt, _g, pt) => {
      // ultraviolet sunlight falls straight onto the cloth: no air, no ozone above
      const k = on(tt, 'for two weeks', 1.2);
      const [fx, fy] = pt(0.62, 0.32);
      c.save();
      for (let i = 0; i < 16; i++) {
        const x = 560 + i * 40,
          ph = (tt * 0.8 + hash(i)) % 1,
          y0 = 40 + hash(i + 3) * 60 + ph * 140;
        c.globalAlpha = k * 0.85 * Math.sin(ph * Math.PI);
        arrow(x + 70, y0, x, y0 + 200, '#b073c4', 3);
      }
      void fx;
      void fy;
      c.restore();
      label('no air, no ozone', 104, 150, on(tt, 'no air', 0.8), 34, ink, 'left', 'title');
      label('full ultraviolet sunlight, two weeks at a time', 106, 196, k, 24, blush);
      label('ultraviolet drawn in violet', 1176, 600, k, 18, muted, 'right');
    },
  })(t, g);
}
function thermo(t: number, g: number) {
  fill();
  // the same valley by day and at night: a wipe from noon to darkness
  const w = ease(t, cue('more than') - 0.3, cue('more than') + 1.4),
    split = mix(W + 40, 640, w);
  framed(P.a17High, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.01 * t, 0.5, 0.5);
  c.save();
  c.beginPath();
  c.rect(split, 0, W - split + 40, H);
  c.clip();
  framed(P.a17Low, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = 'rgba(20,24,70,0.62)';
  c.fillRect(0, 0, W, H);
  c.restore();
  if (w > 0.02) line([[split, 0], [split, H]], '#fff4e8aa', 2);
  scrim(210);
  sunAt(160, 250, 22, ease(t, 0.3, 1) * (1 - w * 0.6));
  // one lime value at a time: the day value settles to ink as the night value is said
  const hot = on(t, 'above zero', 0.8),
    hk = 1 - ease(t, cue('than 170 below') - 0.4, cue('than 170 below'));
  label('about +120 °C by day', 104, 548, hot * hk, 32, lime, 'left', 'title');
  label('about +120 °C by day', 104, 548, hot * (1 - hk), 32, ink, 'left', 'title');
  num('below −170 °C at night', 1176, 548, w, 32, 'right', 'than 170 below');
  label('the ground swings between', 104, 150, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
  label('Apollo 17 site at high Sun and at low Sun · ' + LROC + ' · night tinted', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function fadeGuess(t: number, g: number) {
  fill();
  const z = 1.35 + 0.012 * t;
  framed(P.a17Flag, W / 2, H / 2, W + 80, H + 80, z, 0.68, 0.42);
  // the guess, as an artist's impression: the colours wiped away to white
  const k = ease(t, 0.8, 3.2) * (1 - on(t, 'no camera that can see', 1.4) * 0.5);
  if (k > 0.01) {
    c.save();
    c.globalAlpha = k;
    c.filter = 'grayscale(1) brightness(1.35) contrast(0.85)';
    framed(P.a17Flag, W / 2, H / 2, W + 80, H + 80, z, 0.68, 0.42);
    c.restore();
  }
  scrim(210);
  label('faded to white?', 104, 150, ease(t, 0.4, 1.1), 36, ink, 'left', 'title');
  label('a reasonable guess from nylon on Earth', 106, 196, on(t, 'that is a reasonable', 0.8), 22, blush);
  label('no colour camera has looked', 104, 548, on(t, 'no camera that can see', 0.8), 26, ink);
  label('Nobody knows.', 104, 596, on(t, 'nobody knows', 0.6), 40, coral, 'left', 'italic');
  label('The Apollo 17 flag in 1972 · AS17-134-20382 · NASA/JSC · fading: artist’s impression', 104, 636, ease(t, 0.5, 1.5), 18, muted);
  void g;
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
/** A real before/after pair: a new crater appears between two LROC images (Speyerer et al. 2016). */
function blink(t: number, g: number) {
  fill();
  const z = 1.04 + 0.01 * t,
    after = Math.floor(t / 1.15) % 2 === 1 && t > 1.1;
  framed(P[after ? 'imp1' : 'imp0'], W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5);
  scrim(210);
  const [x, y] = framedPoint(P.imp1, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5, 0.494, 0.5);
  ringAt(x, y, 46, ease(t, 1.2, 1.8) * (after ? 1 : 0.45), after ? '#fff4e8' : '#c9b9dd', 2.5);
  label(after ? 'after' : 'before', 1176, 150, 1, 26, ink, 'right', 'caps');
  label('a crater that was not there before', 104, 150, ease(t, 0.3, 1), 30, ink, 'left', 'title');
  num(counter(Math.round(222 * ease(t, cue('222') - 0.8, cue('222') + 0.4))) + ' new craters', 104, 548, on(t, '222', 0.8) * (1 - on(t, '47000', 0.4)), 30, 'left', '222');
  num(counter(Math.round(47000 * ease(t, cue('47000') - 1, cue('47000') + 0.4))) + '+ fresh scuff marks', 104, 548, on(t, '47000', 0.8), 30, 'left', '47000');
  label('LROC NAC M142531289R (before) and M1119134763 (after) · NASA/GSFC/Arizona State University', 104, 636, ease(t, 0.5, 1.2), 16, muted);
  void g;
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
  num(counter(Math.round(81000 * ease(t, cue('81000') - 1.2, cue('81000') + 0.3))) + ' years to churn it', 104, 590, on(t, '81000 years', 0.8), 30, 'left', '81000 years');
  label('their estimate', 104, 118, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
  schematic(ease(t, 0.5, 1), 'schematic · cross-section, depth exaggerated');
}
function faster(t: number, g: number) {
  fill();
  framed(P.imp1, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = 'rgba(13,10,30,0.62)';
  c.fillRect(-40, -40, W + 80, H + 80);
  panel(176, 236, 928, 268, ease(t, 0.1, 0.7));
  const a = ease(t, 0.2, 1),
    k = ease(t, 0.4, 1.8);
  c.fillStyle = grad(200, 300, 880, 0, ['#5f2234', '#ad5d4f']);
  c.fillRect(200, 280, 880 * k, 60);
  c.fillStyle = '#efc9ae';
  c.fillRect(200, 420, Math.max(4, 8.8 * k), 60);
  label('time to churn the top 2 cm: older models', 200, 268, a, 20, ink);
  label('the new estimate', 200, 408, a, 20, ink);
  num('about 100 × faster', 200, 560, on(t, '100 times faster', 0.8), 34, 'left', '100 times faster');
  schematic(ease(t, 0.5, 1), 'schematic · bar lengths 100 : 1');
  label('behind: a fresh impact crater found by comparing LROC images · ' + LROC, 104, 636, ease(t, 0.5, 1.2), 18, muted);
  void g;
}

// ── 23 A halo around every lander ────────────────────────────────────────
const haloPhoto = photo('haloS', 0.45, 0.45, 'Apollo 11 site, LROC NAC M109080308R, contrast stretched · NASA/GSFC/Arizona State University', {
  z: 1.05,
  dark: 0.5,
  rate: 0.02,
  over: (t, _g, pt) => {
    const [x, y] = pt(0.394, 0.408);
    ringAt(x, y, 16, ease(t, 0.3, 1), '#ffd9c9', 2);
    tagAt(x, y, 'Eagle’s descent stage', ease(t, 0.5, 1.2), -60, 90, 22);
    label('look closely around each descent stage', 104, 150, ease(t, 0.3, 1), 30, ink, 'left', 'title');
    label('a faint, bright halo', 104, 548, on(t, 'a faint bright halo', 1), 28, ink, 'left', 'italic');
    label('contrast stretched so the halo shows', 104, 590, on(t, 'a faint bright halo', 1), 22, blush);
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
const haloMap = photo('a17HaloS', 0.5, 0.52, 'Apollo 17 site, high Sun, contrast stretched · LROC NAC · NASA/GSFC/ASU · Clegg et al. 2014', {
  z: 1.05,
  dark: 0.5,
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
function kaguyaScene(t: number, g: number, again = false) {
  photo(again ? 'a15Mid' : 'a15HaloS', 0.5, 0.52, (again ? 'Apollo 15 site' : 'Apollo 15 site, contrast stretched') + ' · LROC NAC · NASA/GSFC/ASU · not Kaguya’s image', {
    z: again ? 1.1 : 1.05,
    rate: 0.02,
    dark: 0.6,
    over: (tt, _g, pt, iw) => {
      const [x, y] = pt(0.5, 0.52);
      ringAt(x, y, 14, ease(tt, 0.3, 1), '#ffd9c9', 2);
      const a = ease(tt, 0.8, 1.6) * (again ? 0 : 1);
      c.save();
      c.globalAlpha = a;
      c.strokeStyle = '#fff4e8';
      c.lineWidth = 3;
      c.setLineDash([12, 10]);
      c.beginPath();
      c.ellipse(x + 0.03 * iw, y + 0.03 * iw, 0.1 * iw, 0.08 * iw, 0, 0, tau);
      c.stroke();
      c.restore();
      label('Kaguya (JAXA), 2008', 104, 150, ease(tt, 0.2, 0.9), 34, ink, 'left', 'title');
      label(again ? 'found the Apollo 15 blast halo independently' : 'picked out the halo at the Apollo 15 site', 106, 196, ease(tt, 0.5, 1.2), 24, blush);
      if (!again) label('a mark you can see even when the lander is too small', 104, 590, on(tt, 'the landers have left', 0.8), 26, ink);
    },
  })(t, g);
}
const kaguya = (t: number, g: number) => kaguyaScene(t, g);
const kaguyaAgain = (t: number, g: number) => kaguyaScene(t, g, true);

// ── 24 The craters we made ────────────────────────────────────────────────
function sivbArc(t: number, g: number) {
  bg(g, 0.3, 140, 55);
  earthGlobe(170, 470, 95, g);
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
  // a seismometer trace: the Moon rings for a long time after the hit
  const tr = on(t, 'so the seismometers', 0.8);
  if (tr > 0) {
    const x0 = 560,
      x1 = 1176,
      y0 = 560,
      hitAt = cue('ringing of the impact') - 0.6;
    const pts: [number, number][] = [];
    for (let x = x0; x <= x1; x += 2) {
      const u = (x - x0) / (x1 - x0),
        tt = mix(cue('so the seismometers'), t, u);
      const amp = tt < hitAt ? 2 : 50 * Math.exp(-(tt - hitAt) * 0.12) * (0.5 + 0.5 * hash(Math.floor(x / 2)));
      pts.push([x, y0 + Math.sin(x * 0.9) * amp * (hash(x + 1) - 0.5) * 2]);
    }
    c.save();
    c.globalAlpha = tr;
    line(pts, '#ffd9c9', 1.6);
    c.restore();
    label('seismometer trace: schematic', x1, y0 + 66, tr, 18, muted, 'right');
  }
  label('seismometers left by earlier crews listened', 104, 164, on(t, 'so the seismometers', 0.8), 24, blush);
  label('to the ringing of the impact', 104, 198, on(t, 'ringing of the impact', 0.8), 24, blush);
  schematic(ease(t, 0.5, 1), 'schematic · not to scale');
}
function sivb4(t: number, g: number) {
  bg(g, 0.3, 30, 56);
  const keys = ['sivb13', 'sivb14', 'sivb15', 'sivb16', 'sivb17'],
    names = ['Apollo 13', 'Apollo 14', 'Apollo 15', 'Apollo 16', 'Apollo 17'];
  keys.forEach((k, i) => {
    const row = i < 3 ? 0 : 1,
      col = row ? i - 3 : i,
      cx = row ? 462 + col * 356 : 284 + col * 356,
      cy = row ? 452 : 236,
      a = ease(t, 0.1 + i * 0.22, 0.6 + i * 0.22);
    tile(k, cx, cy, 340, 190, 1.05 + 0.02 * t, 0.5, 0.5, a);
    label(names[i], cx - 160, cy + 120, a, 20, ink);
  });
    label('S-IVB impact craters · ' + LROC, 104, 636, ease(t, 0.6, 1.3), 18, muted);
}
/** The Apollo 16 booster crater, found decades later, with a scale bar. */
const sivb17Win = photo('sivb16', 0.5, 0.5, 'Apollo 16 S-IVB impact crater · LROC NAC M183689432L · NASA/GSFC/Arizona State University', {
  z: 1.0,
  rate: 0.03,
  over: (t, _g, pt, iw) => {
    const [x, y] = pt(0.499, 0.499);
    ringAt(x, y, 0.07 * iw, ease(t, 0.5, 1.1), '#fff4e8', 2);
    const bar = (iw * 100) / 400,
      a = ease(t, 0.6, 1.2);
    c.save();
    c.globalAlpha = a;
    c.fillStyle = '#fff4e8';
    c.fillRect(1176 - bar, 560, bar, 5);
    c.restore();
    label('100 m', 1176 - bar / 2, 548, a, 20, ink, 'center');
    label('irregular scars, a few tens of metres across', 104, 150, ease(t, 0.3, 1), 30, ink, 'left', 'title');
    label('Apollo 16’s third stage: about 40 × 30 m', 106, 196, ease(t, 0.8, 1.5), 24, blush);
  },
});
const ascentPhoto = photo('liftoff', 0.5, 0.5, 'Challenger’s ascent stage leaving, on the rover’s TV · S72-55421 · NASA', {
  z: 1.04,
  rate: 0.01,
  dark: 0.55,
  over: (t) => {
    panel(84, 104, 640, 116, ease(t, 0.2, 0.9));
    label('most ascent stages were crashed too', 104, 150, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
    label('once their crews had transferred back', 104, 196, on(t, 'once their crews', 0.8), 22, blush);
  },
});
function ascent(t: number, g: number) {
  ascentPhoto(t, g);
}
// Full frame at about 1.42× its native 1000 × 562 pixels (within the 1.5× limit).
function sivb15Win(t: number, g: number) {
  fill();
  framed(P.sivb15, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.003 * t, 0.5, 0.5);
  c.fillStyle = grad(0, H - 240, 0, 240, ['rgba(13,10,30,0)', 'rgba(13,10,30,0.7)']);
  c.fillRect(-40, H - 240, W + 80, 280);
  scrim(150);
  label('among the clearest signs of Apollo from orbit', 104, 548, ease(t, 0.3, 1), 28, ink, 'left', 'title');
  label('wounds we made deliberately, to learn what lies beneath', 104, 590, on(t, 'wounds we made', 0.8), 24, blush, 'left', 'italic');
  label('Apollo 15 S-IVB impact crater · ' + LROC, 104, 636, ease(t, 0.5, 1.5), 18, muted);
  void g;
}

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
  dark: 0.55,
  rate: 0.02,
  over: (t) => {
    label('lasers from France, Italy and Germany', 104, 548, ease(t, 0.2, 0.9), 28, ink, 'left', 'title');
    label('light comes back from exactly where Apollo left the mirrors', 104, 590, ease(t, 0.6, 1.3), 22, blush);
  },
});
const rocks = photo('orange', 0.5, 0.6, 'Sampling at Shorty crater · AS17-137-20990 · NASA/JSC', {
  z: 1.25,
  rate: 0.02,
  dark: 0.6,
  over: (t) => {
    num('382 kg of rock brought home', 104, 548, on(t, 'eightytwo kilograms', 0.8), 30, 'left', 'eightytwo kilograms');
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
  label('every line of evidence points to the same six places', 104, 590, ease(t, 0.4, 1.1), 24, ink);
  schematic(ease(t, 0.5, 1), 'schematic · site positions approximate');
}

// ── 26 Human eyes again ───────────────────────────────────────────────────
const artemisCrew = photo('artemisWindow', 0.55, 0.45, 'Artemis II crew view of the Moon, April 2026 · art002e024097 · NASA', {
  z: 1.05,
  dark: 0.6,
  rate: 0.02,
  title: 'Artemis II · April 2026',
  sub: 'four astronauts around the Moon',
  over: (t) => panel(84, 104, 470, 108, ease(t, 0.2, 0.9)),
});
const earthsetA = photo('earthset', 0.5, 0.45, 'Earthset seen by the Artemis II crew · art002e021278 · NASA', {
  z: 1.05,
  dark: 0.6,
  rate: 0.02,
  over: (t) => label('the first people to see it up close since 1972', 104, 590, ease(t, 0.3, 1), 26, ink, 'left', 'title'),
});
// The closest pass, written over the crew's own view, with a small to-scale inset.
const closest = photo('artemisView', 0.32, 0.42, 'The Moon from Artemis II · art002e024311 · NASA · inset schematic, to scale', {
  z: 1.45,
  dark: 0.6,
  rate: 0.02,
  over: (t, g) => {
    const pa = ease(t, 0.2, 0.9);
    panel(856, 300, 320, 300, pa);
    const cx = 1016,
      cy = 440,
      R = 22,
      rr = R * (1 + 6545 / 1737);
    c.save();
    c.globalAlpha *= pa;
    moonGlobe(cx, cy, R, g);
    c.strokeStyle = '#c9b9ddcc';
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(cx, cy, R * (1 + 110 / 1737), 0, tau);
    c.stroke();
    const k = ease(t, 0.3, 3.8),
      a0 = 2.2,
      a1 = a0 - 2.6 * k;
    c.strokeStyle = '#efc9ae';
    c.lineWidth = 2.5;
    c.setLineDash([8, 6]);
    c.beginPath();
    c.arc(cx, cy, rr, a0, a1, true);
    c.stroke();
    c.restore();
    const ox = cx + rr * Math.cos(a1),
      oy = cy + rr * Math.sin(a1);
    dot(ox, oy, 5, '#fff4e8');
    label('Orion', ox - 12, oy - 10, pa, 18, ink, 'right');
    label('Apollo orbits: ~110 km', cx, 586, pa, 16, muted, 'center');
    label('they did not land', 104, 150, on(t, 'they did not land', 0.6), 34, ink, 'left', 'title');
    num('closest pass ≈ 6,500 km up', 104, 548, on(t, 'six and a half thousand', 0.8), 30, 'left', 'six and a half thousand');
    label('far too high to make out a flag', 104, 590, on(t, 'far too high', 0.8), 24, blush);
  },
});
const farSide = photo('artemisView', 0.5, 0.5, 'The Moon’s far side from Artemis II · art002e024311 · NASA', {
  z: 1.15,
  dark: 0.6,
  rate: 0.02,
  over: (t) => label('the far side, through their own cameras', 104, 590, ease(t, 0.3, 1), 26, ink, 'left', 'title'),
});
const orientale = photo('orientale', 0.5, 0.5, 'Orientale basin from Artemis II · art002e012090 · NASA', {
  z: 1.05,
  dark: 0.6,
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
  dark: 0.6,
  rate: 0.03,
  over: (t) => label('human eyes, back near the footprints', 104, 590, ease(t, 0.3, 1), 26, ink, 'left', 'title'),
});

// ── 27 How long will they last? ──────────────────────────────────────────
const footprintEnd = photo('aldrin', 0.5, 0.85, 'Bootprints around Aldrin, Tranquility Base · AS11-40-5903 · NASA/JSC', {
  z: 1.1,
  rate: 0.03,
  over: (t) => {
    label('so how long will the traces last?', 104, 548, ease(t, 0.2, 0.9), 30, ink, 'left', 'title');
    label('footprints: a few centimetres deep', 104, 590, on(t, 'a few centimetres deep', 0.8), 24, blush);
  },
});
const blurAway = photo('a14Mid', 0.5, 0.5, 'Apollo 14 site, the crew’s paths still visible · ' + LROC, {
  z: 1.12,
  rate: 0.02,
  dark: 0.55,
  over: (t) => {
    num('top 2 cm turned over in ≈ 81,000 years', 104, 150, on(t, 'eightyone thousand years', 0.8), 30, 'left', 'eightyone thousand years');
    label('we know how fast the surface changes…', 104, 548, on(t, 'so we know', 0.8), 26, ink, 'left', 'title');
    label('…not when the last trail will disappear', 104, 590, on(t, 'but not when', 0.8), 26, coral, 'left', 'italic');
  },
});
const hardware = photo('a15Close', 0.5, 0.5, 'Apollo 15 site · ' + LROC, {
  z: 1.15,
  rate: 0.02,
  over: (t, _g, pt) => {
    ringAt(...pt(0.495, 0.5), 30, ease(t, 0.3, 1));
    ringAt(...pt(0.895, 0.61), 24, on(t, 'the rovers', 0.8), '#ffd9c9');
    label('the landers, rovers and mirrors will last far longer', 104, 590, ease(t, 0.4, 1.1), 24, ink);
  },
});
/** The end: back to the empty spot in the orbital view where the first flag stood. */
const a11End = photo('a11Nac', 0.5, 0.52, NAC11, {
  z: 1.25,
  rate: 0.03,
  dark: 0.5,
  over: (t, _g, pt) => {
    const [x, y] = pt(A11_LM[0], A11_LM[1]);
    ringAt(x, y, 22, ease(t, 0.4, 1.1), '#fff4e8', 2.5);
    tagAt(x, y, 'Eagle’s descent stage', ease(t, 0.6, 1.3), -90, -70, 22);
    label('the first flag stood a few metres from here', 104, 548, ease(t, 0.8, 1.6), 28, ink, 'left', 'title');
    label('someone has to go and look', 104, 590, on(t, 'go and look', 0.8) * (1 - on(t, 'until then', 0.5)), 26, blush, 'left', 'italic');
    label('until then, the orbiter keeps passing overhead', 104, 590, on(t, 'until then', 0.8), 26, blush, 'left', 'italic');
  },
});

function credits(t: number) {
  fill();
  cover(P.a17Wide, 1.3 + 0.01 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, W, 0, ['#0d0a1ef4', '#0d0a1ee6', '#0d0a1e99']);
  c.fillRect(-40, -40, W + 80, H + 80);
  // series bridge (on screen only, no voice)
  const br = ease(t, 0.2, 0.9) * (1 - ease(t, 3.0, 3.5));
  if (br > 0.01) {
    c.save();
    c.globalAlpha *= br;
    text('Also on Mysteries of the Sky', 104, 300, 22, lilac, 'left', 'caps');
    text('The Only Photos Ever Taken on Titan’s Surface', 104, 360, 40, ink, 'left', 'title');
    text('another world, seen from the ground', 106, 404, 22, blush, 'left');
    c.restore();
  }
  const rows = [
    'LROC images and mosaics · NASA/GSFC/Arizona State University',
    'Apollo Hasselblad photographs · NASA/JSC (Apollo Lunar Surface Journal)',
    'Apollo 11 16 mm film and television, Apollo 17 television · NASA',
    'Artemis II photographs · NASA · Goddard laser station · NASA/GSFC',
    'Apollo 17 liftoff: NASA TV (Smithsonian NASM upload) · flipbook frame list: J. Fincannon, ALSJ',
    'Facts: LROC team posts, NASA NSSDC, ALSJ (incl. J. Fincannon on the flags), NASA SP-284,',
    'Clegg et al. 2014 Icarus, Speyerer et al. 2016 Nature, Murphy et al. 2010 Icarus,',
    'JAXA 2008, NASA Artemis II mission blog (April 2026)',
    'Diagrams are schematic; flag fading and dust are artist’s impressions',
  ];
  const t2 = t - 3.4;
  if (t2 <= 0) return;
  c.save();
  c.translate(0, -0.9 * t2);
  c.globalAlpha *= ease(t2, 0, 0.6);
  text('What the Apollo Landing Sites Look Like Today', 104, 190, 40, ink, 'left', 'title');
  c.restore();
  c.save();
  c.translate(0, -0.9 * t2);
  rows.forEach((r, i) => label(r, 104, 252 + i * 36, ease(t2, 0.3 + i * 0.3, 0.9 + i * 0.3), 21));
  c.restore();
  text('Mysteries of the Sky', 104, 600, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  flagProof, a11Open, sixSites, thenNow, title: (t) => title(t),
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
  rehook, flag17, flipbook, scoreboard, flip11,
  earthMoon, magnify, aperture, formula,
  circles2km, circlesHubble, detect, circles45, mirrorBars,
  laserPhoto, lrrrPhoto, cornerCube, laserFan, photons,
  ranging, recession, easepMirror, fading, dustFilm,
  flagsQ, uvSky, thermo, fadeGuess,
  grains, blink, garden, faster,
  haloPhoto, plume, haloMap, kaguya,
  sivbArc, sivb4, sivb17Win, ascent, sivb15Win,
  askCalm, publicImg, kaguyaAgain, easepAgain, rocks, sixPoints,
  artemisCrew, earthsetA, closest, farSide, orientale, earthsetB, artemisEnd,
  footprintEnd, blurAway, hardware, a11End,
  credits: (t) => credits(t),
};
void mix;
void sphere;
void continuous;
// Shots that follow an archive clip open on a hard cut, without the navy dip.
lockCamera(['flagProof', 'a11Open', 'a11Today', 'since72', 'lrrrPhoto', 'haloMap', 'a11End', 'landingGap', 'a12Orbit']);
arriveByMosaic(MOSAIC);
cutTo(['flagDown', 'photons', 'visor']);
Object.assign(window, { apolloSitesFrame: episodeFrame(scenes) });
