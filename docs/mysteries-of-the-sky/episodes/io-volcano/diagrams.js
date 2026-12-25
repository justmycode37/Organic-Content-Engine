// Drawn shots of the Io film: real pictures inside, few words.

/** The contrast knob: five stretches of the same, real Voyager frame, one after the other. */
export function contrast(k) {
  const { c, W, H, t, clamp, ease } = k, a = k.args, s0 = a.start ?? 0.2, d = a.over ?? 4, z = k.mix(a.z0 ?? 1.12, a.z1 ?? 1.5, ease(t, 0, k.dur)), fx = k.mix(a.fx0 ?? 0.42, a.fx ?? 0.3, ease(t, 0, k.dur)), fy = k.mix(0.5, a.fy ?? 0.42, ease(t, 0, k.dur));
  const u = clamp((t - s0) / d) * 4, i = Math.min(3, Math.floor(u)), f = u - i, ids = [k.img('disc0'), k.img('disc1'), k.img('disc2'), k.img('disc3'), k.img('disc4')];
  const S = (im, al) => { const s = Math.max(W / im.width, H / im.height) * z, w = im.width * s, h = im.height * s; c.globalAlpha = al; c.imageSmoothingQuality = 'high'; c.drawImage(im, clamp(W / 2 - fx * w, W - w, 0), clamp(H / 2 - fy * h, H - h, 0), w, h); c.globalAlpha = 1; };
  S(ids[i], 1); if (f > 0) S(ids[i + 1], f);
  if (a.ring) { const im = ids[4], s = Math.max(W / im.width, H / im.height) * z, w = im.width * s, h = im.height * s, X = clamp(W / 2 - fx * w, W - w, 0) + 0.256 * w, Y = clamp(H / 2 - fy * h, H - h, 0) + 0.385 * h, q = k.on(a.ring, 0.5); if (q > 0) { c.globalAlpha = q; c.strokeStyle = k.accent; c.lineWidth = 6; c.beginPath(); c.arc(X, Y, w * 0.05 * (1.5 - 0.5 * q), 0, k.tau); c.stroke(); c.globalAlpha = 1; } }
  if (a.knob === false) return;
  const x = W * 0.86, y = H * 0.78, r = H * 0.085, g = -2.3 + 4.6 * clamp((t - s0) / d);
  c.globalAlpha = k.out(t, 0, 0.5); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r * 1.32, -Math.PI / 2 - 2.3, -Math.PI / 2 + 2.3); c.stroke();
  c.strokeStyle = k.accent; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r * 1.32, -Math.PI / 2 - 2.3, -Math.PI / 2 + g); c.stroke();
  k.ball(x, y, r, '#3a4152', '#0d1018'); k.line([[x + Math.sin(g) * r * 0.45, y - Math.cos(g) * r * 0.45], [x + Math.sin(g) * r * 0.86, y - Math.cos(g) * r * 0.86]], '#fff', 8);
  k.text('CONTRAST', x, y + r * 1.75, { size: H * 0.03, align: 'center', weight: 700, color: '#cfd6e6' }); c.globalAlpha = 1;
}

const JUP = [0.685, 0.5, 0.578];
/** Io on its slightly oval path. The oval and the stretching are drawn much too large on purpose. */
export function orbit(k) {
  const { W, H, t, c, tau } = k; k.bg('#0a1026', '#24140f'); k.push(1, 1.07);
  const jx = W * 0.4, jy = H * 0.53, a = W * 0.36, b = H * 0.37, off = W * 0.085, w = -0.9 + t * 0.62, e = w - 0.32 * Math.sin(w), p = [];
  for (let i = 0; i <= 140; i++) p.push([jx + off + a * Math.cos(i / 140 * tau), jy + b * Math.sin(i / 140 * tau)]);
  const x = jx + off + a * Math.cos(e), y = jy + b * Math.sin(e), behind = Math.sin(e) < 0, d = Math.hypot(x - jx, y - jy), near = k.clamp(1 - (d - W * 0.2) / (W * 0.27)), ang = Math.atan2(jy - y, jx - x), r = H * 0.085;
  k.line(p, 'rgba(255,255,255,.34)', 3, k.out(t, 0, 1.4), [14, 12]);
  const body = () => { k.glow(x, y, r * 2.8, '#ff6a2a', 0.12 + 0.55 * near); io(k, x, y, r, 0.03 + 0.2 * near, ang); };
  if (behind) body();
  k.glow(jx, jy, H * 0.36, '#e2a06a', 0.28); c.fillStyle = '#05060c'; c.beginPath(); c.arc(jx, jy, H * 0.2, 0, tau); c.fill(); k.disc('jup', jx, jy, H * 0.2, JUP);
  if (!behind) body();
  k.text('DRAWING · OVAL EXAGGERATED', W * 0.965, H * 0.945, { size: H * 0.024, align: 'right', weight: 600, color: '#aeb6c8', alpha: 0.9 });
  const n = k.on('three and a half thousand'); if (n > 0) k.text('3,500 KM CLOSER, THEN BACK', W * 0.94, H * 0.115, { size: H * 0.045, align: 'right', weight: 800, alpha: n });
}

