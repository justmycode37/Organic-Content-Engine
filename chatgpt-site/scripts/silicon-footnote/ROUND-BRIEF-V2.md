# Silicon Footnote: round producer brief v2 (r42–r51, from 19 Dec 2026)

You produce **one** complete Silicon Footnote round. The channel makes long-form YouTube documentaries about technology failures, frauds, hacks and crashes, built from real news and event footage. A round is a finished 13–15 minute film, its thumbnails and three Shorts, all ready to schedule.

The owner's words: *"copy what works, make the videos fantastic, take all the time you need… make the videos go viral."*

Quality bar: the niche's breakout videos. These are fern, Lume, Gloam, TALEYE, Kevin Fang and Coffeezilla, not our older films. We have 7 subscribers. Each film must be packaged as if it is the one that breaks out.

You write the episode yourself (you are Claude). You do **not** publish or post anything, run `git`, or touch other rounds' files. Never print secrets.

## Paths

- `<WT>` = the repository checkout.
  - Run repo scripts from `<WT>` unless a tool says otherwise.
- Round output dir: `<WT>/chatgpt-site/outputs/evaluation/rNN/`.
  - Holds `narrative.txt`, the voice files, `sources.json`, `clip-*.mp4`, `image-*.png` and `episode.mp4`.
  - Downloaded footage goes in `research/`.
- Work dir: `~/.cache/sf-tools/work/rNN/`.
  - Notes, `package.md`, `docs/`, `plan.py`, `thumbs/`, `review-*/`, logs.
  - Never use /tmp; macOS wipes it.

## Read first (all of it)

1. `~/.cache/sf-tools/work/research2/LANDSCAPE.md`. These are this week's niche findings. Its **§6 film rules and §7 Shorts rules are binding**.
2. `~/.cache/sf-tools/work/research2/TOPICS.md`. Read your topic's section: demand, gap, footage URLs, hook, titles and risk.
3. `<WT>/chatgpt-site/scripts/silicon-footnote/EDITING-LESSONS.md`. These are the picture rules. Event footage leads, and you need ~100+ cuts.
4. `~/.cache/sf-tools/work/editor-brief.md`. Use it for the mechanics of pack, plan, render, QC and thumbnails, with these exceptions:
   - The runtime target here is **13–15 min**.
   - You write the narrative and voice it yourself.
   - The thumbnail rules are below.
5. Worked example, r41 (Silk Road):
   - `~/.cache/sf-tools/work/r41/{package.md,pack.py,plan.py,thumbs/}`
   - `<WT>/chatgpt-site/outputs/evaluation/r41/{narrative.txt,sources.json}`
   - `~/.cache/sf-tools/work/shorts/r41.json`
6. The review briefs, used by your independent reviewers:
   - `~/.cache/sf-tools/work/script-review-brief.md`
   - `~/.cache/sf-tools/work/film-review-brief.md`

## Stage 0: check the voice tools (do this first)

The voice runs through the **ElevenLabs MCP**, which bills at 50% off until 31 Dec. Its tools have names like `mcp__claude_ai_Elevenlabs_MCP__creative_add_flow_node`. If you can't see them, use ToolSearch with "elevenlabs creative_add_flow_node", which waits for connecting servers.

If they are not available, finish stages 1–3 anyway and say so prominently in your final report. **Do not** voice through monid or the API without the owner's say-so.

## Stage 1: research and package

- **Narrow the angle.** Take a proven topic, then cut it to one night, one line of code, one phone call, one mistake (LANDSCAPE rule 4). Decide the single question the film answers.
- **Facts.**
  - Verify every fact against primary or strong sources: court filings, official reports (ATSB, NTSB, SEC, DOJ), and major outlets. Use web search.
  - Save key source texts or PDFs in `docs/`.
  - Write `package.md`. It holds:
    - the angle;
    - 3 title options;
    - the thumbnail concept;
    - a fact list with a source for each fact;
    - the motif you plan to plant and pay off;
    - the named people, each with one human detail;
    - the soundbite candidates.
- **Title rules.**
  - One sentence, at most 60 characters.
  - Use an exact $ amount or a time compression ("in 45 Minutes", "One Night"), "The X Who/That…", or an artefact. Our proven franchise line is "The Line of Code That…".
  - No "X. Why Y?", no question marks, and no two-sentence titles.
- **Footage.**
  - Find and download 10–20 clips: event footage, local and national news, hearings, raw video, interviews, primary audio such as ATC tapes, 911 calls and press conferences.
  - Download at 720p into `rNN/research/`, **one at a time with `sleep 5` between downloads**. Ten rounds are downloading at once, and YouTube rate-limits.
  - Use: `uvx yt-dlp --js-runtimes node -q -i -f "bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b" --merge-output-format mp4 --write-auto-subs --write-subs --sub-langs "en.*,en" --sub-format vtt --write-info-json -o "rNN/research/<name>.%(ext)s" URL`.
  - If you get bot-blocked, wait 10–15 minutes and continue.
  - Keep the total under ~2.5 GB. The disk has limited space, so prefer 3–15 min clips over hour-long ones, or download sections with `--download-sections "*START-END"`.

