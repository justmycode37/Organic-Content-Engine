// "The Last Images From Opportunity". Every photograph is a real NASA/JPL image
// (Pancam, Navcam, Microscopic Imager, HiRISE, MARCI, KSC, Perseverance Navcam and
// Mastcam-Z), palette-graded. PIA22521 is NASA's own simulation and is labelled so.
// Bounces, concretions, layers, power curves, tau scales, relays and odometers are
// schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, text, grade, load, cover, setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, dusk, globe, sphere, framed, framedPoint, label, stars, photoShot, scrim, grad, line, lensGlow, arrow } from './sky-kit.ts';
import words from './opportunity/words.json';
import panoAUrl from './opportunity/panoA.jpg';
import panoBUrl from './opportunity/panoB.jpg';
import panoCUrl from './opportunity/panoC.jpg';
import panoDUrl from './opportunity/panoD.jpg';
import panoUrl from './opportunity/pano.jpg';
import panelUrl from './opportunity/panel.jpg';
import valleyUrl from './opportunity/valley.jpg';
import greyUrl from './opportunity/grey.jpg';
import antennaUrl from './opportunity/antenna.jpg';
import lastSunUrl from './opportunity/lastSun.jpg';
import lastMsgUrl from './opportunity/lastMsg.jpg';
import tauSimUrl from './opportunity/tauSim.jpg';
import marciUrl from './opportunity/marci.jpg';
import hirise18Url from './opportunity/hirise18.jpg';
import launchUrl from './opportunity/launch.jpg';
import eagleUrl from './opportunity/eagle.jpg';
import eagleOrbitUrl from './opportunity/eagleOrbit.jpg';
import berriesUrl from './opportunity/berries.jpg';
import elcapUrl from './opportunity/elcap.jpg';
import burnsUrl from './opportunity/burns.jpg';
import purgatoryUrl from './opportunity/purgatory.jpg';
import victoriaUrl from './opportunity/victoria.jpg';
import capeVerdeUrl from './opportunity/capeVerde.jpg';
import tau07Url from './opportunity/tau07.jpg';
import selfieDustyUrl from './opportunity/selfieDusty.jpg';
import selfieCleanUrl from './opportunity/selfieClean.jpg';
import traverseUrl from './opportunity/traverse.jpg';
import endeavourUrl from './opportunity/endeavour.jpg';
import homestakeUrl from './opportunity/homestake.jpg';
import esperanceUrl from './opportunity/esperance.jpg';
import marathonUrl from './opportunity/marathon.jpg';
import marathonColorUrl from './opportunity/marathonColor.jpg';
import percValleyUrl from './opportunity/percValley.jpg';
import shadowsUrl from './opportunity/shadows.jpg';
import percRecordUrl from './opportunity/percRecord.jpg';
import percPathUrl from './opportunity/percPath.jpg';
import leopardUrl from './opportunity/leopard.jpg';
import percSelfieUrl from './opportunity/percSelfie.jpg';
import tubesUrl from './opportunity/tubes.jpg';
import tubeUrl from './opportunity/tube.jpg';
import airbagsUrl from './opportunity/airbags.jpg';
import hematiteUrl from './opportunity/hematite.jpg';
import berriesColorUrl from './opportunity/berriesColor.jpg';

setTimeline(words as [string, number][]);
const urls: Record<string, string> = {
  panoA: panoAUrl, panoB: panoBUrl, panoC: panoCUrl, panoD: panoDUrl, pano: panoUrl, panel: panelUrl, valley: valleyUrl, grey: greyUrl, antenna: antennaUrl,
  lastSun: lastSunUrl, lastMsg: lastMsgUrl, tauSim: tauSimUrl, marci: marciUrl, hirise18: hirise18Url, launch: launchUrl,
  eagle: eagleUrl, eagleOrbit: eagleOrbitUrl, berries: berriesUrl, elcap: elcapUrl, burns: burnsUrl, purgatory: purgatoryUrl,
  victoria: victoriaUrl, capeVerde: capeVerdeUrl, tau07: tau07Url, selfieDusty: selfieDustyUrl, selfieClean: selfieCleanUrl,
  traverse: traverseUrl, endeavour: endeavourUrl, homestake: homestakeUrl, esperance: esperanceUrl, marathon: marathonUrl,
  marathonColor: marathonColorUrl, percValley: percValleyUrl, shadows: shadowsUrl, percRecord: percRecordUrl, percPath: percPathUrl,
  leopard: leopardUrl, percSelfie: percSelfieUrl, tubes: tubesUrl, tube: tubeUrl, airbags: airbagsUrl, hematite: hematiteUrl, berriesColor: berriesColorUrl,
};
const raw = Object.fromEntries(Object.entries(urls).map(([k, u]) => [k, load(u)]));
const P: Record<string, HTMLCanvasElement> = {};
/** True colour, ungraded: only where colour itself is the explanation. */
const T: Record<string, HTMLCanvasElement> = {};
const trueKeys = ['valley', 'grey', 'berriesColor', 'selfieDusty', 'selfieClean', 'hematite'];
function asCanvas(img: HTMLImageElement) {
  const k = document.createElement('canvas');
  k.width = img.width;
  k.height = img.height;
  k.getContext('2d')!.drawImage(img, 0, 0);
  return k;
}
// Ground-level photographs of Mars take the warm end of the dusk palette (wine, brick, coral);
// orbital maps and diagrams keep the cool lilac grade.
const warmRamp = ['#0d0a1e', '#241a3e', '#4a2c55', '#873f40', '#c46d65', '#f0a58a', '#ffe8d6'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const warmKeys = new Set(['panoA', 'panoB', 'panoC', 'panoD', 'pano', 'panel', 'valley', 'grey', 'antenna', 'eagle', 'berries', 'elcap', 'burns', 'purgatory', 'capeVerde', 'selfieDusty', 'selfieClean', 'endeavour', 'homestake', 'esperance', 'marathon', 'marathonColor', 'percValley', 'shadows', 'percRecord', 'leopard', 'percSelfie']);
function warmGrade(img: HTMLImageElement, lift: number) {
  const k = asCanvas(img),
    x = k.getContext('2d')!;
  const d = x.getImageData(0, 0, k.width, k.height),
    p = d.data,
    n = warmRamp.length - 1;
  for (let i = 0; i < p.length; i += 4) {
    const lum = Math.min(1, Math.max(0, ((0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2]) / 255) ** 0.85 * lift));
    const f = lum * n,
      j = Math.min(n - 1, Math.floor(f)),
      u = f - j;
    for (let q = 0; q < 3; q++) p[i + q] = warmRamp[j][q] + (warmRamp[j + 1][q] - warmRamp[j][q]) * u;
  }
  x.putImageData(d, 0, 0);
  return k;
}
// Dark, grainy or greyscale frames need more lift to read after grading.
const lifts: Record<string, number> = { lastSun: 1.25, lastMsg: 1.6, hirise18: 1.5, tau07: 1.35, endeavour: 1.1, marathon: 1.05, eagle: 1.05, shadows: 1.1, tauSim: 1.1 };
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['mars', 'earth', 'sun'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = warmKeys.has(k) ? warmGrade(img, lifts[k] ?? 1.08) : grade(img, false, lifts[k] ?? 1.08);
    for (const k of trueKeys) T[k] = asCanvas(raw[k]);
  }),
});

// ── Shared pieces ─────────────────────────────────────────────────────────
const plateInk = '#2a1d3a';
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
function creamPaper() {
  const g = c.createLinearGradient(-40, -40, W + 40, H + 40);
  g.addColorStop(0, '#efe7da');
  g.addColorStop(1, '#ddd1c0');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function night(g: number) {
  c.fillStyle = grad(0, 0, W, H, ['#07061a', '#14123a', '#2a1532']);
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 90, 5, 0.4);
}
/** Mars ground: a warm dusk plain with a soft horizon, for schematic rover scenes. */
function plain(g: number, horizon = 470, dark = 0) {
  const sky = c.createLinearGradient(0, -40, 0, horizon);
  sky.addColorStop(0, dark ? '#0a0818' : '#1b1433');
  sky.addColorStop(1, dark ? '#2e1d2d' : '#873f40');
  c.fillStyle = sky;
  c.fillRect(-40, -40, W + 80, horizon + 40);
  const gr = c.createLinearGradient(0, horizon, 0, H + 40);
  gr.addColorStop(0, '#63374a');
  gr.addColorStop(1, '#2e1d2d');
  c.fillStyle = gr;
  c.fillRect(-40, horizon, W + 80, H - horizon + 80);
  for (let i = 0; i < 60; i++) {
    const x = ((hash(i) * (W + 200) - g * 3) % (W + 200) + W + 200) % (W + 200) - 100,
      y = horizon + 10 + hash(i + 3) ** 1.6 * (H - horizon);
    c.fillStyle = '#c46d6533';
    c.beginPath();
    c.ellipse(x, y, 4 + 10 * hash(i + 5), 2 + 3 * hash(i + 5), 0, 0, tau);
    c.fill();
  }
}
/** A schematic rover, side view: deck with solar panels, mast, six wheels. */
function rover(x: number, y: number, s = 1, tilt = 0, dustiness = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(s, s);
  // wheels
  for (const wx of [-46, 0, 46]) {
    c.fillStyle = '#1a1226';
    c.beginPath();
    c.arc(wx, 0, 13, 0, tau);
    c.fill();
    c.strokeStyle = '#c9b9dd88';
    c.lineWidth = 2;
    c.stroke();
  }
  line([[-46, 0], [-20, -24], [0, 0]], '#c9b9dd', 3);
  line([[0, 0], [24, -24], [46, 0]], '#c9b9dd', 3);
  // body and deck
  c.fillStyle = grad(-50, -40, 0, 18, ['#e9e2d6', '#a99cf0']);
  c.fillRect(-44, -40, 88, 16);
  const deck = c.createLinearGradient(-80, -46, 80, -40);
  deck.addColorStop(0, '#3b3c9a');
  deck.addColorStop(1, '#1e1f55');
  c.fillStyle = deck;
  c.fillRect(-84, -48, 168, 8);
  if (dustiness > 0) {
    c.fillStyle = `rgba(196,109,101,${0.85 * dustiness})`;
    c.fillRect(-84, -48, 168, 8);
  }
  // mast and camera head
  line([[30, -48], [30, -98]], '#e9e2d6', 3);
  c.fillStyle = '#e9e2d6';
  c.fillRect(18, -110, 26, 12);
  lensGlow(40, -104, 8, '#ffe1cf', 0.6);
  c.restore();
}
/** The four full-height tiles of the last panorama laid end to end. `u` is the
 * centre (0…1 of the panorama's width); `vy` picks how far down a zoomed view sits. */
