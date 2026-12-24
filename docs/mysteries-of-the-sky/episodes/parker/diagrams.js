// Sun side is always on the left.
const HOT = '#ffb23e', RED = '#F2332B', SUN = '#ffd27a', BODY = '#cfd6e2';

/** Sunlight as moving dashes from the left, stopped at x1(y). */
function light(k, x1, y0, y1, n = 16, a = 0.8) {
  const { c, t } = k;
  for (let i = 0; i < n; i++) {
    const y = k.mix(y0, y1, (i + 0.5) / n), e = x1(y);
    c.save(); c.globalAlpha = a * (0.55 + 0.45 * k.hash(i)); c.strokeStyle = SUN; c.lineWidth = k.H * 0.0045; c.lineCap = 'round';
    c.setLineDash([k.H * 0.05, k.H * 0.035]); c.lineDashOffset = -t * k.H * 0.55 - i * 37; c.beginPath(); c.moveTo(-60, y); c.lineTo(e, y); c.stroke(); c.restore();
  }
}
/** The probe from the side at 0,0 (centre of the shield), s = height of the shield. */
function probe(k, s, heat = 1) {
  const { c } = k; c.save(); c.lineJoin = 'round';
  // struts, body, tank end
  c.strokeStyle = '#8d97aa'; c.lineWidth = s * 0.012;
  for (const y of [-0.28, -0.09, 0.09, 0.28]) { c.beginPath(); c.moveTo(s * 0.07, y * s * 1.3); c.lineTo(s * 0.32, y * s * 0.62); c.stroke(); }
  const r = (x, y, w, h, a, b) => { const g = c.createLinearGradient(0, y * s, 0, (y + h) * s); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.roundRect(x * s, y * s, w * s, h * s, s * 0.015); c.fill(); };
  r(0.2, -0.235, 0.13, 0.47, '#e9edf4', '#8b94a6'); r(0.33, -0.2, 0.62, 0.4, '#e2c27c', '#7c5a24'); r(0.95, -0.12, 0.07, 0.24, '#aab3c2', '#5b6475');
  c.strokeStyle = 'rgba(60,40,10,.45)'; c.lineWidth = s * 0.006; for (const x of [0.48, 0.64, 0.8]) { c.beginPath(); c.moveTo(x * s, -0.2 * s); c.lineTo(x * s, 0.2 * s); c.stroke(); }
  // folded solar wings
  for (const d of [-1, 1]) { c.fillStyle = '#31508f'; c.beginPath(); c.moveTo(0.42 * s, d * 0.2 * s); c.lineTo(0.86 * s, d * 0.31 * s); c.lineTo(0.88 * s, d * 0.275 * s); c.lineTo(0.46 * s, d * 0.17 * s); c.fill(); }
  // shield
  const g = c.createLinearGradient(-0.03 * s, 0, 0.08 * s, 0); g.addColorStop(0, '#fff3d0'); g.addColorStop(0.25, k.t >= 0 ? HOT : BODY); g.addColorStop(0.7, '#6b6f7a'); g.addColorStop(1, '#3b404b');
  k.glow(-0.03 * s, 0, s * 0.55, '#ff8a2a', 0.45 * heat); c.fillStyle = g; c.beginPath(); c.moveTo(-0.03 * s, -0.5 * s); c.lineTo(0.05 * s, -0.46 * s); c.lineTo(0.05 * s, 0.46 * s); c.lineTo(-0.03 * s, 0.5 * s); c.closePath(); c.fill(); c.restore();
}
/** A forearm and hand reaching up into the box. */
function hand(k, x, y, s, col) {
  const { c } = k; c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = s * 0.34;
  c.beginPath(); c.moveTo(0, s * 1.9); c.lineTo(0, s * 0.55); c.stroke(); c.beginPath(); c.roundRect(-s * 0.36, -s * 0.1, s * 0.72, s * 0.75, s * 0.2); c.fill();
  c.lineWidth = s * 0.145; for (const [a, l] of [[-0.27, 0.62], [-0.09, 0.76], [0.09, 0.74], [0.27, 0.58]]) { c.beginPath(); c.moveTo(a * s, 0); c.lineTo(a * s * 1.15, -l * s); c.stroke(); }
  c.lineWidth = s * 0.16; c.beginPath(); c.moveTo(-s * 0.3, s * 0.4); c.lineTo(-s * 0.62, s * 0.02); c.stroke(); c.restore();
}
/** Hot air against boiling water: the same hand, few or many hits. */
export function oven(k) {
  k.bg('#1a1020', '#40160f', 0); const { c, W, H, t } = k, b = k.cue('boiling water'), w = b === Infinity ? 0 : k.out(t, b - 0.25, 0.7);
  const box = (x0, x1, many, name, temp, col, a) => {
    if (a <= 0) return; c.save(); c.globalAlpha = a; c.beginPath(); c.rect(x0, 0, x1 - x0, H); c.clip(); const cx = (x0 + x1) / 2, g = c.createLinearGradient(0, 0, 0, H);
    if (many) { g.addColorStop(0, '#0d3a5c'); g.addColorStop(1, '#0a2036'); } else { g.addColorStop(0, '#5a2210'); g.addColorStop(1, '#2a0f0c'); } c.fillStyle = g; c.fillRect(x0, 0, x1 - x0, H);
    const s = H * 0.23, hy = H * 0.52, hurt = many ? k.on('badly burned', 1) : 0; hand(k, cx, hy, s, many ? `rgb(${224 + 20 * hurt},${168 - 66 * hurt},${140 - 56 * hurt})` : '#e0a88c');
    const n = many ? 900 : 26, v = many ? 0.05 : 0.42;
    for (let i = 0; i < n; i++) {
      const a0 = k.hash(i + 5) * k.tau, L = H * 1.25, u = (k.hash(i * 3.1) + t * v * (0.6 + 0.8 * k.hash(i + 77))) % 1; let x = x0 + ((k.hash(i + 11) * (x1 - x0) + Math.cos(a0) * u * L) % (x1 - x0) + (x1 - x0)) % (x1 - x0), y = ((k.hash(i + 19) * H + Math.sin(a0) * u * L) % H + H) % H;
      const inside = Math.abs(x - cx) < s * 0.42 && y > hy - s * 0.65; if (inside) continue;
      c.fillStyle = col; c.globalAlpha = a * (many ? 0.75 : 1); c.beginPath(); c.arc(x, y, many ? H * 0.0068 : H * 0.0085, 0, k.tau); c.fill();
      if (!many) { c.globalAlpha = a * 0.4; k.line([[x, y], [x - Math.cos(a0) * H * 0.045, y - Math.sin(a0) * H * 0.045]], col, H * 0.005); }
    }
    c.globalAlpha = a; k.text(name, cx, H * 0.13, { size: H * 0.062, weight: 800, align: 'center' }); k.text(temp, cx, H * 0.2, { size: H * 0.042, weight: 700, align: 'center', color: many ? '#9fd8ff' : HOT }); c.restore();
  };
  const split = k.mix(W, W / 2, w); box(0, split, false, 'HOT AIR', '200 °C', HOT, 1); box(split, W, true, 'BOILING WATER', '100 °C', '#a8dcff', w);
  if (w > 0) k.line([[split, 0], [split, H]], '#fff', H * 0.004);
}
/** Near the Sun: a few very fast particles, a flood of light, one shield. */
export function thin(k) {
  k.bg('#1b1226', '#2a1030', 1); const { c, W, H, t } = k, s = H * 0.62, px = W * 0.56, py = H * 0.52, l = k.on('sunlight', 0.9);
  k.glow(-W * 0.05, py, H * 0.9, '#ff9a2e', 0.35 + 0.5 * l);
  if (l > 0) { light(k, (y) => (Math.abs(y - py) < s / 2 ? px - s * 0.035 : W + 60), 0, H, 26, 0.9 * l); c.save(); c.globalAlpha = 0.6 * l; c.fillStyle = '#05070f'; c.beginPath(); c.moveTo(px, py - s / 2); c.lineTo(W, py - s * 0.44); c.lineTo(W, py + s * 0.44); c.lineTo(px, py + s / 2); c.fill(); c.restore(); }
  for (let i = 0; i < 13; i++) { const u = (k.hash(i) + t * (0.5 + 0.4 * k.hash(i + 4))) % 1, x = u * (W + 400) - 200, y = H * (0.05 + 0.9 * k.hash(i + 30)); if (Math.abs(y - py) < s / 2 && x > px - 20) continue; c.globalAlpha = 1; k.line([[x - H * 0.13, y], [x, y]], '#ff7ab0', H * 0.005); c.fillStyle = '#ffd6e6'; c.beginPath(); c.arc(x, y, H * 0.009, 0, k.tau); c.fill(); }
  c.save(); c.translate(px, py); probe(k, s, 0.5 + 0.6 * l); c.restore();
}
/** The probe tips, a sensor at the edge of the shadow sees light, the probe turns back. */
export function sensors(k) {
  k.bg('#10142c', '#2a1230', 1); const { c, W, H, t } = k, s = H * 0.64, px = W * 0.4, py = H * 0.52;
  const a = k.cue('If sunlight'), b = k.cue('turns itself back'), A = a === Infinity ? k.dur * 0.45 : a, B = b === Infinity ? k.dur * 0.8 : b, rot = 0.3 * (k.ease(t, A - 1.2, A + 0.7) - k.ease(t, B - 0.1, B + 1)), hit = rot > 0.2;
  k.glow(-W * 0.05, py, H * 0.9, '#ff9a2e', 0.75);
  const top = [px + Math.sin(rot) * s / 2, py - Math.cos(rot) * s / 2], bot = [px - Math.sin(rot) * s / 2, py + Math.cos(rot) * s / 2];
  light(k, (y) => (y > top[1] && y < bot[1] ? px + (py - y) * Math.tan(rot) - s * 0.03 : W + 60), 0, H, 26, 0.85);
  c.save(); c.globalAlpha = 0.6; c.fillStyle = '#04060d'; c.beginPath(); c.moveTo(...top); c.lineTo(W, top[1] + s * 0.09); c.lineTo(W, bot[1] - s * 0.09); c.lineTo(...bot); c.fill(); c.restore();
  c.save(); c.translate(px, py); c.rotate(rot); probe(k, s); const on = k.on('sensors', 0.5);
  for (const d of [-1, 1]) { const lit = hit && d === 1, x = 0.36 * s, y = d * 0.41 * s; k.line([[x, d * 0.2 * s], [x, y]], '#aab3c2', s * 0.012); if (lit) k.glow(x, y, s * 0.3, RED, 0.9); c.globalAlpha = Math.max(on, 0.001); c.fillStyle = lit ? RED : '#7de0a4'; c.beginPath(); c.arc(x, y, s * 0.028, 0, k.tau); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = s * 0.007; c.stroke(); c.globalAlpha = 1; }
  c.restore();
}
/** Where the chips come from: shield to the left, camera on the body, streaks passing 1 to 6 metres away. */
export function chips(k) {
  k.bg('#10142c', '#221230', 1); const { c, W, H, t } = k, s = H * 0.5, px = W * 0.2, py = H * 0.7, cam = [px + 0.6 * s, py - 0.24 * s];
  k.glow(-W * 0.05, py, H * 0.8, '#ff9a2e', 0.6); const v = k.on('Between one', 0.8);
  c.save(); c.globalAlpha = 0.16; c.fillStyle = '#9fd0ff'; c.beginPath(); c.moveTo(...cam); c.lineTo(W * 1.02, -H * 0.12); c.lineTo(W * 1.02, H * 0.62); c.fill(); c.restore();
  for (let i = 0; i < 46; i++) { const an = -0.72 + 0.86 * k.hash(i + 2), u = (k.hash(i * 1.7) + t * (0.05 + 0.06 * k.hash(i + 8))) % 1, L = u * W * 0.95, x = px + 0.03 * s + Math.cos(an) * L, y = py - s * 0.42 + Math.sin(an) * L + 0.00018 * L * L * (k.hash(i + 50) - 0.4), z = H * (0.004 + 0.007 * k.hash(i + 21)), f = 0.35 + 0.65 * Math.abs(Math.sin(t * (2 + 4 * k.hash(i)) + i)); c.save(); c.globalAlpha = f * k.clamp(u * 8) * k.clamp((1 - u) * 6); c.translate(x, y); c.rotate(t * 2 + i); c.fillStyle = i % 3 ? '#fff' : '#ffd99a'; c.fillRect(-z, -z * 0.6, z * 2, z * 1.2); c.restore(); }
  c.save(); c.translate(px, py); probe(k, s); c.restore(); c.fillStyle = '#0b0f1c'; c.strokeStyle = '#9fd0ff'; c.lineWidth = H * 0.006; c.beginPath(); c.roundRect(cam[0] - s * 0.05, cam[1] - s * 0.05, s * 0.1, s * 0.09, 6); c.fill(); c.stroke(); k.text('CAMERA', cam[0], cam[1] - s * 0.1, { size: H * 0.034, align: 'center', color: '#bfe0ff' });
  if (v > 0) { const m = W * 0.092, y = H * 0.84, x0 = cam[0]; c.save(); c.globalAlpha = v; k.line([[x0, y], [x0 + 6 * m, y]], 'rgba(255,255,255,.5)', H * 0.004, v); k.line([[x0 + m, y], [x0 + 6 * m, y]], RED, H * 0.014, v); for (const q of [1, 6]) k.text(`${q} m`, x0 + q * m, y + H * 0.085, { size: H * 0.06, weight: 800, align: 'center' }); c.restore(); }
}
/** A dust grain beside a hair, then the hit. */
export function grain(k) {
  k.bg('#141022', '#301420', 0); const { c, W, t } = k, tall = k.H > k.W, H = tall ? k.W * 0.8 : k.H, b = tall ? 99 : k.cue('tiny explosion'), hit = b === Infinity ? k.dur * 0.75 : b, wall = W * 0.74;
  const z = k.ease(t, hit - 2.2, hit - 0.9), hx = W * 0.3; if (tall) c.translate(0, k.H * 0.14); // hair 70 micrometres = 0.5 H, grain 10 micrometres
  c.save(); c.globalAlpha = 1 - z; const g = c.createLinearGradient(hx - H * 0.25, 0, hx + H * 0.25, 0); g.addColorStop(0, '#2b180d'); g.addColorStop(0.35, '#a06a3c'); g.addColorStop(0.6, '#7b4a25'); g.addColorStop(1, '#1d1009'); c.fillStyle = g; c.fillRect(hx - H * 0.25, -H, H * 0.5, H * 4); c.strokeStyle = 'rgba(20,10,4,.5)'; c.lineWidth = H * 0.006; for (let i = 0; i < 9; i++) { const y = ((i * 0.14 + t * 0.012) % 1.26 - 0.13) * H; c.beginPath(); c.moveTo(hx - H * 0.25, y); c.quadraticCurveTo(hx, y + H * 0.05, hx + H * 0.25, y - H * 0.01); c.stroke(); }
  k.text('HUMAN HAIR', hx, H * 0.9, { size: H * 0.046, align: 'center' }); k.text('DUST GRAIN', W * 0.7, H * 0.72, { size: H * 0.046, align: 'center' }); c.restore();
  const rock = (x, y, r) => { c.save(); c.translate(x, y); c.rotate(t * 0.8); c.fillStyle = '#d8c6a6'; c.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * k.tau, q = r * (0.75 + 0.35 * k.hash(i + 3)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); };
  if (t < hit) { const u = k.clamp((t - (hit - 0.9)) / 0.9); k.glow(W * 0.7, H * 0.5, H * 0.16, SUN, 0.3 * (1 - z)); if (z < 1) { c.globalAlpha = 1 - z; rock(W * 0.7, H * 0.5, H * 0.075); c.globalAlpha = 1; } if (u > 0) { const x = k.mix(-100, wall, u ** 1.6); k.line([[x - W * 0.2, H * 0.5], [x, H * 0.5]], 'rgba(255,220,150,.6)', H * 0.012); rock(x, H * 0.5, H * 0.03); } }
  if (z > 0) { c.save(); c.globalAlpha = z; c.fillStyle = '#5a6170'; c.fillRect(wall, 0, W, H); c.fillStyle = '#f1f3f7'; c.fillRect(wall, 0, H * 0.035, H); c.restore(); }
  const e = t - hit; if (e >= 0) { k.glow(wall, H * 0.5, H * (0.25 + 0.5 * k.out(e, 0, 0.5)), '#ffcf70', Math.max(0, 1.1 - e * 0.55)); c.fillStyle = '#07090f'; c.beginPath(); c.ellipse(wall + H * 0.005, H * 0.5, H * 0.05 * k.out(e, 0, 0.3), H * 0.08 * k.out(e, 0, 0.3), 0, 0, k.tau); c.fill();
    for (let i = 0; i < 90; i++) { const a = Math.PI + (k.hash(i) - 0.5) * 2.6, v = H * (0.12 + 0.75 * k.hash(i + 9)), d = v * (1 - Math.exp(-e * 1.3)) + v * 0.12 * e, q = H * (0.004 + 0.012 * k.hash(i + 31) ** 2); c.save(); c.translate(wall + Math.cos(a) * d, H * 0.5 + Math.sin(a) * d); c.rotate(e * 6 * (k.hash(i + 2) - 0.5) + i); c.fillStyle = i % 4 ? '#f1f3f7' : HOT; c.fillRect(-q, -q * 0.6, q * 2, q * 1.2); c.restore(); } }
}
/** Two star cameras: guide stars locked, then the glitter drowns them. */
export function trackers(k) {
  k.bg('#0b1024', '#1a1230', 0); const { c, W, H, t } = k, a = k.cue('lost their bearings'), A = a === Infinity ? k.dur * 0.4 : a, g = k.ease(t, A - 1.4, A), r = H * 0.36, ST = [[-0.5, -0.3], [0.32, -0.55], [0.1, 0.12], [-0.28, 0.52], [0.58, 0.34]];
  [W * 0.28, W * 0.72].forEach((x, j) => { const y = H * 0.5; c.save(); c.beginPath(); c.arc(x, y, r, 0, k.tau); c.fillStyle = '#04060e'; c.fill(); c.clip();
    for (let i = 0; i < 70; i++) { c.globalAlpha = 0.25 + 0.4 * k.hash(i); c.fillStyle = '#cfe0ff'; c.fillRect(x + (k.hash(i + j * 90) - 0.5) * 2 * r, y + (k.hash(i + 200 + j * 90) - 0.5) * 2 * r, 3, 3); } c.globalAlpha = 1;
    ST.forEach(([u, v], i) => { const X = x + (j ? -u : u) * r, Y = y + v * r; c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, H * 0.008, 0, k.tau); c.fill(); if (g < 0.5 + i * 0.08) { c.strokeStyle = '#7de0a4'; c.lineWidth = H * 0.004; c.strokeRect(X - H * 0.025, Y - H * 0.025, H * 0.05, H * 0.05); } });
    for (let i = 0; i < 420; i++) { if (k.hash(i + 600) > g * 1.05) continue; const X = x + (((k.hash(i) + t * 0.03 * (0.4 + k.hash(i + 1))) % 1) - 0.5) * 2 * r, Y = y + (k.hash(i + 40 + j) - 0.5) * 2 * r; c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 3 * (0.5 + k.hash(i + 7)) + i)); c.fillStyle = i % 3 ? '#fff' : '#ffe2ae'; c.beginPath(); c.arc(X, Y, H * (0.002 + 0.009 * k.hash(i + 12) ** 3), 0, k.tau); c.fill(); } c.restore();
    c.strokeStyle = g > 0.9 ? RED : '#8ea3c8'; c.lineWidth = H * 0.008; c.beginPath(); c.arc(x, y, r, 0, k.tau); c.stroke(); k.text(g > 0.9 ? 'NO STARS' : 'STARS FOUND', x, H * 0.95, { size: H * 0.045, weight: 800, align: 'center', color: g > 0.9 ? RED : '#7de0a4' }); });
}
/** A storm turned by a few degrees: hit or miss. */
export function degrees(k) {
  k.bg('#1a1024', '#2a1030', 1); const { c, W, H, t } = k, sx = W * 0.06, sy = H * 0.5, ex = W * 0.84, a = k.cue('few degrees'), b = k.cue('sweeps past'), A = a === Infinity ? 1.5 : a, u = k.ease(t, A - 0.2, A + 1.2), ang = -0.27 * u;
  k.glow(sx, sy, H * 0.75, '#ff8a2a', 0.8); k.ball(sx, sy, H * 0.2, '#fff0b8', '#f08a1c');
  for (let j = 0; j < 4; j++) { const q = ((t * 0.32 + j / 4) % 1), R = q * W * 1.0, w = 0.13; c.save(); c.translate(sx, sy); c.rotate(ang); c.globalAlpha = 0.85 * k.clamp(q * 6) * k.clamp((1 - q) * 5); c.strokeStyle = '#ffb066'; c.lineWidth = H * 0.035; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R, -w, w); c.stroke(); c.globalAlpha *= 0.35; c.lineWidth = H * 0.1; c.stroke(); c.restore(); }
  k.line([[sx, sy], [ex, sy]], 'rgba(255,255,255,.35)', H * 0.003, 1, [14, 14]); k.ball(ex, sy, H * 0.055, '#bfe3ff', '#1c3e78', { sun: Math.PI });
}

