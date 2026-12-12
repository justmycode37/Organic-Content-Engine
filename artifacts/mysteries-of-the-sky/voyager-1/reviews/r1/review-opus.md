SCORE: 83/100

# Voyager 1, One Light-Day Away: r1 review (opus)

The candidate is 13:29 long (13:17 plus 11 s of credits), 1280×720 at 24 fps. I compared it with episode 01, "The Star That Kept Its Appointment". Evidence: contact sheets every 15 s of both films; 4 fps strips at 14 moments in ours (0:00, 0:04, 0:12, 0:35, 2:10, 3:20, 4:50, 5:30, 7:00, 8:40, 9:40, 11:00, 12:10, 13:00) and 6 in the reference; 1 fps strips of the Pale Blue Dot, Titan, light-day/Empire State Building and IMAP sections; `freezedetect`; the embedded subtitle track; `work/23.words.json` and `23.mp3`.

## Sub-scores
| Area | Score | Notes |
|---|---|---|
| Pace & continuous motion | 21/25 | Nothing is frozen. `freezedetect` (n=0.004, d=2 s) finds only 9 low-motion holds of 2.0–3.1 s (longest: 6:42, 3.1 s). Every graphic drifts, builds or pulses, and the tile takeovers keep the cuts alive. The weakness is rhythm: 26 chapters of about 30 s each, with about 0.6 s gaps and no pause after any reveal, so the film reads as an even metronome. |
| Animation craft & richness | 20/25 | The craft is on a par with the reference: glowing Sun, travelling pulses, the 60-frame portrait assembling (4:50), a 0.12-pixel circle on Earth (5:12), a pulse racing Moon → Neptune → Voyager (10:50–11:15). But 8:45–10:50 is about two minutes of flat schematic panels (frequency chart, memory grid, power line, text timeline, instrument dots, three boxes). Several real images are soft upscales: the ringlets at 3:15–3:35 and the Titan haze blob at 3:58. |
| Explanatory clarity of visuals | 17/20 | Graphics are timed tightly to the words: "24 hours one way" clock (0:10), "carrier tone / no data since 14 Nov 2026" (0:20), the termination-shock dashed boundary (6:50), solar particles down 1000× (7:20), code split and moved (9:40), the Empire State Building exactly on its line (11:16). One real factual error, in narration and graphic (see Facts #1). The Titan CG sphere has halo rings that read as planetary rings. |
| Style & palette fidelity | 12/15 | The dusk gradients, cream-to-tile opening and serif + small sans typography match episode 01. Chartreuse is overused: data packets (0:20, 11:55), wandering code fragments (9:30–9:45), "instruments alive" dots (10:35), Big Bang device boxes (10:50) and the command pulse are not measurements. The orange-brown Titan render (3:50) leaves the palette. The Empire State Building is graded purple while the narrator says "lit gold". |
| Continuity & transitions | 13/15 | Tile-dissolve transitions and recurring motifs are consistent throughout: the spacecraft icon, the Earth–Voyager link, and the heliosphere egg that returns at 6:11, 6:42, 8:14 and 12:45. Weak spots: 1:30 shows a tiny, near-empty "1990" teaser tile; 12:19–12:45 is an almost blank 2020–2040 axis; the credits fade is fine. |

## Facts checked (builder flags first)
1. **Error at ch 23 (10:50–11:15): "Sunlight takes about a second to reach the Moon."** Sunlight takes about 8.3 min to reach the Moon. The 1.3 s figure is Earth→Moon light time. The graphic makes it worse: "sunlight's travel time" with the Sun at the origin and "Moon 1.3 s". Neptune ≈4 h and Voyager ≈24 h are correct from the Sun. Fix by re-voicing one sentence ("Light from Earth takes about a second to reach the Moon…", with the axis starting at Earth) or by using Sun→Earth ≈8 min as the first tick.
2. **Ch 23, "twenty-five point nine" vs "259": very likely spoken correctly.**
   - `23.words.json` (scribe_v2) has the single token `25.9`, from 9.08 to 10.16 s. The subtitle cue 224 (10:58) reads "about 25.9 billion kilometers".
   - The only "259" in the subtitle file is cue **number** 259 (12:33.9), not spoken text.
   - The RMS envelope of `23.mp3` shows "twen" (9.04–9.30), a /t/ dip (9.32) and "-ty-five" (9.36–9.56). It then shows a **near-silent 40 ms stop closure at 9.60–9.62 s**, about 55 dB below the vowels. That matches the /p/ of "point", which follows at 9.64–9.78. A dip at 9.80 (/t/) is followed by a long nasal "nine" (9.82–10.18).
   - "Twenty-five nine" would glide voiced /v/→/n/ with no silent gap and would run about 0.8 s, not 1.08 s. Scribe also writes a decimal only when it hears "point".
   - I cannot listen. This is a timing and transcript inference, not a certification of the audio.
3. **"≈ 14 billion km" (termination shock): OK.** 94 AU × 149.6 million km = 14.06 billion km. NASA's Voyager 1 page gives 94 AU (8.7 billion miles ≈ 14 billion km). The on-screen "16 Dec 2004 · 94 AU (≈ 14 billion km)" is correct.
4. **"beneath it: hidden until 2005" (on screen around 4:05; narration "another quarter of a century"): defensible but loose.**
   - It matches the Huygens landing (14 Jan 2005).
   - However, Cassini imaged Titan's surface in infrared and radar on its first flyby (26 Oct 2004), and Hubble mapped bright and dark surface regions in 1994.
   - Suggest "until Cassini–Huygens, 2004–05" or "until Huygens landed, 2005".
5. **Voyager 2 "late twenty eighteen": OK.** It crossed the heliopause on 5 Nov 2018; NASA announced it on 10 Dec 2018.
6. **Minor: "roughly nineteen billion kilometres" at the 25 Aug 2012 crossing (ch 18, and on screen at 8:20 and 8:40).**
   - Voyager 1 was at about 121.6 AU, which is about 18.2 billion km. The 19 billion km figure in JPL's Sep 2013 release was its distance at announcement time.
   - "About eighteen billion" is more accurate.
7. Other claims check out against the ledger and my own knowledge:
   - Dates: 18 Sep 1977, 5 Mar 1979, 8 Mar 1979, 12 Nov 1980, 17 Feb 1998, 14 Feb 1990 at 04:48 GMT, with the cameras off 34 min later.
   - Figures: 0.12 pixel; 115 images, 55 languages and 90 min of music on the record; 40,000 years; 23 W; about 470 W; about 4 W per year.
   - The 2023–24 FDS chip fault and the 2025–26 shutdowns.
   - "Titan ≈90% nitrogen" is Voyager-era; modern values are about 95–98%. Acceptable as Voyager's finding.

## Weakest moments
- **10:50–11:15**: the factual error about sunlight reaching the Moon in 1.3 s (above).
- **3:50–3:57**: a CG orange Titan with concentric halo rings, unlabeled, in an off-palette brown. It reads as a ringed planet and is not marked as an illustration. Then **3:58** shows the real Titan image as an out-of-focus pink blob.
- **3:15–3:35**: the "many narrow ringlets" crop is soft and barely moves (an upscaled crop). It does not show the "grooves of a record" the narrator describes.
- **8:45–10:50**: a schematic-only run of about two minutes: Ocker chart, memory grid, power line, text timeline (10:00–10:15 is mostly empty frame), instrument dots and Big Bang boxes. It has no real photograph, and it falls exactly where retention sags.
- **12:19–12:45**: "at least one instrument into the 2030s?" sits on a near-empty axis with a dotted stub. It is the emptiest frame in the film.
- **1:28–1:36**: the "1990" teaser is a tiny tile in a large dark frame, and the hint is too faint to register.
- **0:30–0:35**: "Welcome to Mysteries of the Sky" plus the title card. The research says no "welcome".
- **13:00**: the "IMAP, Dec 2026: scalloped, changing edges" drawing is unlabeled and could pass for IMAP data. The "schematic, not to scale" label appears only on the next Oort-cloud beat.
- **Throughout**: no pause after big reveals (Io plume 2:55, Pale Blue Dot circle 5:12, "first human-made object in interstellar space" 8:40, "It spoke again" 11:55).

## Top 8 changes (ranked)
1. **Fix the Moon light-time line and graphic (ch 23).** Re-voice one sentence and move the axis origin to Earth, or add Sun→Earth ≈ 8 min as the first tick. It is the only real factual error, and it sits in the payoff chapter.
2. **Break up the 8:45–10:50 schematic run with real imagery.**
   - Use JPL mission-operations and team photos, the PIA21734 test model or FDS hardware, the real Ocker et al. 2021 plasma-wave figure, and the real PIA17045 spectrogram (also usable in ch 17 instead of the drawn sine waves).
   - Fill the timeline (10:00) and the 2030s axis (12:19) with motion and imagery, for example a power curve that crosses a "radio needs X W" threshold.
3. **Titan (3:50–4:05).**
   - Replace the CG sphere with the real Voyager Titan frame, or label it "illustration" and remove the ring-like halos.
   - Use a sharper source for the haze shot and for the ringlets (3:15).
   - Change the on-screen text to "until Cassini–Huygens, 2004–05".
4. **Mid-point re-hook around 7:00.**
   - Bring back the 2026 silence with one line and the carrier-tone motif ("Forty years later this question mattered again: in November 2026 it went quiet…").
   - Pair it with a strong real image instead of a schematic.
5. **Chartreuse discipline.** Keep it for measured values only. Change data packets, code fragments, instrument dots, Big Bang boxes and the command pulse to coral or lilac.
6. **Breathing room.** Add 1.5–2.5 s music-only holds after the four big reveals (2:55, 5:12, 8:40, 11:55). Narration is wall-to-wall at about 0.6 s chapter gaps.
7. **Label the IMAP bubble at 13:00 "schematic".** Better: show IMAP's actual December 2026 map, graded.
8. **Precision and polish.**
   - Use about 18 billion km at the heliopause (ch 18 and the 8:20/8:40 text).
   - Let the Empire State Building keep a warm gold/coral glow, since the line is "lit gold".
   - Make the subtitles consistent ("Voyager One" at 12:31 vs "Voyager 1"; "light / day" split over cues 2–3; ASR spellings "kilometers"/"sun").

## Viral packaging check
- **Thumbnail image and stake within the first 15 s: PASS (weak).** The Pale Blue Dot is on screen at 0:00, and the first sentence states the one-light-day milestone. But it appears as a small inset on cream, Earth is not circled as it is on the thumbnail, and the anomaly ("data stopped") only arrives at 0:16.
- **Promise or open loop by 0:45, closed by the end, with an open question and a bridge: PASS.**
  - The promise comes at 0:23 ("…and whether it spoke again").
  - It closes at 11:51 ("It spoke again", with science still paused).
  - The open questions are the bubble's true shape and what scrambled the settings. The bridge is the Oort cloud ("That is the next mystery").
- **History in act 2 and a re-hook around 7:00: FAIL (partial).** History runs from 0:35 to 9:14, which is acts 1 and 2, about 63% of the runtime. The 7:13 "Had it crossed, or not?" is a narrative micro-hook over a schematic chart. It has no fresh image and no callback to the 2026 silence.
- **2025–26 payoff, with every artist's impression labeled: PASS (mostly).**
  - Payoffs: cosmic-ray telescopes off in 2025, the particle instrument off in 2026, the Big Bang swap, the light-day milestone, data back on 8 Dec 2026, and IMAP in Dec 2026.
  - Most schematics are labeled. The Titan CG sphere (3:50) and the IMAP bubble (13:00) are not.
- **Title and thumbnail match the film, no bait: PASS (caveat).** The film delivers "what it found": a Jupiter ring, Io's volcanoes, ringlets, Titan's nitrogen, interstellar density and the plasma hum. But the thumbnail and the opening put the 1990 Pale Blue Dot under "ONE LIGHT-DAY". The 0:26 credit says "Pale Blue Dot Revisited" with no year, so viewers may think the image was taken from one light-day. Add "1990 · 6 billion km" to the opening caption.

**Top 3 changes for retention in the first 60 s**
1. Open full-frame on the thumbnail's framing: the Pale Blue Dot with Earth circled, slow push. Caption it "1990" so the image isn't mistaken for a photo from one light-day, then cut to "18 Nov 2026".
2. Lead with the silence. Put "four days before, it went quiet; only a bare tone remained" within the first 10 s instead of at 0:16, so the stake is a live mystery, not a milestone.
3. Cut "Welcome to Mysteries of the Sky" and keep the title card under 2 s. Replace "There were two of them" (0:35) with a micro-question ("Why is the probe that left second called number one?"), so act 1 opens on a hook rather than a chronology.
