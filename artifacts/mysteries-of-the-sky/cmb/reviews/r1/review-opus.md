SCORE: 61/100

# Review: opus · "The Hiss That Would Not Go Away" (cmb) · r1

Candidate: `r1.mp4` (10:25.6, 1280×720, 24 fps). Reference: `/tmp/mots-reference.mp4` (Quanta, 16:24).
Method: contact sheets every 7.5 s across the whole film; 4 fps strips at 18 moments in ours
(2, 8, 52, 74, 122, 150, 168, 186, 242, 272, 322, 376, 414, 456, 512, 528, 556, 598 s); 1 fps
strips of 0–40 s and 236–276 s; 4 fps strips at 7 moments in the reference (3, 20, 42, 120, 300, 560, 840 s)
plus a 20 s reference sheet. I checked the subtitle track against the visuals, ran ffmpeg freezedetect
(n=0.003, d≥1.5 s) and scdet, and checked exact frames at the flagged times.

## Sub-scores

| Category | Score | Notes |
|---|---|---|
| Pace & continuous motion | 14/25 | Hard cuts are rare and the dissolves are smooth. Too many sections are diagrams on a dark gradient where almost nothing moves for 15–30 s. Freezedetect found near-static stretches at 79–82, 149–157, 168–174, 208–210, 376–387, **526–537 (≈10 s)** and 572 s. The reference never holds a composition this long without a camera push, a build-on or a morph. |
| Animation craft & richness | 13/25 | Strong moments: the opening tile overtake of the Holmdel photo, the CMB shell ring, the pink fog with bouncing photons that clears into free-streaming lines (240–275 s), the TV static with the CMB fraction marked, and the WMAP frequency channels. Most other scenes are thin 2D infographics: single-weight lines, small type, large empty areas, and no depth, glow, parallax or layered build. The reference keeps depth and glow in every frame. |
| Explanatory clarity of visuals | 13/20 | The core physics reads well: noise-temperature bars, the fog clearing, the wave stretch, the blackbody fit, the dipole, the ripples and the pie chart. Several narration beats have no picture of their own: the pigeons, the "scooped" phone call, gravity gathering denser regions, the lead-in to the recipe, our galaxy falling, and polarization twists. |
| Style & palette fidelity | 10/15 | The dusk palette and real-image grading are on brief. Several fills are flat: the horn diagram (≈52 s, solid lilac), the horn silhouette (solid black), the New Jersey map (solid indigo slab) and the pie slices. Chartreuse is overused on non-measured labels. Typography mixes serif titles with small sans labels; much of the label text is tiny at 720p. |
| Continuity & transitions | 11/15 | The bookend (Holmdel photo, then ring, then title) works. Dissolves are consistent. Scenes do not morph into one another; most changes are fades between unrelated diagrams. The Holmdel photo is reused at 37–50 s and again at 585–600 s without a new angle. The opening skips the reference grammar of a deep push through Earth, an atom, and an equation over contours. |

## Factual accuracy of what is shown

The visuals are largely correct. The 6 m horn of 1959, 2.3 K atmosphere + 0.9 K antenna + 3.5 K left over,
the PW-65 title "at 4080 Mc/s", Alpher & Herman ≈5 K, CN at ≈2.3 K, ≈380,000 yr / 3,000°, ×1100, a peak near
1 mm, 370 km/s, 1 part in 1,000 and 1 part in 100,000, the WMAP bands 23/33/41/61/94 GHz, and 5/27/68 % all match
the sources. Minor issues:
- The New Jersey "map" (150–177 s) is a rectangle with a wavy right edge. It does not read as New Jersey, and its top-left corner is clipped.
- The stretched wave at ×1100 is drawn only about 3× longer than the original. A note or a zoom-out would keep the scale honest.
- The dipole sequence labels "ahead: blueshifted / behind: redshifted" but never shows the warm and cool hemispheres on the moving body. The map and the speedometer are separate shots, so the causal link is left to the voice.
- The Planck map is cropped into a soft rectangle. It is not shown as the full Mollweide sky.

## Weakest moments (timestamps)

