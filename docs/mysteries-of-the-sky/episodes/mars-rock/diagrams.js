// Drawn shots for mars-rock: the evidence board, how a spot can grow, the buried mud, the atom test.
const PALE = '#efe3cf', RED = '#a8482c', INK = '#1d2a33';

function backdrop(k, dark = 0.8) {
  const z = 1.5 + 0.12 * (k.t / Math.max(1, k.dur));
  k.pic('spots', 0, 0, k.W, k.H, z, 0.42, 0.45);
  k.c.fillStyle = `rgba(9,11,18,${dark})`; k.c.fillRect(0, 0, k.W, k.H);
}

const FOR = [
  { label: 'Bog minerals', pic: ['spots', 9, 0.351, 0.36], cue: 'right minerals' },
  { label: 'Rust eaten away', pic: ['bactube', 2.6, 0.575, 0.455] },
  { label: 'Carbon', pic: ['i320', 2.2, 0.42, 0.42] },
];
const AGAINST = [{ label: 'Heat', draw: 'heat' }, { label: 'Acid', draw: 'acid' }, { label: 'Carbon chemistry', draw: 'mol' }];

function glyph(k, kind, x, y, w, h) {
  const { c } = k, cx = x + w / 2, cy = y + h / 2; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (kind === 'heat') {
    const g = c.createLinearGradient(0, y + h, 0, y); g.addColorStop(0, '#ffb13d'); g.addColorStop(0.45, '#c8401d'); g.addColorStop(1, '#2a1113'); c.fillStyle = g; c.fillRect(x, y, w, h);
    for (let i = 0; i < 5; i++) { const p = []; for (let j = 0; j <= 20; j++) p.push([x + w * (0.14 + 0.18 * i) + 9 * Math.sin(j * 0.7 + k.t * 3 + i), y + h * (0.9 - 0.038 * j)]); k.line(p, 'rgba(255,232,180,.75)', 7); }
  } else if (kind === 'acid') {
    c.fillStyle = '#16351f'; c.fillRect(x, y, w, h); c.fillStyle = '#9fd84a'; c.beginPath(); c.moveTo(x, y + h);
    for (let j = 0; j <= 30; j++) c.lineTo(x + (w * j) / 30, y + h * 0.56 + 7 * Math.sin(j * 0.6 + k.t * 2.4)); c.lineTo(x + w, y + h); c.fill();
    for (let i = 0; i < 9; i++) { const u = (k.t * 0.35 + k.hash(i)) % 1; c.globalAlpha = 0.8 * (1 - u); c.fillStyle = '#e6ffb0'; c.beginPath(); c.arc(x + w * (0.1 + 0.8 * k.hash(i + 4)), y + h * (0.95 - 0.5 * u), 5 + 6 * k.hash(i + 8), 0, k.tau); c.fill(); }
  } else {
    c.fillStyle = '#1b2230'; c.fillRect(x, y, w, h); c.translate(cx, cy); c.rotate(0.12 * Math.sin(k.t * 0.8));
    const r = 42, P = []; for (let q = 0; q < 3; q++) { const ox = (q - 1) * r * 1.74, a = []; for (let i = 0; i < 7; i++) a.push([ox + r * Math.sin((i * k.tau) / 6), (q === 1 ? 0 : 0) + r * Math.cos((i * k.tau) / 6)]); k.line(a, '#8fa6bb', 7); P.push(...a.slice(0, 6)); }
    for (const [px, py] of P) k.ball(px, py, 12, '#e9eef5', '#4a5563');
  }
  c.restore();
}