/** A squashed Io: the real global picture, stretched towards Jupiter by s. */
function io(k, x, y, r, s, ang = 0) { const { c } = k; c.save(); c.translate(x, y); c.rotate(ang); c.scale(1 + s, 1 - s * 0.6); c.rotate(-ang); k.disc('io_full', 0, 0, r, [0.5, 0.5, 0.497]); const g = c.createRadialGradient(-r * 0.4, -r * 0.3, r * 0.3, 0, 0, r * 1.02); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,4,14,.78)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.01, 0, k.tau); c.fill(); c.restore(); }

/** Cut through Io. ocean: a lit layer of melt under a thin crust; solid: rock with scattered melt; both = side by side. */
function cut(k, x, y, r, kind, heat = 1) {
  const { c, t, tau, hash } = k; c.save(); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
  const g = c.createRadialGradient(x, y, r * 0.1, x, y, r); if (kind === 'ocean') { g.addColorStop(0, '#4a2418'); g.addColorStop(0.7, '#6b2f18'); g.addColorStop(0.76, '#ff8a2c'); g.addColorStop(0.9, '#ffc04a'); g.addColorStop(0.925, '#5a4630'); g.addColorStop(1, '#8b7647'); } else { g.addColorStop(0, '#5a2a1c'); g.addColorStop(0.55, '#4a2b20'); g.addColorStop(0.9, '#5d4030'); g.addColorStop(1, '#8b7647'); }
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  for (let i = 0; i < 320; i++) { const q = r * Math.sqrt(hash(i + 2)) * 0.97, an = hash(i + 77) * tau, sz = r * (0.01 + 0.035 * hash(i + 5)); c.globalAlpha = 0.05 + 0.1 * hash(i + 8); c.fillStyle = i % 2 ? '#000' : '#ffcf9a'; c.beginPath(); c.arc(x + q * Math.cos(an), y + q * Math.sin(an), sz, 0, tau); c.fill(); } c.globalAlpha = 1;
  if (kind === 'ocean') for (let i = 0; i < 46; i++) { const an = i / 46 * tau + t * 0.05 * (i % 2 ? 1 : -1), q = r * (0.78 + 0.1 * hash(i)); k.glow(x + q * Math.cos(an), y + q * Math.sin(an), r * 0.13, '#ffe08a', 0.22 + 0.16 * Math.sin(t * 2 + i)); }
  else for (let i = 0; i < 90; i++) { const u = (hash(i) + t * 0.055 * (0.5 + hash(i + 4))) % 1, an = hash(i + 40) * tau, q = r * (0.32 + 0.6 * u); k.glow(x + q * Math.cos(an), y + q * Math.sin(an), r * (0.022 + 0.05 * u), '#ff8a2c', heat * Math.min(1, u * 5) * 0.95); }
  c.restore();
}