function panoView(u: number, zoom = 1, vy = 0.2) {
  const tiles = [P.panoA, P.panoB, P.panoC, P.panoD];
  const th = (H + 80) * zoom,
    s = th / tiles[0].height,
    tw = tiles[0].width * s,
    total = tw * 4;
  const x0 = lim(W / 2 - u * total, W + 40 - total, -40),
    top = -40 - (th - (H + 80)) * vy;
  tiles.forEach((img, i) => c.drawImage(img, x0 + i * tw - 0.5, top, tw + 1, th));
  // Panorama x, y (fractions of the full image, rows 0.02–0.95 kept) to screen.
  return { x0, total, at: (px: number, py: number) => [x0 + px * total, top + ((py - 0.02) / 0.93) * th] as [number, number] };
}
/** A centred photograph on a dark ground, framed with soft edges. */
function plate(img: HTMLCanvasElement, w: number, h: number, zoom: number, fx = 0.5, fy = 0.5, cx = W / 2, cy = H / 2) {
  framed(img, cx, cy, w, h, zoom, fx, fy);
}
function caption(s: string, t: number, y = 670, a = 1) {
  scrim();
  label(s, 80, y, ease(t, 1.15, 1.9) * a, 20, muted);
}
function topScrim(h = 200) {
  const g = c.createLinearGradient(0, -40, 0, h);
  g.addColorStop(0, '#0d0a1ed8');
  g.addColorStop(1, '#0d0a1e00');
  c.fillStyle = g;
  c.fillRect(-40, -40, W + 80, h + 40);
}
function bottomShade(h = 170) {
  const g = c.createLinearGradient(0, H - h, 0, H + 40);
  g.addColorStop(0, '#0d0a1e00');
  g.addColorStop(0.5, '#0d0a1ef7');
  g.addColorStop(1, '#0d0a1e');
  c.fillStyle = g;
  c.fillRect(-40, H - h, W + 80, h + 40);
}
function ring(x: number, y: number, r: number, a: number, col = coral) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = col;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.stroke();
  c.restore();
}

