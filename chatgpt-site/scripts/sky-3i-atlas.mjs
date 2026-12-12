// Render "Not From Here" (3I/ATLAS). Each change of view is cued from a phrase in
// the recorded take: node sky-3i-atlas.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'openPlate|it fell into=moneyShot|its heart is=nucleusTease|and its methane=dhTease|welcome to=title',
  2: 'atlasPhoto|the telescope belongs=atlasD|the dot sat=sagittarius|it was reported=mpcRows',
  3: 'precovery|with weeks of positions=orbitSnap',
  4: 'conics',
  5: 'speedBars|falling inward=periSpeed|that is fast enough=earthMoon|a comet from the far=fallRest',
  6: 'threeVisitors|it was found on the way=lucyPhoto|bright enough to=lucyD',
  7: 'hubbleJuly|from a solid body=hubbleJulyD|the dust hid=sizeRange',
  8: 'discSide|one study found=ageBar',
  9: 'plateSpin|so when it falls=birthCert',
  10: 'webbAug|each kind of=webbAugD|the cloud around=co2Ratio|mapping the sky=spherexPhoto',
  11: 'niSpectrum|but together with=geminiTail',
  12: 'marsPass|reconnaissance orbiter=hirisePhoto|from about thirty=hiriseD',
  13: 'tgoPhoto|one camera team=tgoD|even nasas perseverance=persevPhoto|for the first time=persevD|the pictures were=marsTrio',
  14: 'behindSun|the best views=coronagraph|soho=sohoPhoto',
  15: 'geminiSouth|it was much=geminiSouthD|this picture from=geminiSouth|a whole fleet=fleet',
  17: 'alienCard|it sheds dust=evidence|and when radio=gbtPhoto|they heard nothing=radioQuiet',
  18: 'earthPass|hubble looked again=hubbleNov|with stars streaked=hubbleNovD|by then the=hubbleNovD2',
  19: 'webbTwoWays|these maps show=webbMaps',
  20: 'albedoPair|astronomers reported=nucleusReveal',
  21: 'atoms|a team using webb=waterDH|they also measured=carbonAge',
  22: 'methaneBars|the comet that europes=c67pPhoto|our own comets formed=coldScale',
  23: 'birthplace|it was then thrown=ejected',
  24: 'outbound',
  25: 'rubinPhoto|is expected to=rubinD|seeing one early=earlyWarning|visiting one would=interceptor',
  26: 'geminiEnd|but its speed=clues|the question it cannot=lostStar|the next mystery=nextStars',
  16: 'credits',
};
const archives = {};
const pads = { 26: 2.6 };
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
  orbitSnap: ['1.05:640:340'],
  threeVisitors: ['1.05:640:340'],
  earthPass: ['1.05:640:360'],
  clues: ['1.05:640:330'],
  earlyWarning: ['1.05:640:340'],
  webbTwoWays: ['1.06:420:340', '1.05:900:340'],
  evidence: ['1.05:420:340', '1.05:860:320'],
  alienCard: ['1.05:640:340'],
  dhTease: ['1.06:520:330', '1.05:820:360'],
  speedBars: ['1.06:520:330', '1.05:800:360'],
  methaneBars: ['1.06:560:330', '1.05:800:330'],
  waterDH: ['1.06:560:330', '1.05:800:340'],
  carbonAge: ['1.06:760:360', '1.05:520:380'],
  ageBar: ['1.06:760:360', '1.05:520:380'],
  mpcRows: ['1.06:900:360', '1.05:480:360'],
  sagittarius: ['1.06:820:360', '1.05:600:330'],
  coldScale: ['1.06:700:300', '1.05:700:420'],
  conics: ['1.06:560:360', '1.06:900:330'],
  precovery: ['1.06:500:300', '1.05:800:360'],
  discSide: ['1.06:760:360', '1.06:520:360'],
  plateSpin: ['1.06:640:330', '1.05:760:380'],
  birthCert: ['1.06:560:330', '1.05:820:360'],
  niSpectrum: ['1.06:500:340', '1.06:780:340'],
  marsPass: ['1.06:700:330', '1.05:560:400'],
  behindSun: ['1.06:640:330', '1.05:760:380'],
  coronagraph: ['1.06:820:300', '1.05:640:360'],
  fleet: ['1.06:560:380', '1.05:780:330'],
  radioQuiet: ['1.06:520:330', '1.05:780:360'],
  albedoPair: ['1.06:820:330', '1.05:460:350'],
  birthplace: ['1.06:640:360', '1.05:820:330'],
  ejected: ['1.06:700:360', '1.05:900:300'],
  outbound: ['1.06:520:380', '1.05:760:330'],
  interceptor: ['1.06:640:380', '1.05:900:300'],
  lostStar: ['1.06:820:330', '1.05:640:380'],
  co2Ratio: ['1.06:520:330', '1.05:820:330'],
  sizeRange: ['1.06:640:340', '1.05:700:360'],
  atoms: ['1.06:480:340', '1.06:860:340'],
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/3i-atlas/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/3i-atlas/words.json', import.meta.url)), JSON.stringify(timeline));
if (process.env.SHOTS) {
  for (const n of order) console.log(n, edits[n]);
  process.exit(0);
}
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: '3i-atlas',
  frameMethod: 'atlas3iFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
