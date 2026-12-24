// Drawn shots for "ingenuity". All use real pictures: Flight 70 sand, the first-flight navigation frame, the report's model of the helicopter.
let heliCanvas; // the CAD picture of the report, magenta ground made transparent once
function heli(k) {
  if (heliCanvas) return heliCanvas;
  const i = k.img('heli'), o = document.createElement('canvas'); o.width = i.width; o.height = i.height; const x = o.getContext('2d'); x.drawImage(i, 0, 0);
  const d = x.getImageData(0, 0, o.width, o.height), a = d.data;
  for (let n = 0; n < a.length; n += 4) { const m = Math.min(a[n], a[n + 2]) - a[n + 1]; if (m > 20) { const u = Math.max(0, 1 - (m - 20) / 90); a[n + 3] = 255 * u; a[n] = Math.min(a[n], a[n + 1] + 25); a[n + 2] = Math.min(a[n + 2], a[n + 1] + 25); } }
  x.putImageData(d, 0, 0); return (heliCanvas = o);
}
const FOOT = [0.18, 0.81]; // left foot in the picture
function putHeli(k, x, y, w, rot = 0, alpha = 1, pivot = [0.5, 0.6]) { const h = heli(k), s = w / h.width, { c } = k; c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); c.imageSmoothingQuality = 'high'; c.drawImage(h, -pivot[0] * w, -pivot[1] * h.height * s, w, h.height * s); c.restore(); }

// Flight 72, second by second: the height from the telemetry, the messages as they came in.
function label(k, s) { const tall = k.H > k.W; k.text(s, k.W * (tall ? 0.05 : 0.05), k.H * (tall ? 0.13 : 0.075), { size: tall ? 42 : 34, color: '#e8ebf2' }); }
export function descent(k) {
  const { c, W, H, mix, clamp } = k; k.pic('ripples70', 0, 0, W, H, 1.06 + 0.05 * clamp(k.t / k.dur), 0.5, 0.62); c.fillStyle = 'rgba(6,8,18,.62)'; c.fillRect(0, 0, W, H); k.shade('b', 0.6, 0.5);
  label(k, 'Drawing');
  // spoken moments -> flight seconds
  const q = [['Take-off', 0], ['Twelve metres', 13.5], ['hovering', 17], ['At nineteen', 19], ['Two seconds later', 20.9], ['not enough search', 21.2], ['The warning repeats', 22.6], ['By then it is', 30.2], ['ninety-two centimetres', 32.2]].map(([p, s]) => [k.cue(p), s]).filter((a) => a[0] !== Infinity && a[0] >= 0);
  const A = k.args || {}; if (A.from !== undefined && !(q.length && q[0][0] < 0.25)) q.unshift([0, A.from]); if (A.to !== undefined && q[q.length - 1][0] < k.dur - 0.1) q.push([k.dur, Math.max(A.to, q[q.length - 1][1])]);
  let T = q.length && q[0][1] > 0 ? q[0][1] : 0; const late = T > 20.95; if (q.length) { if (k.t >= q[q.length - 1][0]) T = q[q.length - 1][1]; else for (let i = 0; i < q.length - 1; i++) if (k.t >= q[i][0]) T = mix(q[i][1], q[i + 1][1], clamp((k.t - q[i][0]) / (q[i + 1][0] - q[i][0]))); }
  const alt = (s) => (s < 14.5 ? 12 * k.ease(s, 0, 14.5) : s < 19 ? 12 : Math.max(0.92, 12 - 11.08 * ((s - 19) / 13.2)));
  const X = (s) => W * (0.13 + 0.74 * (s / 34)), Y = (m) => H * (0.83 - 0.056 * m), pts = []; for (let s = 0; s <= T + 0.001; s += 0.2) pts.push([X(s), Y(alt(s))]); pts.push([X(T), Y(alt(T))]);
  k.line([[W * 0.09, Y(0)], [W * 0.93, Y(0)]], 'rgba(255,214,170,.55)', 4); k.line([[W * 0.09, Y(12)], [W * 0.93, Y(12)]], 'rgba(255,255,255,.18)', 2, 1, [10, 14]);
  k.text('12 m', W * 0.085, Y(12), { size: 34, align: 'right', color: '#cfd6e6' }); k.text('sand', W * 0.085, Y(0), { size: 34, align: 'right', color: '#ffd6aa' });
  if (pts.length > 1) k.line(pts, '#fff', 7); const dead = k.on('It never came', 0.3), warn = late ? 1 : k.on('not enough search', 0.4);
  const hx = X(T), hy = Y(alt(T)); k.glow(hx, hy - 30, 230, warn ? k.accent : '#8fb8ff', 0.6 * (1 - dead)); putHeli(k, hx, hy - 34, 340, warn * 0.1 * Math.sin(k.t * 7) * (1 - dead), 1 - 0.55 * dead);
  k.text(T.toFixed(0) + ' s', W * 0.5, H * 0.925, { size: 74, weight: 800, align: 'center', color: '#fff' });
  if (warn > 0) for (let i = 0; i < 5; i++) { const s = [20.9, 23, 25.2, 27.4, 29.6][i]; if (T >= s - 0.05) { const x = X(s), y = Y(alt(s)); c.save(); c.fillStyle = k.accent; c.beginPath(); c.arc(x, y, 13, 0, k.tau); c.fill(); c.restore(); } }
  if (warn > 0 && !A.last) k.text('NOT ENOUGH SEARCH FEATURES', W * 0.5, H * 0.09, { size: 62, weight: 800, align: 'center', color: k.accent, alpha: warn * (k.on('The final message', 0.3) ? 0 : 0.75 + 0.25 * Math.sin(k.t * 9)) });
  const f = A.last ? 1 : k.on('ninety-two centimetres', 0.3); if (f > 0) k.text('LAST MESSAGE: 0.92 m', W * 0.5, H * 0.09, { size: 62, weight: 800, align: 'center', color: '#fff', alpha: f * (1 - 0.45 * dead) });
}

