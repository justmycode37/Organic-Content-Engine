// Deep Impact: the three bets, the turning comet, the real hole in section, and the weight of one lap.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a || 1e-6)); return u * u * (3 - 2 * u); }, out = (t, a, d = 0.6) => 1 - (1 - clamp((t - a) / d)) ** 3;
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const RED = '#ff5a4f', ICE = '#bfe2ff', SAND = '#e9c9a0';
const NAMES = ['STADIUM', 'POTHOLE', 'SHAFT'], SIZES = ['200 metres', '10 metres', 'narrow, deep'];

/** Depth profile of hole n at x (-1..1 across the panel); 0 = surface, 1 = panel depth. */
const shape = [
  (x) => (Math.abs(x) < 0.74 ? 0.62 * (1 - (x / 0.74) ** 2) : -0.07 * Math.exp(-(((Math.abs(x) - 0.76) / 0.1) ** 2))),
  (x) => (Math.abs(x) < 0.07 ? 0.1 * (1 - (x / 0.07) ** 2) : 0),
  (x) => (Math.abs(x) < 0.1 ? 0.95 * (1 - (x / 0.1) ** 8) : 0),
];
/** Ground cut open: real comet surface, darkened, with a lit edge. u = how far the hole has opened. */
function ground(k, x0, y0, w, h, f, u, o = {}) {
  const { c } = k, top = y0 + h * 0.36, D = h * 0.5, N = 120, edge = [];
  for (let i = 0; i <= N; i++) { const q = (i / N) * 2 - 1; edge.push([x0 + (i / N) * w, top + (f(q) * u + 0.012 * Math.sin(q * 23) + 0.008 * Math.sin(q * 61)) * D]); }
  c.save(); c.beginPath(); c.moveTo(x0, y0 + h); edge.forEach((p) => c.lineTo(...p)); c.lineTo(x0 + w, y0 + h); c.closePath(); c.save(); c.clip();
  k.pic('s90', x0, y0, w, h, o.z ?? 1.15, 0.4, 0.3); const g = c.createLinearGradient(0, top, 0, y0 + h); g.addColorStop(0, 'rgba(38,28,30,.25)'); g.addColorStop(1, 'rgba(5,6,14,.93)'); c.fillStyle = g; c.fillRect(x0, y0, w, h); c.restore();
  k.line(edge, '#f3e4d2', 5); c.restore(); return { top, D };
}
function dust(k, x, y, n, t, spread, speed, seed = 0) { // powder thrown up from x,y; falls back
  const { c } = k; c.save(); c.fillStyle = SAND;
  for (let i = 0; i < n; i++) { const b = hash(i + seed) * 0.5, q = t - b; if (q <= 0) continue; const a = (hash(i + seed + 0.3) - 0.5) * spread, v = speed * (0.35 + 0.65 * hash(i + seed + 0.7)), px = x + Math.sin(a) * v * q, py = y - Math.cos(a) * v * q + 0.5 * speed * 0.55 * q * q; if (py > y + 4) continue; c.globalAlpha = 0.75 * clamp(1.6 - q * 0.5); const s = 2 + 3.5 * hash(i + seed + 0.9); c.fillRect(px, py, s, s); }
  c.restore();
}
/** One bet fills the screen. args.n = 0,1,2; args.hit = spoken words at which the hole opens. */
export function bet(k) {
  const { W, H, args } = k, n = args.n; k.bg('#101325', '#2a1420', 0.8); const t0 = Math.min(k.cue(args.hit), k.dur * 0.6), u = out(k.t, t0, 0.9), x = W * 0.36, w = W * 0.64;
  const { top, D } = ground(k, x, 0, w, H, shape[n], u), mx = x + w / 2, fall = clamp((k.t - t0 + 0.35) / 0.35);
  if (fall > 0 && fall < 1) { k.glow(mx, mix(-40, top, fall), 60, '#ffd9b0', 1); k.line([[mx, mix(-40, top, fall) - 130], [mx, mix(-40, top, fall)]], '#ffe7cf', 7); }
  k.glow(mx, top, W * 0.2, '#ffb27a', 1.1 * clamp(1 - (k.t - t0) / 0.7) * (k.t > t0 ? 1 : 0)); dust(k, mx, top - 6, [520, 130, 26][n], k.t - t0, [1.5, 1.1, 0.4][n], H * [0.62, 0.4, 0.3][n], n * 50);
  k.shade('l', 0.9, 0.5); k.text(String(n + 1), W * 0.075, H * 0.36, { size: H * 0.42, weight: 850, color: RED, alpha: out(k.t, 0, 0.35) }); k.text(NAMES[n], W * 0.08, H * 0.66, { size: 92, weight: 850, alpha: out(k.t, 0.15, 0.4) });
  const a = k.on(args.size || SIZES[n]); k.text(SIZES[n], W * 0.08, H * 0.755, { size: 54, weight: 600, color: ICE, alpha: a });
  if (a > 0 && n === 1) { const r = 0.07 * w / 2, y = top - H * 0.05; k.arrow(mx - r - 190, y, mx - r - 6, y, ICE, 6, a); k.arrow(mx + r + 190, y, mx + r + 6, y, ICE, 6, a); }
  if (a > 0 && n === 0) { const r = 0.74 * w / 2, y = top - H * 0.09; k.line([[mx - r * a, y], [mx + r * a, y]], ICE, 5); k.line([[mx - r * a, y - 16], [mx - r * a, y + 16]], ICE, 5); k.line([[mx + r * a, y - 16], [mx + r * a, y + 16]], ICE, 5); }
}
/** All three side by side. args.lit = words at which each lights; args.x = {index: words} crosses one out; args.win = {index, at}. */
export function bets(k) {
  const { W, H, args } = k; k.bg('#101325', '#2a1420', 0.8); k.push(1, 1.03); const g = W * 0.022, w = (W * 0.9 - 2 * g) / 3, h = H * 0.62, y = H * 0.13, { c } = k;
  for (let n = 0; n < 3; n++) {
    const x = W * 0.05 + n * (w + g), a = out(k.t, 0.12 * n, 0.45), lit = args.lit ? k.on(args.lit[n], 0.35) : 1, gone = args.x && args.x[n] !== undefined ? (args.x[n] === true ? 1 : k.on(args.x[n], 0.35)) : 0, win = args.win && args.win.n === n ? k.on(args.win.at, 0.4) : 0;
    c.save(); c.globalAlpha = a * (gone ? mix(1, 0.4, gone) : 1); c.beginPath(); c.roundRect(x, y, w, h, 20); c.save(); c.clip(); const s = c.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, '#0a0f24'); s.addColorStop(1, '#241a2c'); c.fillStyle = s; c.fillRect(x, y, w, h); ground(k, x, y, w, h, shape[n], 1, { z: 1.6 }); c.restore();
    c.lineWidth = 4 + 6 * Math.max(win, args.lit ? lit : 0); c.strokeStyle = win > 0.3 || (args.lit && lit > 0.3) ? RED : 'rgba(255,255,255,.35)'; c.stroke(); k.text(String(n + 1), x + 34, y + 74, { size: 118, weight: 850, color: RED }); k.text(NAMES[n], x + w / 2, y + h + 70, { size: 68, weight: 850, align: 'center' }); c.restore();
    if (gone > 0) { k.line([[x + w * 0.16, y + h * 0.2], [x + w * 0.84, y + h * 0.84]], RED, 18, clamp(gone * 2)); k.line([[x + w * 0.84, y + h * 0.2], [x + w * 0.16, y + h * 0.84]], RED, 18, clamp(gone * 2 - 1)); }
  }
}
/** The hole as one team reads it: small pit in a wide, shallow dish. */
export function sombrero(k) {
  const { W, H } = k; k.bg('#101325', '#2a1420', 0.8); k.push(1, 1.05, W / 2, H * 0.5); const f = (x) => (Math.abs(x) < 0.62 ? 0.09 * (1 - (x / 0.62) ** 2) : -0.05 * Math.exp(-(((Math.abs(x) - 0.66) / 0.07) ** 2))) + (Math.abs(x) < 0.17 ? 0.3 * (1 - (x / 0.17) ** 2) : 0), u = out(k.t, 0.1, 1.1);
  const { top, D } = ground(k, 0, 0, W, H, f, u, { z: 1.05 }), mx = W / 2, bar = (r, y, s, a) => { if (a <= 0) return; k.line([[mx - r * a, y], [mx + r * a, y]], ICE, 5); for (const q of [-1, 1]) k.line([[mx + q * r * a, y - 15], [mx + q * r * a, y + 15]], ICE, 5); k.text(s, mx, y - 48, { size: 56, weight: 750, align: 'center', color: ICE, alpha: a }); };
  bar(0.17 * W / 2, top - H * 0.05, '50 m', k.on('small pit')); bar(0.66 * W / 2, top - H * 0.19, '150 to 200 m', k.on('wide'));
  const a = k.on('sombrero', 0.8); if (a > 0) { const p = []; for (let i = 0; i <= 80; i++) { const q = (i / 80) * 2 - 1; p.push([mx + q * 0.7 * W / 2, top + (f(q * 0.7) + 0.05) * D + 26]); } k.line(p, RED, 12, a); }
}
/** Seen from above its pole: the comet turns, the marked side faces the ship or it does not. args.late: the ship comes 8 h 20 later. */
export function turn(k) {
  const { W, H, args } = k; k.bg('#0c1430', '#201430', 1); const tall = H > W, cx = W * 0.62, cy = H * (tall ? 0.4 : 0.5), r = Math.min(H * 0.33, W * 0.35), u = clamp(k.t / (k.dur * 0.92)), end = args.late ? Math.PI : Math.PI + 2.5, rot = end - (1 - u) * 2.6;
  k.glow(cx, cy, r * 1.7, '#6a86c8', 0.3); k.disc('t11', cx, cy, r, [0.55, 0.47, 0.3], rot * 1, 1); const hx = cx + Math.cos(rot) * r * 0.93, hy = cy + Math.sin(rot) * r * 0.93; k.glow(hx, hy, 90, RED, 0.9); k.ball(hx, hy, 20, '#ffd0c8', RED); k.text('the hole', hx + Math.cos(rot) * 40 + (Math.cos(rot) < 0 ? -16 : 16), hy + Math.sin(rot) * 56, { size: 46, weight: 750, align: Math.cos(rot) < 0 ? 'right' : 'left', color: '#ffd0c8' });
  const sx = W * 0.2, sy = mix(-60, H / 2, ease(u, 0, 1)); k.line([[sx, 0], [sx, H]], 'rgba(255,255,255,.25)', 3, 1, [14, 16]); k.ball(sx, sy, 17, '#ffffff', '#8fa8e8'); k.text('Stardust', sx - 34, sy, { size: 44, weight: 700, align: 'right' });
  const a = ease(u, 0.86, 1); if (a > 0) { k.c.save(); k.c.globalAlpha = 0.28 * a; k.c.fillStyle = args.late ? '#c8f0d0' : '#ffb0a8'; k.c.beginPath(); k.c.moveTo(sx, sy); k.c.lineTo(cx - r * 0.55, cy - r * 0.8); k.c.lineTo(cx - r * 0.55, cy + r * 0.8); k.c.fill(); k.c.restore(); }
}
/** 100 x 100 grains: one lap of the Sun. One grain is what NASA knocked off. */
export function lap(k) {
  const { W, H, c } = k; k.bg('#160f18', '#331a14', 0.6); const n = 100, s = H * 0.86 / n, x0 = W * 0.44, y0 = H * 0.07, t1 = Math.min(k.cue('ten billion'), k.dur * 0.5), u = out(k.t, t1 - 1.2, 2.4);
  for (let i = 0; i < n * n * u; i++) { const j = (i * 7919) % (n * n), x = j % n, y = Math.floor(j / n); if (x === 12 && y === 50) continue; c.globalAlpha = 0.35 + 0.6 * hash(j); c.fillStyle = hash(j + 0.4) > 0.5 ? '#e8c79c' : '#c99f74'; c.fillRect(x0 + x * s, y0 + y * s, s * 0.72, s * 0.72); }
  c.globalAlpha = 1; const hx = x0 + 12.4 * s, hy = y0 + 50.4 * s; k.glow(hx, hy, 60, RED, 0.8); c.fillStyle = '#fff'; c.fillRect(hx - s * 0.5, hy - s * 0.5, s, s); k.arrow(W * 0.36, hy, hx - 22, hy, RED, 7, out(k.t, 0.1, 0.5));
  k.text('NASA', W * 0.345, hy, { size: 78, weight: 850, align: 'right', color: '#fff' }); k.text('one lap\nof the Sun', W * 0.345, H * 0.76, { size: 64, weight: 750, align: 'right', color: SAND, alpha: u });
}
