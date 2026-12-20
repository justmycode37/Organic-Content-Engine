// Chapters 12–26 and the credits: the plume hunt and its reversal, salt and
// carbon in Tara Regio, Juno's flyby, the case so far, Clipper and Juice.
import { c, W, H } from '../stage.ts';
import { tau, ease, mix, clamp, ink, muted, coral, text } from '../aurora-core.ts';
import { dot } from '../aurora-scenes.ts';
import { lime, on, cue, framed, framedPoint, globe, sphere, chartStrip, arrow, hash, scrim } from '../sky-kit.ts';
import { P, lab, caption, tag, night, eGlobe, ePoint, lonFacing, chain, photo, ringAt, capA, iceLab, limb, grad, line, lensGlow, type Link } from './kit.ts';
import { craft } from './craft.ts';
import { compass, jup, water, dark } from './scenes-a.ts';

type Scene = (t: number, g: number) => void;
const taraO = (g: number, from = 140) => ({ lon: lonFacing(75), tilt: -0.12, g, from });
const yellow = '#f2d77a';

function plume(x: number, y: number, h: number, g: number, a = 1, spread = 0.35) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  lensGlow(x, y - h * 0.45, h * 0.8, '#c9d4ff', 0.35);
  for (let i = 0; i < 140; i++) {
    const u = (hash(i) + g * (0.18 + 0.1 * hash(i + 3))) % 1,
      ang = (hash(i + 7) - 0.5) * spread;
    const px = x + Math.sin(ang) * h * u * 1.1 + 6 * Math.sin(g + i),
      py = y - h * (u * 2 - u * u) * (0.75 + 0.25 * hash(i + 11));
    c.globalAlpha = a * (1 - u) * 0.85;
    dot(px, py, 1.6 + 2.6 * (1 - u), '#eef2ff');
  }
  c.restore();
}

// ── 12 ────────────────────────────────────────────────────────────────────
const hubblePhoto = photo('hubble', 0.5, 0.5, 'Then came a bigger claim', 'Hubble Space Telescope · NASA, STS-125, May 2009', 1.04, 0.02, (t) => {
  lab('December 2012 · ultraviolet light', 104, 150, on(t, 'in december 2012', 1), 26, ink, 'left', 'title');
});
function plumeGfxPhoto(t: number, g: number) {
  night(g, 0.25, 60, 111);
  tag('composite · Hubble pixels on a Galileo globe');
  framed(P.plumeGfx, 860, 340, 600, 600, 1.04 + 0.01 * t, 0.5, 0.52);
  lab('Lorenz Roth and team', 104, 230, ease(t, 0.2, 1), 26, ink, 'left', 'title');
  lab('a faint glow of hydrogen', 104, 290, on(t, 'hydrogen and oxygen', 1), 22, ink);
  lab('and oxygen above the', 104, 322, on(t, 'hydrogen and oxygen', 1), 22, ink);
  lab('south pole', 104, 354, on(t, 'above the south', 1), 22, ink);
  caption(t, '', 'Hubble data over a Galileo image · NASA/ESA/L. Roth (SwRI/University of Cologne)');
}
function splitWater(t: number, g: number) {
  night(g, 0.3, 80, 113);
  tag();
  const s = ease(t, 1.0, 2.6),
    x = 700,
    y = 360;
  // incoming ultraviolet
  const w = ease(t, 0, 1.1);
  line(Array.from({ length: 120 }, (_, i) => {
    const u = i / 119;
    return [mix(100, 100 + (x - 180) * w, u), y - 10 + 16 * Math.sin(u * 40 - g * 10)] as [number, number];
  }), '#c9b6ff', 3);
  lab('ultraviolet light', 104, y - 50, ease(t, 0, 0.8), 20, muted);
  const H1 = [x - 95 - 120 * s, y + 70 + 60 * s],
    H2 = [x + 95 + 140 * s, y + 70 + 40 * s],
    O = [x + 20 * s, y - 60 * s];
  if (s < 0.95) {
    line([[O[0], O[1]], [H1[0], H1[1]]], `rgba(255,244,234,${1 - s})`, 10);
    line([[O[0], O[1]], [H2[0], H2[1]]], `rgba(255,244,234,${1 - s})`, 10);
  }
  lensGlow(O[0], O[1], 200 * s + 40, '#f0878f', 0.6 * s);
  lensGlow(H1[0], H1[1], 140 * s + 30, '#c9b6ff', 0.6 * s);
  lensGlow(H2[0], H2[1], 140 * s + 30, '#c9b6ff', 0.6 * s);
  sphere(O[0], O[1], 92, ['#ffe1cf', '#f0878f', '#9a3a5a', '#2a1428']);
  sphere(H1[0], H1[1], 54, ['#ffffff', '#e9e6ff', '#8f86d0', '#2a2160']);
  sphere(H2[0], H2[1], 54, ['#ffffff', '#e9e6ff', '#8f86d0', '#2a2160']);
  lab('O', O[0], O[1] + 14, 1, 40, '#2a1428', 'center', 'title');
  lab('H', H1[0], H1[1] + 12, 1, 30, '#2a2160', 'center', 'title');
  lab('H', H2[0], H2[1] + 12, 1, 30, '#2a2160', 'center', 'title');
  lab('water vapour, split apart → hydrogen and oxygen glow', 104, 636, ease(t, 0.6, 1.5), 22, ink);
}
function plumeHeight(t: number, g: number) {
  night(g, 0.3, 140, 117);
  tag('artist’s impression');
  const top = 520,
    h = (200 / 1561) * 1500;
  limb(top, 1500, 0.02 * g);
  plume(640, top + 4, h, g, ease(t, 0, 1.2));
  const a = ease(t, 0.5, 1.4);
  line([[860, top], [860, top - h]], `rgba(255,244,234,${a})`, 2.5);
  line([[848, top - h], [872, top - h]], `rgba(255,244,234,${a})`, 2.5);
  lab('≈ 200 km', 884, top - h / 2 + 8, a, 26, ink, 'left', 'title');
  const v = on(t, 'if europa vented', 1);
  if (v > 0) {
    const u = ease(t, cue('if europa vented'), cue('if europa vented') + 4.5);
    craft('clipper', mix(-120, 1400, u), top - h * 0.6 - 40 * Math.sin(u * 3), 0.7, 0.05, v);
  }
  lab('sample the ocean without drilling?', 104, 636, v, 24, ink);
  lab('plumes ≈ 200 km high (estimated)', 104, 150, ease(t, 0.2, 1), 22, ink);
}

// ── 13 ────────────────────────────────────────────────────────────────────
function miniTransit(x: number, y: number, w: number, h: number, fingers: number, g: number, seed: number) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? '#b073c4' : '#e9cfd8';
    c.fillRect(x, y + (i * h) / 9 + 3 * Math.sin(g * 0.3 + i + seed), w, h / 9 + 1);
  }
  c.fillStyle = '#0d0a1e30';
  c.fillRect(x, y, w, h);
  const ex = x + w * (0.35 + 0.3 * ((g * 0.05 + hash(seed)) % 1)),
    ey = y + h / 2,
    r = h * 0.28;
  c.fillStyle = '#1a1430';
  c.beginPath();
  c.arc(ex, ey, r, 0, tau);
  c.fill();
  if (fingers > 0)
    for (let k = 0; k < 3; k++) {
      const a = Math.PI * (0.65 + 0.12 * k);
      c.globalAlpha = fingers * 0.7;
      line([[ex + Math.cos(a) * r, ey + Math.sin(a) * r], [ex + Math.cos(a) * r * (1.6 + 0.2 * k), ey + Math.sin(a) * r * (1.6 + 0.2 * k)]], '#1a1430', r * 0.25);
      c.globalAlpha = 1;
    }
  c.restore();
}
function transit(t: number, g: number) {
  night(g, 0.2, 60, 119);
  tag();
  jup(1000, 380, 520, g * 0.3);
  const ex = mix(560, 680, ease(t, 0, 8)),
    ey = 330,
    r = 92;
  c.fillStyle = '#120e24';
  c.beginPath();
  c.arc(ex, ey, r, 0, tau);
  c.fill();
  c.strokeStyle = '#c9b6ff60';
  c.lineWidth = 2;
  c.stroke();
  const f = on(t, 'looking for dark', 1.5);
  for (let k = 0; k < 4; k++) {
    const a = Math.PI * (0.62 + 0.09 * k);
    c.globalAlpha = f * 0.75;
    line([[ex + Math.cos(a) * r, ey + Math.sin(a) * r], [ex + Math.cos(a) * r * (1.5 + 0.1 * k), ey + Math.sin(a) * r * (1.5 + 0.1 * k)]], '#120e24', 18);
    c.globalAlpha = 1;
  }
  lab('Europa', ex, ey - r - 20, ease(t, 0.3, 1), 20, ink, 'center');
  lab('William Sparks’ team', 104, 150, ease(t, 0.2, 1), 24, ink, 'left', 'title');
  lab('Hubble watched Europa cross in front of Jupiter', 104, 590, ease(t, 0.5, 1.4), 22, ink);
  lab('looking for dark fingers against the bright planet', 104, 636, f, 20, muted);
}
function tenPasses(t: number, g: number) {
  night(g, 0.2, 60, 121);
  tag();
  const hits = [1, 5, 8];
  for (let i = 0; i < 10; i++) {
    const x = 140 + (i % 5) * 206,
      y = 170 + Math.floor(i / 5) * 190;
    const a = ease(t, 0.05 * i, 0.05 * i + 0.5),
      hit = hits.includes(i) ? on(t, 'three showed', 1) : 0;
    c.globalAlpha = a;
    miniTransit(x, y, 190, 150, hit, g, i);
    c.globalAlpha = 1;
    if (hit > 0) {
      c.strokeStyle = `rgba(240,135,143,${hit * capA()})`;
      c.lineWidth = 4;
      c.strokeRect(x - 3, y - 3, 196, 156);
    }
  }
  lab('10 passes', 104, 135, ease(t, 0.2, 1), 26, ink, 'left', 'title');
  lab('3 showed what could be plumes', 104, 590, on(t, 'three showed', 1), 26, coral, 'left', 'title');
}
function plumesPhoto(t: number, g: number) {
  night(g, 0.2, 40, 123);
  const z = 1.0 + 0.012 * t;
  framed(P.plumes, 640, 320, 1200, 600, z, 0.5, 0.5);
  const sc = 0.5 * z,
    ox = 640 - 1200 * sc,
    oy = 320 - 600 * sc;
  const at = (px: number, py: number) => [ox + px * 2400 * sc, oy + py * 1201 * sc];
  const k = on(t, 'another candidate turned', 1.2);
  for (const [px, yr] of [
    [0.105, '2014'],
    [0.605, '2016'],
  ] as [number, string][]) {
    const [x, y] = at(px, 0.585);
    ringAt(x, y, 34, k);
    const [lx, ly] = at(px + 0.08, 0.94);
    lab(yr, lx, ly, k, 26, ink, 'center', 'title');
  }
  caption(t, '', 'Hubble ultraviolet images over a Galileo map · NASA/ESA/W. Sparks (STScI)/USGS Astrogeology');
  lab('2014 candidate · 2016 candidate: same place', 640, 112, on(t, 'in the same place', 1), 24, ink, 'center');
}
function magBlip(t: number, g: number) {
  night(g, 0.3, 80, 127);
  tag('schematic: field direction, not data');
  const ex = 270,
    ey = 330;
  eGlobe(ex, ey, 150, { lon: lonFacing(180) + g * 0.02, tilt: -0.5 });
  plume(ex - 60, ey + 140, 110, g, 0.7, 0.6);
  const u = ease(t, 0, 3);
  c.setLineDash([6, 8]);
  line([[60, 560], [500, 420]], '#fff4ea60', 2);
  c.setLineDash([]);
  craft('galileo', mix(60, 500, u), mix(560, 420, u), 0.35, -0.3);
  const b = ease(t, 0.8, 2.2);
  // Field direction along the pass: straight, then bent where the plume would be.
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 3; j++) {
      const x = 600 + i * 66,
        y = 270 + j * 80,
        bend = b * 0.9 * Math.exp(-(((i - 4) / 1.6) ** 2)) * (j === 1 ? 1 : 0.6),
        ang = -0.15 + bend + 0.04 * Math.sin(g * 1.2 + i);
      c.globalAlpha = 0.85;
      arrow(x - 22 * Math.cos(ang), y - 22 * Math.sin(ang), x + 22 * Math.cos(ang), y + 22 * Math.sin(ang), bend > 0.2 ? coral : '#e9e6ff', 3);
      c.globalAlpha = 1;
    }
  // radio noise: rings pulsing out from the bend
  for (let k = 0; k < 3; k++) {
    const q = (g * 0.6 + k / 3) % 1;
    c.beginPath();
    c.arc(864, 350, 30 + 130 * q, 0, tau);
    c.strokeStyle = `rgba(240,135,143,${(1 - q) * 0.5 * on(t, 'a burst of radio', 1)})`;
    c.lineWidth = 2;
    c.stroke();
  }
  lab('Galileo, 1997 flyby', 600, 210, ease(t, 0.2, 1), 18, muted, 'left', 'caps');
  lab('a bend in the field + radio noise', 864, 540, b, 24, coral, 'center', 'title');
  lab('2018 reanalysis of magnetic and plasma-wave data', 104, 636, ease(t, 0.3, 1.2), 22, ink);
}
function nights17(t: number, g: number) {
  night(g, 0.2, 60, 131);
  tag();
  const hit = on(t, 'one night out', 1.2);
  for (let i = 0; i < 17; i++) {
    const row = Math.floor(i / 6),
      col = i % 6,
      x = 190 + col * 160 + (row === 2 ? 80 : 0),
      y = 170 + row * 140;
    const a = ease(t, 0.05 * i, 0.05 * i + 0.4);
    c.globalAlpha = a;
    c.fillStyle = grad(x, y, 140, 120, ['#1a1640', '#0d0a1e']);
    c.fillRect(x, y, 140, 120);
    dot(x + 70, y + 60, 10, '#e9e6ff');
    if (i === 10 && hit > 0) {
      lensGlow(x + 70, y + 60, 90, '#9fb4ff', hit);
      c.strokeStyle = coral;
      c.lineWidth = 4;
      c.strokeRect(x - 3, y - 3, 146, 126);
    }
    c.globalAlpha = 1;
  }
  lab('Keck Observatory · 17 nights', 104, 135, ease(t, 0.2, 1), 22, ink, 'left', 'caps');
  lab('water vapour on 1 night out of 17', 104, 636, hit, 26, ink, 'left', 'title');
}

