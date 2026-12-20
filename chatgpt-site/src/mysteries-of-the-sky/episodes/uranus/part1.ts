// Chapters 01–14: the oddities as Voyager 2 saw them.
import { c, W, H } from '../stage.ts';
import { tau, ease, mix, ink, muted, lilac, coral, blush } from '../aurora-core.ts';
import { path, dot } from '../aurora-scenes.ts';
import { lime, hash, on, cue, sphere, grad, line, lensGlow, globe, arrow, framedPoint } from '../sky-kit.ts';
import { label, P, O, lim, night, black, photo, skyImage, discImage, window2, credit, tag, ringAt, sunAt, probe, uranus, fieldLines, bubblePath, fillPath, wind, bar, panel, plum, wine, brick, ice } from './kit.ts';

type Scene = (t: number, g: number) => void;
const TILT = 1.706; // 97.77°

// ── 01 One visit, one strange day ──────────────────────────────────────
function openPlate(t: number) {
  black();
  skyImage('webb2023', 640, 360, 780, 1.0 + 0.014 * t, 0.5, 0.5);
  label('Uranus', 104, 320, on(t, 'this is the planet', 1), 48, ink, 'left', 'title');
  label('Webb telescope · 6 Feb 2023', 106, 364, on(t, 'seen by the webb', 1), 22, ink);
  label('NASA, ESA, CSA, STScI, J. DePasquale (STScI)', 104, 636, ease(t, 1, 2), 18, muted);
}
function oddTilt(t: number, g: number) {
  black();
  const z = 1.0 + 0.02 * t;
  skyImage('webb2023', 640, 360, 780, z);
  const [cx, cy] = framedPoint(P.webb2023, 640, 360, 780, 780, z, 0.5, 0.5, 0.57, 0.45);
  ringAt(cx, cy, 78, ease(t, 0.9, 1.7), '#fff4e8', 2.5);
  label('the north pole, facing the Sun', cx + 96, cy - 70, ease(t, 0.9, 1.7), 20, ink);
  label('1 · tipped onto its side', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  credit('Webb NIRCam, 6 Feb 2023 · NASA, ESA, CSA, STScI, J. DePasquale (STScI) · CC BY 4.0, graded', ease(t, 0.4, 1.2));
}
function oddCold(t: number, g: number) {
  black();
  const z = 1.0 + 0.015 * t;
  discImage('hst2022', 400, 340, 470, z, 0, 0.42);
  discImage('neptune', 900, 340, 430, z * 0.97, 0, 0.44);
  label('Uranus · 19 AU from the Sun', 400, 590, ease(t, 0.4, 1.1), 22, ink, 'center');
  label('Neptune · 30 AU, half again as far out', 900, 590, on(t, 'much closer', 0.8), 22, ink, 'center');
  label('2 · as cold as Neptune', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  credit('Hubble 2022 · NASA, ESA, STScI, A. Simon, M. H. Wong, J. DePasquale · Neptune: Voyager 2, NASA/JPL', ease(t, 0.4, 1.2));
}
function oddField(t: number, g: number) {
  black();
  const z = 1.0 + 0.02 * t,
    k = ease(t, 0.3, 2.2);
  skyImage('hst2021', 640, 360, 720, 1.05 * z, 0.5, 0.5);
  const r = 172 * z;
  c.save();
  c.globalAlpha = 0.75;
  fieldLines(640, 360, r, TILT - 1.05 * k + 0.12 * Math.sin(g * 0.6), 0.3 * k * Math.sin(1.0), -0.3 * k * Math.cos(1.0), ease(t, 0, 1), 4, '#a99cf0');
  c.restore();
  label('3 · a tilted, off-centre magnetic field', 104, 150, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  credit('Hubble 2021 · NASA, ESA, STScI, A. Simon, M. H. Wong, OPAL team · CC BY 4.0', ease(t, 0.4, 1.2));
  tag('field lines: schematic');
}
function oddVisit(t: number, g: number) {
  black();
  skyImage('v2approachfc', 330, 350, 520, 1.0 + 0.02 * t);
  label('Voyager 2 on approach · 10 Jan 1986', 330, 120, ease(t, 0.3, 1.1), 20, ink, 'center');
  // a calendar of January 1986, the flyby days lit
  const x0 = 700,
    y0 = 250,
    s = 62;
  label('January 1986', x0, y0 - 22, ease(t, 0.5, 1.3), 26, ink, 'left', 'title');
  for (let d = 1; d <= 31; d++) {
    const col = (d + 2) % 7,
      row = Math.floor((d + 2) / 7),
      lit = d >= 22 && d <= 27;
    const a = ease(t, 0.6 + d * 0.03, 1.2 + d * 0.03);
    c.globalAlpha = a;
    c.fillStyle = lit ? (on(t, 'a few days', 0.6) > 0.5 ? '#f0878f' : '#3b3c9a') : '#1e1f55';
    c.fillRect(x0 + col * s, y0 + row * 50, s - 8, 42);
    c.globalAlpha = 1;
    label(String(d), x0 + col * s + 8, y0 + row * 50 + 29, a, 18, lit ? ink : muted);
  }
  label('4 · almost all of it from a few days', 104, 590, on(t, 'a few days', 0.8), 30, ink, 'left', 'title');
  credit('Voyager 2, 10 Jan 1986, false colour · PIA01360 · NASA/JPL', ease(t, 0.4, 1.2));
}
function promise(t: number) {
  black();
  window2('mirandaclose', 320, 360, 640, 720, 1.0 + 0.04 * t, 0.6, 0.45);
  window2('webbaurora', 960, 360, 640, 720, 1.12 + 0.05 * t, 0.5, 0.5);
  c.fillStyle = grad(0, H - 290, 0, H, ['#0d0a1e00', '#0d0a1ee8']);
  c.fillRect(-40, H - 290, W + 80, 330);
  label('1986 · Voyager 2 · Miranda', 104, 470, ease(t, 0.3, 1), 22, ink, 'left');
  label('2025 · Webb · Uranus’ upper air', 1176, 470, ease(t, 0.6, 1.3), 22, ink, 'right');
  const words = [
    ['which of these oddities are real', 'oddities are real', 548],
    ['and what Webb has found since', 'what webb has found', 590],
  ] as const;
  words.forEach(([w, p, y]) => label(w, 640, y, on(t, p, 0.7), 26, ink, 'center', 'italic'));
  credit('Voyager 2 · PIA00043 · NASA/JPL · Webb 2025 · ESA/Webb, NASA, CSA, STScI, P. Tiranti, H. Melin, M. Zamani', ease(t, 0.4, 1.2));
}
function title(t: number) {
  photo('webbfield', 1.0 + 0.02 * t, 0.62, 0.5);
  c.fillStyle = grad(0, 0, W * 0.75, 0, ['#0d0a1ef0', '#0d0a1e99', '#0d0a1e00']);
  c.fillRect(-40, -40, W * 0.85, H + 80);
  label('Mysteries of the Sky', 104, 270, ease(t, 0.2, 1.0), 20, muted, 'left', 'caps');
  label('Uranus', 100, 360, ease(t, 0.5, 1.5), 84, ink, 'left', 'title');
  label('The Weirdest Planet', 102, 430, ease(t, 0.8, 1.8), 44, ink, 'left', 'title');
  label('We’ve Only Visited Once', 102, 484, ease(t, 1.0, 2.0), 44, ink, 'left', 'title');
  label('Webb NIRCam, Feb 2023 · NASA, ESA, CSA, STScI, J. DePasquale (STScI) · CC BY 4.0', 104, 636, ease(t, 1.2, 2.2), 18, muted);
}

// ── 02 A planet that rolls ─────────────────────────────────────────────
function rollTops(t: number, g: number) {
  night(g, 0.3, 13);
  const items: [string, number, number, number, string][] = [
    ['earth', 250, 0.41, 90, 'Earth'],
    ['saturn', 640, 0.47, 90, 'Saturn'],
    ['uranus', 1030, TILT, 100, 'Uranus'],
  ];
  items.forEach(([b, x, tl, r, name], i) => {
    const a = ease(t, 0.3 + i * 0.6, 1.2 + i * 0.6),
      y = 320 + (i === 2 ? 10 * Math.sin(g) : 0);
    if (a < 0.02) return;
    c.save();
    c.globalAlpha = a;
    if (b === 'uranus') {
      discImage('newmoon', x, y, 2.6 * r, 2.1 + 0.02 * t, 0, 0.4);
      c.save();
      c.translate(x, y);
      c.rotate(tl);
      c.setLineDash([10, 8]);
      line([[0, -r * 1.6], [0, r * 1.6]], '#fff4e8', 2.5);
      c.setLineDash([]);
      c.restore();
    } else {
      globe(b as 'earth' | 'saturn', x, y, r, { roll: tl, lon: g * 0.5 });
      c.save();
      c.translate(x, y);
      c.rotate(tl);
      c.setLineDash([10, 8]);
      line([[0, -r * 1.6], [0, r * 1.6]], '#fff4e8', 2.5);
      c.setLineDash([]);
      c.restore();
    }
    c.restore();
    label(name, x, 520, a, 24, ink, 'center');
  });
  label('most planets spin upright, like tops', 104, 590, on(t, 'most planets spin', 1), 26, ink);
  label('Uranus rolls', 1176, 590, on(t, 'like tops', 1), 26, coral, 'right');
  label('Uranus: Webb, Feb 2025 · NASA, ESA, CSA, STScI, M. El Moutamid, M. Hedman', 104, 636, ease(t, 1.5, 2.5), 18, muted);
  tag('Earth, Saturn: schematic');
}
function tiltCompare(t: number, g: number) {
  night(g, 0.35, 17);
  const draw = (x: number, tl: number, r: number, body: 'earth' | 'uranus', a: number, txt: string, col: string) => {
    c.setLineDash([4, 8]);
    line([[x, 360 - 230], [x, 360 + 230]], '#c9b9dd66', 1.5);
    c.setLineDash([]);
    if (body === 'uranus') uranus(x, 360, r, { tilt: tl, axis: 1, spin: g * 0.6, rings: 0.7, open: 0.18 });
    else {
      globe('earth', x, 360, r, { roll: tl, lon: g * 0.4 });
      c.save();
      c.translate(x, 360);
      c.rotate(tl);
      c.setLineDash([10, 8]);
      line([[0, -r * 1.6], [0, r * 1.6]], '#fff4e8', 2.5);
      c.setLineDash([]);
      c.restore();
    }
    c.strokeStyle = col;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, 360, r * 1.35, -Math.PI / 2, -Math.PI / 2 + tl);
    c.stroke();
    label(txt, x + r * 0.9, 360 - r * 1.45, a, 34, col, 'left', 'title');
  };
  draw(360, 0.41, 120, 'earth', on(t, 'earth leans', 1), '23.5°', ink);
  const k = ease(t, cue('uranus leans') - 0.2, cue('uranus leans') + 1.6);
  draw(900, TILT * k + 0.0001, 125, 'uranus', on(t, 'nearly 98', 0.6), '98°', on(t, 'nearly 98', 0.6) > 0.05 && t < cue('nearly 98') + 2.2 ? lime : ink);
  label('Earth', 360, 590, 1, 24, ink, 'center');
  label('Uranus', 900, 590, ease(t, 1, 2), 24, ink, 'center');
  c.setLineDash([3, 9]);
  line([[110, 360], [1170, 360]], '#c9b9dd44', 1.2);
  c.setLineDash([]);
  tag('schematic');
}
function rollOrbit(t: number, g: number) {
  night(g, 0.3, 19);
  const sx = 640,
    sy = 350,
    rx = 470,
    ry = 165;
  c.strokeStyle = '#c9b9dd55';
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(sx, sy, rx, ry, 0, 0, tau);
  c.stroke();
  sunAt(sx, sy, 34);
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 + 0.4;
    c.save();
    c.globalAlpha = 0.35 * ease(t, 1 + i * 0.4, 2 + i * 0.4);
    uranus(sx + rx * Math.cos(a), sy + ry * Math.sin(a), 34, { tilt: TILT, axis: 1, light: [-Math.cos(a), -Math.sin(a) * 0.4, 0.4] });
    c.restore();
  }
  const a = 0.4 + t * 0.32;
  const px = sx + rx * Math.cos(a),
    py = sy + ry * Math.sin(a);
  uranus(px, py, 48, { tilt: TILT, axis: 1, rings: 0.8, open: 0.25, spin: g * 1.2, light: [-Math.cos(a), -Math.sin(a) * 0.4, 0.4] });
  label('axis lies almost flat in the orbit', 104, 590, ease(t, 0.3, 1.1), 26, ink);
  label('one orbit: 84 years', 1176, 590, on(t, '84year path', 1), 26, ink, 'right');
  label('like a ball rolling along a track', 104, 140, on(t, 'like a ball', 1), 24, muted, 'left', 'italic');
  tag('schematic · not to scale');
}
function bullseye(t: number, g: number) {
  const z = 1.0 + 0.02 * t;
  photo('webbfield', z, 0.62, 0.5);
  const [x, y] = framedPoint(P.webbfield, W / 2, H / 2, W + 80, H + 80, z, 0.62, 0.5, 0.6, 0.5);
  const b = on(t, 'bullseye', 0.6);
  ringAt(x, y, 70, b, '#fff4e8', 3);
  label('rings and moons circle the tipped equator', 104, 150, ease(t, 0.5, 1.4), 26, ink);
  label('seen from the Sun: a target', 104, 590, on(t, 'looks like a target', 1), 30, ink, 'left', 'title');
  label('Webb NIRCam, Feb 2023 · NASA, ESA, CSA, STScI, J. DePasquale (STScI) · CC BY 4.0', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
// ── 03 Forty-two years of night ────────────────────────────────────────
/** Season wheel: Sun in the middle, Uranus at four points of its orbit; `mark` 0..1 travels around. */
function wheel(t: number, g: number, mark: number, focus: number, words: [string, string][]) {
  night(g, 0.25, 29);
  const sx = 640,
    sy = 320,
    rx = 440,
    ry = 180;
  c.strokeStyle = '#c9b9dd55';
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(sx, sy, rx, ry, 0, 0, tau);
  c.stroke();
  sunAt(sx, sy, 36);
  const names = ['north pole toward the Sun', 'equinox', 'south pole toward the Sun', 'equinox'];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI + (i * tau) / 4,
      px = sx + rx * Math.cos(a),
      py = sy + ry * Math.sin(a);
    const lit = [Math.cos(a) * -1, -Math.sin(a) * 0.4, 0.3] as [number, number, number];
    c.save();
    c.globalAlpha = i === focus ? 1 : 0.55;
    uranus(px, py, i === focus ? 62 : 44, { tilt: Math.PI / 2 - 0.13, axis: 1, light: lit, spin: g * 0.8 });
    c.restore();
    const side = Math.abs(Math.sin(a)) > 0.3;
    // top and bottom (equinox) labels sit beside their planet; left and right ones below it
    if (side) label(names[i], px + 80, py + 6, i === focus ? 1 : 0.6, 18, i === focus ? ink : muted, 'left');
    else label(names[i], px, py + 104, i === focus ? 1 : 0.6, 18, i === focus ? ink : muted, 'center');
  }
  const a = Math.PI + mark * tau;
  dot(sx + rx * Math.cos(a), sy + ry * Math.sin(a), 7, '#ffd9a8');
  words.forEach(([s, p], i) => label(s, 104, 590 + i * 46, on(t, p, 1), 24, ink));
  tag('schematic · north pole points right');
}
const seasonWheel: Scene = (t, g) => wheel(t, g, lim(t / 30, 0, 0.25), 0, [['the strangest seasons in the solar system', 'strangest seasons']]);
const seasonNight: Scene = (t, g) => wheel(t, g, 0.25 + lim(t / 10, 0, 0.25), 2, [['half an orbit later: the same pole in the dark', 'half an orbit']]);
function poleSun(t: number) {
  black();
  const z = 1.0 + 0.012 * t,
    w = (680 * 2190) / 2400;
  skyImage('hst2021', 760, 350, 680, z);
  const [x, y] = framedPoint(P.hst2021, 760, 350, w, 680, z, 0.5, 0.5, 0.5, 0.36);
  ringAt(x, y, 120, ease(t, 0.8, 1.8), '#fff4e8', 3);
  label('the sunlit north pole', 104, 290, ease(t, 0.6, 1.6), 34, ink, 'left', 'title');
  label('one pole points almost at the Sun', 106, 336, ease(t, 1, 2), 22, ink);
  label('the Sun circles, and never sets', 106, 380, on(t, 'never sets', 1), 22, muted, 'left', 'italic');
  label('Hubble, 2021 · NASA, ESA, A. Simon, M. H. Wong, OPAL team', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function polarClock(t: number, g: number) {
  night(g, 0.3, 31);
  const x = 640,
    y = 345,
    R = 190;
  const sweep = lim((t - 0.4) / 7, 0, 1);
  c.lineWidth = 46;
  c.strokeStyle = '#1e1f55';
  c.beginPath();
  c.arc(x, y, R, 0, tau);
  c.stroke();
  const day = Math.min(sweep, 0.5),
    nightPart = Math.max(0, sweep - 0.5);
  c.strokeStyle = grad(x - R, y, 2 * R, 0, ['#ffe1cf', '#f0878f']);
  c.beginPath();
  c.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + day * tau);
  c.stroke();
  c.strokeStyle = '#3b3c9a';
  c.beginPath();
  c.arc(x, y, R, Math.PI / 2, Math.PI / 2 + nightPart * tau);
  c.stroke();
  const ha = -Math.PI / 2 + sweep * tau;
  line([[x, y], [x + Math.cos(ha) * (R - 30), y + Math.sin(ha) * (R - 30)]], '#fff4e8', 3);
  uranus(x, y, 60, { tilt: -Math.PI / 2 + 0.13, light: [Math.cos(ha), 0, 0.3], spin: g });
  label('one Uranus year: 84 Earth years', x, y - R - 52, ease(t, 0.2, 1), 22, muted, 'center');
  label('up to 42 years of daylight', 1176, 190, on(t, 'fortytwo years of daylight', 1), 26, ink, 'right', 'title');
  label('up to 42 years of night', 104, 540, on(t, 'fortytwo years of night', 1), 26, ink, 'left', 'title');
  label('near the poles', 104, 636, 1, 18, muted);
  tag('schematic');
}
function lifeline(t: number, g: number) {
  const u = lim((t - 0.3) / 2.6, 0, 1),
    rise = ease(t, cue('before the next sunrise') - 0.3, cue('before the next sunrise') + 1);
  night(g, 0.2, 37);
  c.fillStyle = `rgba(196,109,101,${0.45 * (1 - u) + 0.45 * rise})`;
  c.fillRect(-40, 380, W + 80, 400);
  const x0 = 170,
    x1 = 1110,
    y = 470;
  line([[x0, y], [x1, y]], '#c9b9ddaa', 4);
  for (let yr = 0; yr <= 42; yr += 6) {
    const x = mix(x0, x1, yr / 42);
    line([[x, y - 12], [x, y + 12]], '#c9b9ddaa', 3);
    label(String(yr), x, y + 46, 1, 20, muted, 'center');
  }
  c.save();
  c.globalAlpha = 1 - 0.85 * u;
  sunAt(x0, y - 40 + 50 * u, 46);
  c.restore();
  c.save();
  c.globalAlpha = rise;
  sunAt(x1, y - 60, 46);
  c.restore();
  // a person, growing older along the line
  const px = mix(x0 + 60, x1 - 80, u),
    s = mix(1.0, 2.0, u);
  c.fillStyle = '#e8dcef';
  c.beginPath();
  c.arc(px, y - 110 * s - 16, 14 * s, 0, tau);
  c.fill();
  c.fillRect(px - 10 * s, y - 100 * s - 6, 20 * s, 68 * s);
  line([[px - 5 * s, y - 34 * s], [px - 11 * s, y - 4]], '#e8dcef', 7 * s);
  line([[px + 5 * s, y - 34 * s], [px + 11 * s, y - 4]], '#e8dcef', 7 * s);
  label('born at sunset', 104, 200, ease(t, 0.3, 1), 32, ink, 'left', 'title');
  label('middle-aged at the next sunrise', 1176, 200, ease(t, 2.4, 3.2), 32, ink, 'right', 'title');
  label('years at the north pole', 104, 636, 1, 20, muted);
  tag('age illustration · schematic');
}
function equinoxDay(t: number, g: number) {
  black();
  skyImage('hst2007', 760, 350, 690, 1.0 + 0.02 * t, 0.5, 0.42);
  label('near the equinox', 104, 290, ease(t, 0.3, 1.1), 36, ink, 'left', 'title');
  label('sunlight on the equator, rings edge-on', 106, 336, ease(t, 0.6, 1.4), 22, ink);
  label('a day and a night every 17 hours', 106, 376, on(t, 'one every seventeen', 1), 22, ink);
  label('Hubble, 2007 · NASA, ESA, M. Showalter (SETI Institute)', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
// ── 04 What knocked it over? ───────────────────────────────────────────
function impact(t: number, g: number) {
  night(g, 0.5, 43);
  const x = 760,
    y = 350,
    hit = cue('struck by') + 0.6,
    u = lim((t - 0.2) / (hit - 0.2), 0, 1);
  const tl = TILT * ease(t, hit, hit + 4);
  if (t < hit) {
    const ix = mix(-80, x - 150, u ** 1.4),
      iy = mix(60, y - 70, u ** 1.4);
    lensGlow(ix, iy, 90, '#f0878f', 0.5);
    sphere(ix, iy, 46, ['#ffe1cf', '#b4574a', '#5a2a4a', '#1a0f20']);
  }
  uranus(x, y, 150, { tilt: tl, axis: 1, spin: g * 0.5 });
  const f = t - hit;
  if (f > 0 && f < 3) {
    lensGlow(x - 130, y - 60, 260 * (1 - f / 3), '#ffe1cf', 1 - f / 3);
    for (let i = 0; i < 60; i++) {
      const a = hash(i) * tau,
        v = 80 + 260 * hash(i + 9);
      dot(x - 130 + Math.cos(a) * v * f * 0.6, y - 60 + Math.sin(a) * v * f * 0.6, 2.4, '#ffd9c9');
    }
  }
  label('a giant collision?', 104, 160, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  label('one or more bodies at least as massive as Earth', 104, 590, on(t, 'at least as massive', 1), 24, ink);
  label('hard enough to tip its spin', 104, 636, on(t, 'tip its spin', 1), 22, ink);
  tag('artist’s impression');
}
function debrisDisk(t: number, g: number) {
  night(g, 0.4, 47);
  const x = 640,
    y = 350,
    settle = ease(t, 0, 4);
  for (let i = 0; i < 260; i++) {
    const a = hash(i * 3) * tau + g * (0.2 + 0.3 * hash(i)),
      R = 190 + 180 * hash(i + 77),
      spread = (1 - settle) * 160 * (hash(i + 5) - 0.5);
    const lx = R * Math.cos(a),
      ly = R * 0.2 * Math.sin(a) + spread;
    const rx = lx * Math.cos(TILT - Math.PI / 2) - ly * Math.sin(TILT - Math.PI / 2),
      ry = lx * Math.sin(TILT - Math.PI / 2) + ly * Math.cos(TILT - Math.PI / 2);
    c.globalAlpha = 0.7;
    dot(x + rx, y + ry, 1.8 + 1.4 * hash(i + 2), i % 5 ? '#c9b9dd' : '#ffd9c9');
  }
  c.globalAlpha = 1;
  uranus(x, y, 120, { tilt: TILT, axis: 1, spin: g * 0.4 });
  label('debris settles around the new, tilted equator', 104, 590, ease(t, 0.3, 1.1), 26, ink);
  tag('schematic');
}
function lostMoon(t: number, g: number) {
  night(g, 0.3, 53);
  const x = 560,
    y = 350,
    u = lim(t / 6.5, 0, 1);
  uranus(x, y, 110, { tilt: mix(0.25, TILT, ease(u, 0, 1)), axis: 1, spin: g * 0.4 });
  const pts = path((v) => {
    const a = v * 9,
      R = 170 + 380 * v;
    return [x + R * Math.cos(a), y + R * 0.42 * Math.sin(a)];
  }, 220);
  const n = Math.max(2, Math.round(u * 220));
  line(pts.slice(0, n), '#a99cf066', 2);
  const [mx, my] = pts[n - 1];
  c.save();
  c.globalAlpha = 1 - ease(t, 6.2, 7.2);
  sphere(mx, my, 24, ['#fff4ea', '#c9b6ff', '#3b3c9a', '#120f2c']);
  c.restore();
  label('or a slow tilt: a large moon drifts outward', 104, 590, ease(t, 0.3, 1.1), 24, ink);
  label('…and is lost', 1176, 590, on(t, 'since been lost', 1), 24, ink, 'right');
  tag('schematic');
}
function twoIdeas(t: number, g: number) {
  night(g, 0.4, 59);
  panel(150, 150, 420, 340, 1);
  panel(710, 150, 420, 340, 1);
  uranus(360, 330, 80, { tilt: TILT, axis: 0.8, spin: g * 0.3 });
  sphere(230 + 20 * Math.sin(g), 210, 22, ['#ffe1cf', '#b4574a', '#5a2a4a']);
  arrow(250, 225, 300, 270, '#f0878f', 3);
  uranus(920, 330, 80, { tilt: TILT * 0.8, axis: 0.8, spin: g * 0.3 });
  line(path((v) => [920 + (110 + 60 * v) * Math.cos(v * 6 + g * 0.3), 330 + (110 + 60 * v) * 0.4 * Math.sin(v * 6 + g * 0.3)], 80), '#a99cf088', 2);
  label('collision', 360, 470, 1, 22, ink, 'center');
  label('lost moon', 920, 470, 1, 22, ink, 'center');
  label('?', 640, 350, ease(t, 0.4, 1.2), 90, coral, 'center', 'title');
  label('What knocked Uranus over?', 640, 590, on(t, 'keep that question', 1), 34, ink, 'center', 'title');
  tag('schematic');
}

// ── 05 Colder than it should be ────────────────────────────────────────
function thermo(t: number, g: number) {
  night(g, 0.3, 61);
  const x = 300,
    top = 130,
    bot = 560,
    Kmax = 320;
  const yOf = (K: number) => mix(bot, top, K / Kmax);
  c.fillStyle = '#1e1f55';
  c.fillRect(x - 22, top - 10, 44, bot - top + 10);
  sphere(x, bot + 30, 44, ['#ffe1cf', '#f0878f', '#7a2f45']);
  const level = mix(288, 49, ease(t, 1.0, cue('49 kelvin') + 0.3));
  c.fillStyle = grad(x, yOf(level), 0, bot - yOf(level), ['#b073c4', '#f0878f']);
  c.fillRect(x - 12, yOf(level), 24, bot - yOf(level) + 30);
  for (const K of [0, 50, 100, 150, 200, 250, 300]) {
    line([[x + 26, yOf(K)], [x + 44, yOf(K)]], '#c9b9dd88', 2);
    label(K + ' K', x + 54, yOf(K) + 7, 1, 18, muted);
  }
  label('Earth ≈ 288 K', x - 40, yOf(288) + 8, ease(t, 0.3, 1), 20, muted, 'right');
  const spoken = on(t, '49 kelvin', 0.5);
  label('49 K', x - 40, yOf(49) + 10, spoken, 40, t < cue('49 kelvin') + 2.5 ? lime : ink, 'right', 'title');
  label('−224 °C', x - 40, yOf(49) + 48, on(t, 'minus 224', 0.8), 24, ink, 'right');
  globe('uranus', 860, 330, 190 * (1 + 0.012 * t), { lon: g * 0.45, light: [-0.9, -0.1, 0.4] });
  for (let i = 0; i < 46; i++) {
    const h = hash(i * 7 + 3),
      v = hash(i * 13 + 1),
      y = ((v * 760 + g * (18 + 26 * h)) % 760) - 20,
      x = 600 + h * 560 + 14 * Math.sin(g * 0.8 + i);
    dot(x, y, 1.2 + 2.2 * hash(i + 9), `rgba(220,230,255,${0.25 + 0.35 * Math.abs(Math.sin(g * 1.3 + i))})`);
  }
  lensGlow(x, yOf(level), 60, '#b9a4f0', 0.18 + 0.1 * Math.sin(g * 2.2));
  label('temperature illustration · schematic', 104, 636, ease(t, 0.5, 1.3), 18, muted);
  label('coldest temperature measured on any planet', 1176, 590, ease(t, 0.5, 1.3), 24, ink, 'right');
  label('so far from the Sun, no surprise', 1176, 120, on(t, 'not surprising', 1), 26, ink, 'right', 'italic');
}
function neptunePhoto(t: number) {
  black();
  skyImage('neptune', 840, 340, 620, 1.02 + 0.012 * t);
  label('Neptune', 104, 300, ease(t, 0.3, 1.1), 48, ink, 'left', 'title');
  label('the surprise', 106, 350, ease(t, 0.6, 1.4), 24, muted, 'left', 'italic');
  label('about 1.5 times as far from the Sun', 106, 394, on(t, 'one and a half times', 1), 22, ink);
  label('Voyager 2, 1989 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function sunlight(t: number, g: number) {
  night(g, 0.2, 67);
  sunAt(40, 360, 60);
  const ux = 40 + 19.2 * 30,
    nx = 40 + 30.1 * 30;
  const box = (x: number, n: number, a: number) => {
    c.strokeStyle = `rgba(201,185,221,${0.7 * a})`;
    c.lineWidth = 2;
    c.strokeRect(x - 110, 140, 220, 220);
    for (let i = 0; i < n; i++) {
      c.globalAlpha = a * (0.55 + 0.45 * Math.sin(g * 3 + i));
      dot(x - 100 + 200 * hash(i * 3 + x), 150 + 200 * hash(i * 7 + x), 3.4, '#ffe1cf');
    }
    c.globalAlpha = 1;
  };
  globe('uranus', ux, 480, 62, { lon: g * 0.3, light: [-1, 0, 0.3] });
  globe('neptune', nx, 480, 60, { lon: g * 0.3, light: [-1, 0, 0.3] });
  box(ux, 100, ease(t, 0.5, 1.4));
  box(nx, 41, on(t, 'less than half', 1));
  label('Uranus · 19 AU', ux, 590, 1, 22, ink, 'center');
  label('Neptune · 30 AU', nx, 590, ease(t, 0.3, 1), 22, ink, 'center');
  label('1.5× as far', nx, 120, on(t, 'one and a half times', 1), 24, ink, 'center');
  label('sunlight on each square', ux, 120, ease(t, 0.5, 1.4), 22, muted, 'center');
  label('0.4× the sunlight', nx, 398, on(t, 'less than half', 1), 24, coral, 'center');
  tag('schematic · distances to scale');
}
function twinGlow(t: number, g: number) {
  night(g, 0.35, 71);
  const pulse = 0.5 + 0.2 * Math.sin(g * 1.5);
  lensGlow(400, 330, 300, '#f0878f', 0.35 * pulse * ease(t, 0.3, 1.3));
  lensGlow(880, 330, 300, '#f0878f', 0.35 * pulse * ease(t, 0.3, 1.3));
  globe('uranus', 400, 330, 140, { lon: g * 0.3 });
  globe('neptune', 880, 330, 135, { lon: g * 0.3 });
  label('Uranus', 400, 540, 1, 24, ink, 'center');
  label('Neptune', 880, 540, 1, 24, ink, 'center');
  label('both glow at about 59 K', 640, 120, ease(t, 0.5, 1.3), 30, ink, 'center', 'title');
  label('effective temperature, measured by Voyager 2', 104, 636, ease(t, 1, 2), 18, muted);
  tag('globes: schematic');
}
/** Heat ledger: energy absorbed from the Sun against energy given off. */
function ledger(t: number, g: number, name: string, out: number, err: number, notes: [string, string][], showErr: number, max = 2.8) {
  night(g, 0.25, 73);
  const x0 = 330,
    wMax = 800;
  globe(name === 'Neptune' ? 'neptune' : 'uranus', 180, 330, 80, { lon: g * 0.3 });
  label(name + ': the heat ledger', 104, 150, ease(t, 0.2, 1), 34, ink, 'left', 'title');
  label('absorbed from the Sun', x0, 255, ease(t, 0.4, 1.1), 22, muted);
  bar(x0, 290, wMax, 1, max, ease(t, 0.5, 1.8), '#ffd9a8', 56);
  label('given off', x0, 395, ease(t, 1, 1.6), 22, muted);
  bar(x0, 430, wMax, out, max, ease(t, 1.4, 4.6), '#f0878f', 56);
  const ex = x0 + (wMax * out) / max,
    ew = (wMax * err) / max;
  if (showErr > 0.01) {
    c.globalAlpha = showErr;
    line([[ex - ew, 430], [ex + ew, 430]], '#fff4e8', 3);
    line([[ex - ew, 410], [ex - ew, 450]], '#fff4e8', 3);
    line([[ex + ew, 410], [ex + ew, 450]], '#fff4e8', 3);
    c.globalAlpha = 1;
  }
  c.setLineDash([5, 7]);
  line([[x0 + wMax / max, 250], [x0 + wMax / max, 470]], '#fff4e888', 1.6);
  c.setLineDash([]);
  notes.forEach(([s, p], i) => label(s, 104, 590 + i * 46, on(t, p, 1), 24, i === 0 && s.includes('%') && t < cue(p) + 2.6 ? lime : ink));
  tag('schematic');
}
const ledgerNeptune: Scene = (t, g) => ledger(t, g, 'Neptune', 2.61, 0, [['gives off 2.6× what it absorbs', 'two and a half times']], 0);
const ledgerUranus: Scene = (t, g) => ledger(t, g, 'Uranus · Voyager 2', 1.06, 0.08, [['about {6%} more', 'about 6 more'], ['± 8%: the uncertainty is larger', 'uncertainty larger']], on(t, 'uncertainty larger', 1), 1.35);
function fourGiants(t: number, g: number) {
  night(g, 0.35, 79);
  const list: ['jupiter' | 'saturn' | 'neptune' | 'uranus', number, string, boolean][] = [
    ['jupiter', 210, 'Jupiter', true],
    ['saturn', 500, 'Saturn', true],
    ['neptune', 790, 'Neptune', true],
    ['uranus', 1070, 'Uranus', false],
  ];
  list.forEach(([b, x, n, hot], i) => {
    const a = ease(t, 0.2 + i * 0.4, 1 + i * 0.4);
    c.save();
    c.globalAlpha = a;
    if (hot) {
      lensGlow(x, 360, 150, '#f0878f', 0.35 + 0.1 * Math.sin(g * 2 + i));
      for (let k = 0; k < 3; k++) line(path((v) => [x - 30 + k * 30 + 8 * Math.sin(v * 12 - g * 4 + k), 270 - v * 110], 40), '#f0878faa', 3);
    }
    globe(b, x, 360, b === 'jupiter' ? 100 : 80, { lon: g * 0.3, lat: 0.1 });
    c.restore();
    label(n, x, 510, a, 22, hot ? ink : coral, 'center');
  });
  label('still leaking heat from their formation', 104, 552, on(t, 'leak heat', 1), 24, ink);
  label('Uranus: as if its interior had gone cold', 104, 636 - 40, on(t, 'looked as if', 1), 22, ink);
  tag('globes: schematic');
}
function interiorCut(t: number, g: number) {
  night(g, 0.4, 83);
  const x = 640,
    y = 340,
    R = 210;
  globe('uranus', x, y, R, { lon: g * 0.2, light: [-0.6, -0.3, 0.7] });
  // cut-away wedge
  c.save();
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, R, -0.4, 0.9);
  c.closePath();
  c.clip();
  sphere(x, y, R, ['#3b3c9a', '#1e1f55', '#120f2c']);
  sphere(x, y, R * 0.75, ['#b073c4', '#6d5fc4', '#3b3c9a']);
  sphere(x, y, R * 0.28, ['#ffe1cf', '#f0878f', '#7a2f45']);
  const lid = on(t, 'layers deep inside', 1);
  c.strokeStyle = `rgba(255,217,201,${0.9 * lid})`;
  c.lineWidth = 10;
  c.beginPath();
  c.arc(x, y, R * 0.55, -0.4, 0.9);
  c.stroke();
  c.restore();
  const esc = on(t, 'perhaps the collision', 1);
  for (let i = 0; i < 4; i++) {
    const a = -0.9 - i * 0.35,
      k = (g * 0.6 + i * 0.25) % 1;
    c.globalAlpha = esc * (1 - k);
    arrow(x + Math.cos(a) * R * (0.3 + k), y + Math.sin(a) * R * (0.3 + k), x + Math.cos(a) * R * (0.5 + k), y + Math.sin(a) * R * (0.5 + k), '#f0878f', 3);
  }
  c.globalAlpha = 1;
  label('heat escaped early, after the collision?', 104, 590, esc, 24, ink);
  label('or a layer that traps the heat inside?', 104, 636, lid, 22, blush);
  tag('schematic');
}
function textbook(t: number, g: number) {
  void g;
  const z = 1.0 + 0.02 * t;
  black();
  skyImage('v2disc', 820, 350, 600, z);
  label('the textbook Uranus', 104, 200, ease(t, 0.3, 1.1), 36, ink, 'left', 'title');
  label('internal heat: almost none', 106, 250, ease(t, 0.6, 1.4), 24, ink);
  label('one measurement, in one season', 106, 292, ease(t, 0.9, 1.7), 22, muted, 'left', 'italic');
  const st = on(t, 'textbook number', 0.6);
  c.save();
  c.globalAlpha = st;
  c.translate(300, 420);
  c.rotate(-0.08);
  c.strokeStyle = '#f0878f';
  c.lineWidth = 4;
  c.strokeRect(-190, -38, 380, 76);
  c.restore();
  label('ONE PASS · ONE SEASON', 300, 431, st, 24, coral, 'center', 'caps');
  label('Uranus · Voyager 2, 1986 · PIA18182 · NASA/JPL-Caltech', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
// ── 07 The only visitor ────────────────────────────────────────────────
function grandTour(t: number, g: number) {
  night(g, 0.3, 89);
  sunAt(110, 560, 36);
  const stops: [string, number, number, number, string, string][] = [
    ['earth', 230, 470, 18, 'Earth · Aug 1977', 'left earth'],
    ['jupiter', 470, 330, 40, 'Jupiter · 1979', 'past jupiter'],
    ['saturn', 760, 230, 36, 'Saturn · 1981', 'then saturn'],
    ['uranus', 1080, 160, 34, 'Uranus · Jan 1986', 'reached uranus'],
  ];
  const route = path((v) => {
    const k = v * 3,
      i = Math.min(2, Math.floor(k)),
      f = k - i,
      a = stops[i],
      b = stops[i + 1];
    return [mix(a[1], b[1], f), mix(a[2], b[2], f) - 50 * Math.sin(f * Math.PI)];
  }, 240);
  const u = lim((t - 0.3) / 9.5, 0, 1),
    n = Math.max(2, Math.round(u * 240));
  line(route, '#c9b9dd33', 2);
  line(route.slice(0, n), '#f0878f', 3);
  stops.forEach(([b, x, y, r, txt, p], i) => {
    if (b === 'uranus') uranus(x, y, r, { tilt: TILT, rings: 0.8, open: 0.3, spin: g * 0.4 });
    else globe(b as 'earth' | 'jupiter' | 'saturn', x, y, r, { lon: g * 0.3 });
    label(txt, x, y + (b === 'uranus' ? 2.1 * r + 30 : r + 40), i === 0 ? ease(t, 0.3, 1) : on(t, p, 1), 20, ink, 'center');
  });
  const [px, py] = route[n - 1];
  probe(px, py, 1, -0.5);
  label('Voyager 2 · launched 20 Aug 1977', 104, 150, on(t, 'left earth', 1), 26, ink);
  label('8½ years to reach Uranus', 104, 196, on(t, 'eight and a half', 1), 22, ink);
  tag('schematic');
}
function flybyPhoto(t: number) {
  black();
  skyImage('v2approach', 560, 350, 560, 1.0 + 0.02 * t);
  const u = lim((t - 0.5) / 9, 0, 1);
  const pts = path((v) => [mix(1180, 640, v), mix(-40, 760, v) - 70 * Math.sin(v * Math.PI)], 80);
  line(pts, '#f0878f99', 2.5);
  const [px, py] = pts[Math.round(u * 80)];
  probe(px, py, 1.1, 1.2);
  const k = on(t, '81500 kilometers', 0.6);
  label('closest approach · 24 Jan 1986', 1176, 150, ease(t, 0.3, 1.1), 24, ink, 'right');
  label('{81,500 km} above the cloud tops', 1176, 196, k, 26, t < cue('81500 kilometers') + 2.6 ? lime : ink, 'right');
  label('about 5½ hours of close study', 1176, 560, on(t, 'five and a half hours', 1), 24, ink, 'right');
  label('Uranus: Voyager 2 on approach, 10 Jan 1986 · PIA01360 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
  tag('spacecraft: artist’s impression');
}
function newsDays(t: number, g: number) {
  night(g, 0.25, 97);
  const days = [24, 25, 26, 27, 28];
  days.forEach((d, i) => {
    const x = 210 + i * 215,
      a = ease(t, 0.2 + i * 0.25, 0.8 + i * 0.25);
    panel(x - 90, 200, 180, 180, a);
    if (a < 0.98) return;
    label(String(d), x, 300, 1, 54, i === 0 ? ink : i === 4 ? coral : muted, 'center', 'title');
    label('Jan 1986', x, 350, 1, 18, muted, 'center');
  });
  label('Voyager 2 at Uranus', 210, 430, ease(t, 0.5, 1.3), 20, ink, 'center');
  label('Challenger lost', 1070, 430, ease(t, 1.2, 2), 20, coral, 'center');
  const yr = Math.round(mix(1986, 2026, ease(t, cue('no spacecraft') - 0.3, cue('no spacecraft') + 1.1)));
  label('1986 → ' + yr + ': no spacecraft back', 640, 560, on(t, 'no spacecraft', 0.8), 34, ink, 'center', 'title');
  tag('schematic');
}

// ── 08 A blank blue-green face ─────────────────────────────────────────
function v2True(t: number) {
  black();
  discImage('v2pair', 640, 340, 660, 1.0 + 0.025 * t, ease(t, cue('pale bluegreen') - 0.6, cue('pale bluegreen') + 0.6), 0.42, 0.25, 0.5);
  label('almost featureless', 104, 300, ease(t, 1, 2), 34, ink, 'left', 'title');
  label('a pale blue-green ball', 1176, 300, on(t, 'pale bluegreen', 1), 28, ink, 'right', 'italic');
  label('Uranus in visible light · Voyager 2, 17 Jan 1986 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function methane(t: number, g: number) {
  night(g, 0.25, 101);
  const x0 = 104,
    x1 = 1176,
    bw = 470;
  const band = (y: number, cut: number, name: string, a: number) => {
    const spec = c.createLinearGradient(x0, 0, x0 + bw, 0);
    ['#6d5fc4', '#5f7fd0', '#7fc9cf', '#cfe7c9', '#ffe1cf', '#f0a58f', '#e0606a'].forEach((col, i) => spec.addColorStop(i / 6, col));
    c.save();
    c.globalAlpha = a;
    c.fillStyle = spec;
    c.fillRect(x0, y, bw, 56);
    c.fillStyle = `rgba(13,10,30,${0.93 * cut})`;
    c.fillRect(x0 + bw * 0.62, y - 2, bw * 0.38 + 2, 60);
    c.restore();
    label(name, x0, y - 16, a, 22, ink);
  };
  band(180, 0, 'sunlight arriving', ease(t, 0.2, 1));
  const eat = on(t, 'absorbs red light', 1.2);
  band(400, eat, 'sunlight reflected: the red is gone', ease(t, 0.8, 1.6));
  label('blue', x0, 490, ease(t, 0.8, 1.6), 18, muted);
  label('red', x0 + bw, 490, ease(t, 0.8, 1.6), 18, muted, 'right');
  arrow(x0 + bw / 2, 250, x0 + bw / 2, 346, '#fff4e8', 2.5);
  label('methane gas absorbs it', x0 + bw / 2 + 16, 306, eat, 22, coral);
  discImage('v2disc', 900, 340, 520, 1.0 + 0.015 * t, 1, 0.41);
  label('what remains looks blue-green', 900, 610, eat, 24, ink, 'center');
  tag('spectrum: schematic');
}
function v2False(t: number) {
  black();
  discImage('v2pair', 640, 340, 660, 1.0 + 0.025 * t, 0, 0.42, 0.75, 0.5);
  const [x, y] = [640, 340];
  ringAt(x - 10, y - 10, 120, on(t, 'darker cap', 1), '#fff4e8', 3);
  label('contrast stretched hard', 104, 300, ease(t, 0.4, 1.2), 30, ink, 'left', 'title');
  label('haze over the sunlit pole', 1176, 300, on(t, 'darker cap', 1), 26, ink, 'right');
  label('false colour · Voyager 2, 17 Jan 1986 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
const summer1986: Scene = (t, g) => {
  wheel(t, g, 0.5, 2, [['1986: the south pole pointed at the Sun', 'south pole pointed']]);
  label('Voyager 2', 640 + 440 + 10, 320 - 90, ease(t, 0.5, 1.3), 20, coral, 'right');
};

// ── 09 Rings found by a blinking star ──────────────────────────────────
function kao(t: number, g: number) {
  photo('kao', 1.0 + 0.02 * t, 0.5, 0.5);
  c.fillStyle = grad(0, 0, 0, 280, ['#0d0a1ee6', '#0d0a1e88', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 320);
  label('Kuiper Airborne Observatory', 104, 150, ease(t, 0.5, 1.3), 34, ink, 'left', 'title');
  label('a telescope aboard NASA’s C-141 · 10 March 1977', 106, 194, ease(t, 1, 1.8), 22, ink);
  label('NASA Ames Research Center, photo AC74-4014-39 (1974)', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
const RINGS_KM: [string, number][] = [
  ['ζ', 39600], ['6', 41837], ['5', 42234], ['4', 42571], ['α', 44718], ['β', 45661], ['η', 47176], ['γ', 47627], ['δ', 48300], ['λ', 50024], ['ε', 51149],
];
function occTrack(t: number, g: number) {
  night(g, 0.2, 107);
  const cx = 640,
    cy = 300,
    R = 92,
    open = 0.62,
    rot = -0.35,
    sy = cy + 66;
  const rings = RINGS_KM.filter(([n]) => 'αβγδε'.includes(n));
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  rings.forEach(([n, km]) => {
    const rr = (R * km) / 25559;
    c.strokeStyle = `rgba(201,185,221,${n === 'ε' ? 0.5 : 0.18})`;
    c.lineWidth = n === 'ε' ? 2.5 : 1;
    c.setLineDash([3, 6]);
    c.beginPath();
    c.ellipse(0, 0, rr, rr * open, 0, 0, tau);
    c.stroke();
  });
  c.setLineDash([]);
  c.restore();
  globe('uranus', cx, cy, R, { lon: g * 0.2 });
  // the star's path relative to the planet
  const x0 = 140,
    x1 = 1140,
    u = lim((t - 0.3) / 10.5, 0, 1),
    sx = mix(x0, x1, u);
  line([[x0, sy], [x1, sy]], '#fff4e822', 1);
  const hidden = (x: number) => {
    const dx = x - cx,
      dy = sy - cy;
    if (dx * dx + dy * dy < R * R) return true;
    const lx = dx * Math.cos(-rot) - dy * Math.sin(-rot),
      ly = dx * Math.sin(-rot) + dy * Math.cos(-rot);
    return rings.some(([n, km]) => {
      const rr = (R * km) / 25559,
        e = Math.sqrt((lx / rr) ** 2 + (ly / (rr * open)) ** 2);
      return Math.abs(e - 1) * rr < (n === 'ε' ? 3.2 : 1.6);
    });
  };
  const blink = hidden(sx);
  lensGlow(sx, sy, 50, '#fff4e8', blink ? 0.05 : 0.8);
  dot(sx, sy, 4, blink ? '#3b3c9a' : '#ffffff');
  // the recorded light curve, drawn as it arrives
  const ty = 560,
    pts: [number, number][] = [];
  for (let x = x0; x <= sx; x += 1) pts.push([x, ty - (hidden(x) ? 0 : 46)]);
  panel(x0 - 20, ty - 80, x1 - x0 + 40, 110, 1);
  line(pts, '#fff4e8', 2);
  label('starlight', x0, ty - 92, ease(t, 0.5, 1.2), 18, muted);
  label('blinks before', 380, ty + 64, on(t, 'blinked out', 1), 20, ink, 'center');
  label('blinks after: a mirror image', 670, ty + 64, on(t, 'mirror image', 1), 20, ink, 'center');
  tag('schematic · the five rings found in 1977, radii to scale');
}
function ringsAppear(t: number, g: number) {
  night(g, 0.3, 109);
  const cx = 640,
    cy = 330,
    R = 90,
    k = ease(t, 0.2, 2.2);
  c.save();
  c.translate(cx, cy);
  c.rotate(-0.35);
  RINGS_KM.slice(1).forEach(([n, km], i) => {
    const rr = (R * km) / 25559,
      a = ease(t, 0.2 + i * 0.15, 0.8 + i * 0.15);
    c.strokeStyle = `rgba(244,236,246,${(n === 'ε' ? 0.95 : 0.55) * a})`;
    c.lineWidth = n === 'ε' ? 3.5 : 1.6;
    c.beginPath();
    c.ellipse(0, 0, rr, rr * 0.62, 0, 0, tau);
    c.stroke();
  });
  c.restore();
  globe('uranus', cx, cy, R, { lon: g * 0.2 });
  lensGlow(cx, cy, 260, '#6d5fc4', 0.25 * k);
  label('Uranus had rings', 640, 590, on(t, 'uranus had rings', 0.8), 40, ink, 'center', 'title');
  tag('schematic');
}

// ── 10 Rings as dark as charcoal ───────────────────────────────────────
function ringCount(t: number, g: number) {
  night(g, 0.3, 113);
  const cx = 560,
    cy = 330,
    R = 62;
  const all: [string, number][] = [...RINGS_KM, ['ν', 67300], ['μ', 97700]];
  const n = Math.round(13 * ease(t, 0.3, 3.2));
  c.save();
  c.translate(cx, cy);
  c.rotate(-0.25);
  all.forEach(([name, km], i) => {
    const rr = (R * km) / 25559;
    c.strokeStyle = i < n ? (name === 'ε' ? '#f4ecf6' : '#c9b9ddaa') : '#c9b9dd22';
    c.lineWidth = name === 'ε' ? 3 : i >= 11 ? 4 : 1.4;
    if (i >= 11) c.globalAlpha = 0.5;
    c.beginPath();
    c.ellipse(0, 0, rr, rr * 0.55, 0, 0, tau);
    c.stroke();
    c.globalAlpha = 1;
  });
  c.restore();
  globe('uranus', cx, cy, R, { lon: g * 0.2 });
  label(String(n), 1060, 330, ease(t, 0.3, 0.8), 96, ink, 'center', 'title');
  label('known rings', 1060, 380, ease(t, 0.3, 0.8), 24, muted, 'center');
  label('most only a few kilometres wide', 104, 590, on(t, 'only a few kilometers', 1), 24, ink);
  tag('schematic · radii to scale');
}
function charcoal(t: number, g: number) {
  night(g, 0.2, 127);
  const rows: [string, number, string][] = [
    ['fresh snow', 80, '#fff4e8'],
    ['the Moon', 12, '#c9b9dd'],
    ['charcoal', 4, '#8f7fa8'],
    ['Uranus’ rings', 2, '#f0878f'],
  ];
  label('how much light is reflected', 104, 150, ease(t, 0.2, 1), 32, ink, 'left', 'title');
  rows.forEach(([n, v, col], i) => {
    const y = 250 + i * 90,
      a = ease(t, 0.4 + i * 0.4, 1.2 + i * 0.4);
    label(n, 320, y + 8, a, 24, i === 3 ? ink : muted, 'right');
    bar(350, y, 760, v, 80, a, col, 40);
    label('~' + v + '%', 370 + (760 * v) / 80, y + 8, a, 22, ink);
  });
  label('they reflect only a few percent of the light', 104, 636, on(t, 'reflect', 1), 22, ink);
  tag('schematic · approximate values');
}
function epsilon(t: number, g: number) {
  black();
  c.save();
  c.globalAlpha = 0.5;
  photo('v2rings', 1.05 + 0.03 * t, 0.5, 0.5);
  c.restore();
  c.fillStyle = grad(0, 0, 0, H, ['#0d0a1ee0', '#0d0a1e55', '#0d0a1ee0']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const cx = 640,
    cy = 1100;
  for (let i = 0; i < 2; i++) {
    const R = 900 + i * 0;
    void R;
  }
  // a band whose width swings between narrow and wide around its orbit
  const pts: [number, number][] = [],
    inner: [number, number][] = [];
  for (let i = 0; i <= 160; i++) {
    const a = Math.PI + 0.35 + (i / 160) * (Math.PI - 0.7),
      w = mix(20, 96, (1 + Math.cos(a * 1 + g * 0.05 - 0.3)) / 2) * 1.4;
    pts.push([cx + 900 * Math.cos(a), cy + 900 * Math.sin(a)]);
    inner.push([cx + (900 - w) * Math.cos(a), cy + (900 - w) * Math.sin(a)]);
  }
  fillPath([...pts, ...inner.reverse()], grad(0, 200, 0, 300, ['#3a3346', '#2a2533']), '#8f7fa8aa', 1.5);
  for (let i = 0; i < 160; i++) {
    const a = Math.PI + 0.35 + hash(i) * (Math.PI - 0.7),
      r = 860 + 60 * hash(i + 4);
    dot(cx + r * Math.cos(a), cy + r * Math.sin(a), 1.3, '#5a5266');
  }
  label('dark as charcoal: about 2% of the light comes back', 640, 200, ease(t, 0.6, 1.4), 22, muted, 'center', 'italic');
  label('epsilon ring', 640, 150, ease(t, 0.3, 1), 34, ink, 'center', 'title');
  label('from about 20 to about 100 km wide', 640, 590, on(t, '100 kilometers', 1), 26, ink, 'center');
  line([[540, 520], [540 + 140, 520]], '#fff4e8', 3);
  label('100 km', 610, 550, ease(t, 1, 2), 18, muted, 'center');
  label('behind: Voyager 2 ring image, Jan 1986 · PIA00142 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
  tag('ring: schematic');
}
function v2Rings(t: number) {
  black();
  skyImage('v2rings', 790, 360, 720, 1.0 + 0.02 * t);
  label('lit from behind', 104, 200, ease(t, 0.3, 1.1), 40, ink, 'left', 'title');
  label('lanes of fine dust', 106, 250, on(t, 'lanes of fine dust', 1), 26, ink);
  label('invisible from Earth', 106, 290, on(t, 'invisible from earth', 1), 22, muted);
  label('Voyager 2, Jan 1986 · PIA00142 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function outerRings(t: number, g: number) {
  night(g, 0.3, 137);
  const cx = 640,
    cy = 330,
    R = 58;
  c.save();
  c.translate(cx, cy);
  c.rotate(-0.25);
  RINGS_KM.forEach(([, km]) => {
    const rr = (R * km) / 25559;
    c.strokeStyle = '#c9b9dd77';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(0, 0, rr, rr * 0.5, 0, 0, tau);
    c.stroke();
  });
  [['ν', 67300], ['μ', 97700]].forEach(([, km], i) => {
    const rr = (R * (km as number)) / 25559,
      a = ease(t, 0.5 + i * 0.6, 1.5 + i * 0.6);
    c.strokeStyle = `rgba(255,217,201,${0.75 * a})`;
    c.lineWidth = 9;
    c.beginPath();
    c.ellipse(0, 0, rr, rr * 0.5, 0, 0, tau);
    c.stroke();
  });
  c.restore();
  globe('uranus', cx, cy, R, { lon: g * 0.2 });
  label('2005: two faint outer rings, found by Hubble', 104, 590, ease(t, 0.4, 1.2), 24, ink);
  tag('schematic · radii to scale');
}

// ── 11 A moon put back together ────────────────────────────────────────
const NEW_MOONS: [string, number][] = [
  ['Cordelia', 49800], ['Ophelia', 53800], ['Bianca', 59200], ['Cressida', 61800], ['Desdemona', 62700], ['Juliet', 64400], ['Portia', 66100], ['Rosalind', 69900], ['Belinda', 75300], ['Puck', 86000],
];
function newMoons(t: number, g: number) {
  night(g, 0.3, 139);
  const cx = 500,
    cy = 350,
    R = 112;
  c.save();
  c.translate(cx, cy);
  c.rotate(-0.25);
  NEW_MOONS.forEach(([, km], i) => {
    const rr = (R * km) / 25559,
      a = ease(t, 0.2 + i * 0.12, 0.6 + i * 0.12);
    c.strokeStyle = `rgba(201,185,221,${0.25 * a})`;
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(0, 0, rr, rr * 0.5, 0, 0, tau);
    c.stroke();
    const ang = g * (0.9 - i * 0.05) + i * 2.1;
    c.globalAlpha = a;
    dot(rr * Math.cos(ang), rr * 0.5 * Math.sin(ang), 4, '#ffd9c9');
    c.globalAlpha = 1;
  });
  c.restore();
  globe('uranus', cx, cy, R, { lon: g * 0.2 });
  const land = cue('10 new moons') + 0.1,
    n = Math.round(10 * ease(t, Math.min(0.1, land - 0.8), land));
  label(String(n), 1050, 330, 1, 96, n === 10 && t < land + 2.5 ? lime : ink, 'center', 'title');
  label('new moons', 1050, 380, 1, 24, muted, 'center');
  tag('schematic · orbits to scale');
}
function mirandaPhoto(t: number) {
  black();
  skyImage('miranda', 780, 360, 740, 1.0 + 0.025 * t);
  label('Miranda', 104, 200, ease(t, 0.3, 1.1), 48, ink, 'left', 'title');
  label('about 500 km across', 106, 250, on(t, '500 kilometers', 1), 24, ink);
  label('broken apart and', 106, 294, on(t, 'broken apart', 1), 22, muted, 'left', 'italic');
  label('stuck back together?', 106, 326, on(t, 'broken apart', 1), 22, muted, 'left', 'italic');
  label('Voyager 2, 24 Jan 1986 · PIA01490 · NASA/JPL/USGS', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function mirandaClose(t: number) {
  photo('mirandaclose', 1.2 + 0.03 * t, 0.62, 0.42);
  c.fillStyle = grad(0, 0, 0, 280, ['#0d0a1ed0', '#0d0a1e70', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 320);
  label('grooved patches', 104, 150, ease(t, 0.3, 1.1), 36, ink, 'left', 'title');
  label('with sharp corners', 106, 194, on(t, 'sharp corners', 1), 24, ink);
  label('Miranda, Voyager 2, 24 Jan 1986 · PIA00043 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function verona(t: number) {
  const z = 1.0 + 0.015 * t;
  photo('verona', z, 0.6, 0.62);
  const [x, y] = framedPoint(P.verona, W / 2, H / 2, W + 80, H + 80, z, 0.6, 0.62, 0.8, 0.66);
  c.fillStyle = grad(0, 0, 0, 300, ['#0d0a1ed0', '#0d0a1e70', '#0d0a1e00']);
  c.fillRect(-40, -40, W + 80, 340);
  void x;
  void y;
  label('faulted terrain on Miranda', 104, 150, ease(t, 0.2, 1), 36, ink, 'left', 'title');
  label('one cliff, Verona Rupes: estimated up to about {20 km} high', 106, 196, on(t, 'up to about 20', 1), 22, t < cue('up to about 20') + 2.6 ? lime : ink);
  label('Miranda, Voyager 2, 24 Jan 1986 · PIA00044 · NASA/JPL', 104, 636, ease(t, 0.5, 1.5), 18, muted);
  void O;
}
function quietMoons(t: number, g: number) {
  black();
  moonRow(t);
  label('quiet today?', 640, 160, on(t, 'quiet today', 1), 40, ink, 'center', 'title');
  label('the evidence came from the magnetic field', 640, 580, on(t, 'strangest discovery', 1), 24, ink, 'center');
}
// ── 12 A magnetic field in the wrong place ─────────────────────────────
function earthField(t: number, g: number) {
  night(g, 0.3, 151);
  fieldLines(640, 340, 130, 0.19, 0, 0, ease(t, 0.3, 1.3), 4, '#a99cf0');
  globe('earth', 640, 340, 130, { lon: g * 0.3, roll: 0.41 });
  label('Earth', 640, 100 + 44, 1, 28, ink, 'center', 'title');
  label('magnetic poles near the geographic poles', 104, 590, ease(t, 0.5, 1.3), 24, ink);
  label('the field comes from near the centre', 104, 636, on(t, 'near the center', 1), 22, ink);
  tag('schematic');
}
function fieldPhoto(t: number) {
  black();
  const z = 1.0 + 0.012 * t;
  skyImage('v2approach', 560, 350, 560, z);
  // In Voyager's approach view the spin pole points almost at the camera.
  const [cx, cy] = framedPoint(P.v2approach, 560, 350, 560, 560, z, 0.5, 0.5, 0.491, 0.496),
    r = 185 * z;
  dot(cx, cy, 6, '#fff4e8');
  label('spin pole', cx + 14, cy - 14, ease(t, 0.8, 1.6), 20, ink);
  const k = on(t, 'about 60', 1);
  const mx = cx + r * Math.sin(1.05) * 0.95,
    my = cy + 40;
  c.strokeStyle = `rgba(255,244,232,${k})`;
  c.lineWidth = 2.5;
  c.setLineDash([8, 8]);
  c.beginPath();
  c.moveTo(cx, cy);
  c.lineTo(mx, my);
  c.stroke();
  c.setLineDash([]);
  ringAt(mx, my, 16, k, '#f0878f', 4);
  label('magnetic pole', mx + 20, my + 40, k, 20, coral);
  label('field tilted about {60°}', 1176, 200, k, 30, t < cue('about 60') + 2.6 ? lime : ink, 'right', 'title');
  label('from the spin axis', 1176, 240, k, 22, ink, 'right');
  label('Uranus · Voyager 2, 10 Jan 1986 · PIA01360 · NASA/JPL · markers schematic', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
function offsetDipole(t: number, g: number) {
  night(g, 0.35, 157);
  const x = 600,
    y = 340,
    r = 180,
    k = ease(t, 0.5, 4.5);
  const mt = -1.05 + 0.06 * Math.sin(g * 0.8);
  const ox = 0.33 * k * Math.sin(-mt),
    oy = -0.33 * k * Math.cos(-mt) * -1;
  fieldLines(x, y, r * 0.55, mt, (ox * r) / (r * 0.55), (oy * r) / (r * 0.55), 0.9, 4, '#a99cf0', 1.6);
  sphere(x, y, r, ['#3b3c9a', '#1e1f55', '#120f2c']);
  c.strokeStyle = '#c9b9dd55';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.stroke();
  c.setLineDash([10, 8]);
  line([[x, y - r * 1.5], [x, y + r * 1.5]], '#fff4e8aa', 2);
  c.setLineDash([]);
  dot(x, y, 5, '#fff4e8');
  // the magnet
  const mx = x + ox * r,
    my = y + oy * r;
  c.save();
  c.translate(mx, my);
  c.rotate(mt);
  c.fillStyle = '#f0878f';
  c.fillRect(-14, -60, 28, 60);
  c.fillStyle = '#a99cf0';
  c.fillRect(-14, 0, 28, 60);
  c.restore();
  label('centre', x - 16, y + 30, 1, 18, muted, 'right');
  label('shifted a third of the way to the surface', 104, 590, on(t, 'a third of the way', 1), 24, ink);
  label('spin axis', x + 10, y - r * 1.5 + 4, 1, 18, muted);
  tag('schematic');
}
function fieldStrength(t: number, g: number) {
  night(g, 0.3, 163);
  const x = 640,
    y = 330,
    r = 190;
  globe('uranus', x, y, r, { lon: g * 0.2 });
  const k = ease(t, 0.3, 1.5);
  const gr = c.createLinearGradient(x - r, y, x + r, y);
  gr.addColorStop(0, `rgba(240,135,143,${0.55 * k})`);
  gr.addColorStop(1, `rgba(59,60,154,${0.1 * k})`);
  c.fillStyle = gr;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
  label('strong', x - r - 30, y - 20, k, 30, coral, 'right', 'title');
  label('weak', x + r + 30, y - 20, k, 30, lilac, 'left', 'title');
  label('about 10× stronger on one side', 640, 590, on(t, '10 times stronger', 1), 28, ink, 'center');
  tag('schematic');
}
function swingField(t: number, g: number) {
  night(g, 0.3, 167);
  const x = 640,
    y = 340,
    r = 120,
    ph = t * 0.9;
  const tilt = 1.05 * Math.cos(ph),
    off = 0.3 * Math.sin(ph);
  fieldLines(x, y, r, tilt, off, 0, 0.9, 5, '#a99cf0');
  uranus(x, y, r, { tilt: 0, axis: 1, spin: ph, rings: 0.5, open: 0.15 });
  label('as it spins, the field swings around', 104, 590, ease(t, 0.3, 1.1), 26, ink);
  tag('schematic');
}

// ── 13 A tail twisted like a corkscrew ─────────────────────────────────
function bubble(t: number, g: number) {
  night(g, 0.2, 173);
  sunAt(-160, 360, 140);
  const px = 560,
    py = 360,
    flat = on(t, 'presses the bubble', 1.4),
    stretch = on(t, 'long tail', 2);
  // the boundary always runs past the right edge, so its fill never ends in a straight cut
  const b = bubblePath(px, py, mix(300, 240, flat), 1500, mix(0.62, 0.5, stretch));
  fillPath(b, grad(px - 300, 0, 1300, 0, ['#6d5fc466', '#3b3c9a33', '#1e1f5522']), '#a99cf0cc', 3);
  wind(g, 0, 1280, 60, 660, 1, ease(t, 0.5, 1.5));
  fieldLines(px, py, 70, TILT - 1.05, 0.3, 0, 0.75, 4, '#c9b9dd', 1.2);
  uranus(px, py, 72, { tilt: TILT, axis: 0.7, rings: 0.5, open: 0.2, spin: g });
  label('solar wind', 104, 160, on(t, 'solar wind', 1), 26, blush);
  label('magnetosphere', px + 180, py - 230, on(t, 'called a magnetosphere', 1), 26, ink, 'center');
  label('pressed flat toward the Sun', 104, 560, flat, 24, ink);
  label('stretched into a tail', 1176, 560, stretch, 24, ink, 'right');
  tag('schematic');
}
function corkscrew(t: number, g: number) {
  night(g, 0.2, 179);
  sunAt(-140, 360, 110);
  wind(g, 0, 1280, 100, 620, 0.8, 0.6);
  const px = 230,
    py = 360;
  for (const s of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 300; i++) {
      const u = i / 300,
        x = px + 40 + u * 1100,
        a = u * 14 - g * 1.4 + s,
        amp = 40 + 90 * u;
      pts.push([x, py + amp * Math.sin(a)]);
    }
    for (let i = 1; i < pts.length; i++) {
      const u = i / 300,
        a = u * 14 - g * 1.4 + s,
        depth = (Math.cos(a) + 1) / 2;
      c.strokeStyle = `rgba(${Math.round(mix(80, 240, depth))},${Math.round(mix(70, 135, depth))},${Math.round(mix(160, 143, depth))},${0.35 + 0.6 * depth})`;
      c.lineWidth = 2 + 6 * depth;
      c.beginPath();
      c.moveTo(pts[i - 1][0], pts[i - 1][1]);
      c.lineTo(pts[i][0], pts[i][1]);
      c.stroke();
    }
  }
  uranus(px, py, 50, { tilt: TILT, axis: 0.8, spin: g * 1.4 });
  label('a corkscrew tail', 104, 160, on(t, 'corkscrew', 1), 34, ink, 'left', 'title');
  label('millions of kilometres downwind', 1176, 590, on(t, 'millions of kilometers', 1), 24, ink, 'right');
  tag('schematic');
}

// ── 14 Radiation with nothing to feed it ───────────────────────────────
function belts(t: number, g: number) {
  night(g, 0.3, 181);
  const x = 520,
    y = 350,
    r = 90;
  fieldLines(x, y, r, 1.05, 0.3, 0, 0.5, 4, '#a99cf0');
  for (let i = 0; i < 240; i++) {
    const L = 1.7 + 1.4 * hash(i),
      th = (hash(i + 3) * 2 - 1) * 0.9 + Math.PI / 2,
      ph = g * (1 + hash(i + 9)) + hash(i) * tau,
      rr = r * L * Math.sin(th) ** 2;
    const lx = rr * Math.sin(th) * Math.cos(ph),
      ly = -rr * Math.cos(th);
    const a = 1.05;
    c.globalAlpha = 0.6 * ease(t, 0.5, 2);
    dot(x + lx * Math.cos(a) - ly * Math.sin(a) + 0.3 * r, y + lx * Math.sin(a) + ly * Math.cos(a), 1.8, '#f0878f');
  }
  c.globalAlpha = 1;
  uranus(x, y, r, { tilt: TILT, spin: g * 0.5 });
  // rank card
  panel(860, 200, 320, 260, on(t, 'second only', 1));
  const rank: [string, number][] = [['Jupiter', 1], ['Uranus', 0.8], ['Saturn', 0.45], ['Earth', 0.3]];
  rank.forEach(([n, v], i) => {
    const a = on(t, 'second only', 1);
    label(n, 880, 250 + i * 52, a, 20, n === 'Uranus' ? ink : muted);
    bar(990, 244 + i * 52, 170, v, 1, a, n === 'Uranus' ? '#f0878f' : '#6d5fc4', 22);
  });
  label('belt intensity, ranked', 880, 486, on(t, 'second only', 1), 18, muted);
  label('intense belts of trapped electrons', 104, 590, on(t, 'trapped electrons', 1), 24, ink);
  tag('schematic');
}
function emptyPlasma(t: number, g: number) {
  night(g, 0.25, 191);
  const items: [string, number, number, string][] = [
    ['Jupiter', 230, 260, 'jupiter'],
    ['Saturn', 640, 180, 'saturn'],
    ['Uranus', 1050, 8, 'uranus'],
  ];
  items.forEach(([n, x, count, b], i) => {
    const a = ease(t, 0.3 + i * 0.5, 1.1 + i * 0.5);
    c.save();
    c.globalAlpha = a;
    const pts = bubblePath(x + 10, 330, 120, 160, 0.5);
    fillPath(pts, '#3b3c9a33', '#a99cf088', 2);
    for (let k = 0; k < count; k++) {
      const ang = hash(k + i * 400) * tau + g * 0.3,
        rr = 50 + 85 * hash(k * 3 + i);
      dot(x + rr * Math.cos(ang), 330 + rr * 0.75 * Math.sin(ang), 1.6, '#ffd9c9');
    }
    globe(b as 'jupiter' | 'saturn' | 'uranus', x, 330, 34, { lon: g * 0.3 });
    c.restore();
    label(n, x, 520, a, 24, i === 2 ? coral : ink, 'center');
  });
  label('plasma: thin gas of charged particles', 104, 590, on(t, 'the thin gas', 1), 22, ink);
  label('Uranus: almost empty', 1176, 590, on(t, 'almost empty', 1), 22, coral, 'right');
  tag('schematic');
}
function deadMoons(t: number, g: number) {
  black();
  moonRow(t, 0, on(t, 'as if the moons', 1));
  label('as if the moons were dead', 640, 160, on(t, 'as if the moons', 1), 36, ink, 'center', 'title');
  label('fierce radiation, and nothing to feed it', 640, 580, on(t, 'fierce radiation', 1), 26, ink, 'center');
}
function brokeRules(t: number, g: number) {
  black();
  c.save();
  c.globalAlpha = 0.75;
  skyImage('hstaurora2', 640, 330, 640, 1.0 + 0.03 * t);

  c.restore();
  c.fillStyle = grad(0, 0, 0, H, ['#0d0a1ed0', '#0d0a1e40', '#0d0a1ed0']);
  c.fillRect(-40, -40, W + 80, H + 80);
  const x0 = 200,
    x1 = 1080,
    y = 470,
    u = ease(t, 0.3, 3.4);
  line([[x0, y], [x1, y]], '#c9b9dd77', 5);
  line([[x0, y], [mix(x0, x1, u), y]], '#f0878f', 5);
  lensGlow(mix(x0, x1, u), y, 40, '#f0878f', 0.5 + 0.2 * Math.sin(g * 3));
  label('1986', x0, y + 50, 1, 26, ink, 'center', 'title');
  label('2024', x1, y + 50, u, 26, ink, 'center', 'title');
  if (u < 0.97) label(String(Math.round(mix(1986, 2024, u))), mix(x0, x1, u), y - 30, 1, 22, ink, 'center');
  label('a magnetosphere that broke the rules', 640, 180, on(t, 'broke the rules', 1), 36, ink, 'center', 'title');
  label('for nearly 40 years', 640, 226, on(t, 'for nearly', 1), 24, ink, 'center', 'italic');
  label('Uranus’ aurora · Hubble, 24 Oct 2022 · ESA/Hubble, NASA, L. Lamy, L. Sromovsky', 104, 636, ease(t, 0.5, 1.5), 18, muted);
  tag('timeline: schematic', 1);
}

function moonRow(t: number, warm = 0, dim = 0) {
  const moons: [string, string][] = [['mirandarow', 'Miranda'], ['arielrow', 'Ariel'], ['umbriel', 'Umbriel'], ['titania', 'Titania'], ['oberon', 'Oberon']];
  moons.forEach(([k, n], i) => {
    const x = 104 + 107 + i * 214,
      a = ease(t, -0.35 + i * 0.12, 0.25 + i * 0.12);
    c.save();
    c.globalAlpha = a * (1 - 0.55 * dim);
    discImage(k, x, 350, 214, 0.97 + 0.02 * t, 0, 0.43);
    c.restore();
    if (warm > 0.01 && i < 2) lensGlow(x, 350, 150, '#f0878f', 0.45 * warm);
    label(n, x, 500, a, 22, ink, 'center');
  });
  label('Voyager 2, Jan 1986 · PIA18185, PIA01534, PIA00040, PIA00036, PIA00034 · NASA/JPL, USGS', 104, 636, ease(t, 0, 1), 18, muted);
}

function auroraField(t: number) {
  black();
  skyImage('hstaurora0', 780, 350, 640, 1.04 + 0.025 * t);
  label('a planet’s magnetic field', 104, 200, ease(t, 0.3, 1.1), 34, ink, 'left', 'title');
  label('Uranus’ aurora, seen by Hubble', 106, 246, ease(t, 0.6, 1.4), 22, ink);
  label('glows where the field meets the air', 106, 284, ease(t, 0.9, 1.7), 20, muted, 'left', 'italic');
  label('Hubble, 8 Oct 2022 · ESA/Hubble, NASA, L. Lamy, L. Sromovsky · CC BY 4.0', 104, 636, ease(t, 0.5, 1.5), 18, muted);
}
export const part1: Record<string, Scene> = {
  auroraField: (t) => auroraField(t),
  openPlate: (t) => openPlate(t),
  oddTilt,
  oddCold,
  oddField,
  oddVisit,
  promise: (t) => promise(t),
  title: (t) => title(t),
  rollTops,
  tiltCompare,
  rollOrbit,
  bullseye,
  seasonWheel,
  poleSun: (t) => poleSun(t),
  seasonNight,
  polarClock,
  lifeline,
  equinoxDay,
  impact,
  debrisDisk,
  lostMoon,
  twoIdeas,
  thermo,
  neptunePhoto: (t) => neptunePhoto(t),
  sunlight,
  twinGlow,
  ledgerNeptune,
  ledgerUranus,
  fourGiants,
  interiorCut,
  textbook,
  grandTour,
  flybyPhoto: (t) => flybyPhoto(t),
  newsDays,
  v2True: (t) => v2True(t),
  methane,
  v2False: (t) => v2False(t),
  summer1986,
  kao,
  occTrack,
  ringsAppear,
  ringCount,
  charcoal,
  epsilon,
  v2Rings: (t) => v2Rings(t),
  outerRings,
  newMoons,
  mirandaPhoto: (t) => mirandaPhoto(t),
  mirandaClose: (t) => mirandaClose(t),
  verona: (t) => verona(t),
  quietMoons,
  earthField,
  fieldPhoto: (t) => fieldPhoto(t),
  offsetDipole,
  fieldStrength,
  swingField,
  bubble,
  corkscrew,
  belts,
  emptyPlasma,
  deadMoons,
  brokeRules,
};
export { wheel, TILT, NEW_MOONS, RINGS_KM, ledger, moonRow };
void [plum, wine, brick, ice, muted];
