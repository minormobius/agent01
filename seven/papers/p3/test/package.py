"""Make or check the offline review archive. Run the integer replay in a clean directory."""

from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from subprocess import check_output, check_call
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import sys

home = Path(__file__).resolve().parents[1]
archive = home / "checks.zip"
names = """
README.md paper.tex paper.pdf paper.html earlier.pdf
fig-before.png fig-after.png fig-map.png
previous/return.tex previous/fig-base.png previous/fig-fan.png previous/fig-frame.png
previous/fig-map.png previous/fig-route.png previous/fig-strip.png
outer.json before.json frame.json candidate.npz prior.txt run.txt rim.csv
audit.py band.py disk.py geometry.py partial.py retip.py seal.py verify.py walks.py
reconstruct.py tabulate.py viewer.py qa.py base.css lab.in camera.js draw.js lab.js
test/package.py test/ledger.selftest.mjs
""".split()


def sources():
    files = {name: (home / name).read_bytes() for name in sorted(names)}
    files["SHA256SUMS"] = "".join(
        f"{sha256(data).hexdigest()}  {name}\n" for name, data in files.items()
    ).encode()
    return files


def build(files):
    with ZipFile(archive, "w") as z:
        for name, data in files.items():
            info = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)


def replay(work):
    for args, target in [
        (["audit.py", "before"], "prior.txt"),
        (["verify.py"], "run.txt"),
    ]:
        out = check_output([sys.executable, "-S", *args], cwd=work, text=True)
        if out != (work / target).read_text():
            raise ValueError(f"Unexpected transcript for {args[0]}\n{out}")
        print(out.splitlines()[-1])
    for script, target in [("tabulate.py", "rim.csv"), ("viewer.py", "paper.html")]:
        expected = (work / target).read_bytes()
        (work / target).unlink()
        check_call([sys.executable, "-S", script], cwd=work)
        if (work / target).read_bytes() != expected:
            raise ValueError(f"Stale {target}")
        print(f"Rebuilt {target} matches.")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="check existing ZIP without writing")
    parser.add_argument(
        "--replay", action="store_true", help="check ZIP, then replay its contents"
    )
    args = parser.parse_args()
    files = sources()
    if not (args.check or args.replay):
        build(files)
    with ZipFile(archive) as z:
        if sorted(z.namelist()) != sorted(files):
            raise ValueError("Wrong file list")
        for name, content in files.items():
            if z.read(name) != content:
                raise ValueError(f"Stale {name} in archive")
        print("Archive matches all review files.")
        if args.replay:
            with TemporaryDirectory() as tmp:
                z.extractall(tmp)
                replay(Path(tmp))


if __name__ == "__main__":
    main()
