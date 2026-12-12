// Render "The Universe Is Expanding at Two Different Speeds". Each change of view is cued from a phrase in
// the recorded take: node sky-hubble-tension.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'openPlate|from galaxies like=galaxy73|from the oldest light=cmb67|both measurements are=twoNumbers|the james webb=webbN5584|by the end=gapQuestion|the universe is expanding at=title',
  2: 'expansion|it comes in an odd=unitCard',
  3: 'hubblePortrait|for decades afterwards=historyChart|remember her name=freedmanPhoto',
  4: 'twoRoads',
  5: 'ladder1|as earth orbits=parallax|the european gaia=gaiaPhoto|hubble added careful=rsPup',
  6: 'eclipsing|and in the galaxy=m106Photo|clouds of water=maserDisk',
  7: 'plRelation|cepheids in the anchor=ladder2|then hubble found=ngc5584Hosts',
  8: 'snPhoto|they can be seen=ladder3|then hundreds of=hubbleFlow',
  9: 'riessPhoto|they published their most=result73|and it did not=mismatch',
  10: 'cmbTime|the european planck=planckPhoto|the map looks like=cmbSpots',
  11: 'soundRings|comparing how big=angleRuler|feed this into=result674',
  12: 'gapChart|physicists describe how=sigmaBell|this disagreement is called=tensionTitle',
  13: 'ladder2|cepheids in distant=hstField',
  14: 'launchPhoto|with a mirror=webbMirror|team turned it=fieldA|they checked about=ngc5468Photo|measurements matched=matchChart|what remains is=riessQuote',
  15: 'freedmanPhoto2|her team suspected=outskirts|and their answer=not73',
  17: 'cmd',
  18: 'result704|their carbon stars=cchpLine|the same telescope=sameTelescope',
  19: 'threeMethods|they argued that=sampleSelect|both teams are careful=bothTeams',
  20: 'lensPhoto|when a distant quasar=lensDiagram|in october=result711',
  21: 'ligoPhoto|and telescopes found=kilonovaPhoto|the waves gave=sirenDiagram|this standard siren=sirenResult',
  22: 'earlyStart|telescopes in chile=telescopes|the dark energy spectroscopic=desiPhoto|every method that=earlyAll',
  23: 'localStack|compared with the=sevenSigma|so either the=forkCard',
  24: 'edeChart|a smaller ruler=rulerShrink|it is an elegant=actNo',
  25: 'voidMap',
  26: 'udfPhoto|if the two roads=roadsEnd|more lenses more=futureTools',
  27: 'twoNumbers|webb confirmed=fieldEcho|yet the gap=finalQuestion|the next mystery=bridge',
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/hubble-tension/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/hubble-tension/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'hubble-tension',
  frameMethod: 'hubbleTensionFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
