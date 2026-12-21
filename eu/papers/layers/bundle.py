"""Package the exact note, input models, browser trace and experiment arrays."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

here = Path(__file__).resolve().parent
root = here.parents[1]
out = root / "public/paper/layers"
target = out / "study.zip"
names = [
    "layers.test.mjs",
    "public/base.css", "public/mark.svg",
    "public/vendor/inter.txt", "public/vendor/inter.woff2",
    "public/vendor/mono.txt", "public/vendor/mono.woff2",
    "public/data/sites.json", "public/data/inset.bin",
    "public/terrain.wasm", "public/map/numeric.mjs", "public/map/map.js",
    "public/interior/model.mjs", "public/paper/thermal.csv",
    "public/evolution/history.mjs", "public/evolution/terrain.mjs",
    "public/ocean/model.mjs", "public/ocean/projection.mjs", "public/ocean/methods.md",
    "public/ice/forcing.json", "public/ice/scene.mjs", "public/ice/mechanics.mjs", "public/ice/methods.md",
    "public/surface/world.mjs", "public/surface/fabric.mjs",
    "public/frost/patch.mjs", "public/frost/globe.mjs", "public/frost/thermal.mjs",
    "public/frost/orbit.bin", "public/frost/conamara.json", "public/frost/methods.md",
]
for folder in [here, out, root / "rattle"]:
    names.extend(p.relative_to(root).as_posix() for p in folder.rglob("*")
                 if p.is_file() and p != target and "__pycache__" not in p.parts and not p.name.startswith("."))
data = {"eu/" + name: (root/name).read_bytes() for name in names}
data["README.md"] = (here/"README.md").read_bytes()
data["SHA256SUMS"] = "".join(f"{sha256(data[k]).hexdigest()}  {k}\n" for k in sorted(data)).encode()
with ZipFile(target, "w") as z:
    for name, content in sorted(data.items()):
        info = ZipInfo(name, (2026,12,20,0,0,0))
        info.external_attr = 0o100644 << 16
        z.writestr(info, content, compress_type=ZIP_DEFLATED, compresslevel=9)
assert target.stat().st_size < 25_000_000
print(len(data), 'files,', target.stat().st_size, 'bytes')
