# MotS slate 3: paused 2026-12-19 ~09:33 UTC, resume here

The owner asked to stop everything. All 10 builders were cancelled mid-work, and no render or ship process is still running.
Episode code, images and docs are committed on branch `t3/mots-slate-3`, which is pushed but not merged.
Voice takes, alignments and renders live in `artifacts/mysteries-of-the-sky/<slug>/work/`. That folder is gitignored and exists only on this machine, in the worktree `t3-e85629de-92a68be22b125195`.

Read first: `slate-3-brief-2026-12-19.md` (rules, deliverables, voice) and `youtube-niche-research-2026-12-19.md`.

## Owner request and rules

- 10 new long-form episodes plus Shorts, scheduled via Postiz. At most 1 long-form per day and at most 2 Shorts per day.
- Make them viral and copy what works, per the research doc.
- **Reviews: three independent reviewers in parallel**, each given the same brief (`artifacts/mysteries-of-the-sky/reviews-brief-viral.md` plus the episode). Don't share findings between them.
  - Opus (`claude-opus-5-5`, effort high)
  - Astra (`gpt-6.3-astra`, reasoningEffort medium)
  - Neon (`gemini-4-neon`, thought_level high)
  If a provider is out of quota, skip that reviewer and say so.
- Voice: until 2026-12-31, the ElevenLabs **MCP**, called from an in-session Agent subagent. T3 delegate builders can't load MCP. Use `scripts/mysteries-mcp-voice.py list|save|status`. From 2027-01-01, use the direct API.
- Postiz key: `zsh ~/.cache/mots-tools/postiz-key.sh`. Never ask the owner for it again.

## Per-episode state at pause

All 10 are **fully voiced** (Titan, MCP), with all `NN.mp3` and `NN.words.json` present.

| slug | score | voice s | state at pause | next step |
|---|---|---|---|---|
| sun-poles | pads | 707 | Master `artifacts/.../sun-poles/The First Images of the Sun's Poles.mp4` is valid (735.2 s). The Ready-to-Post export was cut off and renamed `INCOMPLETE-export-interrupted.mp4.broken`. A thumbnail exists. | Re-run the export step (ffmpeg faststart copy to Ready to Post) and copy it to `reviews/r1/r1.mp4`. Then run the 3-model review. |
| roman-carina | choir | 687 | All chapters rendered (26 videos) and scored. The manual finish/export (`~/.cache/mots-tools/roman-carina/ship-rest.sh`) had not produced a master. | Re-run `zsh scripts/mysteries-renderslot.sh zsh ~/.cache/mots-tools/roman-carina/ship-rest.sh`. Then the review. |
| uranus | glass | 777 | Frame review is done. Fixes for global framing, ch03–28 and credits are **applied in code**, but the existing renders are stale. It was about to clean the opal2014 image. | Clean the opal2014 image, re-render all chapters, ship. |
| venus | cello | 768 | Ch 04 and 19 were re-voiced and re-aligned (10:09–10:10 local). Ch01 opening and the upscale limits are fixed. The full render had just restarted; only ch01–02 are done. | Re-check the voice diff for 04 and 19, full render, frame review, ship. |
| apollo-sites | piano | 773 | Cue check and type check are clean. Test render of ch1–6 was partial: `video-05.mp4.part.mp4` is incomplete. Writing sources.md and youtube.md. | Delete the `.part` file, render, review, ship. |
| europa | strings | 725 | Code is complete and ch1 is OK. The full render was partial: `video-07.mp4.part.mp4` is incomplete. | Delete the `.part` file, resume the render from ch07, then frames and ship. |
| mercury | harp | 750 | Images are in place and the type check is clean. The ch1–3 test render had not started. | Test render, full render, ship. |
| woh-g64 | oboe | 788 | Ch1 grade, zoom and star-shading fixes are applied. The ch1–8 render had not produced files. | Render, frame review, ship. |
| titan | celesta | 771 | Plan exists. Images were cropped and some alignments re-run. **`titan.ts` scenes are not written yet.** | Write `titan.ts` (pattern after cassini), render, ship. |
| dimorphos | horn | 780 | narration.md and sources.md exist. **Still fetching images** (DRACO/LICIACube, Hubble/Webb/SOAR, launch, control room). No plan or scenes yet. | Finish images, plan, scenes, render, ship. |

## How to resume

1. Builder threads keep their full context. Send each one "Resume from docs/mysteries-of-the-sky/RESUME-slate-3-2026-12-19.md; your row says …" with `t3_thread_send`. Or start fresh builders with the slate brief and that row. Titles are "Build MotS: <slug>" (`t3_thread_list titleContains "Build MotS"`).
2. Allow at most 2 renders machine-wide, via `scripts/mysteries-renderslot.sh`.
3. Known gotcha: `scripts/mysteries-ship.sh` stops after the score step when its warning grep comes back empty (`pipefail` plus `set -e`). Two builders finished by hand. Fix it in the script with `|| true` on that grep.
4. After each r1, run the 3-model review, fix, ship r2, then thumbnail A, Thumbnail B (no text) and 2 Shorts. The parent adds the Shorts to `scripts/mysteries-shorts.py`.
5. Scheduling:
   - Long-form about every other day (at most 1 per day), with YT_TITLE and the custom thumbnail.
   - Shorts from 2026-12-26: Shorts are already booked at 2 per day through 12-25, so new Shorts start 12-26.
   - Keep daily YouTube uploads at 9 or fewer.
   - Check the queue first (`GET /posts`).
6. Commit episode work on `t3/mots-slate-3`, then open a PR and merge to main after major steps.
