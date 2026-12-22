"""Pack unmodified audio-cmn files and a compact CC-CEDICT index for local use.
See README.md for sources and licenses. Run from the app directory.
"""
from pathlib import Path
import json
import re
import sys
import zipfile

target = Path("study-data")
target.mkdir(exist_ok=True)
audio, dictionary, *neutral = sys.argv[1:]

def save(name, data):
    (target / name).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")

offsets = {}
with zipfile.ZipFile(audio) as archive, (target / "mandarin.bin").open("wb") as out:
    for name in archive.namelist():
        match = re.search(r"/64k/(hsk|syllabs)/cmn-([^/]+)\.mp3$", name)
        if not match:
            continue
        kind, key = match.groups()
        key = key.lstrip("_") if kind == "syllabs" else key
        raw = archive.read(name)
        if len(raw) < 900 or not raw.startswith((b"ID3", b"\xff")):
            continue
        offsets[key] = (out.tell(), len(raw))
        out.write(raw)
    if neutral:
        with zipfile.ZipFile(neutral[0]) as sounds:
            for py in ["le", "me", "ne", "de"]:
                raw = sounds.read(py + ".mp3")
                offsets[py + "5"] = (out.tell(), len(raw))
                out.write(raw)
save("clips.json", offsets)
print(len(offsets), "recordings")

# Keep alternate readings separate. Prefer everyday definitions to names.
entries = {}
with zipfile.ZipFile(dictionary) as archive:
    for line in archive.read("cedict_ts.u8").decode("utf8").splitlines():
        match = re.fullmatch(r"\S+ ([一-鿿]{1,8}) \[([^]]+)\] /(.+)/", line)
        if not match:
            continue
        word, py, definitions = match.groups()
        gloss = " · ".join(s for s in definitions.split("/")[:4] if not s.startswith("CL:"))
        if gloss:
            entries.setdefault(word, []).append((py.replace("u:", "v"), gloss))
for items in entries.values():
    items.sort(key=lambda item: (item[0][0].isupper(), "variant of" in item[1], item[1].startswith("(archaic)")))
save("glosses.json", entries)
print(len(entries), "headwords")
for n in range(1, 6):
    path = target / f"hsk{n}.json"
    if path.exists():
        words = [re.sub("[（）()….]", "", e["word"]) for e in json.loads(path.read_text(encoding="utf8"))]
        print(n, len(words), "entries,", sum(w in offsets for w in words), "direct word recordings")

