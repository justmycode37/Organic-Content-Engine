SCORE: 75/100

# Beyond Pluto (new-horizons) · r1 · reviewer: opus

Candidate: `reviews/r1/r1.mp4` (706.9 s, 1280×720, 24 fps, 24 voiced chapters plus credits). Reference: `01 - The Star That Kept Its Appointment.mp4` (639.9 s).
Method: 15 s contact sheets of both films; 4 fps strips at 17 moments in ours (0:40, 1:40, 2:45, 3:20, 3:48, 4:22, 4:50, 5:40, 6:32, 7:25, 7:55, 8:50, 9:20, 9:55, 10:25, 10:50, 11:20) and 6 in the reference; 2 fps strips of the opening (0–30 s); full-res stills at 20 narration cues; freezedetect (n=0.0015, d≥2.5 s) on both films; subtitle track timing; per-chapter diff of `work/*.words.json` against `narration.md`.

## Sub-scores

| Area | Score | Notes |
|---|---|---|
| Pace & continuous motion | 20/25 | No freezes at all by freezedetect (the reference has ~40 holds of 2.5–8 s). Visual change about every 4–8 s, as the beat sheet asks. But several diagram beats only drift for 8–12 s with nothing building (convection 3:34–3:50, iceberg row 4:15–4:26, haze-chemistry 4:48–4:58, "2026" Sputnik still 10:22–10:36). |
| Animation craft & richness | 17/25 | Very good opening: Pluto on cream overtaken by graded tiles, a deep push, then the "nine and a half years" timeline, which is a close match to the reference opening grammar. Real imagery is graded well (Sputnik, Charon, Arrokoth, Io, team photo). Several schematics look like placeholders next to the reference's lensing and arc diagrams: a flat lavender band for convection, six identical white "house" pentagons for icebergs, two plain spheres for Arrokoth's lobes, and telescope glyphs in a grid. The 2026 shot says "cracks and flow drawn schematically", but no cracks or flow are visible. |
| Explanatory clarity of visuals | 14/20 | The timing to the words is mostly excellent. The occultation dip lands exactly on "wink out" (6:40). The data bar fills over "fifteen months", and the COB bars add the 2024 value (11.2 ± 1.7 vs ≈ 8) on cue. Three colour claims are contradicted by the palette grade: "The haze was blue" (4:46) over a cream and coral ring, the "dark red cap" (5:04) shown as dark violet, and "one of the reddest objects" (8:12) over a violet and pink Arrokoth. Convection ("warm ice rises in the middle, sinks at the edges") is not readable as cells. |
| Style & palette fidelity | 12/15 | Night, plum, wine and coral gradients throughout, with no flat fills, and serif heads with small sans labels, as in the reference. Chartreuse is mostly used for measured numbers, but it is also used for non-measurements ("frozen nitrogen" 3:21, the highlight box around "idea 2" 8:00). Labels are small: many are about 10–12 px tall at 720p ("water-ice bedrock", "schematic", the chart axes), and the reference's heads are noticeably larger. |
| Continuity & transitions | 12/15 | Consistent tile morphs into the title and credits, and the recurring spacecraft and Kuiper-ring motifs tie the acts together. Weak spots: hard cuts between unrelated schematics in chapters 8–9, Pluto's crescent reused for the 2025 JWST beat (10:10) after being used at 4:47, and the Arrokoth image appearing (~7:01) before the narration reaches "the first sharp pictures arrived" (~7:06). |

## Weakest moments (timestamps)

- **0:00–0:13**: The cold open spends its first 13 s on date, piano size, speed and cruise time. The anomaly sentence ("should have been frozen and dead, and was not") only arrives at 0:13.7–0:17.3.
- **0:27–0:30**: "Welcome to Mysteries of the Sky" is the opening pattern the research says to avoid.
- **0:33–2:39**: Launch, IAU vote, Jupiter and hibernation backstory come straight after the title, more than 2 min before any discovery. This is the biggest retention risk in the film.
- **3:34–4:04**: The convection diagram is a static-looking lavender band with three dark blobs and drifting dots. It never shows cells turning over.
- **4:15–4:30**: The iceberg schematic is a row of six identical white pentagons on a flat band. It looks like clip art and doesn't resemble the real floating hills, which the film has the imagery for (PIA19945/19948).
- **4:46**: "The haze was blue" plays over a cream and coral ring, so the image contradicts the narration.
- **5:04**: The "dark red cap" on Charon is graded violet and the label itself is faint.
- **7:16–7:45**: Arrokoth's lobes are two generic shaded spheres, although the narration just said "two flattened lobes".
- **8:12**: "One of the reddest objects" plays over a violet Arrokoth, and the claim is overstated (see facts).
- **8:47**: Voice stutter "faintly, e- even far from any city" (chapter 20 take; the subtitle shows "e- even").
- **10:22–10:36**: The 2026 liquid-nitrogen result, the headline modern payoff, is an undecorated still with a faint caption, and none of the promised cracks or flow are visible.
- **11:10**: Voice repetition "the clearest record we have of how, of how planets begin" (chapter 25 take; in the subtitles too).

