// Render "What the Apollo Landing Sites Look Like Today". Each change of view is cued from a phrase in
// the recorded take: node sky-apollo-sites.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  // Cold open on moving NASA film (owner rule 2026-12-19): TV flag planting, the Apollo 16 flag and its shadow from orbit while that line is said, descent, then the dated LROC frame.
  1: 'flagtv@0|easy to find=flagProof|the first flag ever=desc16@0|this is where it stood=a11Open|in this film=sixSites|half a century=thenNow|this is mysteries=title',
  2: 'footprintQ|in june 2009=scan|from about 50=pixelGrid',
  3: 'sunLow|when the sun sits low=shadowTrig|objects too small=shadowFind',
  4: 'eagleLeg|neil armstrong and buzz=evaClock|in that time=easepPhoto|aldrin standing=flagBoot|armstrong took most=visor',
  5: 'walktv@0|fits inside=a11Today|the descent stage of eagle=a11Map',
  6: 'a11Gone|at three of the later=threeFlags|buzz aldrin gave=flagWindow|it had been planted=blast|so the first flag=flagDown',
  7: 'a12Wide|surveyor 3 a robotic=surveyorCrater|on the 19th of november=landingGap|on their second moonwalk=surveyorBean|their photograph shows=bothCraft',
  8: 'a12Orbit|the darker trails=soilFlip|a visit that lasted=a12Trails',
  9: 'surveyorCam|scientists who examined=paint|they looked hard=pits|but on the side facing=sandblast|the worst damage=bothCraft2',
  10: 'a14Lm|alan shepard=coneRoute|the slope was steep=coneFlank|they turned back=coneBoulder|from orbit their trail=coneOrbit',
  11: 'hadley|dave scott and jim=roverOdo|in this photograph=irwin|from orbit the descent=a15Orbit',
  12: 'a16Wide|john young and charlie=a16Odo|in one famous frame=youngJump|charlie duke left=familyPhoto|from orbit the lander=a16Orbit',
  13: 'a17FlagPhoto|gene cernan and harrison=cernanRover|schmitt found soil=orangeSoil|on the fourteenth of december=schmittFlag|before climbing in=liftoffTv|so its camera=lift17@0|that was fiftyfour=since72',
  14: 'lowPass|this is taurus littrow=a17Orbit|almost forty years=a17Wider',
  15: 'rehook|at apollo seventeen=flag17|line those images up=flipbook|these moving shadows=scoreboard|at tranquility base=flip11',
  17: 'earthMoon|it is not a question=magnify|light passing through=aperture|the rule is simple=formula',
  18: 'circles2km|the hubble space=circlesHubble|something that small=detect|to see the descent=circles45|even the largest=mirrorBars',
  19: 'easep16@0|apollo eleven fourteen and fifteen=lrrrPhoto|retroreflectors that send=cornerCube|observatories in france=laserPhoto|by the time a=laserFan|one pulse carries=photons',
  20: 'ranging|they show that the moon=recession|the mirrors are the last=easepMirror|a study in two thousand ten=fading|the most likely culprit=dustFilm',
  21: 'flagsQ|on the moon there is no air=uvSky|and the ground swings=thermo|many people expect=fadeGuess',
  22: 'grains|by comparing images=blink|their estimate=garden|that is roughly 100=faster',
  23: 'haloPhoto|as each lander came=desc23@0|the disturbed ground=haloMap|a japanese orbiter=kaguya',
  24: 'sivbArc|the orbiter has found=sivb4|irregular scars=sivb17Win|most of the ascent=ascent|five decades later=sivb15Win',
  25: 'askCalm|these orbital images=publicImg|japans kaguya orbiter=kaguyaAgain|observatories in france italy and germany=easepAgain|and the three hundred and eighty-two=rocks|each line of evidence=sixPoints',
  26: 'artemisCrew|the first people to see=earthsetA|at their closest=closest|but they photographed=farSide|including the great rings=orientale|and watched a crescent=earthsetB|for a few hours=artemisEnd',
  27: 'footprintEnd|the top two=blurAway|the descent stages=hardware|one question is still open=flagend@0|the only way=a11End',
  16: 'credits',
};
// Footage clips cut by ~/.cache/mots-tools/apollo-sites/footage-prep.py into the work folder.
const archives = { flag16: 'ft-flag16', orbit16: 'ft-orbit16', flagtv: 'ft-flagtv', desc16: 'ft-desc16', walktv: 'ft-walktv', easep16: 'ft-easep16', desc23: 'ft-desc23', lift17: 'ft-lift17', flagend: 'ft-flagend' };
const archiveOverlays = Object.fromEntries(Object.entries(archives).map(([id, f]) => [id, join(work, f + '.png')]));
const pads = { 5: 2.0, 6: 2.0, 8: 1.8, 10: 1.8, 14: 2.6, 15: 2.0, 18: 1.6, 19: 2.0, 22: 1.0, 26: 1.8, 27: 3.2 };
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
// Alternate framings were dropped: with the camera drift they cropped the
// 104 px caption margin. Each scene carries its own cue-timed changes instead.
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/apollo-sites/narration.md', import.meta.url)), 'utf8');
const order = [...story.matchAll(/^## (\d+) · /gm)].map((m) => Number(m[1])).concat(16);
const offsets = {},
  leads = {};
let clock = 0,
  previous;
for (const n of order) {
  offsets[n] = clock;
  const length = n === 16 ? 14 : probe(join(work, String(n).padStart(2, '0') + '.mp3')) + (pads[n] ?? 0.32);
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/apollo-sites/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = process.argv.length > 3 ? process.argv.slice(3).map(Number) : order;
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  archiveOverlays,
  entry: 'apollo-sites',
  frameMethod: 'apolloSitesFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