/** The old idea: every volcano stands on one ocean of magma. */
export function ocean(k) {
  const { W, H, t, c, tau } = k; k.bg('#0a1026', '#24140f'); k.push(1, 1.1, W * 0.5, H * 0.4); const x = W * 0.5, y = H * 0.98, r = H * 0.72; k.glow(x, y, r * 1.35, '#ff7a2c', 0.22);
  c.save(); const u = k.out(t, 0, 1.2); c.translate(x, y); c.scale(0.94 + 0.06 * u, 0.94 + 0.06 * u); c.translate(-x, -y); cut(k, x, y, r, 'ocean');
  for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * 0.27, q = k.clamp((t - 0.8 - i * 0.1) / 0.9), X = (s) => [x + Math.cos(an) * r * s, y + Math.sin(an) * r * s]; k.line([X(0.88), X(1.005)], '#ffb347', 7, q); if (q > 0.9) for (let j = 0; j < 16; j++) { const s = ((t * 0.45 + j / 16 + i * 0.13) % 1), v = (k.hash(j + i * 20) - 0.5) * 0.09 * s; k.glow(x + Math.cos(an + v) * r * (1 + 0.16 * s - 0.05 * s * s), y + Math.sin(an + v) * r * (1 + 0.16 * s - 0.05 * s * s), 15, '#ff9a4a', 0.75 * (1 - s)); } }
  c.restore(); const n = k.on(k.args.word ?? 'ocean of magma'); k.text(k.args.label ?? 'OCEAN OF MAGMA?', W * 0.5, H * 0.79, { size: H * 0.075, align: 'center', weight: 900, alpha: n, color: '#fff' });
  k.text('DRAWING', W * 0.965, H * 0.945, { size: H * 0.022, align: 'right', weight: 600, color: '#d8c8b8' });
}

/** Shell on liquid against solid ball, both pulled by Jupiter. Bending exaggerated. */
export function bend(k) {
  const { W, H, t, c } = k; k.bg('#0a1026', '#24140f'); const s = 0.5 - 0.5 * Math.cos(t * 1.75), r = H * 0.27, y = H * 0.47;
  const A = k.on('A thin shell', 0.8) || k.out(t, 0, 0.8), B = k.args.both ? 1 : k.on('A ball of solid rock', 0.8), D = (x, kind, a, al) => { if (al < 0.02) return; c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(1 + a * s, 1 - a * 0.62 * s); c.translate(-x, -y); k.glow(x, y, r * 1.6, '#ff7a2c', 0.16 * al); cut(k, x, y, r, kind, al); c.restore(); c.save(); c.globalAlpha = al * 0.75; c.setLineDash([10, 12]); c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, k.tau); c.stroke(); c.restore(); };
  D(W * 0.28, 'ocean', 0.2, A); D(W * 0.72, 'solid', 0.033, B);
  k.text('LIQUID INSIDE', W * 0.28, H * 0.86, { size: H * 0.05, align: 'center', weight: 800, alpha: A }); k.text('SOLID INSIDE', W * 0.72, H * 0.86, { size: H * 0.05, align: 'center', weight: 800, alpha: B });
  if (k.args.both) { const q = k.on('six times'); k.text('6×', W * 0.28, y, { size: H * 0.2, align: 'center', weight: 900, alpha: q }); const n = k.on('There is no such'); if (n > 0) { const z = r * 1.05; k.line([[W * 0.28 - z, y - z], [W * 0.28 + z, y + z]], '#F2332B', 18, n); k.line([[W * 0.28 + z, y - z], [W * 0.28 - z, y + z]], '#F2332B', 18, n); k.text('NO SHALLOW MAGMA OCEAN', W * 0.5, H * 0.125, { size: H * 0.068, align: 'center', weight: 900, alpha: n }); } }
  k.text('DRAWING · BENDING EXAGGERATED', W * 0.965, H * 0.945, { size: H * 0.022, align: 'right', weight: 600, color: '#aeb6c8' });
}

/** Juno passes over Io; the pitch of its radio signal shifts. */
export function signal(k) {
  const { W, H, t, c } = k; k.pic('pj58', 0, 0, W, H, k.mix(1.02, 1.1, k.clamp(t / k.dur)), 0.5, 0.45); k.shade('b', 0.92, 0.62);
  const u = k.clamp((t + 0.6) / (k.dur + 0.6)), X = (v) => W * (0.06 + 0.88 * v), Y = (v) => H * (0.3 - 0.13 * Math.sin(Math.PI * v)), y0 = H * 0.77, a = H * 0.075;
  k.line(Array.from({ length: 60 }, (_, i) => [X(i / 59), Y(i / 59)]), 'rgba(255,255,255,.4)', 3, 1, [10, 12]); k.glow(X(u), Y(u), 60, '#9fd0ff', 0.9); c.fillStyle = '#fff'; c.beginPath(); c.arc(X(u), Y(u), 9, 0, k.tau); c.fill(); k.text('JUNO', X(u), Y(u) - 44, { size: H * 0.032, align: 'center', weight: 800 });
  const p = []; let ph = 0; for (let i = 0; i <= 1100; i++) { const v = i / 1100, f = 1 + 1.35 * Math.exp(-(((v - 0.5) / 0.13) ** 2)); ph += f * 0.2; if (v <= u) p.push([X(v), y0 + a * Math.sin(ph)]); } k.line(p, '#ffffff', 5);
  k.text('DRAWING · RADIO SIGNAL TO EARTH, SHIFT EXAGGERATED', W * 0.06, H * 0.925, { size: H * 0.026, weight: 700, color: '#c9d2e6' });
}