function card(k, d, x, y, u, tilt, stamp = 0, word = 'NO TRACE') {
  if (u <= 0) return; const { c } = k, w = 262, h = 336;
  c.save(); c.globalAlpha = Math.min(1, u * 1.6); c.translate(x + w / 2, y + h / 2 - (1 - u) * 90); c.rotate(tilt + (1 - u) * 0.14); c.scale(1 + (1 - u) * 0.22, 1 + (1 - u) * 0.22); c.translate(-w / 2, -h / 2);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 34; c.shadowOffsetY = 14; c.fillStyle = '#f2ece0'; c.fillRect(0, 0, w, h); c.shadowColor = 'transparent';
  if (d.pic) k.pic(d.pic[0], 14, 14, w - 28, 244, d.pic[1], d.pic[2], d.pic[3]); else glyph(k, d.draw, 14, 14, w - 28, 244);
  c.font = '750 28px Archivo'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(d.label, w / 2, 297);
  k.disc && (c.fillStyle = k.accent, c.beginPath(), c.arc(w / 2, 4, 11, 0, k.tau), c.fill());
  if (stamp > 0) { c.translate(w / 2, 140); c.rotate(-0.2); const s = 1 + (1 - stamp) * 0.9; c.scale(s, s); c.globalAlpha *= stamp; c.fillStyle = 'rgba(13,16,24,.84)'; c.fillRect(-124, -34, 248, 68); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(-124, -34, 248, 68); c.font = '800 36px Archivo'; c.fillStyle = '#fff'; c.fillText(word, 0, 3, 232); }
  c.restore();
}

/** args.mode: "for" (three clues land), "against" (three recipes land), "trace" (heat and acid are stamped), "verdict" (everything) */
export function board(k) {
  const m = k.args.mode, { c } = k; backdrop(k, 0.78); c.save(); k.push(0.95, 0.99);
  const at = (p, d) => { const t = k.cue(p); return t === Infinity ? d : t; };
  const L = m === 'for' ? [0.15, 0.75, 1.35] : m === 'against' ? [-9, -9, -9] : [-9, -9, -9], R = m === 'for' ? null : m === 'against' ? [0.1, 0.6, 1.1] : [-9, -9, -9];
  k.text('COULD BE LIFE', 480, 290, { size: 56, weight: 800, align: 'center', color: PALE });
  k.text('COULD BE CHEMISTRY', 1440, 290, { size: 56, weight: 800, align: 'center', color: PALE, alpha: m === 'for' ? 0.35 : 1 });
  k.line([[960, 240], [960, 850]], 'rgba(255,255,255,.35)', 3);
  FOR.forEach((d, i) => card(k, d, 62 + i * 292, 410 + (i % 2) * 34, k.out(k.t, L[i], 0.45), [-0.05, 0.03, -0.02][i]));
  if (R) AGAINST.forEach((d, i) => {
    const s = (i < 2 && m === 'trace') || m === 'verdict' ? (m === 'verdict' ? k.out(k.t, at(['heat left', 'acid left', 'the last one works'][i], [0.4, 1.4, 99][i]), 0.3) : k.out(k.t, 0.4 + i * 0.7, 0.3)) : 0;
    card(k, d, 1022 + i * 292, 444 - (i % 2) * 34, k.out(k.t, R[i], 0.45), [0.04, -0.03, 0.05][i], s, i === 2 ? 'NOT SHOWN' : 'NO TRACE');
  });
  c.restore();
}

