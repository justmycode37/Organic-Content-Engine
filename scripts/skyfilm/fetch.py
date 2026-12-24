#!/usr/bin/env python3
"""fetch.py <EP> [ids] : downloads what src/assets.json lists (missing or changed entries only) and makes it ready:
clips -> assets/<id>.mp4 (at most 2560 wide, bt709, a keyframe every 15 pictures), stills and maps -> .jpg (longest side at most 9000), audio -> .mp3.
Also makes contact sheets in look/<id>.jpg."""
import hashlib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import cv2, numpy as np
from PIL import Image; Image.MAX_IMAGE_PIXELS = None
EP = Path(sys.argv[1]); only = set(sys.argv[2:]); A = json.loads((EP / 'src/assets.json').read_text()); UA = 'Mozilla/5.0 (compatible; MysteriesOfTheSky/1.0; educational video)'
for d in ('raw', 'assets', 'look'): (EP / d).mkdir(exist_ok=True)
def run(*a): return subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout
def sheet(p, dst, n=24, t0=0, t1=None):
    d = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p)); t1 = min(t1 or d, d); step = (t1 - t0) / n; ims = []
    for i in range(n):
        t = t0 + step * (i + .5); b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', str(p), '-frames:v', '1', '-vf', 'scale=320:-2', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True).stdout
        if b: a = cv2.imdecode(np.frombuffer(b, np.uint8), 1); cv2.rectangle(a, (0, 0), (74, 20), (0, 0, 0), -1); cv2.putText(a, f'{t:.1f}s', (4, 15), cv2.FONT_HERSHEY_SIMPLEX, .5, (255, 255, 255), 1, cv2.LINE_AA); ims.append(a)
    if ims: r = [np.concatenate(ims[i:i + 6] + [np.zeros_like(ims[0])] * (6 - len(ims[i:i + 6])), 1) for i in range(0, len(ims), 6)]; cv2.imwrite(str(dst), np.concatenate(r), [cv2.IMWRITE_JPEG_QUALITY, 80])
def one(i):
    a = A[i]; kind = a.get('kind') or ('clip' if re.search(r'\.(mp4|mov|webm|m4v|mpe?g|gif|avi|ogv)(\?|$)', a['url'], re.I) else 'audio' if re.search(r'\.(mp3|wav|ogg|m4a)(\?|$)', a['url'], re.I) else 'still')
    sig = hashlib.sha1(json.dumps([a.get(k) for k in ('url', 'from', 'to', 'crop', 'max', 'kind', 'page_no', 'deinterlace', 'rotate')]).encode()).hexdigest(); mark = EP / 'raw' / f'{i}.sig'
    dst = EP / 'assets' / (i + {'clip': '.mp4', 'audio': '.mp3'}.get(kind, '.jpg'))
    if dst.exists() and mark.exists() and mark.read_text() == sig: return f'{i}: have it'
    raw = EP / 'raw' / hashlib.sha1(a['url'].encode()).hexdigest()[:14]
    try:
        if not raw.exists():
            if a['url'].startswith('src:'): raw.write_bytes((EP / 'src' / a['url'][4:]).read_bytes())
            else:
                q = raw.with_suffix(f'.{os.getpid()}.{i}.part'); r = subprocess.run(['curl', '-fsSL', '--retry', '3', '--retry-delay', '2', '-m', '1500', '-A', UA, '-o', str(q), a['url']], capture_output=True, text=True)
                if r.returncode: return f'{i}: DOWNLOAD FAILED {r.stderr.strip()[:160]}'
                q.rename(raw)
        c = a.get('crop')  # [left, top, right, bottom] as fractions: cuts off burned-in labels and logos
        if kind == 'clip':
            cut = ['-ss', str(a['from'])] if a.get('from') else []; dur = ['-t', str(a['to'] - a.get('from', 0))] if a.get('to') else []; vf = ['yadif'] if a.get('deinterlace') else []
            if c: vf.append(f'crop=iw*{c[2] - c[0]:.5f}:ih*{c[3] - c[1]:.5f}:iw*{c[0]:.5f}:ih*{c[1]:.5f}')
            if a.get('rotate'): vf.append({90: 'transpose=1', -90: 'transpose=2', 180: 'hflip,vflip'}[a['rotate']])
            m = a.get('max', 1920); vf.append(f"scale='min({m},iw)':-2:out_color_matrix=bt709:out_range=tv,setsar=1"); tmp = dst.with_suffix('.part.mp4')
            run('ffmpeg', '-v', 'error', '-y', *cut, '-i', raw, *dur, '-vf', ','.join(vf), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-g', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', tmp); tmp.rename(dst)
            v = run('ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,avg_frame_rate:format=duration', '-of', 'csv=p=0', dst).split(); au = run('ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', dst).strip()
            sheet(dst, EP / 'look' / f'{i}.jpg'); msg = f'{i}: clip {" ".join(v)} s {"with sound" if au else "silent"}'
        elif kind == 'audio':
            run('ffmpeg', '-v', 'error', '-y', *(['-ss', a['from']] if a.get('from') else []), '-i', raw, *(['-t', a['to'] - a.get('from', 0)] if a.get('to') else []), '-vn', '-ac', '2', '-ar', '48000', '-b:a', '224k', dst); msg = f'{i}: audio ' + run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst).strip() + ' s'
        else:
            im = Image.open(raw); im.seek(a.get('page_no', 0)) if a.get('page_no') else None
            if im.mode in ('I;16', 'I;16B', 'I', 'F'): q = np.asarray(im, np.float32); lo, hi = np.percentile(q, (.2, 99.9)); im = Image.fromarray((np.clip((q - lo) / (hi - lo), 0, 1) * 255).astype(np.uint8))
            if im.mode in ('RGBA', 'LA', 'P'): im = im.convert('RGBA'); bg = Image.new('RGBA', im.size, (0, 0, 0, 255)); im = Image.alpha_composite(bg, im)
            im = im.convert('RGB'); W, H = im.size; im = im.crop((int(c[0] * W), int(c[1] * H), int(c[2] * W), int(c[3] * H))) if c else im
            if a.get('rotate'): im = im.rotate(-a['rotate'], expand=True)
            m = a.get('max', 9000); im.thumbnail((m, m), Image.LANCZOS); im.save(dst, quality=94, subsampling=0); q = im.copy(); q.thumbnail((1000, 1000)); q.save(EP / 'look' / f'{i}.jpg', quality=82); msg = f'{i}: {kind} {im.width}x{im.height}' + ('' if min(im.width / 1920, im.height / 1080) >= 1 else '  (smaller than the frame: show it whole or small)')
        mark.write_text(sig); return msg
    except subprocess.CalledProcessError as e: return f'{i}: FAILED {(e.stderr or "")[-300:]}'
    except Exception as e: return f'{i}: FAILED {e!r}'[:300]
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[2] == '--sheet': sheet(EP / 'assets' / f'{sys.argv[3]}.mp4', EP / 'look' / f'{sys.argv[3]}-zoom.jpg', int(sys.argv[6]) if len(sys.argv) > 6 else 24, float(sys.argv[4]), float(sys.argv[5])); sys.exit()
    ids = [i for i in A if not only or i in only]
    with ThreadPoolExecutor(4) as ex: R = list(ex.map(one, ids))
    [print(r) for r in R if 'have it' not in r]; print(sum('have it' in r for r in R), 'already there,', sum('FAILED' in r for r in R), 'failed')