/** Ground cut: melt rises into chambers. args.link joins them ("One pulse from below"). */
export function chambers(k) {
  const { W, H, t, c, hash, clamp } = k, L = k.args.link, top = H * 0.36; c.fillStyle = '#04050c'; c.fillRect(0, 0, W, H); k.push(1.0, 1.06, W / 2, H * 0.6);
  c.save(); c.beginPath(); c.rect(0, 0, W, top + 2); c.clip(); k.pic('pj58', 0, -H * 0.1, W, top + H * 0.12, 1.5, 0.5, 0.2); c.restore();
  const g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, '#6b5636'); g.addColorStop(0.05, '#3d2b20'); g.addColorStop(1, '#2a1410'); c.fillStyle = g; c.fillRect(0, top, W, H);
  for (let i = 0; i < 260; i++) { c.globalAlpha = 0.05 + 0.1 * hash(i + 8); c.fillStyle = i % 2 ? '#000' : '#ffcf9a'; c.beginPath(); c.ellipse(hash(i) * W, top + 14 + hash(i + 3) * (H - top), 10 + 50 * hash(i + 5), 4 + 12 * hash(i + 6), 0, 0, k.tau); c.fill(); } c.globalAlpha = 1;
  const N = [[0.16, 0.6, 0.075], [0.39, 0.66, 0.1], [0.63, 0.58, 0.07], [0.85, 0.65, 0.085]], pulse = L ? k.cue('One pulse from below') : Infinity, link = L ? k.on(L === true ? 'seem to be connected' : L, 1.4) : 0;
  for (let i = 0; i < 130; i++) { const u = (hash(i) + t * 0.1 * (0.6 + hash(i + 4))) % 1, n = N[i % 4], x0 = hash(i + 40), x = k.mix(x0, n[0] + (hash(i + 9) - 0.5) * 0.06, u ** 2) * W, y = k.mix(1.02, n[1], u) * H; k.glow(x, y, 9 + 15 * u, '#ff8a2c', 0.75 * Math.min(1, u * 4)); }
  if (link > 0) for (let i = 0; i < 3; i++) { const a = N[i], b = N[i + 1], p = Array.from({ length: 24 }, (_, j) => { const v = j / 23; return [k.mix(a[0], b[0], v) * W, (k.mix(a[1], b[1], v) + 0.07 * Math.sin(Math.PI * v)) * H]; }); k.line(p, '#7a2a10', 30, link); k.line(p, '#ff9a3c', 14, link); }
  N.forEach(([x, y, r], i) => { const go = L ? (t > pulse + 0.7 + i * 0.12 ? k.out(t, pulse + 0.7 + i * 0.12, 0.8) : i === 1 ? 0.8 : 0.12) : k.clamp((t - 2 - i * 0.7) / 1), X = x * W, Y = y * H, R = r * W * 0.8;
    k.line([[X, Y], [X + 14, (Y + top) / 2], [X, top]], '#7a2a10', 22); k.line([[X, Y], [X + 14, (Y + top) / 2], [X, top]], '#ffb347', 11, go);
    k.glow(X, Y, R * 1.7, '#ff6a1c', 0.45); c.save(); c.translate(X, Y); c.scale(1, 0.52); const q = c.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, '#fff0a8'); q.addColorStop(0.45, '#ffa03a'); q.addColorStop(1, '#b8330e'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, R * (0.9 + 0.04 * Math.sin(t * 2 + i)), 0, k.tau); c.fill(); c.restore();
    if (go > 0.2) for (let j = 0; j < 46; j++) { const s = (t * 0.55 + j / 46) % 1, v = (hash(j + i * 60) - 0.5) * 2; k.glow(X + v * W * 0.045 * s, top - go * H * 0.3 * (1.9 * s - 1.25 * s * s) * (1 - Math.abs(v) * 0.4), 14 + 14 * s, '#ff9a4a', 0.6 * (1 - s) * go); } });
  if (L && t > pulse) { const s = clamp((t - pulse) / 1.1), x = W * 0.39; for (let i = 0; i < 3; i++) { c.globalAlpha = 0.8 * (1 - s); c.strokeStyle = '#ffd28a'; c.lineWidth = 6; c.beginPath(); c.ellipse(x, H * 0.95, W * 0.65 * clamp(s - i * 0.12), H * 0.5 * clamp(s - i * 0.12), 0, Math.PI, k.tau); c.stroke(); } c.globalAlpha = 1; }
  k.text('DRAWING', W * 0.965, H * 0.945, { size: H * 0.022, align: 'right', weight: 600, color: '#d8c8b8' });
}

