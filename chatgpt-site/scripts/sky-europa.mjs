// Render "The Moon With More Water Than Earth" (Europa). Each change of view is cued from a phrase in
// the recorded take: node sky-europa.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'J@2.0|as in all=E@0.6|nobody has ever=K@20|no probe has=J2@4.4|every piece of evidence=K2@27|@9.5=flashFlip|salt=K3@34|and jets of=J4@44|by the end=R@3|that chain of=L@2.15|which link broke=B@0.6|and what is on=FA@4|this is mysteries=title',
  2: 'sizeCompare|it circles jupiter=jupiterPhoto|where sunlight is=sunlight27|even at noon=coldSurface|by every simple rule=solidIce|the first clue=voyagerPath',
  3: 'voyagerPhoto|a bright=linesTrace|as if a giant=crackedEgg|just as strange=craterCompare|and on the scale=craterCompare~1.1:640:360',
  4: 'resonance|their regular tugs=tidalFlex|io closest to=ioPhoto|europa gets a gentler=gentler',
  5: 'galileoArrive|on europa=ridgesPhoto|chaos terrain=chaosPhoto|in conamara chaos=raftsPhoto|on earth=seaIce',
  6: 'chainMag|galileo carried a=galileoCraft|jupiters magnetic field is=tiltedField|as galileo passed=disturbance',
  7: 'twoWays|the two ideas make=flipPredict|margaret kivelsons team=galColorPhoto',
  8: 'flyby2000|jupiters field now pointed=compassFlip|ice does not conduct=conductors|the best explanation=oceanShell',
  28: 'chainNow|cracks and chaos could=fossilOcean|an induced field cannot=realTime|at the time=chainStrong',
  9: 'layersCut|gather all of=waterBalls',
  10: 'galileoYears|that raised a strange=contamination|so in september 2003=plunge',
  11: 'theraPhoto|they argued that=lensSection|if they are right=lensSection~1.1:640:360',
  27: 'greenlandPhoto|a small copy=ridgesEcho|radar found=sillSection|if europas double=pocketsGlobe',
  12: 'hubblePhoto|lorenz roth=plumeGfxPhoto|the kind of signal=splitWater|they estimated plumes=plumeHeight',
  13: 'transit|in ten passes=tenPasses|two years later=plumesPhoto|a reanalysis of=magBlip|and with the keck=nights17',
  14: 'Y@38|when webb looked=webbPhoto|juno flew past=junoNightPhoto|then in may=detectorJitter|small errors in=detectorJitter~1.05:640:420|their own confidence=confidence',
  15: 'brokenLink|either way=chainHolds',
  17: 'taraReal|in a laboratory=saltLabPhoto|in 2019=saltSpectrum|tara regio holds=saltCrystal',
  18: 'webbSpacePhoto|it was not spread=webbCO2|the teams concluded=co2Rise|one patch of ice=clueStack',
  19: 'threeNeeds|tides supply heat=threeNeeds~1.1:640:360|radiation at the surface=oxidants|juno measured the=junoOxygen|was about 1000=junoOxygen~1.08:760:300|salt may even=seafloor',
  20: 'junoStripPhoto|the closest anyone=junoGillPhoto|its camera filled=junoClosePhoto|and together they have=sruPhoto|on the scale of=junoCresPhoto',
  21: 'mwr|the cold=shell29|if the deeper ice=convect|even then=stillMore|the radiometer also=pores|reaching down=pores~1.06:640:360',
  22: 'caseChain|somewhere beneath this=junoBjornPayoff|sealed under ice=junoBjornPayoff~1.08:700:300',
  23: 'clipperRoomPhoto|europa clipper launched=launchHPhoto|with its solar arrays=clipperSpan|it swung past mars=cruise|taking our planets=earthViews',
  24: 'arrival|instead=petals|its radar will=radarCut|its magnetometer will=flipAgain|and if a plume=flyThrough',
  25: 'juicePhoto|it reaches jupiter=juiceTimeline|another moon that=ganymedeAurora|two spacecraft from=twoCraft',
  26: 'chainFinal|clipper and juice will=junoCresFinal|how deep it runs=junoCresFinal~1.07:820:420|as both spacecraft=bookend|and next door=ganymedeBridge|under about 150=ganymedeBridge~1.08:900:360',
  16: 'credits',
};
// Cold open: real NASA footage, already moving at frame 0 (owner rule 2026-12-19).
// Clips are cut to 720p/24 fps in the work folder; credits ride on PNG overlays.
// r2: frame 0 is real JunoCam imagery of Europa (Eichstädt's reconstruction of the 2022 flyby); the
// launch cuts come from NASA's 4K launch coverage, cropped clear of the broadcast graphics.
const archives = {
  J: 'fx-j30', J2: 'fx-j30', J3: 'fx-j30', J4: 'fx-jrt',
  K: 'fx-jrt', K2: 'fx-jrt', K3: 'fx-jrt',
  E: 'fx-lc-earth', R: 'fx-lc-lift', L: 'fx-lift', B: 'fx-lc-boost', FA: 'fx-lc-fair',
  // r4: ch14 opens on real JunoCam footage (moving, frame 0 of the chapter and of its Short), not the CGI plume pass
  Y: 'fx-jrt',
};
const footageGrade = 'eq=contrast=1.04:saturation=0.86:gamma=0.97,noise=alls=2:allf=t';
// JunoCam footage gets the same grade as Thumbnail A (a 3D LUT fitted to mysteries-thumbnail.py's
// palette grade on the thumbnail frame), so frame 0 and the thumbnail match.
const junoGrade = 'lut3d=file=' + join(homedir(), '.cache/mots-tools/europa/junothumb.cube') + ',noise=alls=2:allf=t';
// r4: the NASA plume-pass animation (Y) is graded into the plum dusk palette, so it does not jolt between shots.
const plumeGrade = 'curves=r=0/0.03 0.5/0.52 1/0.98:g=0/0.02 0.5/0.34 1/0.82:b=0/0.08 0.5/0.5 1/0.96,eq=saturation=0.9,noise=alls=2:allf=t';
const archiveFilters = Object.fromEntries(Object.keys(archives).map((k) => [k, /^[JKY]/.test(k) ? junoGrade : footageGrade]));
void plumeGrade;
const overlay = (name) => join(work, 'ov-' + name + '.png');
const archiveOverlays = {
  J: overlay('j0'), E: overlay('earth'), K: overlay('k1'), J2: overlay('j2'), K2: overlay('k2'), J3: overlay('j3'), K3: overlay('k3'), J4: overlay('j4'),
  R: overlay('lift'), L: overlay('tower'), B: overlay('boost'), FA: overlay('fair'), Y: overlay('plume'),
};
// Music-only holds after the big reveals.
const pads = { 8: 1.8, 28: 2.0, 9: 2.2, 14: 2.0, 18: 1.8, 20: 2.2, 21: 1.8, 22: 2.0, 23: 1.8 };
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
  archiveFilters,
  archiveOverlays,
  entry: 'europa',
  frameMethod: 'europaFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