/** Short: only the hit. A camera chip version of the second half of grain(). */
export function hit(k) {
  k.bg('#141022', '#301420', 0); const { c, W, H, t } = k, b = k.cue('tiny explosion'), hit = b === Infinity ? k.dur * 0.6 : b, wall = W * 0.8, y0 = H * 0.36, U = Math.min(W, H);
  c.fillStyle = '#5a6170'; c.fillRect(wall, 0, W, H); c.fillStyle = '#f1f3f7'; c.fillRect(wall, 0, U * 0.05, H); const e = t - hit;
  if (e < 0) { const x = k.mix(-W * 0.3, wall, k.clamp(1 + e / 1.1) ** 1.5); k.line([[x - W * 0.35, y0], [x, y0]], 'rgba(255,220,150,.6)', U * 0.02); c.fillStyle = '#d8c6a6'; c.beginPath(); c.arc(x, y0, U * 0.035, 0, k.tau); c.fill(); return; }
  k.glow(wall, y0, U * (0.4 + 0.7 * k.out(e, 0, 0.5)), '#ffcf70', Math.max(0, 1.1 - e * 0.55)); c.fillStyle = '#07090f'; c.beginPath(); c.ellipse(wall, y0, U * 0.05 * k.out(e, 0, 0.3), U * 0.1 * k.out(e, 0, 0.3), 0, 0, k.tau); c.fill();
  for (let i = 0; i < 110; i++) { const a = Math.PI + (k.hash(i) - 0.5) * 2.8, v = U * (0.15 + 1.1 * k.hash(i + 9)), d = v * (1 - Math.exp(-e * 1.3)) + v * 0.12 * e, q = U * (0.005 + 0.016 * k.hash(i + 31) ** 2); c.save(); c.translate(wall + Math.cos(a) * d, y0 + Math.sin(a) * d); c.rotate(e * 6 * (k.hash(i + 2) - 0.5) + i); c.fillStyle = i % 4 ? '#f1f3f7' : HOT; c.fillRect(-q, -q * 0.6, q * 2, q * 1.2); c.restore(); }
}
