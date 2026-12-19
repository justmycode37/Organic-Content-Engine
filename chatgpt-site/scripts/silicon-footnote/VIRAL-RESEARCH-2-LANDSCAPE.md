# What works in tech-failure documentaries right now (19 Dec 2026)

Research for Silicon Footnote's next 10 films. It follows `chatgpt-site/scripts/silicon-footnote/VIRAL-RESEARCH.md` (12 Dec).

## Method and limits

- **Channels:** I pulled flat listings of the newest ≤200 uploads from 56 channels and scored each long-form video (≥6 min) as views ÷ its channel median. 35 channels are new since 12 Dec, including Kevin Fang, Mustard, Nexpo, 74 Gear, Green Dot, Mini Air Crash Investigation, Seytonic, Low Level, Fireship, Darknet Diaries, Brew, Lume, Cryton, File X, Gloam, TALEYE, Toxic Threads, Inqalaab and Invisible Game.
- **Searches:** I ran 40 YouTube searches limited to uploads from the past year and sorted by views. These surfaced the small channels.
- **Openings:** I read the first 2–3 minutes of auto-captions for 13 outliers, and the endings of 7.
- **Thumbnails:** I inspected about 25, including 8 of ours.
- **Shorts:** I scraped the Shorts tabs of 7 niche channels and ours.

**What public data can't show:** CTR, retention, impressions and traffic sources.
- Subscriber counts are today's, so they are higher than at the time of the breakout.
- Views in the listings are rounded, and dates are approximate.
- View-sorted searches show winners, not the flops that used the same recipe.
- Midway through, YouTube started bot-checking per-video requests and returning 429 errors. I therefore couldn't verify Shorts caption styling or every Short's duration, and I have no Gloam captions.

Raw data is in `research2/`: `ch/`, `search/`, `subs/`, `thumbs/`, `outliers_*.txt` and `shorts_views.json`.

## 1. The landscape in numbers

| Channel | Subs | Median | Biggest video | × median |
|---|---:|---:|---|---:|
| Kevin Fang | 206K | 546K | *Dev Deletes Entire Production Database, Chaos Ensues* (10.3 min) | 6.6× |
| Low Level | 1.22M | 269K | *I Hacked This Temu Router. What I Found Should Be Illegal.* | 19.3× |
| Lume | 395K | 332K | *He Outsmarted Europe's Best Bank Engineers and Stole $10 Million Using a $5 Tool* | 13.9× |
| Mini Air Crash Inv. | 238K | 89K | *The INCREDIBLE Captain Who Broke The Rules And Saved 418 Lives* (10.8 min) | 61.8× |
| Enrico Tartarotti | 272K | 96K | *The Insane Design Of Messaging* | 21.8× |
| Cryton | 136K | 567K | *Lux: The Most Hated Man on the Dark Web* | 6.9× |
| Damon Cassidy | 350K | 116K | *The (Overdue) Collapse Of The AI Bubble* | 19.0× |
| 74 Gear | 1.41M | 731K | *Delta Pilot Arrested 20 Minutes Before Departure* | 16.4× |
| Kyle Hill | 2.83M | 612K | *The Elephant's Foot – Corpse of Chernobyl* (20M) | 32.7× |
| Brew | 2.92M | 890K | *How the Internet Caught a Cannibal* (8.0M) | 9.0× |
| Coffeezilla | 4.79M | 1.7M | *Investigating The President* (11M) | 6.5× |

**Our topics have demand this year.** The top uploads of the past 12 months include:
- Veritasium's xz backdoor (17.1M)
- WSJ on North Korean IT operatives (10.5M)
- jeffostroff on the Learjet 60 crash (7.4M)
- fern's *Hansa* (5.4M)
- Hank Green's *The Theranos Trap* (5.0M)
- Inqalaab's Silk Road film (3.7M from 47K subs)
- Gloam's Binance film (2.6M from 9K subs)