// ── 01 Opening ────────────────────────────────────────────────────────────
function openPlate(t: number) {
  creamPaper();
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a230', 1);
  for (let y = 0; y <= H; y += W / 24) line([[0, y], [W, y]], '#b9b0a230', 1);
  framed(T.valley, 780, 330, 860, 400, 1.02 + 0.02 * t, 0.5, 0.45);
  c.globalAlpha = ease(t, 1.2, 4);
  framed(P.valley, 780, 330, 860, 400, 1.02 + 0.02 * t, 0.5, 0.45);
  c.globalAlpha = 1;
  const size = W / 16,
    fill = ease(t, 1.5, 3.2) * 0.3 + ease(t, 3.2, 5) * 0.7;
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
    cover(kind < 0.35 ? P.valley : kind < 0.55 ? P.antenna : kind < 0.75 ? P.panoB : P.panoC, 1.3 + 0.02 * t, 0.2 + 0.6 * kind, 0.5);
    c.restore();
  }
  c.fillStyle = '#efe7dae0';
  c.fillRect(90, 560, 470, 100);
  label('10 June 2018', 110, 600, ease(t, 0.5, 1.5), 34, plateInk, 'left', 'title');
  label('Perseverance Valley, Mars · sol 5,111', 112, 636, ease(t, 1, 2), 20, plateInk);
}
function clearing(t: number, g: number) {
  // Months later, schematic: the dust settles and the Sun returns over a silent rover.
  plain(g, 500, 1);
  const k = ease(t, 0, 7);
  lensGlow(820, 200, 120 + 200 * k, '#ffe1cf', 0.12 + 0.5 * k);
  sphere(820, 200, 14 + 12 * k, ['#fff4ea', '#ffe1cf', '#c46d65', '#63374a']);
  c.fillStyle = `rgba(46,29,45,${0.75 - 0.55 * k})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  rover(380, 560, 1.1, -0.06, 0.9);
  label('September 2018: the dust settles', 640, 120, on(t, 'began to settle', 1) || ease(t, 0.5, 1.5), 22, ink, 'center');
  label('schematic', 1180, 680, 1, 14, muted, 'right');
}
function darkSky(t: number, g: number) {
  // The last day, schematic: a dim disc of Sun sinking into dust over the valley.
  plain(g, 500, 1);
  const k = ease(t, 0, 10);
  lensGlow(820, 220, 300 * (1 - 0.7 * k), '#ffe1cf', 0.55 * (1 - 0.8 * k));
  sphere(820, 220, 26 * (1 - 0.5 * k), ['#fff4ea', '#ffe1cf', '#c46d65', '#63374a']);
  c.fillStyle = `rgba(46,29,45,${0.35 + 0.5 * k})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  rover(380, 560, 1.1, -0.06, 0.6);
  label('midday, as dark as night · schematic', 640, 650, ease(t, 1, 2), 22, ink, 'center');
}
function coldSun(t: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.25 + 0.03 * t;
  framed(P.lastSun, W / 2, 340, W + 80, 620, z, 0.5, 0.45);
  for (const fx of [0.2625, 0.7175]) {
    const [x, y] = framedPoint(P.lastSun, W / 2, 340, W + 80, 620, z, 0.5, 0.45, fx, 0.445);
    ring(x, y, 34, ease(t, 0.8, 1.8), coral);
  }
  label('its last look at the Sun: a faint dot through the dust', 640, 120, ease(t, 0.4, 1.4), 22, ink, 'center');
  label('Pancam, 10 June 2018, enlarged · NASA/JPL-Caltech/Cornell/ASU', 80, 636, ease(t, 1, 2), 14, muted);
}
function quoteCard(t: number, g: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.lastMsg, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.015 * t, 0.5, 0.35);
  label('its last frame: noisy and incomplete · PIA22929, NASA/JPL-Caltech/Cornell/ASU', 80, 636, ease(t, 0.5, 1.2) * (1 - ease(t, 3.2, 3.8)), 14, ink);
  c.fillStyle = `rgba(7,6,26,${0.35 + 0.45 * ease(t, 3, 4.5)})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  stars(g, 40, 7, 0.2);
  label('a journalist later paraphrased the final telemetry:', 640, 230, ease(t, 3.4, 4.2), 22, muted, 'center');
  label('“my battery is low', 640, 320, on(t, 'my battery is low', 1.2), 44, ink, 'center', 'italic');
  label('and it’s getting dark”', 640, 380, on(t, 'getting dark', 1.2), 44, ink, 'center', 'italic');
  label('a journalist’s paraphrase of the telemetry, not the rover’s words', 640, 470, on(t, 'never said', 1), 20, coral, 'center');
}
function panoPan(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  panoView(0.3 + 0.008 * t, 1.25, 0.1);
  scrim(180);
  label('Opportunity’s last panorama · Pancam · NASA/JPL-Caltech/Cornell/ASU', 80, 670, ease(t, 1.15, 1.9), 18, muted);
}
function title(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.valley, 820, 360, 980, 820, 1.06 + 0.012 * t, 0.48, 0.4);
  c.fillStyle = grad(0, 0, W * 0.7, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.8, H + 80);
  label('Mysteries of the Sky', 80, 290, ease(t, 0.3, 1.2), 20, muted, 'left', 'caps');
  label('The Last Images', 76, 378, ease(t, 0.7, 1.8), 72, ink, 'left', 'title');
  label('From Opportunity', 76, 462, ease(t, 0.9, 2), 72, ink, 'left', 'title');
}

// ── 02 Three hundred and fifty-four pictures ──────────────────────────────
function panoBuild(t: number, g: number) {
  // The whole panorama at its true shape assembles from 354 cells (one per image).
  dusk(g, 0.3);
  const z = 1.3 + 0.35 * ease(t, 0, 24);
  const w = (W + 40) * z,
    h = (w * P.pano.height) / P.pano.width,
    x0 = W / 2 - w / 2,
    y0 = 380 - h / 2;
  const cols = 59,
    rows = 6,
    cw = w / cols,
    ch = h / rows;
  const n = Math.floor(354 * ease(t, 0.3, 8));
  c.save();
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const col = i % cols,
      row = Math.floor(i / cols);
    c.rect(x0 + col * cw, y0 + row * ch, cw + 0.6, ch + 0.6);
  }
  c.clip();
  c.drawImage(P.pano, x0, y0, w, h);
  c.restore();
  label(`${n} images`, 80, 140, ease(t, 0.5, 1.2), 34, lime, 'left', 'title');
  label('sols 5,084 – 5,111 · 13 May – 10 June 2018', 1200, 140, on(t, 'from the middle of may', 1), 20, lime, 'right');
  label('a full circle from Perseverance Valley', 640, 620, on(t, 'all the way around', 1), 22, ink, 'center');
}
const valleyPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.valley, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.02 * t, 0.5, 0.4);
  caption('wheel tracks, the crater floor beyond · final panorama', t);
};
const greyPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.1 + 0.02 * t;
  framed(P.grey, W / 2, H / 2, W + 80, H + 80, z, 0.35, 0.45);
  c.globalAlpha = ease(t, 0.2, 1.2);
  framed(T.grey, W / 2, H / 2, W + 80, H + 80, z, 0.35, 0.45);
  c.globalAlpha = 1;
  topScrim();
  label('shown in true colour', 1180, 110, ease(t, 0.8, 1.6), 20, ink, 'right');
  const [ax, ay] = framedPoint(P.grey, W / 2, H / 2, W + 80, H + 80, z, 0.35, 0.45, 0.06, 0.22);
  const [bx, by] = framedPoint(P.grey, W / 2, H / 2, W + 80, H + 80, z, 0.35, 0.45, 0.74, 0.92);
  c.save();
  c.globalAlpha = ease(t, 1, 2);
  c.setLineDash([8, 8]);
  c.strokeStyle = '#ffd9c9';
  c.lineWidth = 3;
  c.strokeRect(ax, ay, bx - ax, by - ay);
  c.restore();
  caption('dashed: frames never retaken through the colour filters', t);
};

// ── 03 Built for ninety days ──────────────────────────────────────────────
function launchPhoto(t: number, g: number) {
  dusk(g, 0.4);
  framed(P.launch, 860, 360, 520, 780, 1.05 + 0.02 * t, 0.5, 0.45);
  label('7 July 2003', 110, 300, ease(t, 0.5, 1.5), 40, ink, 'left', 'title');
  label('Opportunity leaves Cape Canaveral', 112, 344, ease(t, 1, 2), 20, muted);
  label('size of a golf cart · solar powered', 112, 420, on(t, 'golf cart', 1), 22, ink);
  label('prime mission: 90 Martian days', 112, 460, on(t, 'prime mission', 1), 22, ink);
  label('Delta II launch · NASA/KSC', 112, 640, ease(t, 1, 2), 16, muted);
}
function plans(t: number, g: number) {
  dusk(g, 0.3);
  // Schematic: expected power falling to the minimum as dust settles.
  const x0 = 180,
    x1 = 1100,
    y0 = 150,
    y1 = 430;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label('power (expected)', x0 - 8, y0 - 16, 1, 18, muted);
  label('days →', x1, y1 + 30, 1, 18, muted, 'right');
  const k = ease(t, 0.5, 5);
  const curve = path((u) => [mix(x0, x1, u), mix(y0 + 30, y1 - 40, u ** 0.9)], 100).slice(0, 1 + Math.floor(100 * k));
  line(curve, coral, 2.6);
  c.setLineDash([5, 7]);
  line([[x0, y1 - 60], [x1, y1 - 60]], '#c9b9dd66', 1.2);
  c.setLineDash([]);
  label('too little to go on', x1, y1 - 70, k, 16, muted, 'right');
  // Odometers: expected against actual.
  const a = on(t, 'expected to drive', 1),
    b = on(t, 'in the end', 1.5);
  c.fillStyle = grad(180, 0, 900, 0, ['#6d5fc4', '#a99cf0']);
  c.fillRect(180, 520, (900 / 45) * 1 * a, 26);
  label('planned: ≈ 1 km', 180, 510, a, 20, ink);
  c.fillStyle = grad(180, 0, 900, 0, ['#c46d65', '#ffd9c9']);
  c.fillRect(180, 580, 900 * b, 26);
  label('driven: 45.16 km', 1080, 570, b, 22, lime, 'right');
  label('almost 15 years', 1100, 650, on(t, 'almost fifteen years', 1), 22, ink, 'right');
}

// ── 04 A hole in one ──────────────────────────────────────────────────────
function bounce(t: number, g: number) {
  plain(g, 470);
  // Crater rim at the right; the airbag ball bounces in from the left and rolls in.
  c.fillStyle = '#2e1d2d';
  c.beginPath();
  c.ellipse(960, 540, 250, 52, 0, 0, tau);
  c.fill();
  c.strokeStyle = '#c46d6588';
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(960, 540, 250, 52, 0, Math.PI, tau);
  c.stroke();
  const u = ease(t, 0.3, 9);
  const x = mix(-80, 960, u);
  const hops = Math.abs(Math.sin(u * 8.5 * Math.PI)) * 260 * (1 - u) ** 1.4;
  const y = mix(470, 560, ease(u, 0.85, 1)) - hops;
  // airbag cluster
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * tau + u * 14;
    sphere(x + 38 * Math.cos(a), y - 60 + 38 * Math.sin(a), 44, ['#fff4ea', '#e9e2d6', '#a99cf0', '#3b3c9a']);
  }
  label('wrapped in airbags', 160, 140, on(t, 'airbags', 1), 24, ink);
  label('Meridiani Planum', 160, 180, on(t, 'meridiani', 1), 20, muted);
  label('a crater ≈ 22 m across', 960, 630, on(t, 'small crater', 1), 22, lime, 'center');
  framed(P.airbags, 1090, 170, 220, 220, 1.05, 0.5, 0.5);
  label('airbag seams, Earth test · NASA/JPL', 1200, 300, 1, 14, muted, 'right');
  label('bounce and roll: schematic', 110, 680, 1, 14, muted);
}
const eagleOrbit = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.08 + 0.05 * ease(t, 0, 12);
  framed(P.eagleOrbit, W / 2, H / 2, W + 80, H + 80, z, 0.62, 0.32);
  caption('Eagle crater from orbit, 2017 · HiRISE, NASA/JPL-Caltech/UArizona', t);
};
const eaglePhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.eagle, W / 2, H / 2, W + 80, H + 80, 1.5 + 0.02 * t, 0.42, 0.75);
  caption('inside Eagle crater, sol 56, with the empty lander · NASA/JPL/Cornell', t);
};

// ── 05 Chosen from orbit ──────────────────────────────────────────────────
function hematiteMap(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(T.hematite, 640, 280, 1180, 400, 1.0 + 0.004 * t, 0.5, 0.5);
  label('red: plains with grey hematite · in true map colours', 1180, 120, ease(t, 0.8, 1.8), 20, '#ffd9c9', 'right');
  const steps = ['land on the hematite', 'find where it came from', 'was water involved?'];
  const ph = ['land on the hematite', 'where it came from', 'whether water'];
  steps.forEach((s, i) => label(`${i + 1}  ${s}`, 110 + i * 380, 560, on(t, ph[i], 1), 24, ink));
  label('Meridiani Planum geologic map from orbital data · NASA/JPL/MSSS', 80, 636, ease(t, 1.15, 1.9), 14, muted);
}
function fromOrbit(t: number, g: number) {
  night(g);
  globe('mars', 520, 380, 220, { lon: 0.6 + g * 0.02, lat: 0.05, light: [-0.6, -0.2, 0.75] });
  // orbiter on an inclined track, a scan footprint on Meridiani
  const a = g * 0.35;
  const ox = 520 + 300 * Math.cos(a),
    oy = 380 + 90 * Math.sin(a);
  if (Math.sin(a) > -0.2) {
    lensGlow(ox, oy, 12, '#ffffff', 0.7);
    dot(ox, oy, 3, '#ffffff');
  }
  const k = on(t, 'gray hematite', 1.5);
  c.fillStyle = `rgba(240,135,143,${0.55 * k})`;
  c.beginPath();
  c.ellipse(560, 400, 54 * k, 30 * k, 0.1, 0, tau);
  c.fill();
  label('Mars Global Surveyor', 900, 200, on(t, 'mars global', 1), 24, ink, 'left', 'title');
  label('grey hematite seen from orbit', 900, 240, k, 20, coral);
  const steps = ['land on the hematite', 'find where it came from', 'was water involved?'];
  const ph = ['land on the hematite', 'where it came from', 'whether water'];
  steps.forEach((s, i) => label(`${i + 1}  ${s}`, 900, 380 + i * 46, on(t, ph[i], 1), 22, ink));
  label('Mars globe and orbit schematic', 1200, 670, 1, 14, muted, 'right');
}

// ── 06 Blueberries ────────────────────────────────────────────────────────
const berriesPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.berries, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.025 * t, 0.45, 0.5);
  const k = on(t, 'they look bluish', 1.5) || on(t, 'bluish', 1.5);
  c.globalAlpha = k;
  framed(T.berriesColor, W / 2, H / 2, W + 80, H + 80, 1.02 + 0.02 * t, 0.5, 0.45);
  c.globalAlpha = 1;
  topScrim();
  caption('“blueberries”, a few millimetres each · Microscopic Imager, NASA/JPL/Cornell/USGS', t, 670, 1 - k);
  caption('in colour: bluish spherules on rusty soil, 3 cm view near Fram crater · NASA/JPL-Caltech', t, 670, k);
  label('hematite-rich', 1180, 120, on(t, 'rich in hematite', 1), 24, ink, 'right');
};
function concretions(t: number, g: number) {
  dusk(g, 0.3);
  // Cross-section of layered rock; groundwater seeps through, spheres grow in place.
  const top = 200,
    bot = 560;
  for (let i = 0; i < 9; i++) {
    const y = top + i * 40;
    c.fillStyle = i % 2 ? '#63374a' : '#873f40';
    c.fillRect(120, y, 1040, 40);
  }
  const wet = on(t, 'soaked with groundwater', 3) || ease(t, 6, 10);
  c.fillStyle = `rgba(109,95,196,${0.35 * wet})`;
  c.fillRect(120, top + (bot - top) * (1 - wet), 1040, (bot - top) * wet);
  const grow = ease(t, 2, 12);
  for (let i = 0; i < 46; i++) {
    const x = 150 + hash(i) * 980,
      y = top + 20 + hash(i + 1) * (bot - top - 40);
    const r = 5 + 12 * grow * (0.4 + 0.6 * hash(i + 2));
    sphere(x, y, r, ['#e9e2d6', '#a99cf0', '#3b3c9a', '#1e1f55']);
  }
  label('spread evenly through the layers', 640, 140, on(t, 'spread evenly', 1), 24, ink, 'center');
  label('grown in place, inside wet rock', 640, 620, on(t, 'grown in place', 1), 22, coral, 'center');
  label('schematic cross-section', 1160, 590, 1, 14, muted, 'right');
}

// ── 07 A wet and salty past ───────────────────────────────────────────────
const elcapPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.elcap, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.02 * t, 0.55, 0.45);
  topScrim(280);
  caption('“El Capitan” outcrop, Eagle crater · Pancam, NASA/JPL/Cornell', t);
  label('sulphate salts', 1180, 120, on(t, 'sulfate salts', 1), 24, ink, 'right');
  label('jarosite: forms in acidic water', 1180, 160, on(t, 'jarosite', 1), 24, '#ffd9c9', 'right');
};
function crossBed(t: number, g: number) {
  dusk(g, 0.3);
  // Ripples migrating with a current leave inclined laminae: cross-bedding.
  const y0 = 520;
  const flow = t * 30;
  for (let layer = 0; layer < 6; layer++) {
    const base = y0 - layer * 36;
    const k = ease(t, layer * 1.2, layer * 1.2 + 2);
    if (k <= 0) continue;
    for (let j = 0; j < 7; j++) {
      const xx = 140 + j * 150 + (layer % 2) * 60;
      for (let q = 0; q < 6; q++) {
        const yy = base - q * 5;
        line([[xx + q * 12, yy], [xx + 70 + q * 12, yy - 30]], `rgba(255,217,201,${0.75 * k})`, 2);
      }
      line([[xx, base], [xx + 140, base]], `rgba(201,185,221,${0.5 * k})`, 1);
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = ((i * 220 + flow * 3) % 1400) - 60;
    arrow(x, 210, x + 60, 210, '#a99cf099', 2);
  }
  label('flowing water', 640, 170, ease(t, 0.5, 1.5), 22, lilac, 'center');
  label('ripples and cross-bedding', 640, 620, on(t, 'crossbedding', 1) || ease(t, 2, 3), 22, ink, 'center');
  label('announced 2 March 2004', 1180, 120, on(t, 'in march', 1), 22, ink, 'right');
  label('schematic', 1180, 660, 1, 14, muted, 'right');
}

// ── 08 Into Endurance ─────────────────────────────────────────────────────
function traverseView(t: number, fx: number, fy: number, zoom: number, labels: [string, number, number, string][]) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = zoom * (1 + 0.006 * t);
  framed(P.traverse, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  for (const [s, px, py, ph] of labels) {
    const [x, y] = framedPoint(P.traverse, W / 2, H / 2, W + 80, H + 80, z, fx, fy, px, py);
    const a = ph ? on(t, ph, 1) : ease(t, 0.5, 1.5);
    lensGlow(x, y, 16, '#ffd9c9', 0.7 * a);
    if (s) label(s, x + 18, y + 6, a, 20, ink);
  }
  bottomShade();
}
const toEndurance = (t: number) => {
  traverseView(t, 0.16, 0.06, 3.0, [['', 0.148, 0.049, ''], ['', 0.165, 0.051, 'endurance']]);
  caption('Opportunity’s route · HiRISE/CTX base map, NASA/JPL-Caltech/MSSS/UArizona', t);
};
const burnsPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.burns, W / 2, H / 2, W + 80, H + 80, 1.25 + 0.012 * t, mix(0.3, 0.7, ease(t, 0, 16)), 0.4);
  caption('Burns Cliff, inside Endurance crater, 2004 · Pancam, NASA/JPL/Cornell', t);
};
function strata(t: number, g: number) {
  dusk(g, 0.3);
  const kinds: [string, string][] = [
    ['sand', '#873f40'],
    ['salt', '#c46d65'],
    ['water', '#3b3c9a'],
    ['drying out', '#63374a'],
  ];
  for (let i = 0; i < 12; i++) {
    const [name, col] = kinds[i % 4];
    const y = 600 - i * 38;
    const a = ease(t, 0.3 + i * 0.6, 1 + i * 0.6);
    c.globalAlpha = a;
    c.fillStyle = col;
    c.fillRect(300, y - 34, 680, 34);
    c.globalAlpha = 1;
    if (i < 4) label(name, 1000, y - 10, a, 18, muted);
  }
  arrow(260, 600, 260, 160, '#c9b9dd88', 2);
  label('older → younger', 240, 380, ease(t, 1, 2), 16, muted, 'right');
  label('again and again', 640, 100, on(t, 'again and again', 1), 26, ink, 'center', 'title');
}

// ── 09 Stuck in Purgatory ─────────────────────────────────────────────────
const purgatoryPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.purgatory, 820, 360, 760, 760, 1.5 + 0.02 * t, mix(0.42, 0.58, ease(t, 0, 10)), mix(0.32, 0.9, ease(t, 0, 10)));
  label('Purgatory', 110, 280, ease(t, 0.5, 1.5), 48, ink, 'left', 'title');
  label('26 April – 4 June 2005', 112, 330, on(t, 'named the ripple', 1), 22, ink);
  label('looking back at the deep ruts', 112, 370, ease(t, 1.5, 2.5), 18, muted);
  label('Navcam · NASA/JPL', 112, 640, 1, 16, muted);
};
function stuckWheel(t: number, g: number) {
  plain(g, 360);
  const back = ease(t, 2, 18);
  const cm = Math.round(back * 600);
  const wx = 700 - back * 260,
    wy = mix(420, 470, back);
  c.fillStyle = '#1a1226';
  c.beginPath();
  c.arc(wx, wy, 60, 0, tau);
  c.fill();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * tau - back * 9;
    line([[wx + 50 * Math.cos(a), wy + 50 * Math.sin(a)], [wx + 62 * Math.cos(a), wy + 62 * Math.sin(a)]], '#c9b9dd', 3);
  }
  // A cut-away of the ripple with the wheel sunk to its hub, inching back.
  c.fillStyle = grad(0, 380, 0, 300, ['#c46d65', '#873f40', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, 560);
  c.bezierCurveTo(300, 560, 500, 380, 700, 380);
  c.bezierCurveTo(900, 380, 1000, 560, 1320, 560);
  c.lineTo(1320, H + 40);
  c.lineTo(-40, H + 40);
  c.fill();
  label('a few centimetres at a time', 640, 140, on(t, 'a few centimeters', 1), 24, ink, 'center');
  label('test rover in a sandbox on Earth', 640, 180, on(t, 'test rover', 1), 20, muted, 'center');
  label(`backed out ${cm} cm`, 1180, 660, ease(t, 2, 3), 18, muted, 'right');
  label('schematic', 100, 660, 1, 14, muted);
}

// ── 10 The edge of Victoria ───────────────────────────────────────────────
const toVictoria = (t: number) => {
  traverseView(t, 0.17, 0.14, 2.4, [['', 0.165, 0.051, ''], ['', 0.181, 0.22, 'victoria']]);
  caption('21 months of driving south', t);
};
const capeVerdePhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.capeVerde, W / 2, H / 2, W + 80, H + 80, 1.12 + 0.012 * t, mix(0.35, 0.65, ease(t, 0, 14)), 0.45);
  topScrim();
  caption('Victoria crater from Cape Verde · NASA/JPL-Caltech/Cornell', t);
  label('≈ 800 m across', 1180, 110, ease(t, 1, 2), 26, lime, 'right');
};
function victoriaOrbit(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.1 + 0.9 * ease(t, 1, 10),
    fx = 0.42,
    fy = 0.29;
  framed(P.victoria, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const [x, y] = framedPoint(P.victoria, W / 2, H / 2, W + 80, H + 80, z, fx, fy, 0.416, 0.285);
  ring(x, y, 26 + 10 * z, on(t, 'tiny shape', 1) || ease(t, 3, 4));
  label('Opportunity', x + 40 + 10 * z, y - 20, on(t, 'tiny shape', 1) || ease(t, 3, 4), 22, ink);
  caption('Opportunity on the rim of Victoria, October 2006 · HiRISE, NASA/JPL/UArizona', t);
}

// ── 11 The first storm ────────────────────────────────────────────────────
const tau07Photo = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.tau07, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.01 * t, mix(0.2, 0.8, ease(t, 0.5, 10)), 0.45);
  caption('the sky darkening day by day, July 2007 · Pancam, NASA/JPL-Caltech/Cornell', t);
};
function powerDrop(t: number, g: number) {
  dusk(g, 0.4);
  const base = 560;
  const a = ease(t, 0.3, 1.5);
  const b = on(t, 'fell to around', 1.5);
  const h1 = 380 * a,
    h2 = (380 * 128) / 840;
  c.fillStyle = grad(0, base - h1, 0, h1, ['#ffd9c9', '#c46d65']);
  c.fillRect(340, base - h1, 180, h1);
  c.fillStyle = grad(0, base - h2, 0, h2, ['#a99cf0', '#3b3c9a']);
  c.globalAlpha = b;
  c.fillRect(760, base - h2, 180, h2);
  c.globalAlpha = 1;
  label('≈ 840 Wh / day', 430, base - h1 - 20, a, 26, lime, 'center');
  label('2004', 430, base + 40, a, 20, muted, 'center');
  label('≈ 128 Wh / day', 850, base - h2 - 20, b, 26, lime, 'center');
  label('July 2007', 850, base + 40, b, 20, muted, 'center');
  label('switched off everything it could', 640, 120, on(t, 'switched off', 1), 24, ink, 'center');
  line([[260, base], [1020, base]], '#c9b9dd88', 1.5);
}

// ── 12 Cleaned by the wind ────────────────────────────────────────────────
function sawtooth(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 160,
    x1 = 1120,
    y0 = 160,
    y1 = 520;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  label('solar power', x0 - 8, y0 - 16, 1, 18, muted);
  label('years →', x1, y1 + 30, 1, 18, muted, 'right');
  const f = (u: number) => {
    // Slow dusty decline; sudden cleanings at a few moments.
    const cleans = [0.18, 0.37, 0.55, 0.71, 0.88];
    let last = 0;
    for (const cl of cleans) if (u >= cl) last = cl;
    return 0.9 - 2.6 * (u - last) + 0.05 * Math.sin(u * 60);
  };
  const k = ease(t, 0.5, 14);
  const pts = path((u) => [mix(x0, x1, u * k), mix(y1, y0, lim(f(u * k), 0.15, 1))], 400);
  line(pts, coral, 2.4);
  const c1 = on(t, 'gusts swept', 1);
  label('gusts clear the panels', 640, 120, c1, 22, ink, 'center');
  label('dust settles', 640, 600, on(t, 'dust settled', 1), 22, muted, 'center');
  label('schematic', 1120, 660, 1, 14, muted, 'right');
}
function selfies(t: number, g: number) {
  dusk(g, 0.4);
  const b = on(t, 'it did it again', 1.2);
  framed(T.selfieDusty, mix(640, 340, b), 360, 560, 520, 1.05 + 0.01 * t, 0.5, 0.45);
  label('January 2014', mix(640, 340, b), 660, ease(t, 0.5, 1.5), 20, ink, 'center');
  c.globalAlpha = b;
  framed(T.selfieClean, 940, 360, 560, 520, 1.05 + 0.01 * t, 0.5, 0.45);
  label('March 2014', 940, 660, b, 20, ink, 'center');
  c.globalAlpha = 1;
  label('self-portraits in true colour · Pancam, NASA/JPL-Caltech/Cornell/ASU', 1200, 100, ease(t, 1, 2), 14, muted, 'right');
}

// ── 13 A crater on the horizon ────────────────────────────────────────────
function toEndeavour(t: number) {
  // The final traverse map, opening out from Victoria to the whole route.
  const z = mix(2.2, 1.06, ease(t, 0.5, 10));
  traverseView(t, mix(0.17, 0.5, ease(t, 0.5, 10)), mix(0.25, 0.5, ease(t, 0.5, 10)), z, [
    ['', 0.181, 0.22, ''],
    ['22 km across', 0.6, 0.6, 'endeavour crater'],
  ]);
  label('≈ 21 km by the rover’s route', 1180, 120, on(t, 'along the route', 1), 22, lime, 'right');
  label('three years', 1180, 160, on(t, 'it took three years', 1), 22, ink, 'right');
  caption('Opportunity’s final traverse map · NASA/JPL-Caltech/MSSS/UArizona', t);
}
const endeavourPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.endeavour, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.02 * t, 0.5, 0.55);
  bottomShade(240);
  label('rim reached 9 August 2011', 1180, 566, on(t, 'opportunity reached the rim', 1) || ease(t, 1, 2), 28, ink, 'right', 'title');
  label('Spirit Point, after its silent twin', 1180, 602, on(t, 'spirit point', 1), 20, ink, 'right');
  caption('Opportunity’s shadow on Endeavour’s rim, July 2012 · Navcam, NASA/JPL-Caltech', t);
};

// ── 14 A vein of gypsum ───────────────────────────────────────────────────
const homestakePhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.homestake, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.02 * t, 0.45, 0.4);
  topScrim();
  label('Homestake', 1180, 110, on(t, 'homestake', 1), 30, ink, 'right', 'title');
  label('calcium + sulphur: almost certainly gypsum', 1180, 150, on(t, 'calcium', 1), 20, ink, 'right');
  caption('a thumb-wide vein · Microscopic Imager, NASA/JPL-Caltech/Cornell/USGS', t);
};
function veinDiagram(t: number, g: number) {
  dusk(g, 0.3);
  c.fillStyle = grad(0, 160, 0, 460, ['#873f40', '#63374a', '#2e1d2d']);
  c.fillRect(100, 160, 1080, 460);
  // A crack across the block; water seeps along it and leaves a bright filling.
  const crack = path((u) => [mix(140, 1140, u), 390 + 40 * Math.sin(u * 7) + 16 * Math.sin(u * 23)], 140);
  const wet = ease(t, 0.5, 5),
    fill = on(t, 'left its minerals', 3) || ease(t, 6, 10);
  line(crack, '#07061a', 10);
  line(crack.slice(0, 1 + Math.floor(139 * wet)), '#6d5fc4', 6);
  line(crack.slice(0, 1 + Math.floor(139 * fill)), '#fff4ea', 8);
  for (let i = 0; i < 8; i++) {
    const u = ((t * 0.08 + i / 8) % 1) * wet;
    const [x, y] = crack[Math.floor(u * 139)];
    lensGlow(x, y, 12, '#a99cf0', 0.7);
  }
  label('water moving underground, through a crack', 640, 120, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('minerals left behind: a single bright line', 640, 670, fill, 22, ink, 'center');
  label('schematic', 1170, 600, 1, 14, muted, 'right');
}

// ── 15 Gentler water ──────────────────────────────────────────────────────
const esperancePhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.esperance, 820, 360, 760, 760, 1.04 + 0.02 * t, 0.55, 0.5);
  label('Esperance', 110, 280, ease(t, 0.5, 1.5), 48, ink, 'left', 'title');
  label('2013 · surface ground away', 112, 330, ease(t, 1, 2), 20, muted);
  label('clay minerals', 112, 400, on(t, 'clay minerals', 1), 24, ink);
  label('water much closer to neutral', 112, 440, on(t, 'closer to neutral', 1), 22, coral);
  label('Microscopic Imager · NASA/JPL-Caltech/Cornell/USGS', 112, 640, 1, 14, muted);
};
function phScale(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 180,
    x1 = 1100,
    y = 380;
  const bar = c.createLinearGradient(x0, 0, x1, 0);
  bar.addColorStop(0, '#c46d65');
  bar.addColorStop(0.5, '#e9e2d6');
  bar.addColorStop(1, '#6d5fc4');
  c.fillStyle = bar;
  c.fillRect(x0, y - 14, x1 - x0, 28);
  label('acidic', x0, y + 56, 1, 20, muted);
  label('neutral', (x0 + x1) / 2, y + 56, 1, 20, muted, 'center');
  label('alkaline', x1, y + 56, 1, 20, muted, 'right');
  const a = ease(t, 0.5, 1.5),
    b = on(t, 'much kinder', 1.2) || ease(t, 5, 6);
  const xa = mix(x0, x1, 0.18),
    xb = mix(x0, x1, 0.5);
  arrow(xa, y - 110, xa, y - 22, '#ffd9c9', 2.4);
  label('brines of the plains, 2004', xa, y - 124, a, 20, ink, 'center');
  c.globalAlpha = b;
  arrow(xb, y - 110, xb, y - 22, '#ffffff', 2.4);
  c.globalAlpha = 1;
  label('Esperance, 2013', xb, y - 124, b, 20, ink, 'center');
  label('positions schematic', 1100, 660, 1, 14, muted, 'right');
  label('hard on the chemistry of life', 640, 560, on(t, 'hard on the chemistry', 1), 22, coral, 'center');
}

// ── 17 The first marathon on another world ────────────────────────────────
function odometer(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 140,
    x1 = 1140,
    y = 400;
  const km = (v: number) => mix(x0, x1, v / 46);
  line([[x0, y], [x1, y]], '#c9b9dd88', 2);
  for (let v = 0; v <= 45; v += 5) {
    line([[km(v), y - 8], [km(v), y + 8]], '#c9b9dd', 1.5);
    label(String(v), km(v), y + 36, 1, 16, muted, 'center');
  }
  label('km driven', x1, y + 66, 1, 16, muted, 'right');
  const v = mix(30, 42.195, ease(t, 0.5, 14));
  const luna = on(t, 'lunokhod', 1);
  line([[km(39), y - 90], [km(39), y]], '#a99cf0', 1.5);
  label('Lunokhod 2 (Moon, 1973) ≈ 39 km', km(39) - 8, y - 100, luna, 18, lilac, 'right');
  const mar = on(t, 'the length of a marathon', 1);
  line([[km(42.195), y - 160], [km(42.195), y]], lime, 1.5);
  label('marathon 42.195 km · 24 March 2015', km(42.195), y - 170, mar, 20, lime, 'right');
  rover(km(v), y - 12, 0.55);
  label(`${v.toFixed(1)} km`, km(v), y + 110, 1, 22, lime, 'center');
  label('eleven years', 640, 620, on(t, 'it had taken', 1), 22, ink, 'center');
  label('rover and scale schematic', 1140, 670, 1, 14, muted, 'right');
}
const marathonPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.marathon, W / 2, H / 2, W + 80, H + 80, 1.15 + 0.015 * t, 0.5, 0.3);
  caption('above Marathon Valley, March 2015 · Navcam, NASA/JPL-Caltech', t);
};

// ── 18 Growing old ────────────────────────────────────────────────────────
function aging(t: number, g: number) {
  plain(g, 430);
  // A large schematic rover; each failing part lights up as it is named.
  const S = 2.6, X = 600, Y = 560;
  rover(X, Y, S, 0, 0.35);
  const at = (px: number, py: number) => [X + px * S, Y + py * S] as [number, number];
  // robotic arm folded at the front, its shoulder joint stiff
  const a1 = on(t, 'stiff shoulder', 1);
  const wob = a1 * 0.06 * Math.sin(t * 2.2);
  const [sx, sy] = at(46, -34);
  const ex = sx + 70 * Math.cos(0.5 + wob), ey = sy + 70 * Math.sin(0.5 + wob);
  line([[sx, sy], [ex, ey], [ex + 46, ey - 30]], '#c9b9dd', 6);
  ring(sx, sy, 22, a1, coral);
  label('stiff shoulder joint', sx + 40, sy - 70, a1, 24, ink);
  // front wheels that no longer steer
  const a2 = on(t, 'front wheels', 1);
  const [wx, wy] = at(46, 0);
  ring(wx, wy, 44, a2, coral);
  label('front wheels: steering stuck', wx, wy + 80, a2, 24, ink, 'center');
  // failing flash memory: bits blink out
  const a3 = on(t, 'flash memory', 1);
  const [mx, my] = at(-20, -32);
  for (let i = 0; i < 12; i++) {
    const on1 = hash(i * 7 + Math.floor(t * 3)) > 0.35 * a3;
    c.fillStyle = on1 ? `rgba(255,217,201,${0.25 + 0.6 * a3})` : 'rgba(13,10,30,0.9)';
    c.fillRect(mx - 48 + (i % 6) * 16, my - 14 + Math.floor(i / 6) * 14, 12, 10);
  }
  label('flash memory: “amnesia”', mx - 150, my + 6, a3, 24, ink, 'right');
  line([[mx - 52, my - 4], [mx - 140, my - 2]], `rgba(201,185,221,${0.6 * a3})`, 1.5);
  // the workaround: data sent home before sleep
  const a4 = on(t, 'send its data home', 1);
  const [ax, ay] = at(30, -104);
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.5 + i / 4) % 1);
    lensGlow(ax + 60 * u, ay - 260 * u, 14, '#ffd9c9', a4 * (1 - u));
  }
  label('send the data home before sleep', 1180, 140, a4, 24, '#ffd9c9', 'right');
  framed(P.selfieClean, 230, 230, 240, 240, 1.05, 0.5, 0.45);
  label('the real rover, 2014 · NASA/JPL-Caltech/Cornell/ASU', 110, 376, 1, 14, muted);
  label('schematic', 110, 680, 1, 14, muted);
}

// ── 19 Perseverance Valley ────────────────────────────────────────────────
const percValleyPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.percValley, W / 2, H / 2, W + 80, H + 80, 1.3 + 0.01 * t, mix(0.45, 0.8, ease(t, 0, 14)), 0.5);
  caption('above Perseverance Valley, June 2017 · NASA/JPL-Caltech/Cornell/ASU', t);
};
function carvers(t: number, g: number) {
  dusk(g, 0.3);
  // Three candidate processes, each a small schematic panel.
  const panels: [string, string][] = [
    ['flowing water', 'flowing water'],
    ['wind', 'wind'],
    ['debris sliding downhill', 'debris'],
  ];
  panels.forEach(([s, ph], i) => {
    const cx = 260 + i * 380,
      a = on(t, ph, 1);
    c.globalAlpha = a;
    c.fillStyle = grad(cx - 150, 220, 0, 260, ['#63374a', '#2e1d2d']);
    c.fillRect(cx - 150, 220, 300, 260);
    // slope
    c.fillStyle = '#873f40';
    c.beginPath();
    c.moveTo(cx - 150, 260);
    c.lineTo(cx + 150, 430);
    c.lineTo(cx + 150, 480);
    c.lineTo(cx - 150, 480);
    c.fill();
    for (let k = 0; k < 5; k++) {
      const u = (t * 0.15 + k / 5) % 1;
      const x = cx - 140 + 280 * u,
        y = 262 + 168 * u;
      if (i === 0) lensGlow(x, y - 4, 10, '#a99cf0', 0.9);
      if (i === 1) arrow(x - 40, y - 70, x, y - 70, '#e9e2d6aa', 2);
      if (i === 2) sphere(x, y - 8, 6 + 3 * hash(k), ['#ffd9c9', '#c46d65', '#2e1d2d']);
    }
    c.globalAlpha = 1;
    label(s, cx, 530, a, 22, ink, 'center');
  });
  label('what carved the valley?', 640, 140, ease(t, 0.5, 1.5), 28, ink, 'center', 'title');
  label('schematic', 1180, 660, 1, 14, muted, 'right');
}
function winterSlope(t: number, g: number) {
  plain(g, 420);
  // A slope tilted toward a low winter Sun: more light on the panels.
  c.fillStyle = grad(0, 300, 0, 300, ['#873f40', '#2e1d2d']);
  c.beginPath();
  c.moveTo(-40, 640);
  c.lineTo(1320, 360);
  c.lineTo(1320, H + 40);
  c.lineTo(-40, H + 40);
  c.fill();
  const sunY = 300 - 40 * Math.sin(t * 0.1);
  lensGlow(140, sunY, 120, '#ffe1cf', 0.7);
  sphere(140, sunY, 22, ['#fff4ea', '#ffe1cf', '#c46d65', '#63374a']);
  const ang = Math.atan2(-280, 1360);
  rover(720, 510 - 2, 1.1, ang);
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.2 + i / 6) % 1);
    arrow(mix(170, 660, u), mix(sunY + 10, 440, u), mix(170, 660, u) + 30, mix(sunY + 10, 440, u) + 6, '#ffe1cf99', 2);
  }
  const q = on(t, 'never finished', 1);
  label('winter on a slope tilted toward the Sun', 640, 120, (on(t, 'martian winter', 1) || ease(t, 0.5, 1.5)) * (1 - q), 22, ink, 'center');
  label('water, wind or sliding debris?', 640, 120, q, 26, ink, 'center', 'title');
  label('the valley’s origin: left unanswered', 640, 160, on(t, 'left unanswered', 1), 20, '#ffd9c9', 'center');
  label('schematic', 1180, 680, 1, 14, muted, 'right');
}

// ── 20 A storm that covered a planet ──────────────────────────────────────
const marciPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.marci, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.03 * t, 0.5, 0.5);
  caption('the dust storm, 6 June 2018 · MRO MARCI global map, NASA/JPL-Caltech/MSSS', t);
};
function feedback(t: number, g: number) {
  dusk(g, 0.5);
  c.globalAlpha = 0.25;
  framed(P.marci, W / 2, H / 2, W + 80, H + 80, 1.2 + 0.01 * t, 0.5, 0.5);
  c.globalAlpha = 1;
  const cx = 640,
    cy = 370,
    r = 250;
  const steps = ['sunlight warms the dust', 'warmed air rises', 'stronger winds', 'more dust lifted'];
  const ph = ['sunlight warms', 'air rises', 'stronger winds', 'more dust'];
  steps.forEach((s, i) => {
    const a = -Math.PI / 2 + (i / 4) * tau,
      k = on(t, ph[i], 1);
    const x = cx + r * Math.cos(a),
      y = cy + r * Math.sin(a);
    lensGlow(x, y, 50, '#c46d65', 0.5 * k);
    label(s, x, y + 8, k, 22, ink, 'center');
    const a2 = a + tau / 4;
    c.globalAlpha = k;
    const arc = path((u) => [cx + (r - 10) * Math.cos(mix(a + 0.35, a2 - 0.35, u)), cy + (r - 10) * Math.sin(mix(a + 0.35, a2 - 0.35, u))], 30);
    line(arc, '#ffd9c9aa', 2);
    c.globalAlpha = 1;
  });
  for (let i = 0; i < 160; i++) {
    const u = (hash(i) + t * 0.02 * (0.5 + hash(i + 1))) % 1;
    const a = u * tau,
      rr = r + 60 + 90 * hash(i + 2);
    c.globalAlpha = 0.3 * ease(t, 1, 8);
    dot(cx + rr * Math.cos(a), cy + rr * 0.8 * Math.sin(a), 1.6, '#c46d65');
  }
  c.globalAlpha = 1;
  label('a feedback loop', 640, 390, ease(t, 0.5, 1.5), 26, coral, 'center', 'title');
}
const tauSimPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.tauSim, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.01 * t, mix(0.15, 0.85, ease(t, 0.3, 9)), 0.4);
  caption('SIMULATED view: the Sun at tau 1 to 11 · NASA/JPL-Caltech/TAMU', t);
};

// ── 21 Tau ten point eight ────────────────────────────────────────────────
function tauScale(t: number, g: number) {
  dusk(g, 0.2);
  const x0 = 160,
    x1 = 1120,
    y = 470;
  const X = (v: number) => mix(x0, x1, v / 11);
  const bar = c.createLinearGradient(x0, 0, x1, 0);
  bar.addColorStop(0, '#ffd9c9');
  bar.addColorStop(0.4, '#873f40');
  bar.addColorStop(1, '#07061a');
  c.fillStyle = bar;
  c.fillRect(x0, y - 10, x1 - x0, 20);
  for (let v = 0; v <= 11; v++) label(String(v), X(v), y + 40, 1, 16, muted, 'center');
  label('tau (sky opacity)', x1, y + 70, 1, 16, muted, 'right');
  // The Sun as seen through each tau, dimming as e^(−tau).
  const cur = 0.5 + 5 * on(t, 'nearly ended the mission', 2) + 5.3 * on(t, 'tau was about', 2);
  const vis = Math.exp(-cur * 0.55);
  lensGlow(640, 220, 160 * vis + 10, '#ffe1cf', 0.2 + 0.7 * vis);
  sphere(640, 220, 14 + 30 * vis, ['#fff4ea', '#ffe1cf', '#c46d65', '#2e1d2d']);
  const marks: [number, string, string, string][] = [
    [0.7, 'clear day < 1', 'less than one', ink],
    [5.5, '2007 storm > 5.5', 'nearly ended the mission', lime],
    [10.8, '10 June 2018 ≈ 10.8', 'tau was about', lime],
  ];
  marks.forEach(([v, s, ph, col], i) => {
    const a = on(t, ph, 1);
    c.globalAlpha = a;
    line([[X(v), y - 60 - i * 30], [X(v), y - 12]], col, 1.5);
    c.globalAlpha = 1;
    label(s, X(v), y - 70 - i * 30, a, 20, col, v > 9 ? 'right' : 'center');
  });
  label('measured by photographing the Sun', 640, 120, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('schematic Sun', 1120, 660, 1, 14, muted, 'right');
}
function lastSunPhoto(t: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.08 + 0.02 * t;
  framed(P.lastSun, W / 2, 340, W + 80, 600, z, 0.5, 0.45);
  for (const fx of [0.2625, 0.7175]) {
    const [x, y] = framedPoint(P.lastSun, W / 2, 340, W + 80, 600, z, 0.5, 0.45, fx, 0.445);
    ring(x, y, 30, ease(t, 2, 3), coral);
  }
  label('the last two images Opportunity took · the Sun, a ghostly dot', 640, 110, ease(t, 0.5, 1.5), 22, ink, 'center');
  label('≈ 22 Wh that day', 1200, 600, on(t, 'watthours', 1) || on(t, 'watt hours', 1), 26, lime, 'right');
  label('Pancam thumbnails, enlarged · NASA/JPL-Caltech/Cornell/ASU', 80, 636, ease(t, 1.15, 1.9), 14, muted);
}

// ── 22 The last transmission ──────────────────────────────────────────────
function relay(t: number, g: number) {
  night(g);
  globe('mars', 240, 520, 150, { lon: 1.2 + g * 0.01, light: [-0.3, -0.5, 0.6] });
  c.fillStyle = 'rgba(99,55,74,0.45)';
  c.beginPath();
  c.arc(240, 520, 152, 0, tau);
  c.fill();
  globe('earth', 1080, 170, 40, { lon: g * 0.2 });
  const mro = [560, 260];
  lensGlow(mro[0], mro[1], 14, '#ffffff', 0.7);
  dot(mro[0], mro[1], 3, '#ffffff');
  label('Mars Reconnaissance Orbiter', mro[0] + 16, mro[1] - 14, ease(t, 1, 2), 18, muted);
  const k1 = ease(t, 0.8, 4),
    k2 = ease(t, 4, 9);
  const up = path((u) => [mix(300, mro[0], u), mix(420, mro[1], u)], 30).slice(0, 1 + Math.floor(29 * k1));
  line(up, '#ffd9c9cc', 2);
  const home = path((u) => [mix(mro[0], 1080, u), mix(mro[1], 170, u)], 30).slice(0, 1 + Math.floor(29 * k2));
  line(home, '#ffd9c9cc', 2);
  label('received 10:05 a.m. PDT, 10 June 2018', 1180, 250, on(t, 'reached earth', 1), 22, lime, 'right');
  label('distances schematic', 1180, 670, 1, 14, muted, 'right');
}
const lastMsgPhoto = (t: number) => {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.lastMsg, 820, 360, 720, 720, 1.05 + 0.01 * t, 0.5, 0.3);
  label('the last data', 110, 280, ease(t, 0.5, 1.5), 44, ink, 'left', 'title');
  label('noisy and incomplete', 112, 330, ease(t, 1, 2), 22, muted);
  label('taken through the solar filter', 112, 370, ease(t, 1.5, 2.5), 20, muted);
  label('PIA22929 · NASA/JPL-Caltech/Cornell/ASU', 112, 640, 1, 14, muted);
};
function silence(t: number, g: number) {
  plain(g, 500, 1);
  c.fillStyle = `rgba(7,6,26,${0.5 + 0.35 * ease(t, 0, 8)})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  rover(640, 580, 1.2, 0, 0.9);
  label('waiting for the sky to clear', 640, 200, on(t, 'wait for the sky', 1), 24, ink, 'center');
  label('a long silence', 640, 250, on(t, 'long silence', 1), 22, muted, 'center');
}

