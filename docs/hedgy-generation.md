# Hedgy implementation status

The hosted application presents independent accounts and the Hedgy brand policy. Its durable queue schedules production ahead of each account's local posting time, leases work to the account worker, stores finished MP4s in R2, and publishes through account-scoped Instagram credentials. Rendering and paid inference run in the installed Mac account worker, outside a user browser tab. The Mac must be awake and online.

OpenAI and ElevenLabs keys are server/worker secrets. The owner-only account UI offers Instagram connection and truthful readiness. A Meta developer app's Instagram Client ID and secret are still required, followed by Instagram professional-account authorization. These cannot be inferred from an Instagram username or login. Missing credentials block scheduled paid generation and publishing.

Unpublished account migrations were consolidated into one generated schema-only migration before first deployment. Applied migrations 0000–0005 remain unchanged; Hedgy's initial account and current brand policy are seeded through application DML rather than data migrations.

Jobs have exclusive leases and heartbeats. Interrupted paid generation requires inspection rather than blindly paying again. Cached specs and audio are reused. Ambiguous publication is marked for attention rather than repeated automatically.

New Hedgy reels go through independent factual accuracy and first-listen reviews before animation planning. The first-listen reviewer sees only the narration and must recover the opening question, answer and causal chain. After those checks pass, a separate reviewer compares the listener’s retelling with the chosen concept and intended question and answer. It sees no script or storyboard. A confident retelling that misses why the outcome happened goes back to the writer with the listener’s interpretation and a specific fix. Each revised script goes through the checks again, with up to three repairs. The existing production plan and twelve specialists stage the approved narration, and assembly validates that the spoken words and punctuation survive the split into shots. A separate review checks the final title and Instagram caption for clarity, accuracy and consistency with the narration. Up to three copy repairs can revise those two fields while preserving the shots. A reel that exhausts an editorial stage without approval stops before rendering. Drafts and findings are retained in generation provenance and private job evidence. All Hedgy generation and review calls use Sol at xhigh.

The story names one visible anchor and ends by showing what changed for that anchor. The assembled storyboard gets a continuity review before post copy. The reviewer records what connects every adjacent pair of scenes using the rendered shot behavior described in the catalog, including the visible state at either end of the cut and the words spoken over the action. Required fixes return to assembly for up to three total assembly repairs, and each valid revision gets a fresh continuity review. Use only as many cuts as the explanation needs. Repeating the same framing can help a viewer see a before-and-after difference. The `trade` shot accepts explicit `quantity: 1` and `quantity: 2` to show matched purchases with the same tender and per-item scale.

Hedgy's generated spec includes `postCaption`, the Instagram copy below the reel. Assembly writes it alongside the finished story: an opening hook, short explanatory paragraphs, a concrete takeaway, and 3–5 relevant hashtags on their own final line. Target 80–140 words; validation requires at least 60 words excluding hashtags, paragraph breaks, distinct hashtags and at most 2,200 characters. Invalid captions use the existing assembly repair loop. The caption stays separate from narration and on-screen subtitles, passes through the render/cache schema, and is sent verbatim to Postiz. Legacy cached specs without it retain their title/topic fallback; this does not rewrite existing Instagram posts.

## Editorial direction

Hedgy tells short stories about everyday mysteries, unusual animal behavior, and the hidden journeys of ordinary objects. Each reel opens on a specific question, follows one visible subject through a causal sequence, and shows the answer in the last shot. Before writing each new reel, Sol drafts a short search query, Monid searches the live web, and Sol proposes stories supported by the returned sources and drawable with the animation catalog. The preflight compares candidates with the full known topic history, including legacy titles. The selected topic is reserved before script generation, and the query, source results and topic key are saved in provenance. Up to three searches use drawable props and read source pages when available. A separate novelty decision compares each pitch with the archive and rejects a familiar mechanism disguised by a new object. Unselected screened ideas replenish a local reserve alongside one-use prepared stories. Every path checks prior topics and reservations. On a collision, choose another candidate. When the reserve is empty and research fails, the worker retries discovery instead of replaying a reel.

For @explainedbyhedgy, the worker compares median skip rates and views for the latest 24 published Instagram captions aged 2–45 days, using Postiz. It refreshes up to five new or week-old measurements per run. It reads POSTIZ_API_KEY or a private ~/.oce/hedgy-postiz.key and keeps the metrics in ~/.oce/hedgy-insights.json. Ignore missing skip rates and zero views. Once each group has four usable posts, pass the comparison to pitching, selection and writing. Test the lower-skip opening when the difference reaches three percentage points. A caption is a proxy for framing and cannot establish what was spoken or what caused a result. Never copy a winning topic. On 2026-12-29 the How/Why/What group had 30.8% median skips and 180.5 median views (10 posts), versus 39.9% and 146 (12 other openings). Previously produced reels can still resume from their saved spec.

