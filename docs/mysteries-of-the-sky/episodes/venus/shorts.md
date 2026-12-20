# Shorts candidates · The Last Photos From the Surface of Venus

Owner rule 2026-12-19: each Short opens on real footage that is already moving at frame 0. Each one below starts with a 1.5 s footage opener cut from the episode's archive clips (in `artifacts/mysteries-of-the-sky/venus/work/`), then runs the chapters unchanged. Crop the footage the way the episode does, so the burned-in dates fall outside the frame, and keep its credit line on screen.

## A · "Its own lens cap ruined the experiment" (ch15 + ch17, about 60 s)

- **Opener:** `arc-wispr.mp4` from 0 s, 1.5 s, slowed and cropped as in the episode (`setpts=1.75*PTS,crop=iw*0.5:ih*0.5:0:ih*0.25`), which keeps the second detector tile and the timestamp out of frame. Credit: "Venus night side · Parker Solar Probe WISPR, NASA/APL/NRL".
- **Body:** `video-15.mp4` (26.6 s), then `video-17.mp4` without its 2.2 s tail hold (about 31.2 s; it keeps the 1.8 s music-only hold after "…surface of Venus."). Total with the 1.5 s opener is about 59.3 s.
- **Hook line:** "The last camera to land on Venus brought a probe to test the ground. It measured its own lens cap."
- **Resolves:** why Venera 14's soil test failed. **Leaves open:** why no camera has looked at Venus from the ground since 1982.

## B · "Is Venus really orange?" (ch11 + ch12, about 60 s)

- **Opener:** `arc-hmi.mp4` from 16 s, 1.5 s, 2× speed with the episode's drifting crop (`setpts=PTS/2,crop=iw*0.72:ih*0.72:x='iw*0.2-t*26':y='t*6'`), the same frame as Thumbnail A. Credit: "2012 transit of Venus · NASA/SDO (HMI), NASA Goddard SVS".
- **Body:** `video-11.mp4` then `video-12.mp4` (92.6 s to 151.2 s in the episode, 58.7 s). Total is about 60.2 s, so trim the opener to 1.3 s.
- **Hook line:** "The only colour photos from the surface of Venus are orange. The rocks probably aren't."
- **Resolves:** the orange comes from the light filtered through the thick air, plus the drilled basalt sample. **Leaves open:** how long anything survives down there.

## Alternate · "Why is Venus hotter than Mercury?" (ch06 + ch07, 58.8 s)

- **Opener:** `arc-aia171.mp4` from 4.2 s, 1.2 s, cropped `crop=iw*0.8:ih*0.8:iw*0.2:0`. Credit: "2012 transit of Venus · NASA/SDO (AIA 171 Å), NASA Goddard SVS".
- **Hook line:** "Venus is almost twice as far from the Sun as Mercury, and hotter."
