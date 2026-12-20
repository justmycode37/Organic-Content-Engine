"""Real listening QA for MotS chapter takes, run locally with whisper.cpp (no credits).

  python3.12 scripts/mysteries-voice-qa.py <slug> [NN ...]

The ElevenLabs MCP "Scribe" flow node returns the TTS alignment of the input text, not a
transcript of the audio, so it cannot catch a misspoken take. This script transcribes each
artifacts/mysteries-of-the-sky/<slug>/work/NN.mp3 with whisper (small.en) and diffs the heard
words against the chapter text in narration.md. Hunks that involve digits or spelled-out
numbers are tagged NUM (usually just formatting); everything else is a real mismatch to listen to.
Writes work/NN.heard.json and prints a per-chapter report. Exit code 1 if any non-NUM hunk.
"""
import difflib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

LIB = Path("/Users/benajaheger/Documents/museum of failures/Organic Content Engine/output/Footnote/production/lib")
sys.path.insert(0, str(LIB))
import numpy as np  # noqa: E402
from pywhispercpp.model import Model  # noqa: E402

root = Path(__file__).resolve().parents[1]
slug, tags = sys.argv[1], sys.argv[2:]
work = root / "artifacts/mysteries-of-the-sky" / slug / "work"
story = (root / "docs/mysteries-of-the-sky/episodes" / slug / "narration.md").read_text()
chapters = dict(re.findall(r"^## (\d+) · [^\n]+\n\n(.*?)(?=\n## |\Z)", story, re.M | re.S))
tags = tags or sorted(chapters)

NUMWORDS = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen "
               "sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety "
               "hundred thousand million billion trillion point first second third fourth fifth sixth seventh "
               "eighth ninth tenth percent per cent oh and".split())
BRIT = {"centre": "center", "colour": "color", "colours": "colors", "metres": "meters", "metre": "meter",
        "kilometres": "kilometers", "kilometre": "kilometer", "grey": "gray", "analyse": "analyze", "disc": "disk",
        "discs": "disks", "catalogue": "catalog", "snowplough": "snowplow", "ploughing": "plowing", "sulphur": "sulfur",
        "energise": "energize", "modelling": "modeling", "modelled": "modeled", "sulphuric": "sulfuric",
        "heres": "here is", "thats": "that is", "its'": "its", "whats": "what is", "theres": "there is", "centimetres": "centimeters", "millimetres": "millimeters",
        "tonnes": "tons", "vapour": "vapor", "travelling": "traveling", "manoeuvre": "maneuver", "practise": "practice",
        "analyser": "analyzer", "analysed": "analyzed", "centred": "centered", "energised": "energized"}


def norm(text):
    text = text.lower().replace("’", "'").replace("—", " ").replace("–", " ")
    text = re.sub(r"(?<=\d),(?=\d)", "", text)
    text = re.sub(r"\[[a-z_ ]+\]", " ", text)  # whisper tags such as [BLANK_AUDIO]
    toks = re.findall(r"[a-z0-9']+(?:\.\d+)?", text.replace("-", " "))
    out = []
    for t in toks:
        t = t.strip("'").replace("'", "")
        out.extend(BRIT.get(t, t).split())
    return out


def numeric(words):
    return any(re.search(r"\d", w) or w in NUMWORDS or re.fullmatch(r"\d+(st|nd|rd|th|s)", w) for w in words)


model = Model(str(Path.home() / ".cache/whisper/small.en-q5_1.bin"), n_threads=4,
              print_progress=False, print_realtime=False)
bad = 0
for tag in tags:
    mp3 = work / f"{tag}.mp3"
    if tag not in chapters or not mp3.exists():
        print(f"{tag}: missing {'chapter' if tag not in chapters else 'mp3'}")
        continue
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-threads", "2", "-i", str(mp3), "-vn", "-ar", "16000",
                                   "-ac", "1", "-f", "f32le", "-"])
    pad = np.zeros(16000, np.float32)  # 1 s of silence each side: whisper drops words at a hard edge
    audio = np.concatenate([pad, np.frombuffer(raw, np.float32), pad])
    segs = model.transcribe(audio, language="en")
    heard_text = " ".join(s.text.strip() for s in segs)
    (work / f"{tag}.heard.json").write_text(json.dumps(
        [dict(start=s.t0 / 100 - 1, end=s.t1 / 100 - 1, text=s.text.strip()) for s in segs], indent=1) + "\n")
    want, heard = norm(chapters[tag]), norm(heard_text)
    hunks = []
    for op, a1, a2, b1, b2 in difflib.SequenceMatcher(None, want, heard, autojunk=False).get_opcodes():
        if op == "equal":
            continue
        w, h = want[a1:a2], heard[b1:b2]
        kind = "NUM" if numeric(w) and (not h or numeric(h)) or (not w and numeric(h)) else "WORD"
        ctx = " ".join(want[max(0, a1 - 4):a1])
        hunks.append((kind, f"…{ctx} [{' '.join(w)}] → heard [{' '.join(h)}]"))
    # A long silence inside a phrase in the TTS alignment often hides an extra, garbled utterance.
    wj = work / f"{tag}.words.json"
    if wj.exists():
        ws = [w for w in json.loads(wj.read_text()).get("words", []) if w.get("type", "word") == "word"]
        for a, b in zip(ws, ws[1:]):
            if b["start"] - a["end"] > 0.8 and not re.search(r"[.,;:!?…—–)\"”]$", a["text"]):
                hunks.append(("GAP", f"{b['start'] - a['end']:.2f} s silence inside a phrase: "
                                     f"“{a['text']} … {b['text']}” at {a['end']:.2f} s"))
        # ...or inside one stretched word (apollo-sites ch27: "the" lasted 1.02 s around a garbled insert).
        for i, a in enumerate(ws[:-1]):
            letters = re.sub(r"[^A-Za-z]", "", a["text"])
            if re.search(r"\d", a["text"]) or letters.isupper() or re.search(r"[.!?…]$", a["text"]):
                continue
            dur = a["end"] - a["start"]
            if dur > 0.7 and dur > 0.35 + 0.09 * len(letters):
                hunks.append(("GAP", f"word “{a['text']}” stretched to {dur:.2f} s at {a['start']:.2f} s"))
    real = [h for k, h in hunks if k in ("WORD", "GAP")]
    bad += bool(real)
    print(f"{tag}: {'OK' if not real else 'CHECK'}  words={len(want)} heard={len(heard)} "
          f"word/gap-hunks={len(real)} num-hunks={len(hunks) - len(real)}")
    for k, h in hunks:
        print(f"   {k:4} {h}")
sys.exit(1 if bad else 0)