New specs use `HEDGY / STORIES`. Older `HEDGY / FINANCE` specs still render and can pass through the evaluation upload path. The account view and job lease apply the current topic to existing Hedgy accounts. Factual review checks the claims actually spoken, including whether an unusual outcome is described as typical. The pipeline also retains the first-listen, story, continuity, copy, and rendered-frame reviews.

The shot library includes `trafficwave` for a braking wave on a test track, `sandnest` for a pufferfish carving radial grooves, and `baggage` for a suitcase on an airport carousel and opening at a reseller. The catalog documents their modes and narration cues. Prepared fallback narrations for these three stories have matching shot sequences and record unresolved reviews if the model pipeline cannot complete.

## Test reel

`artifacts/hedgy/diversification.json` was authored in this Sol-led coding session with Luna production contributions, then rendered with the same Canvas motion library used for automated motion exports. It was not generated by the new API pipeline. Narration/music/SFX use the existing ElevenLabs configuration and cached audio. Render:

```sh
cd chatgpt-site
node --env-file=.env.motion scripts/motion-audio.mjs ../artifacts/hedgy/diversification.json ../artifacts/hedgy/hedgy-diversification.mp4
```

The compositor recognizes HEDGY series and draws a natural brown pixel hedgehog. The test uses monochrome visuals with red accents. The detailed animation/audio specialist briefs are saved beside the MP4; not all proposed scenes are in the first cut.

Validation: hosted typecheck/build, 51 existing tests and two mock API orchestration tests passed. ffprobe verifies 1080x1920 H.264/AAC, 30.283 seconds. Sol/Luna API generation was verified later in this session; new account OAuth and unattended publication remain unverified.

API reference: https://developers.openai.com/api/reference/resources/responses/methods/create

## Owner feedback, revision 2

The canonical account rules now live in `worker/hedgy-policy.ts` and are applied to each API production. Migration 0007 records the account change. The account API presents the current policy even before a stored brand refresh. Hedgy videos use monochrome sparse semantic scenes, no persistent wordmark or logo, no accent, no disclaimer or greeting. Hedgy is an optional actor in at most two scenes. The motion schema rejects incompatible Hedgy specs; the compositor suppresses chrome and background decoration and forces a monochrome theme. Text and captions have distinct vertical bands; contrasting opaque shielding handles intentional overlaps.

Revision 3 supersedes the strict monochrome interpretation: keep complex shaded 3D pixel animations and camera motion with fewer simultaneous panels and labels. Hedgy retains natural brown colouring. Red and green are allowed only for stock direction, gains and losses. The base remains black and white. Migration 0008 persists this correction; the renderer uses explicit semantic palettes rather than decorative accents. Stock and option calculations are hypothetical per-share or 100-share examples as stated in the script. Voice captions and numeric labels occupy separate bands.

Revision 4: Hedgy himself is always a naturally coloured **2D pixel sprite**, including in otherwise 3D scenes. Scene camera clipping is applied before transforms at y=1260, transitions are clipped to the same animation region, captions are clipped to y=1320–1650 and shifted down within it. A 60px empty band separates the regions, including during camera movement. This is a renderer guarantee rather than a prompt-only instruction. Migration 0009 records it.

Revision 5: fit and wrap every caption completely inside its exclusive layout region; captions are no longer clipped. The layout accounts for animated word scaling and stroke padding. Hedgy remains a 2D character but now changes action, pose and expression: recoil at a loss, walk and push a shield, blink and move his feet and paws. Surrounding objects retain shaded 3D pixel animation. Migration 0010 stores these final preferences.

Revision 6: a faster, mechanism-led animation vocabulary replaces unrelated turning icons. Scenes have an explicit action (share purchase, crash, put contract, expiry, payout, net loss, upside or premium). `sync` markers name narration words; the audio arranger resolves their actual TTS start times into scene-local `events`. The renderer uses those timestamps for visual action and synchronized sound cues. Shots target 2–4 seconds with meaningful changes every 0.4–0.8 seconds. Hedgy narration defaults to 1.2 speed. Migration 0011 records the account preference.

Revision 7: narration must form one relatable, causally connected paragraph rather than a series of separate punchlines. Avoid arithmetic and unfamiliar terminology; explain one idea with an analogy and carry it through the film. Subjects use more of the safe animation region, with camera pushes and zoom-through transitions. The new story action vocabulary connects phone protection, concern about a stock, a protective contract, a softened loss, the cost when markets rise, and a clear final takeaway. Migration 0012 records the preference. `MOTION_SPEECH_TEMPO` can ease an existing take without new provider charges, while scaling every word timestamp to preserve synchronization.

