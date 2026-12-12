SCORE: 80/100

# Review: opus, 3I/ATLAS "Not From Here", r1 (705.8 s)

Method: contact sheets every 15 s of r1 and episode 01; 4 fps strips at 15 moments in ours (0, 13, 28, 92, 121, 210, 239, 358, 372, 466, 520, 612, 656, 680, 692 s) and 7 in the reference; freeze detection at 96×54 (to ignore grain); subtitle track and chapter metadata; full-frame stills at the weak moments; word-by-word diff of all 25 `work/*.words.json` against narration.md; web check of the 2025–26 results.

## Sub-scores

| Category | Score | Notes |
|---|---|---|
| Pace & continuous motion | 20/25 | Moves more than the reference: only 8 near-holds ≥3 s in 11:46, against about 60 in ep. 01. The slow spots are the sparse diagram builds in ch. 08–09 and some end-of-chapter diagrams (Jupiter, Comet Interceptor, nursery), where little happens for 3 s or more. |
| Animation craft & richness | 19/25 | Palette-graded real imagery is strong: Gemini, Hubble, Lucy, HiRISE, CaSSIS, Perseverance, Webb maps, Rubin. Build-ons, the e-value table and the bar builds are polished. Weaknesses: the galaxy-disc and "spinning plate" frames are mostly empty black with a thin dotted line; SOHO/STEREO/PUNCH is a schematic even though a real SOHO frame is in the source ledger; nearly every transition is a crossfade (scene detection finds only 2 hard changes). |
| Explanatory clarity | 16/20 | Eccentricity table, speed bars, CO₂:H₂O molecules, albedo pair and D/H bars are clear and timed to the words. Mismatches: Hubble 30 Nov at 7:43–7:52 (no star trails visible during "stars streaked into lines"); the "spinning plate" metaphor is not drawn as a plate. |
| Style & palette fidelity | 13/15 | Dusk gradients, never a flat fill, serif/sans pairing matches ep. 01, chartreuse kept to measured values. Coral is used a lot as a second accent for secondary labels. The thumbnail is natural colour (white/orange comet, RGB star trails), not the house grade. |
| Continuity & transitions | 12/15 | Consistent world and look. One near-black dip at ≈6:02 going into the Mars trio. Chapter metadata "Three days of data" contradicts the narration ("weeks of positions"). Credits start under the last narration line (≈11:33). |

## Weakest moments (timestamps in r1)

1. **0:12–0:17**: the nucleus sphere in the cold open ("dark lump of ice and dust, about two km") has **no "artist's rendering" label**. The same sphere at 8:40 is labelled. This breaks the real-imagery promise in the first 15 s.
2. **7:43–7:52**: Hubble 30 Nov is cropped so tightly to the coma that **no star trails are visible** while Titan says "stars streaked into lines behind it". Use the full frame, or push out to reveal the trails on those words.
3. **3:28–3:36** (calm flat disc) and **3:58–4:05** ("spinning plate"): a thin dotted strip or faint small ellipse in a frame that is about 80% black. Weak frame-filling. The plate metaphor needs a tilted, rotating disc with young stars riding flat and old stars on tilted loops.
4. **6:28–6:38**: SOHO/STEREO/PUNCH shown as a schematic coronagraph. The ledger already cites ESA's real SOHO image of 3I/ATLAS; use it (graded) and keep the schematic only as a lead-in.
5. **7:05–7:13**: the mid-point re-hook is a text card ("alien technology?") over a dim plate. A re-hook needs an image.
6. **≈6:01–6:03**: near-black frame with a faint "HiRISE, Mars orbit" label (dip between Perseverance and the trio).
7. **2:00–2:05**: a single speed bar with the lower two thirds empty for several seconds before ʻOumuamua/Borisov build on. Start the other two bars sooner.
8. **10:13–10:16, 10:55–10:58, 11:21–11:24**: static holds of 3 s or more (Jupiter pass, Comet Interceptor, nursery). The comet dot should keep moving along its path, and the Interceptor should drift or wait with some motion.

