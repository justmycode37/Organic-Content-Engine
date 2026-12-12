SCORE: 76/100

# Review by opus: "The Last Images From Opportunity", r1 (13:29)

Reviewer: Opus. Inputs: r1.mp4 (1280×720, 809 s); reference "01 - The Star That Kept Its Appointment" (640 s); narration.md and sources.md; the embedded subtitle track; the chapter voice transcripts in `work/NN.words.json`.

Method: I made contact sheets every 15 s of both films. I cut 2–6 fps strips at 0, 12, 20, 28, 92, 110, 138, 150, 232, 270, 420, 434, 524, 586, 594, 600–607, 634, 652, 722, 727, 752, 757 and 796 s of ours, and at 5, 60, 200, 330, 450 and 560 s of the reference. I ran `freezedetect` (n=0.002, d=2.5 s) over the whole candidate. It found no frozen holds. I checked six flagged facts against NASA and Wikipedia pages.

## Sub-scores

| Area | Score | Notes |
|---|---|---|
| Pace & continuous motion | 19/25 | Nothing freezes: there is grain, a slow push and build-ons everywhere. But several real images sit for 15–25 s with only a slow push. These are the MGS globe (2:04–2:28), the Purgatory ruts (3:50–4:05), the self-portrait during "Growing old" (7:26–7:52) and the HiRISE frame (9:36–9:50). Edit rhythm is close to the reference, which also holds long. |
| Animation craft & richness | 19/25 | Several things match the reference's opening grammar: the cream card, the panorama overtaken by tiles, the title over the panorama, and the tile-mosaic chapter changes. The diagrams are good: the planned-1 km vs 45.16 km bar, the airbag bounce, the 840→128 Wh bars, the tau scale, the pH bar, the odometer with Lunokhod and the marathon, the command counter, and the Opportunity-vs-Perseverance bars. Many scenes are flat, though: a still with a caption, or a single 2D schematic with no depth. The rover silhouette schematics (8:07, 8:37) are thin next to the reference's glowing diagrams. |
| Explanatory clarity of visuals | 14/20 | Most visuals land on the words. Five problems: (a) the HiRISE "blip" has no marker; (b) the command counter stops below 1,000 while Titan says "more than a thousand"; (c) the purple grade destroys three explanations that depend on colour; (d) one on-screen date is wrong; (e) two voice glitches (details below). |
| Style & palette fidelity | 12/15 | Surfaces are gradients. Chartreuse is kept to measured values, mostly well. Serif titles and small sans captions match the reference. But Mars is lilac/indigo almost everywhere, so the dusk brick/coral/wine range rarely appears. Coral text on warm photos is low contrast ("jarosite: forms in acidic water", 2:52). |
| Continuity & transitions | 12/15 | The film is consistent. Two captions cross-dissolve into garbled overlapping text at 10:37. Two voice glitches break the narration (Purgatory and the "last walk"). Some images arrive 4–6 s before their line. |

## Weakest moments (timestamps)