/** How such a spot can grow in mud on Earth: carbon, microbes, fading rust, a dark ring. */
export function grow(k) {
  const { c, W, H } = k, cx = W * 0.5, cy = H * 0.52, a = k.ease(k.t, 0.4, k.dur * 0.75), b = k.ease(k.t, k.dur * 0.45, k.dur * 0.95);
  k.push(1, 1.09); c.fillStyle = RED; c.fillRect(-60, -60, W + 120, H + 120);
  for (let i = 0; i < 2600; i++) { const x = k.hash(i) * W * 1.06 - W * 0.03, y = k.hash(i + 0.37) * H * 1.06 - H * 0.03, r = 2 + 6 * k.hash(i + 7); c.globalAlpha = 0.28; c.fillStyle = k.hash(i + 2) > 0.5 ? '#d0704a' : '#6e2614'; c.beginPath(); c.arc(x, y, r, 0, k.tau); c.fill(); } c.globalAlpha = 1;
  const edge = (q, th) => q * (1 + 0.09 * Math.sin(th * 3 + 1) + 0.06 * Math.sin(th * 7) + 0.03 * Math.sin(th * 13)), R = 60 + 285 * a;
  const blob = (q) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const th = (i / 90) * k.tau, r = edge(q, th); c.lineTo(cx + r * Math.cos(th), cy + r * Math.sin(th)); } c.closePath(); };
  c.save(); c.shadowColor = PALE; c.shadowBlur = 60; c.globalAlpha = 0.94 * k.ease(k.t, 0.2, 1.4); c.fillStyle = '#dcc7a4'; blob(R); c.fill(); c.restore();
  for (let i = 0; i < 620; i++) { const th = k.hash(i + 20) * k.tau, r = R * Math.sqrt(k.hash(i + 31)) * 0.96; c.globalAlpha = 0.3 * a; c.fillStyle = k.hash(i) > 0.5 ? '#fff4dc' : '#a58e6c'; c.beginPath(); c.arc(cx + r * Math.cos(th), cy + r * Math.sin(th), 3 + 4 * k.hash(i + 3), 0, k.tau); c.fill(); }
  for (let i = 0; i < 420; i++) { const th = k.hash(i + 50) * k.tau, u = k.clamp(b * 1.5 - k.hash(i + 61) * 0.5), r = edge(R, th) + 34 * (k.hash(i + 71) - 0.5); c.globalAlpha = u; c.fillStyle = k.hash(i + 5) > 0.4 ? '#22323f' : '#3c5566'; c.beginPath(); c.arc(cx + r * Math.cos(th), cy + r * Math.sin(th), (6 + 13 * k.hash(i + 81)) * u, 0, k.tau); c.fill(); }
  c.globalAlpha = 1; for (let i = 0; i < 26; i++) { const s = 24 * (1 - 0.6 * a); c.fillStyle = '#17120f'; c.beginPath(); c.arc(cx + 46 * (k.hash(i + 90) - 0.5) * 2, cy + 40 * (k.hash(i + 95) - 0.5) * 2, s * (0.4 + 0.6 * k.hash(i + 99)), 0, k.tau); c.fill(); }
  for (let i = 0; i < 34; i++) { const th = k.hash(i + 120) * k.tau + 0.25 * k.t * (k.hash(i + 125) - 0.5), r = R * (0.32 + 0.6 * k.hash(i + 130)); c.save(); c.translate(cx + r * Math.cos(th), cy + r * Math.sin(th)); c.rotate(th * 3 + Math.sin(k.t * 2 + i) * 0.5); c.globalAlpha = k.ease(k.t, 0.3 + i * 0.03, 1 + i * 0.03); c.strokeStyle = '#4f8f86'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.stroke(); c.restore(); }
  const tag = (s, x, y, tx, ty, u) => { if (u <= 0) return; k.line([[x, y], [tx, ty]], '#fff', 4, u); k.text(s, x + (x < cx ? -16 : 16), y, { size: 44, weight: 750, align: x < cx ? 'right' : 'left', alpha: u }); };
  tag('Old carbon', 560, 300, cx - 20, cy - 14, k.out(k.t, 0.5, 0.6)); tag('Red fades', 1360, 330, cx + R * 0.55, cy - R * 0.3, k.ease(k.t, k.dur * 0.3, k.dur * 0.42)); tag('New minerals', 1400, 830, cx + R * 0.8, cy + R * 0.66, k.ease(k.t, k.dur * 0.6, k.dur * 0.7));
}