## Captions (important)

The subtitle track in r1, and in `Ready to Post/Not From Here/Not From Here.mp4` (same byte size), is still **transcript wording, not script wording**: "3I/Atlas", "Atlas", "Rio Hurtado", "Stereo, and Punch", "kilometers", "an old star system", "The team suggests", lowercase "sun", and no full stop after "radio noise". Rebuild the shipped track from narration.md before posting.

## Voice transcript vs narration.md (word by word, numbers ignored)

No stutters, repeats, inserted words ("uh-huh" etc.) or audio events in any of the 25 takes, and no pause longer than 1.2 s inside a take. The only non-number differences are three single words, all plausibly ASR artefacts, so a listen is needed:
- ch09 @13.8 s: "old star**'s** system" → transcribed "old star system".
- ch10 @7.5 s: "wavelength**s**" → "wavelength".
- ch23 @12.0 s: "the **teams suggest**" → "the team suggests". This one is worth a listen: if Titan really said "team suggests", it attributes the birthplace claim to one team instead of both.

## Fact-check of the 2025–26 results

- **Webb MIRI nucleus**: confirmed. MNRAS stag2142 gives D ≈ 2.2 km (NEATM, η = 1; 1.78–3.20 km over η = 0.6–2.2) and p_V = 0.053 ± 0.020. "About 2.2 km" and "about five percent" are fair; the cold open's "about two km" is fine. I could not verify the "November 2026" date (Sci.News covered it on 2 Dec).
- **Methane D/H**: ⚠ the **published Nature Astronomy value is 3.18 ± 0.30 % (≈ 3.2 %)**. The film's 3.3 % / ≈ 14× comes from arXiv v3 (3.33 ± 0.31 %). With the published value the 67P ratio is ≈ 13× (Phys.org: ≈ 3.2 %, ≈ 13×). Fix the bars at 0:17 and 9:17 to ≈ 3.2 % and ≈ 13×. Ideally re-voice "about three point two percent… about thirteen times", or a neutral "more than three percent… more than ten times". "More than any methane ever measured in our Solar System" holds.
- **Water D/H**: the Nature abstract (Cordiner et al., online 22 June 2026) reportedly gives **0.98 ± 0.06 %**, while the film's bar at 9:02 and the ledger say ≈ 0.95 %, probably the preprint value. Check against the paper and use ≈ 1 % or 0.98 %. "At least ten times more than our comets" holds. Formation below ≈ 30 K. The "our comets ≈ 0.03–0.05 %" bar is a reasonable typical band (the full range is ≈ 0.015–0.065 %).
- **Age claim**: confirmed as the team's argument from carbon isotopes, 10–12 Gyr (Nature Asia summarises it as ≈ 12). The narration's hedge ("other scientists think that age is less certain") is appropriate.
- **CO₂:H₂O**: published ApJL 991 value 7.6 ± 0.3 (preprint 8.0 ± 1.0). "About eight" and the on-screen "≈ 8 : 1" are fine.
- Other spot checks are OK: e ≈ 6.1, v∞ ≈ 58 km/s, 68 km/s at perihelion, Mars 29 million km, perihelion 1.36 AU, Earth 1.8 AU, Jupiter ≈ 54 million km, Perseverance first from another planet's surface, Comet Interceptor 2029 at L2.

## Viral packaging check