// The real first-flight frame in two layers: the ground without the shadow, and the shadow alone (cut out by us).
let shadowCanvas;
function shadowImg(k) {
  if (shadowCanvas) return shadowCanvas; const i = k.img('shadow1'), o = document.createElement('canvas'); o.width = i.width; o.height = i.height; const x = o.getContext('2d'); x.drawImage(i, 0, 0);
  const d = x.getImageData(0, 0, o.width, o.height), a = d.data; for (let n = 0; n < a.length; n += 4) { a[n + 3] = Math.min(255, a[n] * 1.12); a[n] = a[n + 1] = a[n + 2] = 12; } x.putImageData(d, 0, 0); return (shadowCanvas = o);
}
// How it steers: the ground slides one way, so the helicopter must be moving the other way. The shadow keeps its place in the picture.
const PEB = [[0.769, 0.670], [0.841, 0.403], [0.807, 0.327], [0.716, 0.230], [0.440, 0.822], [0.801, 0.588], [0.849, 0.855], [0.809, 0.768], [0.138, 0.670], [0.062, 0.905], [0.579, 0.783], [0.347, 0.935], [0.135, 0.837], [0.064, 0.540], [0.655, 0.805], [0.196, 0.775], [0.854, 0.527], [0.829, 0.222], [0.708, 0.728], [0.205, 0.930], [0.111, 0.282], [0.546, 0.500], [0.424, 0.943], [0.895, 0.737], [0.119, 0.402], [0.936, 0.053], [0.206, 0.578], [0.545, 0.403], [0.494, 0.663], [0.471, 0.368], [0.054, 0.642], [0.134, 0.053], [0.679, 0.930], [0.366, 0.570], [0.930, 0.485], [0.786, 0.927], [0.761, 0.828], [0.304, 0.445], [0.637, 0.703], [0.460, 0.243], [0.098, 0.738], [0.524, 0.833], [0.058, 0.138], [0.320, 0.233], [0.875, 0.283], [0.849, 0.672], [0.367, 0.708], [0.709, 0.497], [0.479, 0.542], [0.782, 0.135], [0.661, 0.173], [0.634, 0.438], [0.950, 0.805], [0.630, 0.260], [0.540, 0.943], [0.542, 0.288], [0.889, 0.923], [0.699, 0.397], [0.651, 0.538], [0.730, 0.600]];
export function pebbles(k) {
  const { W, H, c } = k, A = k.args || {}, tall = H > W, say = [A.go ?? 'If the pebbles', A.heli ?? 'the helicopter is drifting'], go = k.cue(say[0]), a = go === Infinity ? 1.5 : go;
  const u = A.hold ? 0 : k.ease(k.t, a - 0.1, Math.max(a + 2.6, k.dur + 0.4)), z = A.hold ? 1.3 + 0.14 * k.clamp(k.t / k.dur) : (tall ? 1.15 : 1.44) + 0.05 * k.clamp(k.t / k.dur), fx = tall ? 0.36 : 0.42;
  const still = k.pic('ground1', 0, 0, W, H, z, fx, 0.55), at = k.pic('ground1', 0, 0, W, H, z, fx + 0.17 * u, 0.55);
  const [x0, y0] = still(0, 0), [x1, y1] = still(1, 1), sw = W * 1.75, shadow = () => (tall ? c.drawImage(shadowImg(k), W * 0.5 - 0.48 * sw, H * 0.335 - 0.455 * 0.75 * sw, sw, sw * 0.75) : c.drawImage(shadowImg(k), x0, y0, x1 - x0, y1 - y0));
  c.fillStyle = 'rgba(5,8,18,.2)'; c.fillRect(0, 0, W, H);
  PEB.forEach(([x, y], i) => { const v = A.on ? 1 : k.out(k.t, 0.05 + i * 0.02, 0.35); if (v <= 0) return; const [px, py] = at(x, y), [qx] = still(x, y); if (u > 0) k.line([[qx, py], [px, py]], 'rgba(93,255,155,.45)', 4); c.save(); c.strokeStyle = '#5dff9b'; c.lineWidth = 5; c.globalAlpha = v; c.beginPath(); c.arc(px, py, 30 - 12 * v, 0, k.tau); c.stroke(); c.restore(); });
  shadow(); label(k, tall ? 'Real frame, circles drawn by us' : 'Real frame from flight 1. Circles and movement drawn by us');
  const l = k.on(say[0], 0.5), r = k.on(say[1], 0.5), y = H * (tall ? 0.585 : 0.9), z1 = tall ? 56 : 48;
  if (l) { if (!tall) k.shade('b', 0.75, 0.3); k.arrow(W * 0.44, y, W * (tall ? 0.1 : 0.2), y, '#5dff9b', 12, l); k.text('ground', W * (tall ? 0.27 : 0.32), y - 64, { size: z1, align: 'center', color: '#5dff9b', alpha: l }); }
  if (r) { k.arrow(W * 0.56, y, W * (tall ? 0.9 : 0.8), y, '#fff', 12, r); k.text('helicopter', W * (tall ? 0.73 : 0.68), y - 64, { size: z1, align: 'center', alpha: r }); }
}

