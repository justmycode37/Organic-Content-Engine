#!/usr/bin/env python3
"""skyfilm: renders a footage-first film or Short from an edit list (runs on the Colab machine).

  skyfilm.py check  <EP> <unit>                 timeline only: resolves every cue, prints problems
  skyfilm.py stills <EP> <unit> [shot numbers]  one frame per shot -> out/<unit>/stills-*.jpg
  skyfilm.py render <EP> <unit>                 shots (cached) + sound + film.mp4, preview.mp4, sheets, qa.json
  skyfilm.py frames <EP> <unit> t0 t1 [n]       n frames of the finished film between two times

EP = /content/mots/<slug> with src/ (docs folder), voice/<unit>/, assets/.  unit = film | short-a | ...
The edit list format is documented in README.md next to this file."""
import atexit, hashlib, json, math, os, re, shutil, subprocess, sys, time, difflib
from concurrent.futures import ProcessPoolExecutor, as_completed
from functools import lru_cache
from pathlib import Path
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
Image.MAX_IMAGE_PIXELS = None
cv2.setNumThreads(1)

VERSION = 10
FPS = 30
KEYS = set('n t f0 f1 dur at clip still globe compare draw color args in speed smooth reverse loop sound move ease tilt fit shake shakefall grade grades moves ins split wipe lon lat spin r pos sun rim stars text mark sfx fx fxlen credits nocredit note'.split())
HERE = Path(__file__).resolve().parent
FONT = os.environ.get('SKY_FONT', '/content/mots/_lib/fonts/Archivo.ttf')
LIB = Path(os.environ.get('SKY_LIB', '/content/mots/_lib'))


def run(*a, **k):
    return subprocess.run([str(x) for x in a], check=True, capture_output=True, **k).stdout


def probe(p, what='format=duration'):
    return run('ffprobe', '-v', 'error', '-show_entries', what, '-of', 'csv=p=0', p).decode().strip().split('\n')[0]


def signature(a, src):
    """What an asset was made from. fetch.py stores it; a different value means the file is out of date."""
    q = [a.get(k) for k in ('url', 'from', 'to', 'crop', 'max', 'kind', 'page_no', 'deinterlace', 'rotate')]
    if a['url'].startswith('src:'): p = Path(src) / a['url'][4:]; q.append(hashlib.sha1(p.read_bytes()).hexdigest() if p.exists() else 'missing')
    return hashlib.sha1(json.dumps(q).encode()).hexdigest()


# ------------------------------------------------------------------ timeline
def norm(w):
    return re.sub(r"[^a-z0-9]", '', w.lower().replace('é', 'e'))


def sections(md):
    return [(a, t.strip(), re.sub(r'\s+', ' ', b).strip()) for a, t, b in
            re.findall(r'^## (\w+) · ([^\n]+)\n+(.*?)(?=\n## |\Z)', md, re.M | re.S)]


def spoken(text, words):
    """Time every script word from the recorded take (words = [[w, start, end], ...])."""
    want = text.split()
    if len(want) == len(words):
        return [[w, float(s), float(e)] for w, (_, s, e) in zip(want, words)]
    a, b = [norm(w) for w in want], [norm(w[0]) for w in words]
    hit = {}
    for i, j, n in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(n): hit[i + k] = j + k
    out, known = [], sorted(hit)
    if not known: raise SystemExit('take does not match its text')
    for i, w in enumerate(want):
        if i in hit: _, s, e = words[hit[i]]
        else:
            lo = max((k for k in known if k < i), default=None); hi = min((k for k in known if k > i), default=None)
            t0 = words[hit[lo]][2] if lo is not None else 0; t1 = words[hit[hi]][1] if hi is not None else words[-1][2]
            n = (hi if hi is not None else len(want)) - (lo if lo is not None else -1) - 1
            k = i - (lo if lo is not None else -1) - 1
            s, e = t0 + (t1 - t0) * k / max(1, n), t0 + (t1 - t0) * (k + 1) / max(1, n)
        out.append([w, float(s), float(e)])
    return out


