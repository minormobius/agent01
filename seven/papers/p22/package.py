"""Assemble or compare the standalone proof and exact replay."""

from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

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
        "refit.json",
        "arc.json",
        "short.json",
        "arc.py",
        "minimum.py",
        "triple.py",
        "quartet.py",
        "inverse.py",
        "nine.py",
        "fourth.py",
        "collar.py",
        "carry.py",
        "shutter.py",
        "rim.py",
        "double.py",
        "repair.py",
        "repair.json",
        "double.json",
        "fans.json",
        "remaining.py",
        "tube.py",
        "bridges.json",
        "rim.json",

        "collar.json",
        "rings.json",
        "radii.json",
        "nine.json",
        "patterns.json",
        "supports.py",
        "sweep.py",
        "sweep.json",
        "third.json",
        "four.json",
        "second.json",
        "secondB.json",
        "triple.json",
        "poses.json",
        "verify22.py",
        "disk2.json",
        "disk4.json",
        "ends2.json",
        "ends4.json",
        "replay.txt",
        "view.py",
        "view.json",
    )
]
sources += [
    here.parent / "p21" / name
    for name in (
        "verify21.py",
        "renewal.py",
        "frame.json",
        "W.json",
        "paper.tex",
        "replay.txt",
    )
]
sources += [
    here.parent / "p20" / name
    for name in ("verify20.py", "limits.py", "frame.json", "paper.tex")
]
sources += [
    here.parent / "p19" / name
    for name in (
        "paper.tex",
        "branches.py",
        "flex.py",
        "escape.py",
        "lifts.py",
        "D130.json",
    )
]
sources += [
    here.parent / "p18" / name
    for name in ("bounds.py", "tiling.py", "motions.py", "continuation.py")
]
sources += [
    bridge / "complete" / "verify_full.py",
    bridge / "six" / "check.py",
    bridge / "six" / "spans.py",
]
sources += [
    bridge / "complete" / folder / file
    for folder in ("side_6b",)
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

for previous in ("p3", "p5", "p11", "p12", "p17", "p18"):
    sources.append(here.parent / previous / "paper.tex")

data = {p.relative_to(root).as_posix(): p.read_bytes() for p in sorted(sources)}
data["README.md"] = (
    (here / "README.md")
    .read_text()
    .replace("(paper.", "(seven/papers/p22/paper.")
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