## 2. Patterns across the outliers

**Topics.** Six story types keep winning:
- A heist or hack by one clever person (Lume, File X, fern, Low Level).
- A dark-web manhunt (Cryton, Toxic Threads, fern, Inqalaab).
- A fresh crash with released audio or data (TALEYE, jeffostroff, Mentour).
- "One mistake destroyed X" (Kevin Fang, Veritasium).
- Fraud with a villain (Coffeezilla).
- "(Overdue) Collapse of…" takes on hype (Invisible Game, Damon Cassidy).

Infrastructure explainers and "what changed afterwards" stories are absent.

**Titles.** I compared 417 outliers (≥3×) with 4,179 other videos from 37 niche channels. The effects are modest but consistent:

| Title feature | Normal | Outliers | Lift |
|---|---:|---:|---:|
| A **$ amount** | 3.0% | 5.5% | 1.9× |
| **Time compression** ("in One Night", "43 Seconds") | 1.2% | 2.4% | 1.9× |
| "The X Who/That…" | 4.8% | 6.7% | 1.4× |
| A person word (he, hacker, pilot, kid…) | 16.8% | 21.8% | 1.3× |
| A question mark | 8.0% | 6.7% | 0.84× |
| Two sentences ("X. Then Y.") | 5.4% | 4.3% | 0.80× |

The median length is 45 characters in both groups. Formulas that work:
- **[Entity] lost/stole [exact $] [in tiny time/with tiny tool]:** *How Binance Lost $6,300,000,000 in One Night*, *How GitHub's Database Self-Destructed in 43 Seconds*.
- **The [role] Who [did X] and [twist]:** *The Hacker Who Chased the Illuminati and Was Found Burned in a Forest*.
- **A franchise:** Cryton's "…: The Internet's Most Disturbed User" has three hits (3.9M, 2.3M and 1.0M). Invisible Game copied Patrick Cc's "(Overdue) Collapse of" and got 3.6M.

**Thumbnails.**
- **One rendered hero object, no face:**
  - Gloam: red clay "HACKER" and blue "ENGINEER" figures, with gold coins streaming into a yellow BINANCE safe.
  - TALEYE: an iced Learjet in cutaway, with cyan passengers and red pilots under a warning light.
  - Mustard: an x-ray of the Nautilus under the ice.
  - Lume: a faceless red figure tunnelling up into a vault of cash.
- **A broken brand object with 2–3 words:**
  - fern: the Hansa ship cracked open over a blue police light, captioned "THE PERFECT TRAP".
  - Veritasium: a glowing Linux penguin with "xz" eyes, captioned "Infected.".
- **The artefact itself:**
  - Kevin Fang: a Slack message reading "oops just rm -rf'd the db, does linux have undo? 😇", and the Cloudbleed code line `if (++p == pe)` over a mushroom cloud.
  - Enrico: an "I love you" bubble with "Read 9:39" circled in red.
- **A face only when the person is the story:** File X uses Karl Koch's portrait with fire and an Illuminati eye, captioned "WHAT DID HE KNOW?".

What they share is one focal object, at most 3–4 words, a dark background with one hot colour, and no source watermarks.

**Runtime.** Across 5,666 videos on 46 channels, the share reaching ≥3× rises with length:

| Length | 6–10 min | 10–15 | 15–20 | 20–30 | 30–60 |
|---|---:|---:|---:|---:|---:|
| Share ≥3× | 4.4% | 6.6% | 9.9% | 14.9% | 11.2% |

This is partly confounded, since bigger stories get longer films. Short breakouts still happen: TALEYE at 8.7 min, Kevin Fang at 10.3 and Mini Air Crash at 10.8.

