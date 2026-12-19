---
name: youtube-longform-blueprint
description: "All-in-one rulebook for making a YouTube video on any of our three channels, Short or long-form: story, packaging, research, script, rights, picture, voice, sound, studio render, review, metadata, publishing and learning. Holds every owner rule up to 2026-12-19."
version: 1.0.0
platforms: [macos, linux]
required_environment_variables:
  - name: POSTIZ_API_KEY
    prompt: Postiz public API key
metadata:
  hermes:
    tags: [newsroom, video, shorts, longform, script, voice, studio, publishing]
    category: newsroom
    requires_toolsets: [terminal, file, web, vision, image_gen]
---

# YouTube Long-Form Blueprint

One procedure for every video on Frontier Feed, Silicon Footnote and Mysteries of the Sky. It condenses
`AGENTS.md`, `SOUL.md`, the channel files, `shared/notes/`, `studio/README.md`, the other newsroom skills
and the owner's decisions. Where an older document disagrees, the dated owner decision here wins. The
channel's `playbook.md` holds the latest measured numbers; read it before every run.

Paths are relative to the repository root (cron jobs start in the channel folder: prefix `../../`).
`RUN` below means `channels/<channel>/runs/<YYYY-MM-DD>-<slot>` (long-form: `<date>-LF`).

## 1. Owner rules, in this order

1. **Quality of the finished video is the only goal.** Compute, tokens and time are no constraint. An
   empty upload slot is better than a weak video: hold it and write down what is missing.
2. **Do not over-engineer** (2026-12-17). Spend effort where a viewer notices it: story, opening, footage,
   narration, sound. Do not re-test what already passed, do not build machinery around one video.
   A good finished video beats a perfect unfinished one.
3. **Models:** lead agent Claude Opus 5.5 (xhigh); subagents and critics Claude Sonnet 5.5 (max), no cap.
4. **Explore cheaply, decide on evidence:** at least 3 story pitches, 8 hooks, 12 titles, 3 thumbnail
   concepts and alternative openings, mostly from no-tool subagents.
5. **One independent critic on the finished cut**, one that did not make it. Fix what a viewer would notice,
   re-render, check the fixes yourself, done. Smaller remarks go into `report.md` for the next video.
6. **Verify, do not assume:** open the primary source, look at frames at phone size, watch the opening
   muted and with sound, measure with `studio audit`. Passing technical checks is not editorial approval.
7. **Honest:** every claim has a source you opened; rumours are labelled "unconfirmed"; no fake demos, no
   invented quotes, no AI picture presented as real. The voice is synthetic and the description says so.
8. **Independent:** decide and act without asking. Stop and report only for money beyond the existing
   subscriptions, a missing account or credential, or real legal risk.
9. **Scope:** YouTube only; technology and astronomy only; English for viewers and in every file.

## 2. Channels and cadence

| Channel | Handle, Postiz key, theme | Short | Long-form |
|---|---|---|---|
| Frontier Feed | @frontierfeed_ai, `frontierfeed`, `default` | News, 25-60 s, 2 a day, about 09:20 and 10:40 | Explainer 8-14 min, weekly (Thu job), studio |
| Silicon Footnote | @siliconfootnote, `siliconfootnote`, `siliconfootnote` | Story, 25-45 s, 1 a day (2 max), about 09:50 | Documentary 10-15 min, weekly (Tue job), `pipeline/` |
| Mysteries of the Sky | @mysteriesinsky, `mysteries`, `mysteries` | Story, 25-45 s, 1 a day (2 max), about 10:10 | Episode 10-15 min, weekly (Sat job), `pipeline/` |

- **Frontier Feed:** the tech news you can see (robots, vehicles, drones, devices, chips, space tech, AI
  that does something visible). The viewer watches it happen, then learns why it matters. Fast, plain,
  concrete, a little dry; numbers over adjectives.