// Sliding sideways over empty sand: the ground runs through the picture, the shadow keeps its place in it (report, fig. 51).
export function camview(k) {
  const { W, H, c } = k, u = k.t / k.dur, z = 1.75, still = k.pic('ground1', 0, 0, W, H, z, 0.33, 0.5), at = k.pic('ground1', 0, 0, W, H, z, 0.33 + 0.34 * u, 0.5);
  c.fillStyle = 'rgba(5,8,18,.2)'; c.fillRect(0, 0, W, H);
  PEB.forEach(([x, y]) => { const p = at(x, y), q = Math.min(330, 0.34 * u * W * z); k.line([[p[0] + q, p[1]], p], 'rgba(93,255,155,.5)', 5); c.save(); c.strokeStyle = '#5dff9b'; c.lineWidth = 5; c.beginPath(); c.arc(p[0], p[1], 20, 0, k.tau); c.stroke(); c.restore(); });
  const sx = W * 0.5, sy = H * 0.42, w = W * 0.62, h = w * 0.75; c.drawImage(shadowImg(k), sx - 0.48 * w, sy - 0.455 * h, w, h);
  c.save(); c.strokeStyle = k.accent; c.lineWidth = 9; c.beginPath(); c.arc(sx, sy, w * 0.215, -1.5, -1.5 + k.tau * k.out(k.t, 0.15, 0.6)); c.stroke(); c.restore();
  label(k, 'Drawing from a real frame'); k.shade('b', 0.85, 0.34); const v = k.out(k.t, 0.3, 0.4), f = k.on('you will believe', 0.4), g = k.on('while you slide', 0.4);
  k.text('The shadow stays in place', sx, H * 0.09, { size: 48, align: 'center', color: '#fff', alpha: v });
  if (f) k.text('IT FEELS: NOT MOVING', W * 0.27, H * 0.9, { size: 56, weight: 800, align: 'center', color: '#ff8a80', alpha: f });
  if (g) { k.text('REAL: SLIDING AWAY', W * 0.73, H * 0.9, { size: 56, weight: 800, align: 'center', color: '#5dff9b', alpha: g }); k.arrow(W * 0.6, H * 0.82, W * 0.86, H * 0.82, '#5dff9b', 13, g); }
}
// Coming down, seen from the side: the false drift points at the shadow, the push goes away from it (report, p. 59).
export function falsedrift(k) {
  const { W, H, c, mix } = k; k.pic('ripples70', 0, 0, W, H, 1.25, 0.6, 0.66); c.fillStyle = 'rgba(10,8,18,.42)'; c.fillRect(0, 0, W, H);
  const push = k.dur * 0.5, p = k.ease(k.t, push, k.dur + 0.6), hx = W * (0.47 - 0.15 * p), hy = H * mix(0.27, 0.46, k.clamp(k.t / k.dur)), gy = H * 0.76, sx = hx + (gy - hy) * 0.72 + W * 0.02;
  const uy = -60, ux = hx - (hy - uy) * 0.72; k.glow(ux, uy, 560, '#ffd9a0', 0.8); k.line([[ux, uy], [sx, gy]], 'rgba(255,225,170,.6)', 5, 1, [18, 16]);
  c.save(); c.translate(sx, gy); c.scale(1, 0.34); const w = 620; c.drawImage(shadowImg(k), -0.48 * w, -0.455 * w * 0.75, w, w * 0.75); c.restore();
  copter(k, hx, hy, 430, -0.1 * p, [0.5, 0.55], { spin: 1 }); label(k, 'Drawing'); k.shade('b', 0.85, 0.3);
  const f = k.out(k.t, 0.4, 0.5), g = k.out(k.t, push - 0.1, 0.5), y = hy + 20;
  k.arrow(hx + 250, y, hx + 580, y, k.accent, 14, f); k.text('FALSE DRIFT', hx + 415, y - 62, { size: 50, weight: 800, align: 'center', color: '#ff8a80', alpha: f });
  if (g) { k.arrow(hx - 240, y, hx - 520, y, '#fff', 16, g); k.text('PUSH', hx - 375, y - 62, { size: 50, weight: 800, align: 'center', alpha: g }); }
  k.text('On the way down it even feels a false drift, and pushes the other way', W / 2, H * 0.92, { size: 44, align: 'center', alpha: f });
}

