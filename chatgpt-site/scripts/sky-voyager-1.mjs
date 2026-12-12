// Render "Voyager 1, One Light-Day Away". Each change of view is cued from a phrase in
// the recorded take: node sky-voyager-1.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'openPlate|a radio command=signalTrip|but four days=carrierOnly|by the end of this film=pbdHero|welcome to=title',
  2: 'launchPhoto|but voyager 1 was=twinRoutes|both rode a rare=alignment',
  3: 'earthMoon|thirteen years later=pbdTease',
  4: 'modelPhoto|solar panels=rtg|its radio transmitter=transmitter',
  5: 'jupiterPhoto|the great red spot=grsPhoto|on the 5th of march=jupiterFlyby',
  6: 'ioPlume|it was a plume=ioPlumeZoom|more plumes soon=ioLoki',
  7: 'saturnPhoto|its pictures showed=ringletsZoom|but the most important=titanPhoto',
  8: 'titanBend|the pictures showed=titanPhoto|still voyager 1 learned=nitrogen',
  9: 'crescentPhoto|then it climbed north=climbNorth|in february 1998=pioneerRace',
  10: 'turnAround|on the 14th of february=familyPhoto|the sun sits at=familySix',
  11: 'pbdOriginal|switched off its cameras=camerasOff|sagan called the picture=pbdQuote|nasa reprocessed=pbdRevisited',
  12: 'recordPrep|a committee chaired=recordContents|the cover is engraved=pulsarMap|it will be about=recordCloseup',
  13: 'helioBuild',
  14: 'shockZoom',
  15: 'particles2012',
  17: 'eruption|voyagers plasma wave=bellPitch|and the note was high=spectro',
  18: 'interstellarMap|on a different route=twoExits',
  19: 'humStrip|this is still what=twoInstruments',
  20: 'garbled|after months of work=memoryChip|readable engineering data=teamPhoto',
  21: 'powerCurve|voyager 1s cosmic ray=offTimeline',
  22: 'tenLamps|they called it=bigBang',
  23: 'lightScale|the night before=esbPhoto',
  24: 'dssPhoto|engineers used that tone=carrierTrack|to find the fault=records1981',
  25: 'resetData|at this distance=roundTrip',
  26: 'powerFade|will not notice=coasting|in the words of=ambassador',
  27: 'senses|we still do not know=helioWindsock|and beyond it=oortCloud',
  16: 'credits',
};
const archives = {};
// music-only holds after the big reveals (Io, Pale Blue Dot, interstellar, it spoke again)
const pads = { 6: 2.3, 11: 2.3, 18: 2.5, 25: 2.3 };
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

const voiced = (n) => n === 16 || existsSync(join(work, String(n).padStart(2, '0') + '.words.json'));
const edits = {};
for (const [key, spec] of Object.entries(plan)) {
  const n = Number(key),
    tag = key.padStart(2, '0'),
    [first, ...cuts] = spec.split('|');
  const times = ['0 ' + first];
  if (cuts.length && voiced(n)) {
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
  signalTrip: ['1.05:640:340', '1.05:640:380'],
  earthMoon: ['1.05:640:340', '1.05:640:380'],
  twinRoutes: ['1.05:640:340', '1.05:640:380'],
  alignment: ['1.05:640:340', '1.05:640:380'],
  rtg: ['1.05:640:340', '1.04:640:380'],
  transmitter: ['1.05:640:340', '1.04:640:380'],
  jupiterFlyby: ['1.05:640:340', '1.05:640:380'],
  titanBend: ['1.05:640:340', '1.05:640:380'],
  climbNorth: ['1.05:640:340', '1.04:640:380'],
  pioneerRace: ['1.05:640:340', '1.05:640:380'],
  turnAround: ['1.05:640:340', '1.05:640:380'],
  familySix: ['1.05:640:340', '1.05:640:380'],
  pbdOriginal: ['1.05:640:340', '1.04:640:380'],
  recordContents: ['1.05:640:340', '1.05:640:380'],
  pulsarMap: ['1.05:640:340', '1.04:640:380'],
  helioBuild: ['1.05:640:340', '1.05:640:380'],
  shockZoom: ['1.05:640:340', '1.04:640:380'],
  particles2012: ['1.05:640:340', '1.05:640:380'],
  eruption: ['1.05:640:340', '1.05:640:380'],
  bellPitch: ['1.05:640:340', '1.05:640:380'],
  interstellarMap: ['1.05:640:340', '1.04:640:380'],
  twoInstruments: ['1.05:640:340', '1.05:640:380'],
  memoryChip: ['1.05:640:340', '1.04:640:380'],
  powerCurve: ['1.05:640:340', '1.05:640:380'],
  tenLamps: ['1.05:640:340', '1.04:640:380'],
  bigBang: ['1.05:640:340', '1.04:640:380'],
  lightScale: ['1.05:640:340', '1.05:640:380'],
  carrierTrack: ['1.05:640:340', '1.04:640:380'],
  resetData: ['1.05:640:340', '1.04:640:380'],
  roundTrip: ['1.05:640:340', '1.04:640:380'],
  powerFade: ['1.05:640:340', '1.04:640:380'],
  senses: ['1.05:640:340', '1.04:640:380'],
  helioWindsock: ['1.05:640:340', '1.04:640:380'],
  oortCloud: ['1.05:640:340', '1.04:640:380'],
};
for (const [key, spec] of Object.entries(edits)) {
  const n = Number(key);
  if (n === 16 || !voiced(n)) continue;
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/voyager-1/narration.md', import.meta.url)), 'utf8');
const order = [...story.matchAll(/^## (\d+) · /gm)].map((m) => Number(m[1])).concat(16);
const wordsIn = Object.fromEntries([...story.matchAll(/^## (\d+) · [^\n]+\n\n([^\n]+)/gm)].map((m) => [Number(m[1]), m[2].split(/\s+/).length]));
const chapterLength = (n) => (n === 16 ? 11 : voiced(n) ? probe(join(work, String(n).padStart(2, '0') + '.mp3')) + (pads[n] ?? 0.32) : wordsIn[n] / 3.1 + 0.32);
const offsets = {},
  leads = {};
let clock = 0,
  previous;
for (const n of order) {
  offsets[n] = clock;
  const length = chapterLength(n);
  const first = edits[n].split(',')[0].split(' ')[1];
  if (previous && !first.includes('@')) leads[n] = previous;
  const last = edits[n].split(',').at(-1).split(' ');
  previous = last[1].includes('@') ? undefined : { key: last[1], frames: Math.round((length - Number(last[0])) * 24) };
  clock += length;
}
// Every recorded word with its episode time, so a shot can trigger on a phrase.
const timeline = [];
for (const n of order) {
  if (n === 16 || !voiced(n)) continue;
  const raw = JSON.parse(readFileSync(join(work, String(n).padStart(2, '0') + '.words.json'), 'utf8')).words;
  for (const w of raw) if (w.type === 'word') timeline.push([clean(w.text), +(offsets[n] + w.start).toFixed(3)]);
}
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/voyager-1/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = (process.argv.length > 3 ? process.argv.slice(3).map(Number) : order).filter((n) => {
  if (!voiced(n)) console.log('skipping chapter ' + n + ': not voiced yet');
  return voiced(n);
});
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'voyager-1',
  frameMethod: 'voyagerFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
