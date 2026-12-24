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
export function descent(k) {
  const { c, W, H, mix, clamp } = k; k.pic('ripples70', 0, 0, W, H, 1.06 + 0.05 * clamp(k.t / k.dur), 0.5, 0.62); c.fillStyle = 'rgba(6,8,18,.62)'; c.fillRect(0, 0, W, H); k.shade('b', 0.6, 0.5);
  // spoken moments -> flight seconds
  const q = [['Take-off', 0], ['Twelve metres', 13.5], ['hovering', 17], ['At nineteen', 19], ['Two seconds later', 20.9], ['The warning repeats', 24], ['By then it is', 30.2], ['ninety-two centimetres', 32.2]].map(([p, s]) => [k.cue(p), s]).filter((a) => a[0] !== Infinity);
  let T = q.length && q[0][1] > 0 ? q[0][1] : 0; const late = T > 20.9; if (q.length) { if (k.t >= q[q.length - 1][0]) T = 32.2; else for (let i = 0; i < q.length - 1; i++) if (k.t >= q[i][0]) T = mix(q[i][1], q[i + 1][1], clamp((k.t - q[i][0]) / (q[i + 1][0] - q[i][0]))); }
  const alt = (s) => (s < 14.5 ? 12 * k.ease(s, 0, 14.5) : s < 19 ? 12 : Math.max(0.92, 12 - 11.08 * ((s - 19) / 13.2)));
  const X = (s) => W * (0.13 + 0.74 * (s / 34)), Y = (m) => H * (0.83 - 0.056 * m), pts = []; for (let s = 0; s <= T + 0.001; s += 0.2) pts.push([X(s), Y(alt(s))]); pts.push([X(T), Y(alt(T))]);
  k.line([[W * 0.09, Y(0)], [W * 0.93, Y(0)]], 'rgba(255,214,170,.55)', 4); k.line([[W * 0.09, Y(12)], [W * 0.93, Y(12)]], 'rgba(255,255,255,.18)', 2, 1, [10, 14]);
  k.text('12 m', W * 0.085, Y(12), { size: 34, align: 'right', color: '#cfd6e6' }); k.text('sand', W * 0.085, Y(0), { size: 34, align: 'right', color: '#ffd6aa' });
  if (pts.length > 1) k.line(pts, '#fff', 7); const dead = k.on('It never came', 0.3), warn = late ? 1 : k.on('not enough search', 0.4);
  const hx = X(T), hy = Y(alt(T)); k.glow(hx, hy - 30, 230, warn ? k.accent : '#8fb8ff', 0.6 * (1 - dead)); putHeli(k, hx, hy - 34, 340, warn * 0.1 * Math.sin(k.t * 7) * (1 - dead), 1 - 0.55 * dead);
  k.text(T.toFixed(0) + ' s', W * 0.5, H * 0.925, { size: 74, weight: 800, align: 'center', color: '#fff' });
  if (warn > 0) for (let i = 0; i < 5; i++) { const s = [20.9, 23, 25.2, 27.4, 29.6][i]; if (T >= s - 0.05) { const x = X(s), y = Y(alt(s)); c.save(); c.fillStyle = k.accent; c.beginPath(); c.arc(x, y, 13, 0, k.tau); c.fill(); c.restore(); } }
  if (warn > 0) k.text('NOT ENOUGH SEARCH FEATURES', W * 0.5, H * 0.09, { size: 62, weight: 800, align: 'center', color: k.accent, alpha: warn * (k.on('The final message', 0.3) ? 0 : 0.75 + 0.25 * Math.sin(k.t * 9)) });
  const f = k.on('ninety-two centimetres', 0.3); if (f > 0) k.text('LAST MESSAGE: 0.92 m', W * 0.5, H * 0.09, { size: 62, weight: 800, align: 'center', color: '#fff', alpha: f * (1 - 0.45 * dead) });
}

