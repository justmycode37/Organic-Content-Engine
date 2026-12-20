// "The First Close-Up of a Star in Another Galaxy Is Changing" (WOH G64). Real, palette-graded
// images: ESO (VLTI/GRAVITY, VISTA, ALMA, Paranal), NOIRLab/SMASH, NASA SDO, Hubble and Webb.
// The eso2417 illustration is shown as an artist's impression. The light curves are traced from
// public OGLE-III photometry; every other ladder, spectrum, orbit and map diagram is schematic.
import { c, W, H } from './stage.ts';
import { preparePlanets } from '../index.ts';
import { tau, ease, mix, clamp, ink, muted, lilac, coral, blush, load, setTimeline, episodeFrame, arriveByMosaic, cutTo, continuous, lockCamera, hud, cue as shotCue } from './aurora-core.ts';
import { path, dot } from './aurora-scenes.ts';
import { lime, hash, on, cue, dusk, sphere, framed, framedPoint, label as kitLabel, stars, scrim, grad, line, lensGlow, arrow, globe } from './sky-kit.ts';
import words from './woh-g64/words.json';
import ogle from './woh-g64/ogle.json';
import shotList from './woh-g64/shots.json';
import eggUrl from './woh-g64/egg.jpg';
import eggArtUrl from './woh-g64/eggArt.jpg';
import paranalEggUrl from './woh-g64/paranalEgg.jpg';
import paranalSkyUrl from './woh-g64/paranalSky.jpg';
import lmcVistaUrl from './woh-g64/lmcVista.jpg';
import vistaCropUrl from './woh-g64/vistaCrop.jpg';
import lmcSmashUrl from './woh-g64/lmcSmash.jpg';
import sunUrl from './woh-g64/sun.jpg';
import rdor1Url from './woh-g64/rdor1.jpg';
import rdor2Url from './woh-g64/rdor2.jpg';
import rdor3Url from './woh-g64/rdor3.jpg';
import betelAlmaUrl from './woh-g64/betelAlma.jpg';
import betelHubbleUrl from './woh-g64/betelHubble.jpg';
import vycmaUrl from './woh-g64/vycmaHst.jpg';
import sn87Url from './woh-g64/sn87.jpg';
import n11Url from './woh-g64/n11.jpg';
import almaMCUrl from './woh-g64/almaMC.jpg';
import ats4Url from './woh-g64/ats4.jpg';
import vltUrl from './woh-g64/vlt.jpg';
import salt9Url from './woh-g64/salt9.jpg';
import salt6Url from './woh-g64/salt6.jpg';
import ogleTelUrl from './woh-g64/ogletel.jpg';
import fieldFUrl from './woh-g64/fieldF.jpg';
import lmcMUrl from './woh-g64/lmcM.jpg';

setTimeline(words as [string, number][]);
const raw = {
  egg: load(eggUrl),
  eggArt: load(eggArtUrl),
  paranalEgg: load(paranalEggUrl),
  paranalSky: load(paranalSkyUrl),
  lmcVista: load(lmcVistaUrl),
  vistaCrop: load(vistaCropUrl),
  lmcSmash: load(lmcSmashUrl),
  sun: load(sunUrl),
  rdor1: load(rdor1Url),
  rdor2: load(rdor2Url),
  rdor3: load(rdor3Url),
  betelAlma: load(betelAlmaUrl),
  betelHubble: load(betelHubbleUrl),
  vycma: load(vycmaUrl),
  sn87: load(sn87Url),
  n11: load(n11Url),
  almaMC: load(almaMCUrl),
  ats4: load(ats4Url),
  vlt: load(vltUrl),
  salt9: load(salt9Url),
  salt6: load(salt6Url),
  ogleTel: load(ogleTelUrl),
  fieldF: load(fieldFUrl),
  lmcM: load(lmcMUrl),
};
const P: Record<string, HTMLCanvasElement> = {};
// Warm grade: night, plum, wine, brick, coral, cream. `keep` mixes back some of the photo's own
// colour where the story depends on it (the orange dust, the red Sun, the colour of a nebula).
const warmRamp = ['#040411', '#2e1d2d', '#63374a', '#873f40', '#c46d65', '#f3b9a2', '#fff1ea'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
function warmGrade(img: HTMLImageElement, lift = 1, keep = 0) {
  const g2 = document.createElement('canvas');
  g2.width = img.width;
  g2.height = img.height;
  const x = g2.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, g2.width, g2.height),
    p2 = d.data;
  for (let i = 0; i < p2.length; i += 4) {
    const lum = clamp((((0.3 * p2[i] + 0.55 * p2[i + 1] + 0.15 * p2[i + 2]) / 255) ** 0.85) * lift),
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
const looks: Record<string, [number, number]> = {
  egg: [1.0, 1],
  eggArt: [1.0, 0.85],
  paranalEgg: [1.15, 0.5],
  paranalSky: [1.15, 0.45],
  lmcVista: [1.1, 0.45],
  vistaCrop: [1.15, 0.45],
  lmcSmash: [1.1, 0.4],
  sun: [1.05, 0.65],
  rdor1: [1.1, 0.55],
  rdor2: [1.1, 0.55],
  rdor3: [1.1, 0.55],
  betelAlma: [1.05, 0.55],
  betelHubble: [1.0, 0.45],
  vycma: [1.15, 0.35],
  sn87: [1.05, 0.5],
  n11: [1.05, 0.5],
  almaMC: [1.1, 0.45],
  ats4: [1.05, 0.5],
  vlt: [1.1, 0.55],
  salt9: [1.05, 0.5],
  salt6: [1.05, 0.55],
  ogleTel: [1.05, 0.55],
  fieldF: [1.15, 0.5],
  lmcM: [1.15, 0.45],
};
Object.assign(window, {
  motionAssetsReady: Promise.all([...Object.values(raw).map((i) => i.decode()), preparePlanets(['moon', 'earth'])]).then(() => {
    for (const [k, img] of Object.entries(raw)) P[k] = warmGrade(img, looks[k][0], looks[k][1]);
  }),
});

// ── Text layer ────────────────────────────────────────────────────────────
// Every label is drawn after the shot, outside the camera and the alternate framings, at the
// point where the layout put it, so a push-in moves text but never scales or crops it; the kit
// then keeps it inside the 104 px margin. Text fades out before a mosaic arrives and waits for
// the tiles to settle on the way in. Nothing is smaller than 18 px.
/** eso2417b credit, shortened for on-screen captions (the full credit is in the end credits). */
const CRED_B_SHORT = 'ESO/DSS2/N. Risinger (skysurvey.org)/R. Gendler, ESO/M.-R. Cioni/VMC survey';
const shots = shotList as [number, string][];
const mosaicKeys = new Set<string>();
const base = (k: string) => k.split('~')[0];
/** Episode time at which a scene's first shot starts (for scenes that continue another's camera). */
const shotStart = (k: string) => (shots.find((s) => base(s[1]) === k) ?? [0])[0];
function textGate() {
  const g = shotCue.g;
  let i = 0;
  while (i + 1 < shots.length && shots[i + 1][0] <= g + 1e-3) i++;
  const [start, key] = shots[i] ?? [0, ''];
  // A reframing of the same picture (key~zoom) is not a new arrival: its text stays up.
  const sameImage = i > 0 && base(shots[i - 1][1]) === base(key);
  // Rendering the outgoing shot underneath an arriving mosaic: its text has already gone.
  if (!sameImage && shotCue.prev && shotCue.key === shotCue.prev && mosaicKeys.has(base(key))) return 0;
  let a = 1;
  if (!sameImage && mosaicKeys.has(base(key)) && i > 0) a *= ease(g - start, 1.0, 1.45);
  const next = shots[i + 1];
  if (next && mosaicKeys.has(base(next[1])) && base(next[1]) !== base(key)) a *= 1 - ease(g, next[0] - 0.5, next[0] - 0.12);
  return a;
}
/** Dark-on-paper text must not get the dark legibility halo. */
let halo = true;
function label(s: string, x: number, y: number, a: number, size = 22, color = muted, align: CanvasTextAlign = 'left', style: 'sans' | 'title' | 'italic' | 'caps' = 'sans') {
  a *= textGate();
  if (a <= 0.01) return;
  // Titles, captions and tags at the frame margins are HUD: framings never move them. Mid-frame annotations follow the world.
  const p = y <= 200 || y >= 556 ? new DOMPoint(x, y) : c.getTransform().transformPoint(new DOMPoint(x, y)),
    alpha = c.globalAlpha,
    glow = halo;
  size = Math.max(18, size);
  hud(() => {
    c.save();
    c.globalAlpha = alpha;
    // A soft dark halo keeps labels legible over bright spheres and glows.
    if (glow) {
      c.shadowColor = 'rgba(8,6,20,0.85)';
      c.shadowBlur = 7;
    }
    kitLabel(s, p.x, p.y, a, size, color, align, style);
    c.restore();
  });
}
const text = (s: string, x: number, y: number, size = 24, color = ink, align: CanvasTextAlign = 'left', style: 'sans' | 'title' | 'italic' | 'caps' = 'sans') =>
  label(s, x, y, 1, size, color, align, style);

// ── Shared pieces ─────────────────────────────────────────────────────────
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const night = '#0d0a1e',
  plum = '#2e1d2d',
  wine = '#63374a',
  brick = '#873f40',
  rust = '#c46d65',
  cream = '#fff1ea',
  paperInk = '#2a1d3a';
function fill(col = night) {
  c.fillStyle = col;
  c.fillRect(-40, -40, W + 80, H + 80);
}
function deep(g: number, warm = 0.35, n = 120) {
  dusk(g, warm);
  stars(g, n, 5, 1);
}
function cap(s: string, t: number, a = 1) {
  scrim();
  label(s, 104, 636, ease(t, 0.5, 1.5) * a, 18, muted);
}
/** The "schematic" stamp: top right, out of the way of the diagram and the captions. */
function tag(t: number, s = 'schematic', _x = 0, _y = 0) {
  label(s, W - 104, 112, ease(t, 0.5, 1.5), 18, muted, 'right', 'caps');
}
function artist(t: number) {
  label("artist's impression", W - 110, 120, ease(t, 0.2, 1), 18, blush, 'right', 'caps');
}
/** Shot time at which the phrase's last word has been said (start of the last word + ~0.4 s). */
function phraseEnd(phrase: string) {
  const s0 = cue(phrase);
  if (s0 >= 1e4) return s0;
  const last = phrase.trim().split(/\s+/).pop()!;
  return Math.max(s0, cue(last, s0)) + 0.4;
}
/** A measured number: lime while it is spoken, then ink. */
function num(s: string, x: number, y: number, t: number, phrase: string, size = 30, align: CanvasTextAlign = 'left', style: 'sans' | 'title' | 'italic' | 'caps' = 'title') {
  const a = on(t, phrase, 0.6);
  if (a <= 0.01) return;
  // Lime only while the number is being said: it turns back to ink as the last word ends.
  const hot = 1 - ease(t, phraseEnd(phrase), phraseEnd(phrase) + 0.3);
  label(s, x, y, a * (1 - hot), size, ink, align, style);
  label(s, x, y, a * hot, size, lime, align, style);
}
function ringAt(x: number, y: number, r: number, k: number, color = blush, w = 2.5, dash: number[] = []) {
  if (k <= 0.01) return;
  c.save();
  c.setLineDash(dash);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + tau * Math.min(1, k));
  c.stroke();
  c.restore();
}
function ellipse(cx: number, cy: number, a: number, b: number, rot: number, color: string, w = 1.5, dash: number[] = [], k = 1) {
  if (k <= 0.01) return;
  c.save();
  c.setLineDash(dash);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.ellipse(cx, cy, a, b, rot, 0, tau * Math.min(1, k));
  c.stroke();
  c.restore();
}
function hexMix(a: string, b: string, f: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a),
    B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(f)).toString(16).padStart(2, '0')).join('');
}
/** A photo shot that fills the frame and pushes in slowly; d* pans the focus over time. */
function photo(key: string, fx: number, fy: number, caption: string, zoom = 1.04, rate = 0.012, dfx = 0, dfy = 0) {
  return (t: number) => {
    fill();
    framed(P[key], W / 2, H / 2, W + 80, H + 80, zoom + rate * t, fx + dfx * t, fy + dfy * t);
    cap(caption, t);
  };
}
// A drawn supergiant: hue 0 is a cool red surface (~3,400 K), 1 a warmer yellow one (~4,800 K).
// Convection cells drift on the face; the limb darkens. Not to scale unless a ruler says so.
const redStops = ['#ffcfae', '#f07d58', '#c8453a', '#7e2228', '#2e0f1c'],
  yellowStops = ['#fffdf0', '#fff0b8', '#f6d36a', '#c99a3a', '#5a3f18'];
function giantStar(x: number, y: number, r: number, t: number, hue = 0, a = 1, halo = 1) {
  if (a <= 0.01 || r <= 0.3) return;
  const cols = redStops.map((s, i) => hexMix(s, yellowStops[i], hue));
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 3.2, cols[3], 0.32 * halo);
  lensGlow(x, y, r * 1.9, cols[2], 0.34 * halo);
  sphere(x, y, r, [cols[0], cols[1], cols[2], cols[3]], -0.15, -0.2);
  if (r > 18) {
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.clip();
    for (let i = 0; i < 26; i++) {
      const ang = hash(i * 3.1) * tau + 0.05 * t * (hash(i) - 0.5),
        d = r * 0.85 * Math.sqrt(hash(i * 7.7)),
        cx = x + Math.cos(ang) * d,
        cy = y + Math.sin(ang) * d,
        s = r * (0.16 + 0.22 * hash(i * 5.3)) * (1 + 0.12 * Math.sin(t * 0.6 + i));
      lensGlow(cx, cy, s, i % 2 ? cols[0] : cols[1], i % 2 ? 0.12 : 0.2);
    }
    const limb = c.createRadialGradient(x, y, r * 0.55, x, y, r);
    limb.addColorStop(0, cols[3] + '00');
    limb.addColorStop(0.75, cols[3] + '66');
    limb.addColorStop(1, cols[4] + 'ee');
    c.fillStyle = limb;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.restore();
  }
  c.restore();
}
/** A small, hot, blue-white companion. */
function hotStar(x: number, y: number, r = 9, a = 1) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y, r * 7, '#a99cf0', 0.75);
  sphere(x, y, r, ['#ffffff', '#ece8ff', '#a99cf0', '#3b3c9a'], -0.3, -0.3);
  c.restore();
}
/** A drawn dust cocoon: a soft, elongated glow (schematic stand-in for the GRAVITY image). */
function cocoon(x: number, y: number, a: number, b: number, rot: number, alpha = 1) {
  if (alpha <= 0.01) return;
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1, b / a);
  lensGlow(0, 0, a * 1.5, brick, 0.5);
  lensGlow(0, 0, a, '#e0905f', 0.7);
  lensGlow(0, 0, a * 0.55, '#ffd9a8', 0.8);
  c.restore();
}

// ── The ladder: every star in suns, the planets' orbits as rulers ─────────
const AU = 215; // solar radii in one astronomical unit
const planets: [string, number][] = [
  ['Mercury', 0.387],
  ['Venus', 0.723],
  ['Earth', 1],
  ['Mars', 1.524],
  ['Jupiter', 5.2],
  ['Saturn', 9.58],
];
const rungNames: [string, string][] = [
  ['Sun', '1'],
  ['R Doradus', '≈ 350'],
  ['Betelgeuse', '≈ 760'],
  ['RW Cephei', '900–1,760'],
  ['WOH G64', '1,540–1,730'],
];
const LX = 300,
  LY = 400;
/** The orbit ruler: a star of radius R (suns) at the left, planets' orbits at k px per AU. */
function ruler(t: number, g: number, k: number, R: number, o: { hue?: number; labels?: number; ghost?: number; ghostLabel?: string; inside?: string[]; band?: [number, number] } = {}) {
  deep(g, 0.25, 90);
  const r = (R / AU) * k;
  if (o.band) {
    const [r0, r1] = o.band.map((v) => (v / AU) * k);
    c.save();
    c.fillStyle = '#c46d6522';
    c.beginPath();
    c.arc(LX, LY, r1, 0, tau);
    c.arc(LX, LY, r0, 0, tau, true);
    c.fill();
    c.restore();
    ringAt(LX, LY, r0, 1, '#f3b9a2aa', 1.5, [6, 6]);
    ringAt(LX, LY, r1, 1, '#f3b9a2aa', 1.5, [6, 6]);
  }
  if (r < 3) {
    lensGlow(LX, LY, 26, '#ffe8b0', 0.9);
    dot(LX, LY, 2.2, '#fffbea');
  } else giantStar(LX, LY, r, t, o.hue ?? 0);
  if (o.ghost) ringAt(LX, LY, (o.ghost / AU) * k, 1, '#fff1eacc', 2, [8, 7]);
  if (o.ghostLabel && o.ghost) label(o.ghostLabel, LX + (o.ghost / AU) * k * 0.72 + 12, LY - (o.ghost / AU) * k * 0.72 - 8, ease(t, 0.5, 1.5), 18, cream);
  const placed: [number, number][] = [];
  planets.forEach(([name, a], i) => {
    const rr = a * k;
    if (rr < 6 || rr > 1500) return;
    const isIn = rr < r,
      named = (o.inside ?? []).includes(name);
    c.save();
    c.globalAlpha = isIn ? 0.75 : 0.6;
    ringAt(LX, LY, rr, 1, isIn ? '#fff1ea' : '#c9b9dd', isIn ? 1.6 : 1.2, isIn ? [5, 6] : []);
    c.restore();
    const ang = -0.5 + 0.18 * i + (0.02 * g) / Math.sqrt(a),
      px = LX + rr * Math.cos(ang),
      py = LY + rr * Math.sin(ang);
    if (px > W - 60 || py < 60) return;
    dot(px, py, isIn ? 3 : 4.5, isIn ? '#fff1ea' : '#e8e4ff');
    // Only planets in frame get a label, and never on top of another planet's label.
    const lx = px + 10,
      ly = py - 10;
    if (rr > 34 && lx > 104 && lx < W - 160 && ly > 90 && ly < 620 && !placed.some(([qx, qy]) => Math.abs(qx - lx) < 74 && Math.abs(qy - ly) < 22)) {
      placed.push([lx, ly]);
      label(name, lx, ly, (o.labels ?? 1) * (named ? 1 : 0.85), 18, named ? cream : muted);
    }
  });
}
/** The mini ladder at the right: the five rungs, the current one lit. */
function rungs(cur: number, a: number, shrink = 0) {
  if (a <= 0.01) return;
  const x0 = 860,
    x1 = 1120,
    yb = 590,
    step = 86;
  c.save();
  c.globalAlpha *= a;
  line([[x0, yb + 20], [x0, yb - 4 * step - 30]], '#c9b9dd66', 2);
  line([[x1, yb + 20], [x1, yb - 4 * step - 30]], '#c9b9dd66', 2);
  rungNames.forEach(([n, v], i) => {
    const y = yb - i * step,
      lit = i === cur;
    line([[x0, y], [x1, y]], lit ? '#fff1ea' : '#c9b9dd55', lit ? 3 : 1.5);
    c.globalAlpha = a * (lit ? 1 : 0.6);
    text(n, x0 + 12, y - 12, 18, lit ? ink : muted, 'left', 'sans');
    text(v, x1 - 8, y - 12, 18, lit ? blush : muted, 'right', 'sans');
    c.globalAlpha = a;
  });
  if (shrink > 0) {
    const y = mix(yb - 4 * step, yb - 2 * step + 30, shrink);
    arrow(x0 - 26, yb - 4 * step, x0 - 26, y, coral, 2.5);
  }
  text('radius, in suns', x0, yb - 4 * step - 46, 16, muted, 'left', 'caps');
  c.restore();
}


