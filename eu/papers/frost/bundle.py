"""Package the water-cycle viewer, inputs and calculations deterministically."""
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[2]
target = root / "public/frost/study.zip"
assets = [
    "frost.test.mjs",
    "public/base.css",
    "public/mark.svg",
    "public/vendor/inter.txt",
    "public/vendor/inter.woff2",
    "public/vendor/mono.txt",
    "public/vendor/mono.woff2",
    "public/ice/forcing.json",
    "public/ice/mechanics.mjs",
    "public/ice/scene.mjs",
    "public/surface/world.mjs",
    "public/surface/fabric.mjs",
    "public/data/sites.json",
]
sites = json.loads((root / "public/data/sites.json").read_bytes())
for site in sites:
    name = "public/data/" + site["id"] + ".bin"
    assert (root / name).stat().st_size == site["w"] * site["h"] * 4
    assets.append(name)
for folder in (root / "papers/frost", target.parent):
    assets.extend(
        path.relative_to(root).as_posix()
        for path in folder.iterdir()
        if path.suffix in {".html", ".mjs", ".py", ".css", ".md", ".json", ".bin", ".u8"}
    )
data = {"eu/" + name: (root / name).read_bytes() for name in assets}
data["README.md"] = data["eu/papers/frost/README.md"]
data["SHA256SUMS"] = "".join(
    f"{sha256(data[path]).hexdigest()}  {path}\n" for path in sorted(data)
).encode()
with ZipFile(target, "w") as archive:
    for name, content in sorted(data.items()):
        entry = ZipInfo(name, (2026, 12, 20, 0, 0, 0))
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, content, compress_type=ZIP_DEFLATED, compresslevel=9)
assert target.stat().st_size < 25_000_000
print(target, target.stat().st_size, "bytes")
