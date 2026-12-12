SCORE: 82/100

# Review: opus · hubble-tension r1 ("The Universe Is Expanding at Two Different Speeds")

Film: 12:49, 1280×720, 24 fps, integrated loudness −16.9 LUFS. Reference: episode 01 (10:40).
Method: contact sheets every 15 s of both films, 2 fps and 1 fps strips at 26 moments in ours and 6 in the reference, full-resolution stills at 9 moments, `freezedetect` (n=0.001, d=2.5 s: **no frozen holds found**), the subtitle track checked against the visuals, and `hubble-tension.ts` read at one suspect caption.

## Sub-scores

| Area | Score | Notes |
|---|---|---|
| Pace & continuous motion | **20/25** | Nothing freezes, and most beats build on the words (Hubble law, ladder rungs, parallax, Leavitt PL, supernova Hubble diagram, the early-universe and local-road number lines, lens delays, the siren chirp, the early dark energy ruler). It falls below the reference in a handful of 12–27 s low-motion holds (listed below), where the only movement is a slow push or one label fading in. |
| Animation craft & richness | **19/25** | The house look is right: palette-graded real images, the tile-mosaic transition, gradient dusk fields and glow. The cream-to-tiles cold open matches the owner's direction well. But many diagrams are thin hairlines with 15 px labels in a central band, leaving much of the frame empty, and there are fewer layered hero moves than in the reference (its lensed-supernova zooms, ring and triangle builds). Two craft defects: the NASA "uncrowding" infographic is badly cropped and inverted (6:32–6:44), and the left tail of the sigma curve is clipped (5:36). |
| Explanatory clarity of visuals | **17/20** | Strong overall. The two-roads V, the ladder, the 5σ → 7σ bells, the Riess vs CCHP bars, "a small subset can land low by chance", the shrinking sound-wave ruler and the void arrows are all clear, and nearly every image lands within about 1 s of its word. Weak spots: the crowding argument (5:58–6:44), the 5σ tail (nothing visible at "one in 3.5 million"), and the maser disc, which is a generic uniform dot ellipse and shows no geometry. |
| Style & palette fidelity | **13/15** | The palette and gradients are on brief and nothing is a flat fill. The serif numerals and small sans labels are consistent. Chartreuse drifts off measured values onto the ladder rungs (1:57–3:58), "≈ 380,000 years" (4:31), the highlighted Cepheid (5:58) and "≈ 20% emptier than average" (11:15), which is a hypothesis, not a measurement. There is more on-screen text than the owner's "little text" intent, especially the label chains at 6:10 and 10:20–10:45. |
| Continuity & transitions | **13/15** | The tile transition is used consistently, and the 73 ≠ 67 diptych book-ends the film well (0:22 and 12:15). Problems: the Webb mirror ground-test photo is used four times (0:21, 6:25, 12:05, 12:13). A Planck map is captioned as ACT (11:08). The bridge line is spoken over the credits (12:32–12:37). |

## Weakest moments (timestamps)

1. **11:08–11:15 · factual/credit error.** The caption reads "Atacama Cosmology Telescope, 2025: no evidence for early dark energy", but the image is `P.cmb`, the reused **ESA/Planck** map (`actNo()` in `hubble-tension.ts`). The ledger has no ACT image. The ACT DR6 value of **68.3** on screen at 9:58 is also not in `sources.md` (the ledger cites ACT only qualitatively).
2. **5:58–6:25 · crowding schematic.** A small blurred-blob box sits in the left sixth of a dark frame for about 27 s while the text chain "looks brighter → galaxy seems closer → rate too high" builds. It is the longest low-energy stretch in the film, it is not labelled as a schematic in frame, and it falls exactly where the act-2 complication should peak.
3. **6:32–6:44 · the Webb proof shot fails.** The NASA "Uncrowding Cepheids" infographic is cropped so a stray "D" shows at the top left and the "HST WFC3" header is cut. The caption overlaps the lower 3D box. The palette map **inverts the stars into black holes** in both pixel panels, so "Webb separated the stars cleanly" cannot be read off the image. This is the film's key piece of evidence.
4. **5:36–5:58 · sigma bell.** The left tail is clipped mid-air at about −2σ. At "one in three and a half million" the 5σ region is a faint glow on a flat line, so the size of the surprise is never shown.
5. **0:00–0:21 · cold open.** The image is right: NGC 5584 appears at 0:00 on cream and is taken over by tiles. But the anomaly word ("they disagree") only arrives at 0:21, and the first 10 s are scene-setting ("This is the galaxy… seventy-two million light-years away… stars that help measure…").
6. **1:37–1:49 · two roads.** A single small "nearby galaxies" panel sits in the top-left corner for about 12 s, with roughly 75% of the frame empty, before the second panel arrives.
7. **8:36–8:48 · Riess vs Freedman portraits.** Two static portraits plus "which galaxies, which supernovae?", with almost no motion.
8. **9:53–10:13 · early-universe road and DESI.** The number line builds well, but "telescopes in Chile and at the South Pole" gets no image of either telescope, and the DESI slice is a 10 s slow push on one still.
9. **2:55–3:04 · maser disc.** A filled ellipse of uniformly scattered dots. In the real NGC 4258 disc the masers lie in a thin warped line, with the high-velocity masers at the tangent points and the systemic masers in front. That geometry is the whole argument ("pure geometry") and is not shown.
10. **12:32–12:37.** The series bridge ("whether the dark energy driving this expansion is itself changing") is spoken over the credit card instead of its own image.
11. **Subtitle track:** "the latter" for *ladder* three times (5:58, 8:48, 10:41), "Shoes" (3:59) and "Rees's" (8:16). If this file becomes the YouTube CC, fix it.

