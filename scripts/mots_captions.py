"""Caption wording shared by the episode finisher and the Shorts cutter."""
import difflib
import re

SECTION = re.compile(r"^## (\d+) · [^\n]+\n(.*?)(?=^## |\Z)", re.M | re.S)


# Names the script spells out for the narrator, mapped to how captions should show them.
SPOKEN = {"T C r B": "T CrB"}


def sections(script):
    for spoken, shown in SPOKEN.items():
        script = script.replace(spoken, shown)
    return {int(n): body for n, body in SECTION.findall(script)}


def norm(token):
    return re.sub(r"[^\w']", "", token.lower().replace("’", "'"))


def scripted(words, body):
    """Caption text from the script, timing from the transcript.

    Speech recognition mishears names ("Kokarev"), homophones ("the latter" for "ladder")
    and keeps spoken stutters or repeats. Matching the transcript against the chapter's
    script lets captions show the written words. Blocks where the transcript has digits
    (years, measurements) keep the transcript's compact numerals.
    """
    script_tokens = [t for t in re.sub(r"[*_#>`]", "", body).split() if norm(t)]
    if not words or not script_tokens:
        return words
    a = [norm(w["text"]) for w in words]
    b = [norm(t) for t in script_tokens]
    out = [dict(w) for w in words]
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            for k in range(i2 - i1):
                out[i1 + k]["text"] = script_tokens[j1 + k]
        elif op == "replace":
            if any(re.search(r"\d", words[k]["text"]) for k in range(i1, i2)):
                continue
            if i2 - i1 == j2 - j1:
                for k in range(i2 - i1):
                    out[i1 + k]["text"] = script_tokens[j1 + k]
            else:
                out[i1]["text"] = " ".join(script_tokens[j1:j2])
                out[i1]["end"] = words[i2 - 1]["end"]
                for k in range(i1 + 1, i2):
                    out[k]["text"] = ""
        elif op == "delete":
            for k in range(i1, i2):
                if not re.search(r"\d", words[k]["text"]):
                    out[k]["text"] = ""
        elif op == "insert" and i1 > 0 and not re.search(r"\d", words[i1 - 1]["text"]):
            out[i1 - 1]["text"] += " " + " ".join(script_tokens[j1:j2])
    return [w for w in out if w["text"]]



def display(words):
    """Display spellings for names the script spells out for the narrator ("T C r B")."""
    out, i = [], 0
    while i < len(words):
        w = words[i]
        seq = [x["text"] for x in words[i:i + 4]]
        if len(seq) == 4 and seq[:3] == ["T", "C", "r"] and re.fullmatch(r"B\W*", seq[3]):
            out.append({**w, "text": "T CrB" + seq[3][1:], "end": words[i + 3]["end"]}); i += 4; continue
        out.append({**w, "text": re.sub(r"\bT C r B|^TCRB", "T CrB", w["text"])}); i += 1
    return out
