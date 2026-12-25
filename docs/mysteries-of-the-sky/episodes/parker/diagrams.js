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
    c.globalAlpha = a; if (many) calm(k, cx, H * 0.155, H * 0.42); k.text(name, cx, H * 0.13, { size: H * 0.062, weight: 800, align: 'center' }); k.text(temp, cx, H * 0.205, { size: H * 0.052, weight: 800, align: 'center', color: many ? '#fff' : HOT }); c.restore();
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
/** The probe tips, a sensor at the edge of the shadow sees light, the probe turns back. Wide, then close on the lit sensor. */
export function sensors(k) { tilt(k, false); }
export function sensorsClose(k) { tilt(k, true); }
function tilt(k, near) {
  k.bg('#10142c', '#2a1230', 1); const { c, W, H, t } = k, s = H * 0.64, px = W * 0.4, py = H * 0.52;
  const a = k.cue('If sunlight'), b = k.cue('turns itself back'), A = a === Infinity ? (near ? 0 : k.dur) : a, B = b === Infinity ? 99 : b, rot = 0.3 * (k.ease(t, A - 1.2, A + 0.7) - k.ease(t, B - 0.1, B + 1)), hit = rot > 0.2;
  k.glow(-W * 0.05, py, H * 0.9, '#ff9a2e', 0.75); if (near) k.push(1.75, 1.95, px + s * 0.2, py + s * 0.62);
  const top = [px + Math.sin(rot) * s / 2, py - Math.cos(rot) * s / 2], bot = [px - Math.sin(rot) * s / 2, py + Math.cos(rot) * s / 2];
  light(k, (y) => (y > top[1] && y < bot[1] ? px + (py - y) * Math.tan(rot) - s * 0.03 : W + 60), 0, H, 26, 0.85);
  c.save(); c.globalAlpha = 0.6; c.fillStyle = '#04060d'; c.beginPath(); c.moveTo(...top); c.lineTo(W, top[1] + s * 0.09); c.lineTo(W, bot[1] - s * 0.09); c.lineTo(...bot); c.fill(); c.restore();
  c.save(); c.translate(px, py); c.rotate(rot); probe(k, s); const on = near ? 1 : k.on('sensors', 0.5);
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
  c.save(); c.globalAlpha = k.clamp(1 - 2 * z); const g = c.createLinearGradient(hx - H * 0.25, 0, hx + H * 0.25, 0); g.addColorStop(0, '#2b180d'); g.addColorStop(0.35, '#a06a3c'); g.addColorStop(0.6, '#7b4a25'); g.addColorStop(1, '#1d1009'); c.fillStyle = g; c.fillRect(hx - H * 0.25, -H, H * 0.5, H * 4); c.strokeStyle = 'rgba(20,10,4,.5)'; c.lineWidth = H * 0.006; for (let i = 0; i < 9; i++) { const y = ((i * 0.14 + t * 0.012) % 1.26 - 0.13) * H; c.beginPath(); c.moveTo(hx - H * 0.25, y); c.quadraticCurveTo(hx, y + H * 0.05, hx + H * 0.25, y - H * 0.01); c.stroke(); }
  k.text('HUMAN HAIR', hx, H * 0.9, { size: H * 0.046, align: 'center' }); k.text('TYPICAL GRAIN', W * 0.7, H * 0.72, { size: H * 0.046, align: 'center' }); c.restore();
  const rock = (x, y, r) => { c.save(); c.translate(x, y); c.rotate(t * 0.8); c.fillStyle = '#d8c6a6'; c.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * k.tau, q = r * (0.75 + 0.35 * k.hash(i + 3)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); };
  if (t < hit) { const u = k.clamp((t - (hit - 0.9)) / 0.9); k.glow(W * 0.7, H * 0.5, H * 0.16, SUN, 0.3 * (1 - z)); if (z < 1) { c.globalAlpha = 1 - z; rock(W * 0.7, H * 0.5, H * 0.075); c.globalAlpha = 1; } if (u > 0) { const x = k.mix(-100, wall, u ** 1.6); k.line([[x - W * 0.2, H * 0.5], [x, H * 0.5]], 'rgba(255,220,150,.6)', H * 0.012); rock(x, H * 0.5, H * 0.03); } }
  if (z > 0.5) { c.save(); c.globalAlpha = 2 * z - 1; c.fillStyle = '#5a6170'; c.fillRect(wall, 0, W, H); c.fillStyle = '#f1f3f7'; c.fillRect(wall, 0, H * 0.035, H); c.restore(); }
  const e = t - hit; if (e >= 0) { k.glow(wall, H * 0.5, H * (0.25 + 0.5 * k.out(e, 0, 0.5)), '#ffcf70', Math.max(0, 1.1 - e * 0.55)); c.fillStyle = '#07090f'; c.beginPath(); c.ellipse(wall + H * 0.005, H * 0.5, H * 0.05 * k.out(e, 0, 0.3), H * 0.08 * k.out(e, 0, 0.3), 0, 0, k.tau); c.fill();
    for (let i = 0; i < 90; i++) { const a = Math.PI + (k.hash(i) - 0.5) * 2.6, v = H * (0.12 + 0.75 * k.hash(i + 9)), d = v * (1 - Math.exp(-e * 1.3)) + v * 0.12 * e, q = H * (0.004 + 0.012 * k.hash(i + 31) ** 2); c.save(); c.translate(wall + Math.cos(a) * d, H * 0.5 + Math.sin(a) * d); c.rotate(e * 6 * (k.hash(i + 2) - 0.5) + i); c.fillStyle = i % 4 ? '#f1f3f7' : HOT; c.fillRect(-q, -q * 0.6, q * 2, q * 1.2); c.restore(); } }
}
/** Two star cameras: guide stars locked, then the glitter drowns them. */
export function trackers(k) {
  k.bg('#0b1024', '#1a1230', 0); const { c, W, H, t } = k, a = k.cue('lost their bearings'), A = a === Infinity ? k.dur * 0.4 : a - 0.45, g = k.ease(t, A - 1.2, A), r = H * 0.36, ST = [[-0.5, -0.3], [0.32, -0.55], [0.1, 0.12], [-0.28, 0.52], [0.58, 0.34]];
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
  if (e < 0) { const u = k.clamp(t / hit), x = k.mix(W * 0.2, wall, 0.3 * u + 0.7 * u ** 7); k.line([[x - W * 0.35, y0], [x, y0]], 'rgba(255,220,150,.6)', U * 0.02); c.fillStyle = '#d8c6a6'; c.beginPath(); c.arc(x, y0, U * 0.035, 0, k.tau); c.fill(); k.text('TYPICAL GRAIN', W * 0.42, y0 - H * 0.085, { size: U * 0.055, weight: 700, align: 'center', color: '#ffe2ae' }); return; }
  k.glow(wall, y0, U * (0.4 + 0.7 * k.out(e, 0, 0.5)), '#ffcf70', Math.max(0, 1.1 - e * 0.55)); c.fillStyle = '#07090f'; c.beginPath(); c.ellipse(wall, y0, U * 0.05 * k.out(e, 0, 0.3), U * 0.1 * k.out(e, 0, 0.3), 0, 0, k.tau); c.fill();
  for (let i = 0; i < 110; i++) { const a = Math.PI + (k.hash(i) - 0.5) * 2.8, v = U * (0.15 + 1.1 * k.hash(i + 9)), d = v * (1 - Math.exp(-e * 1.3)) + v * 0.12 * e, q = U * (0.005 + 0.016 * k.hash(i + 31) ** 2); c.save(); c.translate(wall + Math.cos(a) * d, y0 + Math.sin(a) * d); c.rotate(e * 6 * (k.hash(i + 2) - 0.5) + i); c.fillStyle = i % 4 ? '#f1f3f7' : HOT; c.fillRect(-q, -q * 0.6, q * 2, q * 1.2); c.restore(); }
}

