"""Verify the three-pole reduction and fold interval on the representative."""

import argparse
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from star import HERE
from star_r03 import lower_half, partition


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--archive", type=Path, help="compare the snapshot to seven-data")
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


if __name__ == "__main__":
    main()
