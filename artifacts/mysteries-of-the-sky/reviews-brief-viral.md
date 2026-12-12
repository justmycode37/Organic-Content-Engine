# Mysteries of the Sky · new-episode review (December 2026 slate)

You are an independent reviewer. Score our episode against the reference film's
animation pace and craft. Do not edit any code or files except your own review
file named below.

## Inputs
- Style reference (owner-approved episode 01 of this channel, the animation-style standard; the original Quanta reference film is no longer on disk): `/Users/benajaheger/Movies/Mysteries of the Sky/Ready to Post/01 - The Star That Kept Its Appointment.mp4`
- Our candidate episode (about 10–11 min): path given in your task. Script and sources: docs/mysteries-of-the-sky/episodes/<episode>/{narration,sources}.md (episode slug given in your task)
- Owner palette intent: dusk landscape (night #040411, plum #2e1d2d, wine #63374a,
  brick #873f40, coral #c46d65, indigo/lilac sky) with one surprise accent,
  chartreuse #ddf65e, used only for the active measurement. Surfaces are always
  gradients/fades, never one flat colour.
- Owner direction: match the reference film's opening (portrait on cream
  overtaken by palette-graded image tiles, deep push, Earth, minimal atom,
  equation over flowing contours) and the owner's earlier episodes: palette-graded
  real imagery, dark space, little on-screen text, long form 10-15 minutes.
  Chartreuse is the single accent for measured values.
- Judge the whole film: animation, pacing, explanatory clarity, timing to the
  narration (subtitle track), and factual accuracy of what is shown. These
  episodes are narrated by Titan only (no presenter inserts).

## How to look
Use ffmpeg (on PATH) to extract frames and short frame strips from both films,
e.g. `ffmpeg -ss 125 -i FILE -vf fps=4,scale=480:-1,tile=4x2 -frames:v 1 out.jpg`.
Sample across the whole length of both films: contact sheets every ~15 s plus
4 fps strips of at least 8 moments in ours and 6 in the reference so you can
judge motion, not only stills. You may read the subtitle track of ours
(`ffmpeg -i FILE -map 0:s:0 out.srt`) to check visual-to-narration timing.
Put scratch files under `/tmp/skyreview-<your name>/`.

## Score (out of 100)
- Pace & continuous motion (25): does every moment move with purpose like the reference; no frozen holds; edit rhythm
- Animation craft & richness (25): depth, glow, layering, build-ons, transitions, frame filling, polish compared with the reference
- Explanatory clarity of visuals (20): does each visual make Titan's point clear, timed to the words
- Style & palette fidelity (15): gradients not flat fills, palette, single accent, typography
- Continuity & transitions (15): cuts, morphs, consistency across the episode

## Viral packaging check (separate from the score)
This slate follows docs/mysteries-of-the-sky/youtube-niche-research-2026-12.md (read sections 2, 3 and 6).
The thumbnail is `<Ready to Post>/<Title>/<Title> - Thumbnail.png`; the YouTube title is given in your task.
Check and report, each pass/fail with a one-line reason:
- Does the first 15 s show the thumbnail's image and state the anomaly/stake in one sentence?
- Is there a promise/open loop by 0:45, closed by the end, with one real open question and a bridge?
- Is the history in act 2 (not the opening)? Is there a mid-point re-hook around 7:00?
- Is there at least one 2025–26 result as payoff, and does every artist's impression say so?
- Do the title and thumbnail promise exactly what the film delivers (no bait)?
List the top 3 changes that would most raise retention in the first 60 s.

## Output
Write `review-<your name>.md` into the review folder given in your task with:
the total score as `SCORE: NN/100` on its own first line, sub-scores, the
specific timestamps of the weakest moments with what is wrong, and the top 8
concrete changes that would raise the score most (ranked). Be strict: 90+ means
it holds up next to the reference. Then reply with the same content.