// How it steers: the ground slides one way, so the helicopter must be moving the other way.
const PEB = [[0.064, 0.529], [0.097, 0.729], [0.111, 0.279], [0.138, 0.669], [0.148, 0.76], [0.139, 0.34], [0.188, 0.542], [0.208, 0.577], [0.12, 0.402], [0.134, 0.842], [0.369, 0.706], [0.392, 0.775], [0.436, 0.821], [0.525, 0.935], [0.548, 0.831], [0.648, 0.806], [0.706, 0.725], [0.717, 0.779], [0.739, 0.615], [0.769, 0.669], [0.805, 0.765], [0.848, 0.854], [0.895, 0.735], [0.7, 0.29], [0.716, 0.229], [0.756, 0.244], [0.808, 0.327], [0.794, 0.406], [0.841, 0.402], [0.838, 0.479], [0.83, 0.55], [0.828, 0.223], [0.87, 0.269], [0.897, 0.829]];
export function pebbles(k) {
  const { W, H, c } = k, go = k.cue('If the pebbles'), a = go === Infinity ? 1.5 : go, slide = k.ease(k.t, a, a + 2.6), at = k.pic('firstshadow', 0, 0, W, H, 1.32, 0.42 + 0.17 * slide, 0.62);
  c.fillStyle = 'rgba(5,8,18,.22)'; c.fillRect(0, 0, W, H);
  PEB.forEach(([x, y], i) => { const u = k.out(k.t, 0.15 + i * 0.045, 0.35); if (u <= 0) return; const [px, py] = at(x, y), [qx] = at(x, y); c.save(); c.strokeStyle = '#5dff9b'; c.lineWidth = 5; c.globalAlpha = u; c.beginPath(); c.arc(px, py, 30 - 12 * u, 0, k.tau); c.stroke(); c.restore(); if (slide > 0 && slide < 1) k.line([[qx, py], [qx + 90 * Math.sin(slide * Math.PI), py]], 'rgba(93,255,155,.7)', 4); });
  const l = k.on('If the pebbles', 0.5), r = k.on('the helicopter is drifting', 0.5);
  if (l) { k.shade('b', 0.75, 0.3); k.arrow(W * 0.44, H * 0.9, W * 0.2, H * 0.9, '#5dff9b', 12, l); k.text('ground', W * 0.32, H * 0.84, { size: 48, align: 'center', color: '#5dff9b', alpha: l }); }
  if (r) { k.arrow(W * 0.56, H * 0.9, W * 0.8, H * 0.9, '#fff', 12, r); k.text('helicopter', W * 0.68, H * 0.84, { size: 48, align: 'center', alpha: r }); }
}

// The trip: a foot digs in, the body tips, the spinning blades resist and snap.
export function trip(k) {
  const { W, H, c, mix } = k, tall = H > W; k.pic('ripples70', 0, 0, W, H, 1.5, 0.62, 0.5); c.fillStyle = 'rgba(40,14,4,.25)'; c.fillRect(0, 0, W, H);
  const y0 = H * (tall ? 0.56 : 0.86), sl = 0.17; c.save(); const g = c.createLinearGradient(0, y0 - 80, 0, H); g.addColorStop(0, '#c4713f'); g.addColorStop(1, '#4a1f0f'); c.fillStyle = g; c.beginPath(); c.moveTo(0, y0 + sl * W * 0.36); c.quadraticCurveTo(W * 0.3, y0, W * 0.42, y0 - 14); c.lineTo(W, y0 - 14 - sl * W * 0.36); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.restore();
  const t1 = k.cue('A foot dug') === Infinity ? 1.2 : k.cue('A foot dug'), t2 = k.cue('The body tipped') === Infinity ? t1 + 1.2 : k.cue('The body tipped'), t3 = t2 + 1.1;
  const s = tall ? W * 0.95 : W * 0.5, fx = mix(W * 0.62, W * 0.3, k.ease(k.t, t1 - 1.4, t1)), fy = y0 + mix(-H * 0.2, 6, k.ease(k.t, t1 - 1.4, t1)), tip = -0.36 * k.ease(k.t, t2 - 0.1, t2 + 0.7);
  putHeli(k, fx, fy, s, tip, 1, FOOT);
  if (k.t > t1) { c.save(); for (let i = 0; i < 46; i++) { const u = (k.t - t1) / 0.9, v = k.hash(i + 2); if (u > 1) break; c.globalAlpha = (1 - u) * 0.9; c.fillStyle = v > 0.5 ? '#6a2c14' : '#e79a62'; const a = -2.6 + 0.9 * k.hash(i + 7), d = (60 + 230 * v) * u; c.fillRect(fx + Math.cos(a) * d, fy + Math.sin(a) * d + 160 * u * u, 7 + 8 * v, 7 + 8 * v); } c.restore(); k.arrow(W * 0.86, y0 - H * 0.12, W * 0.62, y0 - H * 0.06, '#fff', 11, k.out(k.t, t1 - 1.2, 0.8) * (k.t < t2 + 0.6 ? 1 : 0)); }
  if (k.t > t2) { const u = k.out(k.t, t2, 0.7); c.save(); c.strokeStyle = k.accent; c.lineWidth = 12; c.lineCap = 'round'; const R = s * 0.72; c.beginPath(); c.arc(fx, fy, R, -0.62, -0.62 - 0.55 * u, true); c.stroke(); c.restore(); const e = -0.62 - 0.55 * u, x = fx + Math.cos(e) * R, y = fy + Math.sin(e) * R; k.arrow(x + 30 * Math.sin(-e), y + 30 * Math.cos(e), x - 40, y - 26, k.accent, 12, u); }
}