- **First 15 s show the thumbnail image + one-sentence anomaly**: PASS, with a caveat. The Gemini North comet is on screen from 0:00 with "not made anywhere near the Sun… fell in from between the stars", but the thumbnail's natural colour does not match the film's purple grade.
- **Promise/open loop by 0:45, closed, one real open question, bridge**: PASS. The loop is set at 0:21 ("where that points, and the one question it still cannot answer") and closed at 11:07–11:30 (cold old nursery; does that star still exist?). The bridge (11:30) is generic and should name the next episode's object.
- **History in act 2, re-hook ≈ 7:00**: PARTIAL. The hook comes before the history, and the chronology runs 0:31–7:00, which is fine. The re-hook at 7:05 is a topic (alien probe) shown as a text card, not a new image.
- **2025–26 payoff; every artist's impression labelled**: FAIL on labelling. The payoff is strong (three 2026 papers, 8:26–9:42), but the cold-open nucleus at 0:12 is unlabelled. The methane and water numbers also need the published values.
- **Title/thumbnail promise exactly what is delivered**: PASS. No bait. Note that the title is nearly identical to Astrum's 3.0M "Everything We Know About 3I/ATLAS", so it competes head-on in search; the "Now" and the 2026 results are the differentiator, so say "2026" in the description and chapters.

**Top 3 changes for retention in the first 60 s**
1. Label the cold-open nucleus as an artist's rendering, and make the methane bar beat (0:15–0:21) the visual peak: animate the 3I bar shooting past 67P with the published ≈ 13×.
2. Match the thumbnail and the first frame: grade the thumbnail into the house palette, or open full-frame on the thumbnail's crop for the first second before the cream inset.
3. Tighten ch02 (0:31–1:00, the "routine discovery / Minor Planet Center" beats) and get to the "open path, e ≈ 6" reveal before 1:00. The current first minute after the hook is the lowest-stakes stretch of the film.

## Top 8 changes, ranked

1. Rebuild the shipped subtitle track from narration.md. The current track is transcript wording ("3I/Atlas", "Stereo, and Punch", "old star system"…).
2. Correct the 2026 numbers to the published values: methane D/H ≈ 3.2 % and ≈ 13× 67P (bars at 0:17 and 9:17; re-voice the ch22 line if possible); water D/H ≈ 0.98 % (bar at 9:02). Update sources.md to match.
3. Add an "artist's rendering" label to the nucleus sphere at 0:12–0:17.
4. Hubble 30 Nov (7:43–7:52): show the star trails when Titan names them.
5. Rebuild the ch08–09 galaxy visuals (3:28–4:24) as a filled, tilted, slowly rotating disc: flat young-star orbits, tilted old-star loops, a comet peeling off an old star. No near-empty frames.
6. Replace the SOHO schematic (6:28–6:38) with the real graded SOHO/LASCO frame, and give the 7:05 re-hook a real image, such as the GBT dish or the Hibberd et al. trajectory plot, behind the question.
7. Remove the static holds at 2:00, 10:13, 10:55 and 11:21: keep the comet dot moving, bring the second and third speed bars in earlier, and let the camera drift.
8. Fix the metadata and polish: rename chapter 03 "Three days of data" to match "weeks of positions"; remove the near-black dip at ≈ 6:02; start the credits after the final narration line; regrade the thumbnail into the house palette; and make the bridge name the next episode.

Sources: [MNRAS stag2142 (MIRI nucleus)](https://academic.oup.com/mnras/advance-article/doi/10.1093/mnras/stag2142/9027758), [Sci.News dark nucleus](https://www.sci.news/astronomy/interstellar-comet-3i-atlas-dark-nucleus-15234.html), [Roth et al., Nature Astronomy](https://www.nature.com/articles/s41550-026-03002-5), [arXiv:2603.20445](https://arxiv.org/pdf/2603.20445), [Phys.org methane](https://phys.org/news/2026-10-heavy-hydrogen-3iatlas-methane-frigid.html), [Cordiner et al., Nature](https://www.nature.com/articles/s41586-026-10771-6), [ESA Webb weic2613](https://esawebb.org/news/weic2613/), [Nature Asia release](https://www.natureasia.com/en/info/press-releases/detail/9366), [Cordiner et al. 2025 (NTRS final, CO₂/H₂O 7.6 ± 0.3)](https://ntrs.nasa.gov/citations/20250009140), [arXiv:2508.18209](https://arxiv.org/abs/2508.18209).