// ── 14 ────────────────────────────────────────────────────────────────────
const fullChain = (a = 1): Link[] => ['magnetic flip', 'cracks', 'salt', 'carbon', 'vapour jets'].map((name) => ({ name, a }));
function chainShake(t: number, g: number) {
  night(g, 0.3, 100, 137);
  const L = fullChain();
  L[4].dim = 0.5;
  L[4].crack = 0.15 + 0.05 * Math.sin(g * 9);
  chain(L, 640, 350, 830, g);
  lab('But nobody saw a plume clearly', 640, 150, ease(t, 0.1, 0.9), 32, ink, 'center', 'title');
}
function webbPhoto(t: number, g: number) {
  dark();
  const wz = 1.0 + 0.01 * t;
  framed(P.webbEuropa, W / 2, H / 2, W + 80, H + 80, wz, 0.42, 0.49);
  const [dx, dy] = framedPoint(P.webbEuropa, W / 2, H / 2, W + 80, H + 80, wz, 0.42, 0.49, 0.495, 0.49);
  scrim(200);
  const k = ease(t, 0.8, 2);
  if (k > 0) {
    c.save();
    c.globalAlpha = k * capA();
    c.setLineDash([10, 10]);
    c.strokeStyle = '#fff4eaa0';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(dx, dy, 210 * wz, 0, tau);
    c.stroke();
    c.restore();
  }
  lab('Webb, 23 Nov 2022', 104, 230, ease(t, 0.2, 1), 30, ink, 'left', 'title');
  lab('no plume', 104, 290, on(t, 'it saw none', 1), 30, coral, 'left', 'title');
  caption(t, '', 'NASA, ESA, CSA, G. Villanueva (NASA/GSFC), S. Trumbo (Cornell), A. Pagan (STScI) · CC BY 4.0');
}
function junoNightPhoto(t: number, g: number) {
  // Full-bleed: Europa lit by Jupiter-shine, panning down the portrait frame.
  dark();
  framed(P.junoNight, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.01 * t, 0.5, mix(0.3, 0.55, ease(t, 0, 6)));
  c.fillStyle = grad(0, 0, 620, 0, ['#0d0a1ee8', '#0d0a1e00']);
  c.fillRect(-40, -40, 660, H + 80);
  scrim(200);
  lab('Juno, 2022:', 104, 230, ease(t, 0.2, 1), 30, ink, 'left', 'title');
  lab('searched the edge for eruptions', 104, 280, ease(t, 0.5, 1.3), 24, ink);
  lab('none detected', 104, 350, on(t, 'juno detected none', 1), 34, coral, 'left', 'title');
  caption(t, '', 'Europa lit by Jupiter-shine · NASA/JPL-Caltech/SwRI/MSSS · Brian Swift, CC BY 3.0');
  void g;
}
function detectorJitter(t: number, g: number) {
  night(g, 0.25, 60, 141);
  tag();
  const n = 11,
    cell = 36,
    r = 3.3;
  const off = 0.38 * Math.sin(g * 1.6) * ease(t, 1.5, 3) + 0.06;
  const cover = (cx: number, cy: number, i: number, j: number) => {
    let s = 0;
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if ((i + (a + 0.5) / 4 - cx) ** 2 + (j + (b + 0.5) / 4 - cy) ** 2 < r * r) s++;
    return s / 16;
  };
  const panels: [number, string][] = [
    [190, 'observed'],
    [740, 'minus a model of the disc'],
  ];
  panels.forEach(([x0, name], p) => {
    const y0 = 170;
    const a = p === 0 ? ease(t, 0.2, 1) : ease(t, 1.2, 2.2);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const obs = cover(n / 2 + off, n / 2, i, j),
          mod = cover(n / 2, n / 2, i, j);
        let col;
        if (p === 0) col = `rgba(233,230,255,${obs * 0.95 * a})`;
        else {
          const d = obs - mod;
          col = d > 0 ? `rgba(240,135,143,${Math.min(1, d * 2.4) * a})` : `rgba(13,10,30,${a})`;
        }
        c.fillStyle = '#16122e';
        c.fillRect(x0 + i * cell, y0 + j * cell, cell - 2, cell - 2);
        c.fillStyle = col;
        c.fillRect(x0 + i * cell, y0 + j * cell, cell - 2, cell - 2);
      }
    lab(name, x0 + (n * cell) / 2, 160, a, 18, muted, 'center', 'caps');
  });
  lab('May 2026 · Roth’s team re-checks Hubble data from 1999 and 2012–2020', 104, 590, ease(t, 0.3, 1.2), 22, ink);
  lab('a tiny offset on the detector can mimic a plume', 104, 636, on(t, 'small errors in', 1), 22, coral);
}
function confidence(t: number, g: number) {
  // r4: Roth's 2012 composite (PIA17660) fills the right of the frame at 1.3 source px per screen px; its
  // own black sky merges into the frame, so it is not a box. The 99.9% belongs to the original plume
  // claim (SwRI release: "our original 99.9% confidence"); the release does not tie it to one paper.
  dark();
  const s0 = 0.766 * (1 + 0.008 * t),
    ox = 900 - 522 * s0,
    oy = 320 - 509 * s0;
  c.drawImage(P.plumeGfx, ox, oy, 1045 * s0, 1045 * s0);
  c.fillStyle = grad(ox, 0, 300, 0, ['#0d0a1e', '#0d0a1e00']);
  c.fillRect(ox - 1, -40, 301, H + 80);
  c.fillStyle = '#0d0a1e';
  c.fillRect(-40, -40, ox + 40, H + 80);
  ringAt(ox + 392 * s0, oy + 849 * s0, 84, on(t, 'their own confidence', 1.2));
  tag('composite');
  lab('The link that broke this year', 104, 200, ease(t, 0.1, 0.9), 32, coral, 'left', 'title');
  lab('Roth’s Dec 2012 south-pole signal', 104, 250, ease(t, 0.4, 1.2), 22, ink);
  const a1 = on(t, 'their own confidence', 1),
    a2 = on(t, 'to below 90', 0.8);
  const first = 'Original claim: 99.9% confident';
  lab(first, 104, 340, a1, 30, ink, 'left', 'title');
  if (a2 > 0) {
    c.save();
    c.font = '30px Georgia, serif';
    const w = c.measureText(first).width;
    c.globalAlpha = a2 * capA();
    line([[100, 332], [100 + (w + 8) * a2, 332]], coral, 3);
    c.restore();
  }
  lab('2026 re-check: below 90%', 104, 400, a2, 30, coral, 'left', 'title');
  lab('confidence that the glow is a plume', 104, 560, ease(t, 0.4, 1.2), 20, muted);
  lab('Hubble pixels on a Galileo image', 104, 612, ease(t, 0.8, 1.7), 18, muted);
  lab('NASA/ESA/L. Roth (SwRI/Univ. of Cologne)', 104, 636, ease(t, 0.8, 1.7), 18, muted);
  void g;
}

