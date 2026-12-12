# Beyond Pluto: remaining steps (blocked on voice)

Script, sources, images, scenes and plan are done. A full draft render using a
placeholder macOS `say` take is in `artifacts/mysteries-of-the-sky/new-horizons/draft-work/`.
That take is for QA only and must not be shipped.

The real Titan take is blocked because the ElevenLabs quota is used up
(121026 of 121026 characters). It resets on **24 Dec 2026, 19:57 CET**.
The monid fallback balance is about $0.24, which is not enough.

Run from the repository root once voicing is possible:

```sh
python3 scripts/mysteries-episode-voices.py new-horizons artifacts/mysteries-of-the-sky/new-horizons/work
# Total must be at least 600 s (the placeholder was about 724 s).
cd chatgpt-site
node scripts/sky-new-horizons.mjs ../artifacts/mysteries-of-the-sky/new-horizons/work 99   # writes words.json, then errors on 99.mp3 (expected)
cd ..
python3 scripts/mysteries-cuecheck.py chatgpt-site/src/mysteries-of-the-sky/episodes/new-horizons/words.json chatgpt-site/src/mysteries-of-the-sky/episodes/new-horizons.ts
# The cue check does not scan onx(...) phrases. Grep for onx( and check those phrases too.
# Fix plan cues in sky-new-horizons.mjs if the ASR spelling differs.
cd chatgpt-site
zsh ../scripts/mysteries-renderslot.sh node scripts/sky-new-horizons.mjs ../artifacts/mysteries-of-the-sky/new-horizons/work
cd ..
python3 scripts/mysteries-frames.py ~/.cache/mots-tools/new-horizons/final-NN.jpg 6 artifacts/mysteries-of-the-sky/new-horizons/work/video-NN.mp4 ...
zsh scripts/mysteries-renderslot.sh zsh scripts/mysteries-ship.sh new-horizons "Beyond Pluto" 7
python3 scripts/mysteries-thumbnail.py ~/.cache/mots-tools/new-horizons/pluto-wide.jpg \
  "$HOME/Movies/Mysteries of the Sky/Ready to Post/Beyond Pluto/Beyond Pluto - Thumbnail.png" "BEYOND|PLUTO" 0.5 0.5 1.0
```

Then recompute the durations of the Shorts candidates from the real take.