1. **526–537 s**: A dim, featureless dark-blue sphere holds for about 10 s (the longest freeze in the film) under "Those sound waves depend on what the universe is made of… ordinary matter…". It has no labels and no build, and it is unclear what it represents until the pie chart arrives at about 540 s.
2. **150–177 s**: The flat indigo map holds for about 27 s. The ≈50 km arc is the only change. The punchline, "Boys, we've been scooped" (171.6–176 s), plays over this unchanged static map, so the episode's best human beat has no visual.
3. **122–145 s (pigeons)**: The frame holds a slow interior photo labelled "inside the horn today". It shows no pigeons, no "white dielectric material", no mailing and no tape over the rivets. Then 142–149 s shows a near-empty frame with a 3.5 K bar. The most memorable anecdote of the story is not illustrated.
4. **455–467 s**: "Gravity pulled the slightly denser regions together…" plays over faint scattered dots. No visible clumping into galaxies or clusters reads at normal viewing size.
5. **74–82 s**: The frame goes nearly blank with a faint "the sky's radio noise" line while the liquid-helium reference is introduced. There is no cold load and no comparison switch.
6. **555–585 s (edge of sight)**: About 30 s of one sparse composition: a small Earth at the left, a pink "fog" slab at the right edge, and three tiny squiggles for neutrinos and gravitational waves. Polarization twists are never shown.
7. **210–237 s (McKellar)**: About 27 s of a static spectrum bar with two dot rows that barely animate. The excitation idea (radiation lifting molecules to an upper level) is not animated.
8. **372–392 s**: The 2.725 K blackbody holds for about 20 s after the points land. The standing-ovation beat gets nothing, and the "no galactic source could do this" argument has no comparison curve.
9. **505–525 s (sound waves)**: The concentric rings are very faint and small against the dark field. They do not link back to the ≈1° spot size on the Planck map, which was just shown.

## Top 8 changes, ranked by score impact

1. **Kill the holds and add camera life everywhere.** Give every static diagram a slow push or pan and stage its elements to build on the phrases. Cap any unchanged composition at about 6–8 s. Start with 526–537 (replace the dark sphere), 150–177, 210–237, 372–392 and 555–585.
2. **Illustrate the human beats.** Pigeons: graded pigeon silhouettes inside a cutaway of the horn, a white residue layer, a mailing label, and strips of tape laid across the rivet lines. Scooped: a graded 1960s telephone or desk with the Princeton team, then the line landing. These are the moments viewers remember.
3. **Add depth and glow to the diagrams.** Replace the flat lilac horn (≈52 s), the black silhouette, the indigo map slab and the flat pie slices with gradient-shaded, rim-lit forms. Add soft bloom to the measured values and parallax star layers behind the charts.
4. **Make the causal links morph instead of cutting.** The COBE dipole map should wrap onto the moving body (warm front, cool back) with the 370 km/s arrow. The 1992 ripple map should zoom into dense patches that collapse into galaxies (fixing 455–467). The Planck spots should pick up the sound-wave rings at about 1° with a full-Moon scale marker.
5. **Rebuild the opening to the reference grammar.** After the tile overtake, deep-push from the horn into the sky, out through Earth, the Milky Way and the CMB shell, then let the title emerge from the noise texture. Today the opening cuts from a horizon silhouette to a ring.
6. **Restrict chartreuse to the measured numbers.** Remove it from "≈380,000 years after the beginning", "stretched ×1100", "≈50 km", "excited by ≈2.3 K radiation" and the pie labels; keep it only on the value itself (3.5 K, 2.725 K, 2.3 K, 370 km/s and so on). Enlarge the label type. Much of it is under about 14 px at 720p.
7. **Show a few mechanisms that are only narrated.** The liquid-helium cold load switching against the sky (74–82 s); CN molecules being kicked to an upper rotational level by the background (McKellar); our galaxy falling toward neighbouring clusters (after 426 s); polarization twist patterns on the CMB at the edge-of-sight beat.
8. **Fill the frame and vary the shot scale.** Many shots use the upper third or the centre with large dead areas (dipole, edge of sight, "gravity gathers"). Push in so the subject fills 60–80 % of the frame, as the reference does. Give the ending Holmdel shot a new angle or a slow dolly so it is not a repeat of 37–50 s.

Verdict: the facts are accurate, the script is clear, and the palette is on brief, with a few genuinely good set pieces (fog, shell ring, WMAP channels). Too much of the film is still sparse, slowly fading infographics with long holds, and the story's two best anecdotes are not illustrated. It does not yet hold up next to the reference.