// ── 15 ────────────────────────────────────────────────────────────────────
function brokenLink(t: number, g: number) {
  // Not proof of absence: small or rare plumes could still slip between looks.
  night(g, 0.3, 100, 147);
  tag('schematic · plumes: artist’s impression');
  limb(500, 1400, 0.3 + 0.02 * g);
  const looks = 6;
  for (let i = 0; i < looks; i++) {
    const x = 220 + i * 168,
      seen = (Math.floor(g * 0.8) + i) % looks === 0;
    plume(x, 502, seen ? 150 : 40 + 30 * hash(i), g + i, (seen ? 0.85 : 0.35) * on(t, 'plumes that are small', 1), 0.3);
  }
  for (let i = 0; i < 5; i++) {
    const x = 304 + i * 168;
    c.setLineDash([4, 10]);
    line([[x, 190], [x, 470]], `rgba(255,244,234,${0.25 * ease(t, 0.3, 1.2)})`, 2);
    c.setLineDash([]);
  }
  lab('not proof that Europa has no plumes', 640, 150, ease(t, 0.1, 1), 26, ink, 'center');
  lab('small or rare plumes could still slip between looks', 104, 590, on(t, 'plumes that are small', 1), 22, ink);
  lab('but the easy sample may not be waiting', 104, 636, on(t, 'it does mean', 1), 22, coral);
}
const enceladusPhoto = photo('geysers', 0.55, 0.6, 'Enceladus: plumes under pressure too', 'Enceladus jets · Cassini · NASA/JPL/SSI', 1.06, 0.03, (t) => {
  lab('December 2026 · AGU meeting', 104, 150, on(t, 'this month', 1), 24, ink, 'left', 'title');
});
function shellPanel(x: number, w: number, kind: 'spray' | 'sublime', g: number, a: number) {
  if (a <= 0.01) return;
  c.save();
  c.globalAlpha *= a;
  const top = 380,
    bot = 520;
  c.fillStyle = grad(0, top, 0, bot - top, ['#ffffff', '#cfc8f5', '#8f86d0']);
  c.fillRect(x, top, w, bot - top);
  c.fillStyle = grad(0, bot, 0, 100, ['#6d7fe0', '#141a52']);
  c.fillRect(x, bot, w, 100);
  const mx = x + w / 2;
  if (kind === 'spray') {
    c.fillStyle = '#141a52';
    c.beginPath();
    c.moveTo(mx - 10, top);
    c.lineTo(mx + 10, top);
    c.lineTo(mx + 20, bot);
    c.lineTo(mx - 20, bot);
    c.fill();
    plume(mx, top, 200, g, 1, 0.3);
  } else {
    lensGlow(mx, top + 20, 140, '#f0878f', 0.35);
    for (let k = 0; k < 7; k++) {
      const xx = x + 40 + k * ((w - 80) / 6);
      line(Array.from({ length: 30 }, (_, i) => [xx + 10 * Math.sin(i * 0.5 + g * 2 + k), top - i * 6] as [number, number]), `rgba(238,242,255,${0.5})`, 2.5);
    }
  }
  c.restore();
}
function sublimation(t: number, g: number) {
  night(g, 0.3, 80, 149);
  tag();
  shellPanel(120, 460, 'spray', g, ease(t, 0, 0.8));
  shellPanel(700, 460, 'sublime', g, on(t, 'vapor from ice', 1));
  lab('spray from the ocean', 350, 650, ease(t, 0.2, 1), 22, ink, 'center');
  lab('vapour from ice near the surface', 930, 650, on(t, 'vapor from ice', 1), 22, ink, 'center');
  lab('a new suggestion — not yet peer-reviewed', 640, 140, on(t, 'is not yet', 1), 28, coral, 'center', 'title');
}
const chainHolds = photo('junoGill', 0.5, 0.45, 'The ocean never rested on plumes alone', 'Europa from JunoCam, 2022 · NASA/JPL-Caltech/SwRI/MSSS · Kevin M. Gill, CC BY 3.0', 1.12, 0.02);

// ── 17 ────────────────────────────────────────────────────────────────────
function taraReal(t: number, g: number) {
  // r4: PIA01295 exists only at 520 × 260 (NASA Image Library ~orig and the Photojournal TIFF), so it is
  // shown at ~1.75× in a wide window instead of 3× full-bleed.
  night(g, 0.2, 40, 165);
  const z = 1.0 + 0.01 * t,
    wx = 640,
    wy = 350,
    ww = 910,
    wh = 455;
  framed(P.taraGal, wx, wy, ww, wh, z, 0.5, 0.5);
  const pt = (fx: number, fy: number) => framedPoint(P.taraGal, wx, wy, ww, wh, z, 0.5, 0.5, fx, fy);
  const k = on(t, 'has a yellowish', 1.2);
  for (const [fx, fy] of [[0.282, 0.49], [0.625, 0.495]] as [number, number][]) {
    const [x, y] = pt(fx, fy);
    ringAt(x, y, 58, k);
  }
  const la = ease(t, 0.4, 1.2);
  lab('natural colour', pt(0.25, 0)[0], 104, la, 18, ink, 'center', 'caps');
  lab('enhanced colour', pt(0.75, 0)[0], 104, la, 18, ink, 'center', 'caps');
  caption(t, 'Tara Regio: a yellowish tint', 'Galileo · natural and enhanced colour · NASA/JPL/University of Arizona');
}
const saltLabPhoto = photo('saltLab', 0.45, 0.55, 'Table salt + Europa-like radiation → yellow', 'Europa simulation chamber, JPL · NASA/JPL-Caltech', 1.04, 0.02, (t, _g, pt) => {
  const [x, y] = pt(0.415, 0.594);
  ringAt(x, y, 70, on(t, 'blasted ordinary', 1.2));
  lab('irradiated salt', x + 84, y + 8, on(t, 'turned yellow', 1), 22, ink);
  lab('Kevin Hand', 104, 150, ease(t, 0.5, 1.4), 26, ink, 'left', 'title');
});
function saltSpectrum(t: number, g: number) {
  night(g, 0.25, 60, 157);
  tag();
  const x0 = 160,
    x1 = 1120,
    y0 = 270,
    y1 = 410;
  const X = (nm: number) => mix(x0, x1, (nm - 400) / 300);
  const sp = c.createLinearGradient(x0, 0, x1, 0);
  ['#3a2a8a', '#5b4fd0', '#8f86ee', '#c9b9dd', '#ffd9c9', '#f0878f', '#c4505e'].forEach((col, i, arr) => sp.addColorStop(i / (arr.length - 1), col));
  c.globalAlpha = 0.85 * ease(t, 0, 0.8);
  c.fillStyle = sp;
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.globalAlpha = 1;
  const d = on(t, 'a dip in the', 1.2);
  const dip = c.createLinearGradient(X(415), 0, X(485), 0);
  dip.addColorStop(0, '#0d0a1e00');
  dip.addColorStop(0.5, `rgba(13,10,30,${0.9 * d})`);
  dip.addColorStop(1, '#0d0a1e00');
  c.fillStyle = dip;
  c.fillRect(X(415), y0, X(485) - X(415), y1 - y0);
  for (const nm of [400, 450, 500, 550, 600, 650, 700]) lab(nm + ' nm', X(nm), y1 + 36, ease(t, 0.2, 1), 18, nm === 450 ? ink : muted, 'center');
  arrow(X(450), y0 - 70, X(450), y0 - 10, `rgba(255,244,234,${d})`, 3);
  lab('a dip at 450 nm = irradiated salt', X(450) - 20, y0 - 84, d, 24, ink, 'left', 'title');
  lab('Hubble · 2019 · Samantha Trumbo and Mike Brown', 104, 590, ease(t, 0.3, 1.2), 22, ink);
  lab('the matching fingerprint in Tara Regio’s light', 104, 636, ease(t, 0.8, 1.7), 20, muted);
}
function saltCrystal(t: number, g: number) {
  night(g, 0.3, 80, 159);
  tag();
  const cx = 880,
    cy = 360,
    s = 120,
    yaw = g * 0.35,
    pitch = 0.45;
  const pts: [number, number, number, number][] = [];
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (let k = -1; k <= 1; k++) {
        let x = i,
          y = j,
          z = k;
        [x, z] = [x * Math.cos(yaw) - z * Math.sin(yaw), x * Math.sin(yaw) + z * Math.cos(yaw)];
        [y, z] = [y * Math.cos(pitch) - z * Math.sin(pitch), y * Math.sin(pitch) + z * Math.cos(pitch)];
        pts.push([x, y, z, (i + j + k + 3) % 2]);
      }
  const P2 = (p: [number, number, number, number]) => {
    const f = 3.2 / (3.2 + p[2]);
    return [cx + p[0] * s * f, cy + p[1] * s * f, f] as [number, number, number];
  };
  c.globalAlpha = ease(t, 0, 0.8);
  pts.forEach((a, i) =>
    pts.forEach((b, j) => {
      if (j <= i) return;
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (Math.abs(d - 1) < 0.01) {
        const [ax, ay] = P2(a),
          [bx, by] = P2(b);
        line([[ax, ay], [bx, by]], '#c9b6ff50', 3);
      }
    }),
  );
  [...pts].sort((a, b) => b[2] - a[2]).forEach((p) => {
    const [x, y, f] = P2(p);
    if (p[3]) sphere(x, y, 30 * f, ['#ffe1cf', coral, '#9a3a5a', '#2a1428']);
    else sphere(x, y, 19 * f, ['#ffffff', '#c9b6ff', '#6d5fc4', '#1a1630']);
  });
  c.globalAlpha = 1;
  lab('Tara Regio holds', 104, 250, ease(t, 0.1, 0.9), 28, ink, 'left', 'title');
  lab('sodium chloride', 104, 306, ease(t, 0.3, 1.1), 40, ink, 'left', 'title');
  lab('Na', 104, 400, ease(t, 0.6, 1.4), 22, muted);
  lab('Cl', 104, 436, ease(t, 0.6, 1.4), 22, coral);
  lab('the main ingredient of sea salt on Earth', 104, 636, on(t, 'the main ingredient', 1), 22, ink);
}