## Stage 2: script (`rNN/narrative.txt`)

- Each paragraph is one beat, separated by a blank line.
- Length: about **1,900–2,300 words** of narration. With the soundbites and holds, the film should land at **780–900 s**.
- Style:
  - Staccato, scene-level, present-tense sentences where it fits.
  - Clock times and exact numbers.
  - Clear causal links.
  - Technical terms are explained once.
- Write numbers as spoken words, like r41 does ("twenty thirteen", "one point two billion dollars"). Avoid abbreviations the voice can't say.
- Structure (LANDSCAPE rules 6–14):
  - **0:00:** a cold open on a present-tense scene (date, place, a named person) or on primary audio. The twist lands by about **0:45**.
  - **About 1:00–1:30:** the explicit question, then "This is the story of…". After that comes **one sentence naming the main sources** ("This film is based on the court record and reporting by…").
  - **Body:** give each key person a name and one human detail. Re-hook every 2–3 minutes with a planted detail or an open question ("Hold on to that.").
  - **Soundbites:** 3–6 of 8–22 s each, set up by the line before them.
  - **Ending:** the protagonist's fate, a callback to the opening motif, and the present-day consequence. Then **stop**: no recap, and nothing more than ~60 s after the climax.
- Legal: attribute every allegation ("prosecutors say", "according to…"). Unconvicted people are "accused". Be careful with deaths.

## Stage 3: independent script review (three reviewers, in parallel)

Owner rule (19 Dec 2026): review everything with **Neon (high), Astra (low) and Opus (high)**.

Start all three in one go with the `delegate_task` tool. Give each the same task: `script-review-brief.md` with your round filled in, and the file paths only. Don't give any of them your own opinions or another reviewer's findings, so the reviews stay independent. The targets are:
- **Neon:** `target: {providerInstanceId:"antigravity", model:"gemini-4-neon", options:{thought_level:"high"}}`
- **Astra:** `target: {providerInstanceId:"codex", model:"gpt-6.3-astra", options:{reasoningEffort:"low"}}`
- **Opus:** `target: {providerInstanceId:"claudeAgent", model:"claude-opus-5-5", options:{effort:"high"}}`

If a provider is unavailable or out of quota, note that and continue with the others. Don't substitute another model.

Then:
- Wait for the results. Follow each tool's `next` instruction, and don't poll.
- Fix every BLOCKING item that holds up, and take the improvements that make the film better.
- Save all three reviews in `work/rNN/review-script.md`.
- After this point, don't edit the narrative casually. Re-voicing costs money.

## Stage 4: voice (ElevenLabs MCP, Titan)

From `<WT>`, run `SF_VOICE=mcp node ~/.cache/sf-tools/vo.mjs NN`. It stops and writes `rNN/mcp-requests.json`, a list of passages with `text`, `voice`, `model` and `voice_settings`.

For each request `i`:
1. Call `creative_add_flow_node` with:
   - `node_type:"tts"`
   - `model_id:"eleven_flash_v2_5"`
   - `voice_id:"dtSEyYGNJqjrtBArPCVZ"` (Titan)
   - `prompt:<text exactly>`
   - `model_parameters:{"voice_id":"dtSEyYGNJqjrtBArPCVZ","voice_settings":{"stability":0.2,"similarity_boost":0.2}}`
   - Put all passages of the round in one flow: create it with the first call, then pass its `flow_id` to the later ones.
2. Call `creative_run_flow_nodes` with `node_ids:[node]` and **`generations_count:1`**. Never re-run to retry, because that charges again.
3. Poll `creative_get_flow_run_status` until it is complete. The result has `content_url` (or `download_url`) and `words`: one `{text,start,end}` for each whitespace-separated word of the passage.
4. Save the take with `node chatgpt-site/scripts/silicon-footnote/mcp-take.mjs <WT>/chatgpt-site/outputs/evaluation/rNN/mcp-requests.json i '<content_url>' "<s-e s-e …>"`, run from `<WT>`. The last argument has one `start-end` pair per word, in order.

When every request is saved, rerun `SF_VOICE=mcp node ~/.cache/sf-tools/vo.mjs NN`. It writes `voice.wav`, `timing.json` and `alignment.json`.

Then voice-QC with `python3 ~/.cache/sf-tools/vqc.py NN` (from `<WT>`, if it applies), or whisper-check the words. Fix glitches by re-voicing only the affected passage.

## Stage 5: picture edit, render and QC

