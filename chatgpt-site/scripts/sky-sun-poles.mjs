// Render "The First Images of the Sun's Poles". Each change of view is cued from a phrase in
// the recorded take: node sky-sun-poles.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'coldPole@0|and until twenty twentyfive=coldSdo@6|nobody had ever=coldLaunch@10.5|from outside the plane=coldClimb@3|for over four hundred years=coldViews@0|the poles stayed=rimSliver|though the suns=rimMemory|to see them=climbTease|by the end=promise|this is mysteries=title',
  2: 'eclipticPlane|so from earth=viewFromEarth|measuring the magnetic=coinRim',
  3: 'velocityTurn|doing it with=deltaV|they borrowed=slingTease',
  4: 'ulyssesDeploy|it flew out=ulyssesRoute|ulysses became the=ulyssesArt',
  5: 'windDial|pouring out of dark=coronalHole',
  6: 'ulyssesTimeline|in june two thousand=ulyssesEnd',
  7: 'cycleCurve|at the quiet end=barMagnet|nasa calls it=seedPole',
  8: 'sunspotPairs|when the spots break=conveyor',
  9: 'flipCaps|astronomers have tracked=rimPixels|which raises a question=flipQuestion',
  10: 'solarMax|months earlier=may2024|storms like these=spaceWeather|no one can forecast=polesForecast',
  11: 'closerOrHigher|nasas parker=parkerPhoto|it passed about=parkerPerihelion|but parkers orbit=parkerFlat',
  12: 'wispr|the thin boundary=currentSheet|parker can fly=sheetFly',
  13: 'footLaunch@13.5|it launched=footRise@11|its front is=soloShield|because at its closest=perihelionMap|its telescopes look=soloDoors|getting close was=campfires',
  14: 'soloVenus|each time it swings=venusLadder|through all of that=oldAngle',
  15: 'mosaicHero|but look at the top=mosaicPoles|400 years of solar=archiveEcho',
  17: 'flyby2025|but for the first=viewLift|in midmarch=pointing|and solar orbiter took=tiltHero',
  18: 'footPole@0|where every older=southPoleZoom|in visible light=phiVisible|in the magnetic map=footMag@9|and a month later=northPole',
  19: 'footMag@0|made by the=magnetogram',
  20: 'bothPoles|another team tracked=networkDrift|the conveyor had been=conveyorEnd',
  21: 'slantView|the best views=orbitWindow|the fast wind=openList',
  22: 'flyby2026|each step trades=viewLadder',
  23: 'seedGrowth|and this time=highWatch|whether the seed=stormySun',
  24: 'flowCells',
  25: 'recap|our star is not=sphereTurn|the next mystery=venusBridge',
  16: 'credits',
};
// Real footage, already moving at frame 0 (owner rule 2026-12-19): the cold open, the launch,
// the first look at the pole and the moving magnetic map. Clips are pre-cut and graded to
// 1280x720/24 fps in the work folder (foot-*.mp4); captions and credits ride on PNG overlays.
const FOOT = ['coldPole', 'coldSdo', 'coldLaunch', 'coldClimb', 'coldViews', 'footLaunch', 'footRise', 'footPole', 'footMag'];
const archives = { coldPole: 'foot-coldPole3', coldSdo: 'foot-coldSdo', coldLaunch: 'foot-launchRise', coldClimb: 'foot-venus', coldViews: 'foot-coldViews', footLaunch: 'foot-launchPad', footRise: 'foot-ascent', footPole: 'foot-footPole2', footMag: 'foot-mag2' };
const archiveOverlays = Object.fromEntries(FOOT.map((k) => [k, join(work, 'ov-' + k + '.png')]));
// music-only holds after the big reveals: title sting, the first polar image, the mess, the bridge
const pads = { 1: 2.0, 17: 1.8, 18: 2.3, 19: 2.0, 25: 2.5 };
const clean = (s) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9 ]/g, '')
    .trim();
const probe = (f) =>
  Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));