// ── 18 ────────────────────────────────────────────────────────────────────
const webbSpacePhoto = photo('webbSpace', 0.5, 0.5, '2023: Webb maps frozen carbon dioxide', 'Webb after separating from its rocket · Arianespace, ESA, NASA, CSA, CNES', 1.04, 0.025);
function webbCO2(t: number, g: number) {
  dark();
  framed(P.webbEuropa, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.01 * t, 0.654, 0.49);
  lab('Webb’s view', 330, 560, ease(t, 0.1, 0.8), 18, muted, 'center', 'caps');
  const o = { lon: lonFacing(75), tilt: -0.1 },
    x = 900,
    y = 330,
    R = 210;
  eGlobe(x, y, R, o);
  const [px, py] = ePoint(x, y, R, o, -10, 75);
  const k = on(t, 'it was concentrated', 1.2);
  lensGlow(px, py, 120 * (0.4 + 0.6 * k), '#e9e6ff', 0.4 + 0.5 * k);
  for (let i = 0; i < 26; i++) {
    const a = hash(i) * tau,
      rr = 70 * Math.sqrt(hash(i + 9)) * (0.3 + 0.7 * k);
    dot(px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.8, 2.5, '#fff4ea');
  }
  lab('CO₂ concentrated in Tara Regio', x, 590, k, 24, ink, 'center', 'title');
  lab('map: schematic', x, 626, k, 18, muted, 'center', 'caps');
  lab('not spread evenly', 104, 150, ease(t, 0.2, 1), 24, ink, 'left', 'title');
  caption(t, '', 'NASA, ESA, CSA, G. Villanueva, S. Trumbo, A. Pagan · CC BY 4.0');
}
function co2Mol(x: number, y: number, s: number, a: number) {
  c.globalAlpha = a;
  sphere(x - 26 * s, y, 15 * s, ['#ffe1cf', coral, '#9a3a5a', '#2a1428']);
  sphere(x + 26 * s, y, 15 * s, ['#ffe1cf', coral, '#9a3a5a', '#2a1428']);
  sphere(x, y, 17 * s, ['#ffffff', '#b9b0d0', '#4b4470', '#120f26']);
  c.globalAlpha = 1;
}
function co2Rise(t: number, g: number) {
  night(g, 0.25, 60, 163);
  tag();
  const top = 200,
    bot = 470,
    cx = 800;
  c.fillStyle = grad(0, top, 0, bot - top, ['#cfc6ee', '#a99ee0', '#7d72c0']);
  c.fillRect(104, top, W - 208, bot - top);
  c.fillStyle = grad(0, bot, 0, 180, ['#6d7fe0', '#141a52']);
  c.fillRect(104, bot, W - 208, 180);
  // channel to the young patch
  c.fillStyle = '#3b4fb0';
  c.beginPath();
  c.moveTo(cx - 30, top);
  c.lineTo(cx + 30, top);
  c.lineTo(cx + 60, bot);
  c.lineTo(cx - 60, bot);
  c.fill();
  lensGlow(cx, top, 160, yellow, 0.45);
  lab('Tara Regio', cx, top - 24, 1 - on(t, 'later', 0.6), 22, ink, 'center');
  for (let i = 0; i < 9; i++) {
    const u = (hash(i) + g * 0.12) % 1;
    const y = mix(bot + 110, top + 10, u),
      x = cx + 30 * Math.sin(u * 8 + i) * (y > bot ? 2 : 1);
    co2Mol(x, y, 0.8, Math.min(1, (1 - u) * 4) * ease(t, 0.2, 1));
  }
  // "the ice there is still changing": the patch's surface shimmers between two states
  const ch = on(t, 'later webb', 1);
  if (ch > 0) {
    for (const [i, yr] of [[0, '2023'], [1, '2025']] as [number, string][]) {
      const x = 760 + i * 110,
        y = 116,
        sh = 0.5 + 0.5 * Math.sin(g * 2 + i * 2);
      c.globalAlpha = ch;
      c.fillStyle = grad(x - 40, y - 30, 80, 60, i ? ['#fff1c8', '#c9b6ff'] : ['#c9b6ff', '#6d5fc4']);
      c.fillRect(x - 40, y - 30, 80, 60);
      c.fillStyle = `rgba(255,244,234,${0.3 * sh})`;
      c.fillRect(x - 40, y - 30, 80 * sh, 60);
      c.globalAlpha = 1;
      lab(yr, x, y + 54, ch, 18, muted, 'center');
    }
    arrow(806, 116, 824, 116, `rgba(255,244,234,${ch})`, 3);
  }
  lab('likely from inside, probably the ocean', 104, 590, on(t, 'likely came from', 1), 26, ink, 'left', 'title');
  lab('arrived recently · how it got up intact: still uncertain', 104, 636, on(t, 'and arrived recently', 1), 22, ink);
  lab('later Webb looks: the ice there is still changing', 104, 156, on(t, 'later', 1), 22, ink);
}
function clueStack(t: number, g: number) {
  // Three clues stacked over the real Tara Regio picture, each layer outlined from the start.
  night(g, 0.2, 40, 167);
  framed(P.taraGal, 250, 420, 380, 340, 1.0 + 0.01 * t, 0.27, 0.5);
  {
    const [rx, ry] = framedPoint(P.taraGal, 250, 420, 380, 340, 1.0 + 0.01 * t, 0.27, 0.5, 0.282, 0.49);
    ringAt(rx, ry, 52, ease(t, 0.2, 1.2));
  }
  tag('layers: schematic');
  const layers: [string, string, string[]][] = [
    ['broken terrain', 'broken terrain', ['#fff4ea', '#c9b6ff', '#6d5fc4']],
    ['ocean salt', 'ocean salt', ['#fff1c8', yellow, '#a07a3a']],
    ['carbon', 'and carbon', ['#e9e6ff', '#8a80a8', '#3a3450']],
  ];
  layers.forEach(([name, p, cols], i) => {
    const a = i === 0 ? Math.max(ease(t, 0, 0.6), on(t, p, 0.8)) : on(t, p, 0.8);
    const y = 470 - i * 110 - 30 * (1 - a),
      cx = 770;
    c.save();
    c.beginPath();
    c.moveTo(cx - 240, y);
    c.lineTo(cx, y - 70);
    c.lineTo(cx + 240, y);
    c.lineTo(cx, y + 70);
    c.closePath();
    c.globalAlpha = 0.35 * ease(t, 0, 0.8);
    c.setLineDash([8, 8]);
    c.strokeStyle = '#e9e6ff';
    c.lineWidth = 2;
    c.stroke();
    c.setLineDash([]);
    c.globalAlpha = a;
    c.fillStyle = grad(cx - 240, y - 70, 480, 140, cols);
    c.fill();
    c.strokeStyle = '#0d0a1e';
    c.lineWidth = 3;
    c.stroke();
    c.restore();
    lab(name, cx + 262, y + 8, a, 24, ink, 'left', 'title');
  });
  lab('One patch of ice', 104, 200, ease(t, 0.1, 0.9), 30, ink, 'left', 'title');
  lab('three clues stacked', 104, 246, on(t, 'three clues', 1), 24, muted);
  lab('Tara Regio (ringed) · Galileo · NASA/JPL/University of Arizona', 104, 636, ease(t, 0.4, 1.2), 18, muted);
}

// ── 19 ────────────────────────────────────────────────────────────────────
function threeNeeds(t: number, g: number) {
  night(g, 0.3, 90, 171);
  tag();
  const items: [string, number, string][] = [
    ['liquid water', 300, 'liquid water'],
    ['the right chemistry', 640, 'the right chemistry'],
    ['energy', 980, 'and a source'],
  ];
  const checks = [on(t, 'europa may have', 1), on(t, 'salt and carbon hint', 1), on(t, 'tides supply heat', 1)];
  items.forEach(([name, x, p], i) => {
    const a = i === 0 ? Math.max(ease(t, 0, 0.6), on(t, p, 0.6)) : on(t, p, 0.6),
      y = 330;
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha = a;
    lensGlow(x, y, 200, i === 2 ? '#f0878f' : '#9fb4ff', 0.35 + 0.35 * checks[i]);
    c.fillStyle = '#0d0a1ed0';
    c.beginPath();
    c.arc(x, y, 130, 0, tau);
    c.fill();
    c.strokeStyle = checks[i] > 0.5 ? '#fff4ea' : '#c9b6ff80';
    c.lineWidth = 5;
    c.stroke();
    if (i === 0) {
      c.fillStyle = grad(x - 50, y - 80, 100, 160, water);
      c.beginPath();
      c.moveTo(x, y - 80);
      c.bezierCurveTo(x + 30, y - 30, x + 60, y + 10, x + 50, y + 40);
      c.arc(x, y + 30, 52, 0.2, Math.PI - 0.2);
      c.bezierCurveTo(x - 60, y + 10, x - 30, y - 30, x, y - 80);
      c.fill();
    } else if (i === 1) {
      sphere(x - 40, y + 20, 34, ['#ffe1cf', coral, '#9a3a5a', '#2a1428']);
      sphere(x + 44, y + 16, 28, ['#ffffff', '#c9b6ff', '#6d5fc4', '#1a1630']);
      sphere(x, y - 40, 30, ['#fff1c8', yellow, '#a07a3a', '#2a1a10']);
    } else {
      c.fillStyle = grad(x - 40, y - 80, 80, 160, ['#fff4ea', '#ffd9c9', coral]);
      c.beginPath();
      c.moveTo(x + 10, y - 85);
      c.lineTo(x - 45, y + 10);
      c.lineTo(x - 5, y + 10);
      c.lineTo(x - 20, y + 85);
      c.lineTo(x + 45, y - 15);
      c.lineTo(x + 5, y - 15);
      c.closePath();
      c.fill();
    }
    c.restore();
    lab(name, x, 520, a, 26, ink, 'center', 'title');
    const why = ['', 'salt and carbon', 'tides supply heat'][i];
    lab(checks[i] > 0.1 ? '✓ ' + (why || 'Europa may have it') : '', x, 560, checks[i], 20, muted, 'center');
  });
  lab('Life as we know it needs three things', 640, 130, ease(t, 0.1, 1), 28, ink, 'center', 'title');
}
function oxidants(t: number, g: number) {
  night(g, 0.3, 80, 173);
  tag();
  const top = 300,
    bot = 520;
  c.fillStyle = grad(0, top, 0, bot - top, ['#ffffff', '#cfc8f5', '#8f86d0']);
  c.fillRect(104, top, W - 208, bot - top);
  c.fillStyle = grad(0, bot, 0, 180, ['#6d7fe0', '#141a52']);
  c.fillRect(104, bot, W - 208, 180);
  for (let i = 0; i < 40; i++) {
    const u = (hash(i) + g * 0.5) % 1,
      x0 = 104 + hash(i + 3) * (W - 208);
    dot(x0 - 220 * (1 - u), top - 200 * (1 - u), 3, '#f0878f');
  }
  const down = on(t, 'and if they are carried', 3);
  for (let i = 0; i < 12; i++) {
    const x = 180 + i * 85,
      y = mix(top - 6, bot + 40, clamp(down * 1.2 - hash(i) * 0.3)) + 4 * Math.sin(g * 2 + i);
    const a = ease(t, 0.3 + 0.08 * i, 0.8 + 0.08 * i);
    c.globalAlpha = a;
    sphere(x - 12, y, 12, ['#ffe1cf', coral, '#9a3a5a', '#2a1428']);
    sphere(x + 12, y, 12, ['#ffe1cf', coral, '#9a3a5a', '#2a1428']);
    c.globalAlpha = 1;
  }
  lab('radiation from Jupiter’s belts', 104, 150, ease(t, 0.1, 0.9), 22, coral);
  lab('makes oxygen and other reactive molecules at the surface', 104, 186, ease(t, 0.4, 1.3), 20, ink);
  lab('carried down through the ice — to the ocean?', 104, 636, down, 22, ink);
}
function junoOxygen(t: number, g: number) {
  dark();
  framed(P.junoBjorn, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.02 * t, 0.5, 0.48);
  c.fillStyle = grad(0, H - 260, 0, 260, ['#0d0a1e00', '#0d0a1ed8']);
  c.fillRect(-40, H - 260, W + 80, 300);
  const k = on(t, 'about 1000', 1);
  lab('Juno measured it in 2022 · published 2024', 104, 150, ease(t, 0.2, 1.1), 22, ink);
  lab('≈ 1,000 tonnes a day', 104, 590, k, 36, ink, 'left', 'title');
  lab('at the low end of earlier estimates · JunoCam image: Björn Jónsson, CC BY 3.0 · NASA/JPL-Caltech/SwRI/MSSS', 104, 636, on(t, 'at the low end', 1), 18, muted);
  void g;
}
function seafloor(t: number, g: number) {
  night(g, 0.2, 40, 179);
  tag();
  c.fillStyle = grad(0, 0, 0, H, ['#3b4fb0', '#1a1f60', '#0d0f30']);
  c.fillRect(-40, -40, W + 80, H + 80);
  c.fillStyle = grad(0, 0, 0, 70, ['#ffffff', '#b9b0e8']);
  c.fillRect(-40, -40, W + 80, 110);
  c.fillStyle = grad(0, 520, 0, 200, ['#7a4a4a', '#2a1428']);
  c.beginPath();
  c.moveTo(-40, H + 40);
  for (let x = -40; x <= W + 40; x += 20) c.lineTo(x, 540 + 20 * Math.sin(x * 0.01) + 14 * hash(x));
  c.lineTo(W + 40, H + 40);
  c.fill();
  for (const vx of [300, 620, 960]) {
    c.fillStyle = grad(vx - 30, 470, 60, 80, ['#9a5a52', '#3a1f30']);
    c.beginPath();
    c.moveTo(vx - 40, 560);
    c.lineTo(vx - 12, 470);
    c.lineTo(vx + 12, 470);
    c.lineTo(vx + 40, 560);
    c.fill();
    for (let i = 0; i < 26; i++) {
      const u = (hash(i + vx) + g * 0.25) % 1;
      c.globalAlpha = (1 - u) * 0.7;
      lensGlow(vx + 30 * Math.sin(u * 6 + i) * u, 470 - 260 * u, 20 + 30 * u, '#f0878f', 0.5);
      c.globalAlpha = 1;
    }
  }
  lab('warm water circulating through the rocky sea floor?', 104, 160, ease(t, 0.2, 1.1), 24, ink);
  lab('None of this is life.', 640, 320, on(t, 'none of this', 1), 36, ink, 'center', 'title');
  lab('A potentially habitable address.', 640, 380, on(t, 'it is a potentially', 1), 36, ink, 'center', 'title');
}

