// "The Moon With More Water Than Earth" (Europa). Galileo, Voyager, Juno,
// Hubble, Webb, Cassini, Europa Clipper and Juice images are real, palette-graded;
// globes are drawn from the USGS Voyager–Galileo map; chains, cross-sections,
// trajectories and spacecraft are schematic; plumes are artist's impressions.
// Lime marks one measured number while it is spoken: Juno's 29 km shell.
import { setTimeline, episodeFrame, arriveByMosaic, lockCamera, type Cue } from './aurora-core.ts';
import words from './europa/words.json';
import { ready, warmShadows, mosaicKeys } from './europa/kit.ts';
import { scenesA } from './europa/scenes-a.ts';
import { scenesB } from './europa/scenes-b.ts';

setTimeline(words as [string, number][]);
Object.assign(window, { motionAssetsReady: ready });
const all = { ...scenesA, ...scenesB };
// Every drawn frame gets the episode's warmer shadows (footage cuts are graded separately).
const scenes = Object.fromEntries(
  Object.entries(all).map(([k, fn]) => [k, (t: number, g: number) => (fn(t, g), warmShadows())]),
) as typeof all;
lockCamera(['chainIntro', 'webbPhoto', 'title']);
const mosaicIn = [
  'title',
  'jupiterPhoto',
  'voyagerPhoto',
  'ioPhoto',
  'galileoArrive',
  'chaosPhoto',
  'raftsPhoto',
  'galColorPhoto',
  'fossilOcean',
  'galileoYears',
  'theraPhoto',
  'greenlandPhoto',
  'hubblePhoto',
  'plumesPhoto',
  'webbPhoto',
  'junoNightPhoto',
  'saltLabPhoto',
  'webbSpacePhoto',
  'junoOxygen',
  'junoStripPhoto',
  'junoGillPhoto',
  'junoClosePhoto',
  'sruPhoto',
  'junoCresPhoto',
  'chainHolds',
  'ganymedeBridge',
  'junoBjornPayoff',
  'clipperRoomPhoto',
  'launchHPhoto',
  'juicePhoto',
  'ganymedeAurora',
  'junoCresFinal',
  'bookend',
];
arriveByMosaic(mosaicIn);
mosaicIn.forEach((k) => mosaicKeys.add(k));
const frame = episodeFrame(scenes);
// Keep the shot-local time beside the chained scene clock (see capA in kit.ts).
Object.assign(window, { europaFrame: (k: string, t: number, cur?: Cue) => frame(k, t, cur && { ...cur, local: cur.t } as Cue) });
