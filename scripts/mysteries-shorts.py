"""Cut vertical YouTube Shorts from finished Mysteries of the Sky episodes.

    python3 scripts/mysteries-shorts.py [short-id ...]

Each short joins one or two whole chapters of a finished episode (mix, picture and
timing untouched), places the 16:9 picture on a blurred, darkened copy of itself,
and adds a hook line above and word-timed captions below. Chapter 01 openings are
cut before the "Welcome to Mysteries of the Sky" line. Output goes to
~/Movies/Mysteries of the Sky/Ready to Post/Shorts/<id>.mp4 with a <id>.json
sidecar (title, description) for scripts/mysteries-youtube-post.mjs.
"""
from pathlib import Path
import json
import re
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from mots_captions import display, scripted, sections  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
READY = Path.home() / "Movies/Mysteries of the Sky/Ready to Post"
OUT = READY / "Shorts"
W, H, FPS = 1080, 1920, 24
VIDEO_Y = 640  # 1080x608 picture
CAPTION_Y = 1300
CREAM = (255, 241, 234)
FONTS = Path("/System/Library/Fonts/Supplemental")

SHORTS = [
    ("sl9-booked", "shoemaker-levy", "The comet that was booked to hit Jupiter",
     ["A string of pearls", "A date with Jupiter"]),
    ("sl9-fragment-g", "shoemaker-levy", "Six million megatons, on Jupiter",
     ["The first impact", "Fragment G"]),
    ("pulsar-lgm", "pulsar", "1967: a signal that ticked like a clock",
     ["Little green men", "A second clock"]),
    ("pulsar-lighthouse", "pulsar", "A dead star that spins thirty times a second",
     ["A cosmic lighthouse", "The heart of the Crab"]),
    ("cmb-pigeons", "cmb", "The hiss they blamed on pigeons",
     ["A noise in every direction", "The pigeons"]),
    ("cmb-fog", "cmb", "Why the whole universe still glows",
     ["A fog that cleared", "Stretched by expansion"]),
    ("sn1987a-neutrinos", "sn1987a", "The particles that beat the light by three hours",
     ["A message before the light", "Thirteen seconds"]),
    ("sn1987a-iron", "sn1987a", "The iron in your blood was made like this",
     ["Powered by cobalt", "Where iron comes from"]),
    ("dark-matter-flat", "dark-matter", "Galaxies spin too fast to hold together",
     ["A galaxy that should fly apart", "The curve that stayed flat"]),
    ("dark-matter-rubin", "dark-matter", "Vera Rubin weighed the invisible",
     ["Vera Rubin", "A telescope with her name"]),
    ("leavitt-30-cents", "leavitt", "Paid 30 cents an hour, she found how to measure the universe",
     ["Henrietta Leavitt", "Two clouds in the south"]),
    ("leavitt-andromeda", "leavitt", "The night the Milky Way stopped being everything",
     ["A star in Andromeda", "Island universes"]),
    ("eclipse-einstein-number", "eclipse-1919", "Does light fall? Einstein said: twice as much",
     ["Does light fall?", "Einstein's number"]),
    ("eclipse-fame", "eclipse-1919", "1919: the eclipse that made Einstein famous overnight",
     ["The announcement", "Overnight fame"]),
    ("51peg-wobble", "51-pegasi", "How to find a planet you cannot see",
     ["The wobble", "A barcode in starlight"]),
    ("51peg-furnace", "51-pegasi", "A giant planet with a four-day year should not exist",
     ["Too fast to be real", "A world in the furnace"]),
    ("oumuamua-first", "oumuamua", "The first object we ever saw from another star",
     ["Found on the way out", "An orbit with no return"]),
    ("oumuamua-push", "oumuamua", "Something pushed ʻOumuamua, and nobody knows what",
     ["An unexplained push", "Not like a comet"]),
    ("dark-energy-faint", "dark-energy", "The universe is speeding up, and no one knows why",
     ["Too faint", "Speeding up"]),
    ("dark-energy-worst", "dark-energy", "The worst prediction in the history of physics",
     ["The energy of empty space", "The worst prediction"]),
    ("betelgeuse-dimming", "betelgeuse", "Betelgeuse dimmed to a third of its brightness. Here's why",
     ["A veil of dust", "The star that blew its top"]),
    ("betelgeuse-companion", "betelgeuse", "Astronomers finally photographed Betelgeuse's hidden companion",
     ["Caught on camera", "Heavier than expected"]),
    ("lrd-deepest-look", "little-red-dots", "Thirty hours of Webb time on one red dot. Here's what it found",
     ["The deepest look", "Everything fits"]),
    ("lrd-seeds", "little-red-dots", "Every giant black hole had to start somewhere. These red dots may be the seeds",
     ["Seeds of giants", "Growing in the dark"]),
    ("hubble-webb-deeper", "hubble-tension", "Webb was supposed to end the argument. It made it deeper",
     ["Webb's sharper eyes", "A second team"]),
    ("hubble-void", "hubble-tension", "Are we living inside a giant cosmic void?",
     ["A burst of early energy", "Are we inside a hole?"]),
    ("cassini-enceladus", "cassini", "Cassini flew 49 km above an alien ocean and tasted hydrogen",
     ["Hydrogen from the deep", "Almost everything life needs"]),
    ("cassini-last-signal", "cassini", "Cassini's last signal reached Earth 83 minutes after it was gone",
     ["The last look around", "The final signal"]),
    ("voyager-silence", "voyager-1", "Four days before Voyager 1 reached one light-day, it went silent",
     ["Silence on the line", "It spoke again"]),
    ("voyager-titan-choice", "voyager-1", "To see Titan, Voyager 1 gave up Uranus and Neptune",
     ["The rings of Saturn", "The choice at Titan"]),
    ("euclid-ring", "euclid", "A perfect Einstein ring was hiding around a nearby galaxy. Euclid caught it in a blurry test image",
     ["The ring no one noticed", "A perfect alignment"]),
    ("euclid-900-million", "euclid", "26 million galaxies in one week. Euclid is aiming for 900 million",
     ["Twenty-six million in one week", "Nine hundred million galaxies"]),
    ("opportunity-last-sun", "opportunity", "Opportunity's last photo of the Sun was a single ghostly dot",
     ["Tau ten point eight", "The last transmission"]),
    ("opportunity-thousand-calls", "opportunity", "NASA called a silent rover on Mars more than a thousand times",
     ["More than a thousand calls", "I'll be seeing you"]),
    ("nh-blue-sky", "new-horizons", "Pluto has a blue sky, and it paints its own moon red",
     ["A blue sky", "Pluto paints its moon"]),
    ("nh-arrokoth", "new-horizons", "On New Year's Day 2019, a spacecraft photographed the most distant world ever visited",
     ["New Year's Day, beyond Pluto", "Two worlds that touched gently"]),
    ("atlas-mars", "3i-atlas", "A rover on Mars photographed a visitor from another star",
     ["A view from Mars", "Ten thousand times fainter"]),
    ("atlas-methane", "3i-atlas", "Its ice holds more heavy hydrogen than any methane ever measured around the Sun",
     ["A record in the methane", "A frozen birthplace"]),
    ("tcrb-warning", "t-crb", "It dimmed a year before it exploded in 1946. In 2023, it dimmed again",
     ["The warning sign", "The star wakes up"]),
    ("tcrb-twilight", "t-crb", "When T CrB finally erupts, here is where to look",
     ["Low in the twilight", "What you will see"]),
    # Slate 3 (2026-12-20)
    ("mercury-no-brakes", "mercury", "It reached Mercury without a braking burn",
     ["Caught, gently", "The burn that stopped early"]),
    ("mercury-pluto", "mercury", "Mercury is harder to reach than Pluto",
     ["Closest, and hardest", "Falling is the easy part"]),
    ("woh-closeup", "woh-g64", "The first close-up of a star in another galaxy",
     ["The egg in another galaxy", "One dot among billions"]),
    ("apollo-first-flag", "apollo-sites", "The first flag on the Moon fell over. Here's why",
     ["Tranquility Base, today", "The flag that fell"]),
    ("apollo-mirrors", "apollo-sites", "Apollo left mirrors on the Moon. We still hit them",
     ["A light that comes back", "The mirrors are fading"]),
    ("titan-landing", "titan", "2 h 27 min of falling. Then it hit the ground",
     ["The last kilometre", "Like damp sand"]),
    ("titan-only-photos", "titan", "Titan's ground: photographed only once",
     ["Stones on another world", "One command, never sent"]),
    ("venus-last-camera", "venus", "The last camera on Venus. Then nothing for 44 years",
     ["A hundred and twenty-seven minutes", "What is that lying in the dirt?"]),
    ("venus-hotter", "venus", "Twice as far from the Sun as Mercury, and hotter",
     ["Hotter than Mercury", "A thermos falling into a furnace"]),
    ("sun-south-pole-mess", "sun-poles", "The Sun's south pole is a magnetic mess",
     ["A pole in pieces", "Caught in the act"]),
    ("sun-venus-ladder", "sun-poles", "Venus is the ladder to the Sun's poles",
     ["Built to face the Sun", "A planet for a ladder"]),
    ("europa-plumes", "europa", "Europa's famous water plumes may not exist",
     ["The link that broke", "What one broken link means"]),
    # europa-more-water and dart-went-back were dropped after review: their ch01 openings end on
    # "this film" promises and cliffhangers that a Short never pays off.
    ("carina-cliff-sliver", "roman-carina", "Webb's famous cliffs fill under 1% of this frame",
     ["Level three: the famous sliver", "Three telescopes, one cliff"]),
    ("carina-billion-pixels", "roman-carina", "1.3 billion pixels, in nine hours of observing",
     ["Webb's famous cliff is a sliver", "A Hubble-sized mirror, a wider eye"]),
    ("dart-last-seconds", "dimorphos", "DART's last 11 seconds before it hit an asteroid",
     ["The last eleven seconds", "What the witness saw"]),
    ("uranus-strangest-day", "uranus", "Voyager 2 met Uranus on a 1-in-25 day",
     ["One visit, one strange day", "The squeeze"]),
    ("uranus-rings-moons", "uranus", "Webb found Kuiper-belt ice around Uranus",
     ["Webb's Uranus", "What the rings are made of"]),
]


