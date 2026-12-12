// Render "Cassini's Final Dives". Each change of view is cued from a phrase in
// the recorded take: node sky-cassini.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'openPlate|two days later=plungeStreak|to protect a small=plumeOpen|welcome to=title',
  2: 'launchPhoto|no rocket could=cruise|almost seven years=arrival',
  3: 'rosette|cassini flew past titan=tallies|and the very last=lastBend',
  4: 'separation|titans air is mostly=descent',
  5: 'hFishPhoto|pale highlands=hRiverPhoto|huygens landed on=hSurfaceShot|it is still the most=farthest',
  6: 'methaneCycle',
  7: 'lakesPhoto|they were lakes and seas=ligeiaPhoto|cassini even bounced=radarEcho',
  8: 'glintGeometry|it was the first time=glintPhoto|the real surprise=encApproachPhoto',
  9: 'encSize|its magnetometer noticed=fieldDrape',
  10: 'fountainsPhoto|they rose from four=geysersPhoto|over the next=geyserCount|together they throw=eRing',
  11: 'wobble|beneath the ice=oceanArtPhoto',
  12: 'jetBluePhoto|so cassini did something=flythrough|and tiny grains=silica',
  13: 'deepPass|it detected molecular=hydrogen|the best explanation=ventsPhoto',
  14: 'needs|a small frozen moon=tectonicPhoto',
  15: 'smiledPhoto|below the rings=smiledEarth',
  17: 'fuelGauge|an uncontrolled=drift|so the team chose=disposal',
  18: 'finaleArtPhoto|a final close pass=finaleOrbit|no one knew how=shield',
  19: 'diveCount|the gap turned out=overLimbPhoto',
  20: 'ringRain|it also found a new=beltAndField',
  21: 'weigh|rings that light=ringsVsMimas|the same measurements=windDepth',
  22: 'goodbyeKiss|in its last two=encSetPhoto|titan wrapped=lastTitanPhoto|the rings one more=ringscapePhoto|and then the patch=finalPhoto',
  23: 'entryStreak|radio waves take=lightDelay',
  24: 'grainHit|they found organic=spectrum',
  25: 'dragonfly|for enceladus=l4Plan',
  26: 'plumeEnd|cassini burned up so=jewelEnd',
  16: 'credits',
};
const archives = {};
const pads = { 22: 2.0 };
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
  cruise: ['1.08:640:360', '1.07:760:330'],
  rosette: ['1.08:600:380', '1.07:700:340'],
  descent: ['1.08:640:300', '1.07:760:420'],
  methaneCycle: ['1.08:520:360', '1.07:880:420'],
  radarEcho: ['1.08:640:420'],
  fieldDrape: ['1.08:640:380'],
  geyserCount: ['1.08:640:360'],
  eRing: ['1.08:640:380'],
  wobble: ['1.07:640:380'],
  flythrough: ['1.08:660:400'],
  needs: ['1.07:640:400'],
  drift: ['1.08:640:380'],
  finaleOrbit: ['1.07:600:380'],
  diveCount: ['1.08:620:380'],
  ringRain: ['1.07:640:380'],
  beltAndField: ['1.07:560:380'],
  lightDelay: ['1.07:640:380'],
  spectrum: ['1.07:640:420'],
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/cassini/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/cassini/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'cassini',
  frameMethod: 'cassiniFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
