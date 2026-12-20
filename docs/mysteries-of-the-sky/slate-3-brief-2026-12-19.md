# Mysteries of the Sky · slate 3 (10 episodes, 2026-12-19)

The owner wants: "copy what works, make the videos fantastic, take all the time you need … make the videos go viral". Ten new long-form episodes, each with 2 Shorts, all scheduled. No more than 1 long-form a day and no more than 2 Shorts a day.

Read in this order:
1. This file.
2. `production-brief-2026-12.md`, for the pipeline: sections 2–3 and "Your files". Where the two disagree, this file wins.
3. `youtube-niche-research-2026-12-19.md`.

## 1. The slate

Every topic comes from the 2026-12-19 research: the current outlier cluster plus a fresh 2025–26 result and strong free imagery.

| # | slug | YouTube title (≤ 60 chars, may refine) | Why it wins | Shape (vary!) | `MOTS_SCORE` |
|---|---|---|---|---|---|
| 1 | `dimorphos` | Dimorphos: The Asteroid We Hit, Seen Up Close at Last | Hera's Nov–Dec 2026 close-ups of the DART crater. Insane Curiosity 3.0×, Anton 2.2× | **Crime scene, before and after**: the 2022 impact, then going back to inspect the wound | horn |
| 2 | `roman-carina` | The Carina Nebula in a Billion Pixels | Roman's first light, 7 Dec 2026. First-images videos 2.0–2.5× | **One image, ever deeper**: zoom levels compared across Hubble, Webb and Roman | choir |
| 3 | `mercury` | Mercury: The Closest Planet Is the Hardest to Reach | BepiColombo reached orbit 21 Nov 2026. Astrum 3.2×, IC ~13×, Dr Becky 2.7× | **Problem → solution**: why "closest" means "hardest", nine flybys, ice at the poles | harp |
| 4 | `uranus` | Uranus: The Weirdest Planet We've Only Visited Once | Astrum Uranus 5.0×. Webb ring/moon results, Nov 2026 | **Escalating oddities** building to the reveal that Voyager 2 caught a rare day | glass |
| 5 | `sun-poles` | The First Images of the Sun's Poles | Solar Orbiter's Venus flyby on 24 Dec raises its inclination. Sun content: 11.5M long-form, 3.9M Short | **Ascent**: climbing out of the plane of the planets (Ulysses, then Solar Orbiter), plus Parker | pads |
| 6 | `venus` | The Last Photos From the Surface of Venus | Venus life news 1.8×. Lava tube (2026). Solar Orbiter Venus flyby | **Countdown**: Venera 13's 127 minutes as the clock that runs through the film | cello |
| 7 | `titan` | The Only Photos Ever Taken on Titan's Surface | Astrum Titan 1.8×. Huygens is the only landing in the outer solar system | **Descent in real time**: follow Huygens' 2 h 27 min fall, frame by frame | celesta |
| 8 | `apollo-sites` | What the Apollo Landing Sites Look Like Today | V101 ~48×, Astrum Moon 2.5× | **Then and now**: site-by-site pairs of 1969–72 Hasselblad frames and LRO images | piano |
| 9 | `woh-g64` | The Biggest Star We've Ever Photographed Is Changing | Largest-star videos 2.1×. First close-up of a star in another galaxy (ESO); disputed colour change | **Scale ladder, then the dispute**: two 2026 papers disagree | oboe |
| 10 | `europa` | Europa: The Moon With More Water Than Earth | Astrum's Europa video hit 902K in 3 days. Europa Clipper's Earth flyby on 3 Dec 2026 | **Evidence chain**: magnetometer clue, plumes, salt, Clipper | strings |

Verify every hook fact against a primary source before scripting. Fix the title if the facts demand it (for example, if "more water than Earth" does not hold up, choose another paradox).

**Imagery licences:**
- NASA/JPL: public domain.
- ESA: usually CC BY-SA 3.0 IGO; check each image page.
- ESO, ESA/Hubble, ESA/Webb, NOIRLab: CC BY 4.0.
- Soviet Venera frames: check their Wikimedia Commons status. Credit any reprocessing (for example Don P. Mitchell) and only use it if its terms allow reuse; otherwise use the raw frames.
- Do not use CNSA or JAXA imagery unless the licence clearly allows it.

## 2. Hard rules from 30 past Opus reviews

Past scores ran 60–83. Each rule below prevents a recurring loss.

