// Jupiter probe: drawings with real JunoCam clouds inside.
/** Every picture of ours says so. */
const tag = (k, s = 'Drawing') => k.text(s, k.W * .95, k.H * (k.H > k.W ? .135 : .055), { size: 30, align: 'right', weight: 600, alpha: .9 });
/** Text on a dark plate, centred on x,y. */
function plate(k, s, x, y, size, col = '#fff', a = 1, back = 'rgba(8,6,12,.82)') {
  if (a <= 0) return; const { c } = k; c.save(); c.globalAlpha *= a; c.font = `850 ${size}px Archivo`; const w = c.measureText(s).width + size * .8, h = size * 1.45; c.fillStyle = back; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, size * .22); c.fill(); c.restore(); k.text(s, x, y + size * .04, { size, weight: 850, color: col, align: 'center', alpha: a });
}
const ICE = '#bfe6ff', AMBER = '#ffb45e', RED = '#ff5b4a', FONT = 'Archivo';
/** A cloud deck cut out of a real Juno picture, with soft wavy edges. */
function deck(k, id, y, h, fx, fy, z, tint, a) {
  if (a <= 0) return; const { c, W, H } = k; c.save(); c.globalAlpha *= a; c.beginPath(); c.moveTo(0, y);
  for (let x = 0; x <= W; x += 24) c.lineTo(x, y + 13 * Math.sin(x * .008 + k.t * .5 + y) + 7 * Math.sin(x * .021 - k.t * .3));
  for (let x = W; x >= 0; x -= 24) c.lineTo(x, y + h + 16 * Math.sin(x * .007 - k.t * .4 + y) + 7 * Math.sin(x * .019 + k.t * .35));
  c.closePath(); c.clip(); k.pic(id, -40, y - 40, W + 80, h + 80, z, fx + .003 * k.t, fy);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, y - 40, W, h + 80); c.globalCompositeOperation = 'source-over';
  const g = c.createLinearGradient(0, y - 20, 0, y + h + 20); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.25, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,4,2,.6)'); c.fillStyle = g; c.fillRect(0, y - 40, W, h + 80); c.restore();
}
function sky(k, u) { // u = 0 cold and bright (top) … 1 hot and dark (deep)
  const { c, W, H } = k, m = (a, b) => a.map((v, i) => Math.round(k.mix(v, b[i], u))), g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgb(${m([122, 150, 178], [58, 22, 10])})`); g.addColorStop(.55, `rgb(${m([176, 142, 112], [96, 32, 10])})`); g.addColorStop(1, `rgb(${m([120, 70, 44], [26, 7, 4])})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
/** The probe under its parachute (schematic). */
function probe(k, x, y, s, hot = 0) {
  const { c } = k, w = Math.sin(k.t * 1.3) * .05; c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 18, -150 + Math.abs(i) * 1.5); c.lineTo(i * 1.5, -30); c.stroke(); }
  const g = c.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, '#fff6e6'); g.addColorStop(.6, '#e9d9c4'); g.addColorStop(1, '#a98f78'); c.fillStyle = g; c.beginPath(); c.moveTo(-78, -146); c.bezierCurveTo(-70, -222, 70, -222, 78, -146); for (let i = 3; i >= -4; i--) c.quadraticCurveTo((i + .5) * 19.5, -156, i * 19.5, -146); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(120,80,50,.45)'; c.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 19.5, -147); c.quadraticCurveTo(i * 15, -188, 0, -203); c.stroke(); }
  const b = c.createRadialGradient(-10, -14, 2, 0, 0, 34); b.addColorStop(0, '#fff'); b.addColorStop(.5, hot > .5 ? '#ffb27a' : '#c9d2dc'); b.addColorStop(1, hot > .5 ? '#7a2208' : '#4d5866'); c.fillStyle = b; c.beginPath(); c.arc(0, 0, 30, 0, k.tau); c.fill(); c.fillStyle = 'rgba(20,20,30,.55)'; c.fillRect(-30, -4, 60, 7); c.restore();
  if (hot > .3) k.glow(x, y, 150 * s, '#ff7a30', .35 * hot);
}
/** Three expected decks. */
export function layers(k) {
  sky(k, .25); const { W, H } = k, L = [['Ammonia clouds first', .17, .15, .3, .35, '#fff4e2', 'AMMONIA'], ['Then a layer of ammonia', .43, .15, .55, .5, '#e9a765', 'AMMONIA + SULFUR'], ['clouds of water', .69, .26, .7, .6, '#9fc6ea', 'WATER']];
  L.forEach(([cue, y, h, fx, fy, tint, name], i) => { const a = k.on(cue, .9); deck(k, i === 1 ? 'nebc' : 'pj25691', H * y + (1 - a) * 60, H * h, fx, fy, 1.6 + .5 * i, tint, a); k.text(name, W * .06, H * (y + h / 2), { size: i === 2 ? 118 : 80, weight: 850, alpha: a }); });
  k.text('EXPECTED', W * .06, H * .08, { size: 46, weight: 800, color: AMBER, alpha: k.out(k.t, .1, .5) }); tag(k);
}
const DEG = (v) => (v < 0 ? '−' : '') + Math.abs(Math.round(v)) + ' °C';
/** The running gauge. args: p,T = [from, spoken, end]; it stands on the spoken value from `hit` (cue or seconds) until `then` (cue), and creeps on after that. ghosts [[bar, label]]; thin = the layer really was there. */
export function descent(k) {
  const { c, W, H, args: a } = k, at = (v, d) => typeof v === 'number' ? v : v && k.cue(v) < Infinity ? k.cue(v) : d, hit = Math.max(.35, at(a.hit, .5)), th = Math.max(hit + .3, at(a.then, hit + .6)) + .5;
  const u1 = k.ease(k.t, Math.max(0, hit - 1.1), hit), u2 = k.clamp((k.t - th) / Math.max(1, k.dur - th)), v = (q) => u2 > 0 ? k.mix(q[1], q[2], u2) : k.mix(q[0], q[1], u1), p = v(a.p), T = v(a.T), deep = k.clamp(Math.log(p / .4) / Math.log(55)); sky(k, deep);
  c.save(); c.globalAlpha = .34 * (1 - deep * .7); c.globalCompositeOperation = 'overlay'; k.pic('nebc', 0, 0, W, H, 2.2 + .05 * k.t, .45, .3 + .3 * deep); c.restore();
  for (let i = 0; i < 70; i++) { const s = .3 + k.hash(i), y = H - ((k.t * 260 * s + k.hash(i + .4) * H * 1.3) % (H * 1.3)); c.globalAlpha = .16 * s; k.line([[k.hash(i + 7) * W, y], [k.hash(i + 7) * W, y + 70 * s]], '#fff', 2.2); } c.globalAlpha = 1;
  const px = W * .5, py = H * .57; // the world slides up past the probe
  for (const [bar, label] of a.ghosts || []) {
    const y = py + (Math.log(bar) - Math.log(p)) * H * 1.15, on = k.out(k.t, .15, .5) * k.clamp((H * .95 - y) / (H * .07)), h = 190, x0 = W * .42;
    if (y < H * .16 || y > H * .95) continue;
    if (a.thin) deck(k, 'nebc', y - 20, 48, .5, .5, 2, '#ffe2b0', .8 * on);
    else { c.save(); c.globalAlpha = .16 * on; c.fillStyle = '#fff'; c.fillRect(x0, y - h / 2, W * .54, h); c.globalAlpha = on; for (const e of [-h / 2, h / 2]) k.line([[x0, y + e], [W * .96, y + e]], '#fff', 5, 1, [22, 18]); c.restore(); }
    k.text(label, W * .94, a.thin ? y - 74 : y - 26, { size: 52, weight: 800, align: 'right', alpha: on }); if (!a.thin) k.text('expected here', W * .94, y + 34, { size: 44, weight: 600, align: 'right', alpha: on });
  }
  probe(k, px, py, 1.25, k.clamp((T - 60) / 90)); k.shade('l', .72, .5);
  const x = W * .085, y0 = H * .13, y1 = H * .87, f = (b) => k.mix(y0, y1, k.clamp(Math.log(b / .4) / Math.log(60))); // gauge
  k.line([[x, y0], [x, y1]], 'rgba(255,255,255,.35)', 10); k.line([[x, y0], [x, f(p)]], AMBER, 10);
  for (const b of [1, 2, 5, 10, 20]) { k.line([[x - 18, f(b)], [x + 18, f(b)]], 'rgba(255,255,255,.7)', 4); k.text(String(b), x - 32, f(b), { size: 32, align: 'right', weight: 650, color: '#e8e2da' }); }
  k.glow(x, f(p), 70, AMBER, .9); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, f(p), 15, 0, k.tau); c.fill();
  const s = p < 9.5 && Math.abs(p - Math.round(p)) > .04 ? p.toFixed(1) : String(Math.round(p)); k.text(s + ' bar', W * .13, H * .45, { size: 150, weight: 850 }); k.text(DEG(T), W * .133, H * .59, { size: 84, weight: 750, color: T > 60 ? RED : ICE }); tag(k);
}
/** The angle: a corridor three degrees wide. */
export function angle(k) {
  const { c, W, H } = k; k.bg('#070b1a', '#120a10'); const R = H * 2.1, cx = W * .62, cy = H * .66 + R; c.save(); c.beginPath(); c.arc(cx, cy, R, 0, k.tau); c.clip(); k.pic('nebc', 0, H * .5, W, H * .62, 1.15, .5, .35 + .004 * k.t); c.restore();
  c.save(); c.lineWidth = 46; c.strokeStyle = 'rgba(255,196,140,.22)'; c.beginPath(); c.arc(cx, cy, R + 20, 0, k.tau); c.stroke(); c.restore();
  const hit = [cx - W * .06, cy - R - 24], from = (d) => { const a = Math.PI + (d * Math.PI) / 180; return [hit[0] + Math.cos(a) * W * .7, hit[1] + Math.sin(a) * W * .7]; }, s = k.on('One and a half degrees too shallow', .9), t = Math.max(0, k.cue('One and a half degrees too steep') < Infinity ? k.on('One and a half degrees too steep', .9) : 0);
  const main = k.out(k.t, .2, 1); k.line([from(18), hit], '#fff', 9, main); // angles drawn larger than life
  if (s > 0) { k.line([from(8), [hit[0], hit[1] - 34]], ICE, 6, s, [20, 16]); k.arrow(hit[0], hit[1] - 34, hit[0] + W * .27, hit[1] - H * .26, ICE, 8, k.ease(s, .5, 1)); k.text('SKIPS OFF', hit[0] + W * .27, hit[1] - H * .32, { size: 64, weight: 850, color: ICE, align: 'center', alpha: s }); }
  if (t > 0) { k.line([from(29), hit], RED, 6, t, [20, 16]); k.arrow(hit[0], hit[1], hit[0] + W * .11, hit[1] + H * .2, RED, 8, k.ease(t, .5, 1)); k.glow(hit[0] + W * .11, hit[1] + H * .2, 210, '#ff6a20', .9 * t); plate(k, 'BURNS UP', hit[0] + W * .235, hit[1] + H * .2, 68, '#fff', t, '#b3170e'); }
  tag(k, 'Drawing, angles exaggerated');
}
/** Air rises and rains out, dries, sinks through the hole. */
export function sinking(k) {
  const { c, W, H } = k; sky(k, .45); deck(k, 'pj25691', H * .3, H * .2, .4, .4, 1.5, '#fff1dc', 1); const hx = W * .64;
  c.save(); const g = c.createRadialGradient(hx, H * .4, 40, hx, H * .4, W * .19); g.addColorStop(0, 'rgba(70,24,8,1)'); g.addColorStop(.7, 'rgba(84,34,14,.9)'); g.addColorStop(1, 'rgba(84,34,14,0)'); c.fillStyle = g; c.fillRect(hx - W * .2, 0, W * .4, H); c.restore();
  const up = k.out(k.t, .1, 1.1), dn = Math.max(k.on('air sinks here', 1), 0), wx = W * .22;
  for (let i = 0; i < 60; i++) { const f = (k.hash(i) + k.t * .55) % 1; c.globalAlpha = .75 * up * (1 - f); k.line([[wx - 130 + 260 * k.hash(i + 3) , H * (.5 + .34 * f)], [wx - 134 + 260 * k.hash(i + 3), H * (.5 + .34 * f) + 26]], ICE, 5); } c.globalAlpha = 1;
  k.arrow(wx - 190, H * .9, wx - 190, H * .24, '#fff', 14, up); k.line([[wx - 150, H * .17], [W * .42, H * .14], [hx, H * .19]], '#fff', 10, k.ease(k.t, .8, 1.8), [26, 20]);
  for (const o of [-110, 0, 110]) k.arrow(hx + o, H * .22, hx + o, H * .86, AMBER, 15, dn); k.text('RAIN FALLS HERE', wx + 20, H * .95, { size: 44, weight: 800, align: 'center', color: ICE, alpha: up }); k.text('DRY AIR SINKS', hx, H * .93, { size: 60, weight: 850, align: 'center', color: AMBER, alpha: dn }); tag(k);
}
/** Water still rising when the signal stopped: shape only, no scale. */
export function rising(k) {
  const { c, W, H } = k; k.pic('pj25691', 0, 0, W, H, 1.3, .5, .5 + .004 * k.t); c.fillStyle = 'rgba(12,6,10,.72)'; c.fillRect(0, 0, W, H); const x0 = W * .14, x1 = W * .74, y0 = H * .82, u = k.ease(k.t, .2, Math.max(1.5, k.dur * .75)), P = []; for (let i = 0; i <= 60; i++) { const v = i / 60; P.push([k.mix(x0, x1, v), y0 - H * .5 * v ** 3.2]); }
  k.line([[x0, H * .16], [x0, y0 + 10], [W * .9, y0 + 10]], 'rgba(255,255,255,.55)', 5); const n = Math.max(2, Math.ceil(u * 61)), e = P[n - 1]; k.line(P.slice(0, n), ICE, 13); k.glow(e[0], e[1], 100, ICE, .8);
  k.text('WATER', x0 + 26, H * .19, { size: 54, weight: 850, color: ICE }); k.text('deeper', W * .9, y0 + 62, { size: 42, align: 'right', weight: 650 }); const a = k.ease(u, .9, 1); k.line([[x1, H * .16], [x1, y0]], RED, 6, a, [18, 14]); k.text('SIGNAL LOST', x1 + 26, H * .22, { size: 50, weight: 850, color: RED, alpha: a }); tag(k, 'Drawing, not measured values');
}
/** The last hours: parachute, aluminum, titanium go in turn. */
export function melt(k) {
  const { c, W, H } = k; sky(k, 1); const u = k.ease(k.t, .3, k.dur * .8), x = W * .5, y = H * .47, r = H * .2; k.glow(x, y, H * .75, '#ff5a18', .55 + .15 * Math.sin(k.t * 3)); k.glow(x, y, H * .38, '#ffc070', .6);
  c.save(); c.globalAlpha = 1 - .97 * u; const g = c.createRadialGradient(x - r * .3, y - r * .3, 4, x, y, r); g.addColorStop(0, '#fffbe8'); g.addColorStop(.5, '#ffc15a'); g.addColorStop(1, '#c93a0a'); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 90; i++) { const a = (i / 90) * k.tau, d = r * (1 - .25 * u + u * (.16 * Math.sin(a * 5 + k.t * 2) + .1 * Math.sin(a * 9 - k.t * 3))) * (Math.sin(a) > .3 ? 1 + .45 * u * Math.sin(a) : 1); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.fill(); c.restore();
  for (let i = 0; i < 420; i++) { const a = k.hash(i) * k.tau, s = k.clamp(u * 1.5 - k.hash(i + 2) * .5), d = r * (.75 + 4.2 * s * k.hash(i + 5)); if (s <= 0) continue; c.globalAlpha = .9 * (1 - s * .72); c.fillStyle = k.hash(i + 8) > .5 ? '#ffd9a0' : '#ff8a3a'; const z = 2 + 5 * k.hash(i + 9); c.beginPath(); c.arc(x + Math.cos(a) * d + 160 * s * s, y + Math.sin(a) * d * .7 - 50 * s, z, 0, k.tau); c.fill(); } c.globalAlpha = 1; tag(k);
}
/** Jupiter on 11 January 2017 in visible light (Hubble) and infrared (Gemini): same face, same scale, the same hole ringed in both.
 *  args: z0,z1 zoom (1 = whole disc fits its panel); one: 'vis' | 'ir' shows only that picture; ring: seconds until the rings are drawn; word: big word at the hole. */