**Openings** (13 read). Every one delivers its promise within 60–90 s. There are four types:
1. **Present-tense scene, named person, twist.**
   - *fern Hansa:* "Daniel just bought ecstasy on Hansa…" A support dispute follows, then the reveal at 0:45: the helpful admin is the Dutch police. "This is Operation Bayonet" comes at 1:20, then "largely based on Wired's reporting."
   - *Lume:* "France, Nice. A man walks into the most secure bank in France with an alarm clock in his pocket." Then the stakes list ("8 m, 96 hours, 371 boxes, 10 million dollars"), and at 1:10 the explicit question.
2. **Ending first.** *File X* opens on the burned body and gasoline can in a German forest, 1989. It plants "23" and "a 75 cent accounting error", and at 1:55 says: "This is the story of Karl Koch, the hacker who…".
3. **Primary audio first.**
   - *TALEYE* opens on the real ATC mayday tape ("We're going to crash into the ground"). Then: "77 seconds, nine people on board. What really happened…?" A source statement follows at 0:30. Then come the people, each with one human detail.
   - *74 Gear* opens on CCTV: "You're watching a Delta pilot… being arrested."
   - *Veritasium* opens with a soundbite montage.
4. **Artefact plus voice.**
   - *Kevin Fang* reads the engineer's chat line, then goes deadpan: "a beautiful day in Silicon Valley… just kidding, GitLab is fully remote".
   - *Enrico:* "This is the message you sent this morning".

**Pacing, voice and visuals.**
- Plants pay off later. TALEYE: "a tail shaped like a T… Hold on to that."
- A familiar-frame line orients the viewer. fern on Mitnick: "Catch Me If You Can, but with computers."
- Lume and TALEYE narrate in short, timestamped, number-dense sentences, which suits TTS.
- Where real footage exists, it leads (74 Gear, Mentour). Without it, channels rebuild the scene in 3D (Gloam, TALEYE, Mustard) or animate screenshots (Kevin Fang).

**Endings** (7 read) bookend the opening, give the protagonist's fate and stop:
- Lume returns to its vault-wall sentence.
- File X returns to "23".
- TALEYE names the nine people again and replays the tape.
- fern and Kevin Fang close on the present-day consequence or systemic lesson ("none of which were a single person's fault").

None of them recaps.

## 3. Small-channel breakouts (under 100K subscribers)

| Channel (subs today, videos) | Median | Breakout | Views | × | Length |
|---|---:|---|---:|---:|---:|
| TALEYE (4.75K, 41) | ~0.5K | *The Last 77 Seconds of the Florida Learjet 60 Before The Crash* | 4.5M | ~8,800× | 8.7 min |
| ÆTHER (3.4K, 1) | — | *Flight MH370: The Man Who Made It DISAPPEAR* | 3.1M | first video | 25 min |
| Gloam (8.7K, 8) | 2K | *How Binance Lost $6,300,000,000 in One Night* | 2.6M | 1,300× | 14.9 min |
| UnderTheHeadline (16.5K, 25) | 39K | *Nepal Floods 2026 Explained: What Caused the Deadly Flash Flood?* | 4.1M | 105× | 12.5 min |
| File X (17.1K, 5) | 28K | *The Hacker Who Chased the Illuminati and Was Found Burned in a Forest* | 3.8M | 136× | 32.5 min |
| Toxic Threads (24.5K, 11) | 162K | *Rotten.com: The Most Disturbing Website In The Internet's History* | 3.5M | 22× | 13.0 min |
| Inqalaab (46.7K, 92) | 9.7K | *Dark Web King: From Bedroom Student to Billionaire Drug Lord* (Silk Road) | 3.7M | 380× | 25.2 min |
| Invisible Game (61.7K, 36) | 210K | *The (Overdue) Collapse of Bullsh\*t Companies* | 3.6M | 17× | 16.4 min |
| Finest Explainer (69.8K, 22) | 578K | *The Most Dangerous Computer Viruses Explained In 8 Minutes* | 6.2M | 11× | 8.6 min |

