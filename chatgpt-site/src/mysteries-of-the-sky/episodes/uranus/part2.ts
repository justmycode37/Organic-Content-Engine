// Chapters 15–28: the strange day, Webb's Uranus, and why go back.
import { c, W, H } from '../stage.ts';
import { tau, ease, mix, ink, muted, lilac, coral, blush, text } from '../aurora-core.ts';
import { path, dot } from '../aurora-scenes.ts';
import { lime, hash, on, cue, sphere, grad, line, lensGlow, globe, arrow, framedPoint } from '../sky-kit.ts';
import { label, P, lim, night, black, photo, skyImage, window2, tag, ringAt, sunAt, probe, uranus, fieldLines, bubblePath, fillPath, wind, bar, panel } from './kit.ts';
import { wheel, TILT, ledger } from './part1.ts';

type Scene = (t: number, g: number) => void;

// ── 15 The day it arrived ──────────────────────────────────────────────
function crescent(t: number) {
  black();
  skyImage('v2crescent', 760, 350, 700, 1.0 + 0.015 * t, 0.45, 0.5);
  label('one of the last pictures', 104, 270, on(t, 'one of the last', 1), 34, ink, 'left', 'title');
  label('a thin crescent, the day after closest approach', 106, 314, on(t, 'a thin crescent', 1), 20, ink);
  label('“a very strange day”', 104, 430, on(t, 'remember the strange day', 1), 30, coral, 'left', 'italic');
  label('Uranus departing · Voyager 2, 25 Jan 1986 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function reanalysis(t: number, g: number) {
  night(g, 0.3, 211);
  panel(150, 140, 520, 400, 1);
  label('Nature Astronomy · Nov 2024', 180, 190, ease(t, 0.2, 1), 22, muted);
  label('The anomalous state of', 180, 250, ease(t, 0.4, 1.2), 30, ink, 'left', 'title');
  label('Uranus’s magnetosphere', 180, 292, ease(t, 0.5, 1.3), 30, ink, 'left', 'title');
  label('during the Voyager 2 flyby', 180, 334, ease(t, 0.6, 1.4), 30, ink, 'left', 'title');
  label('J. Jasinski et al., NASA JPL', 180, 400, on(t, 'jamie jasinski', 1), 22, ink);
  // old data, re-read: a scanning bar over rows of samples
  const x0 = 740,
    y0 = 170,
    sweep = (g * 120) % 420;
  for (let r = 0; r < 9; r++)
    for (let k = 0; k < 28; k++) {
      const v = hash(r * 31 + k);
      c.fillStyle = `rgba(201,185,221,${0.15 + 0.5 * v})`;
      c.fillRect(x0 + k * 15, y0 + r * 38, 10, 8 + 18 * v);
    }
  c.fillStyle = '#f0878f55';
  c.fillRect(x0 + sweep, y0 - 10, 8, 360);
  label('Voyager 2 data, 1986', x0, y0 + 380, on(t, 'old data', 1), 20, muted);
  tag('schematic');
}
function daysBefore(t: number, g: number) {
  night(g, 0.2, 223);
  sunAt(-100, 330, 110);
  const u = lim(t / 5.5, 0, 1);
  wind(g, 0, 1280, 140, 520, 0.6 + 1.2 * u, 1);
  uranus(1060, 330, 70, { tilt: TILT, rings: 0.6, open: 0.2, spin: g * 0.5 });
  probe(mix(600, 900, u), 330, 1.2, 0.2);
  const day = Math.round(mix(-7, 0, u));
  label(day === 0 ? 'arrival' : day + ' days', mix(600, 900, u), 260, 1, 22, ink, 'center');
  label('What had the Sun been doing?', 640, 590, on(t, 'what had the sun', 0.8), 36, ink, 'center', 'title');
  tag('schematic');
}

// ── 17 The squeeze ─────────────────────────────────────────────────────
function windGauge(t: number, g: number) {
  night(g, 0.25, 227);
  sunAt(-110, 300, 100);
  const rise = ease(t, cue('for two days') - 0.2, cue('about 20') + 0.4);
  wind(g, 0, 1280, 90, 520, 0.6 + 1.6 * rise, 1);
  probe(330, 300, 1.6, 0.2);
  // gauge
  const gx = 860,
    gy = 360,
    R = 170;
  c.lineWidth = 26;
  c.strokeStyle = '#1e1f55';
  c.beginPath();
  c.arc(gx, gy, R, Math.PI, tau);
  c.stroke();
  c.strokeStyle = grad(gx - R, 0, 2 * R, 0, ['#6d5fc4', '#f0878f', '#ffe1cf']);
  c.beginPath();
  c.arc(gx, gy, R, Math.PI, Math.PI + Math.PI * rise);
  c.stroke();
  const a = Math.PI + Math.PI * rise;
  line([[gx, gy], [gx + Math.cos(a) * (R - 30), gy + Math.sin(a) * (R - 30)]], '#fff4e8', 4);
  dot(gx, gy, 8, '#fff4e8');
  label('1×', gx - R, gy + 44, 1, 20, muted, 'center');
  label('20×', gx + R, gy + 44, 1, 20, muted, 'center');
  label('solar-wind pressure', gx, gy - R - 40, ease(t, 0.3, 1), 22, muted, 'center');
  label('about {20×} harder', gx, gy + 110, on(t, 'about 20', 0.6), 32, t < cue('about 20') + 2.6 ? lime : ink, 'center', 'title');
  label('rising for two days before the flyby', 104, 590, on(t, 'for two days', 1), 24, ink);
  tag('schematic');
}
function squeeze(t: number, g: number) {
  night(g, 0.2, 229);
  sunAt(-140, 340, 110);
  const px = 900,
    py = 340,
    ru = 13;
  const k = ease(t, cue('instead it met') - 0.2, cue('at about 17') + 0.6);
  const R = mix(28, 17, k) * ru;
  wind(g, 0, px - R + 10, 100, 580, 1.2 + 1.2 * k, 0.9);
  fillPath(bubblePath(px, py, R, 420, 0.62), grad(px - R, 0, 2 * R, 0, ['#6d5fc466', '#3b3c9a33', '#1e1f5500']), '#a99cf0', 3);
  c.save();
  c.globalAlpha = 0.6 * on(t, 'a week earlier', 1);
  c.setLineDash([8, 8]);
  fillPath(bubblePath(px, py, 28 * ru, 420, 0.62), '#00000000', '#fff4e8', 2);
  c.setLineDash([]);
  c.restore();
  uranus(px, py, ru, { tilt: TILT, spin: g });
  // ruler in Uranus radii
  for (let r = 0; r <= 30; r += 5) {
    const x = px - r * ru;
    line([[x, 600], [x, 612]], '#c9b9dd88', 2);
    label(String(r), x, 640, 1, 18, muted, 'center');
  }
  label('Uranus radii →', px - 30 * ru, 580, 1, 18, muted);
  label('a week earlier: 28', px - 28 * ru, 180, on(t, 'a week earlier', 1), 24, ink, 'center');
  label('flyby day: {17}', px - 17 * ru, 230, on(t, 'at about 17', 0.6), 28, t < cue('at about 17') + 2.4 ? lime : ink, 'center', 'title');
  label('squashed', 1176, 150, on(t, 'squashed', 1), 26, coral, 'right');
  tag('schematic');
}
function volumeLoss(t: number, g: number) {
  night(g, 0.3, 233);
  const k = ease(t, 0.3, 2.2);
  const big = 300,
    small = (big * 17) / 28;
  c.save();
  c.globalAlpha = 0.5;
  c.setLineDash([8, 8]);
  c.strokeStyle = '#fff4e8';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(640, 340, big, Math.PI / 2, Math.PI * 1.5);
  c.stroke();
  c.setLineDash([]);
  c.restore();
  const r = mix(big, small, k);
  c.fillStyle = grad(640 - r, 340 - r, r, r * 2, ['#6d5fc488', '#3b3c9a44']);
  c.beginPath();
  c.arc(640, 340, r, Math.PI / 2, Math.PI * 1.5);
  c.closePath();
  c.fill();
  uranus(640, 340, 18, { tilt: TILT, spin: g });
  label('the dayside bubble', 860, 260, ease(t, 0.2, 1), 24, muted);
  label('lost roughly four fifths', 860, 330, on(t, 'roughly fourfifths', 1), 34, ink, 'left', 'title');
  label('of its volume', 860, 370, on(t, 'of its volume', 1), 24, ink);
  tag('schematic');
}

// ── 18 Four days in a hundred ──────────────────────────────────────────
function calendar100(t: number, g: number) {
  night(g, 0.3, 239);
  const x0 = 140,
    y0 = 120,
    s = 44,
    lit = [17, 18, 53, 86];
  for (let i = 0; i < 100; i++) {
    const cx = x0 + (i % 10) * s,
      cy = y0 + Math.floor(i / 10) * s,
      a = ease(t, 0.1 + i * 0.012, 0.5 + i * 0.012),
      hot = lit.includes(i) && on(t, 'about 4', 0.6) > 0;
    c.globalAlpha = a;
    c.fillStyle = hot ? '#f0878f' : '#1e1f55';
    c.fillRect(cx, cy, s - 6, s - 6);
    if (hot) lensGlow(cx + s / 2, cy + s / 2, 50, '#f0878f', 0.5);
  }
  c.globalAlpha = 1;
  label('100 days at Uranus', x0, y0 - 24, ease(t, 0.2, 1), 22, muted);
  label('squeezed this hard', 700, 260, on(t, 'squeezed this hard', 1), 28, ink, 'left', 'title');
  label('about {4%} of the time', 700, 320, on(t, 'about 4', 0.6), 34, t < cue('about 4') + 2.6 ? lime : ink, 'left', 'title');
  tag('schematic');
}
function plasmaOut(t: number, g: number) {
  night(g, 0.2, 241);
  sunAt(-120, 340, 100);
  wind(g, 0, 1280, 110, 570, 1.8, 0.8);
  const px = 520,
    py = 340;
  fillPath(bubblePath(px, py, 130, 760, 0.62), '#3b3c9a33', '#a99cf0', 2.5);
  for (let i = 0; i < 120; i++) {
    const u = (hash(i) + g * 0.12 * (0.5 + hash(i + 2))) % 1,
      y = py + (hash(i + 7) - 0.5) * 150;
    c.globalAlpha = 1 - u;
    dot(px - 60 + u * 760, y, 2, '#ffd9c9');
  }
  c.globalAlpha = 1;
  uranus(px, py, 30, { tilt: TILT, spin: g });
  label('plasma pushed out', 104, 590, on(t, 'push plasma out', 1), 26, ink);
  label('the missing gas', 1176, 590, on(t, 'missing gas', 1), 26, coral, 'right');
  tag('schematic');
}
function electronsIn(t: number, g: number) {
  night(g, 0.25, 251);
  const x = 640,
    y = 340,
    r = 80;
  fieldLines(x, y, r, 1.05, 0.3, 0, 0.5, 4, '#a99cf0');
  for (let i = 0; i < 160; i++) {
    const ph = (hash(i) + g * 0.1) % 1,
      R = mix(420, 170, ph),
      a = hash(i + 3) * tau + g * (0.4 + ph);
    c.globalAlpha = 0.3 + 0.7 * ph;
    dot(x + R * Math.cos(a), y + R * 0.6 * Math.sin(a), 1.2 + 2.4 * ph, ph > 0.7 ? '#ffe1cf' : '#f0878f');
  }
  c.globalAlpha = 1;
  uranus(x, y, r, { tilt: TILT, spin: g * 0.6 });
  label('electrons driven inward, and energised', 104, 590, on(t, 'drive electrons', 1), 26, ink);
  label('the fierce radiation belts', 1176, 636, on(t, 'fierce radiation', 1), 22, ink, 'right');
  tag('schematic');
}
function twoBubbles(t: number, g: number) {
  night(g, 0.25, 257);
  const side = (x: number, R: number, plasma: number, ttl: string, a: number) => {
    c.save();
    c.globalAlpha = a;
    fillPath(bubblePath(x, 330, R, 220, 0.62), '#3b3c9a33', '#a99cf0', 2.5);
    for (let i = 0; i < plasma; i++) {
      const ang = hash(i * 5) * tau + g * 0.3,
        rr = 30 + (R - 20) * 0.8 * hash(i * 3);
      dot(x + rr * Math.cos(ang), 330 + rr * 0.8 * Math.sin(ang), 1.6, '#ffd9c9');
    }
    uranus(x, 330, 22, { tilt: TILT, spin: g });
    c.restore();
    label(ttl, x, 560, a, 24, ink, 'center');
  };
  side(400, 220, 90, 'a few days earlier', ease(t, 0.2, 1));
  side(960, 130, 6, '24 Jan 1986', ease(t, 0.6, 1.4));
  label('a completely different magnetosphere', 640, 120, on(t, 'completely different', 1), 30, ink, 'center', 'title');
  label('a matter of timing', 640, 636, on(t, 'a matter', 0.8), 30, coral, 'center', 'title');
  tag('schematic');
}

// ── 19 Moons that may be alive ─────────────────────────────────────────
function moonsAgain(t: number, g: number) {
  night(g, 0.4, 263);
  const moons: [string, number][] = [['Miranda', 24], ['Ariel', 42], ['Umbriel', 42], ['Titania', 50], ['Oberon', 48]];
  const warm = on(t, 'some may be', 1.5);
  moons.forEach(([n, r], i) => {
    const x = 210 + i * 215;
    sphere(x, 320, r * 1.6, ['#e8dcef', '#8f7fa8', '#3b3c9a', '#120f2c']);
    if (i < 2) lensGlow(x, 320, r * 3, '#f0878f', 0.5 * warm);
    label(n, x, 440, 1, 20, muted, 'center');
  });
  label('no longer proof that the moons are dead', 640, 160, on(t, 'no longer proves', 1), 30, ink, 'center', 'title');
  label('some may be active after all', 640, 590, warm, 26, ink, 'center');
  tag('schematic');
}
function arielPhoto(t: number) {
  black();
  window2('ariel', 840, 350, 560, 640, 1.0 + 0.02 * t, 0.42, 0.45);
  label('Ariel', 104, 270, ease(t, 0.3, 1.1), 48, ink, 'left', 'title');
  label('Webb: carbon dioxide ice, concentrated', 106, 320, on(t, 'carbon dioxide', 1), 22, ink);
  label('hints it comes from inside', 106, 360, on(t, 'from inside', 1), 22, muted, 'left', 'italic');
  label('Ariel · Voyager 2, 24 Jan 1986 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function mirandaOcean(t: number, g: number) {
  night(g, 0.35, 269);
  window2('miranda', 330, 330, 420, 440, 1.05 + 0.01 * t);
  const x = 900,
    y = 330,
    R = 200;
  c.save();
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, R, Math.PI, tau);
  c.closePath();
  c.clip();
  sphere(x, y, R, ['#e8dcef', '#c9b9dd', '#8f7fa8']);
  const oc = on(t, 'hid an ocean', 1.2);
  c.fillStyle = `rgba(59,60,154,${0.95 * oc})`;
  c.beginPath();
  c.arc(x, y, R * 0.78, 0, tau);
  c.fill();
  sphere(x, y, R * 0.45, ['#8f7fa8', '#5a2a4a', '#2a1d3a']);
  c.restore();
  label('ice shell', x, y - R - 16, 1, 18, muted, 'center');
  label('ocean ≥ 100 km deep', x + R + 10, y - 60, oc, 22, ink, 'right');
  label('in the last few hundred million years', 104, 590, on(t, 'few hundred million', 1), 24, ink);
  label('a thin layer might survive today', 104, 636, on(t, 'might even survive', 1), 22, ink);
  tag('schematic');
}

// ── 20 Other numbers, revised ──────────────────────────────────────────
const ledgerRevised: Scene = (t, g) => {
  const k = ease(t, cue('about 15 more') - 0.4, cue('about 15 more') + 0.8);
  ledger(t, g, 'Uranus · revised 2025', mix(1.06, 1.15, k), 0.06, [['about {15%} more than it absorbs', 'about 15 more'], ['Irwin et al. 2025 · decades of observations', 'two teams']], k, 1.35);
};
function fluxCard(t: number, g: number) {
  night(g, 0.4, 271);
  const x = 420,
    y = 340,
    R = 170;
  globe('uranus', x, y, R, { lon: g * 0.2 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * tau + 0.2,
      k = (g * 0.5 + i * 0.13) % 1;
    c.globalAlpha = (1 - k) * ease(t, 0.3, 1.3);
    arrow(x + Math.cos(a) * R * (1.05 + 0.3 * k), y + Math.sin(a) * R * (1.05 + 0.3 * k), x + Math.cos(a) * R * (1.25 + 0.3 * k), y + Math.sin(a) * R * (1.25 + 0.3 * k), '#f0878f', 3);
  }
  c.globalAlpha = 1;
  label('heat from inside', 760, 280, ease(t, 0.3, 1.1), 30, ink, 'left', 'title');
  label('a clear surplus · Wang et al. 2025', 760, 326, ease(t, 0.6, 1.4), 22, muted);
  label('not cold at heart after all', 760, 420, on(t, 'not cold at heart', 1), 30, coral, 'left', 'title');
  tag('schematic');
}
function hstAurora(t: number) {
  black();
  const z = 1.0 + 0.015 * t;
  skyImage('hstaurora', 640, 350, 680, z);
  label('aurora', 104, 300, ease(t, 0.5, 1.3), 40, ink, 'left', 'title');
  label('Hubble, 10 Oct 2022', 104, 344, ease(t, 0.8, 1.6), 22, ink);
  label('ESA/Hubble, NASA, L. Lamy, L. Sromovsky', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function auroraPanels(t: number) {
  black();
  const keys = ['hstaurora0', 'hstaurora1', 'hstaurora2'],
    dates = ['8 Oct 2022', '10 Oct 2022', '24 Oct 2022'];
  keys.forEach((k, i) => {
    const a = ease(t, 0.1 + i * 0.4, 0.8 + i * 0.4);
    c.save();
    c.globalAlpha = a;
    window2(k, 240 + i * 400, 330, 380, 400, 1.02 + 0.01 * t);
    c.restore();
    label(dates[i], 240 + i * 400, 570, a, 20, ink, 'center');
  });
  label('aurora tracked for more than a decade', 640, 112, ease(t, 0.3, 1.1), 26, ink, 'center');
  label('Hubble · ESA/Hubble, NASA, L. Lamy, L. Sromovsky', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function dayClock(t: number, g: number) {
  night(g, 0.3, 277);
  globe('uranus', 1000, 340, 150, { lon: t * 1.2 });
  const k = on(t, '17 hours 14 minutes', 0.5);
  label('one day on Uranus', 104, 200, ease(t, 0, 0.6), 26, muted);
  label('17 h 14 min 52 s', 104, 290, k, 58, t < cue('17 hours 14 minutes') + 3.2 ? lime : ink, 'left', 'title');
  label('Voyager 2: 17 h 14 min 24 s', 104, 360, on(t, 'longer than', 1), 26, muted);
  label('+28 seconds', 104, 430, on(t, '28 seconds longer', 1), 34, ink, 'left', 'title');
  label('Lamy et al., Nature Astronomy, 2025', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}

// ── 21 A planet out of season ──────────────────────────────────────────
const seasonsSince: Scene = (t, g) => {
  wheel(t, g, 0.5 + 0.22 * ease(t, 1.5, 6), 2, [['1986: the south pole faced the Sun', 'the south']]);
};
function equinox2007(t: number) {
  black();
  skyImage('hst2007', 760, 350, 690, 1.0 + 0.015 * t, 0.5, 0.42);
  label('Dec 2007: equinox', 104, 290, ease(t, 0.3, 1.1), 40, ink, 'left', 'title');
  label('the rings seen edge-on', 106, 336, ease(t, 0.8, 1.6), 22, ink);
  label('the north turns into daylight', 106, 376, on(t, 'the north began', 1), 22, muted);
  label('Hubble, 2007 · NASA, ESA, M. Showalter (SETI Institute)', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function opalStrip(t: number) {
  black();
  const items: [string, string, number][] = [
    ['hst2014', 'Nov 2014', 340],
    ['hst2022', 'Nov 2022', 940],
  ];
  items.forEach(([k, y, x], i) => {
    const a = ease(t, 0.1 + i * 0.8, 0.9 + i * 0.8);
    c.save();
    c.globalAlpha = a;
    skyImage(k, x, 340, 560, 1.15 + 0.02 * t);
    c.restore();
    label(y, x, 600, a, 30, ink, 'center', 'title');
  });
  const [cx, cy] = framedPoint(P.hst2022, 940, 340, 560, 560, 1.15 + 0.02 * t, 0.5, 0.5, 0.6, 0.47);
  ringAt(cx, cy, 70, on(t, 'cap growing', 1), '#fff4e8', 2.5);
  label('the polar haze cap grows and brightens', 640, 112, on(t, 'cap growing', 1), 26, ink, 'center');
  label('Hubble · NASA, ESA, STScI, A. Simon (NASA-GSFC), M. H. Wong (UC Berkeley), J. DePasquale (STScI) · CC BY 4.0', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
const northSummer: Scene = (t, g) => {
  wheel(t, g, 0.75 + 0.2 * ease(t, 0, 4), 0, [['northern summer is almost here', 'northern summer'], ['no longer bland', 'no longer']]);
};

// ── 22 Webb's Uranus (payoff: full-frame real images) ──────────────────
function webbRings(t: number) {
  black();
  const z = 1.22 - 0.012 * t;
  skyImage('webb2023', 640, 360, 800, z, 0.5, 0.5);
  label('Webb · infrared', 104, 150, ease(t, 0.4, 1.2), 26, ink);
  label('11 of 13 rings', 1176, 150, on(t, 'showed 11', 0.8), 32, ink, 'right', 'title');
  const [cx, cy] = framedPoint(P.webb2023, 640, 360, 800, 800, z, 0.5, 0.5, 0.57, 0.45);
  ringAt(cx, cy, 95, on(t, 'bright cap', 1), '#fff4e8', 3);
  label('polar cap', cx + 110, cy - 90, on(t, 'bright cap', 1), 22, ink);
  const [sx, sy] = framedPoint(P.webb2023, 640, 360, 800, 800, z, 0.5, 0.5, 0.35, 0.53);
  ringAt(sx, sy, 34, on(t, 'storms at its edge', 1), '#f0878f', 3);
  label('storms', sx - 50, sy + 8, on(t, 'storms at its edge', 1), 22, coral, 'right');
  label('Webb NIRCam, 6 Feb 2023 · NASA, ESA, CSA, STScI, J. DePasquale', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function webbWide(t: number) {
  const z = 1.0 + 0.05 * t;
  photo('webbwide', Math.min(1.7, z), 0.5, 0.5);
  label('later that year: a longer look', 104, 150, ease(t, 0.3, 1.1), 26, ink);
  label('the faint zeta ring, closest to the planet', 104, 196, on(t, 'zeta ring', 1), 22, ink);
  label('14 of its moons in one frame', 1176, 150, on(t, '14 of its moons', 1), 30, ink, 'right', 'title');
  label('photographed in minutes', 1176, 590, on(t, 'photographed', 1), 26, ink, 'right', 'italic');
  label('Webb NIRCam, 4 Sept 2023 · NASA, ESA, CSA, STScI', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}

// ── 23 What the rings are made of ──────────────────────────────────────
function webbClose(t: number) {
  black();
  skyImage('webbclose', 760, 340, 560, 1.0 + 0.01 * t);
  label('Caltech, 2026', 104, 250, ease(t, 0.3, 1.1), 36, ink, 'left', 'title');
  label('Webb’s spectrograph, aimed at the rings', 106, 296, on(t, 'spectrograph', 1), 20, ink);
  label('and at four small moons:', 106, 334, on(t, 'four of the small', 1), 20, ink);
  label('Puck · Perdita · Portia · Juliet', 106, 372, on(t, 'four of the small', 1), 20, muted);
  label('image: Webb, Sept 2023 · NASA, ESA, CSA, STScI', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function spectrumBar(x0: number, x1: number, y: number, h: number, bands: [number, number, number][], a: number, label0: string) {
  const um = (w: number) => mix(x0, x1, (w - 1) / 4);
  c.save();
  c.globalAlpha = a;
  c.fillStyle = grad(x0, y, x1 - x0, 0, ['#ffe1cf', '#f0878f', '#b073c4', '#6d5fc4']);
  c.fillRect(x0, y, x1 - x0, h);
  for (const [w, wid, depth] of bands) {
    const gr = c.createLinearGradient(um(w - wid), 0, um(w + wid), 0);
    gr.addColorStop(0, '#0d0a1e00');
    gr.addColorStop(0.5, `rgba(13,10,30,${depth})`);
    gr.addColorStop(1, '#0d0a1e00');
    c.fillStyle = gr;
    c.fillRect(um(w - wid), y, um(w + wid) - um(w - wid), h);
  }
  c.restore();
  label(label0, x0, y - 14, a, 20, muted);
}
function fingerprint(t: number, g: number) {
  night(g, 0.25, 281);
  const x0 = 170,
    x1 = 1110;
  spectrumBar(x0, x1, 260, 90, [[3.0, 0.32, 0.95 * on(t, 'water ice', 1)], [4.27, 0.07, 0.95 * on(t, 'carbon dioxide ice', 1)]], 1, 'reflected sunlight, 1 to 5 micrometres');
  for (let w = 1; w <= 5; w++) {
    label(w + ' µm', mix(x0, x1, (w - 1) / 4), 390, 1, 18, muted, 'center');
  }
  label('water ice', mix(x0, x1, 0.5), 440, on(t, 'water ice', 1), 24, ink, 'center');
  label('CO₂ ice', mix(x0, x1, 0.8175), 440, on(t, 'carbon dioxide ice', 1), 24, ink, 'center');
  label('the fingerprints of what a surface is made of', 104, 590, ease(t, 0.3, 1.1), 24, ink);
  tag('schematic · band positions from Belyakov et al. 2026');
}
function kbMatch(t: number, g: number) {
  night(g, 0.3, 283);
  const x0 = 170,
    x1 = 1110,
    bands: [number, number, number][] = [[3.0, 0.32, 0.9], [4.27, 0.07, 0.9]];
  spectrumBar(x0, x1, 180, 70, bands, 1, 'Uranus’ rings and small moons');
  spectrumBar(x0, x1, 360, 70, bands, ease(t, 0.3, 1.2), 'water-rich bodies in the Kuiper belt');
  const ox = mix(x0, x1, 0.6);
  c.setLineDash([5, 6]);
  line([[ox, 160], [ox, 450]], '#fff4e8aa', 2);
  c.setLineDash([]);
  label('no organics band', ox, 490, ease(t, 1.5, 2.5), 20, muted, 'center');
  label('a close match', 104, 590, on(t, 'closely matches', 1), 30, ink, 'left', 'title');
  label('the icy zone beyond Neptune', 1176, 590, on(t, 'the icy zone', 1), 22, ink, 'right');
  tag('schematic');
}
function depthGradient(t: number, g: number) {
  night(g, 0.3, 293);
  globe('uranus', 60, 360, 150, { lon: g * 0.2 });
  const items: [string, number][] = [['rings', 51], ['Juliet', 64], ['Portia', 66], ['Perdita', 76], ['Puck', 86]];
  items.forEach(([n, km], i) => {
    const x = mix(360, 1110, i / 4),
      a = ease(t, 0.3 + i * 0.3, 1 + i * 0.3),
      h = 60 + i * 45;
    c.fillStyle = grad(x - 22, 460 - h, 0, h, ['#ffe1cf', '#6d5fc4']);
    c.globalAlpha = a;
    c.fillRect(x - 22, 460 - h, 44, h);
    c.globalAlpha = 1;
    label(n, x, 500, a, 20, ink, 'center');
    label(km + ',000 km', x, 530, a, 18, muted, 'center');
  });
  label('ice bands grow deeper farther out', 104, 150, on(t, 'grow deeper', 1), 30, ink, 'left', 'title');
  label('band depth (schematic) · distance from Uranus’ centre', 104, 636, 1, 18, muted);
}
function visitorHint(t: number, g: number) {
  night(g, 0.4, 307);
  uranus(640, 340, 90, { tilt: TILT, rings: 0.8, open: 0.25, spin: g * 0.4 });
  for (let i = 0; i < 26; i++) {
    const a = hash(i) * tau + g * 0.1,
      R = 220 + 200 * hash(i + 3);
    const x = 640 + R * Math.cos(a),
      y = 340 + R * 0.45 * Math.sin(a),
      s = 6 + 12 * hash(i + 8);
    c.save();
    c.translate(x, y);
    c.rotate(a * 2);
    c.fillStyle = grad(-s, -s, 2 * s, 2 * s, ['#fff4ea', '#c9b9dd', '#6d5fc4']);
    c.beginPath();
    c.moveTo(-s, -s * 0.4);
    c.lineTo(s * 0.6, -s);
    c.lineTo(s, s * 0.5);
    c.lineTo(-s * 0.3, s);
    c.fill();
    c.restore();
  }
  label('pieces of a visitor?', 640, 590, on(t, 'pieces of a visitor', 0.8), 38, ink, 'center', 'title');
  tag('artist’s impression');
}

// ── 24 The shattered visitor ───────────────────────────────────────────
function twoOrigins(t: number, g: number) {
  night(g, 0.4, 311);
  panel(140, 140, 460, 360, ease(t, 0.2, 1));
  panel(680, 140, 460, 360, ease(t, 0.5, 1.3));
  uranus(370, 320, 70, { tilt: TILT, spin: g * 0.3, rings: 0.5 });
  sphere(240, 200, 24, ['#ffe1cf', '#b4574a', '#5a2a4a']);
  arrow(262, 214, 310, 262, '#f0878f', 3);
  uranus(910, 320, 70, { tilt: TILT, spin: g * 0.3 });
  for (let i = 0; i < 12; i++) sphere(780 + i * 22, 210 + 10 * Math.sin(i + g), 6 + 3 * hash(i), ['#fff4ea', '#c9b9dd', '#6d5fc4']);
  label('1 · the impactor itself', 370, 470, ease(t, 0.3, 1.1), 22, ink, 'center');
  label('2 · a body torn apart later', 910, 470, ease(t, 0.6, 1.4), 22, ink, 'center');
  label('two possibilities', 640, 590, on(t, 'two possibilities', 1), 30, ink, 'center', 'title');
  tag('schematic');
}
function impactDebris(t: number, g: number) {
  night(g, 0.5, 313);
  const x = 640,
    y = 340;
  const settle = ease(t, 0.5, 5);
  for (let i = 0; i < 320; i++) {
    const a = hash(i * 3) * tau + g * (0.25 + 0.3 * hash(i)),
      R = 140 + 160 * hash(i + 77),
      spread = (1 - settle) * 200 * (hash(i + 5) - 0.5);
    const lx = R * Math.cos(a),
      ly = R * 0.2 * Math.sin(a) + spread;
    const ang = TILT - Math.PI / 2;
    c.globalAlpha = 0.75;
    dot(x + lx * Math.cos(ang) - ly * Math.sin(ang), y + lx * Math.sin(ang) + ly * Math.cos(ang), 1.6 + 1.6 * hash(i + 2), i % 4 ? '#c9b9dd' : '#fff4ea');
  }
  c.globalAlpha = 1;
  uranus(x, y, 110, { tilt: TILT, axis: 0.8, spin: g * 0.4 });
  label('debris from the collision forms a disc', 104, 590, ease(t, 0.3, 1.1), 24, ink);
  label('→ rings and inner moons', 104, 636, on(t, 'became the rings', 1), 22, ink);
  tag('artist’s impression');
}
function tidalBreak(t: number, g: number) {
  night(g, 0.4, 317);
  const x = 420,
    y = 360;
  uranus(x, y, 90, { tilt: TILT, spin: g * 0.4 });
  c.setLineDash([6, 10]);
  c.strokeStyle = '#c9b9dd66';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, 240, 0, tau);
  c.stroke();
  c.setLineDash([]);
  label('too close: tides win', x + 170, y - 230, ease(t, 0.5, 1.3), 20, muted);
  const u = lim((t - 0.3) / 6.5, 0, 1),
    a = mix(-0.6, 2.2, u),
    R = mix(560, 260, Math.min(1, u * 1.6));
  const bx = x + R * Math.cos(a),
    by = y + R * 0.8 * Math.sin(a);
  const torn = ease(t, cue('torn apart') - 0.5, cue('torn apart') + 1.5);
  if (torn < 0.98) {
    c.save();
    c.translate(bx, by);
    c.rotate(a + Math.PI / 2);
    c.scale(1 + 1.2 * torn, 1 - 0.4 * torn);
    sphere(0, 0, 34, ['#fff4ea', '#c9b9dd', '#6d5fc4', '#1e1f55']);
    c.restore();
  }
  for (let i = 0; i < 70; i++) {
    const d = (hash(i) - 0.5) * 1.4 * torn,
      aa = a + d,
      rr = R + (hash(i + 4) - 0.5) * 30 * torn;
    c.globalAlpha = torn;
    dot(x + rr * Math.cos(aa), y + rr * 0.8 * Math.sin(aa), 2 + 2 * hash(i + 6), '#e8dcef');
  }
  c.globalAlpha = 1;
  label('an icy body several hundred km across', 1176, 160, on(t, 'several hundred', 1), 22, ink, 'right');
  label('torn apart by Uranus’ gravity', 1176, 590, on(t, 'torn apart', 1), 26, ink, 'right');
  tag('artist’s impression');
}
function beyondNeptune(t: number, g: number) {
  night(g, 0.3, 331);
  const sx = 200,
    sy = 360,
    s = 13;
  sunAt(sx, sy, 22);
  const orbit = (au: number, col: string) => {
    c.strokeStyle = col;
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(sx, sy, au * s, au * s * 0.42, 0, 0, tau);
    c.stroke();
  };
  orbit(19.2, '#c9b9dd66');
  orbit(30.1, '#c9b9dd44');
  for (let i = 0; i < 520; i++) {
    const au = 38 + 12 * hash(i),
      a = hash(i + 5) * tau + g * 0.01;
    c.globalAlpha = 0.5 * ease(t, 0.3, 1.5);
    dot(sx + au * s * Math.cos(a), sy + au * s * 0.42 * Math.sin(a), 1.4, '#bfe7ef');
  }
  c.globalAlpha = 1;
  const ua = 0.2 + g * 0.01,
    ux = sx + 19.2 * s * Math.cos(ua),
    uy = sy + 19.2 * s * 0.42 * Math.sin(ua);
  globe('uranus', ux, uy, 14, { lon: g });
  globe('neptune', sx + 30.1 * s * Math.cos(1.4), sy + 30.1 * s * 0.42 * Math.sin(1.4), 13, { lon: g });
  const k = on(t, 'beyond neptune', 1.5);
  arrow(sx + 44 * s * 0.95, sy - 60, ux + 30, uy - 6, '#f0878f', 3 * k + 0.01);
  label('Kuiper belt', sx + 44 * s * 0.8, sy - 44 * s * 0.42 - 20, ease(t, 0.5, 1.3), 22, ink, 'center');
  label('Uranus', ux, uy + 40, 1, 18, muted, 'center');
  label('the remains of something from beyond Neptune?', 104, 636, k, 22, ink);
  tag('schematic');
}
function openQuestion(t: number, g: number) {
  night(g, 0.5, 337);
  uranus(820, 340, 150, { tilt: TILT, rings: 1, open: 0.22, axis: 0.6, spin: g * 0.4 });
  lensGlow(820, 340, 380, '#f0878f', 0.2 * on(t, 'a place to look', 1.2));
  label('What knocked Uranus over?', 104, 300, on(t, 'what knocked uranus', 0.8), 40, ink, 'left', 'title');
  label('now there is a place to look', 106, 350, on(t, 'a place to look', 1), 26, coral, 'left', 'italic');
  tag('schematic');
}

// ── 25 Moon number twenty-nine ─────────────────────────────────────────
function exposures(t: number, g: number) {
  night(g, 0.2, 347);
  for (let i = 0; i < 10; i++) {
    const x = 170 + (i % 5) * 190,
      y = 180 + Math.floor(i / 5) * 200,
      a = ease(t, 0.2 + i * 0.35, 0.6 + i * 0.35);
    panel(x - 80, y - 80, 160, 160, a);
    c.globalAlpha = a;
    lensGlow(x, y, 40, '#bfe7ef', 0.6);
    dot(x, y, 6, '#bfe7ef');
    c.globalAlpha = 1;
    label('40 min', x, y + 64, a, 18, muted, 'center');
  }
  label('2 Feb 2025 · ten 40-minute exposures', 104, 590, on(t, 'in a series', 1), 26, ink);
  label('a faint dot moving with Uranus', 104, 636, on(t, 'a faint dot', 1), 22, ink);
  tag('schematic');
}
function newMoonPhoto(t: number) {
  black();
  const z = 1.02 + 0.02 * t;
  window2('newmoon', 640, 350, 780, 650, z, 0.45, 0.45);
  const [mx, my] = framedPoint(P.newmoon, 640, 350, 780, 650, z, 0.45, 0.45, 131 / 735, 185 / 620);
  const k = ease(t, 0.6, 1.6);
  lensGlow(mx, my, 26, '#fff4e8', 0.55 * k);
  ringAt(mx, my, 22, k, '#f0878f', 3);
  label('S/2025 U1', mx - 30, my - 34, k, 24, coral, 'right');
  label('a new moon', 1176, 150, ease(t, 0.3, 1.1), 34, ink, 'right', 'title');
  label('about 10 km across', 1176, 196, on(t, 'about 10 kilometers', 1), 24, ink, 'right');
  label('Webb NIRCam, 2 Feb 2025 · NASA, ESA, CSA, STScI, M. El Moutamid, M. Hedman · labels removed', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function moonOrbits(t: number, g: number) {
  night(g, 0.25, 349);
  const cx = 640,
    cy = 820,
    s = 0.0118;
  globe('uranus', cx, cy, 25559 * s, { lon: g * 0.2, lat: 0.2 });
  const list: [string, number, boolean][] = [['Ophelia', 53764, false], ['S/2025 U1', 56000, true], ['Bianca', 59166, false]];
  list.forEach(([n, km, hot], i) => {
    const R = km * s,
      a = ease(t, 0.3 + i * 0.4, 1.1 + i * 0.4);
    c.strokeStyle = hot ? `rgba(240,135,143,${a})` : `rgba(201,185,221,${0.6 * a})`;
    c.lineWidth = hot ? 3.5 : 2;
    c.beginPath();
    c.arc(cx, cy, R, Math.PI * 1.08, Math.PI * 1.92);
    c.stroke();
    const ang = Math.PI * 1.5 + (i - 1) * 0.36 + 0.02 * Math.sin(g * 0.2 + i);
    dot(cx + R * Math.cos(ang), cy + R * Math.sin(ang), hot ? 6 : 5, hot ? '#f0878f' : '#e8dcef');
    label(n, cx + R * Math.cos(ang), cy + R * Math.sin(ang) - 22, a, 20, hot ? coral : muted, 'center');
  });
  c.fillStyle = grad(0, 520, 0, 200, ['#0d0a1e00', '#0d0a1ee0']);
  c.fillRect(-40, 520, W + 80, 240);
  label('about {56,000 km} from the centre', 640, 590, on(t, '56000 kilometers', 0.6), 32, t < cue('56000 kilometers') + 2.6 ? lime : ink, 'center', 'title');
  label('between the orbits of Ophelia and Bianca', 640, 636, on(t, 'between the orbits', 1), 22, ink, 'center');
  tag('schematic · orbits to scale');
}
function tooFaint(t: number, g: number) {
  night(g, 0.25, 353);
  const x0 = 160,
    x1 = 1120,
    y = 380;
  c.fillStyle = grad(x0, y - 20, x1 - x0, 0, ['#fff4e8', '#8f7fa8', '#1e1f55']);
  c.fillRect(x0, y - 20, x1 - x0, 40);
  label('brighter', x0, y + 60, 1, 20, muted);
  label('fainter', x1, y + 60, 1, 20, muted, 'right');
  const lx = mix(x0, x1, 0.58);
  line([[lx, y - 80], [lx, y + 40]], '#fff4e8', 3);
  label('Voyager 2’s cameras could see to here', lx, y - 96, ease(t, 0.3, 1.1), 20, ink, 'center');
  const mx = mix(x0, x1, 0.86);
  dot(mx, y, 7, '#f0878f');
  label('S/2025 U1', mx, y + 100, on(t, 'far too faint', 1), 22, coral, 'center');
  probe(mix(200, 1100, lim(t / 6, 0, 1)), 200, 1.1, 0.1);
  label('Voyager 2 flew right through this region', 104, 590, ease(t, 0.3, 1.1), 24, ink);
  tag('schematic');
}
function count29(t: number, g: number) {
  night(g, 0.3, 359);
  uranus(640, 330, 70, { tilt: TILT, rings: 0.7, open: 0.25, spin: g * 0.4 });
  const n = Math.round(29 * ease(t, 0.1, 1.8));
  for (let i = 0; i < 29; i++) {
    const a = (i / 29) * tau - Math.PI / 2,
      R = 240;
    const x = 640 + R * Math.cos(a),
      y = 330 + R * 0.78 * Math.sin(a);
    if (i < n) dot(x, y, i === 28 ? 8 : 5, i === 28 ? '#f0878f' : '#e8dcef');
  }
  label(String(n), 1060, 340, 1, 90, ink, 'center', 'title');
  label('known moons', 1060, 390, 1, 22, muted, 'center');
}

// ── 26 The air above the clouds ────────────────────────────────────────
function webbAurora(t: number) {
  black();
  const z = 1.0 + 0.012 * t;
  skyImage('webbaurora', 640, 350, 700, z);
  const k = on(t, 'two bands of aurora', 1);
  for (const [fx, fy] of [[0.37, 0.72], [0.555, 0.71]] as const) {
    const [x, y] = framedPoint(P.webbaurora, 640, 350, 700 * (1800 / 1800), 700 * (1671 / 1800), z, 0.5, 0.5, fx, fy);
    ringAt(x, y, 30, k, '#fff4e8', 3);
  }
  label('Webb NIRSpec · Jan 2025', 104, 200, ease(t, 0.3, 1.1), 24, ink);
  label('about 15 hours: almost a full turn', 104, 244, on(t, 'about 15 hours', 1), 22, ink);
  label('two bands of aurora', 1176, 200, k, 28, ink, 'right', 'title');
  label('ESA/Webb, NASA, CSA, STScI, P. Tiranti, H. Melin, M. Zamani', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function hotLayer(t: number, g: number) {
  night(g, 0.3, 367);
  const x0 = 360,
    x1 = 920,
    yb = 600,
    yt = 120,
    km = 6000;
  const yOf = (h: number) => mix(yb, yt, h / km);
  c.fillStyle = grad(0, yt, 0, yb - yt, ['#1e1f5500', '#3b3c9a88']);
  c.fillRect(x0, yt, x1 - x0, yb - yt);
  const k = on(t, 'hottest', 1);
  c.fillStyle = `rgba(240,135,143,${0.6 * k})`;
  c.fillRect(x0, yOf(4000), x1 - x0, yOf(3000) - yOf(4000));
  lensGlow((x0 + x1) / 2, yOf(3500), 280, '#f0878f', 0.35 * k);
  for (let h = 0; h <= 6000; h += 1000) {
    line([[x0 - 16, yOf(h)], [x0, yOf(h)]], '#c9b9dd88', 2);
    label(h.toLocaleString('en-US') + ' km', x0 - 24, yOf(h) + 6, 1, 18, muted, 'right');
  }
  globe('uranus', 640, yb + 560, 600, { lon: g * 0.1, lat: 0.3 });
  label('cloud tops', x1 + 20, yb - 8, 1, 18, muted);
  label('hottest: 3,000 to 4,000 km up', x1 + 20, yOf(3500) + 8, k, 24, ink);
  tag('schematic');
}
function coolingTrend(t: number, g: number) {
  night(g, 0.35, 373);
  const x0 = 200,
    x1 = 1080,
    y = 360;
  line([[x0, y], [x1, y]], '#c9b9dd66', 3);
  const n = 8;
  for (let i = 0; i < n; i++) {
    const x = mix(x0, x1, i / (n - 1)),
      a = ease(t, 0.2 + i * 0.3, 0.8 + i * 0.3),
      warm = 1 - i / (n - 1);
    c.globalAlpha = a;
    lensGlow(x, y, 70, warm > 0.5 ? '#f0878f' : '#6d5fc4', 0.4 + 0.4 * warm);
    dot(x, y, 8, warm > 0.5 ? '#ffd9c9' : '#a99cf0');
    c.globalAlpha = 1;
  }
  label('early 1990s', x0, y + 60, 1, 22, ink, 'center');
  label('2025', x1, y + 60, 1, 22, ink, 'center');
  label('still cooling', 640, 220, ease(t, 0.3, 1.1), 40, ink, 'center', 'title');
  label('even the sky above Uranus keeps changing', 640, 590, on(t, 'keeps changing', 1), 24, ink, 'center');
  tag('schematic');
}

// ── 27 Why go back ─────────────────────────────────────────────────────
function onePass(t: number, g: number) {
  night(g, 0.3, 379);
  const x = 640,
    y = 340;
  uranus(x, y, 80, { tilt: TILT, rings: 0.8, open: 0.25, spin: g * 0.4 });
  line([[60, 80], [1220, 560]], '#f0878f88', 3);
  label('1986: one quick pass', 104, 150, ease(t, 0.2, 1), 24, coral);
  const loops = Math.round(8 * ease(t, cue('that is why') - 0.5, cue('that is why') + 2));
  for (let i = 0; i < loops; i++) {
    c.strokeStyle = `rgba(169,156,240,${0.5})`;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x + 40, y, 160 + i * 22, 90 + i * 12, 0.3 + i * 0.35, 0, tau);
    c.stroke();
  }
  label('an orbiter: years', 1176, 590, loops > 0 ? 1 : 0, 24, lilac, 'right');
  tag('schematic');
}
function orbiterArt(x: number, y: number, s: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  lensGlow(0, 0, 70, '#a99cf0', 0.4);
  c.fillStyle = grad(-30, -30, 60, 60, ['#fff4ea', '#c9b9dd', '#6d5fc4']);
  c.beginPath();
  c.ellipse(0, -30, 34, 12, 0, 0, tau);
  c.fill();
  c.fillStyle = '#e8dcef';
  c.fillRect(-16, -22, 32, 40);
  sphere(0, 30, 16, ['#ffe1cf', '#f0878f', '#7a2f45']);
  line([[16, -6], [70, -30]], '#e8dcef', 2);
  line([[-16, 0], [-60, 20]], '#e8dcef', 2);
  c.restore();
}
function decadal(t: number, g: number) {
  night(g, 0.35, 383);
  panel(130, 140, 560, 360, 1);
  label('Origins, Worlds, and Life', 160, 200, ease(t, 0.3, 1.1), 32, ink, 'left', 'title');
  label('US planetary science decadal survey, 2022', 162, 240, ease(t, 0.5, 1.3), 20, muted);
  label('#1 new flagship mission:', 162, 330, on(t, 'named a uranus', 1), 24, ink);
  label('Uranus Orbiter and Probe', 162, 376, on(t, 'orbiter and', 1), 32, coral, 'left', 'title');
  orbiterArt(940, 330, 2.2 + 0.05 * Math.sin(g));
  label('orbiter with probe · artist’s impression', 940, 560, 1, 18, muted, 'center');
}
function orbiterLoops(t: number, g: number) {
  night(g, 0.2, 389);
  sunAt(-120, 340, 100);
  const px = 620,
    py = 340,
    breathe = 0.5 + 0.5 * Math.sin(t * 0.7);
  const R = mix(230, 140, breathe);
  wind(g, 0, px - R, 120, 560, 0.8 + 1.2 * breathe, 0.8);
  fillPath(bubblePath(px, py, R, 700, 0.62), '#3b3c9a33', '#a99cf0', 2.5);
  uranus(px, py, 36, { tilt: TILT, spin: g });
  const a = t * 0.6;
  c.strokeStyle = '#ffd9c9aa';
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(px + 60, py, 260, 120, 0.4, 0, tau);
  c.stroke();
  const ox = px + 60 + 260 * Math.cos(a) * Math.cos(0.4) - 120 * Math.sin(a) * Math.sin(0.4),
    oy = py + 260 * Math.cos(a) * Math.sin(0.4) + 120 * Math.sin(a) * Math.cos(0.4);
  orbiterArt(ox, oy, 0.6);
  label(breathe > 0.5 ? 'squeezed' : 'calm', px, py - R - 30, 1, 24, breathe > 0.5 ? coral : ink, 'center');
  label('watching for years, through calm days and squeezed ones', 104, 636, on(t, 'calm days', 1), 22, ink);
  tag('schematic');
}
function probeDrop(t: number, g: number) {
  c.fillStyle = grad(0, 0, 0, H, ['#1e1f55', '#3b3c9a', '#6d5fc4', '#b073c4']);
  c.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = `rgba(255,225,207,${0.06 + 0.03 * i})`;
    c.fillRect(-40, 160 + i * 110 + 10 * Math.sin(g * 0.3 + i), W + 80, 40);
  }
  const y = mix(80, 480, lim(t / 5, 0, 1)),
    x = 640 + 20 * Math.sin(g * 0.8);
  c.strokeStyle = '#fff4e8aa';
  c.lineWidth = 1.5;
  for (const dx of [-60, 0, 60]) line([[x + dx, y - 90], [x, y]], '#fff4e8aa', 1.5);
  c.fillStyle = '#ffd9c9';
  c.beginPath();
  c.ellipse(x, y - 100, 80, 30, 0, Math.PI, tau);
  c.fill();
  sphere(x, y + 14, 22, ['#fff4ea', '#c9b9dd', '#6d5fc4']);
  label('a probe drops into the atmosphere', 104, 590, ease(t, 0.3, 1.1), 26, ink);
  label('and measures what it is made of', 104, 636, on(t, 'what it is made of', 1), 22, ink);
  tag('artist’s impression');
}
function launchWindows(t: number, g: number) {
  night(g, 0.3, 397);
  const x0 = 160,
    x1 = 1120,
    y = 360,
    yr = (v: number) => mix(x0, x1, (v - 2026) / 20);
  line([[x0, y], [x1, y]], '#c9b9dd88', 3);
  for (let v = 2026; v <= 2046; v += 4) {
    line([[yr(v), y - 10], [yr(v), y + 10]], '#c9b9dd88', 2);
    label(String(v), yr(v), y + 44, 1, 18, muted, 'center');
  }
  const k1 = on(t, 'launch in 2031', 1);
  dot(yr(2031), y, 9, '#f0878f');
  label('2031 + Jupiter flyby', yr(2031), y - 70, k1, 22, ink, 'center');
  const x = on(t, 'out of reach', 0.6);
  line([[yr(2031) - 110, y - 92], [yr(2031) + 110, y - 62]], `rgba(240,135,143,${x})`, 4);
  label('out of reach', yr(2031), y - 112, x, 20, coral, 'center');
  c.fillStyle = `rgba(169,156,240,${0.5 * on(t, 'newer designs', 1)})`;
  c.fillRect(yr(2034), y - 14, yr(2037) - yr(2034), 28);
  label('newer designs: from the mid-2030s', yr(2035.5), y + 100, on(t, 'newer designs', 1), 22, ink, 'center');
  label('launch date: none', 640, 590, on(t, 'no launch date', 0.8), 34, ink, 'center', 'title');
  label('as of late 2026', 640, 636, on(t, 'as of late', 1), 20, muted, 'center');
  tag('schematic');
}

// ── 28 One strange day ─────────────────────────────────────────────────
function verdictBoard(t: number, g: number, stage: number, lit = 0) {
  night(g, 0.35, 401);
  const rows: [string, string, string, number][] = [
    ['lies on its side', 'real', ink, Math.max(lit, ease(t, cue('mostly yes') - 0.2, cue('mostly yes') + 1))],
    ['tilted, off-centre field', 'real', ink, Math.max(lit, on(t, 'magnetic field really', 1))],
    ['empty, radiation-soaked magnetosphere', 'bad timing', coral, stage],
  ];
  rows.forEach(([s, v, col, a], i) => {
    const y = 210 + i * 130;
    panel(130, y - 60, 1020, 100, Math.max(0.25, a));
    label(s, 170, y + 8, Math.max(0.35, a), 28, ink, 'left', 'title');
    label(v, 1110, y + 8, a, 30, col, 'right', 'title');
  });
  tag('the verdict');
}
const verdict: Scene = (t, g) => verdictBoard(t, g, 0);
const verdictTiming: Scene = (t, g) => verdictBoard(t, g, on(t, 'largely bad timing', 1), 1);
function farewell(t: number) {
  black();
  skyImage('v2crescent', 820, 350, 690, 1.08 + 0.012 * t, 0.45, 0.5);
  label('one spacecraft', 104, 270, ease(t, 0.2, 1), 36, ink, 'left', 'title');
  label('one pass', 104, 320, on(t, 'one pass', 0.8), 36, ink, 'left', 'title');
  label('a day when the solar wind blew hard', 106, 370, on(t, 'blowing hard', 1), 22, muted, 'left', 'italic');
  label('Voyager 2, 25 Jan 1986 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function stillUnknown(t: number, g: number) {
  night(g, 0.45, 409);
  uranus(820, 340, 160, { tilt: TILT, rings: 1, open: 0.22, spin: g * 0.4 });
  label('an ordinary day?', 104, 260, on(t, 'an ordinary day', 1), 36, ink, 'left', 'title');
  label('what knocked it over?', 104, 320, on(t, 'what really knocked', 1), 36, ink, 'left', 'title');
  label('we still do not know', 106, 380, on(t, 'we still do not know', 1), 24, coral, 'left', 'italic');
  tag('schematic');
}
function twin(t: number) {
  black();
  skyImage('neptune', 820, 340, 600, 1.06 + 0.015 * t);
  label('its twin, even farther out', 104, 270, ease(t, 0.3, 1.1), 32, ink, 'left', 'title');
  label('also visited only once', 106, 316, on(t, 'visited only', 1), 24, ink);
  label('but found with a pen', 104, 420, on(t, 'found with a pen', 0.8), 36, coral, 'left', 'italic');
  label('Neptune · Voyager 2, 1989 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function credits(t: number) {
  night(t, 0.3, 421);
  const rows = [
    'Webb: NASA, ESA, CSA, STScI, J. DePasquale (STScI) · CC BY 4.0',
    'Webb: M. El Moutamid (SwRI), M. Hedman (U. Idaho)',
    'Webb: ESA/Webb, P. Tiranti, H. Melin, M. Zamani',
    'Hubble: NASA, ESA, A. Simon (NASA-GSFC), M. H. Wong (UC Berkeley),',
    '   J. DePasquale, OPAL team; L. Lamy, L. Sromovsky; M. Showalter (SETI)',
    'Voyager 2: Uranus, rings, Miranda, Ariel, Neptune · NASA/JPL-Caltech',
    'Papers: Jasinski 2024 · Belyakov 2026 · Irwin 2025 · Wang 2025',
    '   Lamy 2025 · Tiranti 2026 · Strom 2024 · Cartwright 2024',
    'Diagrams are schematic; impacts and spacecraft are artist’s impressions',
  ];
  text('Uranus, the Weirdest Planet', 104, 150, 40, ink, 'left', 'title');
  text('We’ve Only Visited Once', 104, 196, 40, ink, 'left', 'title');
  rows.forEach((r, i) => label(r, 106, 262 + i * 40, ease(t, 0.4 + i * 0.25, 1.1 + i * 0.25), 18));
  text('Mysteries of the Sky', 106, 636, 20, lilac, 'left', 'caps');
}

export const part2: Record<string, Scene> = {
  crescent: (t) => crescent(t),
  reanalysis,
  daysBefore,
  windGauge,
  squeeze,
  volumeLoss,
  calendar100,
  plasmaOut,
  electronsIn,
  twoBubbles,
  moonsAgain,
  arielPhoto: (t) => arielPhoto(t),
  mirandaOcean,
  ledgerRevised,
  fluxCard,
  hstAurora: (t) => hstAurora(t),
  auroraPanels: (t) => auroraPanels(t),
  dayClock,
  seasonsSince,
  equinox2007: (t) => equinox2007(t),
  opalStrip: (t) => opalStrip(t),
  northSummer,
  webbRings: (t) => webbRings(t),
  webbWide: (t) => webbWide(t),
  webbClose: (t) => webbClose(t),
  fingerprint,
  kbMatch,
  depthGradient,
  visitorHint,
  twoOrigins,
  impactDebris,
  tidalBreak,
  beyondNeptune,
  openQuestion,
  exposures,
  newMoonPhoto: (t) => newMoonPhoto(t),
  moonOrbits,
  tooFaint,
  count29,
  webbAurora: (t) => webbAurora(t),
  hotLayer,
  coolingTrend,
  onePass,
  decadal,
  orbiterLoops,
  probeDrop,
  launchWindows,
  verdict,
  verdictTiming,
  farewell: (t) => farewell(t),
  stillUnknown,
  twin: (t) => twin(t),
  credits: (t) => credits(t),
};
void [blush, photo, sunAt];
