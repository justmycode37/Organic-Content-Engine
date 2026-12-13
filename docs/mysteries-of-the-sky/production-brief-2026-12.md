# Mysteries of the Sky · production brief for the December 2026 slate

This brief is for one builder agent per episode. Read all of it before starting. The research behind
the format is in `docs/mysteries-of-the-sky/youtube-niche-research-2026-12.md`; read sections 0, 2, 3 and 6.

Repo root: `/Users/benajaheger/.t3/worktrees/Organic Content Engine/t3-e85629de-92a68be22b125195`
(all paths below are relative to it). Several builders work in this same checkout at once:
touch only your own episode's files (listed under "Your files"). Do not commit, stash, reset or
switch branches; the parent agent commits.

## 1. What wins (apply to every episode)

- **Object first, result first.** The episode is about a famous object or mission and what we
  found. History (people, years) is act 2, the spine, never the opening or the title.
- **Cold open (0:00–0:15) on the money shot**: the single most striking real image, the same one
  the thumbnail uses, and one sentence that states the anomaly or stake. No "welcome" first.
- **Promise and open loop (0:15–0:45)**: say what the film will answer and hold one question for the
  end. Then "Welcome to Mysteries of the Sky." plus the episode title, kept short.
- **Acts**: set-up/discovery (1:00–4:00), complication with one strong mechanism diagram
  (4:00–7:30), a mid-point re-hook around 7:00 (second-best image or a reveal), then the modern
  payoff with the newest 2025–26 data, then close the opening loop, leave one real open question,
  and end with a one-line bridge ("The next mystery…") — no "like and subscribe".
- **Chapter titles are curiosity phrases** ("The signal that should not exist"), not "Background".
- **Honesty**: every claim checkable in `sources.md`; artist impressions labelled
  "artist's impression" on screen; never present art as a real image. No alien bait the film does
  not pay off. Timely facts below come from the research report: verify each against a primary
  source (NASA/ESA/ESO/JPL/paper) before scripting and fix anything that is wrong.
- **Vary the structure** between episodes (YouTube penalises mass-produced sameness): different
  opening images, different diagram ideas, different act shapes.

## 2. House style (unchanged, owner rules)

- Long form 10–15 minutes: the voiced chapters must total **≥ 600 s** (aim for 620–700 s;
  about 2,000–2,200 words in 22–26 chapters of 70–100 words each).
- Narrator Titan only (ElevenLabs, default settings via the voices script). No presenter.
- Real imagery from NASA/ESA/ESO/JPL/NOIRLab/Wikimedia Commons, palette-graded with `grade()`.
  Dusk palette: night `#040411`, plum `#2e1d2d`, wine `#63374a`, brick `#873f40`, coral `#c46d65`,
  indigo/lilac sky. Surfaces are gradients/fades, never one flat colour.
- **Chartreuse `#ddf65e` (`lime`) only for measured values** (numbers that were measured), never
  for sentences or emphasis.
- Reference-style opening: the first frame is the money-shot image framed on cream paper
  (`creamPaper` + `framed`), quickly overtaken by palette-graded mosaic tiles, then the scene.
- Little on-screen text, no per-shot titles. No composition may sit unchanged for more than about
  8 s: build-ons, pushes, morphs, reframes. Fill the frame; avoid tiny primitives in empty space.
- Diagrams are schematic and say so in the credits.

## 3. Pipeline (copy the closest existing episode and adapt)

Best templates: `dark-energy` (diagram-heavy cosmology) and `oumuamua` (object + orbit).

1. **Script** `docs/mysteries-of-the-sky/episodes/<slug>/narration.md`:
   - `# <On-screen title>` then one descriptive line, then chapters `## NN · Chapter title` each
     followed by one paragraph. Chapter 16 is reserved for credits (do not write it).
   - Chapter order in the file is playback order; numbering may be non-sequential.
   - Write numbers as words ("nineteen seventy-seven", "eighty-eight kilometres per second").
   - The first chapter is the cold open and ends with "Welcome to Mysteries of the Sky. …"
2. **Sources** `docs/mysteries-of-the-sky/episodes/<slug>/sources.md`: Markdown links
   `[label](https://…)` for every fact source and every image (with licence/credit).
3. **Images** into `chatgpt-site/src/mysteries-of-the-sky/episodes/<slug>/` as JPEG, longest side
   ≤ 2400 px (`sips -Z 2400`). Wikimedia Commons: `https://commons.wikimedia.org/wiki/Special:FilePath/<File>?width=2400`
   (PNG sources come back as PNG even when saved as .jpg; convert them). NASA: images-api.nasa.gov,
   photojournal.jpl.nasa.gov; ESA/ESO/NOIRLab have direct "large JPEG" links. Send a normal
   User-Agent such as `MysteriesOfTheSky/1.0 (educational video)`; do not add personal details.
   Check every image visually after download.
4. **Voices**: run from the repo root:
   ```
   ELEVENLABS_API_KEY="$(grep '^ELEVENLABS_API_KEY=' "/Users/benajaheger/Documents/museum of failures/Organic Content Engine/chatgpt-site/.env.motion" | cut -d= -f2- | tr -d '"' | tr -d "'")" \
     python3 scripts/mysteries-episode-voices.py <slug> artifacts/mysteries-of-the-sky/<slug>/work
   ```
   Never print the key. The script skips existing chapters; to re-voice a chapter delete its
   `NN.mp3`, `NN.words.json` and `NN.run` first. Sum the mp3 durations; if under 600 s, add a
   chapter or lengthen chapters and voice again.