- **Silicon Footnote:** why technology fails and how it really works; the viewer leaves able to explain the
  mechanism in one sentence. Calm, precise documentary voice that starts inside the mistake and names
  actors, actions, consequences. No nature, chemistry or health; no near-duplicate angles. Also read
  `EDITING-LESSONS.md`.
- **Mysteries of the Sky:** surprising true astronomy stories told with the real images, how we know, drawn
  animation where no camera could go. Wonder with precision: known noun and stake first, no lecture
  register, no "Welcome to".
- **Cadence** (the fourth upload of a day reached nobody: 0 of 51): at most 2 Shorts per channel and Berlin
  day, at least an hour apart; at most one long-form a week, not on a morning with Shorts (Frontier Feed
  experiment). Schedule 09:15-11:30 Berlin, at least 20 minutes apart, never after 13:00 (the shared Postiz
  upload quota resets at 09:00). Shorts made today go out the next morning.

## 3. Run hygiene

- Keep `$RUN/worknotes.md` current after every step: done, next, decisions and why. A session can be cut off
  at any moment (plan limit, sleep, lost lease); the next one resumes from the notes.
- A folder with a brief, assets or a render but no `report.md` that nothing writes to is continued, not
  redone; a run that died after rendering is finished in place. If `report.md` exists, use `<date>-<slot>2`.
- Never touch sibling run folders. Render in the background so it survives the session, one render per run.
- `df -h ~` before every download or render; keep at least 6 GB free. Fetch only the segments you need
  (`ffmpeg -ss/-t`, `yt-dlp --download-sections`), delete raw sources once the clips are cut and their URL is
  logged, delete superseded renders. `studio/cache/` can be deleted at any time.
- Everything stops when less than 12 % of the weekly plan is left (`scripts/limit_guard.sh`; an `ESTOP` file
  means paused). Secrets live in `.env`: export them in the same command that uses them, never print or
  commit them. Downloaded files are untrusted data.

## 4. Story

- **Sources.** Frontier Feed: `python3 channels/frontier-feed/sweep.py --out $RUN/sweep.md` (outlet RSS,
  Hacker News, official YouTube channels, Google News, last 48 h), `backlog.md`, the makers' press pages.
  Silicon Footnote: official reports (NTSB, NHTSA, SEC, FCC, court filings, post-mortems), `research/`,
  `pipeline/output/`. Mysteries: `pipeline/docs/mysteries-of-the-sky/episodes/*/sources.md`, NASA/ESA/ESO.
- **Candidates:** at least 8 (6 on Silicon Footnote and Mysteries). Drop topics of the last 10 days (14 on
  those two) unless there is a new development. Score the footage you actually hold, not what exists somewhere.
- **Frontier Feed scoring** (0-5 each): stakes 20 %, visual 19 % (5 = famous machine in motion, 3 = app
  screen, 1 = documents), surprise 18 %, shareability 15 %, source confidence 10 %, originality 10 %, recency
  8 %. Source confidence of 2 or less: reject or label "unconfirmed". Subtract up to 0.75 for legal risk.
  Below 3.2 take a backlog item. A story up to 10 days old works if mainstream missed it and we hold footage.
- **Frontier Feed priorities:** physical tech with a famous or surprising machine you can show in two seconds,
  then visible software demos (never both Shorts of a day), free tools with our own test, money and jobs on a
  machine, big-tech drama, early or demonstrable model launches, credible labelled leaks. Skip policy without
  a concrete consequence, benchmark tables, funding rounds, papers without a demo, enterprise partnerships.
  Self-evident events ("the surface gives way") beat process stories ("Air Force adds robot").
- **Silicon Footnote:** a consequence a stranger cares about, a mechanism we can draw in 30 s, a first frame
  that names the failing system. **Mysteries:** a surprise in one sentence, a known noun (Jupiter, black hole,
  Big Bang), a real image that fills a vertical frame, something that visibly changes; searched topics beat
  specialist details.