// ── 20 · payoff ───────────────────────────────────────────────────────────
function junoStripPhoto(t: number, g: number) {
  // Full-bleed, panning along Juno's long strip.
  dark();
  framed(P.junoStrip, W / 2, H / 2, W + 80, H + 80, 1.0, mix(0.15, 0.85, ease(t, 0, 8)), 0.5);
  scrim(240);
  caption(t, '29 September 2022 · 352 km above Europa', 'Juno’s first close image · NASA/JPL-Caltech/SwRI/MSSS', 0.3);
  void g;
}
const junoGillPhoto = photo('junoGill', 0.45, 0.42, 'The closest look since Galileo’s flip test', 'JunoCam · processing Kevin M. Gill, CC BY 3.0 · NASA/JPL-Caltech/SwRI/MSSS', 1.04, 0.025);
const junoClosePhoto = photo('junoClose', 0.5, 0.5, 'Filling gaps Galileo never saw sharply', 'JunoCam · processing Paul Schenk, CC BY 3.0 · NASA/JPL-Caltech/SwRI/MSSS', 1.03, 0.02);
const sruPhoto = photo('sru', 0.5, 0.5, 'Everything older than ≈ 90 million years: erased', 'Juno’s star-tracker camera, 29 Sep 2022 · NASA/JPL-Caltech/SwRI', 1.25, 0.02, (t) => {
  // Terrain age as a drawn beat: 90 million years on a 4.5-billion-year bar.
  const k = on(t, 'older than about', 1),
    x0 = 104,
    x1 = 704,
    y = 150;
  if (k <= 0) return;
  c.save();
  c.globalAlpha = k * capA();
  c.fillStyle = '#0d0a1ec0';
  c.fillRect(x0 - 16, y - 46, x1 - x0 + 32, 110);
  c.fillStyle = '#4b3f9a';
  c.fillRect(x0, y, x1 - x0, 16);
  c.fillStyle = coral;
  c.fillRect(x1 - (x1 - x0) * (0.09 / 4.5), y - 6, Math.max(4, (x1 - x0) * (0.09 / 4.5)), 28);
  c.restore();
  lab('Europa’s age: 4.5 billion years', x0, y - 16, k, 18, muted);
  lab('surface: under 90 million', x1, y + 46, k, 18, coral, 'right');
});
const junoCresPhoto = photo('surface', 0.5, 0.45, 'A freshly resurfaced face', 'Europa · Galileo · NASA/JPL-Caltech/SETI Institute', 1.04, 0.02);

// ── 21 ────────────────────────────────────────────────────────────────────
function iceColumn(top: number, bot: number) {
  c.fillStyle = grad(0, top, 0, bot - top, ['#b9addb', '#9a8fd0', '#7d72c0', '#5c4678']);
  c.fillRect(104, top, W - 208, bot - top);
  c.fillStyle = grad(0, bot, 0, 140, ['#6d7fe0', '#141a52']);
  c.fillRect(104, bot, W - 208, 160);
}
function mwr(t: number, g: number) {
  night(g, 0.25, 60, 183);
  tag();
  iceColumn(260, 600);
  craft('juno', 640, 150, 0.55, 0.02 * Math.sin(g));
  lab('Juno', 760, 120, ease(t, 0.2, 1), 20, ink);
  const k = on(t, 'listened to the', 1);
  [330, 420, 520].forEach((d, i) => {
    c.globalAlpha = k;
    line(Array.from({ length: 80 }, (_, j) => {
      const u = j / 79,
        y = mix(d, 170, u);
      return [480 + i * 160 + 10 * Math.sin(u * 30 - g * 6), y] as [number, number];
    }), ['#fff4ea', '#ffd9c9', '#f0878f'][i], 3);
    c.globalAlpha = 1;
    lensGlow(480 + i * 160, d, 50, ['#c9b6ff', '#ffd9c9', '#f0878f'][i], 0.6 * k);
  });
  lab('microwave radiometer', 104, 112, ease(t, 0.2, 1), 22, ink, 'left', 'caps');
  lab('listening to the warmth of the ice at different depths', 104, 636, k, 22, ink);
}
function shell29(t: number, g: number) {
  night(g, 0.25, 60, 187);
  tag('schematic (to scale)');
  const x = 400,
    w = 520,
    top = 150,
    k = 10.5;
  const Y = (km: number) => top + km * k;
  const said = cue('about 29 kilometres'),
    grow = ease(t, 0, Math.max(0.6, said + 0.2));
  c.fillStyle = grad(0, top, 0, Y(45) - top, ['#141a52', '#0d0f30']);
  c.fillRect(x, top, w, Y(45) - top);
  c.fillStyle = grad(0, top, 0, Y(29) - top, ['#ffffff', '#d9d4ff', '#8f86d0']);
  c.fillRect(x, top, w, (Y(29) - top) * grow);
  for (let km = 0; km <= 40; km += 10) {
    line([[x - 18, Y(km)], [x - 4, Y(km)]], '#c9b9dd99', 2);
    lab(km + ' km', x - 26, Y(km) + 6, 1, 18, muted, 'right');
  }
  const e = on(t, 'give or take', 1);
  if (e > 0) {
    c.globalAlpha = e;
    line([[x + w + 40, Y(19)], [x + w + 40, Y(39)]], '#fff4ea', 3);
    line([[x + w + 28, Y(19)], [x + w + 52, Y(19)]], '#fff4ea', 3);
    line([[x + w + 28, Y(39)], [x + w + 52, Y(39)]], '#fff4ea', 3);
    c.globalAlpha = 1;
    lab('± 10 km', x + w + 64, Y(29) + 40, e, 22, ink);
  }
  // lime only while "kilometres" is being said
  // cue() returns a large sentinel for a phrase that is not in the take: take the spelling that is.
  const km = Math.min(cue('kilometers'), cue('kilometres'));
  const n = on(t, 'about 29 kilometres', 0.6),
    spoken = n * (1 - ease(t, km + 0.42, km + 0.52));
  lab('29 km', x + w + 64, Y(29) + 6, spoken, 44, lime, 'left', 'title');
  lab('29 km', x + w + 64, Y(29) + 6, n - spoken, 44, ink, 'left', 'title');
  iceLab('cold, rigid outer shell', x + w / 2, Y(14), ease(t, 0.2, 1) * on(t, 'the cold', 1), 22);
  lab('in the region Juno studied', 104, 104, ease(t, 0.2, 1), 22, muted);
}
function convect(t: number, g: number) {
  night(g, 0.25, 60, 191);
  tag();
  const top = 160,
    lid = 330,
    bot = 560;
  c.fillStyle = grad(0, top, 0, lid - top, ['#ffffff', '#d9d4ff']);
  c.fillRect(104, top, W - 208, lid - top);
  c.fillStyle = grad(0, lid, 0, bot - lid, ['#b9a8e0', '#d08a9a', '#c46d65']);
  c.fillRect(104, lid, W - 208, bot - lid);
  c.fillStyle = grad(0, bot, 0, 120, ['#6d7fe0', '#141a52']);
  c.fillRect(104, bot, W - 208, 140);
  const a = ease(t, 0.3, 1.3);
  for (let k = 0; k < 4; k++) {
    const cx = 250 + k * 260,
      cy = (lid + bot) / 2;
    for (let i = 0; i < 10; i++) {
      const ang = g * 0.6 * (k % 2 ? 1 : -1) + (i / 10) * tau;
      c.globalAlpha = a * 0.8;
      dot(cx + Math.cos(ang) * 100, cy + Math.sin(ang) * 80, 5, '#fff4ea');
      c.globalAlpha = 1;
    }
  }
  iceLab('rigid outer shell ≈ 29 km', 640, (top + lid) / 2 + 8, 1, 22);
  iceLab('warmer ice below, slowly churning?', 640, lid + 40, a, 22);
  lab('the whole shell: thicker still', 104, 636, on(t, 'the whole shell', 1), 26, ink, 'left', 'title');
}
function pores(t: number, g: number) {
  night(g, 0.25, 60, 193);
  tag();
  c.fillStyle = grad(0, 170, 0, 410, ['#c9c0ee', '#a99ee0', '#6d62b0']);
  c.fillRect(300, 170, 680, 410);
  c.save();
  c.beginPath();
  c.rect(300, 170, 680, 410);
  c.clip();
  // ice grain: faceted crystals, lighter near the top
  for (let i = 0; i < 60; i++) {
    const x = 300 + hash(i + 700) * 680,
      y = 170 + hash(i + 800) * 410,
      r = 30 + 40 * hash(i + 900),
      n = 5 + Math.floor(hash(i + 950) * 3);
    c.beginPath();
    for (let k = 0; k < n; k++) {
      const a = (k / n) * tau + hash(i * 7 + k),
        rr = r * (0.7 + 0.3 * hash(i * 11 + k));
      k ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7);
    }
    c.closePath();
    c.fillStyle = `rgba(${hash(i + 990) > 0.5 ? '255,244,234' : '61,52,128'},${0.06 + 0.06 * hash(i + 1000)})`;
    c.fill();
    c.strokeStyle = 'rgba(255,244,234,0.10)';
    c.lineWidth = 1;
    c.stroke();
  }
  // the radiometer's signal scattering off the voids (pulses come down from above)
  for (let k = 0; k < 3; k++) {
    const q = (g * 0.35 + k / 3) % 1,
      y = mix(170, 600, q);
    c.fillStyle = `rgba(255,244,234,${0.18 * (1 - q)})`;
    c.fillRect(300, y - 6, 680, 12);
  }
  for (let i = 0; i < 90; i++) {
    const x = 310 + hash(i) * 660 + 6 * Math.sin(g * 0.4 + i),
      y = 182 + hash(i + 90) * 388,
      r = (4 + 12 * hash(i + 180)) * (1 + 0.08 * Math.sin(g * 1.3 + i)),
      hit = Math.max(0, 1 - Math.abs(((g * 0.35 + 0.0) % 1) * 430 + 170 - y) / 30);
    // a void: dark core, lit lower rim (light from above), soft halo in the ice
    c.save();
    c.translate(x, y);
    c.rotate(hash(i + 3) * 3);
    c.scale(1, 0.62);
    const vg = c.createRadialGradient(0, -r * 0.25, r * 0.1, 0, 0, r * 1.25);
    vg.addColorStop(0, '#120f30');
    vg.addColorStop(0.62, '#3a2f7a');
    vg.addColorStop(0.82, '#e9e6ff');
    vg.addColorStop(1, '#e9e6ff00');
    c.fillStyle = vg;
    c.beginPath();
    c.arc(0, 0, r * 1.25, 0, tau);
    c.fill();
    c.restore();
    if (hit > 0) lensGlow(x, y, 14 + r, '#fff4ea', 0.5 * hit);
  }
  for (let i = 0; i < 14; i++) {
    let x = 310 + hash(i + 400) * 660,
      y = 182 + hash(i + 500) * 360;
    const pts: [number, number][] = [[x, y]];
    for (let j = 0; j < 8; j++) {
      x += (hash(i * 20 + j) - 0.5) * 50;
      y += (hash(i * 30 + j) - 0.3) * 40;
      pts.push([x, y]);
    }
    line(pts, '#2a2160d0', 2.5);
  }
  c.restore();
  const a = ease(t, 0.3, 1.2);
  line([[1010, 170], [1010, 580]], `rgba(255,244,234,${a})`, 3);
  lab('down', 1030, 330, on(t, 'reaching down', 1), 20, ink);
  lab('hundreds', 1030, 358, on(t, 'reaching down', 1), 20, ink);
  lab('of metres', 1030, 386, on(t, 'reaching down', 1), 20, ink);
  line([[320, 610], [380, 610]], `rgba(255,244,234,${a})`, 3);
  lab('a few cm', 390, 618, a, 18, muted);
  lab('what look like tiny cracks and pores', 104, 112, ease(t, 0.1, 0.9), 24, ink);
}

