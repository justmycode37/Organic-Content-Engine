# 3I/ATLAS ("Not From Here"): production status

**Blocked on the voice.** On 2026-12-12 the ElevenLabs creator plan was used up
(121,026 of 121,026 characters), and it resets on **2026-12-24 at 19:57 CET**. The monid
fallback holds $0.24, which is not enough for about 13k characters. Script, sources, images,
scenes, plan and thumbnail are done. Every chapter has a full draft render that uses a
placeholder macOS `say` voice with proportional word timings (`artifacts/mysteries-of-the-sky/3i-atlas/draft/`),
for layout review only. Do not ship it.

## Finish once the quota resets (repo root)

```
ELEVENLABS_API_KEY="$(grep '^ELEVENLABS_API_KEY=' "/Users/benajaheger/Documents/museum of failures/Organic Content Engine/chatgpt-site/.env.motion" | cut -d= -f2- | tr -d '"' | tr -d "'")" \
  python3 scripts/mysteries-episode-voices.py 3i-atlas artifacts/mysteries-of-the-sky/3i-atlas/work
# expect ≈ 640 s of Titan (2,191 words); must be ≥ 600
cd chatgpt-site && node scripts/sky-3i-atlas.mjs ../artifacts/mysteries-of-the-sky/3i-atlas/work 99   # writes words.json, then errors on 99.mp3 (expected)
cd .. && python3 scripts/mysteries-cuecheck.py chatgpt-site/src/mysteries-of-the-sky/episodes/3i-atlas/words.json chatgpt-site/src/mysteries-of-the-sky/episodes/3i-atlas.ts
```

The scene file has alternate cue spellings for the real take ("10000 to", "14 times", "5%"),
next to the spelled-out forms. After the cue check, delete whichever form is MISSING.
The plan's cut phrases avoid numbers, "ATLAS" and UK spellings, but check them in the
real take's words.json (e.g. "nasas perseverance", "reconnaissance orbiter",
"the comet that europes").

Then render through the slot lock, review the sheets, and ship:

```
cd chatgpt-site && zsh ../scripts/mysteries-renderslot.sh node scripts/sky-3i-atlas.mjs ../artifacts/mysteries-of-the-sky/3i-atlas/work
cd .. && zsh scripts/mysteries-renderslot.sh zsh scripts/mysteries-ship.sh 3i-atlas "Not From Here" 6
python3 scripts/mysteries-thumbnail.py chatgpt-site/src/mysteries-of-the-sky/episodes/3i-atlas/gemini-north.jpg "$HOME/Movies/Mysteries of the Sky/Ready to Post/Not From Here/Not From Here - Thumbnail.png" "NOT|FROM|HERE" 0.53 0.47 1.5
```

(The ship step overwrites the thumbnail with a frame grab, so re-run the thumbnail command afterwards.)

## Review state (2026-12-12)

All 26 draft chapters (25 voiced + credits) were rendered and checked on contact sheets in
`~/.cache/mots-tools/3i-atlas/sheets/`. Fixes made: cut-off labels, the Perseverance frame
(now NASA's crosshair frame), the fleet layout, the alien-claim chapter structure, and two
added scenes (`earlyWarning`, `clues`). The draft cut with the placeholder voice is
`~/.cache/mots-tools/3i-atlas/draft-preview-PLACEHOLDER-VOICE.mp4` (730 s at `say` pace; Titan will run about 640 s).
Once the real take exists, look at every chapter again: shot lengths change with real timing.

`3i-atlas.ts` wraps `episodeFrame()` because the shared helper shrinks the cue-search window
across alternate framings (`left + t − T`), which made labels vanish after reframing cuts.