/** A paper clip, bent back and forth until it glows. */
export function clipwire(k) {
  const { W, H, t, c } = k; k.bg('#0a1026', '#2a120c'); const a = 0.62 * Math.sin(t * 4.2), heat = k.clamp(t / 3), s = H * 0.0042, bx = W * 0.5, by = H * 0.56;
  const left = [[0, 0], [-62, 0], [-84, -8], [-92, -26], [-84, -44], [-62, -52], [30, -52]], right = [[0, 0], [70, 0], [92, -10], [100, -34], [92, -58], [70, -68], [-34, -68]], rot = (p, q) => p.map(([x, y]) => [bx + s * (x * Math.cos(q) - y * Math.sin(q)), by + s * (x * Math.sin(q) + y * Math.cos(q))]);
  const wire = (p) => { c.save(); c.translate(0, H * 0.018); k.line(p, 'rgba(0,0,0,.5)', 34); c.restore(); k.line(p, '#5d6677', 30); k.line(p, '#aeb8ca', 19); k.line(p, '#f2f6ff', 6); };
  const L = rot(left, a * 0.5), R = rot(right, -a * 0.5); wire(L); wire(R);
  const near = [L[1], [bx, by], R[1]].map(([x, y], i) => i === 1 ? [x, y] : [k.mix(bx, x, 0.55), k.mix(by, y, 0.55)]); c.globalAlpha = heat; k.line(near, '#c2330d', 30); k.line([[k.mix(bx, near[0][0], 0.6), k.mix(by, near[0][1], 0.6)], [bx, by], [k.mix(bx, near[2][0], 0.6), k.mix(by, near[2][1], 0.6)]], '#ff9a3c', 22); c.globalAlpha = 1;
  k.glow(bx, by, H * 0.34 * heat + 1, '#ff6a1c', 0.75 * heat); k.glow(bx, by, H * 0.09 * heat + 1, '#ffe0a0', 0.9 * heat);
  k.text('DRAWING', W * 0.965, H * 0.945, { size: H * 0.022, align: 'right', weight: 600, color: '#d8c8b8' });
}