5. **Plan** `chatgpt-site/scripts/sky-<slug>.mjs`: copy `sky-dark-energy.mjs`, replace the
   narration path, `entry`, `frameMethod`, the words.json path and the `plan`. Each plan entry is
   `'scene|cue phrase=scene|…'`; cue phrases are words from the recorded take, as the ASR wrote
   them: lower case, digits ("1977", "88"), US spelling ("center", "meter", "color"), no hyphens.
   Chapter 16 is `'credits'`. Running the plan with chapter id `99` only writes `words.json`
   (then errors on 99.mp3) — use that for cue checks.
6. **Scenes** `chatgpt-site/src/mysteries-of-the-sky/episodes/<slug>.ts`: copy the structure of
   `dark-energy.ts` (imports, `setTimeline(words)`, `raw`/`P` image loading with `grade`, scene
   functions, the `scenes` map, `arriveByMosaic([...photo scenes])`, `cutTo`, and
   `Object.assign(window, { <frameMethod>: episodeFrame(scenes) })`). Helpers live in
   `aurora-core.ts` and `sky-kit.ts`; read them. Gotchas:
   - `clamp(x)` takes ONE argument (0–1). For ranges write a local `lim(x, a, b)`.
   - `on(t, 'phrase', d)` ramps in when the phrase is spoken inside the current shot; the phrase
     must exist in the take.
   - `label()` clamps y into [84+size, 636] and x to a 104 px margin, so labels placed below 636
     all land on 636 and overlap. Stack bottom labels at about 590/636.
   - `photoShot(img, fx, fy, caption, zoom, rate)` captions sit at the bottom. Check that the
     subject is actually in the crop.
   - Fade captions out before a tile/mosaic transition.
7. **Cue check**: `python3 scripts/mysteries-cuecheck.py chatgpt-site/src/mysteries-of-the-sky/episodes/<slug>/words.json chatgpt-site/src/mysteries-of-the-sky/episodes/<slug>.ts`
   (checks `on(t,'…')` phrases; check tuple-array phrases by hand). No MISSING lines allowed.
8. **Render**, from `chatgpt-site/`, through the shared slot lock (max two renders machine-wide):
   ```
   zsh ../scripts/mysteries-renderslot.sh node scripts/sky-<slug>.mjs ../artifacts/mysteries-of-the-sky/<slug>/work [ids…]
   ```
   The renderer **skips chapters whose `video-NN.mp4` exists**: delete those files to re-render.
   Delete stray `*.part.mp4` after a crash. Use the Bash tool's background mode for long renders
   (a render takes 10–25 min); never `nohup … &`.
9. **Look at every chapter**: `python3 scripts/mysteries-frames.py <out.jpg> 6 <video-NN.mp4 …>`
   (six frames per chapter, one row each; do 8 chapters per sheet) and read the sheets. Fix
   overlaps, empty frames, off-screen subjects, wrong facts, unreadable text; re-render those
   chapters; look again. Put sheets in `~/.cache/mots-tools/<slug>/` (not /tmp).
10. **Ship** from the repo root, through the slot lock:
    `zsh scripts/mysteries-renderslot.sh zsh scripts/mysteries-ship.sh <slug> "<On-screen title>" <thumb-seconds>`
    This writes `~/Movies/Mysteries of the Sky/Ready to Post/<Title>/<Title>.mp4` and
    `artifacts/mysteries-of-the-sky/<slug>/reviews/r1/r1.mp4`. Check the printed duration ≥ 600.
11. **Thumbnail** (replaces the frame grab the ship step wrote):
    `python3 scripts/mysteries-thumbnail.py <image> "~/Movies/Mysteries of the Sky/Ready to Post/<Title>/<Title> - Thumbnail.png" "WORD|WORD|WORD" <fx> <fy> <zoom> [--accent WORD] [--note "artist's impression"]`
    The subject lands on the right; 1–3 words on the left. `--accent` (red; several lines as "A;B") only for a key number or word. No channel-name label on thumbnails.
    Look at the result.
12. **Do not post.** Report back.

## 4. Report back (your final message)

Slug, on-screen title, the YouTube title and thumbnail words you recommend (≤ 60 characters,
object first), final duration, chapter count, the paths of the mp4 and thumbnail, anything you
could not verify, and two Shorts candidates: `(hook line, [two consecutive chapter titles])`
whose two chapters total 45–60 s.

## Your files

Only these, for your `<slug>`:
`docs/mysteries-of-the-sky/episodes/<slug>/*`, `chatgpt-site/src/mysteries-of-the-sky/episodes/<slug>.ts`,
`chatgpt-site/src/mysteries-of-the-sky/episodes/<slug>/*`, `chatgpt-site/scripts/sky-<slug>.mjs`,
`artifacts/mysteries-of-the-sky/<slug>/*`, `~/.cache/mots-tools/<slug>/*`, and the Ready to Post folder
for your title. Shared helpers (`aurora-core.ts`, `sky-kit.ts`, scripts) are read-only for you; if
you need a helper, write it inside your own `.ts`.
