// Drawn shots for "moon-behind". Flash places follow the crew's own sketch (art002e016252).
const F = { 1: [0.456, 0.579], 2: [0.355, 0.556], 3: [0.5135, 0.551], 4: [0.393, 0.668], 5: [0.439, 0.306] };
const orbit = (k) => { const { W, H } = k, mx = W * 0.7, my = H * 0.5, r = H * 0.17, P = []; // out, around the far side, back
  for (let i = 0; i <= 120; i++) { const s = i / 120; let x, y; if (s < 0.38) { const v = s / 0.38; x = k.mix(W * 0.2, mx, v); y = k.mix(H * 0.42, my - r * 2, k.ease(v, 0, 1)); } else if (s < 0.62) { const v = (s - 0.38) / 0.24, a = -Math.PI / 2 + v * Math.PI; x = mx + Math.cos(a) * r * 1.95; y = my + Math.sin(a) * r * 2; } else { const v = (s - 0.62) / 0.38; x = k.mix(mx, W * 0.2, v); y = k.mix(my + r * 2, H * 0.58, k.ease(v, 0, 1)); } P.push([x, y]); }
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const Q = []; for (let i = 0, j = 0; i <= 160; i++) { const s = L.at(-1) * i / 160; while (j < P.length - 2 && L[j + 1] < s) j++; const f = (s - L[j]) / (L[j + 1] - L[j]); Q.push([k.mix(P[j][0], P[j + 1][0], f), k.mix(P[j][1], P[j + 1][1], f)]); }
  return { mx, my, r, P: Q }; };
function pair(k, o) { const { W, H } = k; k.glow(W * 0.17, H * 0.5, H * 0.3, '#3f86ff', 0.3); k.disc('st_blue', W * 0.17, H * 0.5, H * 0.13, [0.477, 0.428, 0.258]); k.disc('st_moon', o.mx, o.my, o.r, [0.5, 0.5, 0.495]); }
const at = (P, u) => { const f = Math.min(P.length - 1.001, Math.max(0, u * (P.length - 1))), i = Math.floor(f), q = f - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * q, P[i][1] + (P[i + 1][1] - P[i][1]) * q]; };
function ship(k, x, y) { k.glow(x, y, k.H * 0.05, k.accent, 0.8); k.c.fillStyle = '#fff'; k.c.beginPath(); k.c.arc(x, y, k.H * 0.009, 0, k.tau); k.c.fill(); }
const scale = (k) => k.c.setTransform(1, 0, 0, 1, 0, 0) || k.text('DRAWING · NOT TO SCALE', k.W * 0.965, k.H * 0.935, { size: k.H * 0.02, align: 'right', alpha: 0.6, weight: 600 });
/** The real eclipse photo with drawn flashes. args: f [[number, "cue words" or seconds], ...], z [from, to], at [x, y] picture point in the middle, hold seconds */
export function flash(k) {
  const a = k.args, u = k.clamp(k.t / Math.max(k.dur, 1)), z = k.mix(a.z[0], a.z[1], u), c = k.c;
  const p = k.pic('st_ecl', 0, 0, k.W, k.H, z, a.at[0], a.at[1]);
  for (const [n, when] of a.f) {
    const t0 = typeof when === 'number' ? when : k.cue(when), t = k.t - t0; if (!(t >= 0)) continue;
    const [x, y] = p(...F[n]), hold = a.hold ?? 0.35, b = t < 0.06 ? t / 0.06 : Math.max(0, 1 - (t - 0.06) / hold), s = k.H * 0.0042 * Math.sqrt(z);
    if (b > 0) { k.glow(x, y, s * 16 * b, '#cfe0ff', 0.55 * b); k.glow(x, y, s * 5, '#ffffff', b); c.globalAlpha = b; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, s, 0, k.tau); c.fill(); c.globalAlpha = 1; }
    if (a.ring && t > 0.12) { c.save(); c.globalAlpha = k.ease(t, 0.12, 0.5) * (a.fade ? 1 - k.ease(t, 1.4, 2) : 1); c.strokeStyle = k.accent; c.lineWidth = k.H * 0.0035; c.beginPath(); c.arc(x, y, k.H * 0.035 * (1 + 0.8 * (1 - k.ease(t, 0.12, 0.6))), 0, k.tau); c.stroke(); c.restore(); }
  }
  k.text('FLASHES DRAWN IN', k.W * (k.W > k.H ? 0.965 : 0.5), k.H * (k.W > k.H ? 0.93 : 0.145), { size: k.H * (k.W > k.H ? 0.032 : 0.023), align: k.W > k.H ? 'right' : 'center', alpha: 0.92, weight: 700 });
}
export function loop(k) { k.bg('#0b1230', '#1a1030'); const o = orbit(k), u = k.ease(k.t, 0.2, k.dur * 0.95); k.push(1, 1.05); pair(k, o); k.line(o.P, '#ffffff', 4, 1, [3, 16]); k.line(o.P, k.accent, 7, u); ship(k, ...at(o.P, u)); scale(k); }
export function blocked(k) { // radio beam from Earth, stopped by the Moon
  k.bg('#0b1230', '#1a1030'); const o = orbit(k), c = k.c, { W, H } = k, ex = W * 0.17, ey = H * 0.5; k.push(1.05, 1.12, W * 0.6, H / 2); const g = c.createLinearGradient(o.mx, 0, W * 1.05, 0); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
  const h = k.ease(k.t, 0.1, 0.9); c.globalAlpha = h; c.fillStyle = g; c.beginPath(); c.moveTo(o.mx, o.my - o.r); c.lineTo(W * 1.1, o.my - o.r * 1.5); c.lineTo(W * 1.1, o.my + o.r * 1.5); c.lineTo(o.mx, o.my + o.r); c.fill(); c.globalAlpha = 1;
  for (let i = 0; i < 7; i++) { const s = (k.t * 0.42 + i / 7) % 1, d = s * W * 0.95, a = 0.31; c.strokeStyle = '#8fc0ff'; c.lineWidth = 5; c.globalAlpha = 0.8 * (1 - s * 0.6); const y1 = Math.asin(o.r / (o.mx - ex)), past = ex + d > o.mx - o.r * 0.9; if (past) { for (const q of [-1, 1]) { c.beginPath(); c.arc(ex, ey, d, q > 0 ? y1 : -a, q > 0 ? a : -y1); c.stroke(); } } else { c.beginPath(); c.arc(ex, ey, d, -a, a); c.stroke(); } } c.globalAlpha = 1;
  pair(k, o); k.line(o.P, '#ffffff', 3, 1, [3, 16]); ship(k, ...at(o.P, 0.47 + 0.06 * k.clamp(k.t / k.dur))); scale(k); }
