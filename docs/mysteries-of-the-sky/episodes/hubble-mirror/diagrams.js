// Drawn shots for hubble-mirror. All sizes relative to the frame, so they also fit a Short.
const TAU = Math.PI * 2;

/** A hair in cross-section. args.mode: 'error' (a slice 1/50 as thick), 'tenth' (1/10), 'thirteen' (13 hairs side by side) */
export function hair(k) {
  const { c, W, H, accent } = k, t = k.t * Math.max(1, 2.9 / k.dur), m = k.args.mode, tall = H > W, S = Math.min(W, H); k.bg('#0b1428', '#241226', 0.4); k.push(1, 1.05);
  const strand = (x, y, r, a = 1) => { c.save(); c.globalAlpha *= a; k.glow(x, y, r * 1.7, '#c98a4a', 0.16);
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); g.addColorStop(0, '#e9b27a'); g.addColorStop(0.55, '#a8662f'); g.addColorStop(1, '#4a2510'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,214,160,.55)'; c.lineWidth = Math.max(1.5, r * 0.02); c.stroke();
    for (let i = 0; i < 60; i++) { const q = k.hash(i) * TAU, d = Math.sqrt(k.hash(i + 70)) * r * 0.88; c.fillStyle = `rgba(50,20,6,${0.15 + 0.3 * k.hash(i + 9)})`; c.beginPath(); c.ellipse(x + Math.cos(q) * d, y + Math.sin(q) * d, r * 0.035, r * 0.018, q, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(45,18,6,.55)'; c.beginPath(); c.arc(x, y, r * 0.13, 0, TAU); c.fill(); c.restore(); };
  if (m === 'thirteen') {
    const n = 13, r = W * (tall ? 0.031 : 0.0315), x0 = W / 2 - 12 * r, y = H * (tall ? 0.36 : 0.5);
    for (let i = 0; i < n; i++) { const u = k.out(t, 0.1 + i * 0.11, 0.4); if (u > 0) strand(x0 + i * 2 * r, y - (1 - u) * H * 0.12, r * 0.97, u); }
    const u = k.ease(t, 1.4, 2.0); k.line([[x0 - r, y + r * 2], [x0 + 25 * r, y + r * 2]], accent, S * 0.007, u); k.line([[x0 - r, y + r * 1.5], [x0 - r, y + r * 2.5]], accent, S * 0.007, u); k.line([[x0 + 25 * r, y + r * 1.5], [x0 + 25 * r, y + r * 2.5]], accent, S * 0.007, k.ease(t, 1.9, 2.1));
    k.text('1.3 mm', W / 2, y + r * 4.3, { size: S * 0.1, weight: 850, align: 'center', color: accent, alpha: k.ease(t, 1.7, 2.2) }); return;
  }
  const r = S * 0.34, x = W * (tall ? 0.5 : 0.36), y = H * (tall ? 0.36 : 0.52), f = m === 'tenth' ? 0.1 : 0.02, h = 2 * r * f, yy = y + r * 0.1; strand(x, y, r);
  const u = k.ease(t, 0.5, 1.1); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = accent; c.shadowColor = accent; c.shadowBlur = 30; c.fillRect(x - r, yy, 2 * r * u, h); c.restore();
  if (tall) { k.text(m === 'tenth' ? '1/10' : '1/50', x, y + r * 1.32, { size: S * 0.13, weight: 850, align: 'center', color: accent, alpha: k.ease(t, 0.9, 1.3) }); return; }
  k.line([[x + r * 1.02, yy + h / 2], [W * 0.63, yy + h / 2]], accent, 5, k.ease(t, 0.8, 1.3));
  k.text(m === 'tenth' ? '1/10' : '1/50', W * 0.65, yy - S * 0.01, { size: S * 0.17, weight: 850, color: accent, alpha: k.ease(t, 1.1, 1.5) }); k.text('of a human hair', W * 0.653, yy + S * 0.11, { size: S * 0.05, weight: 600, alpha: k.ease(t, 1.3, 1.7) });
}

/** Light falling on the mirror. args.fix: true = small mirrors behind the focus cancel the error */
export function rays(k) {
  const { c, W, H, accent } = k, S = Math.min(W, H), fix = k.args.fix, t = k.t * (fix ? Math.max(1, 4 / k.dur) : 1); k.bg('#071a30', '#1a1030', 0.7); k.push(1, 1.04);
  const y0 = H * 0.5, xm = W * 0.12, R = H * 0.36, depth = W * 0.035, mx = (d) => xm - depth + depth * (d / R) ** 2 * 1.6;
  const f1 = W * 0.66, f2 = W * 0.86, cx = W * 0.56; // where light from the middle and from the edge would meet
  const bend = fix ? k.ease(t, 1.6, 3.0) : 0, F = (d) => { const f = f1 + (f2 - f1) * (Math.abs(d) / R) ** 2; return k.mix(f, W * 0.74, bend); };
  const all = [-1, -0.82, -0.6, -0.36, -0.16, 0.16, 0.36, 0.6, 0.82, 1];
  all.forEach((q, i) => { const d = q * R, edge = Math.abs(q) > 0.7, col = edge ? accent : '#8fd0ff', y = y0 + d, x = mx(d), u1 = k.ease(t, 0.05, 0.6), u2 = k.ease(t, 0.5, 1.3);
    c.save(); c.globalAlpha = 0.28; k.line([[W * 1.02, y], [x, y]], col, S * 0.004, fix ? 1 : u1); c.globalAlpha = 0.95; c.shadowColor = col; c.shadowBlur = 14;
    const f = F(d), z = W * 1.0; const at = (X) => y0 + d * (f - X) / (f - x);
    if (fix) { const fo = f1 + (f2 - f1) * q * q, yc = y0 + d * (fo - cx) / (fo - x), f3 = k.mix(fo, W * 0.74, bend); k.line([[x, y], [cx, yc], [z, yc + (y0 - yc) * (z - cx) / (f3 - cx)]], col, S * 0.005, 1); }
    else k.line([[x, y], [z, at(z)]], col, S * 0.005, u2); c.restore(); });
  c.save(); c.beginPath(); for (let i = 0; i <= 40; i++) { const d = -R * 1.06 + (2.12 * R * i) / 40; c[i ? 'lineTo' : 'moveTo'](mx(d), y0 + d); } c.lineTo(xm - depth * 2.6, y0 + R * 1.06); c.lineTo(xm - depth * 2.6, y0 - R * 1.06); c.closePath();
  const g = c.createLinearGradient(xm - depth * 2.6, 0, xm + depth, 0); g.addColorStop(0, '#26415f'); g.addColorStop(1, '#d9ecff'); c.fillStyle = g; c.shadowColor = '#9fd4ff'; c.shadowBlur = 30; c.fill(); c.restore();
  if (fix) { const u = k.ease(t, 0.7, 1.5), y1 = y0 - H * 0.5 * (1 - u); c.save(); c.globalAlpha = u; c.shadowColor = '#fff'; c.shadowBlur = 30; c.fillStyle = 'rgba(214,236,255,.85)'; c.beginPath(); c.ellipse(cx, y1, W * 0.012, H * 0.17, 0, 0, TAU); c.fill(); c.restore(); k.glow(W * 0.74, y0, S * 0.16 * bend + 1, '#ffffff', 0.9 * bend); if (bend > 0.9) k.ball(W * 0.74, y0, S * 0.013, '#fff', '#fff'); }
  else { const v = k.ease(t, 1.3, 1.9); k.glow((f1 + f2) / 2, y0, S * 0.24, '#ffd9c8', 0.4 * v); k.text('light from the center', f1, y0 - H * 0.27, { size: S * 0.042, weight: 700, align: 'center', color: '#a9dcff', alpha: v }); k.line([[f1, y0 - H * 0.235], [f1, y0 - H * 0.03]], '#a9dcff', 4, v); k.text('light from the edge', f2, y0 + H * 0.27, { size: S * 0.042, weight: 700, align: 'center', color: accent, alpha: v }); k.line([[f2, y0 + H * 0.235], [f2, y0 + H * 0.03]], accent, 4, v); }
}

/** The rod, the cap and the laser. Left: meant. Right: what (most likely) happened. */
export function laser(k) {
  const { c, W, H, t, accent } = k, tall = H > W, S = Math.min(W, H); k.bg('#0a1730', '#2a1322', 0.35); k.push(1, 1.05);
  const hit = k.cue('hit the cap'), second = hit < 1e6 ? hit - 0.5 : (k.args.second ?? 3), base = H * (tall ? 0.46 : 0.6), ww = S * (tall ? 0.15 : 0.17), gap = S * 0.085;
  const one = (x, wrong, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; const capY = base - gap, top = base;
    const g = c.createLinearGradient(x - ww, 0, x + ww, 0); g.addColorStop(0, '#49566b'); g.addColorStop(0.35, '#dfe8f5'); g.addColorStop(1, '#3a4456'); c.fillStyle = g; c.beginPath(); c.roundRect(x - ww * 0.72, top, ww * 1.44, H * (tall ? 0.13 : 0.6), 8); c.fill(); // the rod
    c.fillStyle = '#5d6b82'; c.fillRect(x - ww * 1.15, capY, ww * 0.93, S * 0.026); c.fillRect(x + ww * 0.22, capY, ww * 0.93, S * 0.026); c.fillRect(x - ww * 1.15, capY, S * 0.03, S * 0.2); c.fillRect(x + ww * 1.15 - S * 0.03, capY, S * 0.03, S * 0.2); // the cap with its hole
    c.strokeStyle = 'rgba(200,215,240,.5)'; c.lineWidth = 2; c.strokeRect(x - ww * 1.15, capY, ww * 0.93, S * 0.026); c.strokeRect(x + ww * 0.22, capY, ww * 0.93, S * 0.026);
    const lx = wrong ? x + ww * 0.36 : x, ly = wrong ? capY : top; if (wrong) { c.fillStyle = '#f4d9a2'; c.fillRect(x + ww * 0.22, capY - 2, ww * 0.34, S * 0.01); }
    const s = wrong ? second : 0.3, u = k.ease(t, s + 0.3, s + 0.9); c.shadowColor = accent; c.shadowBlur = 26; k.line([[lx, H * (tall ? 0.15 : 0.12)], [lx, ly]], accent, S * 0.012, u); if (u > 0.98) { k.glow(lx, ly, S * 0.11, accent, 0.8 + 0.2 * Math.sin(t * 9)); } c.restore();
    if (wrong) { const v = k.ease(t, s + 1.1, s + 1.7), X = x + ww * 1.45; k.line([[X, capY], [X, top]], '#fff', S * 0.007, v); k.line([[X - S * 0.018, capY], [X + S * 0.018, capY]], '#fff', S * 0.007, v); k.line([[X - S * 0.018, top], [X + S * 0.018, top]], '#fff', S * 0.007, v); if (!tall) k.text('1.3 mm', X + S * 0.035, capY + gap / 2, { size: S * 0.062, weight: 850, alpha: v }); else k.text('1.3 mm', x, H * 0.115, { size: S * 0.07, weight: 850, align: 'center', alpha: v }); } };
  const only = second > 60; one(W * (only ? 0.5 : 0.27), false, 1); if (only) { if (!tall) { k.text('cap', W * 0.5 + ww * 1.4, base - gap + S * 0.012, { size: S * 0.05, weight: 700 }); k.text('rod', W * 0.5 + ww * 0.95, base + S * 0.2, { size: S * 0.05, weight: 700 }); } return; } one(W * (tall ? 0.7 : 0.68), true, k.ease(t, second - 0.3, second + 0.2));
  if (!tall) { k.text('the plan', W * 0.27, H * 0.92, { size: S * 0.05, weight: 700, align: 'center' }); k.text('what probably happened', W * 0.68, H * 0.92, { size: S * 0.05, weight: 700, align: 'center', color: accent, alpha: k.ease(t, second, second + 0.5) }); }
}

/** Three flattened washers pushed into the holder push the lens down. */
export function washers(k) {
  const { c, W, H, t, accent } = k, tall = H > W, S = Math.min(W, H), x = W * 0.5, y = H * (tall ? 0.26 : 0.34), w = S * (tall ? 0.36 : 0.42); k.bg('#0a1730', '#2a1322', 0.35); k.push(1, 1.06);
  const a = Math.min(k.cue('three ordinary'), 1e6), t0 = a < 1e6 ? a : 0.2, th = S * 0.034, land = (i) => k.ease(t, t0 + 0.15 + i * 0.35, t0 + 0.6 + i * 0.35), down = [0, 1, 2].reduce((s, i) => s + land(i), 0) * th;
  const metal = (X, Y, ww, h, col = ['#3b465a', '#cfdaea', '#3b465a']) => { const g = c.createLinearGradient(X - ww, 0, X + ww, 0); g.addColorStop(0, col[0]); g.addColorStop(0.4, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g; c.beginPath(); c.roundRect(X - ww, Y, 2 * ww, h, 6); c.fill(); };
  metal(x, y - S * 0.09, w * 1.35, S * 0.09); [-1, 1].forEach((s) => metal(x + s * w * 0.74, y, w * 0.05, S * 0.34, ['#59657a', '#aab6c8', '#4a5569'])); // plate and two bolts
  for (let i = 0; i < 3; i++) { const u = land(i), Y = y + (2 - i) * th; if (u > 0) [-1, 1].forEach((s) => { c.save(); c.globalAlpha = u; metal(x + s * w * 0.74 + (1 - u) * s * w * 0.9, Y + 2, w * 0.17, th - 4, ['#8a5a12', '#ffd27a', '#8a5a12']); c.restore(); }); }
  const Y = y + down; metal(x, Y, w, S * 0.055, ['#27324a', '#8fa3c2', '#27324a']);
  c.save(); c.shadowColor = '#9fd4ff'; c.shadowBlur = 40; const g = c.createLinearGradient(0, Y + S * 0.05, 0, Y + S * 0.2); g.addColorStop(0, 'rgba(225,243,255,.95)'); g.addColorStop(1, 'rgba(90,160,220,.55)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, Y + S * 0.13, w * 0.46, S * 0.075, 0, 0, TAU); c.fill(); c.restore();
  const v = k.ease(t, t0 + 1.4, t0 + 1.9), X = x + w * 1.12; k.line([[X, y + S * 0.05], [X, Y + S * 0.05]], accent, S * 0.01, v); if (v > 0.5) k.arrow(X, y + S * 0.03, X, Y + S * 0.12, accent, S * 0.01, v);
  if (!tall) k.text('lens', x, Y + S * 0.27, { size: S * 0.05, weight: 700, align: 'center' });
}

/** Crocker's shower: the head slides up its rail, tilts out, and turns into an arm with a small mirror. */
export function shower(k) {
  const { c, W, H, t } = k, tall = H > W, S = Math.min(W, H), or = (p, d) => { const a = k.cue(p); return a < 1e6 ? a : d; };
  const up = k.ease(t, or('It slid up', 1.2), or('It slid up', 1.2) + 1), tilt = k.ease(t, or('it tilted out', 2.4), or('it tilted out', 2.4) + 0.7), saw = k.ease(t, or('he saw it', 4) - 0.1, or('he saw it', 4) + 0.9);
  k.bg('#071a30', '#1a1030', 0.7); c.save(); c.globalAlpha = 1 - saw; const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2c6f7d'); g.addColorStop(1, '#0c2c38'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const q = S * 0.16; c.strokeStyle = 'rgba(215,245,250,.16)'; c.lineWidth = S * 0.005; for (let x = (W / 2) % q; x < W; x += q) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = q / 2; y < H; y += q) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore();
  k.push(1, 1.06); const x = W * (tall ? 0.34 : 0.4), top = H * (tall ? 0.14 : 0.1), bot = H * (tall ? 0.6 : 0.94), y = k.mix(H * (tall ? 0.48 : 0.8), H * (tall ? 0.3 : 0.5), up);
  const chrome = (X, Y, w, h, r) => { const m = c.createLinearGradient(X - w, 0, X + w, 0); m.addColorStop(0, '#4c5a6e'); m.addColorStop(0.35, '#f4f9ff'); m.addColorStop(1, '#3f4b5d'); c.fillStyle = m; c.beginPath(); c.roundRect(X - w, Y, 2 * w, h, r); c.fill(); };
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; chrome(x, top, S * 0.016, bot - top, S * 0.016); chrome(x, y - S * 0.05, S * 0.036, S * 0.1, S * 0.015); c.restore();
  const a = k.mix(-1.45, 0.12, tilt), L = S * 0.3, hx = x + Math.cos(a) * L, hy = y + Math.sin(a) * L, b = a + 1.15, r = S * 0.115;
  if (saw > 0) { c.save(); c.globalAlpha = saw; const X0 = W * 1.02, ty = H * (tall ? 0.56 : 0.86); c.shadowColor = '#8fd0ff'; c.shadowBlur = 24; for (let i = -2; i <= 2; i++) { const o = i * r * 0.33; k.line([[X0, hy + o], [hx, hy + o], [k.mix(hx, W * 0.62, 0.9), ty + o * 0.1]], '#8fd0ff', S * 0.006, saw); } c.restore(); }
  else for (let i = 0; i < 90; i++) { const v = (t * (0.9 + 0.3 * k.hash(i)) + k.hash(i + 40)) % 1, s = (k.hash(i + 80) - 0.5) * 1.6 * r, dx = Math.cos(b), dy = Math.sin(b), X = hx - dy * s + dx * v * S * 0.35, Y = hy + dx * s + dy * v * S * 0.35 + v * v * S * 0.55; c.save(); c.globalAlpha = 0.75 * (1 - v); c.strokeStyle = '#dff6ff'; c.lineWidth = S * 0.004; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - dx * S * 0.012, Y - S * 0.03 - v * S * 0.02); c.stroke(); c.restore(); }
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24; k.line([[x, y], [hx, hy]], '#8492a8', S * 0.036); k.line([[x, y - S * 0.006], [hx, hy - S * 0.006]], '#eef5ff', S * 0.012); c.restore();
  c.save(); c.translate(hx, hy); c.rotate(b); c.shadowColor = saw > 0.5 ? '#ffe2a0' : 'rgba(0,0,0,.5)'; c.shadowBlur = 40; const m = c.createLinearGradient(0, -r, 0, r); m.addColorStop(0, saw > 0.5 ? '#fff3cf' : '#eef5ff'); m.addColorStop(1, saw > 0.5 ? '#c98f2e' : '#64748c'); c.fillStyle = m; c.beginPath(); c.ellipse(0, 0, r * 0.3, r, 0, 0, TAU); c.fill(); c.restore();
}
