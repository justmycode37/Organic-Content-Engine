// Render "The Last Photos From the Surface of Venus". Each change of view is cued from a phrase in
// the recorded take: node sky-venus.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'openPlate|built to last=bigClock|in that time=panoColor|four days later=v14First|in more than=noCamera|its clock will=clockIntro|before it stops=promise|this is mysteries=title',
  2: 'lookHere|and the horizon=scanGeom',
  10: 'coverPop|then two cameras=scanBuild|one camera first=programs|every picture=scanBuild',
  11: 'colorTrue|that is mostly the light=skyFilter|that is why the lander=chartCrop|even so the true=balance',
  12: 'drill|explosive charges opened=samplePath|and xrays=oxideBars',
  13: 'micTrace|up at the cloud tops=superRotation|pictures taken about=dustRing',
  14: 'clock32|outside its sensors=gauges|every minute from here=twinApproach|to understand why=rewind',
  3: 'marinerGlobe|it is nearly=sizeCompare|in 1967=venera4',
  4: 'landerLine|in december 1970=venera7|then on the 22nd=v9Strip|one of its two=halfView|the rocks are=v9Strip',
  5: 'v10Strip|venera 9 sent data=durations|each one talked=relay',
  6: 'oven|the air pressure=depth|that air is almost=fluid|high above=cloudDeck',
  7: 'orbits|and its bright clouds=albedo|and yet its surface=hotter|the reason is the air=greenhouse',
  8: 'thermos|on our clock=clock60',
  9: 'descent|that should sound fatal=raindrop',
  15: 'v14Probe|one of its own camera=lensCap',
  17: 'payoff',
  18: 'radarDiagram|nasas magellan=stripMap|in october 1994=magellanEnd',
  19: 'eistlaPhoto|flat pancake=pancakePhoto|and giants like=maatPhoto|but the craters=craterMap',
  20: 'idunnPhoto|two scientists compared=ventChange|a 2024 study=sifPhoto|in april 2026=lookAngle',
  21: 'globeOrange|on the western flank=pitPlan|its radar echoes=tubeSection|the team suggests=tubeExtent',
  22: 'wisprFirst|looked at the night side=wisprSecond|the rock is so hot=glowDiagram|dark patches are=wisprLabels|for the first time=wisprPair',
  23: 'phosphine|then the doubts=ppbChart|none of it=disputed',
  24: 'tempProfile|but those clouds=acidDrop|in 2026 headlines=abstractCard',
  25: 'davinci|nasas veritas=missions|but in washington=budget',
  26: 'clock127|venera 13s signal=signalNoise|but remember venera 9=relay13|down on the=lastStripes|and the open question=openQuestion',
  27: 'gallery|but far beyond=titanTease',
  16: 'credits',
};
const archives = {};
const pads = { 4: 1.6, 17: 2.2, 21: 1.6, 22: 1.6, 26: 2.0 };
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
  venera4: ['1.1:640:420', '1.08:760:300'],
  thermos: ['1.12:560:360', '1.1:760:340'],
  greenhouse: ['1.1:640:300', '1.08:640:440'],
  descent: ['1.1:520:300', '1.1:560:480'],
  oxideBars: ['1.08:640:380'],
  relay: ['1.1:700:360'],
  tubeSection: ['1.1:640:420'],
  scanGeom: ['1.1:460:380'],
  samplePath: ['1.1:640:360'],
  programs: ['1.08:640:360'],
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/venus/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/venus/words.json', import.meta.url)), JSON.stringify(timeline));
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/venus/chapters.json', import.meta.url)), JSON.stringify(order.map((n) => [n, +offsets[n].toFixed(3)])));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'venus',
  frameMethod: 'venusFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