const eye = (k, x, y, s) => { const c = k.c; c.save(); c.translate(x, y); c.fillStyle = '#e9edf6'; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.85, s, 0); c.quadraticCurveTo(0, s * 0.85, -s, 0); c.fill(); c.clip(); c.fillStyle = '#4c79b8'; c.beginPath(); c.arc(0, 0, s * 0.38, 0, k.tau); c.fill(); c.fillStyle = '#05070d'; c.beginPath(); c.arc(0, 0, s * 0.18, 0, k.tau); c.fill(); c.restore(); };
export function particle(k) { // one particle, one eye: only that eye sees a spark
  k.bg('#0b1230', '#2b1030', 1); const { W, H } = k, two = k.args.two, s = H * (two ? 0.15 : 0.24), A = two ? [W * 0.3, H * 0.48] : [W * 0.5, H * 0.5], B = [W * 0.7, H * 0.48]; k.push(1, 1.07);
  eye(k, ...A, s); if (two) { eye(k, ...B, s); k.text('WISEMAN', A[0], H * 0.72, { size: H * 0.04, align: 'center' }); k.text('HANSEN', B[0], H * 0.72, { size: H * 0.04, align: 'center' }); }
  for (let i = 0; i < 3; i++) { const t = k.t - 0.5 - i * 2.1, u = t / 0.5; if (u < 0 || u > 2.4) continue; const x0 = A[0] - W * 0.5, y0 = A[1] - H * 0.55, x1 = A[0] + W * 0.5, y1 = A[1] + H * 0.55, v = k.clamp(u, 0, 1.2), tail = k.clamp(v - 0.35, 0, 1); if (u < 1.2) k.line([[k.mix(x0, x1, tail), k.mix(y0, y1, tail)], [k.mix(x0, x1, v), k.mix(y0, y1, v)]], '#ffd38a', 6); if (u > 0.5) k.glow(...A, s * 1.5, '#ffffff', 0.95 * k.clamp(1 - (u - 0.5) / 1.6)); }
  k.c.setTransform(1, 0, 0, 1, 0, 0); k.text('DRAWING', W * 0.965, H * 0.935, { size: H * 0.02, align: 'right', alpha: 0.6, weight: 600 });
}
export function crust(k) { // cut through the Moon, crust exaggerated
  k.bg('#0b1020', '#2a1420'); const c = k.c, { W, H } = k, x = W * 0.5, y = H * 0.52, r = H * 0.37; k.push(1, 1.06);
  c.fillStyle = '#b9b3aa'; c.beginPath(); c.arc(x, y, r, 0, k.tau); c.fill(); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#ffb05c'); g.addColorStop(0.5, '#c4502c'); g.addColorStop(1, '#5d2320'); c.fillStyle = g; c.beginPath(); c.ellipse(x - r * 0.07, y, r * 0.85, r * 0.86, 0, 0, k.tau); c.fill();
  const u = k.ease(k.t, 0.4, 2.2); // left: near side, lava gets out; right: far side, it stops
  for (const q of [-0.34, 0, 0.3]) { const a = Math.PI + q; k.line([[x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62], [x + Math.cos(a) * r * 1.0, y + Math.sin(a) * r * 1.0]], '#ffc25e', 13, u); if (u > 0.8) { c.strokeStyle = '#3b3536'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); const w = 0.15 * k.ease(k.t, 1.9, 3.2); c.arc(x, y, r * 1.005, a - w, a + w); c.stroke(); } const b = q * 1.0; k.line([[x + Math.cos(b) * r * 0.55, y + Math.sin(b) * r * 0.55], [x + Math.cos(b) * r * 0.86, y + Math.sin(b) * r * 0.86]], '#ffc25e', 13, u); }
  k.text('NEAR SIDE', x - r * 1.18, y - H * 0.02, { size: H * 0.042, align: 'right' }); k.text('ABOUT 40 KM', x - r * 1.18, y + H * 0.035, { size: H * 0.032, align: 'right', weight: 600, alpha: 0.85 });
  k.text('FAR SIDE', x + r * 1.18, y - H * 0.02, { size: H * 0.042 }); k.text('ABOUT 60 KM', x + r * 1.18, y + H * 0.035, { size: H * 0.032, weight: 600, alpha: 0.85 }); k.c.setTransform(1, 0, 0, 1, 0, 0); k.text('DRAWING · NOT TO SCALE', W * 0.965, H * 0.935, { size: H * 0.02, align: 'right', alpha: 0.6, weight: 600 }); }
