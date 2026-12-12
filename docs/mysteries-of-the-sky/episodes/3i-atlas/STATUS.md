# 3I/ATLAS ("Not From Here"): production status

**r2 shipped 2026-12-12 (712.3 s), not posted.** r1 (705.8 s) was reviewed by Opus at 80/100; r2 applies that review (see `reviews/r1/review-opus.md`). Re-voiced for r2: ch22 (methane ≈ 3.2 %, ≈ 13×) and ch23 ("Both teams suggest"). Review copies: `reviews/r1/r1.mp4`, `reviews/r2/r2.mp4`.

r1 notes: Titan voice (via monid): 25 chapters, 686 s.
Final cut is 705.8 s (11:46) at 1280×720 with audio.

- mp4: `~/Movies/Mysteries of the Sky/Ready to Post/Not From Here/Not From Here.mp4`
- review copy: `artifacts/mysteries-of-the-sky/3i-atlas/reviews/r1/r1.mp4`
- thumbnail: `~/Movies/Mysteries of the Sky/Ready to Post/Not From Here/Not From Here - Thumbnail.png`
  (re-made after the ship step: "NOT|FROM|HERE" on Gemini North)
- YouTube title: Everything We Now Know About 3I/ATLAS

## Review (real take)

The cue check against the real words.json is clean (alternate digit cues removed).
All chapters were checked on contact sheets (`~/.cache/mots-tools/3i-atlas/sheets/real/`).
Long photo holds (10–20 s) were broken up with detail crops (`*D` scenes) and a three-photo
`marsTrio` panel, plus framings on `orbitSnap`, `threeVisitors` and `earthPass`.
Four diagram shots still run 8.5–10 s (`hubbleJuly`, `alienCard`, `nucleusReveal`, `birthplace`);
each has labels appearing during the shot.
The renderer skips existing `video-NN.mp4` files: move a chapter's file aside before re-rendering it.
Pre-fix chapter renders are in `~/.cache/mots-tools/3i-atlas/before-fix/`.
`episodeFrame()` is fixed upstream, so this episode now uses it directly.

## Shorts candidates (real chapter durations)

- "A rover on Mars photographed a visitor from another star." [A view from Mars, Ten thousand times fainter]: 26.5 + 30.5 = 57.0 s
- "Its ice holds more heavy hydrogen than any methane ever measured around the Sun." [A record in the methane, A frozen birthplace]: 27.5 + 28.8 = 56.3 s (r2 takes)
