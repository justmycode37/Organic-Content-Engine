// Render "Dimorphos: The Asteroid We Hit". Each change of view is cued from a phrase in
// the recorded take: node sky-dimorphos.mjs <work> [chapter ids...]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSkyChapters } from './sky-render-chapters.mjs';

const work = resolve(process.argv[2]);
const plan = {
  1: 'dA@0|four years later=hs@0|in twenty twentytwo=lk@0|crashed=hb@0|the push worked=liciaBlast|now a european=sh@0|and found a=heraCrater|by the end of this film=promise|this is mysteries=title',
  2: 'formsPair|this film follows=casePlan',
  3: 'didymosPhoto|dimorphos itself=pairScale|the two are about=orbitRing|neither of them=safeOrbit|that made the pair=practice',
  4: 'pointLight|we happen to view=edgeOn|every time dimorphos=eclipseClock|by timing them=tickTiming',
  5: 'dartArt|its body was=dartBox|it carried no=onlySpeed|dart launched=dartLaunch|its single instrument=dracoCam',
  6: 'liciaDart|on the 11th=release|liciacube dropped=twoRoutes|it had two cameras=twoCams',
  7: 'countdown|for hours its camera=oneDot|only 73 minutes=countdown2|two and a half=dracoPair',
  8: 'dC@0|a squat rounded=dracoFull|then the boulders=boulderSeq|the last complete=dracoPenult|the next picture=partialFrame|at 14 minutes=strike|the signal stopped=lossSignal|and the control=controlRoom',
  9: 'tntBeat|about three minutes=flyby58|its pictures show=aftermath|but the cloud also=dustSeq|the witness had seen=dustVeil',
  10: 'webbHubble|two days later=soarTail|months later hubble=hubbleBoulders|the biggest about=boulderSwarm|all of it had been=hubbleTail',
  11: 'successBar|as the eclipses=earlyTicks|the orbit had shrunk=periodCounter|later analysis=times25|dimorphos had also=orbitShrink',
  12: 'puzzle7|the extra push=recoilCone|scientists measure=betaLedger|its speed along=dvBeat',
  13: 'rubblePhoto|it is a rubble=rubblePile|computer models=paperPressure|hit something=sandVsRock|those models made=prediction',
  14: 'shapeMorph|then in 2026=occultation|they found that=sunOrbit|and dimorphos turned=densitySand',
  15: 'rehook|so the case had=suspects|telescopes could=backToScene',
  17: 'heraLaunch|hera carries=heraBuilt|a thermal camera=instruments|its brief is=massQ',
  18: 'mA@0|using its gravity=marsRoute|it turned its cameras=mB@0|for the team=mC@0',
  19: 'firstClose|their gravity is=slowLoops|and then one of=halfHidden',
  20: 'clockCallback|on the 23rd=eclipse1123|in december=shS@0|the tiny dips=dipToSpot',
  21: 'craterHero|it is not a neat=enlCrater|it stretches across=widthGauge|heras principal=michelQuote',
  22: 'shadowFace|the crater sits=enlShadow|inside it lies=cigar|and away from=compare|so which suspect=allThree',
  23: 'locked|now it is tumbling=tumbling|the mission team=craterPointing|a long exposure=bouldersHS',
  24: 'closer17|didymos which spins=didymosRidge|heras flybys=flybys',
  25: 'betaRange|hera will weigh=weighFlyby|then in january=cubesatsArt|juventas carries=juventasArt',
  26: 'timeQ|change an asteroids=nudgeGrowth|dart proved=twoAnswers',
  27: 'recap|the name came true=twoForms|what we still=unknowns|hera is still there=endPlate',
  16: 'credits',
};
// Real footage, prepared by scripts/sky-dimorphos-footage.sh into the work folder.
const archives = { dA: 'clip-dracoA', lk: 'clip-luke', hs: 'clip-heraSpin', hb: 'clip-hubble', sh: 'clip-shadow', shS: 'clip-shadowSlow', dC: 'clip-dracoC', mA: 'clip-marsA', mB: 'clip-marsB', mC: 'clip-marsC' };
// music-only holds after the big reveals (impact, the wound, the crater face, the eclipse)
const pads = { 1: 0.6, 8: 2.3, 15: 1.2, 20: 1.8, 21: 2.4, 22: 2.0, 27: 1.6 };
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
// own clock keeps running across these cuts.
// Push-in reframings are off for this episode: the shared helper's growing zoom
// pushed left-margin titles out of the 104 px safe area.
const framings = {};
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
const story = readFileSync(fileURLToPath(new URL('../../docs/mysteries-of-the-sky/episodes/dimorphos/narration.md', import.meta.url)), 'utf8');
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
writeFileSync(fileURLToPath(new URL('../src/mysteries-of-the-sky/episodes/dimorphos/words.json', import.meta.url)), JSON.stringify(timeline));
const ids = (process.argv.length > 3 ? process.argv.slice(3).map(Number) : order).filter((n) => {
  if (!voiced(n)) console.log('skipping chapter ' + n + ': not voiced yet');
  return voiced(n);
});
await renderSkyChapters({
  work,
  ids,
  edit: edits,
  archives,
  entry: 'dimorphos',
  frameMethod: 'dimorphosFrame',
  offsets,
  leads,
  pads,
  encode: { crf: '17', maxrate: '9000k', bufsize: '18000k' },
});