export function stone(k) { // a stone of about five centimetres, with a scale bar
  k.bg('#0b1230', '#2b1030', 1); const c = k.c, { W, H } = k, x = W * 0.5, tall = H > W, y = H * (tall ? 0.36 : 0.44), r = H * (tall ? 0.11 : 0.2), z = tall ? 0.6 : 1; k.push(1, 1.12);
  c.save(); c.translate(x, y); c.rotate(-0.25 + k.t * 0.22); const R = [1, 0.9, 1.02, 0.86, 0.95, 1.04, 0.88, 0.97, 0.84, 1], P = R.map((q, i) => { const a = i / R.length * k.tau; return [Math.cos(a) * r * q, Math.sin(a) * r * q * 0.82]; });
  c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); const g = c.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.25); g.addColorStop(0, '#a79c92'); g.addColorStop(0.55, '#5f5650'); g.addColorStop(1, '#1d1a1c'); c.fillStyle = g; c.fill(); c.clip();
  for (const [u, v, s] of [[-0.35, -0.2, 0.17], [0.25, -0.35, 0.11], [0.1, 0.2, 0.21], [-0.5, 0.28, 0.1], [0.55, 0.08, 0.13], [-0.05, -0.5, 0.08]]) { c.fillStyle = 'rgba(10,8,12,.38)'; c.beginPath(); c.arc(u * r, v * r, s * r, 0, k.tau); c.fill(); c.fillStyle = 'rgba(220,205,190,.13)'; c.beginPath(); c.arc(u * r + s * r * 0.25, v * r + s * r * 0.3, s * r * 0.8, 0, k.tau); c.fill(); }
  c.restore(); const u = k.ease(k.t, 0.1, 0.6), b = y + r * 1.3; k.line([[x - r * u, b], [x + r * u, b]], k.accent, 6); for (const q of [-1, 1]) k.line([[x + q * r * u, b - 14], [x + q * r * u, b + 14]], k.accent, 6);
  k.text('ABOUT 5 CM / 2 INCHES', x, b + H * 0.085 * z, { size: H * 0.055 * z, align: 'center', alpha: k.ease(k.t, 0.2, 0.6) }); c.setTransform(1, 0, 0, 1, 0, 0); k.text('DRAWING', tall ? W / 2 : W * 0.965, H * (tall ? 0.145 : 0.935), { size: H * (tall ? 0.018 : 0.02), align: tall ? 'center' : 'right', alpha: 0.75, weight: 600 }); }
