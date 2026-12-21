"""Build the self-contained ocean experiment, keeping import paths intact."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[2]
target = root / "public/ocean/experiment.zip"
sources = [
    "ocean.test.mjs",
    "papers/ocean/README.md",
    "papers/ocean/bench.mjs",
    "papers/ocean/bundle.py",
    "papers/ocean/results.csv",
    "public/base.css",
    "public/mark.svg",
    "public/vendor/inter.txt",
    "public/vendor/inter.woff2",
    "public/vendor/mono.txt",
    "public/vendor/mono.woff2",
    "public/interior/model.mjs",
    "public/evolution/history.mjs",
    "public/evolution/terrain.mjs",
]
sources.extend(
    path.relative_to(root).as_posix()
    for path in target.parent.iterdir()
    if path.suffix in {".html", ".mjs", ".css", ".webp", ".md"}
)
with ZipFile(target, "w") as out:
    for name in sorted(sources):
        info = ZipInfo(name)
        info.external_attr = 0o100644 << 16
        out.writestr(info, (root / name).read_bytes(), compress_type=ZIP_DEFLATED)
print(target, target.stat().st_size, "bytes")