// The helicopter with blades that can spin, bend and snap. Coordinates of the report's picture, 1000 wide.
const BL = [{ q: [[80, 440], [396, 344], [396, 392], [80, 512]], cut: 396, brk: [228, 421], tip: 90 }, { q: [[700, 215], [930, 145], [960, 145], [960, 215], [900, 221], [850, 242], [800, 263], [750, 284], [700, 310]], cut: 700, brk: [778, 226], tip: 915 },
  { q: [[60, 512], [80, 512], [372, 401], [372, 496], [360, 500], [320, 508], [200, 535], [60, 556]], cut: 372, brk: [218, 505], tip: 72 }, { q: [[640, 328], [675, 319], [700, 310], [750, 284], [800, 263], [850, 242], [900, 221], [960, 215], [960, 268], [900, 284], [800, 318], [700, 352], [640, 371]], cut: 640, brk: [808, 298], tip: 950 }];
let parts; function heliParts(k) {
  if (parts) return parts; const h = heli(k), f = h.width / 1000, mk = () => { const o = document.createElement('canvas'); o.width = h.width; o.height = h.height; return [o, o.getContext('2d')]; }, path = (x, q) => { x.beginPath(); q.forEach(([a, b], i) => (i ? x.lineTo(a * f, b * f) : x.moveTo(a * f, b * f))); x.closePath(); };
  const [body, b] = mk(); b.drawImage(h, 0, 0); b.globalCompositeOperation = 'destination-out'; BL.forEach((l) => { path(b, l.q); b.fill(); });
  return (parts = { f, body, blades: BL.map((l) => { const [o, x] = mk(); path(x, l.q); x.clip(); x.drawImage(h, 0, 0); return o; }) });
}
function copter(k, x, y, w, rot, pivot, o = {}) {
  const { c } = k, { f, body, blades } = heliParts(k), H1 = body.height / f, spin = o.spin ?? 0, bend = o.bend ?? 0, off = o.off ?? -1;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(w / 1000, w / 1000); c.translate(-pivot[0] * 1000, -pivot[1] * H1); c.imageSmoothingQuality = 'high'; c.drawImage(body, 0, 0, 1000, H1);
  BL.forEach((l, n) => {
    const s = Math.sign(l.tip - l.cut), len = Math.abs(l.tip - l.cut), up = s < 0 ? -1 : 1, A = 105 * bend, dy = (px) => up * A * ((Math.abs(px - l.cut) / len) ** 2), end = off >= 0 ? l.brk[0] : l.tip + s * 8;
    c.save(); c.globalAlpha *= 1 - 0.72 * spin; for (let px = 0; px < Math.abs(end - l.cut); px += 4) { const X = s > 0 ? l.cut + px : l.cut - px - 4, d = Math.min(4, Math.abs(end - l.cut) - px); c.drawImage(blades[n], X * f, 0, 4 * f + 1, body.height, X, dy(X + 2), d + 0.6, H1); }
    if (off >= 0) { const [bx, by] = l.brk, sx = s > 0 ? bx : l.tip - 10, sw = Math.abs(l.tip - bx) + 10; c.translate(bx + s * off * (330 + 60 * n), by + dy(bx) + up * off * (90 - 40 * n) + 260 * off * off); c.rotate(up * off * (3.2 + n)); c.drawImage(blades[n], sx * f, 0, sw * f, body.height, sx - bx, -by, sw, H1); }
    c.restore();
    if (o.mark) { const [bx, by] = l.brk; c.save(); c.globalAlpha *= o.mark; c.strokeStyle = k.accent; c.lineWidth = 7; c.beginPath(); c.arc(bx, by + dy(bx), 34, 0, k.tau); c.stroke(); c.restore(); }
    if (off >= 0 && off < 0.7) for (let i = 0; i < 9; i++) { const v = k.hash(i + n * 11), a = v * 6.28, d = off * (120 + 340 * k.hash(i + 3 + n)); c.save(); c.globalAlpha *= 1 - off / 0.7; c.fillStyle = v > 0.5 ? '#2a2522' : '#e8d9c0'; c.fillRect(l.brk[0] + Math.cos(a) * d + s * 160 * off, l.brk[1] + Math.sin(a) * d, 5 + 9 * v, 4); c.restore(); }
  });
  if (spin > 0) [[505, 322, 445, -0.364, 1], [511, 402, 466, -0.323, -1]].forEach(([cx, cy, R, a, way], n) => { c.save(); c.translate(cx, cy); c.rotate(a); c.globalAlpha *= spin; c.fillStyle = 'rgba(38,30,27,.2)'; c.beginPath(); c.ellipse(0, 0, R, 46, 0, 0, k.tau); c.fill(); c.strokeStyle = 'rgba(30,24,22,.35)'; c.lineWidth = 3; c.stroke();
    for (let j = 0; j < 2; j++) for (let m = 0; m < 7; m++) { const q = way * (k.t * 21 - m * 0.09) + j * Math.PI + n; c.fillStyle = `rgba(28,22,20,${0.3 - 0.035 * m})`; c.beginPath(); c.moveTo(0, 0); c.ellipse(0, 0, R, 46, 0, q, q + 0.14); c.fill(); } c.restore(); });
  c.restore();
}