function stillMore(t: number, g: number) {
  // ch21 r3: a worked example instead of a lower bound. Juno measured the shell in one region, not the
  // ocean's depth. Thin case: 29–39 km of ice over a 60 km ocean ≈ 1.26× Earth's oceans; 100 km ≈ 2×.
  dark();
  framed(P.junoClose, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.012 * t, 0.5, 0.5);
  c.fillStyle = '#0d0a1e9c';
  c.fillRect(-40, -40, W + 80, H + 80);
  scrim(220);
  tag('volumes to scale');
  const r0 = 110;
  const a = ease(t, 0.1, 0.9),
    b = on(t, 'more water than', 1),
    d = on(t, 'all of earths', 1);
  c.globalAlpha = a;
  lensGlow(360, 360, r0 * 2, '#9fb4ff', 0.35);
  sphere(360, 360, r0, water);
  c.globalAlpha = 1;
  lab('all of Earth’s oceans', 360, 360 + r0 + 46, a, 22, ink, 'center');
  const rMin = r0 * Math.cbrt(1.26),
    rTwo = r0 * Math.cbrt(2.07);
  if (b > 0) {
    c.globalAlpha = d * 0.8;
    c.setLineDash([8, 8]);
    c.beginPath();
    c.arc(860, 360, rTwo, 0, tau);
    c.strokeStyle = '#c9b6ff';
    c.lineWidth = 2.5;
    c.stroke();
    c.setLineDash([]);
    c.globalAlpha = b;
    lensGlow(860, 360, rMin * 2, '#9fb4ff', 0.4);
    sphere(860, 360, rMin, water);
    c.globalAlpha = 1;
  }
  lab('ocean only 60 km deep: ≈ 1.26×', 860, 360 + rTwo + 40, b, 22, ink, 'center');
  lab('dashed: 100 km deep ≈ 2×', 860, 360 - rTwo - 24, d, 20, ink, 'center');
  lab('Even then: most likely more water than Earth', 104, 112, ease(t, 0.1, 0.9), 26, ink, 'left', 'title');
  lab('assumes 29–39 km of ice · Juno measured the shell in one region, not the ocean’s depth', 104, 600, d, 20, ink);
  lab('JunoCam, 2022 · processing Paul Schenk, CC BY 3.0 · NASA/JPL-Caltech/SwRI/MSSS', 104, 636, ease(t, 0.4, 1.2), 18, muted);
}

// ── 22 ────────────────────────────────────────────────────────────────────
function caseChain(t: number, g: number) {
  dark();
  tag();
  // each clue brings its own real picture behind the chain (each image used at most twice in the film)
  const bgs: [string, string, number, number][] = [
    ['', 'agenor', 0.5, 0.5],
    ['tides that supply', 'junoNight', 0.5, 0.4],
    ['a magnetic field that', 'deploy', 0.5, 0.5],
    ['salt and carbon', 'webbSpace', 0.5, 0.5],
    ['and one link that', 'hubble', 0.5, 0.5],
  ];
  bgs.forEach(([p, key, fx, fy], i) => {
    const a = i === 0 ? 1 : on(t, p, 0.8);
    if (a <= 0.01) return;
    c.save();
    c.globalAlpha = a;
    framed(P[key], W / 2, H / 2, W + 80, H + 80, 1.08 + 0.01 * t, fx, fy);
    c.restore();
  });
  c.fillStyle = '#0d0a1e70';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.fillStyle = grad(0, 200, 0, 280, ['#0d0a1e00', '#0d0a1eb0', '#0d0a1e00']);
  c.fillRect(-40, 200, W + 80, 280);
  const L: Link[] = [
    { name: 'young, broken surface', a: on(t, 'a surface that is', 0.8) },
    { name: 'tides → heat', a: on(t, 'tides that supply', 0.8) },
    { name: 'magnetic flip', a: on(t, 'a magnetic field that', 0.8), glow: on(t, 'as a salty ocean', 1) },
    { name: 'salt + carbon', a: on(t, 'salt and carbon', 0.8) },
    { name: 'plumes', a: on(t, 'and one link that', 0.8), crack: 0.55 * on(t, 'the plumes', 1.2) },
  ];
  chain(L, 640, 330, 830, g);
  lab('So here is the case', 640, 150, ease(t, 0.1, 0.9), 32, ink, 'center', 'title');
}
function junoBjornPayoff(t: number, g: number) {
  dark();
  framed(P.junoBjorn, W / 2, H / 2, W + 80, H + 80, 1.12 + 0.025 * t, 0.42, 0.42);
  c.fillStyle = grad(0, H - 260, 0, 260, ['#0d0a1e00', '#0d0a1ed8']);
  c.fillRect(-40, H - 260, W + 80, 300);
  lab('very likely more liquid water than every sea on Earth', 104, 560, on(t, 'there is very likely', 1), 26, ink);
  lab('sealed under ice that may be close to 30 km thick', 104, 600, on(t, 'sealed under ice', 1), 22, muted);
  lab('JunoCam · NASA/JPL-Caltech/SwRI/MSSS · image processing Björn Jónsson (CC BY 3.0)', 104, 640, ease(t, 0.4, 1.3), 18, muted);
  void g;
}

// ── 23 ────────────────────────────────────────────────────────────────────
const clipperRoomPhoto = photo('clipperRoom', 0.5, 0.4, 'NASA’s largest planetary spacecraft', 'Europa Clipper at JPL, 19 Jan 2024 · NASA/JPL-Caltech', 1.04, 0.02);
const launchHPhoto = photo('launchH', 0.55, 0.42, '14 October 2024 · Falcon Heavy', 'Europa Clipper launch, Kennedy Space Center · NASA', 1.04, 0.025);
function clipperSpan(t: number, g: number) {
  night(g, 0.3, 120, 197);
  tag();
  const open = ease(t, 0.1, 2.2),
    cx = 640,
    cy = 330,
    half = mix(70, 495, open);
  lensGlow(cx, cy, 500, '#6d5fc4', 0.3);
  for (const s of [-1, 1]) {
    const x0 = cx + s * 40,
      x1 = cx + s * half;
    c.fillStyle = grad(Math.min(x0, x1), cy - 40, Math.abs(x1 - x0), 80, ['#4b3f9a', '#2a2160', '#6d5fc4']);
    c.fillRect(Math.min(x0, x1), cy - 38, Math.abs(x1 - x0), 76);
    for (let k = 1; k < 10; k++) {
      const xx = mix(x0, x1, k / 10);
      line([[xx, cy - 38], [xx, cy + 38]], '#c9b6ff50', 1.5);
    }
  }
  c.fillStyle = grad(cx - 40, cy - 90, 80, 180, ['#fff4ea', '#c9b6ff', '#6d5fc4']);
  c.fillRect(cx - 40, cy - 90, 80, 160);
  const a = ease(t, 1.6, 2.6);
  line([[cx - 495, 470], [cx + 495, 470]], `rgba(255,244,234,${a})`, 3);
  line([[cx - 495, 458], [cx - 495, 482]], `rgba(255,244,234,${a})`, 3);
  line([[cx + 495, 458], [cx + 495, 482]], `rgba(255,244,234,${a})`, 3);
  lab('≈ 30 m', cx, 520, Math.max(a * 0.4, on(t, 'spans about', 0.8)), 34, ink, 'center', 'title');
  // a person for scale: 1.8 m at 33 px per metre
  c.globalAlpha = a;
  sphere(cx + 560 - 50, 470 - 60 + 8, 7, ['#fff4ea', '#c9b6ff', '#6d5fc4', '#2a2160']);
  c.fillStyle = '#c9b6ff';
  c.fillRect(cx + 560 - 55, 470 - 52, 10, 50);
  c.globalAlpha = 1;
  lab('person', cx + 510, 500, a, 18, muted, 'center');
  lab('solar arrays open', 104, 150, ease(t, 0.2, 1), 22, muted, 'left', 'caps');
}
function cruise(t: number, g: number) {
  night(g, 0.25, 140, 199);
  tag('schematic, after NASA/JPL-Caltech');
  const cx = 700,
    cy = 330,
    sq = 0.62;
  const P2 = (r: number, a: number) => [cx + r * Math.cos(a), cy + r * sq * Math.sin(a)] as [number, number];
  for (const r of [120, 182, 560]) {
    c.beginPath();
    c.ellipse(cx, cy, r, r * sq, 0, 0, tau);
    c.strokeStyle = '#a99cf040';
    c.lineWidth = 2;
    c.stroke();
  }
  globe('sun', cx, cy, 24, { lon: g * 0.05 });
  const knots: [number, number][] = [P2(120, -0.15), P2(150, -1.6), P2(182, -2.4), P2(140, -1.2), P2(120, -0.75), P2(320, 0.7), P2(560, 2.25)];
  const path: [number, number][] = [];
  for (let i = 0; i < knots.length - 1; i++) {
    const p0 = knots[Math.max(0, i - 1)],
      p1 = knots[i],
      p2 = knots[i + 1],
      p3 = knots[Math.min(knots.length - 1, i + 2)];
    for (let k = 0; k < 20; k++) {
      const u = k / 20,
        u2 = u * u,
        u3 = u2 * u;
      path.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3)) as [number, number]);
    }
  }
  const k = ease(t, 0, 5.4),
    n = Math.max(2, Math.round((path.length - 1) * k));
  line(path.slice(0, n), '#f0878fd0', 3);
  craft('clipper', path[n - 1][0], path[n - 1][1], 0.28, 0);
  const pass = (i: number) => (n >= i * 20 ? 1 : 0);
  const nodes: [number, string, string][] = [
    [0, 'launch · 14 Oct 2024', 'left'],
    [2, 'Mars · 1 Mar 2025', 'right'],
    [4, 'Earth · 3 Dec 2026', 'left'],
    [6, 'Jupiter · April 2030', 'left'],
  ];
  nodes.forEach(([i, s, al]) => {
    const [x, y] = knots[i];
    const a = pass(i);
    dot(x, y, 7, '#fff4ea');
    lab(s, x + (al === 'left' ? 20 : -20) + (i === 0 ? 150 : 0), y + (i === 0 ? 24 : -18), a, 20, ink, al as CanvasTextAlign);
    if (i === 0) line([[x + 10, y + 4], [x + 164, y + 16]], `rgba(255,244,234,${0.5 * a})`, 1.5);
  });
  const m = pass(2);
  if (m) {
    const [mx, my] = knots[2];
    framed(P.marsIR, mx - 150, my + 150, 230, 230, 1.0, 0.5, 0.5);
    lab('Mars in infrared', mx - 150, my + 290, 1, 18, muted, 'center');
  }
}
function earthViews(t: number, g: number) {
  dark();
  const cr = on(t, 'this crescent', 1.2);
  framed(P.earthIR, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.015 * t, 0.5, 0.5);
  scrim(220);
  lab('Earth on approach, Dec 2026 · infrared', 104, 590, ease(t, 0.3, 1.2) * (1 - cr), 22, ink);
  lab('E-THEMIS · NASA/JPL-Caltech/ASU', 104, 636, ease(t, 0.5, 1.4) * (1 - cr), 18, muted);
  if (cr > 0) {
    // the raw star-tracker frame is only 320 × 180: shown near native size, not blown up
    c.fillStyle = `rgba(13,10,30,${0.75 * cr})`;
    c.fillRect(-40, -40, W + 80, H + 80);
    c.globalAlpha = cr;
    framed(P.earthIR, 330, 400, 400, 225, 1.0, 0.5, 0.5);
    framed(P.crescent, 950, 400, 400, 225, 1.0, 0.5, 0.5);
    c.globalAlpha = 1;
    arrow(560, 400, 720, 400, `rgba(255,244,234,${cr})`, 3);
    lab('Clipper’s path', 640, 380, cr, 18, muted, 'center');
    lab('coming in: infrared camera', 330, 546, cr, 18, ink, 'center');
    lab('going out: star tracker, near actual size', 950, 546, cr, 18, ink, 'center');
    lab('…and a crescent on the way out', 104, 200, cr, 28, ink, 'left', 'title');
    lab('the same Earth, before and after the flyby', 104, 240, cr, 20, muted);
    lab('NASA/JPL-Caltech · E-THEMIS: NASA/JPL-Caltech/ASU', 104, 636, cr, 18, muted);
  }
  void g;
}