def run(*args, capture=False):
    return subprocess.run(args, check=True, capture_output=capture, text=True).stdout


def font(name, size, index=0):
    path = FONTS / name if (FONTS / name).exists() else Path("/System/Library/Fonts") / name
    return ImageFont.truetype(str(path), size, index=index)


def episode_info(slug):
    narration = (ROOT / "docs/mysteries-of-the-sky/episodes" / slug / "narration.md").read_text()
    title = narration.splitlines()[0].removeprefix("# ").strip()
    order = [int(n) for n in re.findall(r"^## (\d+) · ", narration, re.M)]
    video = READY / title / f"{title}.mp4"
    if not video.exists():  # folder names can't hold ":" - match "A: B" to folder "A, B"
        key = title.replace(":", ",").casefold()
        folder = next(d for d in READY.iterdir() if d.name.casefold() == key)
        video = folder / f"{folder.name}.mp4"
    chapters = json.loads(run("ffprobe", "-v", "error", "-show_chapters", "-of", "json", str(video), capture=True))["chapters"]
    receipt = video.with_suffix(".youtube.json")
    posted = json.loads(receipt.read_text()) if receipt.exists() else {}
    # Refer to the episode by the title it was published under on YouTube, when it differs.
    return posted.get("title", title), order, video, chapters, posted.get("url")


