// Deep Impact: the three bets, the turning comet, the real hole in section, and the weight of one lap.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a || 1e-6)); return u * u * (3 - 2 * u); }, out = (t, a, d = 0.6) => 1 - (1 - clamp((t - a) / d)) ** 3;
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const RED = '#ff5a4f', ICE = '#bfe2ff', SAND = '#e9c9a0';
const NAMES = ['STADIUM', 'POTHOLE', 'SHAFT'], SIZES = ['200 metres', '10 metres', 'narrow, deep'];

/** Every drawing says that it is one. */
const label = (k) => (k.H > k.W ? k.text('Drawing', k.W * 0.95, k.H * 0.625, { size: 30, weight: 600, align: 'right', color: '#c9cdd8' }) : k.text('Drawing', k.W * 0.95, k.H * 0.955, { size: 28, weight: 600, align: 'right', color: '#c9cdd8' }));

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
  label(k);
}
/** All three side by side. args.lit = words at which each lights; args.x = {index: words} crosses one out; args.win = {index, at}. */
export function bets(k) {
  const { W, H, args } = k; k.bg('#101325', '#2a1420', 0.8); k.push(1, 1.03); const g = W * 0.022, w = (W * 0.9 - 2 * g) / 3, h = H * 0.62, y = H * 0.13, { c } = k;
  for (let n = 0; n < 3; n++) {
    const x = W * 0.05 + n * (w + g), a = args.x || args.lit ? 1 : out(k.t, 0.12 * n, 0.45), lit = args.lit ? k.on(args.lit[n], 0.35) : 1, gone = args.x && args.x[n] !== undefined ? (args.x[n] === true ? 1 : k.on(args.x[n], 0.35)) : 0, win = args.win && args.win.n === n ? k.on(args.win.at, 0.4) : 0;
    c.save(); c.globalAlpha = a * (gone ? mix(1, 0.4, gone) : 1); c.beginPath(); c.roundRect(x, y, w, h, 20); c.save(); c.clip(); const s = c.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, '#0a0f24'); s.addColorStop(1, '#241a2c'); c.fillStyle = s; c.fillRect(x, y, w, h); ground(k, x, y, w, h, shape[n], 1, { z: 1.6 }); c.restore();
    c.lineWidth = 4 + 6 * Math.max(win, args.lit ? lit : 0); c.strokeStyle = win > 0.3 || (args.lit && lit > 0.3) ? RED : 'rgba(255,255,255,.35)'; c.stroke(); k.text(String(n + 1), x + 34, y + 74, { size: 118, weight: 850, color: RED }); k.text(NAMES[n], x + w / 2, y + h + 70, { size: 68, weight: 850, align: 'center' }); c.restore();
    if (gone > 0) { k.line([[x + w * 0.16, y + h * 0.2], [x + w * 0.84, y + h * 0.84]], RED, 18, clamp(gone * 2)); k.line([[x + w * 0.84, y + h * 0.2], [x + w * 0.16, y + h * 0.84]], RED, 18, clamp(gone * 2 - 1)); }
  }
  label(k);
}
/** The hole as one team reads it: small pit in a wide, shallow dish. */
export function sombrero(k) {
  const { W, H } = k; k.bg('#101325', '#2a1420', 0.8); k.push(1, 1.05, W / 2, H * 0.5); const f = (x) => (Math.abs(x) < 0.48 ? 0.09 * (1 - (x / 0.48) ** 2) : -0.05 * Math.exp(-(((Math.abs(x) - 0.52) / 0.06) ** 2))) + (Math.abs(x) < 0.17 ? 0.3 * (1 - (x / 0.17) ** 2) : 0), u = out(k.t, 0.1, 1.1);
  const { top, D } = ground(k, 0, 0, W, H, f, u, { z: 1.05 }), mx = W / 2, bar = (r, y, s, a) => { if (a <= 0) return; k.line([[mx - r * a, y], [mx + r * a, y]], ICE, 5); for (const q of [-1, 1]) k.line([[mx + q * r * a, y - 15], [mx + q * r * a, y + 15]], ICE, 5); k.text(s, mx, y - 48, { size: 56, weight: 750, align: 'center', color: ICE, alpha: a }); };
  bar(0.17 * W / 2, top - H * 0.05, '50 m', k.on('small pit')); bar(0.51 * W / 2, top - H * 0.19, 'about 150 m', k.on('wide'));
  const a = k.on('sombrero', 0.8); if (a > 0) { const p = []; for (let i = 0; i <= 80; i++) { const q = (i / 80) * 2 - 1; p.push([mx + q * 0.7 * W / 2, top + (f(q * 0.7) + 0.05) * D + 26]); } k.line(p, RED, 12, a); }
  label(k);
}
/** Seen from above its pole: the comet turns, the marked side faces the ship or it does not. args.late: the ship comes 8 h 20 later. */
export function turn(k) {
  const { W, H, args } = k; k.bg('#0c1430', '#201430', 1); const tall = H > W, cx = W * 0.62, cy = H * (tall ? 0.4 : 0.5), r = Math.min(H * 0.33, W * 0.35), u = clamp(k.t / (k.dur * 0.92)), LAG = 1.27, end = args.late ? Math.PI : Math.PI - LAG, rot = end - (1 - u) * (args.late ? LAG : 2.6);
  k.glow(cx, cy, r * 1.7, '#6a86c8', 0.3); k.disc('t11', cx, cy, r, [0.55, 0.47, 0.3], rot * 1, 1); const hx = cx + Math.cos(rot) * r * 0.93, hy = cy + Math.sin(rot) * r * 0.93; k.glow(hx, hy, 90, RED, 0.9); k.ball(hx, hy, 20, '#ffd0c8', RED); if (tall) { const c = k.c, v = args.late ? 0 : 1; c.save(); c.translate(v * (Math.min(hx, W * 0.86) - hx - 141), v * 76); c.fillStyle = 'rgba(16,12,28,.72)'; c.beginPath(); c.roundRect(hx + 34, hy - 36, 214, 72, 16); c.fill(); k.text('the hole', hx + 48, hy, { size: 46, weight: 750, align: 'left', color: '#ffffff' }); c.restore(); } else k.text('the hole', hx + Math.cos(rot) * 40 + (Math.cos(rot) < 0 ? -16 : 16), hy + Math.sin(rot) * 56, { size: 46, weight: 750, align: Math.cos(rot) < 0 ? 'right' : 'left', color: '#ffd0c8' });
  const sx = W * 0.2, sy = mix(H * (tall ? 0.17 : 0.14), tall ? cy : H / 2, ease(u, 0, 1)); k.line([[sx, 0], [sx, H]], 'rgba(255,255,255,.25)', 3, 1, [14, 16]); k.ball(sx, sy, 17, '#ffffff', '#8fa8e8'); tall ? k.text('Stardust', W * 0.05, sy + 62, { size: 44, weight: 700 }) : k.text('Stardust', sx - 34, sy, { size: 44, weight: 700, align: 'right' });
  const a = ease(u, 0.86, 1); if (a > 0) { k.c.save(); const x1 = cx - r * 0.2, q = (x1 - sx) / (cx - r * 0.55 - sx), hh = r * 0.8 * q, g = k.c.createLinearGradient(sx, 0, x1, 0), rgb = args.late ? '200,240,208' : '255,176,168'; g.addColorStop(0, `rgba(${rgb},.5)`); g.addColorStop(0.5, `rgba(${rgb},.3)`); g.addColorStop(1, `rgba(${rgb},0)`); k.c.globalAlpha = a; k.c.fillStyle = g; k.c.beginPath(); k.c.moveTo(sx, sy); k.c.lineTo(x1, cy - hh); k.c.lineTo(x1, cy + hh); k.c.fill(); k.c.restore(); }
  label(k);
}
/** 100 x 100 grains: one lap of the Sun. One grain is what NASA knocked off. */
export function lap(k) {
  const { W, H, c } = k; k.bg('#160f18', '#331a14', 0.6); const n = 100, s = H * 0.86 / n, x0 = W * 0.44, y0 = H * 0.07, t1 = Math.min(k.cue('ten billion'), k.dur * 0.5), u = out(k.t, t1 - 1.2, 2.4);
  for (let i = 0; i < n * n * u; i++) { const j = (i * 7919) % (n * n), x = j % n, y = Math.floor(j / n); if (x === 12 && y === 50) continue; c.globalAlpha = 0.35 + 0.6 * hash(j); c.fillStyle = hash(j + 0.4) > 0.5 ? '#e8c79c' : '#c99f74'; c.fillRect(x0 + x * s, y0 + y * s, s * 0.72, s * 0.72); }
  c.globalAlpha = 1; const hx = x0 + 12.4 * s, hy = y0 + 50.4 * s; k.glow(hx, hy, 60, RED, 0.8); c.fillStyle = '#fff'; c.fillRect(hx - s * 0.5, hy - s * 0.5, s, s); k.arrow(W * 0.36, hy, hx - 22, hy, RED, 7, out(k.t, 0.1, 0.5));
  k.text('NASA', W * 0.345, hy, { size: 78, weight: 850, align: 'right', color: '#fff' }); k.text('one lap\nof the Sun', W * 0.345, H * 0.76, { size: 64, weight: 750, align: 'right', color: SAND, alpha: u });
  label(k);
}
/** The ship's layered shield from the side: twelve grains come in, holes in the first two layers, nothing gets past the third. */
export function shield(k) {
  const { W, H, c } = k; k.bg('#0c1430', '#201430', 1); const P = [0.46, 0.6, 0.74].map((x) => x * W), n = 12, v = W * 1.5, T = k.dur * 0.62;
  const g = Array.from({ length: n }, (_, i) => ({ y: H * (0.12 + 0.76 * (((i * 5) % n) + 0.15 + 0.7 * hash(i + 0.7)) / n), s: 0.7 + 0.8 * hash(i + 0.31), t0: -0.25 + T * (i / n) }));
  const at = (q, x) => q.t0 + x / v; // moment at which grain q reaches x
  P.forEach((x, j) => {
    const lw = [30, 44, 64][j]; k.line([[x, H * 0.07], [x, H * 0.93]], ['#d9dfeb', '#c9a76a', '#8793ad'][j], lw);
    if (j < 2) for (const q of g) if (k.t > at(q, x)) { c.fillStyle = '#0d1330'; { const h = (13 + 5 * j) * q.s; c.fillRect(x - lw / 2 - 3, q.y - h, lw + 6, 2 * h); }; }
  });
  for (const q of g) {
    const x = (k.t - q.t0) * v, stop = P[2] - 34; if (x > 0 && x < stop) { k.line([[Math.max(0, x - 210), q.y], [x, q.y]], 'rgba(255,214,170,.55)', 7); k.ball(x, q.y, 11, '#fff3df', SAND); }
    P.forEach((p, j) => { const a = k.t - at(q, p - (j === 2 ? 34 : 0)); if (a > 0 && a < 0.45) { k.glow(p, q.y, 90 + 160 * a, '#ffb27a', 1 - a / 0.45); for (let m = 0; m < 9; m++) { const d = (hash(m + q.y) - 0.5) * 2.2, r = 420 * a * (0.4 + hash(m * 3 + q.y)), s = j === 2 ? -1 : 1; c.globalAlpha = 1 - a / 0.45; c.fillStyle = SAND; c.fillRect(p + s * Math.cos(d) * r, q.y + Math.sin(d) * r, 6, 6); } c.globalAlpha = 1; } });
  }
  label(k);
}
/** The middle of the hole: dust goes straight up, comes straight back down and leaves a low bump. */
export function bump(k) {
  const { W, H, c } = k; k.bg('#101325', '#2a1420', 0.8); const up = Math.min(k.cue('straight up'), k.dur * 0.3) - 0.2, dn = Math.max(up + 0.7, Math.min(k.cue('straight back down'), k.dur * 0.65)), v = ease(k.t, dn + 0.25, dn + 1.1);
  const f = (x) => (Math.abs(x) < 0.62 ? 0.17 * (1 - (x / 0.62) ** 2) : -0.05 * Math.exp(-(((Math.abs(x) - 0.66) / 0.07) ** 2))) - 0.085 * v * Math.exp(-((x / 0.13) ** 2));
  const { top, D } = ground(k, 0, 0, W, H, f, 1, { z: 1.05 }), mx = W / 2, y0 = top + 0.17 * D;
  c.save(); c.fillStyle = SAND; for (let i = 0; i < 620; i++) { const e = hash(i) ** 1.5, h = (0.06 + 0.94 * e) * (y0 - H * 0.1), a = up + 0.35 * hash(i + 0.2), r = out(k.t, a, 0.8), w = clamp((k.t - dn - 0.25 * hash(i + 0.6)) / 0.65), z = h * r * (1 - w * w); if (k.t < a || w >= 1) continue; const x = mx + (hash(i + 0.4) + hash(i + 0.55) - 1) * W * (0.05 + 0.05 * e * r), s = 4 + 5 * hash(i + 0.8); c.globalAlpha = 0.85; c.fillRect(x, y0 - z, s, s); } c.restore();
  label(k);
}
/** What the telescopes measured: the comet gets a little brighter and darker as it turns. A sketch, not the data. */
export function curve(k) {
  const { W, H, c } = k; k.bg('#0c1430', '#201430', 1); const tall = H > W, x0 = W * (tall ? 0.1 : 0.12), x1 = W * (tall ? 0.92 : 0.93), ym = H * (tall ? 0.41 : 0.6), amp = H * (tall ? 0.07 : 0.15), n = tall ? 70 : 130, u = out(k.t, 0, Math.min(2.6, k.dur * 0.75)), y = (q) => ym - amp * (0.72 * Math.sin(q * 25.1 - 0.6) + 0.28 * Math.sin(q * 12.55 + 0.9));
  k.line([[x0, ym + amp * 1.7], [x1, ym + amp * 1.7]], 'rgba(255,255,255,.35)', 3); const p = []; for (let i = 0; i <= 200 * u; i++) p.push([mix(x0, x1, i / 200), y(i / 200)]); if (p.length > 1) k.line(p, 'rgba(191,226,255,.45)', 5);
  for (let i = 0; i < n * u; i++) { const q = (i + 0.5) / n; k.ball(mix(x0, x1, q), y(q) + (hash(i) - 0.5) * amp * 0.5, tall ? 8 : 9, '#ffffff', ICE); }
  const z = tall ? 38 : 40; k.text('brighter', x0, ym - amp * 1.45, { size: z, weight: 650, color: '#c9cdd8' }); k.text('darker', x0, ym + amp * 1.35, { size: z, weight: 650, color: '#c9cdd8' });
  if (tall) { k.text('1,922', W / 2, H * 0.17, { size: 150, weight: 850, align: 'center' }); k.text('measurements in 13 years', W / 2, H * 0.245, { size: 52, weight: 700, align: 'center' }); }
  else { k.text('1,922 measurements', x0, H * 0.17, { size: 104, weight: 850 }); k.text('over 13 years', x0, H * 0.275, { size: 60, weight: 700, color: ICE, alpha: k.on('thirteen years') }); }
  label(k);
}