// ── 24 ────────────────────────────────────────────────────────────────────
function arrival(t: number, g: number) {
  night(g, 0.3, 140, 203);
  tag();
  const cx = 640,
    cy = 350;
  const belt = on(t, 'where the radiation', 1.2);
  for (let i = 0; i < 260; i++) {
    const a = hash(i) * tau + g * (0.3 + 0.4 * hash(i + 1)),
      r = 230 + 240 * hash(i + 2) ** 1.5;
    c.globalAlpha = belt * (0.25 + 0.5 * hash(i + 4));
    dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.32 + (hash(i + 5) - 0.5) * 40, 2.2, i % 3 ? '#f0878f' : '#c9b6ff');
  }
  c.globalAlpha = 1;
  c.beginPath();
  c.ellipse(cx, cy, 380, 380 * 0.32, 0, 0, tau);
  c.strokeStyle = '#fff4ea40';
  c.lineWidth = 2;
  c.stroke();
  jup(cx, cy, 190, g);
  const ea = g * 0.25;
  eGlobe(cx + 380 * Math.cos(ea), cy + 380 * 0.32 * Math.sin(ea), 18, { glow: 0.6 });
  lab('April 2030: Clipper reaches Jupiter', 104, 150, ease(t, 0.1, 1), 28, ink, 'left', 'title');
  lab('it will not orbit Europa', 104, 590, on(t, 'it will not orbit', 1), 24, ink);
  lab('the radiation there is too intense', 104, 636, belt, 22, coral);
}
function petals(t: number, g: number) {
  night(g, 0.3, 100, 207);
  tag();
  const cx = 640,
    cy = 370,
    rE = 210;
  c.beginPath();
  c.arc(cx, cy, rE, 0, tau);
  c.strokeStyle = '#fff4ea50';
  c.lineWidth = 2;
  c.stroke();
  jup(cx, cy, 60, g);
  const said = cue('europa 49 times'),
    cnt = Math.round(49 * ease(t, 0.4, Math.max(1, said + 0.3)));
  for (let k = 0; k < cnt; k++) {
    const rot = k * 0.128 + 0.4,
      a = 340,
      b = 150,
      e = Math.sqrt(1 - (b * b) / (a * a));
    c.save();
    c.translate(cx, cy);
    c.rotate(rot);
    c.translate(a * e - 30, 0);
    c.beginPath();
    c.ellipse(0, 0, a, b, 0, 0, tau);
    c.strokeStyle = k === cnt - 1 ? '#f0878f' : 'rgba(240,135,143,0.22)';
    c.lineWidth = k === cnt - 1 ? 3 : 1.4;
    c.stroke();
    c.restore();
  }
  eGlobe(cx + rE * Math.cos(g * 0.2), cy + rE * Math.sin(g * 0.2), 20, { glow: 0.8 });
  lab(String(cnt), 104, 300, ease(t, 0.3, 1), 90, ink, 'left', 'title');
  lab('flybys of Europa', 104, 350, ease(t, 0.3, 1), 22, muted);
  // 25 km: a close-up inset of the pass over the ice, with the clearance drawn to scale
  const lo = on(t, 'as low as', 1);
  if (lo > 0) {
    const bx = 860,
      by = 470,
      bw = 320,
      bh = 150,
      km = bh / 60;
    c.save();
    c.globalAlpha = lo * capA();
    c.fillStyle = '#0d0a1ee0';
    c.fillRect(bx, by, bw, bh);
    c.fillStyle = grad(0, by + bh - 14, 0, 14, ['#c9c0ee', '#7d72c0']);
    c.fillRect(bx, by + bh - 14, bw, 14);
    c.strokeStyle = '#fff4ea60';
    c.strokeRect(bx, by, bw, bh);
    const cx2 = bx + bw * 0.55,
      cy2 = by + bh - 14 - 25 * km;
    line([[bx + 10, cy2 - 30], [cx2, cy2], [bx + bw - 10, cy2 - 30]], '#f0878f', 2);
    craft('clipper', cx2, cy2, 0.14, 0);
    line([[cx2 + 30, cy2], [cx2 + 30, by + bh - 14]], '#fff4ea', 2);
    c.restore();
    lab('25 km', cx2 + 40, by + bh - 30, lo, 20, ink);
    lab('closest pass, to scale', bx, by - 12, lo, 18, muted);
  }
  lab('as low as 25 km', 104, 636, lo, 28, ink, 'left', 'title');
}
function radarCut(t: number, g: number) {
  night(g, 0.25, 60, 211);
  tag();
  iceColumn(300, 560);
  c.globalAlpha = 0.9;
  c.fillStyle = grad(0, 400, 0, 40, ['#c9d4ff', '#6d7fe0']);
  c.beginPath();
  c.ellipse(420, 410, 120, 20, 0, 0, tau);
  c.fill();
  c.globalAlpha = 1;
  craft('clipper', 640, 150, 0.7, 0);
  for (let i = 0; i < 5; i++) {
    const u = (g * 0.5 + i / 5) % 1;
    c.beginPath();
    c.arc(640, 150, 60 + 480 * u, 0.5, Math.PI - 0.5);
    c.strokeStyle = `rgba(201,182,255,${(1 - u) * 0.7})`;
    c.lineWidth = 2.5;
    c.stroke();
  }
  const echo = ease(t, 1, 2);
  lensGlow(420, 410, 140, '#9fb4ff', 0.5 * echo * (0.6 + 0.4 * Math.sin(g * 4)));
  lensGlow(800, 560, 160, '#9fb4ff', 0.4 * echo * (0.6 + 0.4 * Math.sin(g * 4 + 1)));
  lab('ice-penetrating radar', 104, 150, ease(t, 0.2, 1), 22, ink, 'left', 'caps');
  lab('looking for water inside the ice', 104, 636, ease(t, 0.5, 1.4), 24, ink);
}
function flipAgain(t: number, g: number) {
  night(g, 0.3, 100, 213);
  tag();
  compass(400, 360, 210, Math.PI / 2 + Math.PI * (0.5 + 0.5 * Math.tanh(3 * Math.sin((g * tau) / 5))));
  const e = on(t, 'enough to estimate', 1);
  const rows: [string, number][] = [
    ['how deep?', 300],
    ['how salty?', 420],
  ];
  rows.forEach(([s, y], i) => {
    lab(s, 720, y, e, 30, ink, 'left', 'title');
    c.fillStyle = '#16122e';
    c.fillRect(720, y + 20, 400, 22);
    c.fillStyle = grad(720, 0, 400, 0, ['#4b3f9a', '#c9b6ff']);
    c.fillRect(720, y + 20, 400 * ease(t, cue('enough to estimate') + 0.4 * i, cue('enough to estimate') + 2 + 0.4 * i) * (0.5 + 0.15 * Math.sin(g * 3 + i)), 22);
  });
  lab('Galileo’s flip test — repeated with far more precision', 104, 636, ease(t, 0.2, 1.1), 22, ink);
}
function flyThrough(t: number, g: number) {
  night(g, 0.3, 140, 217);
  tag('artist’s impression');
  limb(540, 1500, 0.4 + 0.02 * g);
  plume(700, 544, 190, g, ease(t, 0, 0.8));
  const u = ease(t, 0.3, 3.5);
  craft('clipper', mix(-100, 1380, u), 400 - 30 * Math.sin(u * 3), 0.7, 0.03);
  lab('if a plume does exist: fly through it, and taste it', 104, 150, ease(t, 0.2, 1.1), 24, ink);
}

// ── 25 ────────────────────────────────────────────────────────────────────
function juicePhoto(t: number, g: number) {
  dark();
  framed(P.juiceEarth, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.012 * t, 0.55, 0.22);
  c.fillStyle = grad(0, 0, 640, 0, ['#0d0a1ee8', '#0d0a1e00']);
  c.fillRect(-40, -40, 680, H + 80);
  scrim(200);
  void g;
  lab('It will not be alone', 104, 200, ease(t, 0.1, 0.9), 30, ink, 'left', 'title');
  lab('ESA’s Juice · launched April 2023', 104, 250, on(t, 'europes juice', 1), 22, ink);
  lab('Earth, seen by Juice', 104, 330, on(t, 'in september this', 1), 26, ink, 'left', 'title');
  lab('28 Sep 2026 · Africa as it pulled away', 104, 368, on(t, 'photographed africa', 1), 20, muted);
  caption(t, '', 'ESA/Juice/JMC · CC BY-SA 3.0 IGO', 0.6);
}
function juiceTimeline(t: number, g: number) {
  dark();
  framed(P.jupiterCas, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.01 * t, 0.5, 0.45);
  c.fillStyle = '#0d0a1e9a';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.fillStyle = grad(0, 300, 0, 240, ['#0d0a1e00', '#0d0a1ea0', '#0d0a1e00']);
  c.fillRect(-40, 300, W + 80, 240);
  tag('timeline · over Cassini’s Jupiter');
  const x0 = 140,
    x1 = 1140,
    y = 420;
  const X = (yr: number) => mix(x0, x1, (yr - 2023) / 12);
  line([[x0, y], [x1, y]], '#c9b9dd99', 3);
  for (let yr = 2023; yr <= 2035; yr++) {
    line([[X(yr), y - 8], [X(yr), y + 8]], '#c9b9dd99', 2);
    if (yr % 2 === 1) lab(String(yr), X(yr), y + 40, 1, 18, muted, 'center');
  }
  const ev: [number, string, number][] = [
    [2023.3, 'launch', 1],
    [2026.75, 'Earth flyby', 1],
    [2031.55, 'Jupiter · July 2031', ease(t, 0.3, 1.2)],
    [2032.55, 'Europa ×2 · 2032', on(t, 'fly past europa', 1)],
    [2034.9, 'orbit Ganymede', on(t, 'settling into orbit', 1)],
  ];
  ev.forEach(([yr, s, a], i) => {
    dot(X(yr), y, 9, '#fff4ea');
    const yy = i % 2 ? y - 150 : y - 90;
    line([[X(yr), y - 12], [X(yr), yy + 26]], `rgba(201,185,221,${0.6 * a})`, 2);
    lab(s, X(yr), yy, a, 20, ink, 'center');
  });
  const u = ease(t, 0, 7.5);
  craft('juice', X(mix(2027, 2035, u)), y + 110, 0.4, 0);
  lab('Juice', X(mix(2027, 2035, u)), y + 180, 1, 18, muted, 'center');
  // Ganymede waiting at the far end of the line
  sphere(X(2034.9), y - 230, 30, ['#ffffff', '#d6cbe0', '#6a6080', '#1a1630']);
  lab('Ganymede', X(2034.9), y - 180, on(t, 'settling into orbit', 1), 18, muted, 'center');
  lab('Juice’s route to Jupiter', 104, 150, ease(t, 0.1, 0.9), 26, ink, 'left', 'title');
  lab('Jupiter · Cassini, 2000 · NASA/JPL/Space Science Institute', 104, 636, ease(t, 0.4, 1.2), 18, muted);
}
function ganymedeAurora(t: number, g: number) {
  dark();
  framed(P.ganymede, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.01 * t, 0.5, mix(0.35, 0.5, ease(t, 0, 8)));
  c.fillStyle = grad(0, 0, 640, 0, ['#0d0a1ee8', '#0d0a1e00']);
  c.fillRect(-40, -40, 680, H + 80);
  tag('aurora ovals: schematic');
  const rock = on(t, 'auroras rock', 1),
    sw = 0.18 * Math.sin(g * 1.6) * (0.4 + 0.6 * rock);
  c.save();
  c.translate(860, 360);
  c.rotate(sw);
  for (const yy of [-230, 230]) {
    c.beginPath();
    c.ellipse(0, yy, 170, 34, 0, 0, tau);
    c.strokeStyle = `rgba(201,182,255,${0.5 * ease(t, 1, 2) * capA()})`;
    c.lineWidth = 10;
    c.stroke();
  }
  c.restore();
  lab('Ganymede: another hidden ocean?', 104, 200, ease(t, 0.1, 0.9), 26, ink, 'left', 'title');
  lab('Hubble, 2015: its auroras rock', 104, 300, on(t, 'hubble found signs', 1), 22, ink);
  lab('less than they should', 104, 334, on(t, 'less than they', 1), 22, ink);
  caption(t, '', 'Ganymede from Juno, 7 Jun 2021 · NASA/JPL-Caltech/SwRI/MSSS');
}
function twoCraft(t: number, g: number) {
  night(g, 0.3, 120, 229);
  tag();
  const cx = 640,
    cy = 360,
    sq = 0.4;
  for (const r of [200, 320]) {
    c.beginPath();
    c.ellipse(cx, cy, r, r * sq, 0, 0, tau);
    c.strokeStyle = '#fff4ea40';
    c.lineWidth = 2;
    c.stroke();
  }
  jup(cx, cy, 64, g);
  const ea = g * 0.3,
    ga = g * 0.15;
  const E = [cx + 200 * Math.cos(ea), cy + 200 * sq * Math.sin(ea)],
    G = [cx + 320 * Math.cos(ga), cy + 320 * sq * Math.sin(ga)];
  eGlobe(E[0], E[1], 16, { glow: 0.7 });
  sphere(G[0], G[1], 20, ['#ffffff', '#d6cbe0', '#6a6080', '#1a1630']);
  const pc = g * 0.5;
  craft('clipper', cx + 480 * Math.cos(pc), cy + 190 * Math.sin(pc), 0.3, 0);
  craft('juice', G[0] + 50 * Math.cos(g * 1.5), G[1] + 24 * Math.sin(g * 1.5), 0.24, 0);
  lab('NASA · Europa Clipper', 104, 590, ease(t, 0.1, 0.9), 22, ink);
  lab('ESA · Juice', 104, 636, ease(t, 0.3, 1.1), 22, ink);
  lab('both chasing the same buried water', 640, 140, on(t, 'both chasing', 1), 26, ink, 'center', 'title');
}