## Voice transcript check (words.json vs narration.md)

Normalised word diff, all 24 takes. Number formatting and US spelling are ignored. Real deviations:

| Chapter | Film time | Script | Take (ASR) | Verdict |
|---|---|---|---|---|
| 20 | ~8:47.6 | "glow faintly, even far" | "faintly, **e-** even far" | Real stutter. Retake. |
| 25 | ~11:10.0 | "record we have of how planets began" | "of **how, of how** planets **begin**" | Real repetition plus tense change. Retake. |
| 05 | ~2:10 | "small, mottled disk" | "small **model** disk" | Possibly an ASR mishearing. Listen. The subtitle track shows "model disk" either way, so fix the SRT. |
| 22 | ~9:55 | "the counts stayed higher" | "the **count** stayed" | Minor. Probably acceptable; fix the SRT to match the audio. |

There is no "Uh-huh", no inserted phrase and no missing sentence in any take. The SRT is built from the ASR, so it carries all four errors and should be regenerated from the script text with ASR timing.

## Facts check (builder's unverified items, plus others)

- **Sputnik overturn ~500,000 years (McKinnon 2016)**: Consistent. Secondary sources citing McKinnon (WashU 2016 release; Buhler & Ingersoll 2017 Icarus, "replenish the surface on a timescale of ~500,000 years"; McKinnon velocity ~6 cm/yr) support "centimetres a year" and "something like half a million years". OK.
- **1–4 kbps downlink**: NASA quotes 1–4 kbit/s; APL gives a ~2 kbit/s average after the flyby using both transmitters. "A few thousand bits per second, slower than an old dial-up modem" is OK.
- **~15 months of data return**: Last bits arrived 25 Oct 2016, about 15 months after the flyby (JHUAPL; Universe Today). OK.
- **Arrokoth "one of the reddest objects ever seen in the Solar System"**: **Overstated.** NASA's wording is "the reddest outer solar system object ever visited by a spacecraft… even redder than Pluto". Ultra-red KBOs seen by telescopes are comparably red. Change to "the reddest object any spacecraft has visited in the outer Solar System, redder even than Pluto".
- "touched at no more than walking pace": McKinnon 2020 gives "a few m/s or less". "At about walking pace, or slower" would be safer. Minor.
- Hook claim "the Solar System may not end where we thought": the 2024 dust and Subaru result concerns the **Kuiper belt's** edge, not the Solar System's, and the film's own closing question is about the Kuiper belt. Say "the Kuiper belt may not end where we thought" so the promise is exactly what is paid off.
- COB bars: 2024 value 11.2 ± 1.7 vs galaxies ≈ 8 matches Postman 2024 (11.16 ± 1.65 vs 8.17 ± 1.18). 2021 "≈ 16–19" is consistent with Lauer 2021/2022. OK.
- Everything else in the ledger I spot-checked (launch speed, Moon in 9 h, 18 hibernations, July 4 safe mode, 12,500 km, Charon's red pole from Pluto's methane, 3,500 km at Arrokoth, 9.5 billion km and ~9 h light time in 2026) is consistent. I could not independently verify the 2026 Stern PSJ liquid-nitrogen paper or the Aug 2025 to Jun 2026 hibernation dates (after my knowledge). The film correctly hedges the first with "may".

## Viral packaging check

- **First 15 s show the thumbnail image and state the anomaly in one sentence: FAIL (borderline).** The same Pluto image is on screen from 0:00. The anomaly sentence ends at 0:17, after 13 s of logistics. The thumbnail is ungraded true colour while the film is pink and violet, which weakens the match. The research asks for "one graded archive image".
- **Promise and open loop by 0:45, closed by the end, real open question, bridge: PASS.** The promise ("by the end… you will know what that was") comes at 0:21–0:30. It is closed at 11:03 ("So, what did New Horizons find…"). The open question is "the Kuiper belt either ends or keeps going", and the bridge goes to the heliopause.
- **History in act 2, not the opening: FAIL.** The 2006 launch, the IAU vote, Jupiter and hibernation run from 0:33 to 2:39, immediately after the title.
- **Mid-point re-hook around 7:00: PASS.** The first Arrokoth "snowman" image lands at ~7:01–7:15 and is the second-best image in the film.
- **At least one 2025–26 result as payoff, and every artist's impression labelled: PASS (weak).** The 2025 JWST haze result, the 2026 possible liquid nitrogen and the June 2026 wake-up all appear, but only in a 60 s epilogue (10:07–11:03) with reused or undecorated stills. The spacecraft illustration says "an artist's impression", the occultation shapes say "artist's impressions of the possibilities", and the schematics are labelled.
- **Title and thumbnail promise exactly what the film delivers: FAIL (mild).** "What New Horizons Found **Beyond** Pluto" sits over a Pluto-only thumbnail. Beyond-Pluto content starts only at 5:57, about 50% of the way in. The Pluto material is strong, but a viewer clicking for "beyond" waits 6 min.