1. **No sparse diagrams.** The hero element fills 60–80 % of the frame. Labels are at least 18 px at 720p. Drawn objects get shading, glow and parallax, never 1 px outlines. No more than ~60 s of schematics without a graded real image.
2. **Something new every 6–8 s**: a build-on, push, morph, reframe or cutaway. On the frame sheets, flag any shot whose six frames look alike, and fix it.
3. **Chartreuse `lime` only on one measured number while it is spoken.** Grep every `lime` use before shipping.
4. **The grade serves the subject.**
   - When narration names a colour or a faint subject, ease the grade or lift the subject locally.
   - Use plum, wine and brick in the shadows, not only indigo.
   - Frame 0:00 and the thumbnail are the same graded image.
5. **Photos run full-bleed with a slow push.**
   - Check `photoShot` fx/fy so the subject is in the crop.
   - Source resolution is at least 1.5× the displayed crop.
   - Strip third-party labels.
   - Ring or arrow the subject when the narration points at it.
6. **Facts.**
   - Check each caption's date and credit against its source page.
   - Use published values over preprints.
   - Recompute every derived number.
   - Title numbers must match the script.
   - Trace curves from the cited data; never invent shapes.
7. **Cold open.**
   - The first sentence states the anomaly or stake and is finished by **0:10**, over the thumbnail image.
   - The promise and open loop come by 0:30.
   - Then the sting **"This is Mysteries of the Sky."** (≤ 3 s), which replaces the old welcome line.
   - The chapter after the title opens on a micro-question or a flash-forward, never a chronology or encyclopedia tour.
8. **Mid-point re-hook (~7:00)**: the second-best real image plus a callback to the opening stake. Never a text card or chart.
9. **Voice QA.**
   - Before rendering, diff each `NN.words.json` against `narration.md`.
   - Re-voice any chapter with an insertion, repeat or stumble ("you'll know, you'll know", "uh-huh").
   - Subtitles use the script wording (already automatic).
10. **Transitions.**
    - Fade captions out before every tile/mosaic transition.
    - Labels stay inside the 104 px margin.
    - Bottom labels stack at about 590 and 636.
    - Scan the sheets for half-words.
11. **Payoff gets room.** The result promised in the title gets **at least 25 s of full-frame real images**. Each big reveal is followed by a 1.5–2.5 s hold with music only.
12. **Assets.**
    - No image or stand-in appears more than twice.
    - Every non-photo is labelled "artist's impression" or "schematic" in frame.
13. **Every mechanism or number the narration names gets its own drawn beat.** Counters land on the spoken value.

What the 81–83 episodes did:
- A visible change every 4–8 s.
- Diagrams that build in sync with the words.
- A recurring motif and bookends.
- A strong re-hook at ~7:00.
- A real 2025–26 payoff.

## 3. Originality (YouTube's 2026 "inauthentic content" rules)

- Each episode argues **its own question**, weighs evidence, and says what is still disputed. It is never a slideshow with narration.
- Never paraphrase a press release closely. Combine several sources and explain.
- Use the episode's **shape** (table above) and **score palette** (`MOTS_SCORE=<palette>` before the ship command; the palettes are in `scripts/mysteries-s2-score.swift`).
- Invent at least **two diagram ideas** this channel has not used before.
- Do not copy another episode's scene code wholesale. Adapt helpers; build the scenes fresh.

## 4. Length

Voiced chapters total **≥ 600 s; aim for 690–800 s** (about 2,200–2,500 words in 24–28 chapters). Breakouts cluster at a channel's normal length, so don't pad. Every chapter must earn its place.

## 5. Voice: ElevenLabs MCP until 2026-12-31 (50 % off)

**Update 2026-12-19:** delegated builder sessions cannot load the MCP tools. A builder finalises `narration.md`, runs `python3 scripts/mysteries-mcp-voice.py list <slug>`, and reports `VOICE-NEEDED`. The parent then voices the episode from its own session: a sub-agent reads `work/mcp-requests.json`, runs the MCP steps below, and saves each take with `mysteries-mcp-voice.py save <slug> <tag> <url>`. The builder then continues from step 6 (alignment). The steps below are kept for any session that does have the tools.

Use the claude.ai ElevenLabs MCP connector (`mcp__claude_ai_Elevenlabs_MCP__*`, or the plugin variant). Load the tools with ToolSearch.