/** The GRAVITY image centred on black at a given size (it has a black field of its own). */
function eggDraw(S: number) {
  fill('#000000');
  c.drawImage(P.egg, 640 - S / 2, 360 - S / 2, S, S);
}
const eggP = (S: number, px: number, py: number) => [640 + (px - 0.5) * S, 360 + (py - 0.5) * S] as [number, number];

// ── 01 Cold open ──────────────────────────────────────────────────────────
// Frame 0:00 is the GRAVITY image itself, framed exactly as the thumbnail.
const EGG = { z: 1.0, fx: 0.5, fy: 0.5 };
function openPlate(t: number) {
  fill();
  framed(P.egg, W / 2, H / 2, W + 80, H + 80, EGG.z + 0.018 * t, EGG.fx, EGG.fy);
  label('WOH G64', 104, 560, on(t, 'it is called', 0.8), 54, ink, 'left', 'title');
  label('VLTI / GRAVITY · infrared · December 2020', 106, 604, ease(t, 1.2, 2.2), 18, blush, 'left', 'caps');
  label('ESO/K. Ohnaka et al.', W - 104, 640, ease(t, 1.2, 2.2), 18, muted, 'right');
  label('a star in another galaxy', W - 104, 150, ease(t, 2.4, 3.4) * (1 - ease(t, 7, 8)), 22, cream, 'right', 'caps');
}
function ladderFlash(t: number, g: number) {
  deep(g, 0.3, 90);
  const r = 330 * (0.85 + 0.15 * ease(t, 0, 3));
  giantStar(860, 380, r, t + 20, 0);
  lensGlow(170, 380, 30, '#ffe8b0', 0.9);
  dot(170, 380, 2, '#fffbea');
  ringAt(170, 380, 22, ease(t, 0.3, 1.2), cream, 1.5);
  label('the Sun, to the same scale', 120, 440, ease(t, 0.4, 1.2), 18, cream);
  label('among the largest stars known', 110, 170, ease(t, 0.6, 1.4), 30, ink, 'left', 'title');
  tag(t, 'schematic · radius ≈ 1,500 suns');
}
function verdicts(t: number, g: number, end = false) {
  deep(g, 0.3, 80);
  const turn = end ? 0 : ease(t, cue('has turned yellow'), cue('has turned yellow') + 2.2);
  const enter = ease(t, 0, 1.2);
  line([[640, 120], [640, 600]], '#c9b9dd44', 1.5);
  giantStar(330, 360, 175 * enter, t, turn);
  giantStar(950, 360, 175 * enter, t + 9, end ? 1 : 0);
  if (!end) {
    label('one team', 330, 150, Math.max(on(t, 'one says'), ease(t, 1.5, 2.5)), 22, muted, 'center', 'caps');
    label('the other team', 930, 150, Math.max(on(t, 'the other says'), ease(t, 1.5, 2.5)), 22, muted, 'center', 'caps');
    label('red supergiant', 330, 590, ease(t, 1, 2) * (1 - ease(turn, 0, 0.35)), 26, coral, 'center', 'title');
    label('now a yellow hypergiant', 330, 590, ease(turn, 0.55, 1), 26, '#f0c271', 'center', 'title');
    label('still red, for now', 950, 590, on(t, 'still red'), 26, coral, 'center', 'title');
    label('almost never caught in the act', 330, 640, on(t, 'almost never'), 18, cream, 'center');
  } else {
    const veil = ease(t, 1, 3);
    c.save();
    c.globalAlpha = 0.45 * veil * (0.8 + 0.2 * Math.sin(g * 0.5));
    const vg = c.createLinearGradient(0, 160, 0, 580);
    vg.addColorStop(0, '#2e1d2d00');
    vg.addColorStop(0.5, '#2e1d2dcc');
    vg.addColorStop(1, '#2e1d2d00');
    c.fillStyle = vg;
    c.fillRect(-40, 160, W + 80, 420);
    c.restore();
    label('red all along?', 330, 590, ease(t, 0.3, 1.2), 30, coral, 'center', 'title');
    label('yellow for a few years?', 950, 590, ease(t, 0.3, 1.2), 30, '#f0c271', 'center', 'title');
    label('or did dust and a companion’s glare fool us?', 640, 150, on(t, 'or did dust', 1), 24, cream, 'center', 'title');
  }
  tag(t);
}
function eggQuestion(t: number) {
  const S = 1000 + 14 * t;
  eggDraw(S);
  const [x, y] = eggP(S, 0.5, 0.5);
  ellipse(x, y, 0.19 * S, 0.15 * S, -0.25, '#fff1eaaa', 2, [8, 8], ease(t, 0.8, 3));
  label('weigh the evidence on both sides', 104, 150, ease(t, 0.4, 1.4) * (1 - on(t, 'what is really')), 22, cream, 'left', 'caps');
  label('What is hiding inside the egg?', 640, 610, on(t, 'what is really', 1), 40, ink, 'center', 'title');
}
function title(t: number) {
  fill();
  framed(P.lmcVista, 860, 360, 900, 820, 1.25 + 0.02 * t, 0.5, 0.48);
  c.fillStyle = grad(0, 0, W * 0.72, 0, ['#0d0a1ef0', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.82, H + 80);
  label('Mysteries of the Sky', 80, 250, ease(t, 0.2, 1), 20, muted, 'left', 'caps');
  label('The First Close-Up', 76, 340, ease(t, 0.4, 1.4), 64, ink, 'left', 'title');
  label('of a Star in', 76, 414, ease(t, 0.6, 1.6), 64, ink, 'left', 'title');
  label('Another Galaxy', 76, 488, ease(t, 0.8, 1.8), 64, ink, 'left', 'title');
  cap('Large Magellanic Cloud in infrared · ESO/VMC Survey (VISTA)', t);
}

// ── 02 One dot among billions ─────────────────────────────────────────────
function eggToDot(t: number, g: number) {
  fill();
  const k = ease(t, 0, 5.2);
  // A zoom out: the field's stars stream in from the edges as the cocoon shrinks to a point.
  for (let i = 0; i < 220; i++) {
    const ang = hash(i) * tau,
      d0 = 40 + hash(i + 50) * 900,
      d = d0 * mix(3.2, 1, k),
      x = 640 + Math.cos(ang) * d,
      y = 360 + Math.sin(ang) * d * 0.7;
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    c.globalAlpha = 0.4 + 0.5 * hash(i + 3);
    dot(x, y, 0.8 + 1.6 * hash(i + 9) ** 3, '#e8e4ff');
  }
  c.globalAlpha = 1;
  const a = mix(300, 5, k ** 0.7);
  cocoon(640, 360, a, a * 0.75, -0.3, 1);
  label('one star', 640, 420, ease(t, 4.2, 5), 20, cream, 'center', 'caps');
  label('where does it live?', 640, 600, on(t, 'start with where'), 30, ink, 'center', 'title');
  tag(t, 'schematic zoom-out');
  void g;
}
function paranalSkyScene(t: number) {
  fill();
  const k = ease(t, 0, 11),
    z = mix(1.04, 1.16, k),
    fx = mix(0.62, 0.74, k),
    fy = mix(0.4, 0.3, k);
  framed(P.paranalSky, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const [lx, ly] = framedPoint(P.paranalSky, W / 2, H / 2, W + 80, H + 80, z, fx, fy, 0.745, 0.24);
  const [sx, sy] = framedPoint(P.paranalSky, W / 2, H / 2, W + 80, H + 80, z, fx, fy, 0.795, 0.52);
  ringAt(lx, ly, 70, on(t, 'two faint clouds', 1.4));
  ringAt(sx, sy, 42, on(t, 'two faint clouds', 1.4), '#c9b9dd');
  label('Large Magellanic Cloud', lx - 80, ly + 104, on(t, 'the larger one'), 22, blush, 'right', 'caps');
  label('Small Magellanic Cloud', sx - 52, sy + 8, on(t, 'two faint clouds', 1.4) * (1 - on(t, 'the larger one')), 20, muted, 'right', 'caps');
  num('160,000 light years away', 104, 160, t, '160000', 30);
  cap('Paranal Observatory, Chile · ESO/N. Schafer', t);
}
function smashWhere(t: number) {
  fill();
  const z = 1.06 + 0.02 * t,
    fx = 0.6,
    fy = 0.28;
  framed(P.lmcSmash, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const [wx, wy] = framedPoint(P.lmcSmash, W / 2, H / 2, W + 80, H + 80, z, fx, fy, 0.787, 0.227);
  ringAt(wx, wy, 34, ease(t, 0.3, 1.3), cream, 2.5);
  label('WOH G64', wx - 50, wy + 8, ease(t, 0.5, 1.5), 22, cream, 'right', 'caps');
  cap('Large Magellanic Cloud · CTIO/NOIRLab/NSF/AURA/SMASH/D. Nidever', t);
}
function lightTrip(t: number, g: number) {
  deep(g, 0.25, 120);
  // Left: the LMC as a small barred cloud; right: our galaxy's disk, seen edge-on.
  cocoonCloud(220, 330, 1);
  for (let i = 0; i < 70; i++) {
    const u = hash(i + 4),
      v = hash(i + 40) - 0.5;
    lensGlow(mix(900, 1200, u), 330 + v * 30 * (1 - Math.abs(u - 0.5)), 40, '#c9b9dd', 0.06);
  }
  lensGlow(1050, 330, 120, '#f3b9a2', 0.35);
  label('LMC', 220, 430, 1, 20, muted, 'center', 'caps');
  label('Milky Way · us', 1050, 430, 1, 20, muted, 'center', 'caps');
  // The counter lands on 160,000 as the number is said.
  const land = Math.min(cue('160000') + 0.4, 6),
    k = ease(t, 0.2, isFinite(land) ? land : 3.6),
    x = mix(260, 1000, k);
  for (let j = 0; j < 12; j++) lensGlow(x - j * 14, 330, 18 - j, '#fff1ea', 0.5 * (1 - j / 12));
  dot(x, 330, 3, '#fffbea');
  const yrs = Math.round((160000 * k) / 1000) * 1000;
  label(yrs.toLocaleString('en-US') + ' years', 640, 560, ease(t, 0.2, 0.8), 34, k > 0.999 ? ink : cream, 'center', 'title');
  tag(t);
}
function cocoonCloud(x: number, y: number, a: number) {
  for (let i = 0; i < 50; i++) {
    const u = hash(i + 100) - 0.5,
      v = hash(i + 200) - 0.5;
    lensGlow(x + u * 220, y + v * 90 + u * 30, 26 + 30 * hash(i), i % 4 ? '#c9b9dd' : '#f3b9a2', 0.08 * a);
  }
  lensGlow(x, y, 110, '#c9b9dd', 0.25 * a);
}
function vistaDot(t: number) {
  fill();
  const z = 1.0 + 0.004 * t;
  // 1,920 px crop in a 1,180 px panel (≥ 1.5 source px per screen px).
  framed(P.vistaCrop, W / 2, H / 2, 1180, 664, z, 0.62, 0.5);
  const [x, y] = framedPoint(P.vistaCrop, W / 2, H / 2, 1180, 664, z, 0.62, 0.5, 0.748, 0.5);
  ringAt(x, y, 26, on(t, 'woh g64', 1.2), cream, 2.5);
  label('WOH G64', x + 36, y - 30, on(t, 'woh g64', 1.2), 22, cream, 'left', 'caps');
  label('one dot among billions', 104, 150, on(t, 'one dot', 1), 28, ink, 'left', 'title');
  cap('Large Magellanic Cloud in infrared · ESO/VMC Survey (VISTA)', t);
}

// ── 03 A telescope with most of its mirror missing ───────────────────────
function paranalUTs(t: number) {
  fill();
  const k = ease(t, 0, 11),
    z = mix(1.12, 1.03, k),
    fx = mix(0.3, 0.42, k),
    fy = 0.62;
  framed(P.ats4, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  // The four movable 1.8 m Auxiliary Telescopes used for the WOH G64 image (two overlap at centre).
  const a = on(t, 'four telescopes', 1);
  for (const [u, v, r] of [
    [0.095, 0.7, 40],
    [0.4, 0.69, 52],
    [0.76, 0.71, 34],
  ] as [number, number, number][]) {
    const [x, y] = framedPoint(P.ats4, W / 2, H / 2, W + 80, H + 80, z, fx, fy, u, v);
    ringAt(x, y, r, a, cream, 2.5);
  }
  label('combine telescopes', 104, 150, ease(t, 0.5, 1.5) * (1 - on(t, 'called gravity')), 26, ink, 'left', 'title');
  label('GRAVITY', 104, 150, on(t, 'called gravity', 1), 34, ink, 'left', 'title');
  label('four movable 1.8 m Auxiliary Telescopes', 106, 192, a, 20, cream);
  cap('Very Large Telescope platform, Paranal · ESO', t);
}
function dome(x: number, y: number, s = 1) {
  c.save();
  c.fillStyle = '#d9cfc0';
  c.beginPath();
  c.arc(x, y, 34 * s, Math.PI, 0);
  c.lineTo(x + 34 * s, y + 40 * s);
  c.lineTo(x - 34 * s, y + 40 * s);
  c.closePath();
  c.fill();
  c.fillStyle = '#2a1d3a';
  c.fillRect(x - 6 * s, y - 32 * s, 12 * s, 30 * s);
  c.restore();
  lensGlow(x, y - 10 * s, 50 * s, '#f3b9a2', 0.2);
}
function baselines(t: number, g: number) {
  deep(g, 0.4, 70);
  const B = mix(170, 760, ease(t, 0.3, 3.6)),
    xa = 640 - B / 2,
    xb = 640 + B / 2;
  dome(xa, 520);
  dome(xb, 520);
  arrow(640, 600, xb - 20, 600, cream, 2);
  arrow(640, 600, xa + 20, 600, cream, 2);
  label('distance apart', 640, 640, ease(t, 0.3, 1), 18, muted, 'center', 'caps');
  // The fringe spacing shrinks as the telescopes move apart: finer detail.
  const period = 9000 / B;
  c.save();
  c.beginPath();
  c.rect(240, 130, 800, 230);
  c.clip();
  for (let x = 240; x < 1040; x += 2) {
    const v = 0.5 + 0.5 * Math.cos(((x - 640) / period) * tau + g);
    line([[x, 130], [x, 360]], `rgba(255,217,201,${0.75 * v})`, 2);
  }
  c.restore();
  line([[xa, 480], [640, 365]], '#c9b9dd55', 1.5);
  line([[xb, 480], [640, 365]], '#c9b9dd55', 1.5);
  label('finer detail', 1040, 394, on(t, 'finer'), 22, cream, 'right', 'caps');
  tag(t);
}
// Four telescope stations, schematic, inside a virtual mirror about 130 m across (max. baseline 129 m).
const uts: [number, number][] = [
  [-0.78, 0.38],
  [-0.15, -0.12],
  [0.3, 0.42],
  [0.82, -0.2],
];
function virtualMirror(t: number, g: number) {
  deep(g, 0.3, 80);
  const R = 270,
    cx = 640,
    cy = 360,
    k = ease(t, 0, 1.6);
  c.save();
  c.globalAlpha = 0.35 * k;
  c.fillStyle = '#3b2a3a';
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.fill();
  c.restore();
  // The missing mirror: a faint honeycomb that is never filled in.
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, 0, tau);
  c.clip();
  const hs = 26;
  for (let q = -12; q <= 12; q++)
    for (let r = -12; r <= 12; r++) {
      const x = cx + hs * 1.5 * q,
        y = cy + hs * Math.sqrt(3) * (r + q / 2);
      if (Math.hypot(x - cx, y - cy) > R + hs) continue;
      c.beginPath();
      for (let i = 0; i < 6; i++) c.lineTo(x + (hs - 3) * Math.cos((i * tau) / 6), y + (hs - 3) * Math.sin((i * tau) / 6));
      c.closePath();
      c.strokeStyle = `rgba(201,185,221,${0.16 * k * (0.6 + 0.4 * Math.sin(g * 0.7 + q * 0.5 + r))})`;
      c.lineWidth = 1.2;
      c.stroke();
    }
  c.restore();
  ringAt(cx, cy, R, k, '#fff1ea', 2, [10, 8]);
  uts.forEach(([u, v], i) => {
    const x = cx + u * R * 0.95,
      y = cy + v * R * 0.95,
      a = ease(t, 0.4 + i * 0.25, 1 + i * 0.25);
    lensGlow(x, y, 70, '#f3b9a2', 0.6 * a);
    sphere(x, y, 24 * a, ['#fff1ea', '#f3b9a2', '#873f40', '#2e1d2d']);
    if (i === 3) label('1.8 m telescope', x - 20, y - 36, a, 18, cream, 'right');
  });
  for (let i = 0; i < uts.length; i++)
    for (let j = i + 1; j < uts.length; j++)
      line([[cx + uts[i][0] * R * 0.95, cy + uts[i][1] * R * 0.95], [cx + uts[j][0] * R * 0.95, cy + uts[j][1] * R * 0.95]], '#c9b9dd44', 1.2);
  label('one virtual telescope, about 130 m across', 640, 150, ease(t, 0.3, 1.3), 24, ink, 'center', 'title');
  label('most of the mirror is missing', 640, 676, on(t, 'most of its', 1), 22, coral, 'center', 'caps');
  tag(t, 'schematic', 110, 600);
}
function uvFill(t: number, g: number) {
  deep(g, 0.3, 60);
  const cx = 380,
    cy = 370,
    R = 230;
  line([[cx - R - 20, cy], [cx + R + 20, cy]], '#c9b9dd44', 1);
  line([[cx, cy - R - 20], [cx, cy + R + 20]], '#c9b9dd44', 1);
  label('what the pairs have measured', cx, 150, ease(t, 0.3, 1.2), 20, muted, 'center', 'caps');
  const k = 0.15 + 0.85 * ease(t, 0.2, 7.2);
  for (let i = 0; i < uts.length; i++)
    for (let j = i + 1; j < uts.length; j++) {
      const bx = (uts[j][0] - uts[i][0]) * R * 0.62,
        by = (uts[j][1] - uts[i][1]) * R * 0.62;
      for (const sgn of [1, -1]) {
        const pts = path((u) => {
          const h = (u - 0.5) * 2.2 * k;
          return [cx + sgn * (bx * Math.cos(h) - by * Math.sin(h) * 0.4), cy + sgn * (by * Math.cos(h) * 0.7 + bx * Math.sin(h) * 0.55)];
        }, 60);
        line(pts, sgn > 0 ? '#ffd9c9' : '#f3b9a2', 4);
        lensGlow(pts[pts.length - 1][0], pts[pts.length - 1][1], 14, '#fff1ea', 0.7);
      }
    }
  // Right: the image sharpens as the coverage grows.
  const blur = mix(26, 2, k);
  c.save();
  c.filter = `blur(${blur.toFixed(1)}px)`;
  cocoon(930, 370, 120, 90, -0.3, 0.4 + 0.6 * k);
  c.restore();
  ellipse(930, 370, 230, 230, 0, '#c9b9dd33', 1);
  label('rebuilt image', 930, 150, ease(t, 0.3, 1.2), 20, muted, 'center', 'caps');
  label('as the Earth turns', cx, 650, on(t, 'as the earth turns'), 20, cream, 'center');
  tag(t, 'schematic', 760, 640);
  void g;
}

// ── 04 Smaller than a bus on the Moon ─────────────────────────────────────
const EGGD = { z: 0.78, fx: 0.5, fy: 0.5 };
function eggPt(z: number, px: number, py: number) {
  return eggP(z * 1200, px, py);
}
/** ch04–05 are one continuous look at the GRAVITY image: the zoom runs on episode time. */
const eggZ = (g: number) => EGGD.z + 0.012 * (g - shotStart('eggData'));
function eggData(t: number, g: number) {
  const z = eggZ(g);
  eggDraw(z * 1200);
  label('15 & 26 December 2020', 104, 150, on(t, 'in december 2020'), 22, cream, 'left', 'caps');
  label('infrared, 2.0–2.45 µm', 106, 186, on(t, 'infrared light'), 20, muted);
  const [x0, y0] = eggPt(z, 0.385, 0.33),
    [x1] = eggPt(z, 0.615, 0.33),
    k = on(t, 'the whole glowing', 1.5);
  if (k > 0.01) {
    line([[x0, y0], [mix(x0, x1, k), y0]], cream, 2.5);
    line([[x0, y0 - 12], [x0, y0 + 12]], cream, 2.5);
    if (k > 0.98) line([[x1, y0 - 12], [x1, y0 + 12]], cream, 2.5);
  }
  num('≈ 0.004 arcseconds', (x0 + x1) / 2, y0 - 26, t, 'fourthousandths', 30, 'center');
  cap('WOH G64 · VLTI/GRAVITY · ESO/K. Ohnaka et al.', t);
}
function busMoon(t: number, g: number) {
  // The egg stays on screen, dimmed, while the Moon comparison sits over it.
  eggDraw(eggZ(g) * 1200);
  c.save();
  c.globalAlpha = 0.72 * ease(t, 0, 0.6);
  fill();
  c.restore();
  const r = 230;
  globe('moon', 430, 380, r * ease(t, 0, 0.8), { lon: 0.2 + 0.01 * g, light: [-0.4, -0.2, 0.9] });
  // The magnifier: a 12 m bus on the lunar surface.
  const k = ease(t, 0.3, 1.2),
    bx = 470,
    by = 330;
  ringAt(bx, by, 8, k, cream, 2);
  line([[bx + 8, by - 4], [880, 220]], '#fff1ea88', 1.5);
  c.save();
  c.globalAlpha = k;
  c.fillStyle = '#1a1424ee';
  c.fillRect(880, 150, 300, 160);
  c.strokeStyle = '#fff1ea88';
  c.strokeRect(880, 150, 300, 160);
  c.fillStyle = '#e8e2d6';
  c.fillRect(940, 210, 180, 50);
  c.fillStyle = '#2a1d3a';
  for (let i = 0; i < 6; i++) c.fillRect(952 + i * 27, 220, 18, 16);
  dot(975, 262, 10, '#2a1d3a');
  dot(1085, 262, 10, '#2a1d3a');
  c.restore();
  label('a bus, 12 m long', 1030, 344, k, 18, muted, 'center');
  label('the bus, seen from Earth: 0.006″', 880, 430, ease(t, 1.2, 2.2), 20, cream);
  label('the whole egg: 0.004″', 880, 470, ease(t, 1.8, 2.8), 20, cream);
  label('Moon texture: Solar System Scope (CC BY 4.0), adapted', 104, 636, ease(t, 0.5, 1.5), 18, muted);
  tag(t, 'schematic');
}
function eggSolar(t: number, g: number) {
  const z = eggZ(g);
  eggDraw(z * 1200);
  const [x0, y0] = eggPt(z, 0.385, 0.5),
    [x1] = eggPt(z, 0.615, 0.5),
    pxPerAU = (x1 - x0) / 200,
    [cx, cy] = eggPt(z, 0.5, 0.5);
  const k = ease(t, 0.4, 2);
  ringAt(cx, cy, 30.1 * pxPerAU, k, '#fff1ea', 2);
  ringAt(cx, cy, 9.58 * pxPerAU, k, '#c9b9dd', 1.5);
  ringAt(cx, cy, 120 * pxPerAU, ease(t, 1.5, 3.5), '#fff1eacc', 2, [8, 8]);
  label('edge of the Sun’s wind, ≈ 120 AU', cx + 120 * pxPerAU * 0.71 + 12, cy + 120 * pxPerAU * 0.71 + 20, ease(t, 1.5, 3.5), 18, cream);
  if (k > 0.01) line([[cx + 30.1 * pxPerAU * 0.72, cy - 30.1 * pxPerAU * 0.72], [cx + 196, cy - 176]], `rgba(255,241,234,${0.8 * k})`, 1.5);
  label("Neptune's orbit, to scale", cx + 204, cy - 182, k, 18, cream);
  label('≈ 200 × the Earth–Sun distance, end to end', 640, 150, on(t, 'roughly 200'), 26, ink, 'center', 'title');
  cap('Overlay to scale at 160,000 light years · image ESO/K. Ohnaka et al.', t);
}
function eggPress(t: number, g: number) {
  eggDraw(eggZ(g) * 1200);
  label('ESO press release · 21 November 2024', 104, 150, ease(t, 0.4, 1.2), 20, cream, 'left', 'caps');
  label('“the first close-up of a star outside our galaxy”', 640, 590, on(t, 'the observatory called', 1), 26, ink, 'center', 'title');
  cap('WOH G64 · VLTI/GRAVITY · ESO/K. Ohnaka et al. (CC BY 4.0)', t);
}

// ── 05 Not the star's face ────────────────────────────────────────────────
function eggTruth(t: number, g: number) {
  // The camera keeps going from ch04 and pushes in on the cocoon.
  const z = eggZ(g) + 0.18 * ease(t, 0, 3);
  eggDraw(z * 1200);
  const [cx, cy] = eggPt(z, 0.5, 0.5),
    [ex] = eggPt(z, 0.6, 0.5),
    semi = ex - cx;
  const hotAt = cue('hot freshly');
  label('not the star’s surface', 104, 150, on(t, 'is not the surface') * (1 - ease(t, hotAt - 0.1, hotAt + 0.25)), 26, ink, 'left', 'title');
  label('most likely hot, freshly made dust', 104, 150, ease(t, hotAt + 0.35, hotAt + 0.8), 26, ink, 'left', 'title');
  label('faint outer ring: possibly an artefact of the reconstruction', 104, 186, ease(t, hotAt + 1.2, hotAt + 2), 18, muted);
  ellipse(cx, cy, semi * 1.08, semi * 0.82, -0.18, '#fff1eacc', 2, [8, 8], on(t, 'eggshaped', 2));
  label('egg-shaped cocoon', cx + semi * 1.1, cy - semi * 0.9, on(t, 'eggshaped'), 20, cream, 'left', 'caps');
  // The star would be ~13 times smaller than the cocoon's long half-axis.
  const sr = Math.max(7, semi / 13),
    k = on(t, 'does not clearly', 1);
  ringAt(cx, cy, sr, k, cream, 2, [4, 4]);
  label('the star: not clearly seen', cx, cy + semi * 1.05, k, 20, cream, 'center', 'caps');
  label('too faint, or buried?', cx, cy + semi * 1.05 + 34, on(t, 'too faint'), 18, muted, 'center');
  cap('WOH G64 · VLTI/GRAVITY · ESO/K. Ohnaka et al.', t);
}
function twoShapers(t: number, g: number) {
  deep(g, 0.3, 70);
  const L = 330,
    R = 940,
    y = 370;
  const a1 = on(t, 'opposite directions', 1),
    a2 = on(t, 'unseen companion', 1),
    focus = on(t, 'keep that second', 1);
  // Left: a two-sided outflow stretches the dust along one axis.
  c.save();
  c.globalAlpha = 0.35 + 0.65 * a1 * (1 - 0.6 * focus);
  cocoon(L, y, 210, 120, 0, 0.85);
  for (let i = 0; i < 24; i++) {
    const u = (hash(i) + t * 0.18) % 1,
      s = i % 2 ? 1 : -1;
    dot(L + s * mix(30, 250, u), y + (hash(i + 4) - 0.5) * 60 * u, 3, '#ffd9c9');
  }
  giantStar(L, y, 34, t, 0, 1, 0.5);
  arrow(L + 44, y, L + 250, y, cream, 3);
  arrow(L - 44, y, L - 250, y, cream, 3);
  c.restore();
  label('outflow in two directions', L, 600, Math.max(a1, ease(t, 0.5, 1.5)) * (1 - 0.5 * focus), 22, ink, 'center', 'title');
  // Right: a companion on a close orbit pulls the dust towards itself.
  const th = t * 0.6,
    bx = R + 160 * Math.cos(th),
    by = y + 64 * Math.sin(th);
  c.save();
  c.globalAlpha = 0.35 + 0.65 * Math.max(a2, focus);
  cocoon(R + 26 * Math.cos(th), y + 10 * Math.sin(th), 200, 130, 0.4 * Math.sin(th) * 0.3 + Math.atan2(by - y, bx - R) * 0.25, 0.8);
  giantStar(R, y, 34, t, 0, 1, 0.5);
  hotStar(bx, by, 10, 1);
  c.restore();
  label('an unseen companion', R, 600, Math.max(a2, ease(t, 0.5, 1.5)), 22, ink, 'center', 'title');
  ringAt(R, y, 220, focus, '#fff1eaaa', 2, [8, 8]);
  label('keep this one in mind', R, 172, focus, 20, cream, 'center', 'caps');
  line([[640, 150], [640, 590]], '#c9b9dd33', 1.5);
  tag(t);
}

// ── 06 The first rung ─────────────────────────────────────────────────────
function ladderOpen(t: number, g: number) {
  deep(g, 0.35, 90);
  // A ladder climbing out of frame; each rung carries a bigger star (sizes not to scale).
  const k = ease(t, 0, 3.8);
  line([[150, 700], [760, -40]], '#c9b9dd66', 3);
  line([[330, 760], [940, 20]], '#c9b9dd66', 3);
  const sizes = [6, 18, 40, 70, 130];
  rungNames.forEach(([n], i) => {
    const u = 0.12 + i * 0.2,
      xa = mix(150, 760, u),
      ya = mix(700, -40, u),
      xb = mix(330, 940, u),
      yb = mix(760, 20, u),
      a = ease(k, i * 0.16, i * 0.16 + 0.3);
    c.save();
    c.globalAlpha = a;
    line([[xa, ya], [xb, yb]], '#fff1eaaa', 3);
    c.restore();
    const sx = xb + 60 + sizes[i],
      sy = yb - sizes[i] * 0.5;
    if (i === 0) {
      lensGlow(sx, sy, 30, '#ffe8b0', a);
      dot(sx, sy, 5, '#fffbea');
    } else giantStar(sx, sy, sizes[i], t + i, 0, a, 0.7);
    label(n, sx + sizes[i] + 16, sy + 8, a, 20, ink, 'left', 'caps');
  });
  label('sizes not to scale', 104, 636, ease(t, 0.5, 1.5), 18, muted, 'left', 'caps');
}
function sunPhoto(t: number) {
  fill();
  const z = 1.0 + 0.012 * t;
  framed(P.sun, 640, 360, 720, 720, z, 0.513, 0.51);
  const [cx, cy] = framedPoint(P.sun, 640, 360, 720, 720, z, 0.513, 0.51, 0.513, 0.51),
    r = 0.42 * 720 * z * (720 / 720),
    k = on(t, 'one point four', 1.2);
  if (k > 0.01) {
    arrow(cx, cy + r + 26, cx - r * k, cy + r + 26, cream, 2);
    arrow(cx, cy + r + 26, cx + r * k, cy + r + 26, cream, 2);
  }
  num('1.4 million km', cx + r + 40, cy, t, 'one point four', 30);
  label('the Sun', cx - r - 40, cy, ease(t, 0.3, 1.2), 26, ink, 'right', 'title');
  cap('The Sun, 19 December 2026 · NASA/SDO (AIA 304 Å)', t);
}
function earthsRow(t: number) {
  fill();
  const z = 1.0 + 0.012 * (t + 4.7);
  framed(P.sun, 640, 360, 720, 720, z, 0.513, 0.51);
  const [cx, cy] = framedPoint(P.sun, 640, 360, 720, 720, z, 0.513, 0.51, 0.513, 0.51),
    r = 0.42 * 720 * z,
    d = (2 * r) / 109,
    n = Math.round(109 * ease(t, 0.2, cue('109') + 0.3));
  c.save();
  c.fillStyle = '#0d0a1e88';
  c.fillRect(cx - r - 6, cy - d, 2 * r + 12, 2 * d);
  c.restore();
  for (let i = 0; i < n; i++) {
    const x = cx - r + d * (i + 0.5);
    c.fillStyle = '#a9c4ff';
    c.beginPath();
    c.arc(x, cy, d * 0.46, 0, tau);
    c.fill();
  }
  label(n + ' Earths', cx, cy + 70, ease(t, 0.2, 0.8), 30, ink, 'center', 'title');
  cap('The Sun · NASA/SDO; Earths drawn to scale', t);
}
function rulerIntro(t: number, g: number) {
  const z = ease(t, cue('on this ladder') - 0.5, cue('on this ladder') + 3.5),
    k = mix(330, 34, z);
  ruler(t, g, k, 1, { labels: ease(t, 0.3, 1.2), inside: ['Earth'] });
  label('Earth’s orbit: 215 × the Sun’s radius', 640, 150, on(t, 'two hundred and') * (1 - z), 26, ink, 'center', 'title');
  label('the planets’ orbits are our rulers', 640, 150, z, 26, ink, 'center', 'title');
  rungs(0, z);
  tag(t, 'radii to scale');
}

// ── 07 A star we watched boil ─────────────────────────────────────────────
function rdorPhoto(t: number) {
  fill();
  const keys = ['rdor1', 'rdor2', 'rdor3'],
    u = Math.min(2, t / 3.2),
    i0 = Math.floor(u),
    f = ease(u - i0, 0.55, 1);
  // The ALMA panels are 1,066 px: shown as a 660 px panel (≥ 1.5 source px per screen px), not stretched.
  framed(P[keys[i0]], 560, 360, 660, 660, 1.0 + 0.004 * t, 0.5, 0.5);
  if (i0 < 2) {
    c.save();
    c.globalAlpha = f;
    framed(P[keys[i0 + 1]], 560, 360, 660, 660, 1.0 + 0.004 * t, 0.5, 0.5);
    c.restore();
  }
  label('R Doradus · ALMA', 104, 150, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('about 180 light years away', 106, 190, on(t, '180'), 20, cream);
  label(['18 July 2023', '27 July 2023', '2 August 2023'][Math.round(u)], W - 104, 150, ease(t, 0.3, 1.2), 20, muted, 'right', 'caps');
  // Our Sun, about 5 billion years from now: the same kind of star.
  const b = on(t, 'what our sun', 1);
  if (b > 0.01) {
    c.save();
    c.globalAlpha = b;
    c.fillStyle = '#0d0a1ecc';
    c.fillRect(924, 400, 252, 190);
    lensGlow(956, 530, 22, '#ffe8b0', 0.9);
    dot(956, 530, 6, '#fffbea');
    arrow(980, 530, mix(980, 1068, ease(t, cue('what our sun') + 0.3, cue('what our sun') + 1.8)), 530, cream, 2);
    giantStar(1120, 530, 36 * ease(t, cue('what our sun') + 1.2, cue('what our sun') + 2.4), t, 0, 1, 0.5);
    c.restore();
    label('our Sun, in about', 1050, 436, b, 18, cream, 'center');
    label('5 billion years', 1050, 462, b, 18, cream, 'center');
  }
  cap('ALMA (ESO/NAOJ/NRAO)/W. Vlemmings et al.', t);
}
function rungRdor(t: number, g: number) {
  const k = mix(110, 150, ease(t, 0, 2.5));
  ruler(t, g, k, 350, { hue: 0.1, inside: ['Earth'] });
  rungs(1, ease(t, 0, 1));
  num('≈ 350 × the Sun', 640, 150, t, '350', 30, 'center');
  tag(t, 'radii to scale');
}
function rdorBubbles(t: number) {
  fill();
  const keys = ['rdor1', 'rdor2', 'rdor3'],
    u = (t / 2.1) % 3,
    i0 = Math.floor(u),
    f = ease(u - i0, 0.6, 1);
  const z = 1.0 + 0.004 * t;
  framed(P[keys[i0]], 560, 360, 660, 660, z, 0.5, 0.5);
  c.save();
  c.globalAlpha = f;
  framed(P[keys[(i0 + 1) % 3]], 560, 360, 660, 660, z, 0.5, 0.5);
  c.restore();
  const [bx, by] = framedPoint(P.rdor1, 560, 360, 660, 660, z, 0.5, 0.5, 0.473, 0.48);
  ringAt(bx, by, 24, on(t, 'bubbles of hot gas', 1.2), cream, 2.5);
  num('each ≈ 75 × the Sun', 104, 150, t, '75', 28);
  label('rising and sinking', 106, 190, on(t, 'rise and sink'), 20, cream);
  label(['18 July', '27 July', '2 August 2023'][i0], W - 104, 150, 1, 20, muted, 'right', 'caps');
  cap('R Doradus over one month · ALMA (ESO/NAOJ/NRAO)/W. Vlemmings et al.', t);
}
function almaSky(t: number) {
  fill();
  framed(P.almaMC, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.012 * t, 0.55, 0.55);
  label('ALMA', 104, 150, ease(t, 0.3, 1.2), 34, ink, 'left', 'title');
  label('Chajnantor plateau, Chile', 106, 190, ease(t, 0.6, 1.5), 20, cream);
  cap('ALMA antennas · ESO/C. Malin (christophmalin.com)', t);
}
function rungRdorEarth(t: number, g: number) {
  ruler(t, g, 150, 350, { hue: 0.1, inside: ['Earth', 'Mars'] });
  rungs(1, 1);
  label('Earth’s orbit lies inside the star', 640, 150, ease(t, 0.5, 1.5), 26, ink, 'center', 'title');
  tag(t, 'radii to scale');
}

// ── 08 The giant in Orion ─────────────────────────────────────────────────
const betelAlma = photo('betelAlma', 0.48, 0.5, 'Betelgeuse · ALMA (ESO/NAOJ/NRAO)/E. O’Gorman/P. Kervella', 1.1, 0.012);
function betelAlmaScene(t: number) {
  betelAlma(t);
  label('Betelgeuse', 104, 150, ease(t, 0.3, 1.2), 34, ink, 'left', 'title');
  label('about 550 light years away, in Orion', 106, 190, on(t, '550'), 20, cream);
}
function betelHst(t: number) {
  fill();
  framed(P.betelHubble, W / 2, H / 2, W + 80, H + 80, 1.02 + 0.012 * t, 0.51, 0.51);
  label('Hubble · imaged 1995, released 1996', 104, 150, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('the first direct image of another star’s disk', 106, 190, on(t, 'the first star', 1), 20, cream);
  cap('Betelgeuse · NASA, ESA, A. Dupree (CfA), R. Gilliland (STScI)', t);
}
function rungBetel(t: number, g: number) {
  const k = mix(150, 62, ease(t, 0, 2.5));
  ruler(t, g, k, 760, { hue: 0.05, inside: ['Mercury', 'Venus', 'Earth', 'Mars'].filter((n) => t > cue(n.toLowerCase()) - 0.2) });
  rungs(2, 1);
  num('≈ 760 × the Sun', 640, 150, t, '760', 30, 'center');
  const a = on(t, 'twothirds', 1);
  if (a > 0.01) {
    const jr = 5.2 * 62;
    arrow(LX, LY + 8, LX + jr - 8, LY + 8, '#fff1ea', 2);
    label('two-thirds of the way to Jupiter', LX + jr * 0.3, LY + 50, a, 20, cream);
  }
  tag(t, 'radii to scale');
}
function lightCross(t: number, g: number, hours = 1) {
  deep(g, 0.3, 80);
  const R = 250;
  giantStar(640, 380, R, t, 0.05);
  const k = ease(t, 0.3, hours === 1 ? 2.6 : 1.9),
    x = mix(640 - R, 640 + R, k);
  for (let j = 0; j < 14; j++) lensGlow(x - j * 10, 380, 20 - j, '#fffbea', 0.6 * (1 - j / 14));
  arrow(640 - R, 680 - 60, 640 + R, 680 - 60, cream, 2);
  label(hours === 1 ? 'light needs ≈ 1 hour to cross' : 'light needs ≈ 2 hours to cross', 640, 150, ease(t, 0.2, 0.9), 28, ink, 'center', 'title');
  tag(t);
}

// ── 09 A range this wide ──────────────────────────────────────────────────
function monsters(t: number, g: number) {
  deep(g, 0.4, 80);
  const names = ['RW Cephei', 'VY Canis Majoris', 'WOH G64'];
  names.forEach((n, i) => {
    const x = 260 + i * 380,
      r = 120 + i * 20,
      wob = r * (1 + 0.12 * Math.sin(t * 2.3 + i * 2));
    giantStar(x, 360, wob, t + i * 5, 0, ease(t, i * 0.4, i * 0.4 + 0.8), 0.7);
    ringAt(x, 360, r * 0.86, ease(t, 0.8 + i * 0.3, 1.6 + i * 0.3), '#fff1ea88', 1.5, [6, 6]);
    ringAt(x, 360, r * 1.18, ease(t, 0.8 + i * 0.3, 1.6 + i * 0.3), '#fff1ea88', 1.5, [6, 6]);
    label(n, x, 580, ease(t, i * 0.4, i * 0.4 + 0.8), 22, ink, 'center', 'caps');
  });
  label('the numbers start to wobble', 640, 140, on(t, 'numbers start'), 26, ink, 'center', 'title');
  tag(t);
}
function rwCep(t: number, g: number) {
  deep(g, 0.35, 70);
  const R = 230,
    x = 500,
    y = 370;
  giantStar(x, y, R, t, 0);
  // One hemisphere darkened by a passing dust cloud (schematic after the CHARA images).
  c.save();
  c.beginPath();
  c.arc(x, y, R + 2, 0, tau);
  c.clip();
  const sh = c.createLinearGradient(x - R, y - R, x + R * 0.2, y + R * 0.2);
  sh.addColorStop(0, '#0d0a1ef4');
  sh.addColorStop(0.55, '#0d0a1eb0');
  sh.addColorStop(1, '#0d0a1e00');
  c.globalAlpha = ease(t, 0.8, 3);
  c.fillStyle = sh;
  c.fillRect(x - R, y - R, 2 * R, 2 * R);
  c.restore();
  label('RW Cephei', 820, 250, ease(t, 0.3, 1.2), 36, ink, 'left', 'title');
  label('in our own galaxy', 822, 288, ease(t, 0.6, 1.4), 20, cream);
  label('CHARA Array, California', 822, 340, on(t, 'chara array'), 20, cream);
  label('one side strangely dark', 822, 392, on(t, 'one side', 1), 22, coral);
  tag(t, 'schematic, after Anugu et al. 2023');
}
function rungRw(t: number, g: number) {
  const k = mix(62, 36, ease(t, 0, 2.5)),
    R = 1330 + 430 * Math.sin(t * 1.4);
  ruler(t, g, k, R, { band: [900, 1760] });
  rungs(3, 1);
  num('900 – 1,760 suns', 640, 150, t, 'nine hundred', 30, 'center');
  label('a range this wide', 1176, 620 - 30, on(t, 'notice how wide'), 22, coral, 'right', 'caps');
  tag(t, 'radii to scale');
}

// ── 10 The top rung ───────────────────────────────────────────────────────
// The field around WOH G64, a frame of ESO's zoom (eso2417b): the red star at centre.
const FIELD = { u: 0.509, v: 0.5 };
function fieldShot(t: number, z0: number, rate: number, title: string, sub2: string, a2: number) {
  fill();
  const z = z0 + rate * t;
  framed(P.fieldF, W / 2, H / 2, W + 80, H + 80, z, 0.52, 0.5);
  const [x, y] = framedPoint(P.fieldF, W / 2, H / 2, W + 80, H + 80, z, 0.52, 0.5, FIELD.u, FIELD.v);
  ringAt(x, y, 30, ease(t, 0.3, 1.3), cream, 2.5);
  label(title, x + 46, y - 34, ease(t, 0.5, 1.4), 26, ink, 'left', 'title');
  label(sub2, x + 48, y + 2, a2, 20, cream);
  cap('Field around WOH G64 · eso2417b: ' + CRED_B_SHORT, t);
}
function fieldWoh(t: number) {
  fieldShot(t, 1.06, 0.03, 'WOH G64', 'the top rung', ease(t, 0.9, 1.8));
}
function fieldRank(t: number) {
  fieldShot(t, 1.12, 0.02, 'one of the largest stars known', 'in the Large Magellanic Cloud', ease(t, 0.9, 1.8));
}
function rungWoh(t: number, g: number) {
  const k = 36,
    R1 = 1730,
    R2 = 1540,
    show2 = on(t, '1540', 1),
    R = mix(R1, R2, show2);
  ruler(t, g, k, R * ease(t, 0, 2), { ghost: show2 > 0.01 ? R1 : 0 });
  label('WOH G64', 104, 150, ease(t, 0.3, 1.2), 34, ink, 'left', 'title');
  label('Ohnaka et al. 2008', 704, 300 - 116, on(t, 'in 2008'), 18, muted);
  num('≈ 1,730 suns', 704, 300 - 80, t, '1730', 28);
  label('Levesque et al. 2009', 704, 300 - 20, on(t, 'emily levesque'), 18, muted);
  num('≈ 1,540 suns', 704, 300 + 16, t, '1540', 28);
  tag(t, 'radii to scale');
}
function paperQ(t: number) {
  // A journal title page, set on cream paper.
  fill('#e9e2d6');
  const pg = c.createLinearGradient(0, 0, W, H);
  pg.addColorStop(0, '#efe7da');
  pg.addColorStop(1, '#d9cfc0');
  c.fillStyle = pg;
  c.fillRect(-40, -40, W + 80, H + 80);
  halo = false;
  label('THE ASTRONOMICAL JOURNAL · 2009', 160, 170, ease(t, 0, 0.6), 18, '#5b4a63', 'left', 'caps');
  label('The Physical Properties of the', 160, 260, ease(t, 0.1, 0.8), 40, paperInk, 'left', 'title');
  label('Red Supergiant WOH G64:', 160, 316, ease(t, 0.2, 0.9), 40, paperInk, 'left', 'title');
  label('The Largest Star Known', 160, 372, ease(t, 0.3, 1.0), 40, paperInk, 'left', 'title');
  const qx = 160 + 'The Largest Star Known'.length * 40 * 0.5 + 6;
  label('?', qx, 372, ease(t, 0.3, 1.0), 40, paperInk, 'left', 'title');
  ringAt(qx + 10, 358, 34, on(t, 'the largest star', 1), '#b0303c', 3);
  label('E. M. Levesque, P. Massey, B. Plez, K. A. G. Olsen', 160, 440, ease(t, 0.5, 1.2), 20, '#5b4a63');
  halo = true;
}
function rungWohOrbits(t: number, g: number) {
  ruler(t, g, 36, 1540, { inside: ['Jupiter'] });
  rungs(4, 1);
  label('beyond the orbit of Jupiter', 640, 150, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
  tag(t, 'radii to scale');
}
function sunsInside(t: number, g: number) {
  deep(g, 0.3, 60);
  const R = 270,
    cx = 640,
    cy = 380;
  giantStar(cx, cy, R, t, 0, 0.45);
  const n = Math.floor(2400 * ease(t, 0, 2.2));
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996,
      d = R * Math.sqrt(i / 2400);
    dot(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2, '#ffe8b0');
  }
  label('several billion Suns would fit inside', 640, 150, ease(t, 0.2, 0.9), 28, ink, 'center', 'title');
  tag(t, 'schematic · dots not to scale');
}
function lumLamp(t: number, g: number) {
  deep(g, 0.3, 60);
  const n = Math.round(280 * ease(t, 0.2, cue('280000') + 0.4)),
    cols = 28;
  for (let i = 0; i < n; i++) {
    const x = 270 + (i % cols) * 27,
      y = 250 + Math.floor(i / cols) * 34;
    lensGlow(x, y, 13, '#ffe8b0', 0.5);
    dot(x, y, 4, '#fffbea');
  }
  label('each dot = 1,000 Suns of light', 640, 640, ease(t, 0.3, 1), 20, muted, 'center', 'caps');
  num('≈ 280,000 × the Sun’s light', 640, 170, t, '280000', 30, 'center');
  tag(t, 'schematic', 110, 600);
}

// ── 11 Why biggest is slippery ────────────────────────────────────────────
function noEdge(t: number, g: number) {
  deep(g, 0.35, 70);
  const cx = 520,
    cy = 380,
    R = 200;
  for (let i = 0; i < 9; i++) lensGlow(cx, cy, R * (1 + i * 0.28), i % 2 ? brick : wine, 0.22);
  giantStar(cx, cy, R, t, 0, 1, 0.5);
  for (let i = 0; i < 90; i++) {
    const a = hash(i) * tau + 0.06 * t * (0.5 + hash(i + 3)),
      d = R * (1.25 + ((0.9 * hash(i + 7) + 0.05 * t) % 1.2));
    dot(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.6, '#c46d65');
  }
  // Three possible edges, labelled on the right at different heights so they never touch.
  const radii: [number, string, number][] = [
    [0.85, 'edge in one kind of light', -0.18],
    [1.15, 'edge in another', 0.26],
    [1.6, 'edge of the dust', 0.62],
  ];
  radii.forEach(([f, s, ang], i) => {
    const a = ease(t, cue('no sharp edge') + i * 1.3, cue('no sharp edge') + i * 1.3 + 1),
      rr = R * f * (1 + 0.03 * Math.sin(t * 0.9 + i));
    ringAt(cx, cy, rr, a, '#fff1eacc', 2, [7, 7]);
    // Labels sit outside the largest ring, joined to their ring by a leader.
    const dx = cx + rr * Math.cos(ang),
      dy = cy + rr * Math.sin(ang),
      ly = 336 + i * 96;
    dot(dx, dy, 4 * a, cream);
    if (a > 0.01) line([[dx, dy], [868, ly - 6]], `rgba(255,241,234,${0.6 * a})`, 1.2);
    label(s, 880, ly, a, 18, cream);
  });
  label('the biggest star ever photographed?', 640, 140, ease(t, 0.3, 1.2) * (1 - on(t, 'no one can say')), 26, ink, 'center', 'title');
  label('no one can say', 640, 140, on(t, 'no one can say'), 30, ink, 'center', 'title');
  tag(t);
}
function vyPhoto(t: number) {
  fill();
  // 1,370 px Hubble panel shown at 760 px wide (≥ 1.5 source px per screen px).
  framed(P.vycma, 800, 370, 760, 660, 1.0 + 0.004 * t, 0.52, 0.47);
  label('VY Canis Majoris', 104, 150, ease(t, 0.3, 1.2), 34, ink, 'left', 'title');
  label('estimates around 1,400 suns', 106, 190, ease(t, 0.7, 1.5), 20, cream);
  cap('VY Canis Majoris · Hubble · NASA, ESA and R. Humphreys (Univ. of Minnesota)', t);
}
function dustNotStar(t: number, g: number) {
  deep(g, 0.3, 70);
  cocoon(640, 370, 260, 190, -0.25, 1);
  ringAt(640, 370, 16, ease(t, 0.6, 1.4), cream, 2, [4, 4]);
  label('what the close-up shows: dust', 640, 140, ease(t, 0.2, 1), 26, ink, 'center', 'title');
  label('the star, hidden inside', 660, 410, ease(t, 0.8, 1.6), 18, cream, 'left', 'caps');
  tag(t);
}
function rungTease(t: number, g: number) {
  ruler(t, g, 36, 1540, { ghost: 800 });
  rungs(4, 1);
  label('nowhere near this big anymore?', 640, 150, ease(t, 0.3, 1.2), 28, ink, 'center', 'title');
  tag(t, 'radii to scale');
}

// ── 12 How a star gets this big ───────────────────────────────────────────
function n11Birth(t: number) {
  fill();
  framed(P.n11, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.012 * t, 0.5, 0.45);
  label('how does a star swell like this?', 104, 150, ease(t, 0.3, 1.2), 28, ink, 'left', 'title');
  label('massive stars are born in clouds like N11, in the same galaxy', 106, 190, ease(t, 1.2, 2.2), 20, cream);
  cap('N11, Large Magellanic Cloud · NASA, ESA, J. Maíz Apellániz (IAA)', t);
}
function massBirth(t: number, g: number) {
  deep(g, 0.3, 70);
  // Suns pile onto the left pan one by one; the beam, tipped by the star, comes level at 25.
  const n = Math.round(25 * ease(t, 0.2, 2.4)),
    settle = ease(t, 2.3, 3.2),
    tilt = 0.1 * (1 - n / 25) + 0.025 * Math.sin((t - 2.3) * 7) * settle * (1 - settle);
  line([[640, 300], [640, 600]], '#d9cfc0', 6);
  line([[560, 600], [720, 600]], '#d9cfc0', 6);
  c.save();
  c.translate(640, 300);
  c.rotate(tilt);
  line([[-420, 0], [420, 0]], '#d9cfc0', 6);
  let i = 0;
  for (let row = 0; row < 5 && i < n; row++)
    for (let j = 0; j < 7 - row && i < n; j++, i++) {
      const x = -420 + 23 + j * 46 + row * 23,
        y = -30 - row * 40;
      sphere(x, y, 20, ['#fffbea', '#ffe8b0', '#f0c271', '#7a4a2e']);
    }
  giantStar(420, -70, 60, t, 0, 1, 0.6);
  c.restore();
  dot(640, 300, 9, '#d9cfc0');
  label(n + (n === 1 ? ' Sun' : ' Suns'), 360, 380, ease(t, 0.3, 0.8), 26, ink, 'center', 'title');
  label('born with about 25 Suns of mass', 640, 636, ease(t, 0.6, 1.4), 26, ink, 'center', 'title');
  tag(t, 'schematic', 110, 120);
}
function coreClock(t: number, g: number) {
  deep(g, 0.3, 60);
  const k = ease(t, 0.2, 2.2);
  c.fillStyle = '#f0c27188';
  c.fillRect(180, 260, 920 * k, 40);
  label('a Sun-like star: ≈ 10 billion years', 180, 240, ease(t, 0.2, 0.9), 22, cream);
  c.fillStyle = coral;
  c.fillRect(180, 420, Math.max(2, 0.92 * k), 40);
  ringAt(182, 440, 30, ease(t, 1.2, 2), cream, 2);
  label('a 25-Sun star: less than 10 million years', 180, 400, ease(t, 0.6, 1.3), 22, cream);
  label('a thousand times shorter', 230, 520, ease(t, 1.6, 2.4), 20, coral, 'left', 'caps');
  tag(t);
}
function swell(t: number, g: number) {
  deep(g, 0.3, 60);
  const k = ease(t, 0.3, 4.5),
    R = mix(120, 290, k),
    rc = mix(60, 26, k);
  giantStar(640, 380, R, t, mix(0.8, 0, k), 1, 0.6);
  lensGlow(640, 380, rc * 2.4, '#fffbea', 0.9);
  sphere(640, 380, rc, ['#ffffff', '#fffbea', '#ffe8b0', '#f0c271']);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * tau + 0.3;
    arrow(640 + Math.cos(a) * (R + 10), 380 + Math.sin(a) * (R + 10), 640 + Math.cos(a) * (R + 50), 380 + Math.sin(a) * (R + 50), '#fff1ea99', 2);
  }
  label('core contracts and heats up', 640, 150, ease(t, 0.4, 1.2), 24, ink, 'center', 'title');
  label('outer layers balloon and cool', 640, 690 - 40, on(t, 'outer layers', 1), 22, cream, 'center', 'caps');
  tag(t, 'schematic', 110, 600);
}
// Approximate star colours by temperature (blackbody, display-graded), for the strip.
const bbStops: [number, string][] = [
  [2500, '#ff7a3d'],
  [3400, '#ff9c5c'],
  [4800, '#ffd1a0'],
  [5800, '#fff1e0'],
  [7500, '#f3f1ff'],
  [10000, '#cad7ff'],
];
function colourTemp(t: number, g: number) {
  deep(g, 0.3, 60);
  const x0 = 180,
    x1 = 1100,
    y = 470,
    T0 = 2500,
    T1 = 10000;
  const X = (T: number) => mix(x0, x1, (T - T0) / (T1 - T0));
  c.fillStyle = grad(x0, 0, x1 - x0, 0, bbStops.map(([T, col]) => col));
  c.globalAlpha = ease(t, 0.2, 1);
  c.fillRect(x0, y, x1 - x0, 22);
  c.globalAlpha = 1;
  label('cooler', x0, y - 16, 1, 18, muted, 'left', 'caps');
  label('hotter', x1, y - 16, 1, 18, muted, 'right', 'caps');
  const a1 = on(t, 'three thousand four', 1),
    a2 = on(t, 'three fifths', 1);
  giantStar(X(3400), 290, 110, t, 0, ease(t, 0, 1));
  line([[X(3400), y - 8], [X(3400), y + 30]], cream, 2);
  num('≈ 3,400 K', X(3400), y + 70, t, 'three thousand four', 26, 'center');
  sphere(X(5772), 290, 44 * Math.max(0.01, a2), ['#ffffff', '#fffbea', '#ffe8b0', '#c4884a']);
  if (a2 > 0.01) line([[X(5772), y - 8], [X(5772), y + 30]], cream, 2);
  label('the Sun ≈ 5,800 K', X(5772), y + 70, a2, 22, cream, 'center');
  const rs = cue('that is a red');
  label('about three-fifths as hot', 640, 150, a2 * (1 - ease(t, rs - 0.1, rs + 0.25)), 26, ink, 'center', 'title');
  label('a red supergiant, near the end of its life', 640, 150, ease(t, rs + 0.35, rs + 0.8), 26, ink, 'center', 'title');
  void a1;
  tag(t);
}

// ── 13 The slow heartbeat (OGLE-III photometry) ───────────────────────────
type Pt = [number, number];
const ogI = (ogle as { I: Pt[]; V: Pt[] }).I,
  ogV = (ogle as { I: Pt[]; V: Pt[] }).V;
function curveAxes(x0: number, x1: number, y0: number, y1: number, yr0: number, yr1: number, a: number) {
  c.save();
  c.globalAlpha *= a;
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  for (let yr = Math.ceil(yr0); yr <= yr1; yr++) {
    const x = mix(x0, x1, (yr - yr0) / (yr1 - yr0));
    line([[x, y1], [x, y1 + 8]], '#c9b9dd88', 1.5);
    if (yr % 2 === 1 || yr1 - yr0 < 10) label(String(yr), x, y1 + 32, a, 18, muted, 'center');
  }
  c.restore();
  label('brighter ↑', x0 + 8, y0 - 14, a, 18, muted, 'left');
}
function plotPts(pts: Pt[], x0: number, x1: number, y0: number, y1: number, yr0: number, yr1: number, m0: number, m1: number, upto: number, color: string, r = 2.6) {
  let prev: Pt | null = null;
  for (const [yr, m] of pts) {
    if (yr > upto) break;
    const x = mix(x0, x1, (yr - yr0) / (yr1 - yr0)),
      y = mix(y0, y1, (m - m0) / (m1 - m0));
    if (prev && yr - prev[0] < 0.25) line([prev, [x, y]], color + '66', 1.4);
    dot(x, y, r, color);
    prev = [x, y];
  }
  return prev;
}
const C13 = { x0: 170, x1: 1110, y0: 190, y1: 560 };
// Two successive OGLE-III brightness maxima (smoothed I band): 2005.9 and 2008.3.
const BEAT = [2005.9, 2.4];
function oglePulse(t: number, g: number) {
  deep(g, 0.25, 50);
  const { x0, x1, y0, y1 } = C13;
  curveAxes(x0, x1, y0, y1, 2001.5, 2009.6, ease(t, 0, 0.8));
  const upto = mix(2001.5, 2009.6, ease(t, 0.4, 9));
  const e = plotPts(ogI, x0, x1, y0, y1, 2001.5, 2009.6, 12.0, 13.9, upto, '#f3b9a2');
  if (e) lensGlow(e[0], e[1], 18, '#fff1ea', 0.8);
  label('WOH G64 · OGLE-III, near-infrared (I band)', x0 + 120, 140, ease(t, 0.2, 1), 20, cream, 'left', 'caps');
  const a = on(t, 'roughly every two', 1);
  if (a > 0.01) {
    const xa = mix(x0, x1, (BEAT[0] - 2001.5) / 8.1),
      xb = mix(x0, x1, (BEAT[0] + BEAT[1] - 2001.5) / 8.1);
    c.save();
    c.globalAlpha = a;
    arrow((xa + xb) / 2, y0 + 4, xa, y0 + 4, cream, 2);
    arrow((xa + xb) / 2, y0 + 4, xb, y0 + 4, cream, 2);
    c.restore();
    label('one slow beat, ≈ 2½ years', (xa + xb) / 2, y0 + 34, a, 18, cream, 'center', 'caps');
  }
  cap('Data: OGLE-III (Udalski et al.), Warsaw University Observatory', t);
}
function dustShells(t: number, g: number) {
  deep(g, 0.3, 50);
  const cx = 300,
    cy = 380,
    R = 120 * (1 + 0.06 * Math.sin(t * 2));
  // Shells leave the star with each beat, cool, and condense into dust grains.
  for (let s = 0; s < 6; s++) {
    const age = (t * 0.45 + s / 6) % 1,
      r = mix(R, 820, age);
    ringAt(cx, cy, r, 1, `rgba(243,185,162,${0.35 * (1 - age) * (1 - ease(age, 0.3, 0.6))})`, 3);
    if (age > 0.3)
      for (let i = 0; i < 50; i++) {
        const a = hash(i + s * 50) * tau;
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, 1.8, `rgba(196,109,101,${0.8 * (1 - age)})`);
      }
  }
  giantStar(cx, cy, R, t, 0, 1, 0.6);
  const v = on(t, 'swallows much', 1),
    ir = on(t, 'glows in the infrared', 1);
  arrow(cx + R + 20, cy - 60, mix(cx + R + 300, cx + R + 120, v), cy - 60, '#fffbea', 3);
  label('visible light, swallowed', 800, cy - 92, v, 20, cream);
  arrow(cx + R + 20, cy + 60, cx + R + 520, cy + 60, coral, 3 * Math.max(0.01, ir));
  label('re-emitted as infrared', 800, cy + 108, ir, 20, coral);
  label('gas lifted off, cooled into dust', 640, 140, on(t, 'that gas cooled', 1), 26, ink, 'center', 'title');
  tag(t);
}
function ogleFalter(t: number, g: number) {
  deep(g, 0.25, 50);
  const { x0, x1, y0, y1 } = C13,
    yr0 = 2001.5,
    yr1 = 2016;
  curveAxes(x0, x1, y0, y1, yr0, yr1, 1);
  plotPts(ogI, x0, x1, y0, y1, yr0, yr1, 12.0, 13.9, 2010, '#f3b9a2', 2.2);
  const X = (yr: number) => mix(x0, x1, (yr - yr0) / (yr1 - yr0));
  const a1 = on(t, 'around 2011', 1),
    a2 = on(t, 'two years later', 1);
  c.save();
  c.globalAlpha = 0.35 * a1;
  c.fillStyle = wine;
  c.fillRect(X(2011), y0, X(2012) - X(2011), y1 - y0);
  c.globalAlpha = 0.45 * a2;
  c.fillStyle = '#f0c271';
  c.fillRect(X(2013.5), y0, X(2014.5) - X(2013.5), y1 - y0);
  c.restore();
  label('strong dimming', X(2011.5), y0 + 30, a1, 18, cream, 'center', 'caps');
  label('?', X(2014), (y0 + y1) / 2, a2, 60, ink, 'center', 'title');
  label('2013–14', X(2014), y1 - 20, a2, 18, cream, 'center', 'caps');
  label('OGLE-III data to 2009; later events as reported', x0 + 120, 140, ease(t, 0.2, 1), 18, muted, 'left', 'caps');
  cap('Data: OGLE-III. Shaded years from Muñoz-Sánchez et al. 2026', t);
}

// ── 14 The year it changed colour (mid-point re-hook) ─────────────────────
function vistaHook(t: number) {
  fill();
  const k = ease(t, 0, 12),
    z = mix(1.0, 1.08, k),
    fx = mix(0.62, 0.72, k);
  framed(P.vistaCrop, W / 2, H / 2, 1180, 664, z, fx, 0.5);
  const [x, y] = framedPoint(P.vistaCrop, W / 2, H / 2, 1180, 664, z, fx, 0.5, 0.748, 0.5);
  ringAt(x, y, 26, ease(t, 0.4, 1.4), cream, 2.5);
  const sw = cue('after two thousand');
  label('here the story turns', 104, 150, ease(t, 0.3, 1.2) * (1 - ease(t, sw - 0.1, sw + 0.25)), 28, ink, 'left', 'title');
  label('its infrared spectrum changed after 2009', 104, 150, ease(t, sw + 0.35, sw + 0.8), 26, ink, 'left', 'title');
  label('WOH G64', x + 36, y - 30, ease(t, 0.6, 1.5), 22, cream, 'left', 'caps');
  cap('WOH G64 in the LMC · ESO/VMC Survey (VISTA)', t);
}
function ogleTel(t: number, g: number) {
  deep(g, 0.25, 60);
  // The source photo is small (800 px): shown as a print, not stretched to the frame.
  // Never wider than 533 px (≥ 1.5 source px per screen px), including the push; it slides in.
  const s = 1.0 + 0.01 * Math.min(t, 10),
    px = mix(300, 440, ease(t, 0, 1.4)),
    pw = 480 * s,
    ph = 345 * s;
  framed(P.ogleTel, px, 380, pw, ph, 1.0, 0.5, 0.5);
  c.strokeStyle = '#fff1ea55';
  c.lineWidth = 1.5;
  c.strokeRect(px - pw / 2, 380 - ph / 2, pw, ph);
  label('OGLE', 790, 300, ease(t, 0.3, 1.2), 40, ink, 'left', 'title');
  label('the Warsaw Telescope, 1.3 m', 792, 340, ease(t, 0.6, 1.4), 20, cream);
  label('Las Campanas Observatory, Chile', 792, 372, ease(t, 0.8, 1.6), 20, cream);
  label('watching the star for years', 792, 430, on(t, 'for years', 1), 20, coral, 'left', 'caps');
  cap('Photo: P. Pietrukowicz, CC BY-SA 4.0 (Wikimedia Commons) · adapted: graded', t);
}
function ogleSurvey(t: number, g: number) {
  deep(g, 0.25, 50);
  const { x0, x1, y0, y1 } = C13;
  curveAxes(x0, x1, y0, y1, 2001.5, 2009.6, ease(t, 0, 0.8));
  const upto = mix(2001.5, 2009.6, ease(t, 0.3, 8));
  plotPts(ogI, x0, x1, y0, mix(y0, y1, 0.42), 2001.5, 2009.6, 12.0, 13.9, upto, '#f3b9a2', 2.2);
  plotPts(ogV, x0, x1, mix(y0, y1, 0.55), y1, 2001.5, 2009.6, 17.4, 19.1, upto, '#fff1ea', 3);
  label('near-infrared (I)', x1, y0 + 10, ease(t, 0.6, 1.4), 18, '#f3b9a2', 'right', 'caps');
  label('visible (V), very faint', x1, mix(y0, y1, 0.55) + 6, ease(t, 0.9, 1.7), 18, cream, 'right', 'caps');
  label('its records: OGLE-III, 2001–2009', x0 + 120, 140, ease(t, 0.2, 1), 20, cream, 'left', 'caps');
  cap('Data: OGLE-III photometry of WOH G64 (OGLE-LMC-LPV-06819)', t);
}
function colourJump(t: number, g: number) {
  deep(g, 0.3, 60);
  // Flux relative to mid-2013 (each bar starts at 1): V brightened by ~2 mag (ΔV ≈ −2, ×6.3), I hardly changed.
  const k = ease(t, cue('the star brightened'), cue('the star brightened') + 2.5),
    base = 560,
    unit = 56;
  const bars: [string, number, string][] = [
    ['visible light (V)', mix(1, 6.3, k), '#fff1ea'],
    ['near-infrared (I)', 1.05, '#f3b9a2'],
  ];
  bars.forEach(([n, f, col], i) => {
    const x = 420 + i * 440;
    c.fillStyle = col + 'cc';
    c.fillRect(x - 70, base - f * unit, 140, f * unit);
    line([[x - 90, base - unit], [x + 90, base - unit]], '#fff1ea88', 1.5);
    label(n, x, base + 40, 1, 20, muted, 'center', 'caps');
  });
  label('mid-2013 = 1', 420 - 100, base - unit + 6, 1, 18, muted, 'right');
  label('mid-2013 → mid-2014', 640, 150, ease(t, 0.3, 1.2), 24, cream, 'center', 'caps');
  num('ΔV ≈ −2 magnitudes', 520, base - 6.3 * unit + 10, t, 'two magnitudes', 28);
  label('≈ 6 × brighter', 520, base - 6.3 * unit + 48, on(t, 'roughly six'), 22, cream);
  label('hardly changed', 860, base - unit - 30, on(t, 'hardly changed'), 22, cream, 'center');
  tag(t, 'schematic · relative flux · Muñoz-Sánchez et al. 2026');
}
function colourSwatch(t: number, g: number) {
  deep(g, 0.3, 60);
  const k = ease(t, 0.2, 2.2);
  giantStar(640, 380, 220, t, 0.75 * k);
  label('much bluer, in a single year', 640, 150, ease(t, 0.2, 0.9), 28, ink, 'center', 'title');
  tag(t);
}

// ── 15 The missing teeth ──────────────────────────────────────────────────
function prism(t: number, g: number) {
  deep(g, 0.3, 60);
  giantStar(180, 360, 60, t, 0, 1, 0.5);
  const k = ease(t, 0.2, 1.5);
  line([[240, 360], [mix(240, 560, k), 360]], '#fff1ea', 4);
  c.save();
  c.fillStyle = '#c9b9dd33';
  c.strokeStyle = '#e8e4ff';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(640, 230);
  c.lineTo(740, 460);
  c.lineTo(540, 460);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
  const s = ease(t, 1.2, 2.6);
  if (s > 0.01) {
    c.save();
    c.globalAlpha = s;
    c.fillStyle = grad(700, 0, 480, 0, ['#7d6fd0', '#a9c4ff', '#c6f0c0', '#ffe8b0', '#f3b9a2', '#c46d65']);
    c.beginPath();
    c.moveTo(700, 360);
    c.lineTo(1180, 260);
    c.lineTo(1180, 480);
    c.closePath();
    c.fill();
    c.restore();
  }
  label('a spectrum: the star’s fingerprint', 640, 140, on(t, 'fingerprint', 1), 26, ink, 'center', 'title');
  tag(t);
}
// TiO band heads (Å), schematic depths: the saw-tooth "teeth" of a cool red supergiant.
const tio = [5167, 5448, 5847, 6159, 6651, 7054, 7589, 8432];
function spectrum(x0: number, x1: number, y: number, h: number, teeth: number, emission: number, t: number, color = '#f3b9a2', w = 2.2, blurTeeth = 0) {
  const pts = path((u) => {
    const lam = mix(5000, 9000, u);
    let f = 0.35 + 0.55 * u;
    for (const b of tio) {
      const d = lam - b;
      if (d > 0 && d < 260) f -= teeth * 0.42 * (1 - d / 260) * (1 - blurTeeth * 0.6) * (blurTeeth ? 1 - Math.exp(-d / 25) : 1);
    }
    for (const [l, s] of [
      [5876, 1],
      [6563, 1.4],
      [6678, 0.8],
      [7065, 0.7],
    ] as [number, number][])
      f += emission * s * 0.55 * Math.exp(-(((lam - l) / 14) ** 2));
    f += 0.012 * Math.sin(lam * 0.21 + t * 0.2);
    return [mix(x0, x1, u), y - h * f];
  }, 600);
  line(pts, color, w);
}
function tioComb(t: number, g: number) {
  deep(g, 0.25, 50);
  const x0 = 170,
    x1 = 1110;
  line([[x0, 560], [x1, 560]], '#c9b9dd66', 1.5);
  spectrum(x0, x1, 560, 380, ease(t, 0.3, 3), 0, t);
  label('wavelength →', x1, 596, 1, 16, muted, 'right', 'caps');
  const a = on(t, 'titanium oxide', 1);
  tio.slice(2).forEach((b, i) => {
    const x = mix(x0, x1, (b - 5000) / 4000);
    line([[x, 210], [x, 240]], `rgba(255,241,234,${a})`, 2);
  });
  label('titanium oxide (TiO) bands', 640, 190, a, 22, cream, 'center', 'caps');
  label('the teeth were always there', 640, 140, on(t, 'those teeth', 1), 26, ink, 'center', 'title');
  tag(t, 'schematic');
}
/** Sourced TiO comparison (no drawn spectra): each epoch's published spectral type and whether the
 * titanium-oxide bands are present. 1986–2021: Muñoz-Sánchez et al. 2026; SALT 2024–25: van Loon &
 * Ohnaka 2026. `rows(i)` fades each epoch in, `saltA` adds the SALT column, `gone` marks the loss. */
function tioTable(t: number, rows: (i: number) => number, saltA: number, gone: number, lines = 0) {
  const x0 = 130,
    x1 = 1150,
    y0 = 236,
    y1 = 520,
    cx = (i: number) => 350 + i * 115;
  c.save();
  c.fillStyle = '#0d0a1ecc';
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.strokeStyle = '#c9b9dd44';
  c.lineWidth = 1.2;
  c.strokeRect(x0, y0, x1 - x0, y1 - y0);
  line([[x0 + 16, 320], [x1 - 16, 320]], '#c9b9dd44', 1);
  c.restore();
  label('year', x0 + 24, 290, 1, 18, muted, 'left', 'caps');
  label('type', x0 + 24, 370, 1, 18, muted, 'left', 'caps');
  label('TiO bands', x0 + 24, 440, 1, 18, muted, 'left', 'caps');
  label('emission lines', x0 + 24, 494, lines, 18, muted, 'left', 'caps');
  const tick = (x: number, y: number, a: number, col: string) => {
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha *= a;
    line([[x - 16, y], [x - 4, y + 13], [x + 18, y - 16]], col, 4);
    c.restore();
  };
  const cross = (x: number, y: number, a: number) => {
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha *= a;
    line([[x - 14, y - 14], [x + 14, y + 14]], coral, 4);
    line([[x - 14, y + 14], [x + 14, y - 14]], coral, 4);
    c.restore();
  };
  tioRows.forEach(([yr, type, tio], i) => {
    const a = rows(i),
      x = cx(i);
    if (a <= 0.01) return;
    label(yr, x, 290, a, 24, ink, 'center', 'title');
    label(type, x, 370, a, 20, tio ? cream : '#f0c271', 'center', 'caps');
    if (tio) tick(x, 434, a, cream);
    else cross(x, 434, a * gone);
    if (!tio) tick(x, 488, a * lines, '#f0c271');
  });
  if (saltA > 0.01) {
    const x = cx(6);
    c.save();
    c.globalAlpha *= saltA;
    c.fillStyle = '#c46d6533';
    c.fillRect(x - 56, y0 + 8, 112, y1 - y0 - 16);
    c.restore();
    label('2024–25', x, 290, saltA, 22, ink, 'center', 'title');
    label('SALT', x, 370, saltA, 20, coral, 'center', 'caps');
    tick(x, 434, saltA, cream);
  }
}
const tioRows: [string, string, boolean][] = [
  ['1986', 'M7.5', true],
  ['1995', 'M7.5e', true],
  ['2007', 'M6', true],
  ['2008', 'M5', true],
  ['2016', 'B[e]', false],
  ['2021', 'B[e]', false],
];
/** ch15: the table over the Paranal sky; one photo, pushing in across both beats. */
const tioZ = (g: number) => 1.04 + 0.012 * (g - shotStart('specCards'));
function tioBack(g: number) {
  fill();
  framed(P.paranalSky, W / 2, H / 2, W + 80, H + 80, tioZ(g), 0.62, 0.62);
  c.fillStyle = '#0d0a1e66';
  c.fillRect(-40, -40, W + 80, H + 80);
}
function specCards(t: number, g: number) {
  tioBack(g);
  tioTable(t, (i) => (i < 4 ? on(t, tioRows[i][0], 0.6) : 0), 0, 0);
  label('for WOH G64, the teeth were always there', 104, 150, ease(t, 0.3, 1.2) * (1 - on(t, 'all show them')), 26, ink, 'left', 'title');
  label('1986 to 2008: every spectrum shows them', 104, 150, on(t, 'all show them', 1), 26, ink, 'left', 'title');
  cap('Spectral types: Muñoz-Sánchez et al. 2026 · photo: Paranal · ESO/N. Schafer (CC BY 4.0)', t);
}
function specLater(t: number, g: number) {
  tioBack(g);
  tioTable(t, (i) => (i < 4 ? 1 : ease(t, 0.4 + (i - 4) * 0.9, 1.2 + (i - 4) * 0.9)), 0, on(t, 'titanium oxide was', 1), on(t, 'bright emission', 1));
  label('then: completely different', 104, 150, ease(t, 0.4, 1.3) * (1 - on(t, 'titanium oxide was')), 28, ink, 'left', 'title');
  label('the TiO bands were gone', 104, 150, on(t, 'titanium oxide was', 1) * (1 - on(t, 'bright emission')), 28, coral, 'left', 'title');
  label('glowing gas had taken their place', 104, 150, on(t, 'bright emission', 1), 28, '#f0c271', 'left', 'title');
  cap('2016: VLT X-shooter · 2021 spectra · types from Muñoz-Sánchez et al. 2026', t);
}
// ── 17 The yellow verdict ─────────────────────────────────────────────────
function paperCard(t: number, lines: string[], meta: string[], kicker: string) {
  const pg = c.createLinearGradient(0, 0, W, H);
  pg.addColorStop(0, '#efe7da');
  pg.addColorStop(1, '#d9cfc0');
  c.fillStyle = pg;
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let x = 0; x <= W; x += W / 24) line([[x, 0], [x, H]], '#b9b0a222', 1);
  halo = false;
  label(kicker, 150, 170, ease(t, 0, 0.6), 18, '#5b4a63', 'left', 'caps');
  lines.forEach((s, i) => label(s, 150, 250 + i * 56, ease(t, 0.1 + i * 0.12, 0.8 + i * 0.12), 40, paperInk, 'left', 'title'));
  meta.forEach((s, i) => label(s, 150, 260 + lines.length * 56 + 20 + i * 34, ease(t, 0.6 + i * 0.2, 1.3 + i * 0.2), 20, '#5b4a63'));
  halo = true;
}
/** A paper's first page floating over a real photo that keeps pushing in. `focus` 0..1 moves in on
 * the title; `a` fades the page. Page text follows the page (no scaling of the text itself). */
function paperOver(t: number, img: string, z: number, fx: number, fy: number, lines: string[], meta: string[], kicker: string, focus = 0, a = 1, mark = 0) {
  fill();
  framed(P[img], W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  c.fillStyle = '#0d0a1e80';
  c.fillRect(-40, -40, W + 80, H + 80);
  if (a <= 0.01) return;
  // All page text stays between y 200 and 556, where labels follow the camera: lines never split.
  const sc = mix(0.94, 1.06, focus),
    px = 640,
    py = mix(384, 396, focus),
    pw = 860,
    ph = 400;
  const P0 = (lx: number, ly: number) => [px + sc * lx, py + sc * ly] as [number, number];
  c.save();
  c.globalAlpha *= a;
  c.shadowColor = 'rgba(0,0,0,0.55)';
  c.shadowBlur = 40;
  c.shadowOffsetY = 12;
  const pg = c.createLinearGradient(px - (sc * pw) / 2, 0, px + (sc * pw) / 2, 0);
  pg.addColorStop(0, '#efe7da');
  pg.addColorStop(1, '#ddd3c4');
  c.fillStyle = pg;
  c.fillRect(px - (sc * pw) / 2, py - (sc * ph) / 2, sc * pw, sc * ph);
  c.restore();
  halo = false;
  const [kx, ky] = P0(-380, -130);
  label(kicker, kx, ky, a * ease(t, 0, 0.6), 18, '#5b4a63', 'left', 'caps');
  lines.forEach((s2, i) => {
    const [lx, ly] = P0(-380, -64 + i * 48);
    label(s2, lx, ly, a * ease(t, 0.1 + i * 0.12, 0.8 + i * 0.12), 34 * sc, paperInk, 'left', 'title');
  });
  meta.forEach((s2, i) => {
    const [mx, my] = P0(-380, -64 + lines.length * 48 + 18 + i * 30);
    label(s2, mx, my, a * ease(t, 0.6 + i * 0.2, 1.3 + i * 0.2), 19, '#5b4a63');
  });
  halo = true;
  if (mark > 0.01) {
    const [ex, ey] = P0(-60, -64 + 48 * (lines.length - 1) - 10);
    ellipse(ex, ey, 350 * sc, 30 * sc, 0, '#b0303c', 3, [], mark);
  }
}
/** ch17: the Athens paper over the VLT (its key spectrum is from X-shooter on the VLT). The photo
 * pushes in across all three beats (paperAthens → paperDates → paperClaim) and on into vltX. */
const vltZ = (g: number) => 1.04 + 0.012 * (g - shotStart('paperAthens'));
function athensPage(t: number, g: number, focus: number, mark = 0) {
  paperOver(
    t,
    'vlt',
    vltZ(g),
    0.55,
    0.5,
    ['The dramatic transition of the', 'extreme red supergiant WOH G64', 'to a yellow hypergiant'],
    ['G. Muñoz-Sánchez et al. · National Observatory of Athens', 'preprint November 2024 · Nature Astronomy, online 23 February 2026'],
    'NATURE ASTRONOMY · 2026',
    focus,
    1,
    mark,
  );
}
function paperAthens(t: number, g: number) {
  athensPage(t, g, 0);
  label('the Athens team', 104, 150, ease(t, 0.3, 1.1), 26, ink, 'left', 'title');
  cap('Muñoz-Sánchez et al. 2026 · photo: Very Large Telescope, Paranal · ESO (CC BY 4.0)', t);
}
function paperDates(t: number, g: number) {
  athensPage(t + 2, g, 0.45 * ease(t, 0, 1.6));
  label('preprint first, the journal fifteen months later', 104, 150, ease(t, 0.3, 1.1), 24, ink, 'left', 'title');
}
function paperClaim(t: number, g: number) {
  athensPage(t + 2, g, mix(0.45, 1, ease(t, 0, 1.4)), on(t, 'bold claim', 1.4));
  label('a bold claim', 104, 150, on(t, 'bold claim', 1), 28, ink, 'left', 'title');
}
function redToYellow(t: number, g: number) {
  deep(g, 0.3, 60);
  const k = ease(t, 0.6, 3);
  giantStar(640, 380, mix(250, 200, k), t, k);
  label('red supergiant', 640, 150, 1 - ease(k, 0, 0.45), 28, coral, 'center', 'title');
  label('→ yellow hypergiant?', 640, 150, ease(k, 0.55, 1), 28, '#f0c271', 'center', 'title');
  label('their claim', 640, 636, ease(t, 0.8, 1.6), 20, muted, 'center', 'caps');
  tag(t);
}
/** The VLT, where X-shooter took the 2016 spectra. */
function vltX(t: number, g: number) {
  fill();
  framed(P.vlt, W / 2, H / 2, W + 80, H + 80, vltZ(g), 0.55, 0.5);
  c.fillStyle = grad(0, 0, 0, H * 0.45, ['#0d0a1ecc', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, H * 0.45 + 40);
  label('July 2016 · VLT X-shooter', 104, 150, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('its infrared spectrum looks like a star of ≈ 4,800 K', 106, 190, on(t, 'four thousand eight', 1), 20, cream);
  cap('Very Large Telescope, Paranal · ESO (CC BY 4.0)', t);
}
function thermo(t: number, g: number) {
  deep(g, 0.3, 60);
  const x0 = 200,
    x1 = 1080,
    y = 420,
    T0 = 3000,
    T1 = 6000,
    X = (T: number) => mix(x0, x1, (T - T0) / (T1 - T0));
  c.fillStyle = grad(x0, 0, x1 - x0, 0, ['#ff7a3d', '#ff9c5c', '#ffd1a0', '#fff1e0']);
  c.fillRect(x0, y, x1 - x0, 20);
  for (let T = 3000; T <= 6000; T += 500) {
    line([[X(T), y + 22], [X(T), y + 32]], '#c9b9dd88', 1.5);
    label(T.toLocaleString('en-US') + ' K', X(T), y + 60, 1, 18, muted, 'center');
  }
  const k = ease(t, 0.3, 2.3),
    xm = mix(X(3400), X(4800), k);
  dot(X(3400), y + 10, 9, '#c46d65');
  label('2008 ≈ 3,400 K', X(3400), y - 40, 1, 20, cream, 'center');
  line([[xm, y - 10], [xm, y + 30]], ink, 3);
  label('2016 ≈ 4,800 K (H band)', X(4800), y - 90, ease(t, 1.8, 2.6), 24, '#f0c271', 'center', 'title');
  label('more than 1,000 degrees hotter', 640, 170, ease(t, 0.2, 1), 26, ink, 'center', 'title');
  tag(t, 'infrared spectrum fit · Muñoz-Sánchez et al. 2026');
}
function quoteAthens(t: number) {
  paperCard(t, ['“the most extreme transition', 'ever seen in the optical spectral', 'features of a RSG”'], ['Muñoz-Sánchez et al. 2026 (abstract)', 'RSG = red supergiant'], 'IN THEIR WORDS');
}

// ── 18 The shrinking rung ─────────────────────────────────────────────────
function sameLight(t: number, g: number) {
  deep(g, 0.3, 60);
  const k = ease(t, 0.5, 2.5);
  giantStar(380, 380, 220, t, 0);
  giantStar(930, 380, mix(220, 115, k), t + 4, k);
  label('cooler', 380, 650, 1, 20, coral, 'center', 'caps');
  label('hotter, same light', 930, 650, k, 20, '#f0c271', 'center', 'caps');
  label('light ∝ radius² × temperature⁴', 640, 140, ease(t, 0.3, 1.2), 26, ink, 'center', 'title');
  label('so it must be smaller', 930, 220, on(t, 'must be smaller'), 20, cream, 'center');
  tag(t, 'schematic', 110, 600);
}
function rungShrink(t: number, g: number) {
  const k = ease(t, cue('eight hundred') - 0.3, cue('eight hundred') + 2.5);
  ruler(t, g, 36, mix(1540, 800, k), { hue: 0.6 });
  rungs(4, 1, k);
  num('≈ 800 suns (if they are right)', 640, 150, t, 'eight hundred', 30, 'center');
  label('about half the old value', 640, 190, on(t, 'roughly half'), 20, cream, 'center');
  tag(t, 'radii to scale');
}
function betelSame(t: number) {
  betelAlma(t);
  label('Betelgeuse ≈ 760 suns', 104, 150, ease(t, 0.2, 1), 30, ink, 'left', 'title');
  label('about the size WOH G64 would shrink to', 106, 190, ease(t, 0.5, 1.3), 20, cream);
}
function twoCauses(t: number, g: number) {
  deep(g, 0.3, 60);
  const a1 = Math.max(ease(t, 0, 0.6), on(t, 'perhaps a companion', 1)),
    a2 = on(t, 'or perhaps the', 1);
  // Left: a companion inside the shared envelope; part of it is thrown off.
  const L = 330,
    y = 370;
  c.save();
  c.globalAlpha = a1;
  const age = (t * 0.25) % 1;
  ringAt(L, y, mix(150, 270, age), 1, `rgba(243,185,162,${0.6 * (1 - age)})`, 4);
  giantStar(L, y, 140, t, 0.5, 1, 0.6);
  hotStar(L + 70 * Math.cos(t * 1.2), y + 30 * Math.sin(t * 1.2), 8);
  c.restore();
  label('envelope partly thrown off', L, 600, a1, 20, ink, 'center', 'caps');
  // Right: a long eruption, now settling (a timeline of more than 30 years).
  const R = 920;
  c.save();
  c.globalAlpha = a2;
  giantStar(R, y - 20, 100, t + 3, 0.6, 1, 0.6);
  for (let i = 0; i < 5; i++) ringAt(R, y - 20, 124 + i * 20, 1, `rgba(196,109,101,${0.4 - i * 0.07})`, 3);
  line([[R - 180, 560], [R + 180, 560]], '#c9b9dd88', 2);
  c.fillStyle = '#c46d6588';
  c.fillRect(R - 180, 550, 270 * ease(t, cue('or perhaps the') + 1, cue('or perhaps the') + 4), 20);
  c.restore();
  label('> 30 years of eruption', R, 530, on(t, 'more than thirty'), 20, cream, 'center');
  label('settling after an eruption', R, 600, a2, 20, ink, 'center', 'caps');
  line([[640, 150], [640, 590]], '#c9b9dd33', 1.5);
  label('two possible causes', 640, 150, ease(t, 0.2, 1), 24, ink, 'center', 'title');
  tag(t, 'schematic', 110, 680);
}

// ── 19 A light that should not be there ───────────────────────────────────
function heliumLine(t: number, g: number) {
  deep(g, 0.25, 50);
  const x0 = 170,
    x1 = 1110;
  line([[x0, 520], [x1, 520]], '#c9b9dd66', 1.5);
  spectrum(x0, x1, 520, 300, 0.2, 1, t, '#ffe8b0');
  const a = on(t, 'come from helium', 1);
  for (const l of [5876, 6678, 7065]) {
    const x = mix(x0, x1, (l - 5000) / 4000);
    ringAt(x, 520 - 300 * 0.95, 26, a, coral, 2);
  }
  label('helium', mix(x0, x1, (5876 - 5000) / 4000), 150, a, 22, coral, 'center', 'caps');
  label('needs more ultraviolet than a yellow star gives', 640, 640, on(t, 'lighting up helium', 1), 22, cream, 'center');
  tag(t, 'schematic', 110, 690 - 30);
}
function binaryUV(t: number, g: number) {
  deep(g, 0.3, 60);
  giantStar(460, 380, 210, t, 0.5);
  const bx = 960,
    by = 330;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * 0.75 + (i / 8) * Math.PI * 0.5,
      u = (t * 0.6 + i * 0.13) % 1;
    const x = bx + Math.cos(a) * mix(30, 330, u),
      y = by + Math.sin(a) * mix(30, 330, u);
    lensGlow(x, y, 14, '#a99cf0', 0.6 * (1 - u));
  }
  hotStar(bx, by, 14);
  label('a much hotter partner', bx, by - 70, ease(t, 0.8, 1.6), 20, '#c9b9ff', 'center', 'caps');
  label('a rare, massive symbiotic system', 640, 640, on(t, 'symbiotic', 1), 26, ink, 'center', 'title');
  label('probably a binary', 640, 140, on(t, 'probably a binary'), 26, ink, 'center', 'title');
  tag(t, 'schematic', 110, 600);
}
function hiddenCompanion(t: number, g: number) {
  deep(g, 0.3, 60);
  const items = ['too faint?', 'hidden in dust?', 'eclipsed?'];
  items.forEach((n, i) => {
    const x = 260 + i * 380,
      y = 360,
      a = ease(t, 0.4 + i * 0.5, 1.1 + i * 0.5);
    c.save();
    c.globalAlpha = a;
    giantStar(x - 40, y, 90, t + i, 0.5, 1, 0.4);
    if (i === 0) hotStar(x + 90, y - 40, 3, 0.4);
    if (i === 1) {
      hotStar(x + 90, y - 40, 6);
      for (let j = 0; j < 14; j++) lensGlow(x + 90 + (hash(j) - 0.5) * 80, y - 40 + (hash(j + 3) - 0.5) * 80, 30, '#2e1d2d', 0.8);
    }
    if (i === 2) hotStar(x - 40 + 30 * Math.sin(t), y, 6, 0.15);
    c.restore();
    label(n, x, 560, a, 20, ink, 'center', 'caps');
  });
  label('nobody has seen the companion directly', 640, 150, ease(t, 0.2, 1), 24, ink, 'center', 'title');
  tag(t);
}
function lmcCallback(t: number) {
  fill();
  framed(P.lmcM, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.02 * t, 0.62, 0.55);
  label('the second idea from the egg', 104, 150, ease(t, 0.3, 1.2), 26, ink, 'left', 'title');
  label('something unseen, close beside the star?', 106, 190, on(t, 'something unseen', 1), 22, cream);
  cap('Large Magellanic Cloud · eso2417b: ' + CRED_B_SHORT, t);
}

// ── 20 The edge of the yellow void (H-R road map) ─────────────────────────
function hrMap(t: number, g: number) {
  deep(g, 0.25, 50);
  const x0 = 170,
    x1 = 1110,
    y0 = 140,
    y1 = 580;
  const lt0 = Math.log10(40000),
    lt1 = Math.log10(2800),
    X = (T: number) => mix(x0, x1, (Math.log10(T) - lt0) / (lt1 - lt0)),
    Y = (lL: number) => mix(y1, y0, (lL - 4.6) / (6.1 - 4.6));
  c.save();
  c.globalAlpha = ease(t, 0, 0.8);
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  c.restore();
  label('← hotter      temperature      cooler →', 640, y1 + 40, ease(t, 0, 0.8), 18, muted, 'center', 'caps');
  label('brighter ↑', x0 + 8, y0 + 24, ease(t, 0, 0.8), 18, muted, 'left');
  // Populations as soft clouds.
  const blue = Math.max(ease(t, 0.4, 1.4), ease(t, cue('hot blue stars') - 0.3, cue('hot blue stars') + 0.8)),
    red = Math.max(ease(t, 0.2, 1.2), on(t, 'red supergiants', 1));
  for (let i = 0; i < 16; i++) lensGlow(X(3500 + 600 * hash(i)), Y(4.9 + 0.7 * hash(i + 9)), 34, '#c46d65', 0.25 * red);
  for (let i = 0; i < 16; i++) lensGlow(X(12000 + 20000 * hash(i + 2)), Y(4.9 + 0.9 * hash(i + 5)), 34, '#a9c4ff', 0.25 * blue);
  label('red supergiants', X(3700), Y(4.75), red, 18, coral, 'center', 'caps');
  label('hot blue stars', X(18000), Y(4.75), blue, 18, '#c9d4ff', 'center', 'caps');
  // The yellow void, hatched.
  const v = on(t, 'yellow void', 1.2);
  if (v > 0.01) {
    c.save();
    c.beginPath();
    c.rect(X(9000), Y(6.1), X(6000) - X(9000), Y(5.4) - Y(6.1));
    c.clip();
    c.globalAlpha = v;
    c.fillStyle = '#f0c27122';
    c.fillRect(X(9000), Y(6.1), X(6000) - X(9000), Y(5.4) - Y(6.1));
    for (let k = -400; k < 400; k += 16) line([[X(9000) + k, Y(6.1)], [X(9000) + k + 200, Y(5.4)]], '#f0c27155', 1.5);
    c.restore();
    label('the yellow void', (X(9000) + X(6000)) / 2, Y(6.1) + 24, v, 20, '#f0c271', 'center', 'caps');
  }
  const un = on(t, 'unstable', 1);
  if (un > 0.01)
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * tau + t * 0.4;
      dot((X(9000) + X(6000)) / 2 + Math.cos(a) * 60 * un, Y(5.75) + Math.sin(a) * 30 * un, 2.5, '#f0c271');
    }
  // Known yellow hypergiants (schematic positions).
  const h = on(t, 'only a handful', 1);
  [[6500, 5.7], [7600, 5.85], [5600, 5.55], [8200, 5.62]].forEach(([T, L], i) => dot(X(T), Y(L), 6 * ease(h, i * 0.15, i * 0.15 + 0.4), '#ffe8b0'));
  label('known yellow hypergiants: a handful', X(9000) - 24, Y(5.75), h, 18, cream, 'right', 'caps');
  // WOH G64: where it was, and where the Athens team puts it now.
  const w = ease(t, 0.6, 1.5),
    go = on(t, 'catching a red', 2.5);
  giantStar(X(3400), Y(5.45), 16, t, 0, w, 0.6);
  label('WOH G64', X(3400), Y(5.45) - 30, w, 18, ink, 'center', 'caps');
  if (go > 0.01) {
    arrow(X(3400) - 22, Y(5.45), mix(X(3400) - 22, X(4800) + 20, go), Y(5.45), '#f0c271', 2.5);
    giantStar(X(4800), Y(5.45), 12, t, 1, go, 0.6);
    label('start of the journey?', X(4800), Y(5.45) + 44, go, 18, '#f0c271', 'center', 'caps');
  }
  tag(t, 'schematic H–R map', 110, 690 - 26);
}

// ── 21 The phoenix ────────────────────────────────────────────────────────
/** The order of events, so nobody reads the reply as coming after the print. */
function chronology(t: number, g: number) {
  deep(g, 0.3, 60);
  const x0 = 220,
    x1 = 1060,
    y = 400,
    X = (yr: number) => mix(x0, x1, (yr - 2024.5) / 1.8);
  line([[x0 - 40, y], [x1 + 40, y]], '#c9b9dd88', 2);
  for (const yr of [2025, 2026]) {
    line([[X(yr), y - 8], [X(yr), y + 8]], '#c9b9dd88', 2);
    label(String(yr), X(yr), y + 42, 1, 18, muted, 'center');
  }
  const ev: [number, string, string, string, number][] = [
    [2024.88, 'Nov 2024', 'preprint: “it turned yellow”', '#f0c271', 0.3],
    [2026.04, 'Jan 2026', 'MNRAS reply: “still red”', coral, 1.4],
    [2026.14, 'Feb 2026', 'Nature Astronomy publishes it online', '#f0c271', 2.6],
  ];
  // Stems of different heights; every label sits inside the 200–556 band, clear of the title.
  const lay: [number, number, CanvasTextAlign, number][] = [
    [-150, -160, 'left', 0],
    [90, 112, 'right', -12],
    [-60, -82, 'right', -12],
  ];
  ev.forEach(([yr, d, s, col, t0], i) => {
    const a = ease(t, t0, t0 + 0.7),
      [stem, ly, al, dx] = lay[i];
    dot(X(yr), y, 8 * a, col);
    line([[X(yr), y + Math.sign(stem) * 12], [X(yr), y + stem * a]], col + '99', 2);
    label(d, X(yr) + dx, y + ly - (stem < 0 ? 30 : 0), a, 22, ink, al, 'title');
    label(s, X(yr) + dx, y + ly + (stem < 0 ? 0 : 30), a, 18, col, al, 'caps');
  });
  label('the reply came weeks before the paper was published', 640, 150, ease(t, 3, 3.8), 24, ink, 'center', 'title');
}
/** ch21: the reply over the telescope that made its spectra (SALT). The photo keeps pushing in
 * from the page (phoenixTitle → phoenixRead) to the telescope and its observing log. */
const saltZ = (g: number) => 1.04 + 0.014 * (g - shotStart('phoenixTitle'));
const phoenixLines = ['A phoenix rises from the ashes:', 'WOH G64 is still a red', 'supergiant, for now'],
  phoenixMeta = ['J. Th. van Loon (Keele University) & K. Ohnaka', 'Monthly Notices of the RAS, online 7 January 2026'];
function phoenixTitle(t: number, g: number) {
  paperOver(t, 'salt9', saltZ(g), 0.5, 0.5, phoenixLines, phoenixMeta, 'MNRAS · 2026', 0.1 * ease(t, 0, 6));
  label('the reply', 104, 150, ease(t, 0.3, 1.1), 26, ink, 'left', 'title');
  label('K. Ohnaka: the astronomer who made the close-up', 104, 636, on(t, 'the astronomer who', 1), 20, coral, 'left', 'caps');
}
function phoenixRead(t: number, g: number) {
  paperOver(t + 2, 'salt9', saltZ(g), 0.5, 0.5, phoenixLines, phoenixMeta, 'MNRAS · 2026', mix(0.1, 1, ease(t, 0, 1.6)), 1, on(t, 'still a red', 1.4));
  label('its title reads like a verdict', 104, 150, ease(t, 0.3, 1.1), 26, ink, 'left', 'title');
  cap('photo: Southern African Large Telescope · South African Tourism, CC BY 2.0, graded', t);
}
function saltPhoto(t: number, g: number) {
  fill();
  framed(P.salt9, W / 2, H / 2, W + 80, H + 80, saltZ(g), 0.5, 0.5);
  c.fillStyle = grad(0, 0, 0, H * 0.4, ['#0d0a1ecc', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, H * 0.4 + 40);
  label('Southern African Large Telescope', 104, 150, ease(t, 0.3, 1.2), 30, ink, 'left', 'title');
  label('11 m mirror · Sutherland, South Africa', 106, 190, ease(t, 0.6, 1.4), 20, cream);
  cap('SALT, Sutherland · South African Tourism, CC BY 2.0 (Wikimedia Commons), graded', t);
}
function saltLog(t: number, g: number) {
  // The same SALT photo, still pushing in; the observing window runs along the bottom.
  fill();
  framed(P.salt9, W / 2, H / 2, W + 80, H + 80, saltZ(g), 0.5, 0.5);
  scrim(320);
  label('spectra of WOH G64, again and again', 104, 150, ease(t, 0.3, 1.2), 26, ink, 'left', 'title');
  const x0 = 560,
    x1 = 1150,
    y = 560;
  const months = ['N', 'D', 'J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  months.forEach((m, i) => {
    const x = mix(x0, x1, i / 13);
    line([[x, y - 10], [x, y + 10]], '#c9b9dd88', 1.5);
    label(m, x, y + 40, 1, 18, muted, 'center');
  });
  c.fillStyle = '#f3b9a2aa';
  c.fillRect(x0, y - 6, (x1 - x0) * ease(t, 0.2, 2.4), 12);
  label('Nov 2024', x0, y - 30, 1, 18, cream, 'center');
  label('Dec 2025', x1, y - 30, ease(t, 2, 2.6), 18, cream, 'center');
  label('observing window', 104, y + 6, ease(t, 0.5, 1.3), 18, muted, 'left', 'caps');
}

// ── 22 The teeth come back ────────────────────────────────────────────────
function saltNight(t: number) {
  fill();
  framed(P.salt6, W / 2, H / 2, W + 80, H + 80, 1.04 + 0.014 * t, 0.5, 0.55);
  c.fillStyle = '#0d0a1e70';
  c.fillRect(-40, -40, W + 80, H + 80);
  // The ch15 table again, with the new SALT column.
  tioTable(t, () => 1, on(t, 'were there', 1.2), 1, 1);
  label('the bands were back', 104, 150, on(t, 'were there', 1), 30, ink, 'left', 'title');
  label('still a red supergiant, for now', 104, 590, on(t, 'currently a red', 1), 22, coral, 'left', 'caps');
  cap('SALT, Sutherland · South African Tourism, CC BY 2.0, graded · table: Muñoz-Sánchez et al. 2026; van Loon & Ohnaka 2026', t, 1 - on(t, 'currently a red'));
}
function pairModel(t: number, g: number) {
  deep(g, 0.3, 60);
  const a1 = Math.max(ease(t, 0.3, 1.3), on(t, 'buried behind')),
    a2 = on(t, 'hot companion', 1),
    a3 = on(t, 'dominate the spectrum', 1);
  giantStar(420, 380, 200, t, 0.1, 1, 0.6);
  c.save();
  c.globalAlpha = 0.6 * a1;
  c.fillStyle = c.createRadialGradient(420, 380, 60, 420, 380, 330);
  (c.fillStyle as CanvasGradient).addColorStop(0, '#1a101888');
  (c.fillStyle as CanvasGradient).addColorStop(0.6, '#1a1018cc');
  (c.fillStyle as CanvasGradient).addColorStop(1, '#1a101800');
  c.fillRect(60, 20, 720, 720);
  c.restore();
  for (let i = 0; i < 90; i++) {
    const a = hash(i) * tau + 0.03 * t,
      d = 220 + 90 * hash(i + 5);
    dot(420 + Math.cos(a) * d, 380 + Math.sin(a) * d, 1.8, `rgba(196,109,101,${0.7 * a1})`);
  }
  label('red supergiant, behind more dust', 420, 640, a1, 20, coral, 'center', 'caps');
  // The companion moves slowly along its orbit around the giant.
  const ang = -0.5 + 0.035 * t,
    hx = 420 + 520 * Math.cos(ang),
    hy = 380 + 250 * Math.sin(ang);
  ellipse(420, 380, 520, 250, 0, '#c9b9dd33', 1.2, [6, 8], a2);
  hotStar(hx, hy, 14, a2);
  for (let i = 0; i < 5; i++) ringAt(hx, hy, 40 + i * 30 + ((t * 20) % 30), a2, `rgba(169,156,240,${0.4 - i * 0.07})`, 2);
  label('hot companion, bright in ultraviolet', hx, hy - 72, a2, 20, '#c9b9ff', 'center', 'caps');
  if (a3 > 0.01) {
    c.save();
    c.globalAlpha = a3;
    c.fillStyle = '#1a1424dd';
    c.fillRect(760, 420, 380, 170);
    spectrum(780, 1120, 570, 120, 0.15, 1, t, '#ffe8b0', 1.8);
    c.restore();
    label('its lines can dominate', 950, 620, a3, 18, cream, 'center', 'caps');
  }
  tag(t);
}
function lumSteady(t: number, g: number) {
  deep(g, 0.3, 50);
  const x0 = 200,
    x1 = 1080,
    y = 360;
  line([[x0, 560], [x1, 560]], '#c9b9dd88', 1.5);
  const k = ease(t, 0.2, 4);
  c.save();
  c.setLineDash([10, 8]);
  line([[x0, y], [mix(x0, x1, k), y]], '#fff1ea', 3);
  c.restore();
  label('total light of the system', x0, y - 30, ease(t, 0.2, 1), 18, muted, 'left', 'caps');
  for (let yr = 2005; yr <= 2025; yr += 5) {
    const x = mix(x0, x1, (yr - 2005) / 20);
    line([[x, 560], [x, 570]], '#c9b9dd88', 1.5);
    label(String(yr), x, 586, 1, 18, muted, 'center');
  }
  // The pair whose summed light stays level.
  const px = mix(x0, x1, k);
  giantStar(px, y - 110, 54, t, 0.1, ease(t, 0.2, 1), 0.6);
  hotStar(px + 90 * Math.cos(t * 0.7), y - 110 + 26 * Math.sin(t * 0.7), 7, ease(t, 0.2, 1));
  lensGlow(px, y, 22, '#fff1ea', 0.8);
  num('≈ 300,000 suns, steady', 640, 140, t, 'three hundred thousand', 30, 'center');
  label('this argues against a recent merger', 640, 640, on(t, 'against a recent', 1), 22, cream, 'center', 'caps');
  tag(t, 'schematic · van Loon & Ohnaka 2026', 110, 690 - 10);
}

// ── 23 A partner on a long orbit ──────────────────────────────────────────
function longOrbit(t: number, g: number) {
  deep(g, 0.3, 60);
  const cx = 380,
    cy = 380,
    a = 420,
    e = 0.7,
    b = a * Math.sqrt(1 - e * e),
    fx = cx + a * e;
  ellipse(cx + a * e, cy, a, b, 0, '#c9b9dd66', 1.5, [6, 8]);
  const M = 0.2 + t * 0.09,
    E = M + e * Math.sin(M),
    px = fx + a * (Math.cos(E) - e) * -1,
    py = cy + b * Math.sin(E) * 0.999;
  const near = ease(t, cue('as it came closer'), cue('as it came closer') + 2);
  const sx = mix(px, cx + 170, near),
    sy = mix(py, cy - 40, near);
  const st = 1 + 0.12 * near * Math.sin(t * 3);
  c.save();
  c.translate(cx, cy);
  c.scale(st, 1 / st);
  giantStar(0, 0, 130, t, 0.2);
  c.restore();
  hotStar(sx, sy, 9);
  label('proposed orbit: more than a century', 640, 150, ease(t, 0.5, 1.5), 26, ink, 'center', 'title');
  label('stretched and stirred', cx, 600, near, 20, cream, 'center', 'caps');
  tag(t);
  void fx;
}
function shallowBands(t: number, g: number) {
  deep(g, 0.25, 40);
  spectrum(200, 1080, 330, 160, 1, 0, t, '#c9b9dd', 1.6);
  spectrum(200, 1080, 580, 160, 0.55, 0.2, t, '#f3b9a2', 2.4);
  label('a typical red supergiant', 200, 160, 1, 18, muted, 'left', 'caps');
  label('WOH G64: shallow but resolved bands', 200, 410, ease(t, 0.5, 1.3), 18, coral, 'left', 'caps');
  label('an unusually extended atmosphere', 640, 680 - 20, on(t, 'unusually extended', 1), 22, cream, 'center');
  tag(t, 'schematic');
}
function cocoonBinary(t: number, g: number) {
  deep(g, 0.3, 60);
  const th = t * 1.2;
  cocoon(640 + 30 * Math.cos(th), 370, 230, 160, -0.25 + 0.1 * Math.sin(th), 1);
  hotStar(640 + 140 * Math.cos(th), 370 + 50 * Math.sin(th), 8);
  label('the egg, shaped by a companion?', 640, 150, ease(t, 0.1, 0.7), 26, ink, 'center', 'title');
  tag(t);
}
function agreement(t: number, g: number) {
  deep(g, 0.3, 60);
  const k = ease(t, 0.3, 2.2),
    d = mix(320, 190, k);
  for (const [x, col, name] of [
    [640 - d / 2, '#f0c271', 'Athens team'],
    [640 + d / 2, '#c46d65', 'Keele team'],
  ] as [number, string, string][]) {
    c.save();
    c.fillStyle = col + '22';
    c.beginPath();
    c.arc(x, 380, 230, 0, tau);
    c.fill();
    c.restore();
    ringAt(x, 380, 230, 1, col, 2);
    label(name, x + (x < 640 ? -110 : 110), 200, 1, 20, col, 'center', 'caps');
  }
  label('not alone', 640, 370, on(t, 'not alone', 1), 26, ink, 'center', 'title');
  label('something dramatic', 640, 420, on(t, 'something dramatic', 1), 22, cream, 'center');
  tag(t);
}

// ── 24 Still changing (payoff: ≥25 s of real images) ──────────────────────
function ogleFade(t: number, g: number) {
  deep(g, 0.25, 50);
  const x0 = 170,
    x1 = 1110,
    y0 = 200,
    y1 = 560,
    yr0 = 2001.5,
    yr1 = 2026,
    m0 = 11.4,
    m1 = 15.0;
  const X = (yr: number) => mix(x0, x1, (yr - yr0) / (yr1 - yr0)),
    Y = (m: number) => mix(y0, y1, (m - m0) / (m1 - m0));
  line([[x0, y1], [x1, y1]], '#c9b9dd88', 1.5);
  line([[x0, y0], [x0, y1]], '#c9b9dd88', 1.5);
  for (let yr = 2003; yr <= 2025; yr += 2) {
    line([[X(yr), y1], [X(yr), y1 + 8]], '#c9b9dd88', 1.5);
    label(String(yr), X(yr), y1 + 32, 1, 18, muted, 'center');
  }
  label('brighter ↑', x0 + 8, y0 - 14, 1, 18, muted, 'left');
  // Measured: OGLE-III, I band, 2001–2009.
  plotPts(ogI, x0, x1, y0, y1, yr0, yr1, m0, m1, mix(2001.5, 2010, ease(t, 0, 1.5)), '#f3b9a2', 2.2);
  label('measured: OGLE-III, near-infrared, 2001–2009', X(2001.8), y1 - 24, ease(t, 0.2, 1), 18, '#f3b9a2', 'left', 'caps');
  // Reported later events: drawn as marks, not data.
  const a1 = ease(t, 0.8, 1.6);
  c.save();
  c.globalAlpha = 0.3 * a1;
  c.fillStyle = '#f0c271';
  c.fillRect(X(2013.5), y0, X(2014.5) - X(2013.5), y1 - y0);
  c.restore();
  label('2013–14: turned bluer', X(2014), y0 + 30, a1, 18, '#f0c271', 'center', 'caps');
  label('(reported)', X(2014), y0 + 54, a1, 18, muted, 'center');
  const k = ease(t, cue('faded by') - 0.2, cue('faded by') + 2.5),
    xa = X(2025.0),
    xb = X(2025.85),
    ya = Y(12.6),
    yb = Y(12.6 + 2 * k);
  c.save();
  c.setLineDash([7, 6]);
  line([[xa, ya], [mix(xa, xb, k), yb]], '#fff1ea', 2.4);
  c.restore();
  dot(xa, ya, 6, '#fff1ea');
  if (k > 0.02) dot(mix(xa, xb, k), yb, 6, coral);
  // Left of the drop, well below the 2013–14 marker: the two reported events never share a line.
  num('2025: 2 magnitudes fainter', xa - 16, Y(13.6), t, 'two magnitudes', 24, 'right');
  label('≈ ×0.16 the light, in 10 months (reported)', xa - 16, Y(13.6) + 30, k, 18, cream, 'right');
  label('the faintest ever measured in that survey', 640, 150, on(t, 'faintest', 1), 24, ink, 'center', 'title');
  tag(t, 'after 2009: reported, positions schematic');
  cap('Data: OGLE-III (Udalski et al.) · 2013–14 and 2025 events from Muñoz-Sánchez et al. 2026', t);
}
function vltAthens(t: number) {
  fill();
  framed(P.vlt, W / 2, H / 2, W + 80, H + 80, 1.1 - 0.012 * t, 0.5, 0.55);
  c.fillStyle = grad(0, 0, 0, H * 0.5, ['#0d0a1ee6', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, H * 0.5 + 40);
  const out = 1 - ease(t, shotStart('lmcTurn') - shotStart('vltAthens') - 0.5, shotStart('lmcTurn') - shotStart('vltAthens'));
  label('the Athens team, published version (2026):', 104, 140, ease(t, 0.3, 1.1) * out, 20, muted, 'left', 'caps');
  label('“currently exhibits optical features', 104, 186, on(t, 'currently shows', 1) * out, 32, ink, 'left', 'title');
  label('consistent with a Red Supergiant”', 104, 228, on(t, 'currently shows', 1) * out, 32, coral, 'left', 'title');
  cap('Muñoz-Sánchez et al. 2026, Nature Astronomy · photo: Very Large Telescope, ESO', t);
}
function lmcTurn(t: number) {
  // The same VLT shot carries on (no new picture): the question now sits over it.
  const t0 = shotStart('lmcTurn') - shotStart('vltAthens');
  fill();
  framed(P.vlt, W / 2, H / 2, W + 80, H + 80, 1.1 - 0.012 * (t + t0) + 0.05 * ease(t, 0, 3), 0.5, 0.55);
  scrim(260);
  label('yellow for a few years, then back to red?', 640, 600, ease(t, 0.3, 1.2), 30, '#f0c271', 'center', 'title');
}
function saltVeil(t: number) {
  fill();
  framed(P.salt9, W / 2, H / 2, W + 80, H + 80, 1.12 + 0.015 * t, 0.5, 0.45);
  scrim(260);
  label('or red all along, behind dust and a companion’s glare?', 640, 600, ease(t, 0.2, 1.1), 30, coral, 'center', 'title');
  cap('SALT · South African Tourism, CC BY 2.0, graded', t, 1 - ease(t, 2.5, 3.2));
}
function lmcWatch(t: number) {
  fill();
  framed(P.lmcVista, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.018 * t, 0.5, 0.48);
  scrim(260);
  label('changing within a human lifetime', 640, 560, on(t, 'within a human', 1), 30, ink, 'center', 'title');
  label('and we are watching it happen', 640, 606, on(t, 'we are watching', 1), 24, cream, 'center');
  cap('Large Magellanic Cloud in infrared · ESO/VMC Survey (VISTA)', t, 1 - on(t, 'within a human'));
}

// ── 25 What would settle it ───────────────────────────────────────────────
function rvWiggle(t: number, g: number) {
  deep(g, 0.25, 50);
  // Top: one spectral line, sliding back and forth.
  const sh = 60 * Math.sin(t * 0.8);
  line([[200, 240], [1080, 240]], '#c9b9dd44', 1);
  line(path((u) => [mix(200, 1080, u), 240 - 60 + 70 * Math.exp(-(((mix(200, 1080, u) - 640 - sh) / 26) ** 2))], 300), '#f3b9a2', 2.4);
  line([[640, 150], [640, 320]], '#fff1ea44', 1);
  label('one spectral line', 200, 208, ease(t, 0.3, 1.2), 18, muted, 'left', 'caps');
  // Bottom: the shift over the years traces the orbit (schematic).
  const k = ease(t, cue('over the years') - 0.3, cue('over the years') + 6);
  line([[200, 520], [1080, 520]], '#c9b9dd66', 1.5);
  line(path((u) => [mix(200, 1080, u), 520 - 70 * Math.sin(u * tau * 1.2)], 300).slice(0, Math.max(2, Math.floor(301 * k))), '#fff1ea', 2.4);
  label('years →', 1080, 560, k, 18, muted, 'right', 'caps');
  label('the companion’s pull', 640, 636, on(t, 'companions pull', 1), 22, cream, 'center', 'caps');
  label('first, the orbit', 640, 150, on(t, 'first the orbit') * (1 - ease(t, 4, 5)), 24, ink, 'center', 'title');
  tag(t, 'schematic', 110, 690 - 10);
}
function twoSpectra(t: number, g: number) {
  deep(g, 0.25, 40);
  // K band, 2.25–2.40 µm: carbon-monoxide bandheads, deep in a cool star, shallow in a warmer one (schematic depths).
  const x0 = 200,
    x1 = 1080,
    L0 = 2.25,
    L1 = 2.4,
    heads = [2.294, 2.323, 2.353, 2.383];
  const X = (l: number) => mix(x0, x1, (l - L0) / (L1 - L0));
  const flux = (l: number, depth: number) => {
    let f = 1;
    for (const h of heads) if (l >= h) f -= depth * Math.exp(-(l - h) / 0.012);
    return f;
  };
  const curve = (y: number, depth: number, col: string, a: number) => {
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha *= a;
    line(path((u) => [mix(x0, x1, u), y - 110 * flux(mix(L0, L1, u), depth)], 400), col, 2.4);
    c.restore();
  };
  const aCool = on(t, 'three thousand four', 1),
    aWarm = on(t, 'four thousand eight', 1);
  curve(330, 0.42, '#f3b9a2', Math.max(aCool, ease(t, 0.4, 1.4)));
  curve(570, 0.14, '#f0c271', Math.max(aWarm, ease(t, 0.8, 1.8)));
  heads.forEach((h) => {
    line([[X(h), 600], [X(h), 612]], '#c9b9dd88', 1.5);
    label(h.toFixed(3), X(h), 636, ease(t, 0.5, 1.2), 18, muted, 'center');
  });
  label('K band · µm', x0, 636, ease(t, 0.5, 1.2), 18, muted, 'left');
  num('≈ 3,400 K: deep CO bands', x0, 196, t, 'three thousand four', 22);
  num('≈ 4,800 K: shallow CO bands', x0, 436, t, 'four thousand eight', 22);
  label('infrared spectra that see through the dust', 640, 140, ease(t, 0.3, 1.2), 22, ink, 'center', 'title');
  tag(t);
}
function eggEpochs(t: number, g: number) {
  deep(g, 0.3, 60);
  cocoon(420, 370, 200, 150, -0.25, 1);
  label('2020', 420, 600, 1, 24, ink, 'center', 'title');
  const k = ease(t, 0.8, 3);
  cocoon(900, 370, mix(200, 170, k), mix(150, 175, k), mix(-0.25, 0.5, k), 0.4 + 0.6 * k);
  label('next close-up', 900, 600, ease(t, 0.5, 1.3), 24, ink, 'center', 'title');
  label('?', 900, 380, ease(t, 1.5, 2.5), 60, cream, 'center', 'title');
  tag(t);
}

// ── 26 How it ends ────────────────────────────────────────────────────────
function fateTree(t: number, g: number) {
  deep(g, 0.3, 50);
  const root: [number, number] = [210, 370];
  giantStar(root[0], root[1], 60, t, 0.3, 1, 0.5);
  label('how will it end?', 640, 150, ease(t, 0.2, 1) * (1 - on(t, 'van loon')), 28, ink, 'center', 'title');
  label('a massive star, late in life', root[0], root[1] + 100, Math.max(ease(t, 0.3, 1.2), on(t, 'late stages')), 18, cream, 'center', 'caps');
  const branches: [string, string, number, string][] = [
    ['hydrogen-poor supernova', 'hydrogenpoor', 210, '#f0c271'],
    ['collapse into a black hole', 'black hole', 370, '#a99cf0'],
    ['merge with its companion', 'merge with its', 530, '#c46d65'],
  ];
  branches.forEach(([s, ph, y, col], i) => {
    const a = on(t, ph, 1.2);
    if (a <= 0.01) return;
    const pts = path((u) => [mix(root[0] + 70, 640, u), mix(root[1], y, ease(u, 0, 1))], 40).slice(0, Math.max(2, Math.floor(41 * a)));
    line(pts, col, 3);
    if (a > 0.6) {
      dot(650, y, 8, col);
      label(s, 676, y + 8, a, 22, ink, 'left', 'title');
    }
    if (a > 0.6) label(i === 0 ? 'suggested by van Loon & Ohnaka' : 'added by the Athens team', 676, y + 40, a, 18, muted, 'left', 'caps');
  });
  tag(t, 'schematic', 110, 690 - 10);
}

// ── 27 A supernova next door ──────────────────────────────────────────────
function sn87Photo(t: number) {
  fill();
  const k = ease(t, 6, 17),
    z = mix(1.0, 1.17, k),
    fy = mix(0.38, 0.49, k);
  framed(P.sn87, W / 2, H / 2, W + 80, H + 80, z, 0.494, fy);
  const [x, y] = framedPoint(P.sn87, W / 2, H / 2, W + 80, H + 80, z, 0.494, fy, 0.494, 0.493);
  ringAt(x, y, 40, ease(t, 7, 8.2), cream, 2.5);
  label('February 1987: discovered', 104, 150, on(t, 'in february nineteen', 1), 30, ink, 'left', 'title');
  label('seen with the naked eye', 106, 190, on(t, 'naked eye', 1), 20, cream);
  label('Supernova 1987A', x + 56, y + 8, ease(t, 7.4, 8.4), 22, cream, 'left', 'caps');
  cap('SN 1987A as Hubble saw it in 2017 · NASA, ESA, R. Kirshner (CfA, Moore Foundation), P. Challis (CfA)', t, 1 - ease(t, 6.6, 7.2));
}
function blueRed(t: number, g: number) {
  deep(g, 0.3, 60);
  sphere(400, 370, 70, ['#ffffff', '#e8eeff', '#a9c4ff', '#3b3c9a']);
  lensGlow(400, 370, 200, '#a9c4ff', 0.5);
  giantStar(900, 370, 200, t, 0, 0.35 + 0.65 * (1 - on(t, 'not a red one')));
  label('blue supergiant', 400, 600, ease(t, 0.3, 1.2), 22, '#c9d4ff', 'center', 'caps');
  label('expected: red', 900, 600, ease(t, 0.8, 1.6), 22, coral, 'center', 'caps');
  if (on(t, 'not a red one') > 0.01) line([[760, 590], [1040, 590]], `rgba(255,241,234,${on(t, 'not a red one')})`, 3);
  label('a surprise', 640, 140, on(t, 'that surprised', 1), 28, ink, 'center', 'title');
  tag(t);
}
function lmcTwoMarks(t: number) {
  fill();
  const z = 1.06 + 0.015 * t,
    fx = 0.58,
    fy = 0.26;
  framed(P.lmcSmash, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  const [sx, sy] = framedPoint(P.lmcSmash, W / 2, H / 2, W + 80, H + 80, z, fx, fy, 0.3855, 0.2079);
  const [wx, wy] = framedPoint(P.lmcSmash, W / 2, H / 2, W + 80, H + 80, z, fx, fy, 0.787, 0.227);
  ringAt(sx, sy, 30, ease(t, 0.3, 1.2), '#c9d4ff', 2.5);
  label('SN 1987A', sx, sy + 64, ease(t, 0.3, 1.2), 20, '#c9d4ff', 'center', 'caps');
  ringAt(wx, wy, 30, ease(t, 0.8, 1.8), cream, 2.5);
  label('WOH G64', wx, wy + 64, ease(t, 0.8, 1.8), 20, cream, 'center', 'caps');
  label('no one can predict when', 640, 600, on(t, 'no one can predict', 1), 26, ink, 'center', 'title');
  cap('Large Magellanic Cloud · CTIO/NOIRLab/NSF/AURA/SMASH/D. Nidever', t, 1 - on(t, 'no one can predict'));
}

// ── 28 Inside the egg ─────────────────────────────────────────────────────
function eggArtEnd(t: number) {
  fill();
  // A real push towards the hidden star, not a held plate.
  const k = ease(t, 0, 9),
    z = mix(1.06, 1.42, k),
    fx = mix(0.5, 0.47, k),
    fy = mix(0.5, 0.53, k);
  framed(P.eggArt, W / 2, H / 2, W + 80, H + 80, z, fx, fy);
  artist(t);
  label('a dying giant inside its dust', 640, 560, ease(t, 0.6, 1.4), 24, cream, 'center', 'title');
  label('most likely with a hot companion', 640, 600, ease(t, 2.2, 3), 24, ink, 'center', 'title');
  cap("Artist's impression · ESO/L. Calçada (CC BY 4.0)", t);
}
function paranalEggEnd(t: number) {
  fill();
  const k = ease(t, 0, 8.5),
    z = mix(1.18, 1.02, k),
    fy = mix(0.18, 0.5, k);
  framed(P.paranalEgg, W / 2, H / 2, W + 80, H + 80, z, 0.5, fy);
  label('caught in the middle of something dramatic', 640, 560, on(t, 'caught a star', 1) * (1 - on(t, 'the next time')), 24, cream, 'center', 'title');
  label('the next time we look, it may have changed again', 640, 600, on(t, 'the next time', 1), 24, ink, 'center', 'title');
  cap('ESO/K. Ohnaka et al./Y. Beletsky (LCO) (CC BY 4.0)', t, 1 - on(t, 'the next time'));
}
function bridge(t: number) {
  fill();
  framed(P.sn87, W / 2, H / 2, W + 80, H + 80, 1.08 + 0.02 * t, 0.494, 0.49);
  scrim(300);
  label('1987: a blue supergiant exploded', 640, 556, ease(t, 0.3, 1.2), 34, '#c9d4ff', 'center', 'title');
  label('Why?', 640, 610, on(t, 'why it did', 1), 40, ink, 'center', 'title');
  cap('SN 1987A · Hubble · NASA, ESA, R. Kirshner, P. Challis', t, 1 - on(t, 'why it did'));
}
function credits(t: number) {
  fill();
  const pages: [string, string[]][] = [
    [
      'Video (ESO, CC BY 4.0)',
      [
        'eso2417a · Credit: ESO. Footage and photos: ESO/Luis Calçada, Martin Kornmesser,',
        '   Cristoph Malin (christophmalin.com), Babak Tafreshi (twanight.org), Keiichi Ohnaka et al.',
        'eso2417b · Credit: ESO/Digitized Sky Survey 2/N. Risinger (skysurvey.org)/R. Gendler,',
        '   ESO/M.-R. Cioni/VISTA Magellanic Cloud survey. Acknowledgment: Cambridge Astronomical Survey Unit',
        'eso.org/public/videos/eso2417a · eso.org/public/videos/eso2417b · eso.org/public/copyright',
        'Licence: creativecommons.org/licenses/by/4.0 · changes: graded, cropped, retimed; music not used',
      ],
    ],
    [
      'ESO images (CC BY 4.0, eso.org/public/copyright)',
      [
        'ESO/K. Ohnaka et al. (VLTI/GRAVITY image of WOH G64) · ESO/L. Calçada (artist’s impression)',
        'ESO/K. Ohnaka et al./Y. Beletsky (LCO) · ESO/N. Schafer (Paranal sky) · ESO (VLT, Auxiliary Telescopes)',
        'ESO/VMC Survey (VISTA) · ESO/C. Malin (christophmalin.com) (ALMA)',
        'ALMA (ESO/NAOJ/NRAO)/W. Vlemmings et al. (R Doradus) · ALMA (ESO/NAOJ/NRAO)/E. O’Gorman/P. Kervella',
        'All graded, cropped or panned for video.',
      ],
    ],
    [
      'Other images and data',
      [
        'CTIO/NOIRLab/NSF/AURA/SMASH/D. Nidever; T. Rector, M. Zamani, D. de Martin (CC BY 4.0)',
        'NASA/SDO · Hubble: NASA, ESA, A. Dupree, R. Gilliland · R. Humphreys · R. Kirshner, P. Challis',
        '   · J. Maíz Apellániz (IAA)',
        'SALT photos: South African Tourism, CC BY 2.0, graded',
        'OGLE telescope: P. Pietrukowicz, CC BY-SA 4.0; adapted (graded), the adaptation CC BY-SA 4.0',
        'Moon texture: Solar System Scope, CC BY 4.0, adapted · OGLE-III photometry (Udalski et al.)',
      ],
    ],
    [
      'Science',
      [
        'Ohnaka et al. 2024, A&A (VLTI/GRAVITY close-up)',
        'Muñoz-Sánchez et al. 2026, Nature Astronomy (preprint Nov 2024, online 23 Feb 2026)',
        'van Loon & Ohnaka 2026, MNRAS (online 7 Jan 2026)',
        'Soszyński et al. 2009, OGLE-III long-period variables (period 886 days)',
        'Levesque et al. 2009 · Ohnaka et al. 2008 · Vlemmings et al. 2024 · Montargès et al. 2021 · Anugu et al. 2023',
        'Ladder, orbits and maps are schematic unless marked as data.',
      ],
    ],
  ];
  const T = 14 / pages.length;
  pages.forEach(([head, rows], p) => {
    const a = ease(t, p * T, p * T + 0.4) * (p === pages.length - 1 ? 1 : 1 - ease(t, (p + 1) * T - 0.4, (p + 1) * T));
    if (a <= 0.01) return;
    label('The First Close-Up of a Star in Another Galaxy', 104, 170, a, 34, ink, 'left', 'title');
    label(head, 104, 220, a, 20, lilac, 'left', 'caps');
    rows.forEach((r, i) => label(r, 104, 272 + i * 38, a, 18, cream));
  });
  label('Mysteries of the Sky', 104, 620, 1, 20, lilac, 'left', 'caps');
}

const scenes: Record<string, (t: number, g: number) => void> = {
  openPlate: (t) => openPlate(t),
  verdicts: (t, g) => verdicts(t, g),
  eggQuestion: (t) => eggQuestion(t),
  title: (t) => title(t),
  eggToDot,
  paranalSky: (t) => paranalSkyScene(t),
  smashWhere: (t) => smashWhere(t),
  lightTrip,
  vistaDot: (t) => vistaDot(t),
  paranalUTs: (t) => paranalUTs(t),
  baselines,
  virtualMirror,
  uvFill,
  eggData,
  busMoon,
  eggSolar,
  eggPress,
  eggTruth,
  twoShapers,
  ladderOpen,
  sunPhoto: (t) => sunPhoto(t),
  rulerIntro,
  rdorPhoto: (t) => rdorPhoto(t),
  rungRdor,
  almaSky: (t) => almaSky(t),
  rdorBubbles: (t) => rdorBubbles(t),
  rungRdorEarth,
  betelAlma: (t) => betelAlmaScene(t),
  betelHst: (t) => betelHst(t),
  rungBetel,
  lightCross: (t, g) => lightCross(t, g, 1),
  monsters,
  rwCep,
  rungRw,
  fieldWoh: (t) => fieldWoh(t),
  rungWoh,
  paperQ: (t) => paperQ(t),
  rungWohOrbits,
  lightCross2: (t, g) => lightCross(t, g, 2),
  sunsInside,
  lumLamp,
  noEdge,
  vyPhoto: (t) => vyPhoto(t),
  dustNotStar,
  fieldRank: (t) => fieldRank(t),
  rungTease,
  n11Birth: (t) => n11Birth(t),
  massBirth,
  swell,
  colourTemp,
  oglePulse,
  dustShells,
  ogleFalter,
  vistaHook: (t) => vistaHook(t),
  ogleTel,
  ogleSurvey,
  colourJump,
  colourSwatch,
  prism,
  tioComb,
  specCards,
  specLater,
  paperAthens,
  paperDates,
  paperClaim,
  redToYellow,
  vltX,
  thermo,
  quoteAthens: (t) => quoteAthens(t),
  sameLight,
  rungShrink,
  betelSame: (t) => betelSame(t),
  twoCauses,
  heliumLine,
  binaryUV,
  hiddenCompanion,
  lmcCallback: (t) => lmcCallback(t),
  hrMap,
  chronology,
  phoenixTitle,
  phoenixRead,
  saltPhoto,
  saltLog,
  saltNight: (t) => saltNight(t),
  pairModel,
  lumSteady,
  longOrbit,
  shallowBands,
  cocoonBinary,
  agreement,
  ogleFade,
  vltAthens: (t) => vltAthens(t),
  lmcTurn: (t) => lmcTurn(t),
  saltVeil: (t) => saltVeil(t),
  lmcWatch: (t) => lmcWatch(t),
  rvWiggle,
  twoSpectra,
  eggEpochs,
  fateTree,
  sn87Photo: (t) => sn87Photo(t),
  blueRed,
  lmcTwoMarks: (t) => lmcTwoMarks(t),
  eggArtEnd: (t) => eggArtEnd(t),
  verdicts2: (t, g) => verdicts(t, g, true),
  paranalEggEnd: (t) => paranalEggEnd(t),
  bridge: (t) => bridge(t),
  credits: (t) => credits(t),
};
void lim;
void blush;
void rust;
void plum;
const MOSAIC = [
  'title',
  'paranalSky',
  'smashWhere',
  'vistaDot',
  'paranalUTs',
  'eggData',
  'sunPhoto',
  'rdorPhoto',
  'almaSky',
  'betelAlma',
  'betelHst',
  'fieldWoh',
  'vyPhoto',
  'fieldRank',
  'n11Birth',
  'vistaHook',
  'ogleTel',
  'specCards',
  'paperAthens',
  'betelSame',
  'lmcCallback',
  'phoenixTitle',
  'saltNight',
  'vltAthens',
  'saltVeil',
  'lmcWatch',
  'sn87Photo',
  'lmcTwoMarks',
  'eggArtEnd',
  'paranalEggEnd',
  'bridge',
];
MOSAIC.forEach((k) => mosaicKeys.add(k));
arriveByMosaic(MOSAIC);
// The ladder is one continuous view: the camera does not dissolve between its rungs.
continuous(['rulerIntro', 'rungRdor', 'rungRdorEarth', 'rungBetel', 'rungRw', 'rungWoh', 'rungWohOrbits', 'rungTease', 'rungShrink']);
continuous(['oglePulse', 'ogleFalter']);
// ch04–05: one unbroken look at the GRAVITY image; ch24: the VLT shot carries the question.
continuous(['eggData', 'busMoon', 'eggSolar', 'eggPress', 'eggTruth']);
continuous(['vltAthens', 'lmcTurn']);
lockCamera(['openPlate']);
cutTo(['chronology', 'paperQ', 'quoteAthens']);
// Papers and tables sit on photos that keep pushing in across their beats.
continuous(['specCards', 'specLater']);
continuous(['paperAthens', 'paperDates', 'paperClaim']);
continuous(['phoenixTitle', 'phoenixRead', 'saltPhoto', 'saltLog']);
Object.assign(window, { wohFrame: episodeFrame(scenes) });
