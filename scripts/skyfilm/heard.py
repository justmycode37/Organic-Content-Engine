#!/usr/bin/env python3
"""heard.py <EP> <unit> [ids]: listens to the voice takes (faster-whisper) writes missing word timings (NN.words.json)
and lists differences from the script, long silences and stretched words."""
import difflib, json, re, subprocess, sys, numpy as np
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); from skyfilm import sections, spoken
EP, unit, ids = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]; J = json.loads((EP / f'src/{unit}.json').read_text()) if (EP / f'src/{unit}.json').exists() else {}
md = (EP / 'src' / J.get('text', 'narration.md' if unit == 'film' else f'{unit}.md')).read_text()
from faster_whisper import WhisperModel
try:
    import ctypes, glob, site
    for lib in ('cublas/lib/libcublas.so.12', 'cublas/lib/libcublasLt.so.12', 'cudnn/lib/libcudnn.so.9'):
        for f in glob.glob(f'{site.getsitepackages()[0]}/nvidia/{lib}'): ctypes.CDLL(f, mode=ctypes.RTLD_GLOBAL)
    import ctranslate2; gpu = ctranslate2.get_cuda_device_count() > 0
except Exception: gpu = False
M = WhisperModel('large-v3-turbo' if gpu else 'small.en', device='cuda' if gpu else 'cpu', compute_type='float16' if gpu else 'int8'); NUM = set('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion point percent first second third and oh a minus'.split())
nrm = lambda s: [w for w in re.sub(r"[^a-z0-9 ]", '', s.lower().replace('-', ' ').replace('—', ' ').replace('metre', 'meter').replace('colour', 'color').replace('grey', 'gray').replace('centre', 'center')).split()]
bad = 0
for cid, title, body in sections(md):
    p = EP / 'voice' / unit / f'{cid}.mp3'
    if ids and cid not in ids: continue
    if not p.exists(): print(cid, 'no take'); bad += 1; continue
    pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], check=True, capture_output=True).stdout, np.float32)
    S, _ = M.transcribe(pcm, language='en', condition_on_previous_text=False, word_timestamps=True); S = list(S); wj = p.with_suffix('.words.json')
    if not wj.exists(): wj = EP / 'heard' / unit / wj.name; wj.parent.mkdir(parents=True, exist_ok=True); wj.write_text(json.dumps([[w.word.strip(), round(max(0, min(w.start + .06, w.end - .02)), 3), round(w.end, 3)] for s in S for w in s.words]))
    got = ' '.join(s.text for s in S); a, b = nrm(body), nrm(got); out = []
    for op, i, j, k, l in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == 'equal': continue
        w, h = a[i:j], b[k:l]; n = all(x in NUM or x.isdigit() for x in w + h) and (w or h)
        if ''.join(w) == ''.join(h): continue
        out.append(f'{"(number) " if n else ""}script "{" ".join(a[max(0, i - 2):j + 1])}" / heard "{" ".join(b[max(0, k - 2):l + 1])}"')
    raw = json.loads(wj.read_text()); raw = [[w['text'], w['start'], w['end']] for w in raw['words'] if w.get('type', 'word') == 'word'] if isinstance(raw, dict) else raw; W = spoken(body, raw)
    for x, y in zip(W, W[1:]):
        if y[1] - x[2] > .85 and not re.search(r'[.!?:;,…"”]$', x[0]): out.append(f'silence of {y[1] - x[2]:.1f} s after "{x[0]}"')
        if x[2] - x[1] > .5 + .1 * len(x[0]) and not re.search(r'\d|[.!?]$', x[0]): out.append(f'"{x[0]}" lasts {x[2] - x[1]:.1f} s')
    print(cid, 'ok' if not out else 'CHECK'); [print('    ', o) for o in out]; bad += any(not o.startswith('(number)') for o in out)
print(bad, 'takes to look at')