// ── 23 More than a thousand calls ─────────────────────────────────────────
const hirisePhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.05 + 1.1 * ease(t, 1.5, 4.5);
  const fx = 0.3245, fy = 0.5335;
  framed(P.hirise18, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const [x, y] = framedPoint(P.hirise18, W / 2, H / 2, W + 80, H + 80, z, fx, fy, fx, fy);
  ring(x, y, 26 + 8 * ease(t, 1.5, 4.5), on(t, 'small blip', 0.8) || ease(t, 1.2, 2), lime);
  topScrim();
  caption('NASA’s marked frame, 20 Sept 2018 · HiRISE, NASA/JPL-Caltech/UArizona', t);
  label('Opportunity, a small blip', 1180, 110, on(t, 'small blip', 1) || ease(t, 1.5, 2.5), 22, ink, 'right');
};
function calls(t: number, g: number) {
  night(g);
  globe('earth', 180, 520, 70, { lon: g * 0.2 });
  globe('mars', 1100, 200, 60, { lon: 1.3 });
  // Pulses from Earth toward Mars; no pulse returns.
  for (let i = 0; i < 9; i++) {
    const u = ((t * 0.18 + i / 9) % 1);
    const x = mix(250, 1040, u),
      y = mix(480, 230, u);
    lensGlow(x, y, 26, '#ffd9c9', 0.8 * (1 - u));
    dot(x, y, 4, '#fff4ea');
  }
  const done = Math.min(on(t, 'a thousand commands', 0.4), 1) > 0.5 || ease(t, 0.5, 9.4) >= 1;
  const n = Math.round(999 * ease(t, 0.5, 8.8));
  label(done ? '1,000+ commands' : `${n} commands`, 640, 640, ease(t, 0.5, 1.5), 28, lime, 'center', 'title');
  label('never answered', 1100, 300, on(t, 'never answered', 1), 22, coral, 'center');
  label('schematic', 1180, 680, 1, 14, muted, 'right');
}

