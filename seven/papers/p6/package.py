"""Assemble or compare the standalone proof and exact replay."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

here = Path(__file__).resolve().parent
root = here.parents[2]
parser = ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true")
args = parser.parse_args()

sources = [here / name for name in (
    "README.md", "REVIEW.md", "paper.tex", "paper.pdf", "paper.html", "constants.py",
)]
for earlier in ("p2", "p5"):
    sources += [here.parent / earlier / name for name in ("paper.tex", "paper.pdf")]
sources += [here.parent / "p2" / name for name in ("proof.py", "example.py")]

data = {p.relative_to(root).as_posix(): p.read_bytes() for p in sorted(sources)}
data["README.md"] = ((here / "README.md").read_text()
                     .replace("(REVIEW.md)", "(seven/papers/p6/REVIEW.md)")
                     .replace("(paper.", "(seven/papers/p6/paper.")
                     .replace(" · [Review pack](checks.zip)", "").encode())
data["SHA256SUMS"] = "".join(f"{sha256(body).hexdigest()}  {name}\n"
                             for name, body in data.items()).encode()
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
            info = ZipInfo(name, (2026, 12, 24, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, body, compress_type=ZIP_DEFLATED)
print("Verified" if args.check else "Wrote", len(data), "files in", target.name)
