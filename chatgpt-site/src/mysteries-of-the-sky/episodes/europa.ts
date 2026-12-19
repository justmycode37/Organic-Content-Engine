// "The Moon With More Water Than Earth" (Europa). Galileo, Voyager, Juno,
// Hubble, Webb, Cassini, Europa Clipper and Juice images are real, palette-graded;
// globes are drawn from the USGS Voyager–Galileo map; chains, cross-sections,
// trajectories and spacecraft are schematic; plumes are artist's impressions.
// Lime marks one measured number while it is spoken: Juno's 29 km shell.
import { setTimeline, episodeFrame, arriveByMosaic, lockCamera } from './aurora-core.ts';
import words from './europa/words.json';
import { ready } from './europa/kit.ts';
import { scenesA } from './europa/scenes-a.ts';
import { scenesB } from './europa/scenes-b.ts';

setTimeline(words as [string, number][]);
Object.assign(window, { motionAssetsReady: ready });
const scenes = { ...scenesA, ...scenesB };
lockCamera(['openPlate']);
arriveByMosaic([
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
  'enceladusPhoto',
  'saltLabPhoto',
  'webbSpacePhoto',
  'junoOxygen',
  'junoStripPhoto',
  'junoGillPhoto',
  'junoClosePhoto',
  'sruPhoto',
  'junoCresPhoto',
  'junoBjornPayoff',
  'clipperRoomPhoto',
  'launchHPhoto',
  'juicePhoto',
  'ganymedeAurora',
  'junoCresFinal',
  'bookend',
]);
Object.assign(window, { europaFrame: episodeFrame(scenes) });
