// Render "Mercury, the Hardest Planet to Reach". Each change of view is cued from a phrase in
// the recorded take: node sky-mercury.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'oc@0|getting into orbit=ofb4@0|than sending=om2@0|past pluto=plutoFlash|in november=ocr@0|the european=burnFlash|by the end of this film=heatIce|this is mysteries=title',
  2: 'transitPhoto|the earth carries=sideways|to drop inward=dropIn|like a marble=bowl',
  3: 'hohmann|and mercury cannot help=smallWorld|it has no thick atmosphere=airless|whatever speed=racePast',
  4: 'fuelBar|for that nearly=fuelTank|add the push=noHarder|the european space agency=plutoPhoto|so engineers stopped=assistTease',
  5: 'assist|the planet gains=planetGain|the catch is time=yearsAhead',
  6: 'marinerCraft|it swung past venus=venusPhoto|venus bent its path=marinerRoute|on the 29th of march=marinerMercury',
  7: 'colombo|after the mercury flyby=clockwork|mariner 10 returned=threePasses|but the clockwork=halfMapped',
  8: 'bowShock|mercury has a global=fieldLines|a field like this=coreCut|and the next spacecraft=offsetTease',
  9: 'messengerLaunch|carrying a sunshade=messengerShade|to shed its speed=messengerSteps|on the 18th of march=firstOrbit',
  10: 'colorMap|it showed a world=plains|the vast caloris=caloris|and strange bright hollows=hollows|mercury was not the dead=limbColor|and at its poles=northMosaic',
  11: 'radarPole|on a planet where=heat430|here is the trick=tiltAxis|at the poles the sun=craterShadow',
  12: 'evidence3|in twenty twelve=iceMap|and in twenty fourteen=prokofiev',
  13: 'scarpPhoto|the biggest enterprise=enterprise|they are wrinkles=coreShrink|the whole planet contracts=thrustFault|estimates of how much=shrinkRange',
  14: 'lowPass|and found far smaller=youngScarps|that would make mercury=stillMoving|then on the 30th=impact',
  15: 'poleMcam|why is its center=offsetField|how much ice really=iceShadows|answering them meant=bepiTest|which meant making=callback',
  17: 'bepiLaunch|it was really a stack=stackExplode|at launch the whole=stackPhoto',
  18: 'ionThruster|at full power=coins|that sounds useless=pushAdds|per kilogram=efficiency',
  19: 'earthFlyby|venus in october=flybyStair|each pass used=orbitsMerge',
  20: 'mcamCams|on the first mercury=mcam1|and on the sixth=mcamPole',
  21: 'powerDrop|they brought thrust back=thrust90|the answer was=flyby4|just 165=stoddartShot|the price was=delayBar',
  22: 'c22@0|what happened next=capture|this is called=moonCompare',
  23: 'insertionBurn|partway through=burnStop|bepicolombo was in orbit=inOrbit',
  24: 'separation|and a radio dish=twoAtOnce|and there was a new=simbio',
  25: 'payoffWide|mio swings out=workOrbits|measuring from two=twoPoints|and a laser=laserMap',
  26: 'prokofiev2|most likely from=delivery|yet some of it=solarWind|nobody knows=mixQ|now that we are=heroEnd|next a planet=nextUranus',
  16: 'credits',
};
const archives = { oc: 'op-colors', ofb4: 'op-fb4', om2: 'op-m2', ocr: 'op-cruise', c22: 'p22-last' };
const pads = { 1: 1.6, 12: 2.2, 14: 2.2, 21: 1.2, 23: 2.0, 24: 2.5 };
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
// Alternate framings are off: a framed sub-shot cannot see later phrases.
const framings = {};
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/mercury/narration.md', import.meta.url)), 'utf8');
const order = [...story.matchAll(/^## (\d+) · /gm)].map((m) => Number(m[1])).concat(16);
const offsets = {},
  leads = {};
let clock = 0,
  previous;
for (const n of order) {
  offsets[n] = clock;
  const length = n === 16 ? 17 : probe(join(work, String(n).padStart(2, '0') + '.mp3')) + (pads[n] ?? 0.32);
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/mercury/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'mercury',
  frameMethod: 'mercuryFrame',
  offsets,
  leads,
  pads,
  creditsSeconds: 17,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
