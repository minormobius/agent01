"""Verify the three-pole reduction and fold interval on the representative."""

import argparse
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from star import HERE
from star_r03 import partition


def check(boxes):
    def rays(i):
        w = tuple(map(int, boxes[i].split()))
        assert len(w) == 14
        return list(zip(w[::2], w[1::2]))

    def reverse(i, start):
        z = rays(i)
        return [z[(start - j) % 7] for j in range(7)]

    q = rays(344)
    assert reverse(641, 0) == q
    small = reverse(821, 3)
    assert all(a <= c <= d <= b for (a, b), (c, d) in zip(q, small, strict=True))
    assert small[1][0] == 437500000000
    assert q[1][0] == 375000000000
    assert q[1][1] == small[1][1]
    assert all(q[j] == small[j] for j in range(7) if j != 1)
    print(
        "641 reverses to 344. Transformed 821 is the upper half of 344 along t1.",
        flush=True,
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--archive", type=Path, help="compare the snapshot to seven-data")
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    boxes = partition(args.archive)[0]
    check(boxes)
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


if __name__ == "__main__":
    main()