1. **3:51–3:54, voice glitch (must fix).** The voice-to-text transcript of chapter 09 (`work/09.words.json`, and the subtitle track) reads "dug its wheels in **up to the middle wheel** in deep". The script says "dug its wheels in deep". That is a TTS insertion of about 2.5 s, with a 1 s gap before "middle". I have not listened to it. This is transcript evidence only, but STT ran on the clean voice track.
2. **10:54, voice glitch (must fix).** The chapter 25 transcript has "**Uh-huh**, and close by, flat tabular rocks". This is a non-script vocal artefact during the most emotional passage. The same take also changed "lead back" to "led back". Regenerate chapters 09 and 25.
3. **5:52, factual error on screen.** The image captioned "9 August 2011", PIA16923 (Opportunity's shadow and Endeavour), was taken on sol 3,020, **22 July 2012** (NASA photojournal caption). Re-caption it ("Endeavour crater, 2012"), or use a true Spirit Point arrival image for the 9 August 2011 line.
4. **9:37–9:50, "there was Opportunity, a small blip"**, but nothing shows where. The NASA caption for PIA22549 says the rover "appears as a blip in the center of this square", and NASA publishes an annotated Figure 1 with that square. Our Victoria HiRISE shot at 4:22 already circles the rover, and the reference circles its supernova. Do the same here: a chartreuse ring at the centre of NASA's Figure 1 square, then a slow push in. The HiRISE frame also lands about 6 s before the line ("When the dust finally began to settle…" is at 9:43).
5. **9:52–10:06, the command counter eases out at about 983** and cuts away. Titan says "more than a thousand commands" (JPL: "more than a thousand commands"). The counter should land on **1,000+** and hold for a beat before "never answered".
6. **0:57–1:03 and 10:37–10:41, "a few frames at the lower left are still black and white".** Under the purple grade, the black-and-white frames look identical to the colour frames. The dashed box points at nothing a viewer can see. **2:30–2:40:** "they look bluish against the rusty red around them", but everything is lilac, so the berries cannot read as bluish and the ground is not red. The grade defeats the explanation. Ease the grade on these specific shots, or split-screen the true colour, and say that it is true colour.
7. **8:02–8:18, open loop never closed.** "The question was what had carved it: water, wind or debris… still looking for the answer." The film never returns to it. This is the "question it raised" the opening (0:24) seems to promise. The final question (12:42) is about Perseverance's sample, which Opportunity did not raise. Either answer the valley question in chapter 25 (the team's leading view was flow-related erosion of some kind, with no answer reached because the rover died partway down), or reword the 0:24 promise.
8. **10:37, caption collision.** "a corner of its own dusty solar panel · final panorama" cross-dissolves over "Opportunity's last panorama…", giving a frame of unreadable overlapping text. Fade one caption out before the other comes in.
9. **2:04–2:28, MGS globe.** For 24 s there is only a schematic purple Mars and three list lines. Use the real hematite map from TES/PIA05153, which the source list already includes, with the landing ellipse pushing in.
10. **7:26–7:52, ageing.** A 2014 self-portrait sits behind four lines of bullet text, the heaviest text moment in the film. Animate each problem on the rover (shoulder, front wheels, memory) instead.

## Fact check of the builder's flagged items

- **22 Wh (10 June 2018): confirmed in substance.** Wikipedia says the final communication "indicated a solar array energy production of 22 Watt-hours for the sol" and tau 10.8 (cited to JPL). It was not traced to a JPL page; the claim is fine to keep.
- **128 Wh (2007): consistent.** Wikipedia's timeline gives "July 18, 2007 … only generated 128 watt-hours, the lowest level ever", and 840 Wh in December 2004 inside Endurance. The on-screen "≈840 Wh/day 2004 → ≈128 Wh/day July 2007" is fine. The "2004" label is really late 2004.
- **"I'll Be Seeing You": press only.** The JPL release does not mention it, and the NPR transcript timed out. Wikipedia carries it, but its wording ("the last data sent was the song") is shakier than ours. The film's wording, "in the control room they played one more", matches the widely reported account, so it is acceptable.
- **PIA22549 rover location: there is an official marked version** (Figure 1, a square with the rover at its centre). Use it (see weak moment 4).
- **PIA22521: correctly labelled.** The film shows "SIMULATED view: the Sun at tau 1 to 11 · NASA/JPL-Caltech/TAMU" (8:44). NASA: "simulated views of a darkening Martian sky… tau 1, 3, 5, 7, 9, 11".
- **"My battery is low" paraphrase: correctly labelled.** On screen: "a journalist later paraphrased the final telemetry:". Titan says "The rover never said those words." Good.
- **Other:** the script numbering skips chapter 16 (cosmetic). "Blueberries look bluish" is true of Pancam false-colour images; consider "in false-colour images".

## Viral packaging check