// ── 24 I'll be seeing you ─────────────────────────────────────────────────
function lastCommands(t: number) {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.globalAlpha = 0.45;
  framed(P.valley, W / 2, H / 2, W + 80, H + 80, 1.15 + 0.01 * t, 0.5, 0.4);
  c.globalAlpha = 1;
  c.fillStyle = '#07061a99';
  c.fillRect(-40, -40, W + 80, H + 80);
  label('12 February 2019', 640, 300, ease(t, 0.5, 1.5), 40, ink, 'center', 'title');
  label('the last commands', 640, 350, ease(t, 1, 2), 22, muted, 'center');
  label('“I’ll Be Seeing You” · Billie Holiday', 640, 430, on(t, 'played one more', 1), 26, blush, 'center', 'italic');
  label('no reply', 640, 500, on(t, 'no reply', 1), 22, coral, 'center');
}
function tally(t: number, g: number) {
  dusk(g, 0.4);
  const rows: [string, string, string][] = [
    ['90', 'Martian days planned', 'prime mission of'],
    ['5,111', 'Martian days of work', 'had worked for'],
    ['217,000+', 'images sent home', 'images'],
    ['45.16 km', 'driven', ''],
  ];
  rows.forEach(([v, s, ph], i) => {
    const a = ph ? on(t, ph, 1) || ease(t, 2 + i, 3 + i) : ease(t, 6, 7);
    label(v, 600, 220 + i * 100, a, 44, lime, 'right', 'title');
    label(s, 630, 210 + i * 100, a, 24, ink);
  });
  label('mission declared over · 13 February 2019', 640, 120, on(t, 'the next day', 1), 22, muted, 'center');
}