/** The mud would have to sink about five kilometres to get hot enough. */
export function buried(k) {
  const { c, W, H } = k, u = k.ease(k.t, 0.6, Math.min(4.2, k.dur * 0.75)), top = 250, y = top + 30 + u * 640;
  k.pic('bapano', 0, 0, W, top + 10, 1, 0.5, 0.42);
  const g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, '#8f4a30'); g.addColorStop(0.5, '#6a2c1d'); g.addColorStop(1, '#c4451c'); c.fillStyle = g; c.fillRect(0, top, W, H - top);
  for (let i = 0; i < 15; i++) { const p = [], yy = top + 28 + i * 56; for (let j = 0; j <= 40; j++) p.push([(W * j) / 40, yy + 8 * Math.sin(j * 0.45 + i * 1.7) + 5 * Math.sin(j * 1.1 + i)]); k.line(p, i % 2 ? 'rgba(255,205,160,.16)' : 'rgba(20,6,4,.3)', 9 + 10 * k.hash(i)); }
  k.glow(W * 0.5, H + 60, 700, '#ff8a2a', 0.5 + 0.08 * Math.sin(k.t * 2));
  k.pic('spots', 560, y - 34, 800, 74, 1.4, 0.42, 0.4, { r: 10 }); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.roundRect(560, y - 34, 800, 74, 10); c.stroke();
  k.arrow(480, top + 20, 480, y, '#fff', 7, k.ease(k.t, 0.5, 1)); k.text(`${(5 * u).toFixed(1)} km down`, 440, Math.max(top + 90, (top + y) / 2), { size: 64, weight: 800, align: 'right' });
  k.text(`${Math.round(150 * u)} °C`, 1420, y + 4, { size: 72, weight: 800, color: u > 0.98 ? '#ffd27a' : '#fff' });
}

/** Light and heavy atoms: living things take more of the light ones. */
export function atoms(k) {
  const { c, W, H } = k; backdrop(k, 0.84); k.push(1, 1.04); const cx = W * 0.5, cy = H * 0.53;
  c.save(); c.strokeStyle = '#7fc7ba'; c.lineWidth = 8; c.fillStyle = 'rgba(80,160,146,.18)'; c.beginPath(); for (let i = 0; i <= 80; i++) { const th = (i / 80) * k.tau, r = 1 + 0.025 * Math.sin(th * 5 + k.t * 1.6); c.lineTo(1330 + 330 * r * Math.cos(th), cy + 270 * r * Math.sin(th)); } c.closePath(); c.fill(); c.stroke(); c.restore();
  let n = 0; for (let i = 0; i < 48; i++) {
    const heavy = i % 2 === 0, inn = k.hash(i + 11) < (heavy ? 0.22 : 0.86), t0 = 0.8 + 2.6 * k.hash(i + 21), u = inn ? k.ease(k.t, t0, t0 + 1.5) : 0;
    const x0 = 150 + 620 * k.hash(i + 31), y0 = cy - 250 + 500 * ((Math.floor(i / 2) * 7 % 24) / 24) + 14 * Math.sin(k.t * 1.1 + i), a = k.hash(i + 51) * k.tau, r = Math.sqrt(k.hash(i + 61)) * 0.78;
    k.ball(k.mix(x0, 1330 + 330 * r * Math.cos(a), u), k.mix(y0, cy + 270 * r * Math.sin(a), u), heavy ? 31 : 19, heavy ? '#f0a27a' : '#f6ecd8', heavy ? '#7c2d16' : '#8b7a5c');
  }
  k.text('In the mud', 460, 160, { size: 52, weight: 780, align: 'center' }); k.text('Taken in by a living cell', 1330, 160, { size: 52, weight: 780, align: 'center', color: '#a8e6da' });
  k.ball(330, 965, 19, '#f6ecd8', '#8b7a5c'); k.text('light atom', 366, 967, { size: 38 }); k.ball(640, 965, 31, '#f0a27a', '#7c2d16'); k.text('heavy atom', 688, 967, { size: 38 });
}