1. `creative_create_flow` (name `MotS <slug>`), once per episode.
2. For each chapter, `creative_add_flow_node` with:
   - `node_type: "tts"`
   - `model_id: "eleven_flash_v2_5"`
   - `voice_id: "dtSEyYGNJqjrtBArPCVZ"` (Titan)
   - `model_parameters: {"voice_settings": {"stability": 0.2, "similarity_boost": 0.2}}`
   - `prompt`: the chapter paragraph exactly as in narration.md
   - `label: "NN"`
3. `creative_run_flow_nodes` with up to 20 `node_ids` per call and **`generations_count: 1`** (the default of 2 doubles the cost). **Never call it again to retry a node that already ran; it charges again.**
4. Poll `creative_get_flow_run_status` with the returned flow_id and session_ids until `all_completed`.
5. For each generation, download its `content_url` with `curl -fsSL -o artifacts/mysteries-of-the-sky/<slug>/work/NN.mp3 "<url>"`.
6. Create word timings by running the voices script, which skips existing mp3s and only aligns them (Scribe):
   ```
   ELEVENLABS_API_KEY="$(grep '^ELEVENLABS_API_KEY=' "/Users/benajaheger/Documents/museum of failures/Organic Content Engine/chatgpt-site/.env.motion" | cut -d= -f2- | tr -d '"' | tr -d "'")" \
     python3 scripts/mysteries-episode-voices.py <slug> artifacts/mysteries-of-the-sky/<slug>/work
   ```
   Never print the key. **Before running it, check that every chapter's `NN.mp3` exists**; a missing one would be voiced through the API instead.

If the ElevenLabs MCP tools are not available in your session, stop after the narration is final and report `VOICE-NEEDED` with the chapter list. The parent will voice it.

## 6. Deliverables (builder)

- `scripts/mysteries-ship.sh` with `MOTS_SCORE=<palette>`. Duration ≥ 600 s.
- Thumbnail made with `scripts/mysteries-thumbnail.py`:
  - Red accent, no channel label.
  - The words add tension rather than repeating the title.
  - Built from the frame-0:00 image.
- A **second thumbnail variant with no text**, saved as `<Title> - Thumbnail B.png`, for Test & Compare.
- **Shorts: two candidates.** Each is two consecutive chapters (or one strong chapter) totalling 45–60 s. Each must stand alone as a mini-mystery: it opens on the striking image within 1–2 s and resolves one small question, leaving the big one for the episode. Give a hook line for each.
- **Description draft** in `docs/mysteries-of-the-sky/episodes/<slug>/youtube.md`:
  - 2–3 sentences, no `<` or `>`.
  - Chapter timestamps.
  - Key sources.
  - One line: "Narrated with a synthetic voice; imagery from NASA/ESA/ESO (credits in the film)."
- Report back:
  - Slug, title, YouTube title, thumbnail words.
  - Duration and chapter count.
  - Paths to the mp4 and thumbnails.
  - Shorts candidates.
  - Anything unverified.
- Do not post. Do not commit. Touch only your own files (production brief, "Your files").

## Owner rule (2026-12-19): dynamic video cold open

Never begin a video with a static shot. Frame 0 is **real video footage** that is already in strong motion. Examples:
- NASA/ESA/JAXA mission video
- a launch
- SDO/SOHO time-lapse
- a spacecraft approach or flyby sequence
- rover/lander descent footage
- a Webb/Hubble pan or zoom video

Do not use a still photo with a slow push, a title card, a cream plate or a fade from black. Keep the first 10–15 s fast: several real-footage cuts while the anomaly sentence lands. Thumbnail A is graded from a frame inside the first 3 s of that footage, so the thumbnail and the opening still match. Download the footage from the agencies' public-domain or credited video pages (for example svs.gsfc.nasa.gov, images.nasa.gov or esa.int videos). Credit it on screen and in sources.md.

## Owner rule (2026-12-19): heavy work in series, keep the Mac usable

`scripts/mysteries-renderslot.sh` now has ONE machine-wide slot and runs at nice 10.
- Every CPU- or memory-heavy command goes through it: renders, ships, footage transcodes, ffmpeg jobs longer than a few seconds, 4K decodes, scoring.
- ffmpeg uses `-threads 4` at most. Scale 4K sources down to 720p first.
- Outside the slot, only single-frame grabs are allowed.
- The aim is to leave at least 2 of the 10 cores free.
