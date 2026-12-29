"""Check round four against the certified star domains and report the remainder."""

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

DIGEST = "6aa39bb5147c43c1cce0b1e1b06c6f6a7e7955591941ad34242768d8d9faa691"
small = (-31250, 31250)
tip = (10000, 63000)
outer = (870000, 890000)
near = (-32000, 0)
limits = {
    81: [
        (863000, 884000),
        (681000, 697000),
        (-266000, -250000),
        small,
        small,
        small,
        (0, 36000),
    ],
    70: [outer, (562000, 594000), outer, tip, near, near, tip],
    45: [(868800, 870200), (433590, 437500), (-230470, -226560)]
    + [(-4000, 4000)] * 3
    + [(5600, 8350)],
}


def family(line):
    if in_region(line):
        return "region"
    values = list(map(int, line.split()))
    for key, domain in limits.items():
        if all(
            a * 10**6 <= values[2 * i] <= values[2 * i + 1] <= b * 10**6
            for i, (a, b) in enumerate(domain)
        ):
            return key
    return "other"


def partition(archive=None):
    raw = decompress((HERE / "star_r04.txt.gz").read_bytes())
    assert sha256(raw).hexdigest() == DIGEST
    if archive:
        report = archive / "tmp/corner12/r04"
        assert raw == b"".join(
            (report / f"part-{j:03d}-of-048.txt").read_bytes() for j in range(48)
        )
    bins = defaultdict(list)
    for box in inputs(raw, 48, 2672, 1882):
        bins[family(box)].append(box)
    sizes = {k: len(v) for k, v in bins.items()}
    print(sizes, flush=True)
    assert sizes == {"region": 1053, 81: 189, 70: 20, 45: 66, "other": 554}
    return bins


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--archive", type=Path)
    p.add_argument(
        "--only275", action="store_true", help="skip the continuous proof for the 1053"
    )
    opts = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    bins = partition(opts.archive)
    payload = []
    for k in limits:
        payload.extend([str(len(bins[k])), *bins[k]])
    env = {"OMP_NUM_THREADS": "4", **os.environ}
    with TemporaryDirectory() as tmp:
        exe = str(Path(tmp) / "round-four")
        subprocess.run(
            [
                "g++",
                "-std=c++17",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-O3",
                "-fopenmp",
                "-DSEVEN_ROUND_FOUR",
                "-fsanitize=signed-integer-overflow",
                "-fno-sanitize-recover=all",
                str(HERE / "star_r05.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        subprocess.run(
            [exe], input="\n".join(payload) + "\n", text=True, env=env, check=True
        )
    if not opts.only275:
        subprocess.run(
            [sys.executable, "-BS", str(HERE / "star.py"), "--region"],
            env=env,
            check=True,
        )
        print("1328 certified, 554 remain for separate verification.")


if __name__ == "__main__":
    main()