What these breakouts did differently:
1. **A proven topic with a narrower angle.** Gloam covers one night and one exact dollar figure. TALEYE covers the last 77 seconds. Inqalaab tells the Silk Road as the story of a "bedroom student".
2. **Speed.** TALEYE, UnderTheHeadline and jeffostroff (7.4M on the same Learjet) published within weeks of the event, using fresh primary audio and data.
3. **Big-channel packaging on a nobody channel.** Gloam's clay set and TALEYE's cutaway look like the work of channels with 1M subscribers.
4. **The hit doesn't transfer.** Each of Gloam's other 7 videos has under 9K views. TALEYE's follow-ups on the same crash got 5.5K, 4.7K and 650. A breakout is a single video, so each film must be packaged as if it were the one.

## 4. Shorts

| Channel | Shorts seen | Median | Top Short |
|---|---:|---:|---|
| Fireship | 48 | 1.3M | *Why do computers suck at math?* (8.7M, ~55 s) |
| Mentour Pilot | 48 | 805K | *Airplane Crashes into Cars in Miami!* (6.1M, 2:55) |
| Kyle Hill | 48 | 381K | *A man just fell into a nuclear reactor…* (5.3M, ~2:00) |
| Low Level | 48 | 112K | *Why Learn C for Programming?* (2.1M) |
| MagnatesMedia | 29 | 69K | *MrBeast Explains The YouTube Algorithm In 46 Seconds* (4.1M) |
| Mini Air Crash | 7 | 13K | *The World's Nicest Hijacker* (90K) |
| **Silicon Footnote** | 39 with counts (98 posted) | **4** | *The Two Different Battery Flaws That Doomed the Galaxy Note 7* (893) |

The top Shorts state the shock in their first sentence, in plain words:
- Kyle Hill: "Hey, so a guy just fell into a nuclear reactor. What? Don't worry, he's fine."
- Mentour: "This looks absolutely terrifying, but what happened and how was it possible?"

Their titles are 4–7 words and make sense alone. Fireship's last line restates the title ("that's why your computer sucks at math"), so the Short loops. Length follows content: about 55 s for one idea, 2–3 min for a breaking crash with footage.

Ours read like film chapters. Their titles run 10–15 words and need context, as in *What the SEC Found About Knight Capital* (2 views). Our only Short above 100 views stands on its own.

## 5. Our channel

| Film | First upload (12 Dec) | Re-upload (13–14 Dec) |
|---|---:|---:|
| *The Line of Code That Hid FTX's $8 Billion Hole* | 154 | 11 |
| *He Stopped WannaCry. Then the FBI Arrested Him.* | 92 | 8 |
| *The $30 Billion Truck That Rolled Downhill* | 72 | 4 |
| Boeing / Toyota / Note 7 / Theranos | 46 / 39 / 38 / 16 | 4 / 1 / 4 / 4 |
| AF447 / Stuxnet / Silk Road | 12 / 9 / 8 | 3 / 6 / 3 |
| **Total** | **486** | **48** |

Our earlier films did better: Imola 853, Knight Capital 644 and *The Plane Said Its Pilot Was Incapacitated* 326. The channel has 7 subscribers.

What this suggests:
1. **Topic is not the bottleneck.** This year, Silk Road got 3.7M on Inqalaab and Theranos got 5.0M on Hank Green. Ours got 8 and 16.
2. **The first-upload covers were raw frames.** They showed a smiling WSJ reporter (FTX), a smiling Marcus Hutchins, Trevor Milton on a webcam with a Business Insider watermark, and a Lion Air frame labelled "Flight 610 (NBC animation)". None shows the stakes, and the watermarks make them look like reuploads.
3. **The re-uploads had designed covers but got 10× fewer views.** Examples are "ONE SETTING allow_negative" and "IT NEVER WORKED.". They were also duplicates posted a day later, so I can't separate the effect of duplication, timing and design. Duplicates split a new channel's signal and should stop.
4. **Our strongest titles already follow the winning patterns:** a $ figure, an object and a twist. Our "X. Why Y?" titles underperform, as do two-sentence titles across the niche.

