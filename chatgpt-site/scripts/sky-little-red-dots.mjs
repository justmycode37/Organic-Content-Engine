// Render "The Little Red Dots". Each change of view is cued from a phrase in
// the recorded take: node sky-little-red-dots.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'coldOpen|we see it as=canucsInset|found hundreds=collage|they were too=tooBright|by the end of this film=promise|these are the little=title',
  2: 'mirrorPhoto|that matters=stretchLight|looking far away=lookback',
  3: 'firstBillion|theory made a clear=slowGrowth',
  4: 'firstDeep|then the big surveys=ceersPhoto|hundreds of hours=jadesPhoto|pointed at a giant=pandoraPhoto|hidden in all=collageGrid',
  5: 'ceersZoom|that is comparable=massCompare|headlines called=breakers',
  6: 'starLimit',
  7: 'nameCard|a census=census|they share a strange=vSpectrum|and they are tiny=sizeCompare',
  8: 'abundance|whatever they are=briefChapter',
  9: 'specReal|in many little=spectrumLine|gas only moves=whirl|so perhaps the=dotsAsHoles',
  10: 'lineMass|behind pandoras=qso1Wide|its black hole was=ratioBars',
  11: 'xrayGauge|but when astronomers=chandraField|stacking the signal=xrayBars|most red dots also=flicker',
  12: 'stuck|if the little red=twoSuspects|the answer when=thirdWay',
  13: 'cliffIntro|its light from=cliffBreak',
  14: 'bhStar|from outside=fromOutside|a similar object=momSpec|the idea of a=breakBars',
  15: 'cocoonClues|and the broad lines=qso1Lines|light bouncing off=scatter',
  17: 'glimpsePlate|it sits behind=glimpseTilt|the clusters lensing=lensHours',
  18: 'glimpseSpec|the black hole inside=quoteFits',
  19: 'qso1Vel|makes up roughly=twoThirds|the surrounding gas=qso1Gas|its mass also=massMatch|this black hole seems=bornBig',
  20: 'angleModel|another team found=xrayReal|maiolino said=xrayDot|one astronomer described=polarized',
  21: 'localDots',
  22: 'm87Photo|where such giants=seeds',
  23: 'growthCocoon|one of the astronomers=seedQuote',
  24: 'verdict|and one question remains=lastQuestion|the next mystery=endPlate',
  16: 'credits',
};
const archives = {};
const pads = {};
const webcam =
  'scale=864:486:flags=area,gblur=sigma=0.35,eq=saturation=0.72:contrast=0.97:brightness=0.025,noise=alls=2:allf=t,scale=1280:720:flags=bilinear';
const clean = (s) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9 ]/g, '')
    .trim();
const probe = (f) =>
  Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));

const edits = {};
for (const [key, spec] of Object.entries(plan)) {
  const n = Number(key),
    tag = key.padStart(2, '0'),
    [first, ...cuts] = spec.split('|');
  const times = ['0 ' + first];
  if (cuts.length) {
    const raw = JSON.parse(readFileSync(join(work, tag + '.words.json'), 'utf8')).words.filter((w) => w.type === 'word');
    const said = raw.map((w) => clean(w.text));
    let last = -1;
    for (const cut of cuts) {
      const [phrase, scene] = cut.split('=');
      const terms = clean(phrase).split(' ');
      const at = said.findIndex((_, i) => i > last && terms.every((w, j) => said[i + j] === w));
      if (at < 0) throw new Error('Chapter ' + tag + ' has no recorded cue for ' + phrase);
      times.push(raw[at].start + ' ' + scene);
      last = at;
    }
  }
  edits[n] = times.join(',');
}
// Long diagram beats are broken into alternate framings (push-ins on the part
// being discussed), cut on word boundaries about every six seconds. The scene's
// own clock keeps running across these cuts.
const framings = {
  starLimit: ['1.08:560:340', '1.06:720:400'],
  abundance: ['1.08:560:340', '1.08:760:380'],
  growthCocoon: ['1.06:640:380', '1.04:640:400'],
};
for (const [key, spec] of Object.entries(edits)) {
  const n = Number(key);
  if (n === 16) continue;
  const tag = key.padStart(2, '0');
  const starts = JSON.parse(readFileSync(join(work, tag + '.words.json'), 'utf8'))
    .words.filter((w) => w.type === 'word')
    .map((w) => w.start);
  const length = probe(join(work, tag + '.mp3')) + (pads[n] ?? 0.32);
  const cuts = spec.split(',').map((c) => c.split(' '));
  const out = [];
  cuts.forEach(([at, scene], i) => {
    const t0 = Number(at),
      t1 = i + 1 < cuts.length ? Number(cuts[i + 1][0]) : length;
    out.push(at + ' ' + scene);
    const options = framings[scene];
    if (!options || t1 - t0 < 9) return;
    let k = 0;
    for (let target = t0 + 6; target < t1 - 3; target += 6) {
      const word = starts.find((s) => s >= target && s < t1 - 3);
      if (word === undefined) break;
      out.push(word + ' ' + (k % 2 === 0 ? scene + '~' + options[Math.floor(k / 2) % options.length] : scene));
      k++;
      target = word;
    }
  });
  edits[n] = out.join(',');
}
// Chapter order follows the narration; each chapter dissolves from the last shot
// of the one before and the backdrop clock runs through the whole episode.
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/little-red-dots/narration.md', import.meta.url)), 'utf8');
const order = [...story.matchAll(/^## (\d+) · /gm)].map((m) => Number(m[1])).concat(16);
const offsets = {},
  leads = {};
let clock = 0,
  previous;
for (const n of order) {
  offsets[n] = clock;
  const length = n === 16 ? 11 : probe(join(work, String(n).padStart(2, '0') + '.mp3')) + (pads[n] ?? 0.32);
  const first = edits[n].split(',')[0].split(' ')[1];
  if (previous && !first.includes('@')) leads[n] = previous;
  const last = edits[n].split(',').at(-1).split(' ');
  previous = last[1].includes('@') ? undefined : { key: last[1], frames: Math.round((length - Number(last[0])) * 24) };
  clock += length;
}
// Every recorded word with its episode time, so a shot can trigger on a phrase.
const timeline = [];
for (const n of order) {
  if (n === 16) continue;
  const raw = JSON.parse(readFileSync(join(work, String(n).padStart(2, '0') + '.words.json'), 'utf8')).words;
  for (const w of raw) if (w.type === 'word') timeline.push([clean(w.text), +(offsets[n] + w.start).toFixed(3)]);
}
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/little-red-dots/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'little-red-dots',
  frameMethod: 'littleRedDotsFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
