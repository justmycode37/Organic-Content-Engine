# skyfilm: footage-first films, rendered on Google Colab

`scripts/skyfilm/sky` runs on the Mac and does all heavy work on a Colab machine. The Mac only holds text, voice takes, contact sheets and the finished files. Run `sky` without arguments for the command list.

## One film = one folder

`docs/mysteries-of-the-sky/episodes/SLUG/`

| File | What |
|---|---|
| `narration.md` | the film's words: `## 01 · Chapter title`, blank line, one paragraph. The titles become YouTube chapters |
| `film.json` | the film's edit list |
| `short-a.md`, `short-a.json` (b, c) | the same for each Short; one chapter `## 01 · x` is enough |
| `assets.json` | every picture, clip and sound with its source and licence |
| `diagrams.js` | drawn shots (only if the film has any) |

Results: `~/.cache/mots-tools/s4/SLUG/look/` (contact sheets of the assets) and `.../out/UNIT/` (stills, preview.mp4, sheets, qa.json). Voice takes: `.../voice/UNIT/NN.mp3` + `NN.words.json`. Music: `.../music/NAME.mp3`.

## assets.json

```json
{"tag": {"url": "https://…/tag.mp4", "from": 4, "to": 9, "crop": [0, 0, 1, 0.9], "credit": "NASA/Goddard/University of Arizona", "license": "PD", "page": "https://…"},
 "iomap": {"url": "https://…/io.tif", "kind": "map", "credit": "USGS", "license": "PD"}}
```

- `kind`: `clip`, `still`, `map` (equirectangular, for `globe`) or `audio`; guessed from the ending when missing. `url` may be `src:file.png` for a file in the episode folder.
- Clips: `from`, `to` (seconds of the source; **always cut long files to the part you use**: scout with a small `max` first, then cut), `max` (width, default 1920, up to 2560), `deinterlace`, `rotate`. All in-points in the edit list count from the **cut** clip's start.
- `crop` `[left, top, right, bottom]` as fractions: use it to remove burned-in text, logos and timecodes.
- `art: true` (artist's impression or animation), `sim: true` (simulation), `recreation: true`: the label then appears on screen by itself, each time. The credit appears the first time an asset is used and again in the end credits. Never set these wrongly.
- `credit` short enough for a corner; `license`: `PD`, `CC BY 4.0`, `CC BY 3.0`, `CC BY-SA …`; `page` = the page where the licence was read.

`sky fetch SLUG` downloads new entries only and prints each size. **Look at every contact sheet.** `sky zoom SLUG ASSET T0 T1 [N]` shows part of a clip closer.

## Edit list

```json
{"title": "…", "accent": "#ff5a4f", "tail": 12, "pauses": {"03": 1.6},
 "music": [{"file": "a", "at": 0}, {"file": "b", "at": "04", "gain": -1}],
 "credits": ["Film title", "Narration: AI voice"],
 "shots": [
  {"clip": "tag", "in": 1.2, "sfx": "whoosh_big", "text": [{"s": "IT SANK", "size": "xl", "pos": "bl", "at": "+0.4"}]},
  {"at": "the surface gave way", "still": "crater", "move": [[0.5, 0.5, 1.0], [0.62, 0.4, 1.7]], "fx": "zoom"},
  {"at": "end", "clip": "earth", "credits": true, "fx": "dissolve"}]}
```

**A shot runs until the next shot's `at`.** Cues (`at`, `until`, `wipe`):

| Cue | Meaning |
|---|---|
| `"some spoken words"` | when these words are spoken, searched after the previous shot |
| `"05"`, `"05:some words"` | start of chapter 05; words inside chapter 05 |
| `"+1.2"` | seconds after the previous shot's start (for `text`, `mark` and `sfx`: after this shot's start) |
| `"end"` | the last word has been spoken |
| `"…\|-0.3"` | any cue, moved by seconds |

**What a shot shows** (one of):