## Top 8 changes that would raise the score most (ranked)

1. **Fix the ACT misattribution (11:08).** Either use a real ACT DR6 map with its credit, or keep the Planck map and recaption it "Microwave background (ESA/Planck) · ACT 2025 found no evidence for early dark energy". Add the ACT DR6 H0 value shown at 9:58 to the ledger, or drop the number.
2. **Rebuild 5:58–6:44 as one full-frame Hubble → Webb reveal.** Show the same Cepheid field, blurred (HST), and wipe it to sharp (JWST) using the real pixel panels with the gradient map not inverted, so stars stay bright. Then pull back to NGC 5584 and on to NGC 5468. Drop the three-line text chain to one line. This is the act-2 climax, and it should be the most beautiful 40 s in the film.
3. **Make the first 10 s carry the anomaly and the thumbnail.** Open on NGC 5584 with "Two of the best measurements in science say the universe is expanding at two different speeds", and bring in the thumbnail composition (**67 ≠ 73**, chartreuse, over the galaxy) by 0:12. The scene-setting (72 million light-years, Cepheids inside) moves after it.
4. **Sigma beat (5:36–5:58):** draw the full curve, then zoom with a magnifier into the 5σ tail with "1 in 3.5 million" and a tiny shaded sliver. Later, reuse the same bell at 10:40 to slide from 5σ to 7σ so the two beats connect.
5. **Stop reusing the Webb mirror photo.** Use Webb's real NGC 5584 image at 0:21, NASA's public-domain Ariane 5 launch photo or footage of 25 Dec 2021 at 6:25, and a Webb-in-space or deep-field tile in the 12:05 triptych.
6. **Add real imagery to the diagram-heavy act 3 and the anchors.** Show the SPT at the South Pole and ACT in Chile (9:53), the Planck spacecraft (4:42), and the real NGC 4258 VLBA maser-disc geometry or a faithful thin-warped-disc schematic with tangent and systemic masers (2:55). Give the bridge (12:32) its own DESI image and "is dark energy changing?" before the credits roll.
7. **Chartreuse discipline:** keep it only for measured H0 values and their error bars. Take it off the ladder rungs, "≈ 380,000 years", the highlighted Cepheid and the void "≈ 20% emptier". Trim the label chains to match the reference's sparser text.
8. **Fill the low-motion holds.** At 1:37 bring both road panels in together, centred. At 8:36 add parallax and a push to the portraits and drop the two supernova samples between them. At 1:20–1:34 animate the 50-vs-100 lines oscillating before the 2001 marker lands. Scale the hairline diagrams up about 20% so they fill the frame like the reference's.

## Viral packaging check

| Check | Result | Reason |
|---|---|---|
| First 15 s show the thumbnail image and state the anomaly in one sentence | **Partial pass** | NGC 5584 is on screen at 0:00 and ≈73 / ≈67 appear at 0:12 and 0:16, but "they disagree" lands at 0:21. The thumbnail's warm natural-colour grade also differs from the film's lilac grade, which weakens recognition. |
| Promise/open loop by 0:45, closed by the end, one real open question, a bridge | **Pass** | The promise comes at 0:26 ("where each number comes from, and why the gap refuses to close"). It is closed at 12:12–12:31 (Webb confirmed Hubble, gap now 7σ). The open question is a misread ruler or new physics. The bridge to dark energy changing comes at 12:32. |
| History in act 2, mid-point re-hook around 7:00 | **Pass (caveat)** | The history (Hubble in 1929, the 50-vs-100 debate, Freedman in 2001) sits at 1:09–1:37, short and after the hook, and it plants Freedman. That is acceptable, though strictly act 1. The re-hook at 6:52–7:25 is strong: the Riess quote, "the story does not end there", Freedman returns, "their answer was not 73". |
| A 2025–26 result as payoff, and every artist's impression labelled | **Pass** | CCHP 2025, ACT/DESI/SPT 2025, TDCOSMO Oct 2026 and the Local Distance Network 2026 (7σ). No artist impressions are passed off as real. The schematics are flagged only in the end credits; add "schematic" in frame on the crowding field (5:58) and the void (11:15). The ACT caption error (11:08) is the one real-imagery integrity slip. |
| Title and thumbnail promise exactly what the film delivers | **Pass** | 67 ≠ 73 over NGC 5584 is the film's spine, and the title is posed honestly as a question at 12:12. No bait. |

**Top 3 changes for retention in the first 60 s**
1. Put the disagreement in the first sentence: "two different speeds", and 67 ≠ 73 full-frame over NGC 5584 by 0:12, matching the thumbnail. Move "seventy-two million light-years" after it.
2. At 0:21, "Webb was supposed to settle it" should land on Webb's own NGC 5584 image or the launch, not a ground-test mirror photo. Cut "Welcome to Mysteries of the Sky…" (0:31–0:36) to a sting of 3 s or less.
3. Make 0:36–1:08 more kinetic: keep the receding galaxies, and let them leave trails that resolve into the Hubble-law line instead of cutting to a thin chart on an empty field for about 20 s. Also preview the open question ("and the newest result made it worse: seven sigma") before 0:45.