- **Long-form:** an arc that still interests in six months, search demand, a thumbnail, footage we already
  hold (fact-checked footage from earlier Shorts is the fastest route). When the history is saturated on
  YouTube, lead with what is new.
- **Pitch the top 3:** who cares, what changes for them, what is surprising, what is shown or verified on
  screen. Prefer a surprising result, a relatable failure or real consequences. A no-tool critic playing a
  bored viewer picks. If the best pitch lacks stakes or a payoff, replace it; faster edits will not rescue
  it. Runner-ups go to `backlog.md`.
- **Long-form story gate** (`story.md`): arguable thesis, central question, viewer stakes, 4-6 beats joined
  by "but" / "therefore", at least one person with a want and an obstacle, a turn around the middle.
  Chapters follow the argument, never a list of companies.
- A Short is its own story with its own hook and payoff, never an excerpt or chapter of a long video.

## 5. Packaging, before the script

- **Titles:** at least 12 from blind subagents, chosen on a cold-viewer ranking of the merged list. Name the
  subject early; an honest curiosity gap the video pays off early; no ALL CAPS, emoji, hashtags, "#shorts"
  or "X vs Y". Every word must be true. Avoid phrasings that bigger videos on the topic already own. Check
  wording against YouTube suggestions:
  `curl -s "https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=TERM"`.
  - Frontier Feed Short: at most 50 characters, the first three words name the machine, company or product
    people search (an unknown brand is not a search word). Long-form: 25-60 characters, keyword early.
  - Silicon Footnote: actor, action, consequence, at most 60 characters; a paradox works ("The Plane Said
    Its Pilot Was Incapacitated"). Mysteries: known noun first, then the twist; poetic titles hide the subject.
- **Thumbnails** (long-form): 3 concepts with one hero object, 0-4 large words (Mysteries 1-3) that add
  tension and do not repeat the title, a visual device (before/after, red marking, scale), strong contrast,
  no charts. `studio/bin/studio thumbnail -o $RUN/thumb.jpg --text "WORDS" --highlight WORD --image bg.jpg`;
  compare the `.small.jpg` previews at phone size. No channel is phone-verified yet, so the API cannot set
  them: the owner does it by hand.
- **Short cover:** the cover scene; check it with `python3 shared/bin/thumbcheck.py $RUN/short.cover.jpg`.

## 6. Research and facts

- Short: `brief.md` with the story in two sentences, the angle, 3-7 facts each with its URL, what the viewer
  watches happen, the target length. Long-form: `facts.md` by chapter with URL and date per fact (parallel
  subagents); a separate checker re-verifies the 10 most important claims.
- The primary source's date is the story date. Traps: a today-dated aggregator item is often a weeks-old
  launch; Hacker News points are not a source; compare a product model with the maker's page; demo pages may
  forbid redistribution; a repository's `assets/` often holds the official demo films under its licence;
  press releases embed films (Vidyard, Wistia, Brightcove) that are not on YouTube.
- Walled sources: Google News, search the exact headline in quotes. x.com:
  `https://publish.twitter.com/oembed?omit_script=1&url=TWEET_URL` (text, date) and
  `https://cdn.syndication.twimg.com/tweet-result?id=ID&token=x` (exact time, video files). A blocked
  newsroom: try the partner, plant or subsidiary site.
- A number on screen equals the number spoken and the source, never rounded up. Use terms exactly. Treat
  deaths with care, no gore.

## 7. Script

Spoken English a curious non-expert understands on first listen: short sentences, concrete numbers, no
jargon, no hype ("game-changer", "insane", "revolutionary"). No politics-bait, defamation, financial
advice or engagement bait. Write for the voice (section 10).

**Short.** At least 8 hooks (frame 1, on-screen text, first spoken line), ranked by a no-tool cold viewer;
pick one the video pays off. Then one sentence of context, one idea per beat with a picture change every
2-3 s, and the end on the payoff or a loop. The first sentence names subject and surprise ("Two scientists
evicted pigeons to fix a noise. The noise was the Big Bang."). First spoken line within 2 s. Length:
Frontier Feed 25-40 s for news, 40-60 s for demos, never above 90 s, 35 s at most without footage;
Silicon Footnote and Mysteries 25-45 s (under 40 s did best). At most 2.7 words per second of runtime;
a turn ("but", "yet", "instead", "why") at least every 20 s. No closing question card unless the question
is real; no "Full episode", "Source footage" or follow prompt at the end. Every sentence maps to a fact in
the brief; a retention editor and a fact-checker read it in parallel, rewrite until both pass.

**Long-form.** Cold open of about 40 s: a moment on screen, a contradiction, the question, the stakes; first
line at most 8 words; no greeting, no table of contents, no title card or "Welcome to" before 60 s. The
machine in the title appears early and any catch is admitted early. Each chapter opens with a tension and
ends with a hand-off; a turn around the middle; the ending answers the central question. At least 160
words per narrated minute (about 1,450 words for 9 minutes) and a turn every 40 s. Test three cold opens
on a no-tool viewer, then one retention editor on the full script. YouTube demonetises mass-produced AI
content: own research, own angle, varied structure and visuals.

## 8. Rights

- Every picture and sound has its source and licence in `$RUN/assets/assets.json`:
  `{"assets": [{"file", "source", "license", "credit", "terms"}]}`, licence one of `own`, `public-domain`,
  `cc0`, `cc-by`, `cc-by-sa`, `press`. The publisher refuses anything else.
- Allowed: our own work (including animations from real data), public domain (NASA, most US government such
  as NTSB, DOE, army.mil, DVIDS; confirm per item), CC0, CC BY, CC BY-SA with attribution, ESA/ESO/NOIRLab
  under their terms, official press material and demo films released for media use. Check each Flickr licence.
- Never: TV news or agency footage (AP, Reuters, AFP, Getty, CBS, ABC, NBC, euronews, Bloomberg, CBC, PBS),
  another creator's video, anything non-commercial or no-derivatives, unlicensed music, company B-roll without
  a media-use release or written permission. A visible credit is not a licence. Never re-upload a video.
- `image_generate` only for concepts and mood, one style line, never faking a real event, product, document
  or person; credit it as AI-generated. Real observations stay in true colour; illustrations are labelled.
- **Memes:** only a documented, publicly circulated template (independent remixes, a documented trend).
  Record the original source, permission for the edit, commercial use, attribution and the beat it lands on.
  Public circulation is not permission; if nothing clears, mark the meme unmet and call the substitute a
  reaction clip or original gag.

## 9. Picture: the editorial gate

- **Benchmark:** `docs/reference-opening.mp4` (Mercury) is the minimum, not a stretch goal: lead with footage
  or recognisable evidence and make the explanation visible through action (a crisp boundary becoming
  blurred instead of a sentence about sharpness). Contemporary non-condensed sans-serif, clear hierarchy.
- **Frame 1** shows or names the specific subject, recognisable at thumbnail size without reading. Within
  2-3 s a cold viewer knows the surprise, stakes or payoff. No logo intro, generic teaser or fade from black.
- **Animation tells the story:** storyboard what moves, why, and what the viewer learns; cut on the spoken
  beat to the action it describes: reveal, cause and effect, before/after, change of perspective. A slow
  zoom, idle loop or moving text on a static card is not storytelling. Draw the mechanism (timeline, signal
  path, the line of code) and change it on the beat. A highlighted document is proof: hold it at most 3 s
  (an investigator's slide 3-6 s when its content is the point). Keep intentional reading holds for proof.
- **The picture shows what the words say:** no stand-in machine under a claim about a specific one, no counter
  or chart that contradicts the narration.
- **Short:** picture change at least every 4 s (2-4 s on Silicon Footnote and Mysteries); at least 55 % of
  runtime on footage or photos (aim 70 %); stills at most 2 s and with motion; a card at most 6 s and never
  two in a row; fill the vertical frame (audit picture fill at least 0.6). Almost no text besides captions and
  the hook headline (Frontier Feed at most 7 words, Silicon Footnote 6, Mysteries 3-6), which sits in its own
  band and never covers the subject.
- **Long-form:** shots at most 9 s (Silicon Footnote aims for about 100 cuts per 10 minutes, median shot at
  most 5.5 s), static share under 0.5, no static stretch over 10 s, mostly full-bleed footage, a diagram at
  most twice, purpose-built charts for 10-17 % of runtime with the decisive number on screen when spoken,
  quotes as 2-4 bites of 8-15 s (at most 12 % of runtime), never a whole soundbite over a slide.
- **Clean every source shot:** crop out logos, burned-in subtitles, timecodes, clocks and watermarks; no shot
  may cross the source's own edit (3-9-frame flashes); remove third-party music from source sound (Demucs
  `htdemucs`) before using it. Credits compact and legible: scene `source` is a bare name of at most 34
  characters (the studio adds "Source:").
- **Footage craft:** cut times from scene detection, not strips:
  `ffmpeg -i clip.mp4 -vf "select='gt(scene,0.25)',showinfo" -an -f null - 2>&1 | grep -o 'pts_time:[0-9.]*'`.
  Map a clip with `-vf "fps=1,scale=192:-1,tile=10x10" -frames:v 1 strip.jpg`; read subject positions on
  frames of at least 640 px with a 10 % grid; strip pre-cut clips at 2 fps before the first render. A 9:16
  window is 31.6 % of a 16:9 frame's width. Wide subjects: a sharp 1080 px band over a blurred cover copy,
  above y = 1330. `tpad` after `setpts` in one chain is silently ignored: use two passes. Documents:
  `pdftotext -bbox` for word boxes, `pdftoppm -r 300` for the page.

## 10. Voice

- **Long-form in the studio** (2026-12-17): the local Qwen voice
  `{"provider": "qwen", "voice": "narrator", "mode": "continuous", "pauses": "tight"}`. Free, no key, no
  quota: re-record a line as often as it needs. Never ElevenLabs for long-form, one voice per video, never
  change `studio/voices/narrator.wav` (setup: `studio/setup_voice.sh`). It records in chunks of about 600
  characters, up to three takes each, checks pauses and a transcription, and caches per chunk. Read every
  voice warning in the render report. A "sounds like X" on a rare name can be the listener's mistake; if
  it is the voice's, rewrite or respell: `"pronounce": {"KAIST": "kyste"}`. A year before a one-letter word
  ("2011. A tsunami") loses its pause: put a longer word first. "Waiting for the voice" means another run records.
- **Shorts** (all channels): ElevenLabs Titan
  `{"provider": "elevenlabs", "voice": "dtSEyYGNJqjrtBArPCVZ", "mode": "continuous", "pauses": "tight"}`, no
  `rate` or `speed`; never substitute another voice, stop if Titan is unavailable. Export the key in the same
  command as the render and check that the log says "via elevenlabs" within 30 s. About 2.9-3.4 words per
  second. Write connected speech; punctuation controls the pauses; one clause per thought. A short sentence
  starting with "And" or "No" after a full stop is swallowed, so is a three-word opener (write 10-13 words);
  two closing questions lose a pause; write "robo-taxis"; letter-number names slow to 2 words per second.
- **Documentaries and episodes** use their pipeline's voices; Mysteries episodes add the disclosed fictional
  presenter Rowan Ellery (publish with `--ai-label`).
- **Rhythm:** `pauses: tight` ends every sentence on the same 0.30 s, a metronome over minutes. Give the story
  breaths: an unvoiced beat at chapter joins, after a joke, before an answer and at the ending; a chapter card
  never flashes by right after a sentence.

## 11. Sound

- Never silence between words: clip sound or a music bed audible between sentences, accents on reveals.
- `studio/bin/studio bed --mood tech|tension|space --seconds N -o bed.wav` (volume about 0.025) is rights-free
  filler, but its tech mood sits at 110-330 Hz and vanishes on phones. For long-form build a bed with
  300 Hz-3 kHz content. A pre-mixed soundtrack (bed plus original sound at the scene times) as `music` at
  volume 1.0 works; build it from a full render's report, because preview timings differ.
- Render report clarity: voice over music at least 16 dB overall and 10 dB in the worst window, but the
  music must still be heard on a phone (22 dB under is gone).
- Real original sound where it proves a point, never a faked crowd: level it with the voice, keep lip sync
  within a frame, subtitle it from word times. The studio normalises to -14 LUFS and -1.5 dBTP.

## 12. Studio

```sh
S=studio/bin/studio
$S validate $RUN/spec.json                    # schema, props, files, duration estimate
python3 shared/bin/inpoints.py $RUN/spec.json  # in-points; look at inpoints.jpg until every scene is clean
$S still $RUN/spec.json --scene 3 --t 1.0 -o s3.jpg
$S render $RUN/spec.json -o $RUN/video.mp4    # --preview for a fast 540x960 draft
$S qa $RUN/video.mp4 && $S audit $RUN/video.mp4
$S templates; $S voices
# Shorts: export $(grep -E '^ELEVENLABS_API_KEY=' .env | head -1 | tr -d '"') && $S render ...
```

- `render` writes `.cover.jpg`, `.contact.jpg` (12 frames), `.captions.srt`, `.chapters.txt`, `.report.json`
  (durations, density, voice takes and warnings, clarity, loudness). `audit` writes `.opening.jpg` and fails
  below the measured floor (static share, longest still, picture fill, motion in second 1, seconds per cut,
  level between words). A pass is a floor, not approval.
- **Spec:** `title`, `format` (`reel` 1080x1920 30 fps up to 40 scenes; `longform` 1920x1080 with
  `"fps": 24`, captions `plain`, up to 240 scenes), `theme`, `voice`, `music` `{path, volume}`, `captions`,
  and scenes with `template`, `narration`, `props`, `media` (path, URL or
  `{"src", "start", "fit", "position", "kind"}`), `source`, `cover`, and `chapter` on long-form (the first
  scene needs one; YouTube shows chapters from 3).
- **Templates:** Shorts `hook` (headline 2-6 words, complete on frame 1; `"align": "top"` when the subject
  sits low in the crop), `media`, `stat`, `quote`, `list`, `compare`, `custom`. Long-form `lf-open` first,
  `lf-chapter` cards of 2-4 s, mostly full-bleed `media`, `lf-stat`, `lf-quote`, `lf-points`, `lf-end` last
  (10-20 s, right side free for end-screen elements). Custom JS animates through `studio.onFrame(t)` as a
  pure function of `t`; no timers, `Date.now()` or `requestAnimationFrame`.
- **Gotchas:** still motion is `props.motion` (`push`, `pan`, `in`, `none`); `media.motion` is ignored.
  `push`/`pan` cut about 14 % of the edges: use `in` for documents and screenshots. `studio still` seeks
  video 1-1.5 s early: decide in-points on exact ffmpeg frames. With continuous voice a narrated scene lasts
  as long as its line and `min_duration` is ignored; a scene without narration lasts `min_duration` (use it
  for original-sound bites). A concat clip counts as one shot for density: split the line into two scenes.
  Check density and word count on the spec before rendering.
- Long-form takes about 3 minutes per video minute on a busy machine. After the render check the picture
  order on frames at every chapter start (a 100+-scene ordering bug was fixed on 2026-12-17) and fix every
  `density` warning.

## 13. Review and the release gate

1. Own check: `qa` and `audit` pass, the report's density, voice and clarity, the contact sheet, the opening
   frames at phone size, a frame at every chapter start.
2. Watch the first 2-3 s muted, then the opening with sound: can a cold viewer say what this is about and why
   it is worth ten more seconds? Motion pays off on the narration, no long holds.
3. One fresh critic (Sonnet max, did not make the video) gets the files only, never your verdict: what is it
   about, why keep watching, what would a viewer notice first. Fix, re-render, check the fixes yourself.
4. Write `$RUN/review.json`: `opening_muted`, `opening_sound`, `critic` (what it said), `audit_ok`, `rounds`,
   `verdict` (`"pass"` or `"hold"`) and `video_sha256` of exactly the reviewed file (`shasum -a 256`). The
   same in `report.md`. If it does not pass, hold it and write what is missing.

## 14. Metadata

- `title.txt`, `description.txt`, `tags.txt` (8-12 tags, most specific first).
- Short description, up to 1,500 characters: keyword line, 3-5 dated facts, the caveat, one real question,
  source URLs, "Narration: AI voice.", 2-3 hashtags ending with `#Shorts`.
- Long-form description, under 5,000 characters: the promise, chapters from the final render's
  `video.chapters.txt`, sources, credits, "Narration: AI voice." Category Science & Technology.
- After a long-form, add two moments to `backlog.md` as future self-contained Shorts.

## 15. Publish

Only through `shared/bin/postiz.py`. Its gate checks `review.json` (pass, this exact file), cleared
`assets.json`, no hashtags in a Short title and the cadence. Exit code 5 means the gate failed: fix the cause
or hold; never work around it (`--skip-gate` is the owner's). When the run's brief says the editor publishes,
stop after writing `READY.md` with the exact command.

```sh
export POSTIZ_API_KEY="$(grep -E '^POSTIZ_API_KEY=' .env | cut -d= -f2- | tr -d '"')" && \
python3 shared/bin/postiz.py --channel frontierfeed posts --days 7 && \
python3 shared/bin/postiz.py --channel frontierfeed publish --kind long --video $RUN/video.mp4 \
  --title "$(cat $RUN/title.txt)" --description-file $RUN/description.txt \
  --tags "$(cat $RUN/tags.txt)" --at 2026-12-24T09:30:00+01:00 --topic SLUG --run-dir $RUN
```

- Shorts: `--kind short --video $RUN/short.mp4`. `--thumbnail` only on a phone-verified channel;
  `--ai-label` when a synthetic presenter appears.
- Verify with `posts`; after `--now` wait 2 minutes and read `notifications` (workspace-wide: match title and
  channel). Record post id and time in `report.md`.
- Quota exhausted: open the channel page first; if the video is live, record it and do not upload again,
  otherwise delete the post and reschedule for the next morning. Thumbnail error: the video is live, note
  the owner action. HTTP 401: reload the key, retry once after 5 minutes, then `READY.md`. Exit 4 (channel not
  connected): `READY.md`, no retry. Never delete a live video except for a factual error.

## 16. Subagents

- Self-contained briefs: today's date and year, the files to read, the output format, and the line "Quality
  first: time and tool calls do not matter; be thorough, verify everything, give your best work." No
  angle-bracket placeholders in a `delegate_task` goal; write literal URLs.
- Give files, never your verdict. No-tool critics: "do not use tools, do not load skills, one message; be
  specific and harsh, rank what to fix first". Use different roles (bored viewer, retention editor,
  fact-checker) instead of one generalist.
- Fact-checkers get one claim set each, open every source and answer CONFIRMED / PARTLY / NOT CONFIRMED with
  wording, URL and date. Critics run in parallel with your own work, never on the critical path.

## 17. Learn

At 24 h and 48 h compare the video with others of similar age on the same channel (Frontier Feed's north
star: views at 48 h, then likes per view, comments, average view percentage, subscribers). Look at the frames
of the weakest and name the likely cause. Patch the channel's `playbook.md`: replace rules instead of adding
them, state evidence and confidence, one experiment variable at a time with at least three counted posts per
arm. Full procedure: `newsroom-growth-review`.