def words_for(slug, number):
    data = json.loads((ROOT / "artifacts/mysteries-of-the-sky" / slug / "work" / f"{number:02}.words.json").read_text())
    words = [w for w in data["words"] if w["type"] == "word"]
    script = (ROOT / "docs/mysteries-of-the-sky/episodes" / slug / "narration.md").read_text()
    return display(scripted(words, sections(script).get(number, "")))


def tidy(text):
    # ASR writes large numbers as bare digits; group them for reading.
    return re.sub(r"\b\d{5,}\b", lambda m: f"{int(m.group()):,}", text)


def wrap(draw, words, fnt, width):
    lines, line = [], []
    for w in words:
        trial = " ".join(x["text"] for x in line + [w])
        if line and draw.textlength(trial, font=fnt) > width:
            lines.append(line)
            line = [w]
        else:
            line.append(w)
    return lines + ([line] if line else [])


def frame_overlay(hook, episode_title):
    img = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(img)
    kicker = font("Avenir Next.ttc", 30, 5)
    text = "M Y S T E R I E S   O F   T H E   S K Y"
    big = font("Georgia Bold.ttf", 68)
    words = [{"text": t} for t in hook.split()]
    lines = wrap(d, words, big, W - 140)
    y = 560 - len(lines) * 82
    # keep the kicker clear of a three-line hook
    d.text((W / 2, min(300, y - 90)), text, font=kicker, fill=CREAM + (170,), anchor="mm")
    for line in lines:
        d.text((W / 2, y), " ".join(w["text"] for w in line), font=big, fill=CREAM + (255,), anchor="mm")
        y += 82
    # Just under the picture: clear of the captions, YouTube's bottom overlay and the right-edge buttons.
    label, size = f"Full episode: {episode_title}", 32
    while size > 22 and d.textlength(label, font=font("Georgia Italic.ttf", size)) > 860:
        size -= 1
    d.text((W / 2, 1282), label, font=font("Georgia Italic.ttf", size), fill=CREAM + (175,), anchor="mm")
    shadow = img.filter(ImageFilter.GaussianBlur(6))
    base = Image.new("RGBA", (W, H), (8, 6, 16, 0))
    base.putalpha(Image.eval(shadow.getchannel("A"), lambda a: int(a * 0.7)))
    base.alpha_composite(img)
    return base