class Film:
    def __init__(self, ep, unit):
        self.ep, self.unit = Path(ep), unit
        self.root = Path(os.environ.get('SKY_SNAP') or ep)   # a render works on a frozen copy of src, voice, music and assets
        src = self.root / 'src'
        self.j = json.loads((src / f'{unit}.json').read_text())
        self.assets = json.loads((src / 'assets.json').read_text())
        self.short = self.j.get('format') == 'short'
        self.W, self.H = (1080, 1920) if self.short else (1920, 1080)
        self.accent = tuple(int(self.j.get('accent', '#ff5a4f').lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
        self.out = self.ep / 'out' / unit; self.out.mkdir(parents=True, exist_ok=True)
        self.problems = []
        self.timeline(sections((src / self.j.get('text', 'narration.md' if unit == 'film' else f'{unit}.md')).read_text()))
        self.resolve()

    def bad(self, s): self.problems.append(s)

    def timeline(self, secs):
        text = {a: (t, b) for a, t, b in secs}
        order = self.j.get('order') or [a for a, _, _ in secs]
        pauses, bites = self.j.get('pauses', {}), self.j.get('bites', {})
        t = float(self.j.get('lead', 0.12)); self.ch = {}; self.words = []
        for cid in order:
            pause = float(pauses.get(cid, 0.45))
            if cid in bites:
                b = bites[cid]; d = float(b['out']) - float(b['in'])
                self.ch[cid] = dict(start=t, dur=d, end=t + d + pause, title=b.get('title'), words=[], bite=b)
                if b.get('say'):
                    ws = b['say'].split(); self.words += [[w, t + d * i / len(ws), t + d * (i + 1) / len(ws), cid] for i, w in enumerate(ws)]
                t += d + pause; continue
            if cid not in text: raise SystemExit(f'chapter {cid} is not in the narration')
            title, body = text[cid]; v = self.root / 'voice' / self.unit / f'{cid}.mp3'
            wj = v.with_suffix('.words.json')
            if v.exists() and wj.exists():
                d = float(probe(v)); raw = json.loads(wj.read_text())
                raw = [[w['text'], w['start'], w['end']] for w in raw['words'] if w.get('type', 'word') == 'word'] if isinstance(raw, dict) else raw
                ws = spoken(body, raw); d = min(d, ws[-1][2] + 0.25)
            else:  # draft timing before the voice exists: about 165 words a minute
                n = body.split(); d = len(n) / 2.75; ws = [[w, i / 2.75, (i + 1) / 2.75] for i, w in enumerate(n)]
                self.bad(f'NO VOICE {cid} (draft timing)')
            self.ch[cid] = dict(start=t, dur=d, end=t + d + pause, title=title, words=ws, file=str(v) if v.exists() else None)
            self.words += [[w, t + s, t + e, cid] for w, s, e in ws]
            t += d + pause
        self.total = t + float(self.j.get('tail', 1.0 if self.short else 12.0))
        self.order = order

    def when(self, spec, after=-1.0, base=None):
        """'05' chapter start | '05:some words' | bare 'some words' (from `after` on) | '+1.2' (from base) ; optional '|-0.3' shift."""
        if isinstance(spec, (int, float)): return (base or 0) + spec
        spec, _, shift = str(spec).partition('|'); shift = float(shift or 0); spec = spec.strip()
        if re.fullmatch(r'[+-]?\d+\.\d+|\+\d+', spec): return (base or 0) + float(spec) + shift
        if spec == 'end': return self.ch[self.order[-1]]['start'] + self.ch[self.order[-1]]['dur'] + shift
        cid, sep, phrase = spec.partition(':')
        if cid in self.ch and not sep: return self.ch[cid]['start'] + shift
        if cid in self.ch: lo, hi = self.ch[cid]['start'] - .01, self.ch[cid]['end']
        else: phrase, lo, hi = spec, after - .05, 1e9; cid = None
        if m := re.fullmatch(r'\+(\d+(\.\d+)?)', phrase.strip()): return self.ch[cid]['start'] + float(m[1]) + shift
        toks = [norm(w) for w in phrase.split() if norm(w)]
        if not toks: self.bad(f'EMPTY CUE "{spec}"'); return None
        pool = [w for w in self.words if lo <= w[1] <= hi and norm(w[0])]
        for start in ([after - .05, lo] if cid else [lo]):
            for i, w in enumerate(pool):
                if w[1] >= start and [norm(x[0]) for x in pool[i:i + len(toks)]] == toks: return w[1] + shift
        self.bad(f'CUE NOT FOUND "{spec}"'); return None

    def resolve(self):
        shots, last = [], -1.0
        for n, s in enumerate(self.j['shots'], 1):
            s = dict(s); s['n'] = n
            t = 0.0 if n == 1 else self.when(s.get('at', '+3'), last, last)
            if t is None: t = last + 1
            if n > 1 and t <= last + 0.2: self.bad(f'shot {n} ("{s.get("at")}") starts at {t:.2f}, not after shot {n - 1} at {last:.2f}'); t = last + 0.5
            s['t'] = t; last = t; shots.append(s)
        for a, b in zip(shots, shots[1:] + [dict(t=self.total)]):
            a['f0'], a['f1'] = round(a['t'] * FPS), round(b['t'] * FPS); a['dur'] = (a['f1'] - a['f0']) / FPS
            if a['dur'] <= 0: self.bad(f'shot {a["n"]} starts after the end of the film'); a['f1'] = a['f0'] + 1; a['dur'] = 1 / FPS
            if odd := set(a) - KEYS: self.bad(f'shot {a["n"]}: unknown key {sorted(odd)}')
        # the credits need the film's end: a shot may start on "end"
        for s in shots:
            for k in ('text', 'mark', 'sfx'):
                items = s.get(k) or []
                if isinstance(items, (str, dict)): items = [items]
                items = [dict(n=i) if isinstance(i, str) and k == 'sfx' else dict(s=i) if isinstance(i, str) else dict(i) for i in items]
                for it in items:
                    a = self.when(it.get('at', 0.0), s['t'], s['t']); it['a'] = max(0.0, (a if a is not None else s['t']) - s['t'])
                    if it['a'] > s['dur'] and k != 'sfx': self.bad(f'shot {s["n"]}: {k} "{it.get("s", it.get("text", ""))}" cue lies after the shot')
                    if 'until' in it:
                        z = self.when(it['until'], s['t'], s['t']); it['z'] = (z - s['t']) if z is not None else s['dur']
                    else: it['z'] = s['dur'] + 1
                s[k] = items
            ids = [x for x in (s.get('clip'), s.get('still'), s.get('globe'), *(s.get('compare') or [])) if x]
            for i in ids:
                if i not in self.assets: self.bad(f'shot {s["n"]}: asset "{i}" is not in assets.json')
                elif not self.asset(i): self.bad(f'shot {s["n"]}: asset "{i}" has not been fetched')
                else: self.fresh(i)
            if not ids and not s.get('draw') and not s.get('credits') and 'color' not in s: self.bad(f'shot {s["n"]} shows nothing')
            s['ids'] = ids; s['cred'] = ids + [i for i in ([s['stars']] if s.get('stars') else []) + self.drawn(s) if i in self.assets]
            for i in s['cred'][len(ids):]: self.fresh(i)
            if s.get('compare') and not s.get('split'): w = self.when(s.get('wipe', '+1.0'), s['t'], s['t']); s['_wipe'] = (w if w is not None else s['t'] + 1) - s['t']
            for x in s['sfx']:
                if not self.effect(x['n']): self.bad(f'shot {s["n"]}: no sound effect "{x["n"]}"')
                if x['a'] > s['dur'] + .3: self.bad(f'shot {s["n"]}: sound effect "{x["n"]}" lands {x["a"] - s["dur"]:.1f} s after its shot (the cue words come later, or were said before the shot began)')
        for a, b in zip(shots, shots[1:]):
            a['_next'] = b.get('fx', 'cut') if b.get('fx') == 'dip' else None; a['_tail'] = float(b.get('fxlen', FXLEN.get(b.get('fx'), 0))) if b.get('fx') in ('dissolve', 'whip', 'zoom', 'mosaic') else 0
        if not self.short and not any(s.get('credits') for s in shots): self.bad('no end credits: the last shot needs "credits": true')
        self.music = []
        for m in self.j.get('music') or []:
            t = self.when(m.get('at', 0.0), -1, 0); z = self.when(m['until'], t or 0, t or 0) if m.get('until') else None; self.music.append(dict(m, t0=max(0, t or 0), t1=z))
            if not self.tune(m['file']): self.bad(f'NO MUSIC {m["file"]}')
        for i in {b['clip'] for b in self.j.get('bites', {}).values()}:
            if i not in self.assets: self.bad(f'bite: asset "{i}" is not in assets.json')
        self.shots = shots
        self.nframes = shots[-1]['f1']

    def fresh(self, i):
        m = self.ep / 'raw' / f'{i}.sig'
        if not m.exists() or m.read_text() != signature(self.assets[i], self.root / 'src'): self.bad(f'asset "{i}" changed in assets.json: run sky fetch')

    def drawn(self, s):
        """Pictures a drawing uses (k.img / k.pic / k.disc in its function, or args.images)."""
        if not s.get('draw'): return []
        js = self.root / 'src' / 'diagrams.js'; m = re.search(r'export function ' + re.escape(s['draw']) + r'\b.*?(?=\nexport |\Z)', js.read_text() if js.exists() else '', re.S)
        if not m: self.bad(f'shot {s["n"]}: diagrams.js has no "{s["draw"]}"'); return []
        return list(dict.fromkeys(re.findall(r'\b(?:img|pic|disc)\(\s*[\'"]([\w-]+)[\'"]', m[0]) + list(s.get('args', {}).get('images', []))))

    def drawing(self, s):
        """Job and file of a drawn shot; the file name says everything it depends on."""
        ws = [[w, round(a - s['t'], 2)] for w, a, e, c in self.words if s['t'] - .2 <= a <= s['t'] + s['dur'] + .2]
        q = dict(name=s['draw'], images=self.drawn(s), args=s.get('args', {}), dur=round(s['dur'] + 1.0, 3), W=self.W, H=self.H, fps=FPS, words=ws, accent='#%02x%02x%02x' % self.accent)
        pics = [[p.name, p.stat().st_size, int(p.stat().st_mtime)] for i in self.drawn(s) if (p := self.asset(i))]
        h = hashlib.sha1((json.dumps([q, pics], sort_keys=True) + (self.root / 'src' / 'diagrams.js').read_text() + ''.join((HERE / x).read_text() for x in ('draw.mjs', 'kit.js'))).encode()).hexdigest()[:20]
        return q, self.ep / 'draw' / self.unit / f'{h}.mp4'

    def effect(self, n): return next((q for q in (LIB / 'sfx' / f'{n}.mp3', self.root / 'assets' / f'{n}.mp3') if q.exists()), None)

    def tune(self, n): return next((q for q in (self.root / 'music' / f'{n}.mp3', LIB / 'music' / f'{n}.mp3') if q.exists()), None)

    def asset(self, i):
        for e in ('.mp4', '.jpg', '.png'):
            p = self.root / 'assets' / (i + e)
            if p.exists(): return p


# ------------------------------------------------------------------ picture
RAMPS = {  # near-black -> colour -> light, for greyscale mission images ("tint")
    'plum': ['#07060f', '#3a1f4e', '#b4506a', '#ffd9b8'], 'ember': ['#080405', '#5a160f', '#e0602a', '#ffe9b0'],
    'ice': ['#03070f', '#123a63', '#4fa9d8', '#effbff'], 'mars': ['#0a0504', '#5b2413', '#c8713c', '#ffe3c2'],
    'gold': ['#070503', '#4b3110', '#d19a3a', '#fff3cf'], 'steel': ['#05070b', '#26364a', '#8fa6bb', '#f7fbff'],
    'violet': ['#06040f', '#2c2070', '#8a63e0', '#f3e3ff'], 'teal': ['#02090b', '#0c4650', '#3cbcae', '#effff2']}


@lru_cache(64)
def curve(key):
    g = json.loads(key); x = np.arange(256) / 255.0
    ex, co, li, ga = g.get('exposure', 0), g.get('contrast', 1.08), g.get('lift', 0), g.get('gamma', 1)
    y = np.clip(x * 2 ** ex, 0, 1.6); y = 1 - np.exp(-y * 2.2) if g.get('soft') else y
    y = np.clip(y, 0, 1) ** (1 / ga); p = g.get('pivot', 0.42)
    y = np.clip(p + (y - p) * co, 0, 1) if co < 1 else np.where(y < p, p * (y / p) ** co, 1 - (1 - p) * ((1 - y) / (1 - p)) ** co)
    y = np.clip(y - g.get('black', 0.0), 0, 1) / (1 - g.get('black', 0.0)); y = li + (1 - li) * y
    te = g.get('temp', 0)
    lut = np.stack([y ** (1 + te * .25), y, y ** (1 - te * .25)], -1)  # BGR: + is warmer
    return (np.clip(lut, 0, 1) * 255).round().astype(np.uint8)


@lru_cache(16)
def ramp(name):
    c = [[int(h[i:i + 2], 16) for i in (5, 3, 1)] for h in (RAMPS[name] if name in RAMPS else name.split(','))]
    x = np.linspace(0, 1, len(c)); v = np.arange(256) / 255
    return np.stack([np.interp(v, x, [q[k] for q in c]) for k in range(3)], -1).round().astype(np.uint8)


def grade(img, g):
    if g is False or g == 'none': return img
    g = dict(g or {}); tint = g.pop('tint', None); sat = g.pop('sat', 1.18)
    img = cv2.LUT(img, curve(json.dumps(g, sort_keys=True))[None])
    if tint:
        y = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY); return cv2.LUT(cv2.merge([y] * 3), ramp(tint)[None])
    if sat != 1:
        w = np.array([.11, .59, .30]); m = np.outer(np.ones(3), w) * (1 - sat) + np.eye(3) * sat
        img = cv2.transform(img, m)
    return img


def eased(u, kind):
    if u > 1: return 1 + (u - 1) * {'linear': 1, 'out': 0, 'in': 2.2}.get(kind, .45)   # keeps drifting under the next shot's transition
    u = max(0, u)
    if kind == 'linear': return u
    if kind == 'out': return 1 - (1 - u) ** 2.4
    if kind == 'in': return u ** 2.2
    return u * u * (3 - 2 * u) * .55 + u * .45  # soft start and end, never standing still


def camera(s, u):
    m = s.get('move') or [[.5, .5, 1.03], [.5, .5, 1.12]]
    if not isinstance(m[0], (list, tuple)): m = [m, [m[0], m[1], m[2] * 1.07]]
    e = eased(u, s.get('ease', 'soft')); p = e * (len(m) - 1); i = min(len(m) - 2, int(p)); f = p - i
    a, b = m[i], m[i + 1]; z = a[2] * (b[2] / a[2]) ** f
    k = f if abs(a[2] - b[2]) < 1e-3 else (1 / a[2] - 1 / z) / (1 / a[2] - 1 / b[2])  # keeps the focus path straight while zooming
    return a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, z, (s.get('tilt') or [0, 0])[0] * (1 - e) + (s.get('tilt') or [0, 0])[1] * e


def matrix(s, u, iw, ih, W, H, t=0):
    cx, cy, z, rot = camera(s, u); r = math.radians(rot)
    cover = max(W / iw, H / ih) if s.get('fit') != 'contain' else min(W / iw, H / ih)
    k = cover * z * (abs(math.cos(r)) + abs(math.sin(r)) * (W / H if W > H else H / W))
    hw, hh = W / 2 / k / iw, H / 2 / k / ih
    if s.get('fit') != 'contain':
        cx = min(max(cx, hw), 1 - hw) if hw < .5 else .5; cy = min(max(cy, hh), 1 - hh) if hh < .5 else .5
    c, n = k * math.cos(r), k * math.sin(r); dx = dy = 0
    if s.get('shake'):
        q = s['shake'] * math.exp(-t * s.get('shakefall', 1.2)); dx, dy = q * math.sin(t * 61), q * math.sin(t * 53 + 1)
    return np.array([[c, -n, W / 2 - c * cx * iw + n * cy * ih + dx], [n, c, H / 2 - n * cx * iw - c * cy * ih + dy]]), k


class Still:
    def __init__(self, f, s, i):
        img = cv2.imread(str(f.asset(i)), cv2.IMREAD_COLOR)
        self.levels = [grade(img, s.get('grade'))]; self.s = s; self.f = f
        while min(self.levels[-1].shape[:2]) > 700: a = self.levels[-1]; self.levels.append(cv2.resize(a, (a.shape[1] // 2, a.shape[0] // 2), interpolation=cv2.INTER_AREA))
        self.size = img.shape[1], img.shape[0]

    def __call__(self, t):
        f, s = self.f, self.s; iw, ih = self.size; M, k = matrix(s, t / max(.1, s['dur']), iw, ih, f.W, f.H, t); self.M = M; self.k = k
        n = 0
        while n + 1 < len(self.levels) and k * 2 ** (n + 1) <= 1.0: n += 1
        a = self.levels[n]; q = np.array([[iw / a.shape[1], 0, 0], [0, ih / a.shape[0], 0], [0, 0, 1]])
        out = cv2.warpAffine(a, M @ q, (f.W, f.H), flags=cv2.INTER_CUBIC if k * 2 ** n > .75 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT if s.get('fit') == 'contain' else cv2.BORDER_REPLICATE)
        return backdrop(out, self.levels[-1], M, iw, ih, f) if s.get('fit') == 'contain' else out


def backdrop(out, small, M, iw, ih, f):
    """A whole picture over a dark blurred copy of itself."""
    b = cv2.resize(small, (96, 96 * f.H // f.W)); b = cv2.GaussianBlur(b, (0, 0), 7); b = (cv2.resize(b, (f.W, f.H), interpolation=cv2.INTER_CUBIC) * .42).astype(np.uint8)
    m = cv2.warpAffine(np.full((max(2, ih // 8), max(2, iw // 8)), 255, np.uint8), M @ np.diag([8, 8, 1.]), (f.W, f.H))
    m = cv2.GaussianBlur(m, (0, 0), 1.2)[..., None] / 255.0
    return (out * m + b * (1 - m)).astype(np.uint8)


class Clip:
    def __init__(self, f, s, i, path=None):
        self.p = path or f.asset(i); self.s, self.f = s, f
        w, h = [int(x) for x in probe(self.p, 'stream=width,height').split(',')[:2]]; self.size = w, h
        sp = float(s.get('speed', 1)); vf = f'setpts=(PTS-STARTPTS)/{sp}'
        vf += f',minterpolate=fps={FPS}:mi_mode=blend' if s.get('smooth') else f',fps={FPS}'
        if s.get('reverse'): vf = 'reverse,' + vf
        self.cmd = ['ffmpeg', '-v', 'error', '-threads', '2', '-ss', str(s.get('in', 0)), *(['-t', str((s['dur'] + s.get('_tail', 0) + .04) * sp)] if s.get('reverse') else []), *(['-stream_loop', '-1'] if s.get('loop') else []), '-i', str(self.p), '-an', '-sn',
                    '-vf', vf + ',scale=in_color_matrix=bt709:in_range=tv:out_range=pc', '-pix_fmt', 'bgr24', '-f', 'rawvideo', '-']
        self.proc = None; self.i = -1; self.cur = None; self.ran_out = None; self.cached = None

    def read(self, n):
        if self.proc is None or n < self.i: self.close(); self.proc = subprocess.Popen(self.cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=10 ** 7); self.i = -1
        w, h = self.size
        while self.i < n:
            b = self.proc.stdout.read(w * h * 3)
            if len(b) < w * h * 3:
                if self.ran_out is None: self.ran_out = (self.i + 1) / FPS
                break
            self.cur = np.frombuffer(b, np.uint8).reshape(h, w, 3); self.i += 1; self.cached = None
        self.i = max(self.i, n) if self.ran_out is not None else self.i
        if self.cur is None: raise SystemExit(f'{self.p.name}: no picture at {self.s.get("in", 0)} s')
        if self.cached is None: self.cached = grade(self.cur, self.s.get('grade', 'none' if self.s.get('draw') else None))
        return self.cached

    def __call__(self, t):
        f, s = self.f, self.s; a = self.read(int(round(t * FPS))); iw, ih = self.size
        if s.get('draw'): self.M, self.k = np.eye(3)[:2], 1; return a if (iw, ih) == (f.W, f.H) else cv2.resize(a, (f.W, f.H))
        s = s if s.get('move') else dict(s, move=[[.5, .5, 1], [.5, .5, 1]])
        M, k = matrix(s, t / max(.1, s['dur']), iw, ih, f.W, f.H, t); self.M, self.k = M, k
        out = cv2.warpAffine(a, M, (f.W, f.H), flags=cv2.INTER_CUBIC if k > .75 else cv2.INTER_AREA if k < .5 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT if s.get('fit') == 'contain' else cv2.BORDER_REPLICATE)
        return backdrop(out, cv2.resize(a, (192, 108)), M, iw, ih, f) if s.get('fit') == 'contain' else out

    def close(self):
        if self.proc: self.proc.kill(); self.proc.stdout.close(); self.proc.wait(); self.proc = None


class Globe:
    """A real cylindrical map wrapped on a lit sphere. globe: id, lon, lat, spin (deg/s), r (radius / frame height), pos, sun [lon, lat] relative to the viewer, rim colour."""
    def __init__(self, f, s, i):
        self.map = grade(cv2.imread(str(f.asset(i))), s.get('grade')); self.f, self.s = f, s; self.k = 1; self.M = np.eye(3)[:2]
        rng = np.random.default_rng(5); b = np.zeros((f.H, f.W, 3), np.uint8); n = 900
        for x, y, v in zip(rng.integers(0, f.W, n), rng.integers(0, f.H, n), rng.random(n) ** 5): b[y, x] = 60 + 190 * v; 
        self.bg = cv2.GaussianBlur(b, (0, 0), .7)
        if s.get('stars') and f.asset(s['stars']): self.bg = Still(f, dict(dur=9, move=[[.5, .5, 1.02], [.5, .5, 1.02]]), s['stars'])(0)

    def __call__(self, t):
        f, s = self.f, self.s; u = t / max(.1, s['dur']); r0 = s.get('r', .42); r0 = r0 if isinstance(r0, list) else [r0, r0 * 1.06]
        R = (r0[0] * (r0[1] / r0[0]) ** eased(u, 'soft')) * f.H; cx, cy = (s.get('pos') or [.5, .5]); cx, cy = cx * f.W, cy * f.H
        y, x = np.mgrid[0:f.H, 0:f.W].astype(np.float32); x = (x - cx) / R; y = (cy - y) / R; q = x * x + y * y; ins = q < 1.0
        z = np.sqrt(np.clip(1 - q, 0, 1)); la = math.radians(s.get('lat', 0)); lo = math.radians(s.get('lon', 0) + s.get('spin', 6) * t)
        Y = y * math.cos(la) + z * math.sin(la); Z = z * math.cos(la) - y * math.sin(la)
        lat = np.arcsin(np.clip(Y, -1, 1)); lon = np.arctan2(x, Z) + lo; mh, mw = self.map.shape[:2]
        mx = ((lon / (2 * math.pi) + .5) % 1) * (mw - 1); my = (.5 - lat / math.pi) * (mh - 1)
        tex = cv2.remap(self.map, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        a, b = [math.radians(v) for v in s.get('sun', [-50, 18])]; L = np.array([math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)])
        d = np.clip(x * L[0] + y * L[1] + z * L[2], 0, 1) ** .75; e = np.clip((1 - np.sqrt(q)) * R / 1.5, 0, 1)[..., None]
        out = self.bg.astype(np.float32) * (1 - e) + tex * (d * 1.12 + .015)[..., None] * e
        if s.get('rim'):
            c = [int(s['rim'].lstrip('#')[i:i + 2], 16) for i in (4, 2, 0)]; g = np.exp(-np.abs(np.sqrt(q) - 1) * 26) * np.clip(.35 + x * L[0] + y * L[1], 0, 1)
            out += g[..., None] * np.array(c, np.float32) * .55
        return np.clip(out, 0, 255).astype(np.uint8)


class Compare:
    """compare: [left, right]; the second picture wipes over the first (wipe: cue) or both stand side by side (split: true)."""
    def __init__(self, f, s, ids):
        self.f, self.s = f, s; self.split = s.get('split'); g = s.get('grades') or [s.get('grade')] * 2; mv = s.get('moves') or [s.get('move')] * 2
        self.w = s.get('_wipe', 0)
        class V: pass
        v = V(); v.W, v.H, v.asset = (f.W // 2 if self.split and not f.short else f.W), (f.H // 2 if self.split and f.short else f.H), f.asset
        self.v = v; self.src = [(Still if str(f.asset(i)).endswith('jpg') else Clip)(v, dict(s, grade=g[k], move=mv[k], **{'in': (s.get('ins') or [0, 0])[k]}), i) for k, i in enumerate(ids)]
        self.k = 1; self.M = np.eye(3)[:2]

    def __call__(self, t):
        a, b = [q(t) for q in self.src]; self.k = max(q.k for q in self.src); self.M = self.src[1].M; f = self.f
        if self.split:
            o = np.concatenate([a, b], 0 if f.short else 1)
            if f.short: o[f.H // 2 - 2:f.H // 2 + 2] = 255
            else: o[:, f.W // 2 - 2:f.W // 2 + 2] = 255
            return o
        x = int(eased((t - self.w) / .9, 'soft') * f.W) if t > self.w else 0
        o = a.copy(); o[:, :x] = b[:, :x]
        if 0 < x < f.W: o[:, max(0, x - 3):x + 3] = 255
        return o


def source(f, s):
    if s.get('compare'): return Compare(f, s, s['compare'])
    if s.get('draw'): return Clip(f, s, None, f.drawing(s)[1])
    if s.get('clip'): return Clip(f, s, s['clip'])
    if s.get('still'): return Still(f, s, s['still'])
    if s.get('globe'): return Globe(f, s, s['globe'])
    c = s.get('color', '#05060c').lstrip('#'); a = np.full((f.H, f.W, 3), [int(c[i:i + 2], 16) for i in (4, 2, 0)], np.uint8)
    q = lambda t: a
    return q


# ------------------------------------------------------------------ overlays
@lru_cache(64)
def font(size, weight=700, width=100):
    f = ImageFont.truetype(FONT, size); f.set_variation_by_axes([weight, width]) if len(f.get_variation_axes()) > 1 else None
    return f


def lettering(txt, size, weight, width, fill, pad=46, shadow=.75, stroke=0):
    ft = font(size, weight, width); lines = txt.split('\n'); lh = int(size * 1.08)
    w = int(max(ft.getlength(l) for l in lines)) + 2 * pad; h = lh * len(lines) + 2 * pad
    m = Image.new('L', (w, h)); d = ImageDraw.Draw(m)
    for i, l in enumerate(lines): d.text((pad, pad + i * lh + int(size * .82)), l, font=ft, fill=255, anchor='ls', stroke_width=stroke)
    sh = np.asarray(m.filter(ImageFilter.GaussianBlur(size * .22 + 3)), np.float32) / 255; sh2 = np.asarray(m.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
    a = Image.new('L', (w, h)); d = ImageDraw.Draw(a)
    for i, l in enumerate(lines): d.text((pad, pad + i * lh + int(size * .82)), l, font=ft, fill=255, anchor='ls')
    a = np.asarray(a, np.float32) / 255; s = np.clip(sh * 1.7 * shadow + sh2 * .55 * shadow, 0, .86) if not stroke else np.asarray(m, np.float32) / 255
    al = a + s * (1 - a); rgb = np.array(fill[::-1], np.float32) * (a / np.maximum(al, 1e-4))[..., None]
    return rgb, al, pad


def paste(img, L, x, y, alpha):
    rgb, al, _ = L; h, w = al.shape; x, y = int(round(x)), int(round(y))
    x0, y0, x1, y1 = max(0, x), max(0, y), min(img.shape[1], x + w), min(img.shape[0], y + h)
    if x1 <= x0 or y1 <= y0 or alpha <= .003: return
    a = al[y0 - y:y1 - y, x0 - x:x1 - x, None] * alpha; r = rgb[y0 - y:y1 - y, x0 - x:x1 - x]
    img[y0:y1, x0:x1] = (img[y0:y1, x0:x1] * (1 - a) + r * a + .5).astype(np.uint8)


SIZES = {'s': (34, 600, 100), 'm': (50, 700, 100), 'l': (84, 800, 96), 'xl': (150, 850, 88), 'num': (190, 850, 80)}


class Overlay:
    def __init__(self, f, s):
        self.f, self.s = f, s; self.items = []; k = 1.0 if not f.short else .92
        for it in s['text']:
            size, wt, wd = SIZES[it.get('size', 'm')]; size = int(size * k); col = it.get('color'); col = f.accent if col == 'accent' else tuple(int(col.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) if col else (255, 255, 255)
            txt = it.get('s', '')
            if 'count' not in it:
                while max(font(size, wt, wd).getlength(l) for l in txt.split('\n')) > f.W * .88 and size > 24: size -= 2
                it['L'] = lettering(txt, size, wt, wd, col)
            it['font'] = (size, wt, wd, col); self.items.append(it)
        self.credit = None
        ids = s['cred']; A = [f.assets.get(i, {}) for i in ids]
        if A and not s.get('nocredit'):
            tag = "Artist's impression · " if any(a.get('art') for a in A) else 'Simulation · ' if any(a.get('sim') for a in A) else 'Real map on a globe · ' if s.get('globe') else 'Re-creation · ' if any(a.get('recreation') for a in A) else ''
            first = s.get('_first'); cr = ' / '.join(dict.fromkeys(a.get('credit', '') for a in A if a.get('credit')))
            if (tag or first) and (tag or cr): self.credit = lettering((tag + cr).strip(' ·'), 24 if not f.short else 25, 500, 100, (225, 228, 235), pad=30, shadow=.8)

    def draw(self, img, t, M, size):
        f, s = self.f, self.s
        for m in s['mark']: self.mark(img, m, t, M, size)
        for it in self.items:
            a = 1.0 if s['n'] == 1 and it['a'] < .05 else min(1, max(0, (t - it['a']) / .32)); z = min(1, max(0, (it['z'] - t) / .22)); a = 1 - (1 - a) ** 3
            if a * z <= 0: continue
            if 'count' in it:
                c = it['count']; u = min(1, max(0, (t - it['a']) / c.get('dur', 1.2))); u = 1 - (1 - u) ** 3; v = c['from'] + (c['to'] - c['from']) * u
                L = lettering(it.get('s', '{}').replace('{}', format(v, c.get('fmt', ',.0f'))), *it['font'])
            else: L = it['L']
            w, h, p = L[1].shape[1], L[1].shape[0], L[2]; mx, my = (96, 84) if not f.short else (54, 0)
            pos = it.get('pos', 'bl')
            if isinstance(pos, (list, tuple)): x, y = pos[0] * f.W - w / 2, pos[1] * f.H - h / 2
            else:
                x = mx - p if 'l' in pos else f.W - mx - w + p if 'r' in pos else (f.W - w) / 2
                top, bot = (my, f.H - my) if not f.short else (250, 1130)
                y = top - p if 't' in pos else bot - h + p - (34 if self.credit and not f.short else 0) if 'b' in pos else (f.H - h) / 2
            paste(img, L, x, y + 16 * (1 - a), a * z)
        if self.credit:
            a = min(1, max(0, t / .4)) * .8; h = self.credit[1].shape[0]
            paste(img, self.credit, (96 if not f.short else 54) - 30, f.H - (52 if not f.short else 700) - h + 30, a)

    def mark(self, img, m, t, M, size):
        """ring | box | arrow | dot at image fractions x, y (r = fraction of the picture width); follows the camera."""
        a = min(1, max(0, (t - m['a']) / .45)); z = min(1, max(0, (m['z'] - t) / .2))
        if a * z <= 0: return
        iw, ih = size; p = M @ np.array([m['x'] * iw, m['y'] * ih, 1]); k = math.hypot(M[0, 0], M[1, 0]); r = max(14, m.get('r', .04) * iw * k)
        e = 1 - (1 - a) ** 3; c = tuple(int(v) for v in (self.f.accent if m.get('color', 'accent') == 'accent' else (255, 255, 255))[::-1]); o = img.copy(); q = 16
        P = lambda x, y: (int(x * q), int(y * q)); kind = m.get('kind', 'ring')
        for col, wdt in (((8, 6, 10), 10), (c, 5)):
            if kind == 'ring': cv2.ellipse(o, P(*p), P(r, r), -90, 0, 360 * e, col, wdt, cv2.LINE_AA, 4)
            elif kind == 'dot': cv2.circle(o, P(*p), int(9 * q * e), col, -1 if col == c else wdt, cv2.LINE_AA, 4)
            elif kind == 'box': cv2.rectangle(o, P(p[0] - r * e, p[1] - r * e * m.get('aspect', 1)), P(p[0] + r * e, p[1] + r * e * m.get('aspect', 1)), col, wdt, cv2.LINE_AA, 4)
            elif kind == 'arrow':
                an = math.radians(m.get('from', 135)); d = np.array([math.cos(an), -math.sin(an)]); tip = p[:2] + d * (r + 6); tail = p[:2] + d * (r + 6 + 190 * e)
                cv2.line(o, P(*tail), P(*(tip + d * 14)), col, wdt + 3, cv2.LINE_AA, 4); n = np.array([-d[1], d[0]])
                cv2.fillPoly(o, [np.array([P(*tip), P(*(tip + d * 40 + n * 21)), P(*(tip + d * 40 - n * 21))])], col, cv2.LINE_AA, 4) if col == c else None
        img[:] = cv2.addWeighted(o, z, img, 1 - z, 0) if z < 1 else o
        if m.get('text'):
            if 'L' not in m: m['L'] = lettering(m['text'], 40, 700, 100, (255, 255, 255))
            L = m['L']; h, w = L[1].shape; side = m.get('side', 'r')
            if kind == 'arrow': an = math.radians(m.get('from', 135)); x, y = p[0] + math.cos(an) * (r + 250) - w / 2, p[1] - math.sin(an) * (r + 240) - h / 2
            else: x, y = {'r': (p[0] + r - 24, p[1] - h / 2), 'l': (p[0] - r - w + 24, p[1] - h / 2), 't': (p[0] - w / 2, p[1] - r - h + 26), 'b': (p[0] - w / 2, p[1] + r - 26)}[side]
            x = min(max(x, 10), self.f.W - w - 10); y = min(max(y, 10), self.f.H - h - 10); paste(img, L, x, y, e * z)


class Captions:
    """Shorts only: two or three words at a time, the spoken word in the accent colour."""
    def __init__(self, f):
        self.f = f; g, self.groups = [], []
        for i, w in enumerate(f.words):
            nxt = f.words[i + 1] if i + 1 < len(f.words) else None; g.append(w)
            if nxt is None or len(g) >= 3 or len(' '.join(x[0] for x in g + [nxt])) > 17 or re.search(r'[.!?,:;]$', w[0]) or nxt[1] - w[2] > .35: self.groups.append(g); g = []
        self.cache = {}

    def draw(self, img, T):
        f = self.f
        for i, g in enumerate(self.groups):
            end = min(g[-1][2] + .35, self.groups[i + 1][0][1] - .04) if i + 1 < len(self.groups) else g[-1][2] + .4
            if not g[0][1] - .04 <= T < end: continue
            cur = max([k for k, w in enumerate(g) if w[1] - .04 <= T], default=0); key = i, cur
            if key not in self.cache:
                size = 82; ws = [w[0].strip('"“”').rstrip(',;:.') for w in g]
                while font(size, 850, 90).getlength(' '.join(ws)) > f.W * .86: size -= 2
                ft = font(size, 850, 90); im = Image.new('RGBA', (f.W, size * 2)); d = ImageDraw.Draw(im); x = (f.W - ft.getlength(' '.join(ws))) / 2
                for k, w in enumerate(ws):
                    d.text((x, size * 1.35), w, font=ft, anchor='ls', fill=(*(f.accent if k == cur else (255, 255, 255)), 255), stroke_width=9, stroke_fill=(6, 6, 12, 255)); x += ft.getlength(w + ' ')
                a = np.asarray(im, np.float32); self.cache = {key: (a[..., 2::-1], a[..., 3] / 255, 0)}
            pop = 1 - (1 - min(1, (T - g[0][1] + .04) / .12)) ** 2; y = f.j.get('caption_y', .665) * f.H
            paste(img, self.cache[key], 0, y + 14 * (1 - pop), pop)


@lru_cache(2)
def finish(W, H):
    y, x = np.mgrid[0:H, 0:W]; d = np.hypot((x / W - .5) * 1.05, (y / H - .5) * .95); v = 1 - .26 * np.clip((d - .36) / .36, 0, 1) ** 2
    rng = np.random.default_rng(3); g = cv2.GaussianBlur(rng.normal(0, 1, (H + 64, W + 64)).astype(np.float32), (0, 0), .6); g = np.clip(128 + g / g.std() * 1.5, 0, 255).astype(np.uint8)
    return cv2.merge([(v * 255).astype(np.uint8)] * 3), cv2.merge([g] * 3)


FXLEN = dict(dissolve=.6, flash=.3, whip=.34, zoom=.36, dip=.5, mosaic=.9)


def credits_roll(f, img, t, dur):
    if not hasattr(f, 'roll'):
        rows = f.j.get('credits') or []; seen = {}
        for s in f.shots:
            for i in s['cred']: a = f.assets[i]; seen.setdefault(a.get('credit', ''), a.get('license', ''))
        for i in [b['clip'] for b in f.j.get('bites', {}).values()] + [x['n'] for s in f.shots for x in s['sfx']]:
            if i in f.assets: seen.setdefault(f.assets[i].get('credit', ''), f.assets[i].get('license', ''))
        f.roll = [lettering(r, 34 if k else 48, 500 if k else 750, 100, (235, 236, 242)) for k, r in enumerate(rows)]
        cr = [f'{c}' + (f' ({l})' if l and l != 'PD' else '') for c, l in seen.items() if c]; line, lines = '', []
        for c in cr:
            if font(23, 450, 100).getlength(line + ' · ' + c) > f.W * .8: lines.append(line); line = c
            else: line = (line + ' · ' + c).strip(' ·')
        f.src = lettering('Pictures and footage\n' + '\n'.join(lines + [line]), 23, 450, 100, (190, 194, 206))
    img[:] = (img * (1 - .62 * min(1, t / .8))).astype(np.uint8); a = min(1, max(0, t - .3) / .7); y = f.H * .16
    for L in f.roll: paste(img, L, 160 - L[2], y, a); y += L[1].shape[0] - 2 * L[2] + 18
    paste(img, f.src, 160 - 46, f.H - f.src[1].shape[0] - 30, a)


def frame_of(src, s, f):
    size = getattr(src, 'size', (f.W, f.H)); return getattr(src, 'M', np.eye(3)[:2]), getattr(getattr(src, 'src', [None, None])[1], 'size', size) if s.get('compare') else size


def compose(f, shots, i, srcs, over, caps, t):
    """Finished picture of shot i at its local time t."""
    s = shots[i]; img = srcs[i](t); vig, gr = finish(f.W, f.H)
    shaded = lambda a, x: a if x.get('draw') else cv2.multiply(a, vig, scale=1 / 255)
    img = shaded(img, s)
    if img.flags.writeable is False or img is getattr(srcs[i], 'cached', None): img = img.copy()
    fx = s.get('fx', 'cut'); d = float(s.get('fxlen', FXLEN.get(fx, 0)))
    if fx != 'cut' and t < d and i:
        u = t / d; e = u * u * (3 - 2 * u); W, H = f.W, f.H
        if fx == 'flash': img = cv2.addWeighted(img, 1, np.full_like(img, 255), (1 - u) ** 2 * .85, 0)
        elif fx == 'dip': img = (img * max(0, (u - .15) / .85)).astype(np.uint8)
        else:
            q = shots[i - 1]; p = shaded(srcs[i - 1](q['dur'] + t), q).copy()
            if i - 1 in over: over[i - 1].draw(p, q['dur'] + t, *frame_of(srcs[i - 1], q, f))
            if fx == 'dissolve': img = cv2.addWeighted(img, e, p, 1 - e, 0)
            elif fx == 'whip':
                x = int(W * e); a = np.concatenate([p, img], 1)[:, x:x + W]; b = max(3, int(260 * math.sin(math.pi * u)) | 1); img = cv2.blur(a, (b, 1))
            elif fx == 'zoom':
                def z(a, k): return cv2.warpAffine(a, np.array([[k, 0, W / 2 * (1 - k)], [0, k, H / 2 * (1 - k)]]), (W, H), borderMode=cv2.BORDER_REFLECT)
                a = z(p, 1 + 1.6 * e ** 2) if u < .5 else z(img, 1.0 + .5 * (1 - e) ** 2); b = math.sin(math.pi * u)
                img = np.mean([z(a, 1 + .035 * b * q) for q in range(6)], 0).astype(np.uint8)
            elif fx == 'mosaic':
                n = 20 if W > H else 12; q = W / n; rows = math.ceil(H / q); r = np.random.default_rng(7).random((rows, n)).astype(np.float32)
                m = cv2.resize(r, (n * 64, rows * 64), interpolation=cv2.INTER_NEAREST); m = cv2.resize(m, (W, int(rows * q)), interpolation=cv2.INTER_NEAREST)[:H]; m = m < e * 1.02; o = p; o[m] = img[m]; img = o
    if s.get('_next') == 'dip' and s['dur'] - t < .28: img = (img * max(0, (s['dur'] - t) / .28)).astype(np.uint8)
    img = np.ascontiguousarray(img)
    if s.get('credits'): credits_roll(f, img, t, s['dur'])
    over[i].draw(img, t, *frame_of(srcs[i], s, f))
    n = int(round(t * FPS)); rx, ry = (n * 37) % 64, (n * 23) % 64
    img = cv2.addWeighted(img, 1, gr[ry:ry + f.H, rx:rx + f.W], 1, -128)
    if caps: caps.draw(img, s['t'] + t)
    if i == len(shots) - 1 and not f.short and s['dur'] - t < .8: img = (img * max(0, (s['dur'] - t) / .8)).astype(np.uint8)
    return img


def prepare(f):
    seen = set()
    for s in f.shots: s['_first'] = any(i not in seen for i in s['cred']); seen.update(s['cred'])


def key(f, i):
    """Everything a finished shot depends on. Its place in the film is left out, so moving a shot does not make it again."""
    def part(s, prev=False):
        drop = {'n', 't', 'at', 'f0', 'f1', 'sfx', 'sound'} | set()
        ids = [*s['ids'], *([s['stars']] if s.get('stars') else [])]
        return [{k: [{a: b for a, b in x.items() if a not in ('at', 'until')} for x in v] if k in ('text', 'mark') else v for k, v in s.items() if k not in drop},
                [[p.name, p.stat().st_size, int(p.stat().st_mtime)] for x in ids if (p := f.asset(x))], f.drawing(s)[1].name if s.get('draw') else 0]
    s = f.shots[i]; q = [VERSION, f.W, FPS, f.accent, part(s), i == len(f.shots) - 1, s['f1'] - s['f0'], [f.assets.get(x) for x in s['cred']]]
    if s.get('fx', 'cut') not in ('cut', 'flash', 'dip') and i: q.append(part(f.shots[i - 1], True))
    if s.get('credits'): q.append([f.j.get('credits'), [f.assets[x] for x in sorted({x for t in f.shots for x in t['cred']})], [f.assets.get(b['clip']) for b in f.j.get('bites', {}).values()], [f.assets[x] for x in sorted({x['n'] for t in f.shots for x in t['sfx']} & set(f.assets))]])
    if f.short: q.append([f.j.get('caption_y'), [[w[0], round(w[1] - s['t'], 2), round(w[2] - s['t'], 2)] for w in f.words if s['t'] - 1.5 < w[1] < s['t'] + s['dur'] + 1.5]])
    tidy = lambda x: round(x, 3) if isinstance(x, float) else {k: tidy(v) for k, v in x.items()} if isinstance(x, dict) else [tidy(v) for v in x] if isinstance(x, (list, tuple)) else x
    return hashlib.sha1(json.dumps(tidy(q), sort_keys=True, default=str).encode()).hexdigest()[:16]


def jumps(p, s):
    """Hard picture changes inside one finished shot: the clip runs over a cut, a flash or a black tail of its source."""
    if not s.get('clip'): return []
    a = np.frombuffer(run('ffmpeg', '-v', 'error', '-threads', '2', '-i', p, '-vf', 'scale=96:96:flags=area', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'), np.uint8).reshape(-1, 96 * 96).astype(np.int16)
    d = np.abs(np.diff(a, axis=0)).mean(1); t0 = .2 if s.get('fx', 'cut') == 'cut' else 1.0; J = []
    for k, x in enumerate(d):
        t = (k + 1) / FPS
        if t >= t0 and x > 9 and x > 5 * np.median(d[max(0, k - 8):k + 9]) and (not J or t - J[-1] > .3): J.append(round(t, 2))
    return J if len(J) < 5 else []   # many regular steps: a slow picture sequence, not cuts


def shot_job(ep, unit, i):
    f = Film(ep, unit); prepare(f); s = f.shots[i]; dst = f.ep / 'shots' / unit / f'{key(f, i)}.mp4'; info = dst.with_suffix('.json')
    if dst.exists() and info.exists():
        r = json.loads(info.read_text())
        if 'jumps' not in r: r['jumps'] = jumps(dst, s); info.write_text(json.dumps(r))
        return i, r
    dst.parent.mkdir(parents=True, exist_ok=True); tmp = dst.with_suffix(f'.{os.getpid()}.part.mp4')
    srcs = {i: source(f, s)}
    if i and s.get('fx', 'cut') not in ('cut', 'flash', 'dip'): srcs[i - 1] = source(f, f.shots[i - 1])
    over = {k: Overlay(f, f.shots[k]) for k in srcs}; caps = Captions(f) if f.short else None
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{f.W}x{f.H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-threads', '2', '-preset', 'medium', '-crf', '19',
                            '-maxrate', '12M', '-bufsize', '18M', '-g', '60', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-video_track_timescale', '30000', str(tmp)], stdin=subprocess.PIPE)
    n = s['f1'] - s['f0']; prev = None; still = 0; worst = 0; dark = 0; ks = []
    for k in range(n):
        img = compose(f, f.shots, i, srcs, over, caps, k / FPS); enc.stdin.write(img.tobytes()); ks.append(getattr(srcs[i], 'k', 1))
        sm = cv2.resize(img, (160, 90), interpolation=cv2.INTER_AREA).astype(np.int16)
        if prev is not None: still = still + 1 if np.abs(sm - prev).mean() < .22 else 0; worst = max(worst, still)
        prev = sm; dark += sm.mean() < 6
    enc.stdin.close()
    if enc.wait(): raise RuntimeError(f'shot {i + 1}: encoder failed')
    r = dict(scale=round(float(max(ks)), 2), frozen=round(worst / FPS, 1), black=round(dark / FPS, 2), ran_out=getattr(srcs[i], 'ran_out', None))
    if r['ran_out'] is not None and r['ran_out'] >= s['dur'] - .04: r['ran_out'] = None
    r['jumps'] = jumps(tmp, s); tmp.rename(dst); info.write_text(json.dumps(r)); return i, r


# ------------------------------------------------------------------ sound
SR = 48000


def pcm(path, *extra, af=None, ch=2):
    b = run('ffmpeg', '-v', 'error', *extra, '-i', path, '-vn', *(['-af', af] if af else []), '-ar', SR, '-ac', ch, '-f', 'f32le', '-')
    return np.frombuffer(b, np.float32).reshape(-1, ch).copy()


def level(a):
    """Loudness for matching levels; near-silent sound is not blown up."""
    return max(lufs(a), -46)


def lufs(a):
    import pyloudnorm
    if len(a) < SR * .5: a = np.concatenate([a] * (int(SR * .5 / max(1, len(a))) + 1))
    v = pyloudnorm.Meter(SR).integrated_loudness(a.astype(np.float64)); return v if np.isfinite(v) else -70


db = lambda x: 10 ** (x / 20)


def put(bus, a, t, g=1.0):
    i = int(t * SR)
    if i < 0: a = a[-i:]; i = 0
    n = min(len(a), len(bus) - i)
    if n > 0: bus[i:i + n] += a[:n] * g


def sound(f, dst):
    N = int(f.nframes / FPS * SR); voice = np.zeros((N, 2), np.float32); fx = voice.copy(); music = voice.copy(); talk = np.zeros(N, np.float32)
    for cid, c in f.ch.items():
        if c.get('file'):
            a = pcm(c['file'], af='highpass=f=65,acompressor=threshold=-21dB:ratio=2:attack=8:release=140,lowpass=f=16000'); a = a[:int((c['dur'] + .1) * SR)]
            a *= db(-19 - level(a)); q = int(.012 * SR); a[:q] *= np.linspace(0, 1, q)[:, None]; a[-q:] *= np.linspace(1, 0, q)[:, None]; put(voice, a, c['start'])
        elif c.get('bite'):
            b = c['bite']; a = pcm(f.asset(b['clip']) or f.root / 'assets' / (b['clip'] + '.mp3'), '-ss', b['in'], '-t', c['dur'], af='highpass=f=90'); a *= db(-20 + b.get('gain', 0) - level(a))
            q = int(.06 * SR); a[:q] *= np.linspace(0, 1, q)[:, None]; a[-q:] *= np.linspace(1, 0, q)[:, None]; put(voice, a, c['start'])
        for w, s, e in c['words'] or [['', 0, c['dur']]]: talk[int((c['start'] + s) * SR):int((c['start'] + e) * SR)] = 1
    log = []
    for s in f.shots:
        if s.get('sound') is not None and s.get('clip'):
            sp = float(s.get('speed', 1)); af = ','.join((['areverse'] if s.get('reverse') else []) + ([f'asetrate={SR}*{sp},aresample={SR}'] if sp != 1 else [])) or None
            try: a = pcm(f.asset(s['clip']), *(['-stream_loop', '-1'] if s.get('loop') else []), '-ss', s.get('in', 0), '-t', (s['dur'] + .3) * sp, af=f'aresample={SR},{af}' if af else None); a *= db(-20 + float(s['sound']) - level(a)); q = min(len(a) // 3, int(.25 * SR)); a[:q] *= np.linspace(0, 1, q)[:, None]; a[-q:] *= np.linspace(1, 0, q)[:, None]; put(fx, a, s['t'])
            except subprocess.CalledProcessError: f.bad(f'shot {s["n"]}: clip has no sound')
        for x in s['sfx']:
            a = pcm(f.effect(x['n']))
            if x.get('len') and x['len'] * SR < len(a): a = a[:int(x['len'] * SR)]; q = min(len(a) // 3, int(.08 * SR)); a[-q:] *= np.linspace(1, 0, q)[:, None]
            a /= max(1e-4, np.abs(a).max()); t = s['t'] + x['a']
            if x['n'].startswith(('riser', 'rev_')): t -= np.abs(a).max(1).argmax() / SR   # a riser peaks on its cue
            g = db(-15 + x.get('gain', 0)); put(fx, a, t, g); log.append([round(t, 2), x['n'], round(-15 + x.get('gain', 0), 1)])
    ms = f.music
    for i, m in enumerate(ms):
        p = f.tune(m['file']); t0 = m['t0']; t1 = m['t1'] or (ms[i + 1]['t0'] + 1.6 if i + 1 < len(ms) else N / SR)
        a = pcm(p, '-ss', m.get('in', 0)); a *= db(-20 - level(a)); L = int((t1 - t0) * SR); x = int(4 * SR); o = np.zeros((L, 2), np.float32); k = 0
        if len(a) < SR or L < SR // 2: f.bad(f'music "{m["file"]}": nothing to play from {m.get("in", 0)} s'); continue
        while k < L:   # loops with a 4 s equal-power crossfade
            seg = a.copy(); w = min(x, len(seg) // 3)
            if k: seg[:w] *= np.sin(np.linspace(0, np.pi / 2, w))[:, None]
            if k + len(seg) >= L: o[k:] += seg[:L - k]; break
            seg[-w:] *= np.cos(np.linspace(0, np.pi / 2, w))[:, None]; n = min(len(seg), L - k); o[k:k + n] += seg[:n]; k += len(a) - w
        q = min(L // 3, int((2.2 if i else .05) * SR)); o[:q] *= np.linspace(0, 1, q)[:, None]; q = min(L // 3, int(2.4 * SR)); o[-q:] *= np.linspace(1, 0, q)[:, None] ** 1.5; put(music, o, t0, db(m.get('gain', 0)))
    # duck: bed sits well under speech and swells in the pauses
    step = 480; e = talk[:len(talk) // step * step].reshape(-1, step).max(1); env = np.zeros(len(e)); v = 0.0
    look = np.array([e[i:i + 18].max() for i in range(len(e))]) if len(e) else e
    for i, x in enumerate(look): v += (x - v) * (.10 if x > v else .018); env[i] = v
    under, open_ = f.j.get('bed', [-15.5, -6.5]); g = db(open_ + (under - open_) * np.interp(np.arange(N) / step, np.arange(len(env)), env)).astype(np.float32); music *= g[:, None]
    fg = db(-2.5 * np.interp(np.arange(N) / step, np.arange(len(env)), env)).astype(np.float32); mix = voice + music + fx * fg[:, None]
    q = int(1.8 * SR) if not f.short else int(.25 * SR); mix[-q:] *= np.linspace(1, 0, q)[:, None]
    mix *= db(-15.4 - lufs(mix)); raw = dst.with_suffix('.f32'); raw.write_bytes(mix.astype(np.float32).tobytes())
    run('ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', SR, '-ac', 2, '-i', raw, '-af', 'aresample=192000,alimiter=limit=0.84:attack=4:release=60:level=false,aresample=48000', '-c:a', 'aac', '-b:a', '256k', dst); raw.unlink()
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(dst), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    lv = dict(lufs=float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]), peak=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1]))
    speech = talk > 0; rms = lambda a: round(float(20 * np.log10(max(1e-6, np.sqrt((a[speech] ** 2).mean())))), 1); lv.update(voice_rms=rms(voice), music_under_voice=rms(music)); lv['sfx'] = log
    return lv


# ------------------------------------------------------------------ output
def stamp(t, c=','): m = max(0, round(t * 1000)); return f'{m // 3600000:02}:{m // 60000 % 60:02}:{m // 1000 % 60:02}{c}{m % 1000:03}'


def srt(f, p):
    out, g = [], []
    for i, w in enumerate(f.words):
        g.append(w); nx = f.words[i + 1] if i + 1 < len(f.words) else None; txt = ' '.join(x[0] for x in g)
        if nx is None or len(txt) > 62 or (len(txt) > 20 and re.search(r'[.!?]$', w[0])) or nx[1] - w[2] > .7:
            out.append(f'{len(out) + 1}\n{stamp(g[0][1])} --> {stamp(min(w[2] + .25, nx[1] if nx else 1e9))}\n{txt}\n'); g = []
    p.write_text('\n'.join(out))


def sheet(frames, path, cols=5, w=384):
    """frames = [(label, bgr)]"""
    if not frames: return
    h = int(frames[0][1].shape[0] * w / frames[0][1].shape[1]); rows = math.ceil(len(frames) / cols); S = np.full((rows * (h + 24), cols * (w + 4), 3), 18, np.uint8)
    for i, (l, a) in enumerate(frames):
        x, y = i % cols * (w + 4), i // cols * (h + 24); S[y + 22:y + 22 + h, x:x + w] = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA); cv2.putText(S, l[:52], (x + 4, y + 16), cv2.FONT_HERSHEY_SIMPLEX, .44, (235, 235, 235), 1, cv2.LINE_AA)
    cv2.imwrite(str(path), S, [cv2.IMWRITE_JPEG_QUALITY, 82])


def mmss(t): return f'{int(t // 60)}:{t % 60:04.1f}'


def still_job(ep, unit, i):
    f = Film(ep, unit); prepare(f); s = f.shots[i]; t = max(0, min(s['dur'] - .05, max(s['dur'] * .62, max([x['a'] + .6 for x in s['text'] + s['mark']] or [0]))))
    s = dict(s, fx='cut'); f.shots[i] = s
    try: img = compose(f, f.shots, i, {i: source(f, s)}, {i: Overlay(f, s)}, Captions(f) if f.short else None, round(t * FPS) / FPS)
    except (Exception, SystemExit) as e: img = np.zeros((f.H, f.W, 3), np.uint8); cv2.putText(img, str(e)[:60], (40, 400), cv2.FONT_HERSHEY_SIMPLEX, 1.6, (80, 80, 255), 3); print('shot', i + 1, repr(e)[:300])
    return i, f'{s["n"]} {mmss(s["t"])} {s["dur"]:.1f}s {(s["ids"] or [s.get("draw") or "-"])[0]}', cv2.resize(img, (768 if not f.short else 432, 432 if not f.short else 768), interpolation=cv2.INTER_AREA)


def draws(f, only=None):
    jobs = [s for s in f.shots if s.get('draw') and (not only or s['n'] in only)]
    if not jobs: return
    d = f.ep / 'draw' / f.unit; d.mkdir(parents=True, exist_ok=True); spec = {}
    for s in jobs:
        q, p = f.drawing(s)
        if not p.exists(): spec[p.name] = dict(q, n=s['n'], out=str(p))
    if not spec: return
    spec = list(spec.values()); n = max(1, min(4, os.cpu_count() // 2, len(spec))); procs = []
    for k in range(n):
        p = d / f'part{os.getpid()}-{k}.json'; p.write_text(json.dumps(spec[k::n])); procs.append((p, subprocess.Popen(['node', str(HERE / 'draw.mjs'), str(f.root), str(p)], stdout=open(p.with_suffix('.log'), 'w'), stderr=subprocess.STDOUT)))
    bad = ''
    for p, x in procs:
        if bad: x.kill()
        x.wait(); out = p.with_suffix('.log').read_text().strip()
        if x.returncode and not bad: bad = out or 'drawing failed'
        elif out: print(out[-1500:])
        p.unlink(); p.with_suffix('.log').unlink()
    if bad: raise SystemExit('DRAWING FAILED\n' + (bad if len(bad) < 5000 else bad[:2500] + '\n[...]\n' + bad[-2500:]))


def freeze(ep):
    """Hard-linked copy of everything a render reads: edits and new takes that arrive meanwhile cannot mix in."""
    d = Path(ep) / 'snap' / f'{os.getpid()}'; d.mkdir(parents=True); atexit.register(shutil.rmtree, d, True)
    for x in ('src', 'voice', 'music', 'assets'):
        if (Path(ep) / x).exists(): subprocess.run(['cp', '-al', str(Path(ep) / x), str(d)], check=True)
    os.environ['SKY_SNAP'] = str(d)


def main():
    cmd, ep, unit, *rest = sys.argv[1:]; ep = str(Path(ep).resolve())
    if cmd in ('render', 'stills'): freeze(ep)
    f = Film(ep, unit); prepare(f); workers = int(os.environ.get('SKY_WORKERS', max(1, os.cpu_count())))
    lens = [s['dur'] for s in f.shots]; cuts = len(lens) - 1; med = float(np.median(lens)); spoken_to = max((c['end'] for c in f.ch.values()), default=0)
    head = f'{unit}: {mmss(f.nframes / FPS)} ({f.nframes / FPS:.1f} s), {len(f.words)} words, {len(lens)} shots, {cuts / max(1, spoken_to) * 600:.0f} cuts per 10 min, median shot {med:.1f} s'
    if cmd == 'check':
        print(head); [print('  !', p) for p in f.problems]
        if 'v' in rest: [print(f'{s["n"]:>4} {mmss(s["t"])} {s["dur"]:5.1f}s {(s["ids"] or [s.get("draw") or "-"])[0]:24} {s.get("fx", "")}') for s in f.shots]
        gaps = [f'{s["n"]} ({s["dur"]:.1f} s)' for s in f.shots if s['dur'] > (4.5 if f.short else 8) and not s.get('credits')]
        if gaps: print('  long shots:', ', '.join(gaps))
        D = {}
        for s in f.shots:   # clips that end before their shot does
            if not s.get('clip') or s.get('loop') or not (p := f.asset(s['clip'])): continue
            if s['clip'] not in D: D[s['clip']] = float(probe(p) or 0)
            end = float(s.get('in', 0)) + (s['dur'] + s.get('_tail', 0)) * float(s.get('speed', 1))
            if end > D[s['clip']] + .05: print(f'  ! shot {s["n"]} at {mmss(s["t"])}: clip "{s["clip"]}" is {end - D[s["clip"]]:.1f} s too short (needs up to {end:.1f}, has {D[s["clip"]]:.1f})')
        return
    if cmd == 'frames':
        t0, t1, n = float(rest[0]), float(rest[1]), int(rest[2]) if len(rest) > 2 else 20; c = cv2.VideoCapture(str(f.out / 'film.mp4')); fr = []
        for t in np.linspace(t0, t1, n): c.set(cv2.CAP_PROP_POS_FRAMES, int(t * FPS)); ok, a = c.read(); fr.append((mmss(t), a)) if ok else None
        sheet(fr, f.out / f'frames-{t0:g}-{t1:g}.jpg', 5 if not f.short else 8, 384 if not f.short else 230); return
    hard = [p for p in f.problems if not p.startswith(('NO VOICE', 'NO MUSIC'))]
    if cmd == 'stills':
        only = [int(x) for r in rest for x in (range(int(r.split('-')[0]), int(r.split('-')[1]) + 1) if '-' in r else [r])]; draws(f, only); ids = [i for i in range(len(f.shots)) if not only or i + 1 in only]
        for old in f.out.glob('stills-*.jpg'): old.unlink()
        with ProcessPoolExecutor(workers) as ex: res = sorted(ex.map(still_job, [ep] * len(ids), [unit] * len(ids), ids), key=lambda r: r[0])
        n = 20 if not f.short else 16
        for k in range(0, len(res), n): sheet([(l, a) for _, l, a in res[k:k + n]], f.out / f'stills-{k // n + 1:02}.jpg', 4 if not f.short else 8, 480 if not f.short else 230)
        print(head); [print('  !', p) for p in f.problems]; return
    print(head, flush=True)
    if hard or f.problems: [print('  !', p) for p in f.problems]; raise SystemExit('fix these before a full render')
    film = f.out / 'film.mp4'; film.unlink(missing_ok=True); draws(f); R = {}
    with ProcessPoolExecutor(workers) as ex:
        order = sorted(range(len(f.shots)), key=lambda i: -f.shots[i]['dur']); fut = [ex.submit(shot_job, ep, unit, i) for i in order]
        for q in as_completed(fut): i, r = q.result(); R[i] = r
    lv = sound(f, f.out / 'mix.m4a'); parts = [f.ep / 'shots' / unit / (key(f, i) + '.mp4') for i in range(len(f.shots))]
    if gone := [p.name for p in parts if not p.exists()]: raise SystemExit(f'finished shots are missing: {gone[:5]}')
    lst = f.out / 'list.txt'; lst.write_text(''.join(f"file '{p}'\n" for p in parts))
    srt(f, f.out / 'film.srt'); marks = [(c['title'], c['start']) for c in f.ch.values() if c.get('title')]; marks[0] = (marks[0][0], 0.0)
    ends = [m[1] for m in marks[1:]] + [f.nframes / FPS]; (f.out / 'meta.txt').write_text(';FFMETADATA1\ntitle=' + f.j.get('title', '') + '\n' + ''.join(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={int(a * 1000)}\nEND={int(b * 1000)}\ntitle={t}\n' for (t, a), b in zip(marks, ends)))
    run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', f.out / 'mix.m4a', '-i', f.out / 'meta.txt', '-map', '0:v', '-map', '1:a', '-map_metadata', '2', *(['-map_chapters', '2'] if not f.short else ['-map_chapters', '-1']), '-c', 'copy', '-movflags', '+faststart', f.out / 'film.part.mp4')
    n = int(probe(f.out / 'film.part.mp4', 'stream=nb_frames').split(',')[0]); q = []
    if n != f.nframes: raise SystemExit(f'the film has {n} pictures, expected {f.nframes}')
    (f.out / 'film.part.mp4').rename(film)
    for i, r in sorted(R.items()):
        s = f.shots[i]; w = f'shot {i + 1} at {mmss(s["t"])} ({(s["ids"] or [s.get("draw") or "-"])[0]}): '
        if r['scale'] > (1.6 if not f.short else 2.6): q.append(w + f'picture enlarged {r["scale"]}x its pixels (soft)')
        if r['frozen'] > 2.0 and not s.get('credits'): q.append(w + f'nothing moves for {r["frozen"]} s')
        if r['black'] > .4 and not s.get('credits'): q.append(w + f'black for {r["black"]} s')
        if r['ran_out'] is not None: q.append(w + f'clip runs out after {r["ran_out"]:.1f} of {s["dur"]:.1f} s and freezes')
        if r['jumps']: q.append(w + f'the picture jumps inside the shot at +{r["jumps"]} s: a cut or flash in the source? (look with sky frames)')
        if s['dur'] > (4.5 if f.short else 8) and not s.get('credits'): q.append(w + f'{s["dur"]:.1f} s without a cut')
    use = {}
    for s in f.shots:
        for x in s['ids']: use.setdefault(x, []).append(s['n'])
    q += [f'asset {x} used {len(v)} times (shots {v})' for x, v in use.items() if len(v) > 3]
    keep = {p.stem for p in parts}
    for p in (f.ep / 'shots' / unit).glob('*'):
        if p.stem.split('.')[0] not in keep and time.time() - p.stat().st_mtime > 7200: p.unlink()
    draw_s = sum(s['dur'] for s in f.shots if s.get('draw')); moving = sum(s['dur'] for s in f.shots if s.get('clip'))
    qa = dict(summary=head, seconds=f.nframes / FPS, cuts=cuts, median=med, diagrams_pct=round(100 * draw_s / f.total), footage_pct=round(100 * moving / f.total), loudness={k: v for k, v in lv.items() if k != 'sfx'}, warnings=q + f.problems,
              shots=[dict(n=s['n'], t=round(s['t'], 2), dur=round(s['dur'], 2), show=(s['ids'] or [s.get('draw') or '-'])[0], fx=s.get('fx', 'cut')) for s in f.shots], sfx=lv['sfx'], chapters=[[t, round(a, 1)] for t, a in marks])
    (f.out / 'qa.json').write_text(json.dumps(qa, indent=1)); size = '960:540' if not f.short else '540:960'
    run('ffmpeg', '-v', 'error', '-y', '-i', f.out / 'film.mp4', '-vf', f'scale={size}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-c:a', 'aac', '-b:a', '96k', '-map_chapters', '-1', '-movflags', '+faststart', f.out / 'preview.mp4')
    for old in f.out.glob('sheet-*.jpg'): old.unlink()
    step = 2.0 if not f.short else .75; per = 60 if not f.short else 40; fr = []; c = cv2.VideoCapture(str(f.out / 'preview.mp4')); T = np.arange(0, f.nframes / FPS, step); want = {int(t * FPS): t for t in T}; k = 0
    while c.grab():
        if k in want: fr.append((mmss(want[k]), cv2.resize(c.retrieve()[1], (384, 216) if not f.short else (216, 384))))
        k += 1
    for i in range(0, len(fr), per): sheet(fr[i:i + per], f.out / f'sheet-{i // per + 1:02}.jpg', 6 if not f.short else 10, 320 if not f.short else 190)
    print(json.dumps(qa['loudness']), f'diagrams {qa["diagrams_pct"]} %, moving footage {qa["footage_pct"]} %, {(f.out / "film.mp4").stat().st_size / 1e6:.0f} MB'); [print('  !', x) for x in qa['warnings']]


if __name__ == '__main__': main()
