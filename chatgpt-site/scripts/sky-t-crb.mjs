// Render "The Star That Is Late". Each change of view is cued from a phrase in
// the recorded take: node sky-t-crb.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'openPlate|just below its=crownRing|in february=flareCrown|astronomers have been=lateClock|welcome to=title',
  2: 'todayPhoto|in this film=threeThreads',
  3: 'skyMap|start with arcturus=bootesPhoto|then find vega=lyraPhoto|roughly a third=skyMap|its brightest star=fieldPhoto',
  4: 'uraniaCard|he noticed=chart1866|then just as quickly=fadeWeek',
  5: 'prism|they saw the ordinary=spectrum66',
  6: 'twoEruptions|it flared again=flare46|this time astronomers=twoEruptions',
  7: 'artBinary|one is a red giant=binaryScale|they orbit each other=orbitDiagram',
  8: 'dwarfScale|the bestknown=siriusPhoto|heavier still=massLimit',
  9: 'rocheDiagram|it swirls into=artDisc|year after year=layerBuild',
  10: 'layerBuild|when they pass=ignition|but here it cannot=runawayLoop|it is a thermonuclear=blastSpeed',
  11: 'compareSN|the red giant keeps=cycleDiagram|only a handful=recurrentList',
  12: 'timeline|add 80 years=projection',
  13: 'lc1946',
  14: 'wake|the same thing had=compareCurves',
  15: 'dip|to the astronomer=predict|nasa called it=nightWatch',
  17: 'calendar2024|other predictions followed=orbitPhase|that gave a list=missedList',
  18: 'fourPoints|the dip in=dipCompare',
  19: 'fuelGauge|before=highStates|on that reasoning=fuelForecast',
  20: 'odds|the star had also=renewed',
  21: 'sunSky',
  22: 'crownBefore|a new star will=crownAfter|it will not last=visibility',
  23: 'glastPhoto|nasas fermi telescope=gammaSky|it had a red giant=v407Art|since then=fermiNovae',
  24: 'rsophPhoto|fermi caught=shockDiagram|closer and brighter=distanceCompare',
  25: 'tpyxPhoto|around gk persei=gkperPhoto|a recent estimate=massBudget',
  26: 'crownQuiet|its light takes=lightTravel|somewhere in that=crownEnd',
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
  lc1946: ['1.06:560:380', '1.06:740:340'],
  wake: ['1.12:820:300', '1.1:500:380'],
  timeline: ['1.06:760:360'],
  projection: ['1.06:760:330'],
  fadeWeek: ['1.12:520:340'],
  rocheDiagram: ['1.12:820:370', '1.1:480:370'],
  skyMap: ['1.12:640:460', '1.1:420:360'],
  missedList: ['1.06:700:340'],
  fuelForecast: ['1.12:780:360'],
  compareSN: ['1.12:940:340', '1.1:340:340'],
  highStates: ['1.12:600:300', '1.1:600:460'],
  massLimit: ['1.12:900:360'],
  orbitDiagram: ['1.12:640:360'],
  odds: ['1.1:380:360', '1.1:900:360'],
  dipCompare: ['1.12:640:330'],
  layerBuild: ['1.12:640:420'],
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/t-crb/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/t-crb/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 't-crb',
  frameMethod: 'tCrbFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