Revision 8: preserve the relatable opening analogy. Reusable phone geometry now includes a stepped chassis, inset glass, lock-screen clock, status icons, speaker/front camera, notification, dock controls, side buttons, charging port/speaker holes, antenna seams and rear camera lenses. Hedgy's opening renders it at a finer pixel resolution inside a separate sliding case. Transitions and their sound cues are authored independently; `transitionSound: 'none'` produces a silent cut. The story uses zoom/rise, wipe/tick, hard cut/silence, shutter/glitch, and assembly/shimmer. Scene cues are tied to tactile/financial actions instead of replaying the same swish and tick sequence. Camera exit zoom is enabled only before a zoom transition. Migration 0013 persists the account preference.


## Reproduce the final analogy reel

The checked-in recipe is `chatgpt-site/motion-examples/hedgy-protection.json`. Generated MP4s, HTML previews, provider traces and cost logs remain local under ignored `artifacts/`. With an existing local `.env.motion` audio credential, run:

```sh
cd chatgpt-site
MOTION_LEAD=.04 MOTION_TAIL=.12 MOTION_SPEECH_TEMPO=.85 node --env-file=.env.motion scripts/motion-audio.mjs motion-examples/hedgy-protection.json /tmp/hedgy-protection.mp4
```

Rendering may incur audio-provider charges when the corresponding cache entries do not exist. No API keys or generated media are checked in. Committing these changes does not deploy the Site or connect the remaining unattended generation/publishing integration.

## Motion v3 (shot library) — showcase "The ticket that took off"

v3 replaces "object on black with a headline" with full-bleed, choreographed 3D pixel-art shots. Architecture and ownership are in `docs/motion-v3.md`; the look rules in `docs/shot-bible.md`; review digests per iteration in `docs/reviews/`.

- **Engine** (`src/motion/three.ts`): lit 7-step material ramps (mono/bone/steel/ink/chrome/glass/paper; brown/red/green semantic only), key+rim+ambient light, specular glints, outlines/creases, ground shadows, fog, full perspective camera with near-plane clipping (fly-throughs), explode/slice builds, instancing.
- **Assets** (`src/motion/assets/`): 63 parametric finance models with named animatable parts.
- **Hedgy actor** (`src/motion/actor/hedgy.ts`): redesigned 2D sprite, 17 poses with timing landmarks and cue helpers.
- **Player** (`src/motion/player.ts`, `fx/transitions.ts`, `fx/rig.ts`): two-scene compositing transitions (push, whip, zoomthrough, shatter, pixelsort, melt, iris, cube, flip, dissolve, slice, ink, match), each with its own sound design; camera rig; full-bleed 1080×1290 animation region for `shot` scenes; floor reflection and light grade under the caption band.
- **FX / env / viz** (`fx/particles.ts`, `fx/post.ts`, `env/`, `viz/`): deterministic particles, environments, post effects, finance charts, kinetic type, word-timed phrase captions.
- **Shots** (`src/motion/shots/`): scene type `shot` with narration-synced `events`; `shots/catalog.ts` is the worker-safe catalog the generator uses.
- **Audio** (`scripts/motion-audio.mjs`, `scripts/audio/`): designed sound for all 38 cue kinds (synth + ElevenLabs foley), cue governor (priority, ≤3 overlapping), sidechained music with event-driven lifts, squeeze vacuum/impact, end button, reel-level caption chunking; −14 LUFS / −1 dBTP.
- **Review kit**: `node scripts/review-reel.mjs <reel.mp4> <outDir>` writes frame sheets, per-second motion (dead-hold detection) and loudness/spectrogram reports for reviewers.

Render the showcase:

```sh
cd chatgpt-site
MOTION_VOICE_SPEED=1.15 MOTION_LEAD=.04 MOTION_TAIL=.14 node --env-file=.env.motion scripts/motion-audio.mjs motion-examples/hedgy-squeeze.json /tmp/hedgy-squeeze.mp4
```

Note: this film features Hedgy in most shots because he is the actor of the example (policy: "use Hedgy only when he is an actor"). The schema's two-scene mascot cap applies to the legacy `hedgy` scene type only.

## Viral look and cross-model reviews (2026-11-23)

Baseline reels scored 46 / 42 / 64 out of 100 from independent Opus (high), Neon (high) and Astra (high) reviewers. The reviewers identified a weak hook, props disappearing between shots, a mostly empty black frame and payoffs that were never shown. Sol had also been inventing shot `params` ("production" compositor notes such as `extendFrame`), and the renderer silently ignored them. New Hedgy specs therefore use `look: 'viral'`:

