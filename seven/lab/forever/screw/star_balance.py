"""Verify the three-pole reduction and fold interval on the representative."""

import argparse
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from star import HERE
from star_early import load
from star_r03 import lower_half, partition


def oriented(coords):
    rays = list(zip(coords[::2], coords[1::2], strict=True))
    for sign in (1, -1):
        v = rays if sign == 1 else [(-b, -a) for a, b in rays]
        for i in range(7):
            u = v[i:] + v[:i]
            if min(u[k][0] for k in (0, 3, 5)) >= 750000000000:
                return " ".join(str(t) for pair in u for t in pair)
    return None


def compare(exe, archive, third):
    early, _ = load(archive)
    groups = (
        [v for i, v in early.items() if i >= 20000],
        [v for i, v in early.items() if i < 20000],
        [tuple(map(int, t.split())) for t in third],
    )
    for r, rows in enumerate(groups, 1):
        chosen = [s for v in rows if (s := oriented(v)) is not None]
        data = "\n".join([str(len(chosen)), *chosen]) + "\n"
        result = subprocess.check_output(
            [exe, "--compare"], input=data, text=True
        ).splitlines()
        geom = result.count("geometry")
        empty = result.count("empty")
        widths = [
            tuple(map(int, m.split())) for m in result if m not in ("geometry", "empty")
        ]
        assert len(widths) + geom + empty == len(result) == len(chosen)
        assert all(0 <= k <= min(a, b) for a, b, k in widths)
        better = sum(k < a for a, b, k in widths)
        half = sum(2 * k < a for a, b, k in widths)
        total = sum(a for a, b, k in widths)
        left = sum(k for a, b, k in widths)
        print(
            f"Round {r}: {len(chosen)} eligible, {geom} fail geometry, {empty} disjoint, {better} improved, {half} below half. Total widths {total} -> {left}.",
            flush=True,
        )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--archive", type=Path, help="compare the snapshot to seven-data")
    p.add_argument(
        "--compare",
        action="store_true",
        help="measure the bound on three archived lists",
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    boxes = partition(args.archive)[0]
    lower_half(boxes)
    print(
        "641 reverses to 344. Transformed 821 is the upper half of 344 along t1.",
        flush=True,
    )
    with TemporaryDirectory() as tmp:
        exe = str(Path(tmp) / "balance")
        subprocess.run(
            [
                "g++",
                "-O2",
                "-std=c++17",
                "-fopenmp",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-fsanitize=signed-integer-overflow",
                "-fno-sanitize-recover=all",
                str(HERE / "star_balance.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        subprocess.run([exe], input=boxes[344] + "\n", text=True, check=True)
        if args.compare:
            compare(exe, args.archive, boxes)


if __name__ == "__main__":
    main()
