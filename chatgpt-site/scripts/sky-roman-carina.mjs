// Render "The Carina Nebula in a Billion Pixels" (Roman's first-light Carina mosaic). Each
// change of view is cued from a phrase in the recorded take:
//   node sky-roman-carina.mjs <work> [chapter ids...]   (id 99 only writes words.json)
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  // Cold open: real, already-moving footage cuts (owner rule), then Webb's picture shrinks into the mosaic.
  1: 'fRoman@16.25|and webbs=webbShrink|@7.1=fLaunch@9.5|which needed=nineHours|tonight we go=levelsDive|is this cloud=questionRim|this is mysteries=title',
  2: 'mirrorCompare|the difference is=focalPlane|it sees about=fovCompare|and now works=l2Diagram',
  3: 'releasePlate|pointed at just=threeFields|the mosaic combines=filters|stitched together=pixelCount',
  4: 'screens|almost all of=yourScreen|so we will=levelMap',
  5: 'level1|nicknamed the=jewelPhoto|the colors are=trueColor|and infrared=dustSlip|that is why=eastPhoto|and look at=spikeStar',
  6: 'esoWide|the carina nebula is=hcarinaPhoto|the main nebula=skyContext|for now roman=northEdge',
  7: 'level2|a few of=clusterRing|that has pushed=bubbleSection|where the starlight=rimPhoto',
  8: 'collect|if that is=chainReaction',
  9: 'reveal|telling these=twoStories|in 2015=daleCard',
  10: 'fRoman@25.21|follow the=level3|in july=webbPhoto|and here is=webbInRoman',
  11: 'triptych|in 2008=hubblePhoto|in 2022 webb=webbDeep|and now roman=romanCliffs',
  26: 'ridgeGlow|ultraviolet light from=ionFront|which is why=ridgeSteam|but the same=squeeze',
  12: 'diffraction|hubbles secondary=spikeDiagram|every 12pointed=spikeReal',
  13: 'level4|in 2022 a=reiterJets|before webb only=jetCount|by comparing=properMotion',
  14: 'level5|one pixel spans=pixelSolar|and there are=pullOut|no closeup can=rehook',
  15: 'closeupProblem|to ask whether=needMap|in twenty thirteen=census',
  17: 'sharpCompare|is one of romans=jetPhoto|elsewhere in=embeddedPhoto',
  18: 'galaxyPhoto|and in another=pnPhoto|so one picture=threeMarkers',
  19: 'pointsToAnswer|the youngest stars=cocoon|so astronomers=ageMap',
  20: 'predictions|if the clumps=noPattern|that is why=manyBubbles',
  21: 'etaContext|in the 1840s=brightRank|it threw off=etacarPhoto|astronomers expect=etauvPhoto',
  22: 'missionStart|then its galactic=surveyStrip|that survey will=wholeNebula|and a ten=armTrace',
  23: 'notObsolete|the way forward=relay|the survey tells=relayEnd',
  24: 'climb',
  25: 'finalQuestion|the honest answer=both|the real question=counting|the next mystery=bridge',
  16: 'credits',
};
const archives = { fRoman: 'fRoman', fWebb: 'fWebb', fLaunch: 'fLaunch' };
// Picture only (the source music is licensed), credited on screen.
const archiveOverlays = {
  // The Roman credit fades in after 1.5 s, so frame 0 of the cold open is clean picture.
  fRoman: join(work, 'credit-roman-fade.mov'),
  fWebb: join(work, 'credit-webb.png'),
  fLaunch: join(work, 'credit-launch.png'),
};
// A breath after the big reveals.
const pads = { 10: 1.2, 14: 2.0, 24: 2.0, 25: 1.4 };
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
      // '@seconds=scene' cuts at a fixed time in the take (fast footage cuts).
      if (phrase.startsWith('@')) {
        times.push(phrase.slice(1) + ' ' + scene);
        continue;
      }
      const terms = clean(phrase).split(' ');
      const at = said.findIndex((_, i) => i > last && terms.every((w, j) => said[i + j] === w));
      if (at < 0) throw new Error('Chapter ' + tag + ' has no recorded cue for ' + phrase);
      times.push(raw[at].start + ' ' + scene);
      last = at;
    }
  }
  edits[n] = times.join(',');
}
// Long diagram beats get alternate framings (gentle push-ins), cut on word
// boundaries about every six seconds; the scene's own clock keeps running.
const framings = {
  mirrorCompare: ['1.05:640:360'],
  focalPlane: ['1.05:640:360'],
  screens: ['1.05:640:360'],
  levelMap: ['1.05:640:360'],
  chainReaction: ['1.05:640:360'],
  reveal: ['1.05:640:360'],
  twoStories: ['1.08:640:360'],
  diffraction: ['1.05:640:360'],
  spikeDiagram: ['1.05:640:360'],
  needMap: ['1.05:640:360'],
  census: ['1.05:640:360'],
  pointsToAnswer: ['1.05:640:360'],
  cocoon: ['1.05:640:360'],
  ageMap: ['1.05:640:360'],
  predictions: ['1.05:640:360'],
  manyBubbles: ['1.05:640:360'],
  surveyStrip: ['1.05:640:360'],
  counting: ['1.05:640:360'],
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/roman-carina/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/roman-carina/words.json', import.meta.url)), JSON.stringify(timeline));
if (process.env.MOTS_EDITS) writeFileSync(process.env.MOTS_EDITS, JSON.stringify({ edits, offsets }, null, 1));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
if (ids.length === 1 && ids[0] === 99) process.exit(0);
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  archiveOverlays,
  entry: 'roman-carina',
  frameMethod: 'romanCarinaFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
