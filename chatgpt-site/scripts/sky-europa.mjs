// Render "The Moon With More Water Than Earth" (Europa). Each change of view is cued from a phrase in
// the recorded take: node sky-europa.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'openPlate|every piece of evidence=chainIntro|and what is on=launchFlash|this is mysteries=title',
  2: 'sizeCompare|it circles jupiter=jupiterPhoto|where sunlight is=sunlight27|at its equator=coldSurface|by every simple rule=solidIce|the first clue=voyagerPath',
  3: 'voyagerPhoto|a bright=linesTrace|as if a giant=crackedEgg|just as strange=craterCompare',
  4: 'resonance|their regular tugs=tidalFlex|io closest to=ioPhoto|europa gets a gentler=gentler',
  5: 'galileoArrive|on europa=ridgesPhoto|chaos terrain=chaosPhoto|in conamara chaos=raftsPhoto|on earth=seaIce',
  6: 'chainMag|galileo carried a=galileoCraft|jupiters magnetic field is=tiltedField|as galileo passed=disturbance',
  7: 'twoWays|the two ideas make=flipPredict|margaret kivelsons team=galColorPhoto',
  8: 'flyby2000|jupiters field now pointed=compassFlip|ice does not conduct=conductors|the best explanation=oceanShell',
  28: 'chainNow|cracks and chaos could=fossilOcean|an induced field cannot=realTime|at the time=chainStrong',
  9: 'layersCut|gather all of earths=waterBalls',
  10: 'galileoYears|that raised a strange=contamination|so in september 2003=plunge',
  11: 'theraPhoto|they argued that=lensSection',
  27: 'greenlandPhoto|a small copy=ridgesEcho|radar showed=sillSection|if europas double=pocketsGlobe',
  12: 'hubblePhoto|lorenz roth=plumeGfxPhoto|the kind of signal=splitWater|they estimated plumes=plumeHeight',
  13: 'transit|in 10 passes=tenPasses|and one candidate=plumesPhoto|a reanalysis of=magBlip|and with the keck=nights17',
  14: 'chainShake|when webb looked=webbPhoto|juno flew past=junoNightPhoto|then in may=detectorJitter|their own confidence=confidence',
  15: 'brokenLink|plumes are under=enceladusPhoto|a team suggested=sublimation|either way=chainHolds',
  17: 'taraGlobe|in a laboratory=saltLabPhoto|in 2019=saltSpectrum|tara regio holds=saltCrystal',
  18: 'webbSpacePhoto|it was not spread=webbCO2|the teams concluded=co2Rise|one patch of ice=clueStack',
  19: 'threeNeeds|radiation at the surface=oxidants|in 2024=junoOxygen|salt may even=seafloor',
  20: 'junoStripPhoto|the closest anyone=junoGillPhoto|its camera filled=junoClosePhoto|and together they have=sruPhoto|on the scale of=junoCresPhoto',
  21: 'mwr|the cold=shell29|if the deeper ice=convect|the ice is also=pores',
  22: 'caseChain|somewhere beneath this=junoBjornPayoff',
  23: 'clipperRoomPhoto|europa clipper launched=launchHPhoto|with its solar arrays=clipperSpan|it swung past mars=cruise|taking our planets=earthViews',
  24: 'arrival|instead=petals|its radar will=radarCut|its magnetometer will=flipAgain|and if a plume=flyThrough',
  25: 'juicePhoto|it reaches jupiter=juiceTimeline|another moon that=ganymedeAurora|two spacecraft from=twoCraft',
  26: 'chainFinal|clipper and juice will=junoCresFinal|as both spacecraft=bookend',
  16: 'credits',
};
const archives = {};
const pads = { 9: 1.6, 20: 2.2, 22: 1.8 };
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/europa/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/europa/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'europa',
  frameMethod: 'europaFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