def phrases(words):
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        text = " ".join(x["text"] for x in cur)
        if i == len(words) - 1 or len(text) >= 44 or (len(text) >= 6 and text.endswith((".", "?", "!"))):
            out.append(cur)
            cur = []
    return out


def caption_image(phrase, current, cap_font):
    img = Image.new("RGBA", (W, 230))
    d = ImageDraw.Draw(img)
    lines = wrap(d, phrase, cap_font, W - 160)
    y = 115 - (len(lines) - 1) * 36
    for line in lines:
        total = d.textlength(" ".join(w["text"] for w in line), font=cap_font)
        x = (W - total) / 2
        for w in line:
            fill = (255, 255, 255, 255) if w is current else CREAM + (150,)
            d.text((x, y), w["text"], font=cap_font, fill=fill, anchor="lm")
            x += d.textlength(w["text"] + " ", font=cap_font)
        y += 72
    shadow = Image.new("RGBA", img.size, (8, 6, 16, 0))
    shadow.putalpha(Image.eval(img.getchannel("A").filter(ImageFilter.GaussianBlur(5)), lambda a: int(a * 0.8)))
    shadow.alpha_composite(img)
    return shadow


def build(short):
    sid, slug, hook, chapter_names = short
    title, order, video, chapters, url = episode_info(slug)
    by_name = {c["tags"]["title"]: (i, c) for i, c in enumerate(chapters)}
    segments, timed = [], []
    offset = 0.0
    for name in chapter_names:
        i, c = by_name[name]
        start, end = float(c["start_time"]), float(c["end_time"])
        words = words_for(slug, order[i])
        welcome = next((j for j, w in enumerate(words) if w["text"].lower().startswith(("welcome", "this"))
                        and j + 2 < len(words) and words[j + 2]["text"].lower().startswith("mysteries")), None)
        if welcome is not None:
            words = words[:welcome]
            end = start + words[-1]["end"] + 0.9
        for w in words:
            t0, t1 = start + w["start"], start + w["end"]
            if t0 < end:
                timed.append({"text": tidy(w["text"]), "start": offset + t0 - start, "end": offset + min(t1, end) - start})
        segments.append((start, end))
        offset += end - start
    duration = offset

    tmp = Path(tempfile.mkdtemp(prefix=f"short-{sid}-"))
    frame_overlay(hook, title).save(tmp / "frame.png")
    cap_font = font("Avenir Next.ttc", 54, 2)  # Demi Bold
    blank = tmp / "blank.png"
    Image.new("RGBA", (W, 230)).save(blank)
    entries, clock, n = [], 0.0, 0
    for phrase in phrases(timed):
        for k, w in enumerate(phrase):
            stop = phrase[k + 1]["start"] if k + 1 < len(phrase) else w["end"] + 0.25
            if w["start"] > clock:
                entries.append((blank, w["start"] - clock))
                clock = w["start"]
            path = tmp / f"cap{n:04}.png"
            caption_image(phrase, w, cap_font).save(path)
            n += 1
            entries.append((path, max(stop, clock + 1 / FPS) - clock))
            clock = max(stop, clock + 1 / FPS)
    entries.append((blank, max(duration - clock, 1 / FPS)))
    concat = "ffconcat version 1.0\n" + "".join(f"file '{p}'\nduration {d:.4f}\n" for p, d in entries) + f"file '{blank}'\n"
    (tmp / "captions.ffconcat").write_text(concat)

    inputs, parts = [], []
    for k, (s, e) in enumerate(segments):
        inputs += ["-ss", f"{s:.3f}", "-t", f"{e - s:.3f}", "-i", str(video)]
        fade_out = max(0.0, e - s - 0.15)
        parts.append(f"[{k}:v]setpts=PTS-STARTPTS[v{k}];[{k}:a]asetpts=PTS-STARTPTS,"
                     f"afade=t=in:d={0.05 if k == 0 else 0.15},afade=t=out:st={fade_out:.3f}:d=0.15[a{k}]")
    m = len(segments)
    graph = ";".join(parts) + ";" + "".join(f"[v{k}][a{k}]" for k in range(m)) + f"concat=n={m}:v=1:a=1[v][a];"
    graph += ("[v]fps=24,split[bg][fg];"
              "[bg]scale=-2:1920,crop=1080:1920,gblur=sigma=38,eq=brightness=-0.16:saturation=1.15,"
              "colorchannelmixer=rr=0.55:gg=0.52:bb=0.62[bgd];"
              f"[fg]scale=1080:608:flags=lanczos[fgs];[bgd][fgs]overlay=0:{VIDEO_Y}[base];"
              f"[base][{m}:v]overlay=0:0[t];[{m + 1}:v]format=rgba[cap];[t][cap]overlay=0:{CAPTION_Y}:eof_action=pass,format=yuv420p[out]")
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f"{sid}.mp4"
    run("ffmpeg", "-y", "-v", "error", *inputs, "-loop", "1", "-i", str(tmp / "frame.png"),
        "-f", "concat", "-safe", "0", "-i", str(tmp / "captions.ffconcat"),
        "-filter_complex", graph, "-map", "[out]", "-map", "[a]", "-t", f"{duration:.3f}",
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-r", "24",
        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(out))
    first = " ".join(w["text"] for w in timed[:60])
    first_sentences = " ".join(re.split(r"(?<=[.?!])\s+", first)[:2])
    description = "\n".join([
        first_sentences,
        "",
        f"Full episode, “{title}”: {url}" if url else f"Full episode: {title}",
        "",
        "Narrated by Titan (AI voice). Diagrams are schematic illustrations of the measurements described.",
        "",
        "#shorts #space #astronomy",
    ])
    yt_title = hook[0].upper() + hook[1:]
    (OUT / f"{sid}.json").write_text(json.dumps({"title": f"{yt_title} #shorts"[:100], "description": description,
                                                 "episode": title, "chapters": chapter_names, "duration": round(duration, 2)}, indent=2))
    print(f"{sid}: {duration:.1f}s -> {out}", flush=True)


if __name__ == "__main__":
    wanted = set(sys.argv[1:])
    for short in SHORTS:
        if not wanted or short[0] in wanted:
            build(short)
