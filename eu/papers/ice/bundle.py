"""Assemble the downloadable calculation and viewer with stable paths and dates."""
import csv
import json
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[2]
target = root / "public/ice/study.zip"
assets = [
    "ice.test.mjs",
    "public/base.css",
    "public/mark.svg",
    "public/vendor/inter.txt",
    "public/vendor/inter.woff2",
    "public/vendor/mono.txt",
    "public/vendor/mono.woff2",
    "public/interior/model.mjs",
    "public/evolution/history.mjs",
    "public/evolution/terrain.mjs",
    "public/ocean/model.mjs",
    "public/ocean/projection.mjs",
    "public/ocean/methods.md",
    "public/paper/thermal.csv",
    "public/surface/world.mjs",
    "public/surface/fabric.mjs",
    "public/surface/mesh.mjs",
    "public/surface/ground.vert",
    "public/surface/shade.frag",
]
for folder in (target.parent, root / "papers/ice"):
    assets.extend(
        path.relative_to(root).as_posix()
        for path in folder.iterdir()
        if path.suffix in {".html", ".mjs", ".css", ".py", ".md", ".json"}
    )
data = {"eu/" + name: (root / name).read_bytes() for name in assets}
for name in ("neutral-forcing.json", "scenarios.csv"):
    data[name] = Path(name).read_bytes()
data["README.md"] = data["eu/papers/ice/README.md"]
assert len(json.loads(data["neutral-forcing.json"])) == 1080
with open("scenarios.csv", newline="") as stream:
    passed = [int(row["joint_pass"]) for row in csv.DictReader(stream)]
assert (len(passed), sum(passed)) == (158760, 71)
data["SHA256SUMS"] = "".join(
    f"{sha256(body).hexdigest()}  {name}\n" for name, body in sorted(data.items())
).encode()
with ZipFile(target, "w") as out:
    for name, body in sorted(data.items()):
        info = ZipInfo(name)
        info.external_attr = 0o100644 << 16
        out.writestr(info, body, compress_type=ZIP_DEFLATED)
print(target, target.stat().st_size, "bytes")
