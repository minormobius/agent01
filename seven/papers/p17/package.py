"""Assemble or compare the standalone proof and exact replay."""

from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

here = Path(__file__).resolve().parent
root = here.parents[2]
bridge = root / "seven/lab/refit/bridges"
parser = ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true")
args = parser.parse_args()

sources = [
    here / name
    for name in (
        "README.md",
        "paper.pdf",
        "paper.tex",
        "paper.html",
        "balls.py",
        "balls.txt",
        "C.json",
        "D.json",
        "replay17.py",
        "replay.txt",
        "constants.py",
        "constants.txt",
        "fit.py",
        "view.py",
        "view.json",
        "sector.py",
        "sector.txt",
        "sectors.csv",
    )
]
sources += [
    bridge / "complete" / "verify_full.py",
    bridge / "six" / "check.py",
    bridge / "six" / "spans.py",
]
sources += [
    bridge / "complete" / folder / file
    for folder in ("side_6", "side_6b")
    for file in ("frame.json", "strips.json")
]
sources += [bridge / name for name in ("replay.py", "growth.py", "clearance.py")]
for module in (
    "audit",
    "band",
    "disk",
    "geometry",
    "partial",
    "retip",
    "seal",
    "verify",
    "walks",
):
    sources.append(here.parent / "p3" / (module + ".py"))

for previous in ("p5", "p6", "p8", "p11", "p12", "p13", "p14"):
    sources.append(here.parent / previous / "paper.tex")

data = {p.relative_to(root).as_posix(): p.read_bytes() for p in sorted(sources)}
data["README.md"] = (
    (here / "README.md")
    .read_text()
    .replace("(paper.", "(seven/papers/p17/paper.")
    .replace("(sectors.csv)", "(seven/papers/p17/sectors.csv)")
    .replace(" · [Offline replay](checks.zip)", "")
    .encode()
)
data["SHA256SUMS"] = "".join(
    f"{sha256(body).hexdigest()}  {name}\n" for name, body in data.items()
).encode()
target = here / "checks.zip"
if args.check:
    with ZipFile(target) as archive:
        if archive.namelist() != list(data):
            raise ValueError("Wrong archive contents")
        for name, body in data.items():
            if archive.read(name) != body:
                raise ValueError(f"Stale file {name}")
else:
    with ZipFile(target, "w") as archive:
        for name, body in data.items():
            info = ZipInfo(name, (2026, 12, 25, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, body, compress_type=ZIP_DEFLATED)
print("Verified" if args.check else "Wrote", len(data), "files in", target.name)
