"""Generate the existing Titan and Rowan voices and aligned word cues.

With ELEVENLABS_API_KEY set, Titan chapters go straight to the ElevenLabs API;
otherwise every request runs through monid."""
import base64
import concurrent.futures
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

episode = sys.argv[1]
work = Path(sys.argv[2]).resolve()
work.mkdir(parents=True, exist_ok=True)
root = Path(__file__).resolve().parents[1]
story = (root / "docs/mysteries-of-the-sky/episodes" / episode / "narration.md").read_text()
chapters = re.findall(r"^## (\d+) · [^\n]+\n\n(.*?)(?=\n## |\Z)", story, re.M | re.S)


def monid(*args):
    command = subprocess.run(["monid", *args, "-j"], capture_output=True, text=True, timeout=85)
    return json.loads(command.stdout)


def job(name, provider, endpoint, body, reserve=True):
    reservation = work / (name + ".run")
    if not reservation.exists():
        for attempt in range(4):
            run = monid("run", "-p", provider, "-e", endpoint, "-i", json.dumps(body))
            if "runId" in run:
                if run.get("status") == "COMPLETED" and "output" in run:
                    # Synchronous endpoints (e.g. the sfs file store) answer inline.
                    return run["output"]
                if not reserve:
                    reservation = None
                break
            error = run.get("error") or run.get("message") or "missing run identifier"
            if "fetch failed" not in str(error).lower() or attempt == 3:
                raise RuntimeError(f"{provider} could not start {name}: {str(error)[:350]}")
            time.sleep(2 ** attempt)
        if reservation:
            reservation.write_text(run["runId"])
    run_id = reservation.read_text() if reservation else run["runId"]
    for _ in range(20):
        run = monid("runs", "get", "-r", run_id, "-w", "35")
        status = run.get("status")
        if status == "COMPLETED":
            print(name, "complete", flush=True)
            return run["output"]
        if status in {"FAILED", "CANCELED", "CANCELLED", "EXPIRED"}:
            raise RuntimeError(f"{provider} run for {name} ended in {status}")
        time.sleep(1)
    raise TimeoutError(f"{provider} run for {name} is still pending")


def hosted_url(path):
    """Put a local file in the Monid workspace file store and return a signed download URL."""
    remote = f"mots/{episode}/{path.name}"
    put = job(f"{path.stem}-put", "sfs", "/put", {"path": remote, "sizeBytes": path.stat().st_size, "ttl": "1h"}, reserve=False)
    subprocess.run(["curl", "--retry", "4", "-fsS", "-T", str(path), "-H", "Content-Type: audio/mpeg", put["uploadUrl"]], check=True)
    return job(f"{path.stem}-cat", "sfs", "/cat", {"path": remote, "ttl": "1d"}, reserve=False)["url"]


def download(url, dest):
    temporary = dest.with_suffix(dest.suffix + ".partial")
    subprocess.run(["curl", "--retry", "4", "--max-time", "65", "-fsSL", url, "-o", temporary], check=True)
    temporary.replace(dest)