// ── 25 Its last walk ──────────────────────────────────────────────────────
function tour(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  // From its own tracks, back along the slope to the notch, then out to the rim.
  const u = 0.73 - 0.32 * on(t, 'the notch', 3) + 0.125 * on(t, 'beyond lies', 3);
  const { at } = panoView(u, 1.6, 0.05);
  const pts: [string, number, number, string][] = [
    ['its own wheel tracks', 0.733, 0.3, 'up the slope'],
    ['where it entered the valley', 0.41, 0.17, 'the notch'],
    ['the rim of Endeavour crater', 0.535, 0.16, 'beyond lies'],
  ];
  for (const [s, px, py, ph] of pts) {
    const [x, y] = at(px, py);
    const a = on(t, ph, 1);
    if (x < 60 || x > W - 60) continue;
    lensGlow(x, y, 18, '#ffd9c9', 0.6 * a);
    dot(x, y, 3 * a, '#fff4ea');
    label(s, x + 14, y - 14, a, 22, ink);
  }
  scrim(160);
  label('final panorama · NASA/JPL-Caltech/Cornell/ASU', 80, 676, ease(t, 1.15, 1.9), 14, muted);
}
const tabularPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.valley, W / 2, H / 2, W + 80, H + 80, 1.3 + 0.02 * t, 0.45, 0.75);
  caption('flat tabular rocks: the last surface feature it studied, early June 2018', t);
};
const panelPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = 1.15 + 0.02 * t;
  framed(P.panel, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5);
  const [x, y] = framedPoint(P.panel, W / 2, H / 2, W + 80, H + 80, z, 0.5, 0.5, 0.55, 0.65);
  ring(x, y, 60, ease(t, 1, 2), '#ffd9c9');
  caption('a corner of its own dusty solar panel · final panorama', t);
};