**Top 3 changes for retention in the first 60 s**
1. Open on the anomaly, not logistics. The first words should be something like "Pluto should have been a frozen, dead world. It was not." over the push-in, and the "Welcome to Mysteries of the Sky" line should be cut.
2. Show the beyond-Pluto payoff in the cold open. Flash the Arrokoth snowman, and the dust or "edge" ring, under "found something nobody had ever seen" by about 0:20, so the title's promise is seen, not only heard.
3. After the title, go straight to tension instead of the 2006 backstory. Start with "Ten days to go" (the July 4 safe-mode drama) and the flyby, and fold launch, IAU and Jupiter into ~30–40 s later, as act 2 history.

## Top 8 changes that would raise the score most (ranked)

1. **Retake the chapter 20 and 25 voice lines** ("e- even", "of how, of how… begin") and check chapter 05 "mottled". Regenerate the SRT from script text so "model disk", "count", "e-" and the repetition disappear from the subtitles.
2. **Restructure the first 3 minutes.** Put the anomaly first, cut "Welcome", show Arrokoth in the cold open, move the launch/IAU/Jupiter/hibernation backstory after the flyby drama and compress it to ≤ 40 s. Change the hook to "the Kuiper belt may not end where we thought".
3. **Make the colour claims visible.** At 4:46 (blue haze), 5:04 (Charon's red cap) and 8:12 (reddest object), cross-fade for 2–3 s from the palette grade to the true-colour NASA image, or show a small true-colour inset, labelled "true colour". Otherwise the narration and the image contradict each other.
4. **Rebuild the convection beat (3:34–4:04).** Overlay animated rise and sink loops on the real cell image (PIA20198): warm upwelling in the cell centres, sinking at the trough outlines, then crater rings fading out. This replaces the flat band.
5. **Replace the iceberg clip art (4:15–4:30)** with the real floating-hills image (PIA19945/19948), with callouts circling the blocks and a single cross-section only if needed.
6. **Give the 2025–26 payoff real visual weight (10:07–10:36).** Use the JWST/MIRI thermal-light-curve chart, or a fresh haze/temperature build, instead of the reused crescent, and actually draw the cracks and nitrogen flow promised by the 2026 caption on the northern Sputnik image. This is the "timely" beat and currently the flattest one.
7. **Upgrade the remaining schematics.** Show Arrokoth's flattened lobes (silhouettes of Wenu and Weeyo) slowly spiralling together instead of spheres, and the occultation as chords across a map of Argentina, with the five positive chords tracing the shape. Fix "reddest" (and soften "walking pace").
8. **Typography and accent discipline.** Enlarge labels, heads and axis text to at least the reference's sizes (aim for ≥ 18 px label height at 720p), and keep chartreuse for numbers only: remove it from "frozen nitrogen" and the "idea 2" highlight box (use coral for emphasis).

Sources consulted for the fact checks: [McKinnon et al. 2016, Nature](https://www.nature.com/articles/nature18289), [WashU 2016 "Churn, churn, churn"](https://source.washu.edu/2016/06/churn-churn-churn-plutos-heart-renews/), [Buhler & Ingersoll 2017](https://resolver.caltech.edu/CaltechAUTHORS:20170921-101750166), [JHUAPL data collection](https://pluto.jhuapl.edu/Mission/Spacecraft/Data-Collection.php), [NASA downlink phase](https://www.nasa.gov/general/nasas-new-horizons-spacecraft-begins-intensive-data-downlink-phase/), [Universe Today, 15 months](https://www.universetoday.com/articles/took-15-months-new-horizons-data-finally-downloaded), [NASA Arrokoth facts](https://science.nasa.gov/solar-system/kuiper-belt/arrokoth-2014-mu69/facts), [Grundy et al. 2020](https://ui.adsabs.harvard.edu/abs/2020Sci...367.3705G/abstract).