def eleven(path, body=None, files=None):
    """Call ElevenLabs directly when ELEVENLABS_API_KEY is set (no monid)."""
    import urllib.request
    key = os.environ["ELEVENLABS_API_KEY"].strip()
    if files is not None:
        boundary = "----mots" + str(int(time.time() * 1000))
        parts = []
        for k, v in body.items():
            parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
        name, data = files
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{name}"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode() + data + b"\r\n")
        parts.append(f"--{boundary}--\r\n".encode())
        req = urllib.request.Request("https://api.elevenlabs.io" + path, data=b"".join(parts), method="POST",
                                     headers={"xi-api-key": key, "content-type": "multipart/form-data; boundary=" + boundary})
    else:
        req = urllib.request.Request("https://api.elevenlabs.io" + path, data=json.dumps(body).encode(), method="POST",
                                     headers={"xi-api-key": key, "content-type": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return r.read()
        except Exception as error:
            if attempt == 3:
                raise RuntimeError(f"ElevenLabs {path} failed: {str(error)[:200]}")
            time.sleep(2 ** attempt)


def produce_direct(tag, narration):
    narration = narration.strip()
    if narration.startswith("Rowan\n\n"):
        raise RuntimeError("Direct mode supports Titan chapters only")
    audio = work / f"{tag}.mp3"
    words = work / f"{tag}.words.json"
    if not audio.exists():
        data = eleven("/v1/text-to-speech/dtSEyYGNJqjrtBArPCVZ?output_format=mp3_44100_128", {
            "model_id": "eleven_flash_v2_5", "text": narration,
            "voice_settings": {"stability": 0.20, "similarity_boost": 0.20}})
        temporary = audio.with_suffix(".mp3.partial")
        temporary.write_bytes(data)
        temporary.replace(audio)
        print(tag, "voice complete", flush=True)
    if not words.exists():
        aligned = json.loads(eleven("/v1/speech-to-text", {"model_id": "scribe_v1", "language_code": "en",
            "timestamps_granularity": "word", "tag_audio_events": "false"}, (audio.name, audio.read_bytes())))
        assert aligned.get("words"), f"Missing word timings for {tag}"
        words.write_text(json.dumps(aligned))
        print(tag, "words complete", flush=True)


def produce(tag, narration):
    if os.environ.get("ELEVENLABS_API_KEY"):
        return produce_direct(tag, narration)
    narration = narration.strip()
    rowan = narration.startswith("Rowan\n\n")
    narration = narration.removeprefix("Rowan\n\n").strip()
    audio = work / f"{tag}.mp3"
    words = work / f"{tag}.words.json"
    avatar = work / f"rowan-{tag}.mp4"
    if audio.exists() and words.exists() and (not rowan or avatar.exists()):
        return
    voice = {
        "voice_id": "PerZoH0r6nxBZXCoIPpv" if rowan else "dtSEyYGNJqjrtBArPCVZ",
        "model_id": "eleven_multilingual_v2" if rowan else "eleven_flash_v2_5",
        "voice_settings": {"stability": 0.53, "similarity_boost": 0.82} if rowan else {"stability": 0.20, "similarity_boost": 0.20},
        "text": narration,
    }
    output = job(tag + "-voice", "elevenlabs", "/text-to-speech", voice)
    if "audio" in output:
        url = output["audio"]["download_link"]
        if not audio.exists():
            download(url, audio)
    else:
        # Monid returns the take inline (audio_base64) when its own save failed; keep the
        # take and host it in the workspace file store so speech-to-text can fetch it.
        if not audio.exists():
            temporary = audio.with_suffix(".mp3.partial")
            temporary.write_bytes(base64.b64decode(output["audio_base64"]))
            temporary.replace(audio)
        url = hosted_url(audio) if not words.exists() or (rowan and not avatar.exists()) else ""
    if not words.exists():
        aligned = job(tag + "-words", "elevenlabs", "/v1/speech-to-text", {
            "audio_url": url, "language_code": "en", "timestamps_granularity": "word",
            "tag_audio_events": False, "expected_duration_minutes": 1,
        })
        assert aligned.get("words"), f"Missing word timings for {tag}"
        words.write_text(json.dumps(aligned))
    if rowan and not avatar.exists():
        profile = json.loads((root / "docs/mysteries-of-the-sky/presenter/profile.json").read_text())
        gesture = ("Beginning on 'a long column', shape a narrow tube with both hands, then turn one hand to indicate looking end-on."
                   if tag == "17" and episode != "green-aurora" else
                   "On 'closer to the center', move one hand slowly toward the other, then let both settle."
                   if episode != "green-aurora" else
                   "Raise one hand once at chest height to illustrate the key point, then let it settle.")
        performance = job(tag + "-avatar", "heygen", "/v1/video/heygen-avatar-6-i2v", {
            "model": "heygen-avatar-6-turbo", "resolution": "1080p",
            "reference_images": [{"type": "url", "url": profile["portraitUrl"]}],
            "audio": {"type": "url", "url": url},
            "motion_prompt": "A subtle office webcam interview. Locked camera, a natural and engaged explanation. " + gesture,
            "motion_expressiveness": "default",
        })
        download(performance["video_url"], avatar)


if not chapters:
    raise ValueError("No narration chapters")
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    futures = {pool.submit(produce, *chapter): chapter[0] for chapter in chapters}
    errors = []
    for future in concurrent.futures.as_completed(futures):
        try:
            future.result()
        except Exception as error:
            errors.append(f"{futures[future]}: {error}")
    if errors:
        raise RuntimeError("\n".join(errors))