// ── 26 What it proved ─────────────────────────────────────────────────────
function proofs(t: number, g: number) {
  dusk(g, 0.3);
  const cards: [string, string, string][] = [
    ['berries', 'hematite, formed in water', 'hematite'],
    ['elcap', 'rock laid down by water and wind', 'layer after layer'],
    ['homestake', 'water moving underground', 'underground'],
    ['esperance', 'water gentle enough to suit life', 'gentle enough'],
  ];
  cards.forEach(([k, s, ph], i) => {
    const a = on(t, ph, 1);
    const cx = i % 2 ? 940 : 340,
      cy = i < 2 ? 230 : 480;
    c.globalAlpha = a;
    framed(P[k], cx, cy, 500, 200, 1.1 + 0.01 * t, 0.5, 0.5);
    c.globalAlpha = 1;
    label(s, cx, cy + 128, a, 20, ink, 'center');
  });
  label('what Opportunity showed', 640, 100, ease(t, 0.5, 1.5), 26, ink, 'center', 'title');
}
function siteChoice(t: number, g: number) {
  night(g);
  globe('mars', 640, 400, 240, { lon: 2.4 + g * 0.01, lat: 0.05, light: [-0.6, -0.3, 0.75] });
  const pins: [string, number, number, string][] = [
    ['Meridiani · Opportunity', 470, 380, 'minerals mapped'],
    ['Gale · Curiosity', 760, 470, 'curiosity'],
    ['Jezero · Perseverance', 620, 270, 'perseverance'],
  ];
  pins.forEach(([s, x, y, ph]) => {
    const a = on(t, ph, 1);
    lensGlow(x, y, 20, '#ffd9c9', 0.8 * a);
    dot(x, y, 4 * a, '#fff4ea');
    label(s, x + 16, y - 10, a, 20, ink);
  });
  label('minerals mapped from orbit pick the landing site', 640, 110, on(t, 'minerals mapped', 1), 22, ink, 'center');
  label('globe and site positions schematic', 1180, 680, 1, 14, muted, 'right');
}