const voiced = (n) => n === 16 || existsSync(join(work, String(n).padStart(2, '0') + '.words.json'));
const edits = {};
for (const [key, spec] of Object.entries(plan)) {
  const n = Number(key),
    tag = key.padStart(2, '0'),
    [first, ...cuts] = spec.split('|');
  const times = ['0 ' + first];
  if (cuts.length && voiced(n)) {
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
// own clock keeps running across these cuts. Photo scenes keep their own push.
const photoScenes = new Set(['soloDoors', 'seedPole', 'viewFromEarth', 'oldAngle', 'bothPoles', 'slantView', 'openList', 'archiveEcho', 'archive', 'rimSliver', 'title', 'ulyssesDeploy', 'ulyssesArt', 'coronalHole', 'may2024', 'parkerPhoto', 'wispr', 'soloLaunch', 'campfires', 'soloVenus', 'mosaicHero', 'mosaicPoles', 'tiltHero', 'southPoleZoom', 'phiVisible', 'magPeek', 'northPole', 'magnetogram', 'stormySun', 'venusBridge', 'recap', 'credits']);
const framings = Object.fromEntries(
  Object.values(plan)
    .flatMap((s) => s.split('|').map((p) => p.split('=').at(-1)))
    .filter((k) => !photoScenes.has(k) && !k.includes('@'))
    .map((k) => [k, ['1.02:620:350', '1.02:660:370']]),
);
for (const [key, spec] of Object.entries(edits)) {
  const n = Number(key);
  if (n === 16 || !voiced(n)) continue;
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/sun-poles/narration.md', import.meta.url)), 'utf8');
const order = [...story.matchAll(/^## (\d+) · /gm)].map((m) => Number(m[1])).concat(16);
const wordsIn = Object.fromEntries([...story.matchAll(/^## (\d+) · [^\n]+\n\n([^\n]+)/gm)].map((m) => [Number(m[1]), m[2].split(/\s+/).length]));
const chapterLength = (n) => (n === 16 ? 11 : voiced(n) ? probe(join(work, String(n).padStart(2, '0') + '.mp3')) + (pads[n] ?? 0.32) : wordsIn[n] / 3.1 + 0.32);
const offsets = {},
  leads = {};
let clock = 0,
  previous;
for (const n of order) {
  offsets[n] = clock;
  const length = chapterLength(n);
  const first = edits[n].split(',')[0].split(' ')[1];
  if (previous && !first.includes('@')) leads[n] = previous;
  const last = edits[n].split(',').at(-1).split(' ');
  previous = last[1].includes('@') ? undefined : { key: last[1], frames: Math.round((length - Number(last[0])) * 24) };
  clock += length;
}
// Every recorded word with its episode time, so a shot can trigger on a phrase.
const timeline = [];
for (const n of order) {
  if (n === 16 || !voiced(n)) continue;
  const raw = JSON.parse(readFileSync(join(work, String(n).padStart(2, '0') + '.words.json'), 'utf8')).words;
  for (const w of raw) if (w.type === 'word') timeline.push([clean(w.text), +(offsets[n] + w.start).toFixed(3)]);
}
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/sun-poles/words.json', import.meta.url)), JSON.stringify(timeline));
// Every cut with its episode time and whether a canvas shot comes before it, so the
// scenes can fade their type out ahead of a tile transition.
const cutList = [];
for (const n of order) {
  if (!voiced(n)) continue;
  const list = edits[n].split(',').map((c) => c.split(' '));
  list.forEach(([at, key], i) => {
    const before = i ? list[i - 1][1] : leads[n]?.key;
    cutList.push([+(offsets[n] + Number(at)).toFixed(3), key, before && !before.includes('@') ? 1 : 0]);
  });
}
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/sun-poles/cuts.json', import.meta.url)), JSON.stringify(cutList));
const ids = (process.argv.length > 3 ? process.argv.slice(3).map(Number) : order).filter((n) => {
  if (!voiced(n)) console.log('skipping chapter ' + n + ': not voiced yet');
  return voiced(n);
});
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  archiveOverlays,
  entry: 'sun-poles',
  frameMethod: 'sunPolesFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
