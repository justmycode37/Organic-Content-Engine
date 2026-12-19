// Render "The Only Photos Ever Taken on Titan's Surface". Each change of view is cued from a phrase in
// the recorded take: node sky-titan.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'stonesOpen|the only photographs=onlyGround|a probe called=hazeFall|half of the pictures=halfLost|by the end=promise|this is mysteries=title',
  2: 'voyagerBall|titan is bigger=sizeCompare|its air is=airColumn|high above sunlight=hazeMaker|from space the=blankDisc',
  3: 'kscLift|it was a disc=probeCutaway|it had no engine=kscInterior|for seven years=mounted',
  4: 'smedsTest|he played=dopplerPitch|the receivers software=flybyChange',
  5: 'release|cassini looked back=probeDotShot|then huygens coasted=coast|nothing could be=sealed',
  6: 'entryClock|huygens hit=entryPlunge|within a few=decel|no one could=delay67',
  7: 'chuteSequence|from here the=descentClock|but 15 minutes=chuteSwap|a slower fall=batteryBudget',
  8: 'cameraSweep|at first there=hazeAll|the probe was swinging=swingSpin|the light was dim=lightLevel',
  9: 'twoChannels|but to send=splitImages|cassinis receiver for=deafReceiver|about 350=halfMosaic',
  10: 'windExperiment|on earth radio=gbtListen|the 100meter=dishNetwork',
  11: 'windLadder|over the whole=driftTrack',
  12: 'emerge|then shapes=shapesAppear|haze still hung=orangeGlass|but the pictures kept=sharper',
  13: 'shoreShot|pale highlands=shoreLabels|huygens had been=floatProbe|but the plain=dryPlain',
  14: 'lampOn|the probe was sinking=finalApproach|at 1138=touchdown',
  15: 'impact|a penetrometer=penetrometer|huygens dug=digBounce|later lab tests=dampSand',
  17: 'stonesReturn|the largest one=bigStone|the stones are probably=iceStones|huygens had landed=riverbed',
  18: 'notDry|its gas analyzer=methaneJump|the temperature was=coldGauge|huygens had found=floodplain',
  19: 'cassiniListens|but on earth=stillTalking|when parkes stopped=silent',
  20: 'mercView|many of the gaps=mercGaps|huygens had answered=bigQuestion',
  21: 'rainCycle|but the tropics=tropicsDry|in late september=delugeShot|over the following=fadeBack',
  22: 'northSeas|lakes and seas=seasRadar|the largest kraken=krakenSize|the second ligeia=ligeiaDepth|titan is the only=openLiquid',
  23: 'duneRadar|they are dunes=duneProfile|but they are not=organicSand|one of the great=shangriMap',
  24: 'tidalFlex|the best explanation=oceanModel|then in december=petricca|titans bulge lags=bulgeLag|an open ocean=slush',
  25: 'hcnCrystal|in 2026 the james=webbDip|and in december=almaDetect',
  26: 'webbKeckShot|a strong sign=convection|webb also made=methyl',
  27: 'dfArt|in 2026 engineers=dfBuild|it is scheduled=dfLaunch|it will land=dfRoute',
  28: 'dfOverviewShot|huygens landed on=recap|what titan is=openQ|for now these=stonesEnd',
  16: 'credits',
};
const archives = {};
const pads = { 1: 2.2, 14: 1.2, 17: 2.2, 20: 1.6, 28: 2.6 };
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
  stonesOpen: ['1.08:640:470'],
  onlyGround: ['1.07:900:360'],
  voyagerBall: ['1.1:640:330'],
  probeCutaway: ['1.08:560:380'],
  kscInterior: ['1.08:640:300'],
  mounted: ['1.08:640:320'],
  smedsTest: ['1.08:620:380'],
  dopplerPitch: ['1.08:760:360', '1.07:520:360'],
  flybyChange: ['1.08:660:380'],
  release: ['1.08:640:360'],
  decel: ['1.08:640:380'],
  chuteSequence: ['1.08:600:330'],
  cameraSweep: ['1.08:640:380'],
  deafReceiver: ['1.08:820:360'],
  windExperiment: ['1.08:640:360', '1.07:760:400'],
  dishNetwork: ['1.08:640:380'],
  windLadder: ['1.08:520:260', '1.08:560:520'],
  shoreLabels: ['1.1:560:340'],
  finalApproach: ['1.1:640:470'],
  penetrometer: ['1.08:640:440'],
  methaneJump: ['1.08:620:400'],
  cassiniListens: ['1.08:640:360'],
  iceStones: ['1.1:640:420'],
  mercView: ['1.1:700:330'],
  bigQuestion: ['1.1:640:300'],
  rainCycle: ['1.08:640:380'],
  delugeShot: ['1.08:760:360'],
  hcnCrystal: ['1.08:640:380', '1.07:760:340'],
  webbDip: ['1.08:820:380'],
  webbKeckShot: ['1.1:520:330'],
  methyl: ['1.08:640:380'],
  stonesEnd: ['1.06:640:400'],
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/titan/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/titan/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'titan',
  frameMethod: 'titanFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
