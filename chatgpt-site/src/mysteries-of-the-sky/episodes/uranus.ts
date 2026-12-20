// "Uranus, the Weirdest Planet We've Only Visited Once". Webb, Hubble and Voyager 2
// images are real and palette-graded (the original colours return where the narration
// names a colour). Orbits, fields, magnetospheres, spectra and spacecraft are schematic.
import { setTimeline, episodeFrame, arriveByMosaic, cutTo } from './aurora-core.ts';
import words from './uranus/words.json';
import { ready, frameNow, mosaicKeys } from './uranus/kit.ts';
import { part1 } from './uranus/part1.ts';
import { part2 } from './uranus/part2.ts';

setTimeline(words as [string, number][]);
Object.assign(window, { motionAssetsReady: ready });
const scenes = { ...part1, ...part2 };
const mosaic = [
  'title', 'promise', 'poleSun', 'neptunePhoto', 'flybyPhoto', 'v2True', 'v2False', 'v2Rings', 'mirandaPhoto', 'mirandaClose', 'verona', 'fieldPhoto',
  'crescent', 'arielPhoto', 'hstAurora', 'auroraPanels', 'equinox2007', 'opalStrip', 'webbRings', 'webbWide', 'webbClose', 'newMoonPhoto', 'webbAurora',
  'farewell', 'twin', 'kao', 'equinoxDay', 'bullseye', 'auroraField',
];
arriveByMosaic(mosaic);
mosaic.forEach((k) => mosaicKeys.add(k));
cutTo(['oddTilt', 'textbook', 'probeDrop']);
const frame = episodeFrame(scenes);
Object.assign(window, {
  uranusFrame: (k: string, t: number, current?: { key: string; t: number; prev?: string; g: number; left: number }) => {
    frameNow.key = current?.key ?? k;
    frameNow.t = current?.t ?? t;
    frameNow.prev = current?.prev;
    return frame(k, t, current);
  },
});
