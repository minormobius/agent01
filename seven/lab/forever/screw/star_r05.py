"""Replay the interval proof for every reported round-five box. See star_r05.md."""

import argparse
import os
import subprocess
import sys
from collections import defaultdict
from gzip import decompress
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

from star import HERE, in_region, inputs

DIGEST = "73e2b085ee0328d7feba714acd08382f182cdba396c2f1cd70fe0db1c6933a44"


def partition(archive):
    raw = decompress((HERE / "star_r05.txt.gz").read_bytes())
    assert sha256(raw).hexdigest() == DIGEST
    if archive:
        report = archive / "tmp/corner12/r05"
        assert raw == b"".join(
            (report / f"part-{j:03d}-of-048.txt").read_bytes() for j in range(48)
        )

    families = defaultdict(list)
    for box in inputs(raw, 48, 1882, 2213):
        if in_region(box):
            families["region"].append(box)
            continue
        # Only the assignment uses this split. The verifier checks the
        # full set of height bounds on every input, including this coordinate.
        t1 = int(box.split()[2])
        group = 81 if t1 >= 600_000_000_000 else 70 if t1 >= 500_000_000_000 else 45
        families[group].append(box)
    assert len(families["region"]) == 2017
    request = []
    for group in (81, 70, 45):
        assert len(families[group]) == group
        request.append(str(group))
        request.extend(families[group])
    print("2017 contained in the continuous region, 81 + 70 + 45 outside.", flush=True)
    return "\n".join(request) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--archive", type=Path, help="compare with the pinned seven-data export"
    )
    parser.add_argument(
        "--only196",
        action="store_true",
        help="skip the previous continuous proof for the other 2017",
    )
    args = parser.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    request = partition(args.archive)
    env = {"OMP_NUM_THREADS": "4", **os.environ}
    with TemporaryDirectory() as tmp:
        exe = str(Path(tmp) / "round-five")
        subprocess.run(
            [
                "g++",
                "-std=c++17",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-O3",
                "-fopenmp",
                "-fsanitize=signed-integer-overflow",
                "-fno-sanitize-recover=all",
                str(HERE / "star_r05.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        subprocess.run([exe], input=request, text=True, env=env, check=True)
    if not args.only196:
        subprocess.run(
            [sys.executable, "-BS", str(HERE / "star.py"), "--region"],
            env=env,
            check=True,
        )
        print("All 2213 round-five boxes covered.")


if __name__ == "__main__":
    main()
