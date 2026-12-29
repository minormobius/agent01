"""Test the weighted face formula on a rational mesh and on the initial grid."""

import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from star import HERE
from star_orbits import roots


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    jobs, _ = roots()
    payload = "\n".join([str(len(jobs)), *jobs.values()]) + "\n"
    with TemporaryDirectory() as tmp:
        exe = str(Path(tmp) / "charge")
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
                str(HERE / "star_charge.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        subprocess.run([exe], input=payload, text=True, check=True)


if __name__ == "__main__":
    main()