// Flight 71 and 72 come down: skid sideways, a foot digs in, the body tips, the blades bend and snap. args.a = skid | trip | bend | snap
export function trip(k) {
  const { W, H, c, mix, clamp } = k, A = k.args || {}, a = A.a || 'trip', tall = H > W, s = W * (tall ? 0.86 : 0.5), at = (p, d) => { const x = p ? k.cue(p) : Infinity; return x === Infinity ? d : x; };
  const X0 = W * (tall ? 0.55 : A.plan ? 0.74 : 0.7), Xc = W * (tall ? 0.36 : 0.52), X1 = W * (tall ? 0.17 : 0.25), Y1 = H * (tall ? 0.53 : 0.79), Y0 = H * (tall ? 0.38 : 0.5);
  let hit = -9, dig = 9e9, tipAt = 9e9, bendAt = 9e9, snapAt = 9e9, xEnd = X1;
  if (a === 'skid') { hit = A.air ? 9e9 : at(A.hit, k.dur * 0.4); xEnd = mix(Xc, X1, 0.8); }
  if (a === 'trip') { hit = -0.9; dig = at('A foot dug', 0) + 0.35; tipAt = Math.max(at('The body tipped', dig + 0.9), dig + 0.25); }
  if (a === 'snap') { dig = A.tipped ? -3 : 0.35; tipAt = A.tipped ? -3 : 0.75; bendAt = at(A.bend, tipAt + 0.9); bendAt = Math.max(bendAt, A.tipped ? 0.1 : 1.3); snapAt = bendAt + (A.tipped ? 0.45 : 0.8); hit = -1; }
  if (a === 'bend') { dig = tipAt = -5; bendAt = at('They bend', k.dur * 0.6) - 0.15; }
  // the foot: in the air, sliding, stuck
  let fx, fy; const stop = a === 'skid' ? k.dur + 0.4 : dig;
  if (k.t < hit) { const u = A.air ? clamp(k.t / k.dur) * 0.5 : mix(A.from ?? 0, 1, clamp(k.t / hit)); fx = mix(X0, Xc, u); fy = mix(Y0, Y1, u ** 1.8); } else { const u = clamp((k.t - hit) / Math.max(0.01, stop - hit)); fx = mix(Xc, xEnd, 1 - (1 - u) ** 1.6); fy = Y1 - (a === 'skid' ? 34 * Math.abs(Math.sin(Math.min(1, (k.t - hit) / 0.45) * Math.PI)) : 0); }
  const tilt = 0.34 * k.ease(k.t, tipAt - 0.05, tipAt + 0.6) + 0.05 * clamp((k.t - tipAt) / 3), rot = -tilt + (k.t < hit ? 0.09 + 0.02 * Math.sin(k.t * 5) : a === 'skid' ? 0.09 * (1 - k.out(k.t, hit, 0.5)) - 0.05 * k.out(k.t, hit, 0.3) * (1 - k.ease(k.t, hit + 0.4, hit + 1.4)) : 0);
  const bend = bendAt > 1e9 ? 0 : k.ease(k.t, bendAt, bendAt + 0.7) * (k.t > snapAt ? Math.max(0.2, 1 - (k.t - snapAt) * 6) : 1), off = k.t > snapAt ? (k.t - snapAt) * (tall ? 0.6 : 0.5) : -1, slow = a === 'bend' ? 1 - k.ease(k.t, bendAt - 0.7, bendAt - 0.05) : bendAt > 1e9 ? 1 : 1 - k.ease(k.t, bendAt - 0.4, bendAt + 0.05);
  const cam = a === 'bend' ? mix(1.5, 1.68, clamp(k.t / k.dur)) : a === 'snap' ? mix(1.0, tall ? 1.06 : 1.16, k.ease(k.t, 0, k.dur)) : 1 + 0.05 * clamp(k.t / k.dur), cx = a === 'bend' ? fx + 0.3 * s : W / 2, cy = a === 'bend' ? Y1 - 0.43 * s : H * 0.45;
  c.save(); c.translate(W / 2, a === 'bend' ? H * 0.5 : cy); c.scale(cam, cam); c.translate(-cx, -cy);
  if (a === 'bend') k.pic('ripples70', -W * 0.5, -H * 0.5, W * 2, H * 2, 1.0, 0.5, 0.75); else k.pic('ripples70', -W * 0.1, -H * 0.1, W * 1.2, H * 1.2, tall ? 1.1 : 1.3, 0.52, 0.86); c.fillStyle = 'rgba(30,10,4,.1)'; c.fillRect(-W, -H, W * 3, H * 3);
  const high = clamp((Y1 - fy) / (H * 0.4)); c.save(); c.globalAlpha = 0.42 * (1 - 0.6 * high); c.filter = 'blur(14px)'; c.fillStyle = '#1a0a05'; c.beginPath(); c.ellipse(fx + s * 0.34, Y1 + s * 0.03, s * 0.42, s * 0.055, 0, 0, k.tau); c.fill(); c.restore();
  if (k.t >= hit && fx < Xc - 4) { c.save(); const n = Math.ceil((Xc - fx) / 5); for (const pass of [0, 1]) for (let i = 0; i <= n; i++) { const v = k.hash(i + 5 * pass), w = k.hash(i + 71), x = Xc - i * 5, q = Math.min(1, i / 14 + 0.25); c.fillStyle = pass ? `rgba(${50 + 26 * v},${20 + 10 * v},10,.62)` : `rgba(${206 + 40 * v},${142 + 30 * v},95,.6)`; c.beginPath(); c.ellipse(x, Y1 + s * (pass ? 0.006 : -0.002) + (w - 0.5) * s * 0.012, s * 0.016 * (0.7 + v), s * (pass ? 0.013 : 0.026) * q * (0.7 + 0.6 * w), 0, 0, k.tau); c.fill(); } c.restore(); }
  copter(k, fx, fy, s, rot, FOOT, { spin: slow, bend, off, mark: a === 'bend' ? k.out(k.t, bendAt + 0.35, 0.4) : 0 });
  const dg = dig > 1e9 ? 0 : k.out(k.t, dig - 0.25, 0.4); if (dg > 0) { c.save(); const g = c.createLinearGradient(0, Y1 - s * 0.05, 0, Y1 + s * 0.05); g.addColorStop(0, '#e2985f'); g.addColorStop(1, '#8c4522'); c.fillStyle = g; c.beginPath(); c.moveTo(fx - s * 0.13, Y1 + s * 0.035); c.quadraticCurveTo(fx - s * 0.07, Y1 - s * 0.055 * dg, fx - s * 0.02, Y1 - s * 0.02 * dg); c.quadraticCurveTo(fx + s * 0.02, Y1 + s * 0.002, fx + s * 0.07, Y1 + s * 0.035); c.closePath(); c.fill(); c.restore(); }
  const spray = (t0, dir, n) => { if (k.t < t0 || k.t > t0 + 1.1) return; const u = (k.t - t0) / 1.1; c.save(); for (let i = 0; i < n; i++) { const v = k.hash(i + 2), w = k.hash(i + 31), d = (80 + 330 * v) * u, an = dir - 0.65 + 1.0 * w; c.globalAlpha = (1 - u) * 0.95; c.fillStyle = v > 0.5 ? '#6a2c14' : '#eeb07c'; c.fillRect(fx + Math.cos(an) * d, Y1 + Math.sin(an) * d + 210 * u * u, 6 + 9 * w, 6 + 9 * w); } c.restore(); };
  if (a === 'skid') { spray(hit, -2.4, 70); spray(hit + 0.55, -2.5, 40); } if (a === 'trip' || (a === 'snap' && !A.tipped)) spray(dig - 0.25, -2.5, 80);
  if (A.plan && k.t > 0.1) { const px = Xc + s * 0.82, v = k.out(k.t, 0.1, 0.8); k.line([[px, H * 0.02], [px, Y1 + 10]], 'rgba(255,255,255,.75)', 6, v, [20, 18]); k.text('PLANNED:\nSTRAIGHT DOWN', px - 28, H * 0.12, { size: 44, align: 'right', alpha: v * (1 - k.ease(k.t, hit - 0.2, hit + 0.2)) }); }
  if (a === 'skid' && k.t > hit - 0.4) { const v = k.out(k.t, hit - 0.4, 0.5); k.arrow(fx + s * 0.62, Y1 + s * 0.15, fx + s * 0.26, Y1 + s * 0.15, '#fff', 13, v); }
  if (a === 'trip' && k.t < tipAt + 0.2) k.arrow(fx + s * 0.62, Y1 + s * 0.15, fx + s * 0.26, Y1 + s * 0.15, '#fff', 13, 1);
  if (a === 'trip' && k.t > tipAt) { const u = k.out(k.t, tipAt, 0.6), R = s * (tall ? 0.8 : 0.7), b = tall ? -0.85 : -1.2, e = b - 0.5 * u; c.save(); c.strokeStyle = k.accent; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.arc(fx, fy, R, b, e, true); c.stroke(); c.restore(); const x = fx + Math.cos(e) * R, y = fy + Math.sin(e) * R; k.arrow(x - Math.sin(e) * -8, y, x + Math.sin(e) * 62, y - Math.cos(e) * 62, k.accent, 13, u); }
  c.restore(); label(k, 'Drawing');
}
