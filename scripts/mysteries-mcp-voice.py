"""Helpers for voicing an episode through the ElevenLabs MCP connector.

  python3 scripts/mysteries-mcp-voice.py list <slug>
      Writes artifacts/mysteries-of-the-sky/<slug>/work/mcp-requests.json with the chapters
      that still lack NN.mp3 ([{"tag": "01", "text": "..."}]) and prints tags and sizes.
  python3 scripts/mysteries-mcp-voice.py save <slug> <tag> <content_url>
      Downloads one finished take to work/NN.mp3 (atomically) and prints its duration.
  python3 scripts/mysteries-mcp-voice.py status <slug>
      Prints which chapters have mp3 / words.json and the total voiced seconds.

The text sent to the MCP must be the chapter paragraph exactly as in narration.md, which is
what `list` writes. Word timings come afterwards from mysteries-episode-voices.py, which skips
existing mp3s and only aligns them."""
import json
import re
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
action, slug = sys.argv[1], sys.argv[2]
work = root / "artifacts/mysteries-of-the-sky" / slug / "work"
work.mkdir(parents=True, exist_ok=True)
story = (root / "docs/mysteries-of-the-sky/episodes" / slug / "narration.md").read_text()
chapters = re.findall(r"^## (\d+) · [^\n]+\n\n(.*?)(?=\n## |\Z)", story, re.M | re.S)


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


if action == "list":
    todo = [{"tag": tag, "text": text.strip()} for tag, text in chapters if not (work / f"{tag}.mp3").exists()]
    (work / "mcp-requests.json").write_text(json.dumps(todo, indent=1, ensure_ascii=False))
    print(f"{len(todo)} of {len(chapters)} chapters to voice -> {work / 'mcp-requests.json'}")
    for item in todo:
        print(item["tag"], len(item["text"]), "chars")
elif action == "save":
    tag, url = sys.argv[3], sys.argv[4]
    dest = work / f"{tag}.mp3"
    part = work / f"{tag}.mp3.partial"
    subprocess.run(["curl", "--retry", "4", "-fsSL", url, "-o", str(part)], check=True)
    seconds = duration(part)
    if seconds < 1:
        part.unlink()
        raise SystemExit(f"{tag}: download is not audio")
    part.replace(dest)
    print(tag, f"{seconds:.1f}s")
elif action == "status":
    total = 0.0
    for tag, _ in chapters:
        mp3 = work / f"{tag}.mp3"
        seconds = duration(mp3) if mp3.exists() else 0
        total += seconds
        print(tag, f"{seconds:6.1f}s" if mp3.exists() else "  no mp3", "words" if (work / f"{tag}.words.json").exists() else "")
    print(f"total {total:.1f}s over {len(chapters)} chapters")
else:
    raise SystemExit(__doc__)