Follow `editor-brief.md` steps 1–5: pack, look, plan, shotcheck, render and QC.

- Render with **`~/.cache/sf-tools/render-any.sh NN`**. It takes whichever of the two shared render slots frees first, and can wait a long time.
- Lead with event footage.
- Aim for 110–150 picture cuts, a median shot of 5.5 s or less, and charts or diagrams for 10–17% of the runtime. Put the decisive number on screen when it's spoken.
- Documents are 3–6 s evidence inserts.
- Never show a named person while the narration talks about someone else.
- Check actual frames: no chyron fragments, no watermarks under titles, no misattributed people.
- Runtime is 780–900 s.

## Stage 6: thumbnails (LANDSCAPE rules 1–2)

Make **one designed hero object, not a raw news frame.** Choose either:
- **(a) A rendered hero object.** Generate one image with the ElevenLabs MCP `creative_generate_image`, one generation, single image, no confirmation needed. Make it a dramatic, cinematic illustration or 3D render of the story's central object on a dark background with one hot accent colour. Examples: a cracked bank vault leaking euro notes, an A330 nose-down over the sea, a USB stick with "ILOVEYOU". **No real people's faces, no logos or watermarks, and no text in the generated image.**
- **(b) The artefact itself.** Typeset the actual code line, chat message, setting or document fragment big on a dark background.

Then set the text with `~/.cache/sf-tools/thumb2/thumb2.py`:
- `bg.src` can be an image file with `t:null`.
- Use at most 2–4 words or one number, in Avenir heavy white, with one red `#F2332B` accent line.
- **Never add the small letter-spaced kicker/label.** The owner said "always remove it".
- Readable at 160×90 (check the `-small.png`).
- It must not repeat the title, and it must only claim what the film supports.

Save the files:
- `rNN/thumbnail-subject.jpg` (the main one) and `rNN/thumbnail-evidence.jpg` (an alternate).
- The specs go in `work/rNN/thumbs/`.

## Stage 7: independent film review (Neon high, Astra low, Opus high, in parallel)

1. Build the film-time word file: `uv run --with pywhispercpp --with numpy python ~/.cache/sf-tools/words-film.py NN`, run from `<WT>`. It writes `~/.cache/sf-tools/work/shorts/words/rNN.txt`.
2. Start the same three reviewers as stage 3, with the same targets, independently and in parallel. Each one's task is `film-review-brief.md` with NN filled in, plus: "Also judge the first 60 seconds and the thumbnail (`rNN/thumbnail-subject.jpg`) and the title against `~/.cache/sf-tools/work/research2/LANDSCAPE.md` rules 1–9. Write your report to `~/.cache/sf-tools/work/rNN/review-<your model>/REPORT.md`."
3. Fix every blocking and should-fix item that holds up, re-render, re-QC, and frame-check the fixes. The Shorts in stage 8 also count as reviewed work: have the same three reviewers check the three Shorts (frames, captions, hook, title, facts) before you finish.

## Stage 8: Shorts (LANDSCAPE §7)

Make **3 Shorts** from the finished film:
- Build each from one self-contained reveal: setup, reveal, payoff.
- **The first sentence states the shock plainly.** Choose a span that starts on such a line.
- Title: 4–7 words that make sense alone.
- End on a line that restates the title, so the Short loops.
- Length: 45–75 s, up to ~2 min only if the footage earns it.

Tools:
- Use `~/.cache/sf-tools/shorts-make.py` with a spec at `~/.cache/sf-tools/work/shorts/rNN.json`, modelled on `r41.json`. Read the script header for its options.
- Output goes to `work/shorts/rNNs0X/episode.mp4`.
- If no film span opens on a shock line, you may voice one new hook line of 12 words or fewer, and/or a loop line, through the MCP (same voice, model and settings) and splice it in with ffmpeg. Keep the caption style identical.
- Check frames and captions on every Short.
- Put the description in the spec's `desc`.
- **Do not post** them.

## Stage 9: stage for scheduling

- Write `work/rNN/lead.txt`: a 2–3 sentence hook for the YouTube description. No spoilers of the final twist. Make it factual.
- Run `python3 ~/.cache/sf-tools/publish/stage_one.py NN ~/.cache/sf-tools/work/rNN/lead.txt` from `<WT>`. This writes `rNN/youtube/publication.json`, with the title and the description including sources.
- The renderer hard-links the final film to `<WT>/videos/round-NN.mp4`. Check that it's there.

## Final report (your last message)

Keep it under 400 words. Include:
- the title, runtime, cut count, median shot length and chart %;
- the soundbites (speaker, in and out points);
- the thumbnail paths and concept;
- the 3 Shorts (id, title, length);
- the review verdicts and what you fixed;
- anything unresolved, and the characters voiced.
