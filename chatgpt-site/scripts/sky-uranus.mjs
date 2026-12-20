// Render "Uranus, the Weirdest Planet We've Only Visited Once". Each change of view is cued
// from a phrase in the recorded take: node sky-uranus.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'wSpin@1.5|and it may have=wMoons@6|the kind that comes=wSpin4@9.5|so how much=wClose@18.6|uranus lies on=oddTilt|neptune though much=oddCold|its magnetic field=oddField|and almost all=oddVisit|this film sorts=promise|this is mysteries=title',
  2: 'rollTops|earth leans=tiltCompare|lies almost flat=rollOrbit|its rings and its main=bullseye',
  3: 'seasonWheel|one pole points=poleSun|half an orbit later=seasonNight|the poles that means=polarClock|someone born=lifeline|only near the equinoxes=equinoxDay',
  4: 'impact|the rings and moons would=debrisDisk|another idea=lostMoon|nobody knows=twoIdeas',
  5: 'thermo|the surprise is neptune=neptunePhoto|receives less than=sunlight|planets glow=twinGlow|neptune makes up=ledgerNeptune',
  6: 'ledgerUranus|jupiter saturn=fourGiants|interior had gone cold=interiorCut|either way a single=textbook',
  7: 'grandTour|on the twentyfourth of january=flybyPhoto|four days later=newsDays',
  8: 'v2True|the color comes=methane|only by stretching=v2False|it was the height=summer1986',
  9: 'kao|were waiting for=occTrack|something narrow and dark=ringsAppear',
  10: 'ringCount|and as dark as charcoal=charcoal|the brightest=epsilon|found two more rings=v2Rings|in 2005 hubble=outerRings',
  11: 'newMoons|miranda is only=mirandaPhoto|old cratered plains=mirandaClose|one cliff=verona|but voyagers other=quietMoons',
  12: 'earthField|at uranus voyager=fieldPhoto|does not come from=offsetDipole|at the cloud tops=fieldStrength|as uranus spins=swingField',
  13: 'auroraField|called a magnetosphere=bubble|at uranus the tilted=corkscrew',
  14: 'belts|yet the magnetosphere=emptyPlasma|at uranus there was=deadMoons|for nearly 40 years=brokeRules',
  15: 'crescent|in 2024 a team=reanalysis|the days before it arrived=daysBefore',
  17: 'windGauge|it had squashed=squeeze|on the side facing=volumeLoss',
  18: 'calendar100|a squeeze like that=plasmaOut|it could also drive=electronsIn|if voyager two had=twoBubbles|one of the strangest=wTiming@3',
  19: 'moonsAgain|webb has found carbon=arielPhoto|a study of mirandas=mirandaOcean',
  20: 'ledgerRevised|the other also found=fluxCard|that same year hubble=hstAurora|more than a decade=auroraPanels|17 hours 14 minutes=dayClock',
  21: 'seasonsSince|uranus reached equinox=equinox2007|hubble images taken=opalStrip|northern summer is=northSummer',
  22: 'wRings@24|in infrared light=webbRings|later that year=webbWide',
  23: 'webbClose|reflected sunlight carries=fingerprint|and the small moons=kbMatch|and the ice signatures=depthGradient|to the team these=visitorHint',
  24: 'twoOrigins|perhaps it was the body=impactDebris|or perhaps later on=tidalBreak|either way the dark=beyondNeptune|the question from=openQuestion',
  25: 'exposures|it was a new moon=newMoonPhoto|it circles about=moonOrbits|even at its closest=tooFaint|it is the twentyninth=count29',
  26: 'webbAurora|the upper atmosphere=hotLayer|cooling a trend=coolingTrend',
  27: 'onePass|in 2022 the=decadal|an orbiter could=orbiterLoops|a probe would=probeDrop|the original plan=launchWindows',
  28: 'verdict|but the empty=verdictTiming|one spacecraft=farewell|what uranus is like=stillUnknown|uranus has a twin=twin',
  16: 'credits',
};
// Real moving footage for the cold open and two later beats, graded through the episode palette:
// ESA/Webb weic2602c (rotation time-lapse) twice in ch01; NASA/Webb's S/2025 U1 discovery
// time-lapse (moons orbiting) in ch01 and ch18; ESA/Webb weic2310a only where it really moves
// (its zoom from 18.6 s) in ch01 and ch22.
const archives = { wMoons: 'footage-s2025u1', wTiming: 'footage-s2025u1', wSpin: 'footage-weic2602c', wSpin4: 'footage-weic2602c', wClose: 'footage-weic2310a', wRings: 'footage-weic2310a' };
const lut = (name) => 'lut3d=file=' + join(homedir(), '.cache/mots-tools/uranus', name + '.cube');
const push = (rate) => `zoompan=z='1+${rate}*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1280x720:fps=24`;
const spin = 'colorlevels=rimin=0.09:gimin=0.09:bimin=0.09,scale=1472:828,crop=1280:720,' + lut('glass-lut-lo');
const archiveFilters = {
  wSpin: 'setpts=PTS/1.25,fps=24,' + spin,
  wSpin4: 'setpts=PTS/1.4,fps=24,' + spin,
  wMoons: 'setpts=PTS/1.6,fps=24,scale=1600:900,crop=1280:720,' + lut('glass-lut'),
  wTiming: 'fps=24,scale=1600:900,crop=1280:720,' + lut('glass-lut'),
  wClose: 'setpts=PTS/2,fps=24,' + lut('glass-lut'),
  wRings: push(0.004) + ',' + lut('glass-lut'),
};
const credit = (k) => join(work, 'credit-' + k + '.png');
const archiveOverlays = { wMoons: credit('moons'), wTiming: credit('moonstiming'), wSpin: credit('spin'), wSpin4: credit('spin4'), wClose: credit('close'), wRings: credit('zoom') };
// music-only holds after the big reveals (broken rules, the squeeze verdict, Webb's rings, the visitor, the new moon)
const pads = { 14: 1.6, 18: 2.4, 20: 2.2, 22: 2.0, 24: 2.3, 25: 1.8, 26: 2.0 };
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
      if (at < 0 && process.env.UR_LENIENT) { console.log('proof: chapter ' + tag + ' lacks cue ' + phrase); continue; }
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
const framings = Object.fromEntries(
  ['oddVisit', 'promise', 'tiltCompare', 'rollOrbit', 'bullseye', 'seasonWheel', 'polarClock', 'equinoxDay', 'impact', 'lostMoon', 'twoIdeas', 'thermo',
   'sunlight', 'ledgerNeptune', 'ledgerUranus', 'interiorCut', 'grandTour', 'flybyPhoto', 'newsDays', 'v2True', 'summer1986', 'kao', 'occTrack', 'v2Rings',
   'quietMoons', 'fieldPhoto', 'offsetDipole', 'bubble', 'corkscrew', 'belts', 'emptyPlasma', 'crescent', 'reanalysis', 'daysBefore', 'windGauge', 'squeeze',
   'twoBubbles', 'mirandaOcean', 'ledgerRevised', 'opalStrip', 'webbRings', 'webbWide', 'fingerprint', 'twoOrigins', 'tidalBreak', 'openQuestion', 'exposures',
   'newMoonPhoto', 'moonOrbits', 'webbAurora', 'onePass', 'decadal', 'launchWindows', 'verdict', 'farewell', 'twin', 'stillUnknown', 'dayClock', 'seasonsSince']
    .map((k) => [k, ['0.94:640:340', '0.96:640:384']]),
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/uranus/narration.md', import.meta.url)), 'utf8');
const order = [...story.matchAll(/^## (\d+) · /gm)].map((m) => Number(m[1])).filter((n) => n !== 16).concat(16);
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/uranus/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = (process.argv.length > 3 ? process.argv.slice(3).map(Number) : order).filter((n) => {
  if (!voiced(n)) console.log('skipping chapter ' + n + ': not voiced yet');
  return voiced(n);
});
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  archiveFilters,
  archiveOverlays,
  entry: 'uranus',
  frameMethod: 'uranusFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