- **First 15 s shows the thumbnail image and states the stake: PASS (weak).** The same panorama crop is on screen from 0:00 to 0:10, with "the sky… so thick with dust" as the stake. But the thumbnail is untinted rust-red and the film opens in purple, so the opening matches the thumbnail in content, not in look.
- **Promise and open loop by 0:45, closed, with an open question and a bridge: PARTIAL.** The promise comes at 0:24 ("you will know what it saw, and why the question it raised is still waiting"). "What it saw" is closed at 10:33, and the bridge to Voyager comes at 13:11. But "the question it raised" is answered with Perseverance's sample, not anything Opportunity raised. The valley-origin question (8:02) is left dangling.
- **History in act 2, re-hook around 7:00: PARTIAL.** The history starts after the hook at 1:04, not in the opening. But 7:00 is the marathon record, a soft beat. The real reframing (the 2018 storm) arrives at 8:20.
- **A 2025–26 result as payoff, artist's impressions labelled: PASS.** The payoffs are Perseverance's record on 11 October 2026 (11:27), Sapphire Canyon in September 2025 (12:11) and the MSR cancellation. Schematics carry "schematic" labels and the tau sky is labelled "SIMULATED". The airbag-bounce animation (1:33–1:45) has no "schematic" tag; add one.
- **Title and thumbnail promise what the film delivers: PASS (caveat).** The last panorama, the last Sun frames and the final noisy frame are all shown. About 70% of the runtime is mission biography, though. The thumbnail's "LAST IMAGE" sits on the panorama, while the film's literal last image is the noisy solar-filter frame. That is minor, but "LAST IMAGES" would be exact.

**Top 3 changes for retention in the first 60 s**
1. Show the actual last Sun frames (the "ghostly dot", PIA22930) and the noisy last frame inside the first 15 s, cut against the panorama. This is the strongest "final image" in the film, and right now it does not appear until 9:04.
2. Cut "Welcome to Mysteries of the Sky" (0:29). The research says no welcome. Keep the title card to 3 s or less, and land the title at about 0:30 straight from the promise.
3. Make the open loop concrete and the one the film actually closes. For example: "It died halfway down a valley no one could explain, and the rock it led us to may hold the first sign of life on Mars." Grade the opening panorama from true colour into the house palette, so it matches the rust-red thumbnail before the grade takes over.

## Top 8 changes that would raise the score most (ranked)

1. **Regenerate the voice for chapters 09 and 25.** Remove the inserted "up to the middle wheel" (3:51) and "Uh-huh" (10:54), and restore "lead back". Re-check every chapter transcript against narration.md for other insertions.
2. **Fix the 5:52 caption.** PIA16923 is 22 July 2012, not 9 August 2011; re-caption it or swap in a true Spirit Point image.
3. **Mark the rover in the 2018 HiRISE frame** (9:37) with a ring at the centre of NASA's Figure 1 square and push in to it. Delay the cut-in about 5 s, to "When the dust finally began to settle".
4. **Make the command counter land on "1,000+"** and hold for 1 s before "never answered" (10:05).
5. **Relax the grade where colour is the point:** the black-and-white frames (0:57, 10:37), the bluish berries on red soil (2:30), and the dusty vs clean panels (5:22). Use a partial true-colour reveal or a split-screen, labelled "true colour".
6. **Close the Perseverance Valley question** in chapter 25, or tie the 0:24 promise to the sample question. Add a mid-point re-hook near 7:00, such as a teaser cut of the 2018 dust-storm map.
7. **Replace the static schematic holds with richer motion:** the real TES hematite map in place of the purple globe (2:04–2:28); ageing problems animated on the rover in place of bullet text (7:26–7:52); a slow pan across the Purgatory ruts with the six wheels marked (3:50–4:10).
8. **Clean up the transitions:** stagger the caption fades so captions never overlap (10:37); lift coral-on-photo text contrast (2:52); tag the airbag animation "schematic"; widen the palette so brick/coral/wine appear on Mars surfaces, not only lilac.