- **Worlds.** `params.world` on every shot paints a full-frame, dimmed pixel-art place behind the action (`src/motion/kit/worlds.ts`; ids in `kit/world-ids.ts`). The places are shop, street, home, kitchen, bank, office, market, exchange, park, night, vault, farm, cafe and carlot. In the viral layout the stage sits lower and the world continues under the captions. A slow push-in plus a punch on every narration event keeps the shots moving.
- **Hook and payoff cards.** The opening hook and final takeaway use plain bold white type, without plates, rules, or outlines. The final title and its sound cue follow the last spoken word, below the scene's action.
- **Captions.** Large white word-pop captions sit low on the dimmed floor. The active word briefly grows. Spoken-number overlays use white too. Caption phrases are chunked at 4 words / 24 characters and also break at commas. Name plates that would land in the caption band are suppressed, and labels never split a word.
- **Shots.** The new `versus` shot shows two option cards with prices, then the gap slams down as a large number. `handoff` keeps the item in the paws, and `present` keeps its tag clear of the actor. `smartphone` is an everyday phone (`phone` shows a stock chart).
- **Generation checks.** Params must be ones the shot actually reads (`SHOT_CATALOG[].params`, built by `build-shot-catalog.mjs`). No shot may be used more than 3 times or 3 times in a row, and no shot may be repeated with identical params. The reel should have 8–14 quick shots across at least two worlds.
- **Models.** Sol (xhigh) still writes and plans. Claude Opus 5.5 (high, through the local Claude subscription) is a second-family critic. It picks the most shareable of three Sol ideas, gates the story with a viral review (score ≥ 88, non-fatal after the last repair), and reviews the rendered contact sheets. When that frame review does not approve, Sol repairs the shot list once, the reel is rendered again, and `scripts/hedgy-finish.mjs` keeps the better-scored version. Every version, review and the selection reason are saved. A continuity review that never approves now keeps the last valid storyboard, marked `unresolvedContinuity`, instead of failing the reel.
- **Sound and pace.** Viral specs keep the natural narration tempo (`MOTION_SPEECH_TEMPO=1` instead of 0.85). The SFX are thinned to story, primary and transition hits, with at most ~1.3 effects per second.

Produce a reel locally with the account-worker path:

```sh
cd chatgpt-site
node --env-file-if-exists=.env.hedgy --env-file-if-exists=.env.motion scripts/hedgy-local-reel.mjs ../artifacts/hedgy/<run> [history.json]
```

For local evaluation while the Opus quota is exhausted, set
`HEDGY_LOCAL_ASTRA_REVIEW=1` to run the pipeline's reviews with Astra (high)
through the Codex subscription. Sol (xhigh) still writes and repairs the reel.
The account worker uses its usual model settings.

For the local evaluation series, each numbered round produces a fresh topic.
Publish one finished reel from every round starting at round 12. Use
`node scripts/hedgy-round-publish.mjs <roundDir> <instagramIntegrationId>` with
the Mac account worker's existing environment and Hedgy's Postiz destination.
The Site uses its stored Postiz credential. The command saves a receipt beside
the reel and succeeds once Postiz confirms publication. If it exits with status 2,
run the same command to reconcile the existing job. Keep the selected video and
caption fixed once submitted. Record the confirmed post before closing the round.

The `statement` shot stages an offer, unpaid interest accumulating, that amount
moving into the loan balance, and the next charge becoming visible. Its figures
are authored in the spec and revealed at narration events. Give each stage only
the figures needed to understand that beat.

### Every run ends in a reel

A Hedgy run never ends without a postable reel. A failed model or transport call returns no text, and each stage treats empty text as an invalid answer:

- **Ideation** keeps the closest idea, or falls back to an eligible concept with an unused everyday item.
- **Story** uses the best fully correct draft. Failing that, it uses the latest well-formed draft, and as a last resort a minimal story.
- **Storyboard** uses the last valid storyboard. Failing that, it uses the latest storyboard sanitised to documented params, worlds, hook and payoff, and as a last resort a deterministic storyboard of `act` shots that keeps every spoken word.
- **Post copy** keeps the latest valid copy.

- **Topic research** that fails or finds nothing new falls back to the built-in concept list (least repeated first). A topic reservation conflict is recorded and does not stop the run.

Rendering is retried once, and a repair render that fails keeps the reviewed first render. An interrupted generation is regenerated rather than left for inspection. The account worker retries a failed production up to three times from its cache before it reports the job as failed. Each fallback is recorded in provenance as unresolved (`ideaFallback`, `researchFallback`, `reservationConflict`, `storyUnresolved`, `storyboardFallback`, `copyUnresolved`, `regeneratedAfterInterruption`), together with every finding. The only remaining stop is a missing model credential.

Past reels that were never posted can be published under a backfill round with `node scripts/hedgy-round-publish.mjs <dir> <integrationId> --round=<N>` (9000+ is reserved for backfills).