## 6. Rules for the next 10 films (ranked)

1. **Use one designed hero object for the thumbnail, never a raw frame.** Rebuild the object or wreck in 3D or illustration, use at most 3–4 words, and leave out watermarks. *Example:* Gloam's clay Binance safe (2.6M from 9K subs).
2. **Put the artefact on the cover when one exists:** code, a chat message or a setting. *Example:* Kevin Fang's `if (++p == pe)` Cloudbleed cover. For FTX, that means `allow_negative` on a vault, not a face.
3. **Make the title [Entity] + [exact $ or time] + [tiny cause], as one sentence of 60 characters or fewer.** *Example:* "How Binance Lost $6,300,000,000 in One Night". Avoid "X. Why Y?" (0.80× lift).
4. **Take a proven topic, but a narrower angle than the big channels.** *Example:* Inqalaab's "bedroom student" Silk Road (3.7M) against our broad version (8).
5. **Give one slot per round to an incident under 3 weeks old with released audio or data.** *Example:* TALEYE's Learjet (4.5M at 4.75K subs) and UnderTheHeadline's Nepal flood (4.1M).
6. **Cold open on primary audio or a present-tense scene with date, place and a named person, with the twist by 0:45.** *Example:* fern Hansa (the admin is the police).
7. **By 1:00–1:30, ask the explicit question and say "This is the story of…".** *Example:* Lume ("So how does a portrait photographer beat…?").
8. **Name the sources in one sentence right after the hook.** *Example:* TALEYE ("…where sources disagree, we'll say so").
9. **Plant a motif early and pay it off in the last minute.** *Example:* File X's "23" and Lume's vault-wall sentence.
10. **Write staccato, scene-level narration for the TTS voice, with clock times and numbers on screen.** *Example:* Lume ("5:30 p.m. Flickering neon. Empty chairs.").
11. **Give each key person a name and one human detail.** *Example:* TALEYE's 20-year-old co-pilot who "learned to fly from her father".
12. **Re-hook every 2–3 min with a planted detail or an open question.** *Example:* TALEYE ("Hold on to that").
13. **Run 14–15 min.** Outliers peak at 20–30 min (14.9% reach ≥3× vs 6.6% at 10–15 min). If the owner agrees, give the two strongest stories 18–20 min. *Example:* Gloam (14.9 min).
14. **End on the protagonist's fate, a callback and the present-day consequence, then stop within 60 s of the climax.** Don't recap. *Example:* Kevin Fang GitLab.
15. **Never re-upload a film. Build a repeatable title franchise instead.** *Example:* Cryton's "The Internet's Most Disturbed User" (three hits). For us, a candidate is "The Line of Code That…".

## 7. Rules for Shorts

1. **The first sentence states the shock plainly over the strongest frame.** *Example:* Kyle Hill ("Hey, so a guy just fell into a nuclear reactor", 5.3M).
2. **Write a 4–7-word title that stands alone.** *Example:* Fireship ("Why do computers suck at math?", 8.7M).
3. **Each Short is a complete mini-story, with setup, reveal and payoff, not a film chapter.** *Example:* our Note 7 battery Short (893 against our median of 4).
4. **End by restating the title so the Short loops.** *Example:* Fireship ("that's why your computer sucks at math").
5. **Let length follow content: 45–60 s for one idea, up to 3 min for a breaking event with footage.** *Example:* Mentour's Miami crash (2:55, 6.1M).
6. **Publish a breaking-incident Short within days when real footage exists.** *Example:* Mentour's *BREAKING! Private Jet Crashes In Florida* (5.2M).
7. **Post 2–3 Shorts per film, built from its single best reveal, instead of about 10.** 98 Shorts with a median of 4 views suggests volume isn't helping. Public data can't show whether it hurts.

I could not check caption styling or first frames, because video downloads were blocked.