| Key | Shows |
|---|---|
| `clip` | footage. `in` (s), `speed`, `smooth` (blend frames when slowed), `reverse` (plays backwards and ends at `in`), `loop`, `sound` (dB: play the clip's own sound, 0 is as loud as an effect) |
| `still` | a photograph under a moving camera |
| `globe` | a real map on a lit, turning sphere: `lon`, `lat`, `spin` (°/s), `r` (radius / frame height, or `[from, to]`), `pos`, `sun` `[lon, lat]`, `rim` colour, `stars` (asset id for the background) |
| `compare` | `[a, b]`: b wipes over a at `wipe`; `"split": true` shows both side by side. `grades`, `moves`, `ins` take one entry per side |
| `draw` | a function in diagrams.js, with `args` |
| `color` | a plain ground (rarely) |

**Camera:** `move` `[[x, y, zoom], …]`, two or more points; x, y = the picture point in the middle (0–1), zoom 1 = fills the frame. `ease`: `soft`, `linear`, `in`, `out`. `tilt` `[from°, to°]`. `fit: "contain"` shows the whole picture over a blurred copy. `shake` (px). Zoom only as deep as the pixels allow; the render warns above 1.6×.

**Look:** `grade` `{exposure, contrast, sat, gamma, temp, black, lift, soft, tint}`, or `"none"`. `tint` colours a greyscale picture: plum, ember, ice, mars, gold, steel, violet, teal. Never tint a picture whose real colour is the point.

**Cut:** `fx`: `cut` (default), `dissolve`, `flash`, `whip`, `zoom`, `dip` (out to black and in again), `mosaic`. Plain cuts most of the time.

**End credits:** the last shot (`"at": "end"`) needs `"credits": true`; it dims its picture and lists `credits` plus every source by itself.

**Text** (key `text`, one or a list): `{"s", "at", "until", "pos", "size", "color"}`; `pos` = `tl tc tr cl c cr bl bc br` or `[x, y]`; `size` = `s m l xl num`; `color` = `"accent"` or hex. Counter: `{"s": "{} km/h", "count": {"from": 0, "to": 37000, "dur": 1.5}, "size": "num"}` (`fmt` optional). Text and marks may start at most when the shot does; a mark or text cue must fall inside its shot.

**Marks** (key `mark`, one or a list) follow the picture: `{"kind": "ring|box|arrow|dot", "x", "y", "r", "text", "side": "l r t b", "from": degrees (arrow), "at", "until"}`; x, y in picture fractions, r as a fraction of the picture's width.

**Sound effects:** `"sfx": "whoosh"` or `[{"n": "boom_soft", "at": "gave way", "gain": -3, "len": 2}]`. A name that starts with `riser` or `rev_` peaks **on** its cue. Library: `ls ~/.cache/mots-tools/s4/_lib/sfx`. An audio asset id works too.

**Recorded voices** (mission control, real instrument sound) as their own chapter: `"order": ["01", "b1", "02"]`, `"bites": {"b1": {"clip": "nav", "in": 12.0, "out": 17.5, "say": "Touchdown declared", "gain": 0}}`. The shots under it use the cue `"b1"`.

**Levels are automatic.** The music sits under the voice and swells in pauses; `pauses` gives a chapter a longer breath after it (default 0.45 s). `bed` `[under, open]` in dB overrides (default `[-15.5, -6.5]`).

**Shorts:** `"format": "short"` (1080×1920). Word captions come by themselves at `caption_y` (default 0.665). Keep text and marks above 0.62 and below 0.12 of the height, and clear of the right-hand edge. A landscape picture is cropped to the middle third: steer with `move`, or use `fit: "contain"` with zoom 1.3–1.8.

## Diagrams

`export function name(k) { k.bg(); … }`, called once per frame; it paints everything from `k.t`. Tools are documented in `kit.js`. `k.cue("spoken words")` gives the time a phrase is spoken, `k.on("words")` a 0–1 fade from there. Use `k.W`, `k.H` for positions so it also fits a Short. Use `k.pic("assetid", …)`, `k.disc(…)` or `k.img("assetid")` with the id written out for real pictures inside a drawing; their credit and label then appear by themselves. Ids that come from `args` go into `args.images`.

## Work order

`fetch` → look → `check` → `stills` → look → (voice) → `check` → `stills` → `render` → look at the sheets, `frames`, qa.json. Rendered shots are cached: after a change only the changed shots are made again (moving a shot in time costs nothing). A full render needs every voice take. Without takes `check` and `stills` use draft timing (165 words a minute).
