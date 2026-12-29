"""Replay integer proofs on a uniform refinement of the quarter-height grid."""

import argparse
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import star_orbits
from star import HERE
from star_bounds import verify
from star_edges import controls


def partition(representatives):
    left = set(representatives)
    layers = {}
    for line in (HERE / "star_strip.plan").read_text().splitlines():
        n, *ids = map(int, line.split())
        assert n in (8, 16) and n not in layers
        assert ids and ids == sorted(set(ids)) and set(ids) <= left
        layers[n] = ids
        left.difference_update(ids)
    assert layers
    return layers, left


def word(data):
    v = list(map(int, data.split()))
    step = 250000000000
    assert len(v) == 14 and all(
        -4 * step <= x < y <= 4 * step and x % step == 0 and y == x + step
        for x, y in zip(v[::2], v[1::2])
    )
    return tuple(x // step + 4 for x in v[::2])


def examples():
    # Test different choices of the incident quarter box at grid cuts.
    index = -1
    for rays, limit in controls():
        for k in range(7):
            for sign in (-1, 1):
                values = [sign * x * 2 + 4 for x in rays[k:] + rays[:k]]
                for mask in (0, 127, 85, 42):
                    digits = tuple(
                        min(7, max(0, x - ((mask >> j) & 1)))
                        for j, x in enumerate(values)
                    )
                    assert all(y <= x <= y + 1 for x, y in zip(values, digits))
                    yield index, limit, digits
                    index -= 1


def run(n, ids, jobs):
    data = list(examples())
    assert len(data) == 224
    data.extend((j, 4764940, word(jobs[j])) for j in ids)
    src = [f"{i} {b} " + " ".join(map(str, t)) for i, b, t in data]
    payload = "\n".join([str(len(data)), *src]) + "\n"
    with TemporaryDirectory() as tmp:
        exe = str(Path(tmp) / "strip")
        subprocess.run(
            [
                "g++",
                "-std=c++17",
                "-O3",
                "-fopenmp",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-fsanitize=signed-integer-overflow",
                "-fno-sanitize-recover=all",
                f"-DSEVEN_SLICES={n}",
                str(HERE / "star_strip.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        lines = subprocess.check_output([exe], input=payload, text=True).splitlines()
    passes = 0
    for line, (i, _, _) in zip(lines, data, strict=True):
        key, s, count = map(int, line.split())
        assert key == i and 1 <= s <= 18 and 0 <= count <= 7 * n * n * 8
        if key < 0:
            assert count > 0, (n, line)
        else:
            assert count == 0, (n, line)
            passes += s
    print(
        f"{n} slices per quarter. Kept all 224 controls. Proved {len(ids)} representatives in {passes} passes.",
        flush=True,
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--slices", type=int, choices=(8, 16), help="replay one group only")
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    jobs, weights = star_orbits.roots()
    layers, left = partition(jobs)
    if args.slices and args.slices not in layers:
        p.error("No assignments for this group")
    for n, ids in layers.items():
        if args.slices in (None, n):
            run(n, ids, jobs)
    if not args.slices:
        covered = set(jobs) - left
        print(
            f"Strip proof alone covers {len(covered)} representatives and {sum(weights[i] for i in covered)} starting boxes."
        )


if __name__ == "__main__":
    main()