/** 260 km of plume against 9 km of Everest, same scale. args: plume, ev (cues); tall frame: Everest first, wide frame: plume first. */
export function tall(k) {
  const { W, H, t, c } = k, wide = W > H, a = k.args; c.fillStyle = '#04050c'; c.fillRect(0, 0, W, H); k.glow(W * 0.5, H * 0.62, W * (wide ? 0.6 : 0.9), '#ff6a1c', 0.16);
  const base = H * (wide ? 0.84 : 0.58), full = H * (wide ? 0.62 : 0.36), pt = k.cue(a.plume ?? 'This cloud'), et = a.ev ? k.cue(a.ev) - 0.1 : 0, u = k.out(t, pt - 0.05, 1.6), e = full * 8.85 / 260;
  const m = k.out(t, et, 0.5), z = wide ? 1 : 1 + 5 * (1 - k.ease(t, et + 0.9, et + 2.3)), ex = W * (wide ? 0.27 : 0.24);
  c.save(); c.translate(ex, base); c.scale(z, z); c.fillStyle = '#e8eefc'; c.globalAlpha = m; c.beginPath(); c.moveTo(-e * 1.5, 0); c.lineTo(-e * 0.6, -e * 0.55); c.lineTo(-e * 0.35, -e * 0.5); c.lineTo(0, -e); c.lineTo(e * 0.4, -e * 0.45); c.lineTo(e * 0.65, -e * 0.5); c.lineTo(e * 1.5, 0); c.fill(); c.restore();
  k.line([[0, base], [W, base]], '#ffffff', 5); k.text('EVEREST\n9 KM', ex, base - e * z - 100, { size: 50, align: 'center', weight: 800, alpha: m });
  const x = W * (wide ? 0.62 : 0.66), sp = wide ? H * 0.42 : W * 0.27, ax = wide ? W * 0.9 : W * 0.955; if (u > 0) { for (let i = 0; i < 300; i++) { const s = (k.hash(i) + t * 0.33) % 1, b = (k.hash(i + 400) - 0.5) * 2, h = 1 - (2 * s - 1) ** 2; k.glow(x + b * sp * s, base - full * u * h * (1 - 0.28 * b * b), (15 + 16 * k.hash(i + 9)) * (wide ? 1.3 : 1), i % 3 ? '#ff9a4a' : '#ffd9a0', 0.32); } k.arrow(ax, base, ax, base - full, '#fff', 5, u); }
  k.text(wide ? 'ERUPTION ON IO · 260 KM' : 'IO VOLCANO\n260 KM', x, base - full - (wide ? 62 : 120), { size: 64, align: 'center', weight: 900, alpha: k.on('two hundred and sixty'), color: '#ff8a5c' });
  if (wide) k.text('DRAWING · SAME SCALE', W * 0.965, H * 0.945, { size: H * 0.022, align: 'right', weight: 600, color: '#d8c8b8' }); else k.text('DRAWING', W * 0.04, H * 0.135, { size: 30, weight: 600, color: '#d8c8b8' });
}

/** The real navigation frame: the star she found, and (illustrative) where it should have been. */
export function stars(k) {
  const { c, W, H, t } = k, im = k.img('frame_up'), z = k.mix(1.0, 1.3, k.ease(t, 0, k.dur)), s = Math.max(W / im.width, H / im.height) * z, w = im.width * s, h = im.height * s, x0 = k.clamp(W / 2 - 0.36 * w, W - w, 0), y0 = k.clamp(H / 2 - 0.40 * h, H - h, 0), P = (u, v) => [x0 + u * w, y0 + v * h];
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = 'high'; c.filter = 'brightness(1.5)'; c.drawImage(im, x0, y0, w, h); c.filter = 'none';
  const box = ([x, y], al, txt, col, dash) => { if (al <= 0) return; const q = H * 0.055; c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = 5; if (dash) c.setLineDash([12, 10]); c.strokeRect(x - q, y - q, 2 * q, 2 * q); c.restore(); k.text(txt, x + q + 22, y + 13, { size: H * 0.036, weight: 800, alpha: al, color: col }); };
  const f = k.on('She finds'), e = k.on('Two faint stars'), n = k.on('looking for the second'), S = P(0.2925, 0.238);
  k.glow(S[0], S[1], 16, '#ffffff', 0.55 * f); box(P(0.43, 0.37), e, 'STAR EXPECTED', '#cfd6e6', true); if (f > 0) { c.globalAlpha = f; c.strokeStyle = k.accent; c.lineWidth = 6; c.beginPath(); c.arc(S[0], S[1], H * 0.05 * (1.5 - 0.5 * f), 0, k.tau); c.stroke(); c.globalAlpha = 1; k.text('STAR FOUND', S[0] + H * 0.05 + 22, S[1] + 13, { size: H * 0.036, weight: 800, alpha: f, color: k.accent }); }
  box(P(0.34, 0.555), n, 'SECOND STAR?', '#ffffff', true);
  k.text('REAL FRAME · DASHED BOXES ARE A DRAWING', W * 0.965, H * 0.945, { size: H * 0.022, align: 'right', weight: 600, color: '#c9d2e6' });
}

