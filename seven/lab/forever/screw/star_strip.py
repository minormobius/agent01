"""Replay integer proofs on a uniform refinement of the quarter-height grid."""

import argparse
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import star_chain
import star_orbits
from star import HERE
from star_bounds import verify
from star_edges import controls

# Codes 8 and 16 stop at the finite-state proof. The remaining
# codes start the general chain on its surviving height hull.
REMAINDER = {
    17: (35, 32, 10, 500, 2),
    18: (350, 40, 14, 500, 2),
    19: (3600, 56, 15, 500, 2),
}


def partition(representatives):
    left = set(representatives)
    layers = {}
    for line in (HERE / "star_strip.plan").read_text().splitlines():
        n, *ids = map(int, line.split())
        assert n in (8, 16, *REMAINDER) and n not in layers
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


def residual(digits, masks):
    # Subindices run towards zero on each half. For a positive
    # quarter, reflect the order within the quarter before scaling.
    step = 250000000000 // 16
    hull = []
    for a, mask in zip(digits, masks, strict=True):
        assert 0 < mask < 2**16
        cells = [
            (a - 4) * 16 + (k if a < 4 else 15 - k)
            for k in range(16)
            if mask & (1 << k)
        ]
        x, y = min(cells) * step, (max(cells) + 1) * step
        assert (a - 4) * 16 * step <= x < y <= (a - 3) * 16 * step
        assert all(x <= k * step < (k + 1) * step <= y for k in cells)
        hull.extend((x, y))
    assert len(hull) == 14
    return " ".join(map(str, hull))


def run(n, assignment, jobs):
    data = list(examples())
    assert len(data) == 224
    data.extend((j, 4764940, word(jobs[j])) for j in assignment)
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
    extra = {code: {} for code in REMAINDER}
    for line, (i, _, digits) in zip(lines, data, strict=True):
        key, s, count, *masks = map(int, line.split())
        assert len(masks) == 7
        assert key == i and 1 <= s <= 18 and 0 <= count <= 7 * n * n * 8
        if key < 0:
            assert count > 0, (n, line)
            continue
        passes += s
        if assignment[key] == n:
            assert count == 0, (n, line)
        else:
            assert n == 16 and count > 0
            extra[assignment[key]][key] = (4764940, residual(digits, masks))
    print(
        f"{n} slices per quarter. Kept all 224 controls. Tested {len(assignment)} representatives in {passes} passes.",
        flush=True,
    )

    if any(extra.values()):
        with TemporaryDirectory() as tmp:
            exe = star_chain.compile_checker(tmp)
            for code, batch in extra.items():
                if batch:
                    print(
                        f"Checking residual hulls at budget {REMAINDER[code][0]}.",
                        flush=True,
                    )
                    star_chain.run(exe, batch, REMAINDER[code])
    print(f"Proved all {len(assignment)} assigned representatives.", flush=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--slices", type=int, choices=(8, 16), help="replay one group only")
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    jobs, weights = star_orbits.roots()
    layers, left = partition(jobs)
    for n in (8, 16):
        assigned = {
            j: k
            for k, v in layers.items()
            if (16 if k in REMAINDER else k) == n
            for j in v
        }
        if args.slices == n and not assigned:
            p.error("No assignments for this group")
        if assigned and args.slices in (None, n):
            run(n, assigned, jobs)
    if not args.slices:
        covered = set(jobs) - left
        print(
            f"Strip proof alone covers {len(covered)} representatives and {sum(weights[i] for i in covered)} starting boxes."
        )


if __name__ == "__main__":
    main()