// ── 27 The record falls ───────────────────────────────────────────────────
const percRecordPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.percRecord, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.02 * t, 0.5, 0.55);
  topScrim();
  label('11 October 2026', 1180, 110, ease(t, 0.5, 1.5), 30, ink, 'right', 'title');
  caption('Perseverance on the record-breaking sol · Navcam, NASA/JPL-Caltech', t);
};
function race(t: number, g: number) {
  dusk(g, 0.3);
  const x0 = 300,
    x1 = 1100;
  const rows: [string, number, number, string][] = [
    ['Opportunity', 45.16, 14.4, 'beating'],
    ['Perseverance', 45.22, 5.5, 'reached'],
  ];
  rows.forEach(([n, km, yrs, ph], i) => {
    const y = 260 + i * 150,
      a = on(t, ph, 1.5) || ease(t, 0.5 + i, 2 + i);
    c.fillStyle = grad(x0, 0, x1 - x0, 0, i ? ['#c46d65', '#ffd9c9'] : ['#6d5fc4', '#a99cf0']);
    c.fillRect(x0, y - 22, (x1 - x0) * a * (km / 45.22), 44);
    label(n, x0 - 20, y + 8, a, 24, ink, 'right');
    label(`${km.toFixed(2)} km`, x0 + (x1 - x0) * a * (km / 45.22) - 10, y + 8, a, 22, '#07061a', 'right');
    label(i ? '≈ 5½ years' : 'almost 15 years', x0, y + 52, on(t, 'instead of almost', 1) || ease(t, 6, 7), 20, lime);
  });
}
const percPathPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.percPath, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.02 * t, 0.5, 0.5);
  topScrim();
  bottomShade();
  caption('Perseverance’s route to 11 Oct 2026 · NASA/JPL-Caltech/UArizona', t);
  label('terrain judged by the rover itself', 1180, 110, on(t, 'judged the terrain', 1), 22, ink, 'right');
  label('Opportunity ≈ 5%  ·  Perseverance > 90%', 1180, 150, on(t, 'judged the terrain', 1), 22, lime, 'right');
};

// ── 28 A sample waiting on Mars ───────────────────────────────────────────
const tubePhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.tube, 820, 360, 600, 800, 1.04 + 0.02 * t, 0.5, 0.4);
  label('sealed in tubes', 110, 300, ease(t, 0.5, 1.5), 44, ink, 'left', 'title');
  label('a Perseverance sample tube, on Earth before launch', 112, 350, ease(t, 1, 2), 18, muted);
  label('NASA/JPL-Caltech', 112, 640, 1, 14, muted);
};
const leopardPhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.leopard, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.04 * t, 0.5, 0.5);
  topScrim();
  label('Cheyava Falls · July 2024', 1180, 110, ease(t, 0.5, 1.5), 28, ink, 'right', 'title');
  label('“leopard spots”', 1180, 150, on(t, 'leopard spots', 1), 22, ink, 'right');
  caption('pale spots ringed by dark minerals · Mastcam-Z, NASA/JPL-Caltech/MSSS', t);
};
function tubesPhoto(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  const z = mix(1.1, 2.6, ease(t, 0.5, 8));
  framed(P.tubes, W / 2, 330, W + 80, 600, z, 0.415, 0.5);
  scrim(260);
  topScrim();
  label('Sapphire Canyon', 640, 80 + 34, on(t, 'sapphire canyon', 1), 34, ink, 'center', 'title');
  label('potential biosignature · September 2025', 640, 560, on(t, 'potential biosignature', 1), 24, coral, 'center');
  label('may have formed without life', 640, 598, on(t, 'without life', 1), 20, muted, 'center');
  label('inside Perseverance’s sample tubes · NASA/JPL-Caltech', 80, 690, 1, 14, muted);
}

// ── 29 The question left behind ───────────────────────────────────────────
function sampleReturn(t: number, g: number) {
  night(g);
  globe('mars', 260, 420, 130, { lon: 2.4 + g * 0.01 });
  globe('earth', 1040, 300, 90, { lon: g * 0.2 });
  const k = ease(t, 0.5, 4);
  const arc = path((u) => [mix(380, 950, u), mix(400, 300, u) - 160 * Math.sin(u * Math.PI)], 80).slice(0, 1 + Math.floor(79 * k));
  c.setLineDash([8, 9]);
  line(arc, '#ffd9c988', 2);
  c.setLineDash([]);
  const x = on(t, 'canceled', 1);
  label('Mars Sample Return', 640, 150, ease(t, 0.5, 1.5), 30, ink, 'center', 'title');
  label('cancelled · 2026 federal budget', 640, 190, x, 22, coral, 'center');
  if (x > 0) {
    c.globalAlpha = x;
    line([[560, 230], [720, 290]], coral, 3);
    line([[720, 230], [560, 290]], coral, 3);
    c.globalAlpha = 1;
  }
  label('China: Tianwen-3, launch planned for 2028', 640, 620, on(t, 'china plans', 1), 22, ink, 'center');
  label('schematic', 1180, 680, 1, 14, muted, 'right');
}
const selfiePhoto = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.percSelfie, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.02 * t, 0.6, 0.45);
  topScrim();
  label('Will anyone carry that rock back to Earth?', 640, 120, on(t, 'will anyone', 1), 28, ink, 'center', 'title');
  caption('Perseverance beside Cheyava Falls, July 2024 · NASA/JPL-Caltech/MSSS', t);
};

// ── 30 Still in the valley ────────────────────────────────────────────────
const stillThere = (t: number) => {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.antenna, W / 2, H / 2, W + 80, H + 80, 1.15 + 0.015 * t, 0.62, 0.5);
  caption('Endeavour’s rim and its own tracks, from its last stop · final panorama', t);
};
const lastSunEnd = (t: number) => {
  c.fillStyle = '#07061a';
  c.fillRect(-40, -40, W + 80, H + 80);
  framed(P.lastSun, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.015 * t, 0.5, 0.45);
};
function panoEnd(t: number) {
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, W + 80, H + 80);
  panoView(0.32 + 0.008 * t, 1.1, 0.1);
  c.fillStyle = `rgba(13,10,30,${0.2 + 0.5 * ease(t, 8, 16)})`;
  c.fillRect(-40, -40, W + 80, H + 80);
  label('Opportunity · 2004 – 2018', 640, 640, ease(t, 1, 2.5), 24, ink, 'center', 'title');
}

function credits(t: number) {
  cover(P.valley, 1.2 + 0.01 * t, 0.5, 0.45);
  c.fillStyle = grad(0, 0, W * 0.8, 0, ['#0d0a1ef0', '#0d0a1eb8', '#0d0a1e50']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const rows = [
    'Pancam, Navcam, Microscopic Imager · NASA/JPL-Caltech/Cornell/ASU/USGS',
    'HiRISE, MARCI, traverse maps · NASA/JPL-Caltech/UArizona/MSSS',
    'Launch · NASA/KSC · Perseverance images · NASA/JPL-Caltech/MSSS',
    'PIA22521 is a NASA simulation · all diagrams are schematic',
    '“My battery is low…” is a journalist’s paraphrase, not a rover message',
  ];
  text('The Last Images From Opportunity', 80, 200, 44, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 82, 270 + i * 44, ease(t, 0.5 + i * 0.4, 1.2 + i * 0.4), 18));
  text('Mysteries of the Sky', 82, 530, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  darkSky,
  quoteCard,
  panoPan: (t) => panoPan(t),
  title: (t) => title(t),
  panoBuild,
  valleyPhoto,
  greyPhoto,
  launchPhoto,
  plans,
  bounce,
  eagleOrbit,
  eaglePhoto,
  fromOrbit,
  berriesPhoto,
  concretions,
  elcapPhoto,
  crossBed,
  toEndurance,
  burnsPhoto,
  strata,
  purgatoryPhoto,
  stuckWheel,
  toVictoria,
  capeVerdePhoto,
  victoriaOrbit: (t) => victoriaOrbit(t),
  tau07Photo,
  powerDrop,
  sawtooth,
  selfies,
  toEndeavour: (t) => toEndeavour(t),
  endeavourPhoto,
  homestakePhoto,
  veinDiagram,
  esperancePhoto,
  phScale,
  odometer,
  marathonPhoto,
  aging,
  clearing,
  coldSun,
  hematiteMap,
  percValleyPhoto,
  carvers,
  winterSlope,
  marciPhoto,
  feedback,
  tauSimPhoto,
  tauScale,
  lastSunPhoto: (t) => lastSunPhoto(t),
  relay,
  lastMsgPhoto,
  silence,
  hirisePhoto,
  calls,
  lastCommands: (t) => lastCommands(t),
  tally,
  tour: (t) => tour(t),
  tabularPhoto,
  panelPhoto,
  proofs,
  siteChoice,
  percRecordPhoto,
  race,
  percPathPhoto,
  tubePhoto,
  leopardPhoto,
  tubesPhoto: (t) => tubesPhoto(t),
  sampleReturn,
  selfiePhoto,
  stillThere,
  lastSunEnd,
  panoEnd: (t) => panoEnd(t),
  credits: (t) => credits(t),
};
void blush;
arriveByMosaic([
  'title', 'valleyPhoto', 'launchPhoto', 'eagleOrbit', 'berriesPhoto', 'elcapPhoto', 'burnsPhoto', 'purgatoryPhoto', 'capeVerdePhoto',
  'tau07Photo', 'endeavourPhoto', 'homestakePhoto', 'esperancePhoto', 'marathonPhoto', 'percValleyPhoto', 'marciPhoto',
  'lastSunPhoto', 'hirisePhoto', 'tour', 'percRecordPhoto', 'leopardPhoto', 'selfiePhoto', 'stillThere',
]);
cutTo(['darkSky', 'quoteCard', 'lastMsgPhoto']);
Object.assign(window, { opportunityFrame: episodeFrame(scenes) });