/** Voyager's colour picture; the edge of the big stain is traced on the word. */
export function stain(k) {
  const { c, W, H, t } = k, im = k.img('heart'), z = k.mix(1.0, 1.22, k.ease(t, 0, k.dur)), s = Math.max(W / im.width, H / im.height) * z, w = im.width * s, h = im.height * s, x0 = k.clamp(W / 2 - 0.46 * w, W - w, 0), y0 = k.clamp(H / 2 - 0.80 * h, H - h, 0);
  c.imageSmoothingQuality = 'high'; c.filter = 'saturate(1.3) contrast(1.12)'; c.drawImage(im, x0, y0, w, h); c.filter = 'none';
  const A = [[295, 546], [262, 512], [225, 520], [207, 575], [211, 645], [238, 708], [286, 757], [350, 790], [400, 752], [422, 692], [412, 610], [388, 545], [335, 515], [295, 546]].map(([x, y]) => [x0 + x / 684 * w, y0 + y / 803 * h]), p = [];
  const seg = (a) => { for (let i = 0; i < a.length - 1; i++) { const [p0, p1, p2, p3] = [a[Math.max(0, i - 1)], a[i], a[i + 1], a[Math.min(a.length - 1, i + 2)]]; for (let j = 0; j < 12; j++) { const u = j / 12; p.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u * u + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u ** 3))); } } p.push(a[a.length - 1]); };
  seg(A); const u = k.out(t, k.cue('shape of a heart') - 0.2, 1.3); k.line(p, 'rgba(0,0,0,.45)', 14, u); k.line(p, '#ffffff', 7, u);
}

/** October 2024: the grid of the December infrared map, with nothing glowing at the later eruption. */
export function october(k) {
  const { c, W, H, t, tau } = k, z = k.mix(1.35, 1.7, k.ease(t, 0, k.dur)) * (W > H ? 1 : 1.1), s = Math.max(W / 1500, H / 1125) * z, X = (x) => W / 2 + (x - 860) * s, Y = (y) => H * (W > H ? 0.5 : 0.42) + (y - 525) * s;
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(X(860), Y(525), 0, X(776), Y(543), 430 * s); g.addColorStop(0, '#232a31'); g.addColorStop(1, '#10181b'); c.fillStyle = g; c.beginPath(); c.arc(X(776), Y(543), 428 * s, 0, tau); c.fill();
  c.strokeStyle = 'rgba(235,240,245,.75)'; c.lineWidth = 2.5; for (const [x, y, r] of [[776, 543, 428], [758, 530, 374], [744.5, 520, 217.5]]) { c.beginPath(); c.arc(X(x), Y(y), r * s, 0, tau); c.stroke(); }
  for (const [x, y] of [[606, 150], [824, 117], [1030, 198], [1168, 371], [1201, 592], [1119, 799], [944, 936], [724, 967], [518, 884], [382, 710], [351, 490], [433, 287]]) k.line([[X(739 + (x - 739) * 0.04), Y(515 + (y - 515) * 0.04)], [X(x), Y(y)]], 'rgba(235,240,245,.75)', 2.5);
  const p = k.out(t, 0.15, 0.6), q = 1 + 0.04 * Math.sin(t * 3); c.save(); c.globalAlpha = p; c.setLineDash([16, 13]); c.strokeStyle = k.accent; c.lineWidth = 6; c.beginPath(); c.arc(X(875), Y(525), 62 * s * q, 0, tau); c.stroke(); c.restore();
  const B = W > H; k.text('NO GLOW HERE', X(875), Y(525) - 62 * s - (B ? 34 : 44), { size: B ? 50 : 60, align: 'center', weight: 800, alpha: p });
  if (B) k.text('DRAWING · OCTOBER 2024', W * 0.05, H * 0.115, { size: H * 0.046, weight: 700 }); else k.text('DRAWING\nOCTOBER 2024', W * 0.5, H * 0.15, { size: 56, align: 'center', weight: 800 });
}

/** Short A, last picture: Io in visible light on the same day, whole disc on black. */
export function sameday(k) {
  const { c, W, H, t } = k, im = k.img('south_dec'), w = W * k.mix(1.0, 1.12, k.ease(t, 0, k.dur)), h = w * im.height / im.width; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.imageSmoothingQuality = 'high'; c.drawImage(im, (W - w) / 2, H * 0.43 - h / 2, w, h);
}
