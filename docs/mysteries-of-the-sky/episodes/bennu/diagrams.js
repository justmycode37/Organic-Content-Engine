// Bennu: drawings on top of the real sample photographs.
const tray = (k, a = 0.62, z0 = 1.5, z1 = 1.62, x = 0.5, y = 0.5) => { // slow drift over the real dust, darkened
  k.pic('traytop', 0, 0, k.W, k.H, k.mix(z0, z1, k.clamp(k.t / Math.max(1, k.dur))), x, y);
  k.c.fillStyle = `rgba(4,6,12,${a})`; k.c.fillRect(0, 0, k.W, k.H);
};
const GOLD = '#ffd27a', ICE = '#9fe3ff', ROSE = '#ff8f7a';
function poly(k, x, y, r, n, rot, col, on, w = 8) {
  const { c } = k; c.save(); c.beginPath(); for (let i = 0; i < n; i++) { const a = rot + (i / n) * k.tau; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath();
  c.lineWidth = w; c.lineJoin = 'round'; if (on > 0) { c.globalAlpha = 0.9 * on; c.fillStyle = col; c.fill(); } c.globalAlpha = 0.45 + 0.55 * on; c.strokeStyle = on > 0.5 ? '#fff' : 'rgba(255,255,255,.75)'; if (on < 0.05) c.setLineDash([16, 14]); c.stroke(); c.restore();
}
/** Fourteen of twenty: beads light up over the dust. */
export function amino(k) {
  tray(k); const n = 20, cols = 10, d = k.W * 0.082, x0 = k.W / 2 - d * 4.5, y0 = k.H * 0.42, t0 = Math.min(k.cue('Fourteen'), k.dur * 0.55);
  for (let i = 0; i < n; i++) {
    const x = x0 + (i % cols) * d, y = y0 + Math.floor(i / cols) * d * 1.1, a = k.out(k.t, 0.05 * i, 0.4), on = i < 14 ? k.out(k.t, t0 + 0.07 * i, 0.35) : 0, r = d * 0.36 * a;
    if (on > 0) k.glow(x, y, r * 2.4, GOLD, 0.45 * on);
    k.c.save(); k.c.globalAlpha = a; k.c.beginPath(); k.c.arc(x, y, r, 0, k.tau); k.c.lineWidth = 5; k.c.strokeStyle = 'rgba(255,255,255,.55)'; k.c.stroke(); k.c.restore();
    if (on > 0) k.ball(x, y, r, GOLD, '#8a4a12', { alpha: on });
  }
  k.text(k.t > t0 ? '14 of 20' : '20 building blocks', k.W / 2, k.H * 0.74, { size: 96, weight: 800, align: 'center', color: k.t > t0 ? GOLD : '#fff' });
}
/** The five letters. */
export function letters(k) {
  tray(k, 0.6, 1.8, 1.95, 0.35, 0.6); const L = ['A', 'C', 'G', 'T', 'U'], d = k.W * 0.155, t0 = Math.min(k.cue('All five'), k.dur * 0.6);
  L.forEach((s, i) => { const x = k.W / 2 + (i - 2) * d, y = k.H * 0.48, a = k.out(k.t, 0.12 * i, 0.4), on = k.out(k.t, t0 + 0.13 * i, 0.3); if (on > 0) k.glow(x, y, d * 0.8, ICE, 0.45 * on); k.text(s, x, y, { size: 250, weight: 850, align: 'center', color: on > 0.4 ? ICE : 'rgba(255,255,255,.45)', alpha: a }); });
  k.text(k.t > t0 ? 'all five found' : 'the letters of DNA and RNA', k.W / 2, k.H * 0.76, { size: 60, align: 'center' });
}
/** ATP as three parts. args.n = how many are already found; the next lights on args.cue; args.apart keeps them separate. */
export function battery(k) {
  tray(k, 0.68, 1.6, 1.75, 0.6, 0.45); const { W, H, args } = k, y = H * 0.46, s = W / 1920, gap = args.apart ? 90 * s : 0, on = [args.n > 0 ? 1 : k.on(args.c1 || 'Two of them'), args.n > 1 ? 1 : k.on(args.c1 || 'Two of them', 0.9), args.n > 2 ? 1 : args.cue ? k.on(args.cue) : 0];
  const xa = 470 * s - gap, xr = 860 * s, xp = 1190 * s + gap, link = (x0, x1) => { if (!args.apart) k.line([[x0, y], [x1, y]], 'rgba(255,255,255,.7)', 9); };
  link(xa + 150 * s, xr - 90 * s); link(xr + 90 * s, xp - 60 * s);
  if (on[0] > 0) k.glow(xa, y, 330 * s, ICE, 0.35 * on[0]); if (on[1] > 0) k.glow(xr, y, 260 * s, GOLD, 0.35 * on[1]); if (on[2] > 0) k.glow(xp + 150 * s, y, 480 * s, ROSE, 0.5 * on[2]);
  poly(k, xa - 62 * s, y, 100 * s, 6, Math.PI / 6, ICE, on[0]); poly(k, xa + 100 * s, y, 86 * s, 5, 0, ICE, on[0]); poly(k, xr, y, 96 * s, 5, -Math.PI / 2, GOLD, on[1]);
  for (let i = 0; i < 3; i++) { const x = xp + i * 165 * s; if (i) k.line([[x - 105 * s, y], [x - 60 * s, y]], 'rgba(255,255,255,.7)', 9); poly(k, x, y, 60 * s, 30, 0, ROSE, on[2]); k.text('P', x, y + 4, { size: 64 * s, align: 'center', weight: 800, color: on[2] > 0.4 ? '#2a0b08' : 'rgba(255,255,255,.6)' }); }
  const yt = y + 200 * s, lab = (t, x, o, col) => k.text(t, x, yt, { size: 46 * s, align: 'center', weight: 700, color: o > 0.4 ? col : 'rgba(255,255,255,.6)' });
  lab('adenine', xa, on[0], ICE); k.text('a DNA letter', xa, yt + 54 * s, { size: 38 * s, align: 'center', weight: 600, color: on[0] > 0.4 ? ICE : 'rgba(255,255,255,.6)' }); lab('ribose', xr, on[1], GOLD); lab(on[2] > 0.4 ? 'phosphorus chain' : 'not found', xp + 165 * s, on[2], ROSE);
}
/** Left and right hands: life against Bennu. */
function hand(k, x, y, s, flip, col, a) { // mitten-like hand, thumb on one side
  const { c } = k; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(flip ? -s : s, s); c.fillStyle = col; const f = (px, py, w, h, r = 0) => { c.save(); c.translate(px, py); c.rotate(r); c.beginPath(); c.roundRect(-w / 2, -h, w, h, w / 2); c.fill(); c.restore(); };
  c.beginPath(); c.roundRect(-36, -10, 72, 72, 24); c.fill(); f(-26, 8, 17, 72, -0.1); f(-8, 4, 17, 86, -0.02); f(10, 4, 17, 82, 0.05); f(27, 10, 16, 64, 0.13); f(-28, 50, 18, 66, -0.95); c.restore();
}
export function hands(k) {
  tray(k, 0.72, 1.4, 1.5, 0.45, 0.4); const { W, H } = k, tl = Math.min(k.cue('Life on Earth'), k.dur * 0.3), tb = Math.min(k.cue('In Bennu'), k.dur * 0.62);
  if (k.t < tl) { const a = k.out(k.t, 0, 0.35); hand(k, W * 0.38, H * 0.52, 3.6, false, ICE, a); hand(k, W * 0.62, H * 0.52, 3.6, true, ROSE, a); k.text('left', W * 0.38, H * 0.8, { size: 56, align: 'center', color: ICE }); k.text('right', W * 0.62, H * 0.8, { size: 56, align: 'center', color: ROSE }); return; }
  const row = (y, t0, name, mix) => { k.text(name, W * 0.09, y, { size: 58, weight: 800, alpha: k.out(k.t, t0, 0.4) }); for (let i = 0; i < 6; i++) { const a = k.out(k.t, t0 + 0.1 + 0.1 * i, 0.35), R = mix && i % 2; hand(k, W * (0.315 + 0.116 * i), y - 5, 1.12, R, R ? ROSE : ICE, a); } };
  row(H * 0.36, tl - 0.6, 'Life', false); if (k.t > tb - 0.1) row(H * 0.68, tb, 'Bennu', true);
}
/** Stones under the plate: seven real frames of the touch camera, blended; the ring follows one stone. */
const FIN = [[0.411, 0.2825], [0.406, 0.289], [0.396, 0.297], [0.386, 0.311], [0.377, 0.325], [0.366, 0.3435], [0.353, 0.363]];
export function stones(k) {
  const n = FIN.length, p = k.clamp(k.t / k.dur) * (n - 1), i = Math.min(n - 2, Math.floor(p)), u = p - i, v = k.ease(u, 0.25, 0.75), z = k.mix(1.12, 1.3, p / (n - 1));
  k.pic(k.args.images[i], 0, 0, k.W, k.H, z, 0.4, 0.42); const at = k.pic(k.args.images[i + 1], 0, 0, k.W, k.H, z, 0.4, 0.42, { alpha: v });
  const [x, y] = at((k.mix(FIN[i][0], FIN[i + 1][0], v) - 0.05) / 0.9, (k.mix(FIN[i][1], FIN[i + 1][1], v) - 0.13) / 0.5124), a = k.out(k.t, 0.35, 0.5);
  if (a > 0) for (const [c, w] of [['rgba(8,6,10,.9)', 11], [k.accent, 6]]) { k.c.beginPath(); k.c.arc(x, y, 92, -Math.PI / 2, -Math.PI / 2 + k.tau * a); k.c.strokeStyle = c; k.c.lineWidth = w; k.c.stroke(); }
}
/** The displaced boulder, at the two places NASA circled (before, after). args.after = 1 draws its way. */
export function thrown(k) {
  const { W, H, c } = k, tall = H > W, h = tall ? H * 0.8 : H, q = k.clamp(k.t / Math.max(1, k.dur)), z = tall ? k.mix(1.4, 1.46, q) : k.mix(1.55, 1.68, q), A = k.args.after;
  c.filter = 'saturate(0) contrast(1.3) brightness(.9)'; const at = k.pic(k.args.images[0], 0, 0, W, h, z, 0.507, 0.72); c.filter = 'none';
  const p0 = at(0.474, 0.531), p1 = at(0.541, 0.801), r = (at(0.531, 0)[0] - at(0.5, 0)[0]);
  if (tall) { const g = c.createLinearGradient(0, h * 0.86, 0, h); g.addColorStop(0, 'rgba(7,9,20,0)'); g.addColorStop(1, 'rgba(7,9,20,1)'); c.fillStyle = g; c.fillRect(0, h * 0.86, W, h * 0.15); }
  const ring = (p, a, dash) => { if (a <= 0) return; for (const [col, w] of [['rgba(8,6,10,.9)', 12], [dash ? '#fff' : k.accent, 6]]) { c.save(); if (dash) c.setLineDash([16, 14]); c.beginPath(); c.arc(p[0], p[1], r, -Math.PI / 2, -Math.PI / 2 + k.tau * a); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); } };
  if (!A) { ring(p0, k.out(k.t, 0.05, 0.45)); return; }
  const d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ux = (p1[0] - p0[0]) / d, uy = (p1[1] - p0[1]) / d, u = k.out(k.t, 0.25, 0.9);
  ring(p0, 1, true); const s = [p0[0] + ux * r, p0[1] + uy * r], e = [p1[0] - ux * (r + 6), p1[1] - uy * (r + 6)]; k.arrow(...s, ...e, 'rgba(8,6,10,.85)', 15, u); k.arrow(...s, ...e, k.accent, 8, u); ring(p1, k.out(k.t, 0.9, 0.4));
}
/** A curve with peaks: the one he had not expected. */
export function peaks(k) {
  tray(k, 0.74, 2.2, 2.4, 0.4, 0.45); const { W, H, c } = k, x0 = W * 0.12, x1 = W * 0.88, y0 = H * 0.76, t1 = Math.min(k.cue('not expected'), k.dur * 0.55), P = [[0.14, 0.18, 0.012], [0.26, 0.34, 0.014], [0.36, 0.12, 0.01], [0.82, 0.22, 0.013], [0.91, 0.1, 0.01]], B = [[0.52, 0.5, 0.013], [0.6, 0.38, 0.013], [0.68, 0.27, 0.013]];
  const g = (x, L) => L.reduce((s, [m, a, w]) => s + a * Math.exp(-(((x - m) / w) ** 2)), 0), b = k.out(k.t, 0.1, 1.6), f = (x) => y0 - H * 0.92 * (g(x, P) + g(x, B) + 0.004 * Math.sin(x * 190) + 0.003 * Math.sin(x * 77));
  k.line([[x0, y0 + 14], [x1, y0 + 14]], 'rgba(255,255,255,.45)', 4); const seg = (a, z, col, w) => { c.save(); c.beginPath(); for (let i = 0; i <= 500; i++) { const x = a + ((z - a) * i) / 500; if (x > b) break; c.lineTo(k.mix(x0, x1, x), f(x)); } c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.restore(); };
  seg(0, 1, '#dfe8ff', 7); const o = k.out(k.t, t1 - 0.9, 0.5); if (o > 0) { c.globalAlpha = o; seg(0.475, 0.72, ROSE, 11); c.globalAlpha = 1; k.glow(k.mix(x0, x1, 0.58), y0 - H * 0.2, H * 0.36, ROSE, 0.22 * o); k.text('not expected', k.mix(x0, x1, 0.6), H * 0.21, { size: 58, weight: 800, align: 'center', color: ROSE, alpha: o }); }
}
/** One word, two meanings. */
export function wires(k) {
  k.pic('landed', 0, 0, k.W, k.H, 1.05 + 0.02 * k.t, 0.5, 0.55); k.c.fillStyle = 'rgba(4,6,12,.74)'; k.c.fillRect(0, 0, k.W, k.H); const { W, H } = k, box = (x, a, b, u) => { k.c.save(); k.c.globalAlpha = u; k.c.fillStyle = 'rgba(18,26,44,.92)'; k.c.strokeStyle = 'rgba(255,255,255,.6)'; k.c.lineWidth = 4; k.c.beginPath(); k.c.roundRect(x, H * 0.3, W * 0.26, H * 0.32, 26); k.c.fill(); k.c.stroke(); k.c.restore(); k.text('MAIN', x + W * 0.13, H * 0.4, { size: 92, weight: 850, align: 'center', alpha: u }); k.text(a, x + W * 0.13, H * 0.5, { size: 42, align: 'center', color: b, alpha: u }); };
  box(W * 0.1, '= big parachute', ICE, k.out(k.t, 0.1, 0.5)); box(W * 0.64, '= open the small one', GOLD, k.out(k.t, 0.7, 0.5));
  const t1 = Math.min(k.cue('two wires'), k.dur * 0.6), u = k.out(k.t, t1, 0.8); k.line([[W * 0.36, H * 0.4], [W * 0.46, H * 0.4], [W * 0.54, H * 0.4], [W * 0.64, H * 0.4]], ROSE, 12, u);
  k.text('probably wired to each other', W / 2, H * 0.74, { size: 54, align: 'center', color: ROSE, alpha: u });
}
