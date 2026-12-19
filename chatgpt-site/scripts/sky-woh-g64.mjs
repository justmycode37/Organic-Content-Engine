// Render "The First Close-Up of a Star in Another Galaxy Is Changing". Each change of view is cued from a phrase in
// the recorded take: node sky-woh-g64.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'openPlate|for decades it=ladderFlash|now two teams=verdicts|in this film=eggQuestion|this is mysteries=title',
  2: 'eggToDot|on a dark night=paranalSky|our star sits=smashWhere|the light reaching=lightTrip|and through an ordinary=vistaDot',
  3: 'paranalUTs|the farther apart=baselines|together they act=virtualMirror|each pair measures=uvFill',
  4: 'eggData|that is smaller on=busMoon|yet at that distance=eggSolar|the picture was published=eggPress',
  5: 'eggTruth|onakas team suggested=twoShapers',
  6: 'ladderOpen|the first rung=sunPhoto|you could line up=earthsRow|yet even the earths=rulerIntro',
  7: 'rdorPhoto|its diameter is=rungRdor|in 2023 the alma=almaSky|and watched bubbles=rdorBubbles|put r doradus=rungRdorEarth',
  8: 'betelAlma|in the mid1990s=betelHst|its radius is about=rungBetel|a beam of light=lightCross',
  9: 'monsters|antares the heart=antaresPhoto|rw cephei in=rwCep|its radius is somewhere=rungRw',
  10: 'rungWoh|and ended the title=paperQ|in our solar system=rungWohOrbits|light would need two=lightCross2|and several billion=sunsInside|it gives out about=lumLamp',
  11: 'noEdge|rivals such as=vyPhoto|and the closeup shows=dustNotStar|what we can say=vistaRank|and one team now=rungTease',
  12: 'massBirth|burn through the hydrogen=coreClock|when it runs out=swell|cool gas glows red=colourTemp',
  13: 'oglePulse|with each beat=dustShells|then the heartbeat=ogleFalter',
  14: 'paranalEggHook|but a survey telescope=ogleSurvey|between mid2013 and=colourJump|in a single year=colourSwatch',
  15: 'prism|cool red supergiants=tioComb|spectra from 1986=specCards',
  17: 'paperAthens|has transformed from=redToYellow|its infrared spectrum=thermo|they call it the=quoteAthens',
  18: 'sameLight|their estimate of=rungShrink|they suggest two=twoCauses',
  19: 'heliumLine|so wohg64 is=binaryUV|nobody has seen=hiddenCompanion|but here is the=eggArtCallback',
  20: 'hrMap',
  21: 'phoenixTitle|keiichi onaka the=eggPairOhnaka|they had observed=saltLog',
  22: 'saltSpectra|their picture is=pairModel|and the systems total=lumSteady',
  23: 'longOrbit|that would fit the=shallowBands|it might even help=cocoonBinary|so for all their=agreement',
  24: 'ogleFade|even the athens team=n11Photo|so was it a=eggFinal|either way one=tarantulaPhoto',
  25: 'rvWiggle|second temperature=twoSpectra|and a second closeup=eggEpochs',
  26: 'fateTree|astronomers already suspect=missingProgenitors',
  27: 'sn87Photo|its star had been=blueRed|woh g64 could=lmcTwoMarks',
  28: 'eggArtEnd|whether that giant=verdicts2|the first closeup=paranalEggEnd|the next mystery=bridge',
  16: 'credits',
};
const archives = {};
const pads = { 1: 0.6, 5: 1.8, 17: 1.8, 22: 1.6, 24: 2.2, 28: 1.2 };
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
  verdicts: ['1.1:420:380', '1.1:860:380'],
  eggTruth: ['1.12:640:330', '1.1:600:420'],
  twoShapers: ['1.12:420:380', '1.12:900:380'],
  rulerIntro: ['1.1:500:380'],
  rungWoh: ['1.1:520:380', '1.1:800:300'],
  rungBetel: ['1.1:480:380'],
  noEdge: ['1.1:560:360', '1.12:720:300'],
  colourTemp: ['1.1:500:380', '1.1:820:420'],
  oglePulse: ['1.1:500:360', '1.1:860:360'],
  dustShells: ['1.1:420:380', '1.1:820:380'],
  ogleFalter: ['1.1:800:360'],
  tioComb: ['1.12:500:360', '1.12:860:360'],
  specCards: ['1.1:420:300', '1.1:820:480'],
  paperAthens: ['1.1:520:320', '1.1:700:400'],
  rungShrink: ['1.1:480:400'],
  twoCauses: ['1.12:420:380', '1.12:880:380'],
  hrMap: ['1.12:820:380', '1.12:560:300', '1.12:420:420'],
  eggPairOhnaka: ['1.1:520:360'],
  pairModel: ['1.1:460:380', '1.1:900:420'],
  fateTree: ['1.1:420:380', '1.12:860:300', '1.12:860:520'],
  rvWiggle: ['1.1:640:260', '1.1:640:480'],
  sn87Photo: ['1.1:560:380'],
  paranalSky: ['1.08:800:300'],
  paranalUTs: ['1.08:600:420'],
  eggData: ['1.1:640:420'],
  rdorPhoto: ['1.1:440:360', '1.1:840:360'],
  antaresPhoto: ['1.1:480:360'],
  rwCep: ['1.1:560:380'],
  rungWohOrbits: [],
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/woh-g64/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/woh-g64/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'woh-g64',
  frameMethod: 'wohFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