/** A soft dark patch, so a label stays readable over the crowd of dots. */
function calm(k, x, y, r) {
  const { c } = k; c.save(); c.translate(x, y); c.scale(1, 0.36); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(11,48,78,1)'); g.addColorStop(0.7, 'rgba(11,48,78,.95)'); g.addColorStop(1, 'rgba(11,48,78,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, k.tau); c.fill(); c.restore();
}
/** One side of the oven comparison, close: the hand and what hits it. */
function close(k, many) {
  const { c, W, H, t } = k, g = c.createLinearGradient(0, 0, 0, H), cx = W * 0.5, s = H * 0.36, hy = H * 0.5; if (many) { g.addColorStop(0, '#0d3a5c'); g.addColorStop(1, '#0a2036'); } else { g.addColorStop(0, '#5a2210'); g.addColorStop(1, '#2a0f0c'); } c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); k.push(1, many ? 1.28 : 1.14, cx, hy); hand(k, cx, hy, s, many ? '#f4665a' : '#e0a88c');
  const n = many ? 1500 : 16; for (let i = 0; i < n; i++) { const a = k.hash(i + 5) * k.tau, v = many ? 0.1 : 0.55, L = H * 1.3, u = (k.hash(i * 3.1) + t * v * (0.6 + 0.8 * k.hash(i + 77))) % 1, x = ((k.hash(i + 11) * W + Math.cos(a) * u * L) % W + W) % W, y = ((k.hash(i + 19) * H + Math.sin(a) * u * L) % H + H) % H; if (Math.abs(x - cx) < s * 0.42 && y > hy - s * 0.62) { continue; }
    c.globalAlpha = many ? 0.8 : 1; c.fillStyle = many ? '#a8dcff' : HOT; c.beginPath(); c.arc(x, y, H * (many ? 0.0085 : 0.011), 0, k.tau); c.fill(); if (!many) { c.globalAlpha = 0.4; k.line([[x, y], [x - Math.cos(a) * H * 0.08, y - Math.sin(a) * H * 0.08]], HOT, H * 0.006); } }
  c.restore(); c.globalAlpha = 1; if (many) calm(k, W * 0.045 + H * 0.22, H * 0.155, H * 0.44); k.text(many ? 'BOILING WATER' : 'HOT AIR', W * 0.045, H * 0.13, { size: H * 0.062, weight: 800 }); k.text(many ? '100 °C' : '200 °C', W * 0.045, H * 0.205, { size: H * 0.052, weight: 800, color: many ? '#fff' : HOT });
}
export function ovenWater(k) { close(k, true); }
export function ovenAir(k) { close(k, false); }
/** Orbits seen at a slant. Every body follows Kepler's law on one shared clock; sizes are not to scale. q = closest point, Q = farthest point, both in Earth distances. */
function orbits(k, q, Q, M, earth, label) {
  k.bg('#0b1024', '#1a1230', 1); const { c, W, H, t } = k, R = W * 0.4, sq = 0.46, cx = W * 0.5, cy = H * 0.52, a0 = -0.55, P = (r, f) => [cx + Math.cos(f) * r * R, cy + Math.sin(f) * r * R * sq], a = (q + Q) / 2, e = (Q - q) / (Q + q), rad = (v) => a * (1 - e * e) / (1 + e * Math.cos(v));
  const path = (fn, col, w) => { const pts = []; for (let i = 0; i <= 120; i++) pts.push(fn(i / 120 * k.tau)); k.line(pts, col, w); };
  path((f) => P(1, f), 'rgba(140,190,255,.45)', H * 0.004); path((v) => P(rad(v), v + a0 + Math.PI), 'rgba(255,178,62,.75)', H * 0.005);
  k.glow(cx, cy, H * 0.34, '#ff9a2e', 0.8); k.ball(cx, cy, H * 0.05, '#fff0b8', '#f08a1c');
  let E = M; for (let i = 0; i < 12; i++) E = M + e * Math.sin(E); const v = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)), [x, y] = P(rad(v), v + a0 + Math.PI), [ex, ey] = P(1, a0 + earth);
  k.ball(ex, ey, H * 0.032, '#bfe3ff', '#1c4e98'); const side = (X, Y, d) => { const n = Math.hypot(X - cx, Y - cy) || 1; return [X + (X - cx) / n * d * 1.5, Y + (Y - cy) / n * d]; }; k.text('EARTH', ...side(ex, ey, H * 0.085), { size: H * 0.036, align: 'center', color: '#bfe0ff' });
  k.glow(x, y, H * 0.05, '#ffffff', 0.9); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, H * 0.011, 0, k.tau); c.fill(); k.text(label, ...side(x, y, label.length > 6 ? -H * 0.12 : Q < 0.8 ? H * 0.08 : -H * 0.085), { size: H * 0.036, align: 'center', color: '#fff' });
}
/** Leaves Earth with nearly Earth's own sideways speed and misses the Sun. */
export function orbitMiss(k) { orbits(k, 0.6, 1, Math.PI + 0.25 + k.t * k.tau / 10, 0.18 + k.t * k.tau / 14, 'PROBE'); }
/** Less sideways speed: the path dips closer to the Sun. */
export function orbitFall(k) { orbits(k, k.mix(0.6, 0.14, k.ease(k.t, 0.3, 1.9)), 1, Math.PI + 0.55 + k.t * 0.75, 1.0 + k.t * k.tau / 14, 'SLOWER PROBE'); }
/** The final orbit: closest 0.046, farthest 0.73 Earth distances, about 88 days; one round in three seconds. */
export function orbitLoop(k) { orbits(k, 0.046, 0.73, Math.PI * 1.15 + k.t * k.tau / 3, 0.9 + k.t * k.tau / 12.4, 'PROBE'); }
/** The jolt the antennas felt on 5 November 2018, redrawn after Figure 1a of Malaspina et al. 2022. */
export function jolt(k) {
  k.bg('#0b1024', '#1a1230', 1); const { c, W, H, t } = k, D = [[0, 0], [0.36, 0], [0.362, 0.34], [0.366, -0.09], [0.375, 0.2], [0.41, 0.38], [0.45, 0.45], [0.5, 0.41], [0.58, 0.36], [0.68, 0.27], [0.76, 0.16], [0.84, 0.09], [0.93, 0.03], [1, 0.01]], X = (u) => W * (0.08 + 0.84 * u), Y = (v) => H * (0.7 - 1.05 * v), u = k.clamp(0.22 + t * 0.42);
  for (let i = 0; i < 9; i++) k.line([[X(i / 8), H * 0.12], [X(i / 8), H * 0.84]], 'rgba(150,180,230,.14)', H * 0.002); k.line([[X(0), Y(0)], [X(1), Y(0)]], 'rgba(150,180,230,.4)', H * 0.003);
  const S = [D[0], D[1], D[2], D[3], D[4]]; for (let i = 5; i < D.length; i++) { const p0 = D[Math.max(i - 2, 4)], p1 = D[i - 1], p2 = D[i], p3 = D[Math.min(i + 1, D.length - 1)]; for (let j = 1; j <= 8; j++) { const f = j / 8, cr = (n) => 0.5 * (2 * p1[n] + (p2[n] - p0[n]) * f + (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * f * f + (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * f ** 3); S.push([p1[0] + (p2[0] - p1[0]) * f, cr(1) + 0.008 * (k.hash(i * 9 + j) - 0.5)]); } }
  const pts = []; for (let i = 0; i < S.length; i++) { if (S[i][0] <= u) pts.push([X(S[i][0]), Y(S[i][1])]); else { const [a, b] = [S[i - 1], S[i]], f = (u - a[0]) / (b[0] - a[0]); pts.push([X(u), Y(a[1] + (b[1] - a[1]) * f)]); break; } }
  if (u > 0.36) k.glow(X(0.364), Y(0.15), H * 0.5, HOT, Math.max(0, 0.9 - (u - 0.36) * 2.5)); if (pts.length > 1) k.line(pts, '#7fc4ff', H * 0.009); const p = pts[pts.length - 1]; k.glow(p[0], p[1], H * 0.06, '#bfe3ff', 1);
  k.text('ANTENNA SIGNAL', X(0), H * 0.17, { size: H * 0.045, weight: 800, color: '#bfe0ff' }); if (u > 0.4) k.text('HIT', X(0.345), H * 0.5, { size: H * 0.07, weight: 800, align: 'right', color: RED });
}

/** A comet on its way round the Sun: the tail always points away from the Sun, even when the comet flies tail first. */
export function cometTail(k) {
  k.bg('#0b1024', '#1a1230', 1); const { c, W, H, t } = k, sx = W * 0.45, sy = H * 0.52, a = W * 0.27, b = H * 0.29, ox = W * 0.09, P = (v) => [sx + ox + Math.cos(v) * a, sy + Math.sin(v) * b];
  const pts = []; for (let i = 0; i <= 120; i++) pts.push(P(i / 120 * k.tau)); k.line(pts, 'rgba(160,190,240,.35)', H * 0.004, 1, [12, 14]);
  k.glow(sx, sy, H * 0.42, '#ff9a2e', 0.9); k.ball(sx, sy, H * 0.075, '#fff0b8', '#f08a1c');
  const v = 0.6 + 3.9 * k.clamp(t / k.dur), [x, y] = P(v), d = Math.hypot(x - sx, y - sy), ux = (x - sx) / d, uy = (y - sy) / d, L = H * 0.3;
  for (let i = 0; i < 90; i++) { const u = (k.hash(i) + t * (0.5 + 0.4 * k.hash(i + 7))) % 1, q = (k.hash(i + 30) - 0.5) * H * 0.1 * u, X = x + ux * L * u - uy * q, Y = y + uy * L * u + ux * q; c.globalAlpha = 0.75 * (1 - u); c.fillStyle = i % 3 ? '#bfe3ff' : '#fff'; c.beginPath(); c.arc(X, Y, H * (0.003 + 0.006 * k.hash(i + 50)), 0, k.tau); c.fill(); } c.globalAlpha = 1;
  const g = c.createLinearGradient(x, y, x + ux * L, y + uy * L); g.addColorStop(0, 'rgba(190,225,255,.75)'); g.addColorStop(1, 'rgba(190,225,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - uy * H * 0.014, y + ux * H * 0.014); c.lineTo(x + ux * L - uy * H * 0.06, y + uy * L + ux * H * 0.06); c.lineTo(x + ux * L + uy * H * 0.06, y + uy * L - ux * H * 0.06); c.lineTo(x + uy * H * 0.014, y - ux * H * 0.014); c.fill();
  k.glow(x, y, H * 0.07, '#dff0ff', 1); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, H * 0.016, 0, k.tau); c.fill();
  k.text('SUN', sx, sy + H * 0.12, { size: H * 0.036, align: 'center', color: '#ffe2ae' }); k.text('COMET TAIL', k.clamp((x + ux * L * 1.12) / W, 0.1, 0.9) * W, k.clamp((y + uy * L * 1.12 + H * 0.05) / H, 0.06, 0.95) * H, { size: H * 0.036, align: 'center', color: '#dff0ff' });
}
let gold = null;
/** The fan of 6 April 2019 (picture tinted like the rest), its streaks followed back to the edge of the heat shield. */
export function fanArrow(k) {
  const { c, W, H, t } = k; k.bg('#0b1024', '#1a1230', 0); const src = k.img('fan19b');
  if (!gold) { gold = document.createElement('canvas'); gold.width = src.width; gold.height = src.height; const q = gold.getContext('2d'); q.drawImage(src, 0, 0); const d = q.getImageData(0, 0, gold.width, gold.height), R = [[7, 5, 3], [75, 49, 16], [209, 154, 58], [255, 243, 207]]; for (let i = 0; i < d.data.length; i += 4) { let y = d.data[i] / 255; y = (y < 0.42 ? 0.42 * (y / 0.42) ** 1.15 : 1 - 0.58 * ((1 - y) / 0.58) ** 1.15) * 3; const j = Math.min(2, Math.floor(y)), f = y - j; for (let n = 0; n < 3; n++) d.data[i + n] = R[j][n] + (R[j + 1][n] - R[j][n]) * f; } q.putImageData(d, 0, 0); }
  const z = 1 + 0.05 * k.clamp(t / k.dur), x0 = W * 0.2, w = (W - x0) * z, h = w * gold.height / gold.width, oy = H * 0.5 - h * 0.385; c.save(); c.beginPath(); c.rect(x0, 0, W - x0, H); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(gold, x0, oy, w, h); c.restore();
  const u = k.out(t, 0.35, 0.9), y = H * 0.5; k.glow(0, y, H * 0.5, '#ff8a2a', 0.7 * u);
  c.save(); c.globalAlpha = u; const g = c.createLinearGradient(W * 0.05, 0, W * 0.085, 0); g.addColorStop(0, '#fff3d0'); g.addColorStop(0.3, HOT); g.addColorStop(1, '#4b505c'); c.fillStyle = g; c.beginPath(); c.moveTo(W * 0.05, y - H * 0.34); c.lineTo(W * 0.085, y - H * 0.31); c.lineTo(W * 0.085, y + H * 0.31); c.lineTo(W * 0.05, y + H * 0.34); c.fill();
  for (const d of [-1, 1]) k.line([[W * 0.095, y], [x0 + W * 0.12, y + d * H * 0.12]], 'rgba(255,220,150,.55)', H * 0.004, 1, [14, 12]); c.restore();
  const p = 10 * Math.sin(t * 4); k.arrow(W * 0.62, y, W * 0.115 + p, y, RED, H * 0.026, k.out(t, 0.7, 0.7)); k.text('HEAT SHIELD', W * 0.1, y - H * 0.4, { size: H * 0.042, weight: 800, align: 'center', alpha: k.out(t, 1.1, 0.5) });
}
/** After the storm: gas climbs, slows down, turns, and is pulled back to the Sun. After the drawings on NASA's page. */
export function inflow(k) {
  k.bg('#12101f', '#2a1024', 1); const { c, W, H, t } = k, sx = -W * 0.06, sy = H * 0.5, R0 = W * 0.27, C = (p, f) => { const v = k.cue(p); return v === Infinity ? f : v; }, A = C('slowed down', 1.1), B = C('turned', 2), D = C('fell back', 2.7), E = D + 1.5;
  k.glow(sx, sy, W * 0.6, '#ff8a2a', 0.85); k.ball(sx, sy, R0, '#ffe9a8', '#ee7a18', { sun: 0 });
  const PT = (an, r) => [sx + Math.cos(an) * r, sy + Math.sin(an) * r], lanes = [-0.42, -0.25, -0.08, 0.1, 0.27, 0.43];
  for (let i = 0; i < 15; i++) { const an = -0.62 + i * 0.09; k.line([PT(an, R0), PT(an * 1.04, W * 1.2)], 'rgba(255,190,110,.16)', H * 0.003); }
  // the storm that has passed, leaving to the right
  const S = W * (0.95 + 0.14 * t); c.save(); c.translate(sx, sy); c.strokeStyle = 'rgba(255,176,102,.55)'; c.lineCap = 'round'; c.lineWidth = H * 0.05; c.beginPath(); c.arc(0, 0, S, -0.5, 0.5); c.stroke(); c.restore();
  const rad = (q) => { const top = W * 0.62, r1 = W * 0.4; if (q < A) return k.mix(r1, top - W * 0.05, k.clamp((q + 0.6) / (A + 0.6))); if (q < B) return top - W * 0.05 * (1 - k.clamp((q - A) / (B - A))) ** 2; return Math.max(R0 * 0.96, top - (top - R0) * k.clamp((q - B) / (E - B)) ** 1.9); };
  lanes.forEach((an, i) => { const q = t - 0.12 * (i * 7 % 5), r = rad(q), back = q > B + 0.15, [x, y] = PT(an, r), gone = r <= R0 * 0.98 ? k.clamp(1 - (q - E) * 3) : 1; if (gone <= 0) return;
    // magnetic loop that holds the blob
    c.save(); c.globalAlpha = gone; for (const d of [-1, 1]) { const [ax, ay] = PT(an + d * 0.05, R0 * 0.97), [bx, by] = PT(an + d * 0.045, r * 0.96); k.line([[ax, ay], [bx, by], [x, y]], 'rgba(255,120,90,.55)', H * 0.004); }
    for (let j = 1; j < 9; j++) { const [X, Y] = PT(an, r + (back ? 1 : -1) * j * W * 0.011); c.globalAlpha = gone * 0.4 * (1 - j / 9); c.fillStyle = '#ffb45c'; c.beginPath(); c.arc(X, Y, H * 0.026 * (1 - j / 12), 0, k.tau); c.fill(); }
    c.globalAlpha = gone; k.glow(x, y, H * 0.09, '#ffb45c', 0.9); c.fillStyle = '#fff0c4'; c.beginPath(); c.ellipse(x, y, H * 0.03, H * 0.019, an, 0, k.tau); c.fill(); c.restore(); });
  if (t > D - 0.3) k.arrow(W * 0.66, H * 0.86, W * 0.3, H * 0.74, RED, H * 0.018, k.out(t, D - 0.3, 0.7));
}
