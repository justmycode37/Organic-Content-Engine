// Render "The Last Images From Opportunity". Each change of view is cued from a phrase in
// the recorded take: node sky-opportunity.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'openPlate|the sky above=coldSun|a journalist later=quoteCard|but it did leave=panoPan|these are the=title',
  2: 'panoBuild|you can see=valleyPhoto|a few frames=greyPhoto',
  3: 'launchPhoto|engineers expected=plans',
  4: 'bounce|the team named=eagleOrbit|right in front=eaglePhoto',
  5: 'fromOrbit|a large deposit=hematiteMap',
  6: 'berriesPhoto|and they were spread=concretions',
  7: 'elcapPhoto|some layers showed=crossBed',
  8: 'toEndurance|the team took a risk=burnsPhoto|the same story=strata',
  9: 'purgatoryPhoto|engineers tested=stuckWheel',
  10: 'toVictoria|opportunity reached its rim=capeVerdePhoto|days later=victoriaOrbit',
  11: 'tau07Photo|its solar panels=powerDrop|then it drove down=capeVerdePhoto',
  12: 'sawtooth|opportunity photographed itself=selfies',
  13: 'toEndeavour|opportunity reached the rim=endeavourPhoto',
  14: 'homestakePhoto|this was not=veinDiagram',
  15: 'esperancePhoto|that mattered=phScale',
  17: 'odometer|the rover drove on=marathonPhoto',
  18: 'aging',
  19: 'percValleyPhoto|the question was=carvers|and spent the martian=winterSlope',
  20: 'marciPhoto|storms like this=feedback|over perseverance valley=darkSky',
  21: 'tauSimPhoto|on a clear=tauScale|last two pictures=lastSunPhoto',
  22: 'relay|among them=lastMsgPhoto|with its batteries=silence',
  23: 'clearing|there was opportunity=hirisePhoto|the team listened=calls',
  24: 'lastCommands|the next day=tally',
  25: 'panoPan|at the lower left=greyPhoto|below a corner=panelPhoto|up the slope=tour|and close by=tabularPhoto',
  26: 'proofs|and it showed that=siteChoice',
  27: 'percRecordPhoto|exploring the rim=race|drives itself=percPathPhoto',
  28: 'tubePhoto|it drilled=leopardPhoto|scientists reported=tubesPhoto',
  29: 'sampleReturn|so the open question=selfiePhoto',
  30: 'stillThere|its last pictures=lastSunEnd|its last panorama=panoEnd',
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/opportunity/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/opportunity/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'opportunity',
  frameMethod: 'opportunityFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
