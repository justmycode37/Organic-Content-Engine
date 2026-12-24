// Drawing kit for diagrams.js. Each exported function there gets `k`, once per frame, and paints the whole canvas:
//   export function lavaSection(k) { k.bg(); ...; }
// k.t seconds into the shot, k.dur, k.W, k.H, k.c (2D context), k.accent, k.args (from the shot's "args").
const canvas = document.getElementById('c'), c = canvas.getContext('2d', { alpha: false }), images = {};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, tau = Math.PI * 2;
export const ease = (t, a, b) => { const u = clamp((t - a) / (b - a || 1e-6)); return u * u * (3 - 2 * u); };
export const out = (t, a, d = 0.6) => 1 - (1 - clamp((t - a) / d)) ** 3;
export const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export function addImage(id, url) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ((images[id] = i), ok()); i.onerror = no; i.src = url; }); }
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
let job, fn, k;
export function start(j, film) {
  if (typeof film[j.name] !== 'function') return `diagrams.js does not export "${j.name}"`;
  job = j; fn = film[j.name]; canvas.width = j.W; canvas.height = j.H; const said = j.words.map(([w, t]) => [norm(w), t]).filter((w) => w[0]);
  k = { c, W: j.W, H: j.H, dur: j.dur - 1, args: j.args, accent: j.accent, t: 0, clamp, mix, ease, out, hash, tau, img: (id) => images[id] || (() => { throw Error('no picture ' + id); })() };
  // seconds (in this shot) at which a phrase of the narration is spoken; Infinity when it is not said here
  k.cue = (p) => { const q = p.split(' ').map(norm).filter(Boolean); for (let i = 0; i < said.length; i++) if (q.every((w, n) => said[i + n]?.[0] === w)) return said[i][1]; return Infinity; };
  k.on = (p, d = 0.6) => { const a = k.cue(p); return a === Infinity ? 0 : out(k.t, a - 0.1, d); };
  Object.assign(k, tools(k)); return true;
}
export function frame(f) { k.t = f / job.fps; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.fillStyle = '#070914'; c.fillRect(0, 0, k.W, k.H); c.save(); fn(k); c.restore(); return canvas.toDataURL('image/jpeg', 0.96).split(',')[1]; }
function tools(k) {
  const { W, H } = k, T = {};
  /** Deep blue-black ground with two slow colour glows and drifting stars. */
  T.bg = (a = '#0b1230', b = '#3a1536', stars = 1) => {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#060913'); g.addColorStop(0.55, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H);
    T.glow(W * (0.78 + 0.03 * Math.sin(k.t * 0.2)), H * 0.2, H * 0.8, '#3a62c8', 0.22); T.glow(W * 0.15, H * (0.95 + 0.03 * Math.cos(k.t * 0.17)), H * 0.7, k.accent, 0.13);
    for (let i = 0; i < 220 * stars; i++) { c.globalAlpha = 0.15 + 0.6 * hash(i + 3) ** 3 * (0.7 + 0.3 * Math.sin(k.t * 2 + i)); c.fillStyle = '#dfe8ff'; const s = 1 + 2.2 * hash(i + 9) ** 5; c.fillRect((hash(i) * W + k.t * 6 * hash(i + 5)) % W, hash(i + 1.5) * H, s, s); } c.globalAlpha = 1;
  };
  T.glow = (x, y, r, col, a = 1) => { c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(0.35, col + '66'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
  /** Text with a soft shadow. o = {size, weight, color, align, alpha, width (62-125)} */
  T.text = (s, x, y, o = {}) => { c.save(); c.globalAlpha *= o.alpha ?? 1; const z = o.size ?? 40; c.font = `${o.weight ?? 700} ${z}px Archivo`; c.fontStretch = (o.width ?? 100) < 80 ? 'condensed' : 'normal'; c.textAlign = o.align ?? 'left'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = z * 0.4; c.fillStyle = o.color ?? '#fff'; String(s).split('\n').forEach((l, i) => c.fillText(l, x, y + i * z * 1.12)); c.restore(); };
  T.line = (pts, col = '#fff', w = 4, u = 1, dash) => { // u = drawn fraction
    if (u <= 0) return; let L = 0; const d = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), sum = d.reduce((a, b) => a + b, 0) * u;
    c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(...pts[0]);
    for (let i = 0; i < d.length; i++) { if (L + d[i] >= sum) { const f = (sum - L) / (d[i] || 1); c.lineTo(mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f)); break; } c.lineTo(...pts[i + 1]); L += d[i]; } c.stroke(); c.restore(); };
  T.arrow = (x0, y0, x1, y1, col = '#fff', w = 6, u = 1) => { if (u <= 0) return; const x = mix(x0, x1, u), y = mix(y0, y1, u), a = Math.atan2(y1 - y0, x1 - x0), s = 10 + w * 2.6; T.line([[x0, y0], [x - Math.cos(a) * s * 0.8, y - Math.sin(a) * s * 0.8]], col, w); c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a - 0.42) * s * 1.5, y - Math.sin(a - 0.42) * s * 1.5); c.lineTo(x - Math.cos(a + 0.42) * s * 1.5, y - Math.sin(a + 0.42) * s * 1.5); c.fill(); c.restore(); };
  /** A picture covering the box x,y,w,h, zoomed z about the picture point fx,fy; o.alpha, o.r (corner radius) */
  T.pic = (id, x = 0, y = 0, w = W, h = H, z = 1, fx = 0.5, fy = 0.5, o = {}) => { const i = k.img(id), s = Math.max(w / i.width, h / i.height) * z, iw = i.width * s, ih = i.height * s; c.save(); c.globalAlpha *= o.alpha ?? 1; c.beginPath(); c.roundRect(x, y, w, h, o.r ?? 0); c.clip(); c.imageSmoothingQuality = 'high'; const px = clamp(x + w / 2 - fx * iw, x + w - iw, x), py = clamp(y + h / 2 - fy * ih, y + h - ih, y); c.drawImage(i, px, py, iw, ih); c.restore(); return (u, v) => [px + u * iw, py + v * ih]; };
  /** A lit ball (schematic). A picture disc looks better when a real full-disc photo exists: T.disc */
  T.ball = (x, y, r, light, dark, o = {}) => { const a = o.sun ?? -2.4, g = c.createRadialGradient(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.05, x, y, r); g.addColorStop(0, light); g.addColorStop(0.55, light); g.addColorStop(1, dark); c.save(); c.globalAlpha *= o.alpha ?? 1; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, tau); c.fill(); c.restore(); };
  T.disc = (id, x, y, r, crop = [0.5, 0.5, 0.5], rot = 0, alpha = 1) => { const i = k.img(id), q = crop[2] * i.width; c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); c.beginPath(); c.arc(0, 0, r, 0, tau); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(i, crop[0] * i.width - q, crop[1] * i.height - q, 2 * q, 2 * q, -r, -r, 2 * r, 2 * r); c.restore(); };
  /** Dark gradient so text reads over a picture. side: 'l' 'r' 't' 'b' */
  T.shade = (side = 'l', a = 0.8, size = 0.55) => { const g = side === 'l' ? c.createLinearGradient(0, 0, W * size, 0) : side === 'r' ? c.createLinearGradient(W, 0, W * (1 - size), 0) : side === 't' ? c.createLinearGradient(0, 0, 0, H * size) : c.createLinearGradient(0, H, 0, H * (1 - size)); g.addColorStop(0, `rgba(5,7,16,${a})`); g.addColorStop(1, 'rgba(5,7,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  T.count = (a, b, t0, d = 1.2) => mix(a, b, out(k.t, t0, d));
  /** Slow camera for a whole drawing: call first, everything after moves. */
  T.push = (z0 = 1, z1 = 1.06, x = W / 2, y = H / 2) => { const z = mix(z0, z1, clamp(k.t / k.dur)); c.translate(x, y); c.scale(z, z); c.translate(-x, -y); };
  return T;
}