export function pair(k) {
  const { c, W, H, args: a } = k, tall = H > W, one = a.one, u = k.ease(k.t, a.hold ?? .1, a.by ?? Math.min(k.dur, 2.2)), hx = .607, hy = .418; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const boxes = one ? [[one === 'ir' ? 'gemir' : 'hstvis', 0, 0, W, H]] : tall ? [['hstvis', 0, 0, W, H * .42 - 4], ['gemir', 0, H * .42 + 4, W, H * .58 - 4]] : [['hstvis', 0, 0, W / 2 - 4, H], ['gemir', W / 2 + 4, 0, W / 2 - 4, H]];
  boxes.forEach(([id, x, y, w, h]) => {
    const i = k.img(id), ir = id === 'gemir', z = (a.z0 ?? 1) * ((a.z1 ?? 2.6) / (a.z0 ?? 1)) ** u * (1 + .012 * k.t), s = (one ? W : (tall ? W * .8 : Math.min(w, h))) / i.width * z, tx = x + w / 2, ty = one ? H * (tall ? .4 : .5) : tall ? H * (ir ? .575 : .275) : y + h * .5; // where the hole ends up
    const v = k.clamp((z - 1) / .7), sx = k.mix(x + w / 2 - .5 * i.width * s, tx - hx * i.width * s, v), sy = k.mix(y + h / 2 - .5 * i.height * s, ty - hy * i.height * s, v);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.imageSmoothingQuality = 'high'; if (!ir) c.filter = 'contrast(1.18) saturate(1.1)'; c.drawImage(i, sx, sy, i.width * s, i.height * s); c.filter = 'none';
    const r = i.width * s * .083, qx = sx + hx * i.width * s, qy = sy + hy * i.height * s, on = k.ease(k.t, a.ring ?? .5, (a.ring ?? .5) + .45); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 17; if (on > 0) { c.beginPath(); c.ellipse(qx, qy, r * 1.25, r * .72, 0, -1.6, -1.6 + k.tau * on); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.stroke(); }
    if (a.word) { const wa = k.on(a.word[1], .35); plate(k, a.word[0], qx, qy + r * .72 + (tall ? 85 : 70), tall ? 92 : 80, '#fff', wa); }
    c.restore(); const L = ir ? 'INFRARED' : 'VISIBLE LIGHT', size = tall ? 62 : 54; c.font = `850 ${size}px Archivo`; plate(k, L, tall ? W / 2 : x + w / 2, one ? H * (tall ? .165 : .12) : tall ? (ir ? y + 72 : H * .135) : H * .12, size, ir ? AMBER : '#fff');
  });
  const cr = boxes.map(([id]) => id === 'gemir' ? 'Infrared: International Gemini Observatory/NOIRLab/NSF/AURA, M.H. Wong (UC Berkeley) et al.' : 'Visible: NASA/ESA/NOIRLab/NSF/AURA/M.H. Wong and I. de Pater (UC Berkeley) et al.'), y0 = tall ? H * .765 : H * .925; k.shade('b', tall ? .55 : .7, tall ? .34 : .16);
  const L = tall ? cr.flatMap((s) => { const m = s.indexOf('/AURA') + (s.includes('AURA, ') ? 6 : 6); return [s.slice(0, m).trim(), s.slice(m).trim()]; }) : cr; L.push('Acknowledgments: M. Zamani · CC BY 4.0 · 11 January 2017'); L.forEach((s, i) => k.text(s, tall ? W * .05 : W * .05, y0 + i * 30, { size: 23, weight: 550, alpha: .92 }));
}
/** What the probe met: three decks were expected, only a thin one was there. */
export function met(k) {
  sky(k, .3); const { c, W, H } = k, go = Math.max(0, k.on('The probe met one', .8)), L = [['AMMONIA', .14, .16, .3, .35, '#fff4e2', 'pj25691'], ['AMMONIA + SULFUR', .42, .15, .55, .5, '#e9a765', 'nebc'], ['WATER', .68, .24, .7, .6, '#9fc6ea', 'pj25691']];
  L.forEach(([name, y, h, fx, fy, tint, id], i) => {
    if (i === 1) { const q = k.mix(h, .035, go); deck(k, id, H * (y + (h - q) / 2), H * q, fx, fy, 2, tint, 1); k.text(name, W * .06, H * (y + h / 2) - 70 * go, { size: 70, weight: 850 }); k.text('ONE THIN LAYER', W * .94, H * (y + h / 2) - 70 * go, { size: 64, weight: 850, align: 'right', color: AMBER, alpha: go }); return; }
    deck(k, id, H * y, H * h, fx, fy, 1.7, tint, 1 - go); if (go > 0) { c.save(); c.globalAlpha = .75 * go; for (const e of [y, y + h]) k.line([[0, H * e], [W, H * e]], '#fff', 4, 1, [24, 20]); c.restore(); }
    k.text(name, W * .06, H * (y + h / 2), { size: 70, weight: 850, alpha: 1 - .55 * go }); k.text('NOT THERE', W * .94, H * (y + h / 2), { size: 64, weight: 850, align: 'right', color: RED, alpha: go });
  }); tag(k);
}
