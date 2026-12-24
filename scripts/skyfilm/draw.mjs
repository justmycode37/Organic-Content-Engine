// Renders "draw" shots: draw.mjs <EP> <unit> <jobs.json>. Each job calls an exported function of src/diagrams.js per frame.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, renameSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';
const [EP, unit, spec] = process.argv.slice(2), here = dirname(fileURLToPath(import.meta.url));
const lib = process.env.SKY_LIB || '/content/mots/_lib', jobs = JSON.parse(readFileSync(spec, 'utf8'));
const url = (p, m) => `data:${m};base64,` + readFileSync(p).toString('base64');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage(); let failed = '';
page.on('pageerror', (e) => (failed = e.stack || e.message)); page.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await page.setContent(`<style>@font-face{font-family:Archivo;src:url(${url(lib + '/fonts/Archivo.ttf', 'font/ttf')});font-weight:100 900;font-stretch:62% 125%}</style><canvas id=c></canvas>`);
await page.evaluate(() => Promise.all([400, 600, 700, 800].map((w) => document.fonts.load(w + ' 40px Archivo'))));
const js = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
const kit = js(readFileSync(join(here, 'kit.js'), 'utf8'));
const src = readFileSync(join(EP, 'src/diagrams.js'), 'utf8').replace(/(['"])\.?\.?\/?kit\.js\1/g, `'${kit}'`);
await page.evaluate(async ([k, s]) => { window.kit = await import(k); window.film = await import(s); }, [kit, js(src)]);
const used = [...new Set([...src.matchAll(/img\(\s*['"]([\w-]+)['"]/g)].map((m) => m[1]).concat(jobs.flatMap((j) => j.args.images || [])))];
for (const id of used) {
  const p = ['.jpg', '.png'].map((e) => join(EP, 'assets', id + e)).find(existsSync);
  if (!p) { console.log(`diagrams.js: picture "${id}" has not been fetched`); process.exit(1); }
  await page.evaluate(([id, u]) => window.kit.addImage(id, u), [id, url(p, p.endsWith('png') ? 'image/png' : 'image/jpeg')]);
}
for (const j of jobs) {
  const out = join(EP, 'draw', unit, String(j.n).padStart(3, '0') + '.mp4'), tmp = out.replace('.mp4', '.part.mp4'), n = Math.ceil(j.dur * j.fps);
  const ok = await page.evaluate((j) => window.kit.start(j, window.film), j);
  if (ok !== true) { console.log(`shot ${j.n}: ${ok}`); process.exit(1); }
  const enc = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(j.fps), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=pc:in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-g', '15', '-colorspace', 'bt709', '-color_range', 'tv', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(enc, 'close');
  for (let f = 0; f < n; f += 8) {
    const b = await page.evaluate(([f, m]) => Array.from({ length: m }, (_, i) => window.kit.frame(f + i)), [f, Math.min(8, n - f)]);
    if (failed) { console.log(`shot ${j.n} (${j.name}): ${failed}`); process.exit(1); }
    if (!enc.stdin.write(Buffer.concat(b.map((x) => Buffer.from(x, 'base64'))))) await once(enc.stdin, 'drain');
  }
  enc.stdin.end(); if ((await done)[0]) process.exit(1);
  renameSync(tmp, out);
}
await browser.close();