// ── 26 ────────────────────────────────────────────────────────────────────
function chainFinal(t: number, g: number) {
  // The verdict over real terrain (Galileo, chaos near Agenor Linea), not another chain.
  dark();
  framed(P.agenor, W / 2, H / 2, W + 80, H + 80, 1.0 + 0.012 * t, 0.5, 0.5);
  c.fillStyle = '#0d0a1e60';
  c.fillRect(-40, -40, W + 80, H + 80);
  c.fillStyle = grad(0, 150, 0, 420, ['#0d0a1e00', '#0d0a1ec0', '#0d0a1ec0', '#0d0a1e00']);
  c.fillRect(-40, 150, W + 80, 420);
  lab('So the chain holds, but it is not closed', 640, 200, ease(t, 0.1, 0.9), 30, ink, 'center', 'title');
  const qa: [string, string, string, number][] = [
    ['An ocean under the ice?', 'almost certainly', 'almost certainly', 330],
    ['More water than Earth?', 'probably, perhaps 2×', 'probably perhaps twice', 400],
    ['Anything alive in it?', 'no one knows', 'no one knows', 470],
  ];
  qa.forEach(([q, a, p, y]) => {
    lab(q, 600, y, on(t, p, 0.6) * 0.95, 26, muted, 'right');
    lab(a, 640, y, on(t, p, 0.8), 28, ink, 'left', 'title');
  });
  lab('…and nothing sent so far could tell', 640, 526, on(t, 'and nothing we have', 1), 20, muted);
  lab('chaos near Agenor Linea · Galileo · NASA/JPL-Caltech/SETI Institute', 104, 636, ease(t, 0.4, 1.2), 18, muted);
  void g;
}
function junoCresFinal(t: number, g: number) {
  dark();
  framed(P.junoStrip, W / 2, H / 2, W + 80, H + 80, 1.0, mix(0.8, 0.3, ease(t, 0, 12)), 0.5);
  c.fillStyle = grad(0, 0, 0, 360, ['#0d0a1ee8', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 400);
  lab('No landing. No direct search for life.', 104, 130, ease(t, 0.2, 1.1), 24, ink);
  lab('Is the water really there?', 104, 200, on(t, 'whether the water', 1), 28, ink, 'left', 'title');
  lab('How deep does it run?', 104, 248, on(t, 'how deep it runs', 1), 28, ink, 'left', 'title');
  lab('Could life exist there?', 104, 296, on(t, 'where life could', 1), 28, ink, 'left', 'title');
  scrim(160);
  lab('Juno’s first close image, 2022 · NASA/JPL-Caltech/SwRI/MSSS', 104, 636, ease(t, 0.6, 1.5), 18, muted);
  void g;
}
function bookend(t: number, g: number) {
  // Both looks back at Earth, full-frame one after the other.
  dark();
  const b = on(t, 'they looked back', 1.2);
  framed(P.earthIR, W / 2, H / 2, W + 80, H + 80, 1.02 + 0.012 * t, 0.5, 0.5);
  if (b > 0) {
    c.globalAlpha = b;
    c.fillStyle = '#0d0a1e';
    c.fillRect(-40, -40, W + 80, H + 80);
    framed(P.juiceEarth, W / 2, H / 2, W + 80, H + 80, 1.06 + 0.01 * t, 0.62, 0.2);
    c.globalAlpha = 1;
  }
  scrim(220);
  lab('Europa Clipper, Dec 2026 (infrared) · NASA/JPL-Caltech/ASU', 104, 636, ease(t, 0.3, 1.2) * (1 - b), 18, muted);
  lab('Juice, Sep 2026 · ESA/Juice/JMC · CC BY-SA 3.0 IGO', 104, 636, b, 18, muted);
  lab('the only ocean world where we know life exists', 104, 590, on(t, 'they looked back', 1), 26, ink, 'left', 'title');
  void g;
}
function ganymedeBridge(t: number, g: number) {
  dark();
  framed(P.ganymede, W / 2, H / 2, W + 80, H + 80, 1.05 + 0.012 * t, 0.5, mix(0.55, 0.42, ease(t, 0, 10)));
  c.fillStyle = grad(0, 0, 700, 0, ['#0d0a1ef0', '#0d0a1e00']);
  c.fillRect(-40, -40, 740, H + 80);
  lab('Next door: Ganymede', 104, 200, ease(t, 0.1, 0.9), 30, ink, 'left', 'title');
  lab('an ocean with more water than', 104, 262, on(t, 'with more water', 1), 22, ink);
  lab('all of Earth’s surface?', 104, 292, on(t, 'with more water', 1), 22, ink);
  lab('under ≈ 150 km of ice', 104, 340, on(t, 'under about 150', 1), 22, ink);
  lab('How would anyone ever reach it?', 104, 440, on(t, 'how would anyone', 1), 32, coral, 'left', 'title');
  lab('Ganymede from Juno, 2021', 104, 588, ease(t, 0.5, 1.4), 18, muted);
  lab('NASA/JPL-Caltech/SwRI/MSSS', 104, 612, ease(t, 0.5, 1.4), 18, muted);
  lab('ocean: Hubble 2015, NASA/ESA', 104, 636, ease(t, 0.5, 1.4), 18, muted);
  void g;
}

function credits(t: number, g: number) {
  // Two pages in a left column at 18 px; the right of the frame stays clean for end-screen elements.
  night(g, 0.3, 60, 241);
  const pages = [
    [
      'Images: public domain (NASA) unless noted',
      'Opening flyby: reconstructed from real',
      '   JunoCam images · NASA/JPL/SwRI/MSSS/',
      '   Gerald Eichstädt (CC BY)',
      'Launch: NASA · NASA/JPL-Caltech',
      '   onboard views: NASA/SpaceX',
      'Jupiter: Cassini · NASA/JPL/Space Science Inst.',
      'Galileo: NASA/JPL · NASA/JPL/DLR',
      '   NASA/JPL/University of Arizona',
      '   NASA/JPL-Caltech/SETI Institute',
      'Voyager: NASA/JPL',
      'Juno star tracker: NASA/JPL-Caltech/SwRI',
    ],
    [
      'JunoCam: NASA/JPL-Caltech/SwRI/MSSS;',
      '   K. M. Gill, P. Schenk, B. Jónsson,',
      '   B. Swift (each CC BY 3.0)',
      'Hubble: NASA/ESA/L. Roth · W. Sparks/USGS',
      'Webb: NASA, ESA, CSA, G. Villanueva,',
      '   S. Trumbo, A. Pagan (CC BY 4.0)',
      'Clipper Earth, Mars: NASA/JPL-Caltech/ASU',
      'Juice: ESA/Juice/JMC (CC BY-SA 3.0 IGO)',
      'Sea ice: NASA · Greenland: NASA IceBridge',
      'Globes: Solar System Scope (CC BY 4.0)',
      '   and USGS Voyager–Galileo mosaic',
      'Diagrams schematic · plumes: impressions',
    ],
  ];
  text('The Moon With More Water Than Earth', 104, 120, 26, ink, 'left', 'title');
  text('Mysteries of the Sky', 104, 152, 18, '#a99cf0', 'left', 'caps');
  pages.forEach((rows, p) => {
    const t0 = p * 5.4,
      a = p === 0 ? 1 - ease(t, 4.95, 5.3) : ease(t, 5.3, 5.6);
    rows.forEach((r, i) => lab(r, 104, 196 + i * 34, a * (p === 0 ? ease(t, 0.3 + i * 0.05, 0.8 + i * 0.05) : 1), 18, ink));
  });
}

export const scenesB: Record<string, Scene> = {
  hubblePhoto,
  plumeGfxPhoto,
  splitWater,
  plumeHeight,
  transit,
  tenPasses,
  plumesPhoto,
  magBlip,
  nights17,
  chainShake,
  webbPhoto,
  junoNightPhoto,
  detectorJitter,
  confidence,
  brokenLink,
  enceladusPhoto,
  sublimation,
  chainHolds,
  taraReal,
  saltLabPhoto,
  saltSpectrum,
  saltCrystal,
  webbSpacePhoto,
  webbCO2,
  co2Rise,
  clueStack,
  threeNeeds,
  oxidants,
  junoOxygen,
  seafloor,
  junoStripPhoto,
  junoGillPhoto,
  junoClosePhoto,
  sruPhoto,
  junoCresPhoto,
  mwr,
  shell29,
  convect,
  pores,
  stillMore,
  caseChain,
  junoBjornPayoff,
  clipperRoomPhoto,
  launchHPhoto,
  clipperSpan,
  cruise,
  earthViews,
  arrival,
  petals,
  radarCut,
  flipAgain,
  flyThrough,
  juicePhoto,
  juiceTimeline,
  ganymedeAurora,
  twoCraft,
  chainFinal,
  junoCresFinal,
  bookend,
  ganymedeBridge,
  credits,
};
void taraO;
void mix;
