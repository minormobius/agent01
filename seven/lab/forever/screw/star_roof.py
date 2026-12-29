"""Extend the ordinary seven-star proof to absolute heights at most 27/32."""

import argparse
import subprocess
from collections import Counter
from itertools import product
from pathlib import Path
from tempfile import TemporaryDirectory

import star_chain
import star_middle
import star_orbits
import star_strip
from star import HERE
from star_bounds import verify

Q = 10**12
MAXIMUM = 27 * Q // 32
BUDGETS = {
    1: (500, 40, 14, 500, 10),
    2: (9000, 56, 15, 500, 10),
    3: (65000, 64, 16, 500, 10),
}


def controls():
    # One height has magnitude sqrt(2/3), the other six are zero.
    # Try both signs, all positions and every choice of zero endpoints.
    for i, (j, d, a) in enumerate(product(range(7), (0, 7), product((3, 4), repeat=6))):
        yield -1 - i, 14000000, *a[:j], d, *a[j:]


def cell(d, i):
    assert 0 <= d < 8 and 0 <= i < 8
    if d in (0, 7):
        w = (MAXIMUM - 3 * Q // 4) // 8
        a = 3 * Q // 4 + (7 - i) * w
        return (-a - w, -a) if d == 0 else (a, a + w)
    return star_strip.cell(d, i, True)


def grid():
    bounds = []
    for d in range(8):
        for j in range(8):
            l, r = cell(d, j if d < 4 else 7 - j)
            assert l == (bounds[-1] if bounds else -MAXIMUM)
            if j == 0 and d:
                assert l == (d - 4) * (Q // 4)
            assert l < r
            bounds.extend((l, r))
    assert bounds[-1] == MAXIMUM
    return bounds


def hull(digits, masks):
    out = []
    for d, m in zip(digits, masks, strict=True):
        assert 0 < m < 256
        live = [cell(d, i) for i in range(8) if m >> i & 1]
        out.extend((min(a for a, _ in live), max(b for _, b in live)))
    assert len(out) == 14
    return out


def inventory(jobs):
    methods = {}
    for row in (HERE / "star_roof.plan").read_text().splitlines():
        code, *ids = map(int, row.split())
        assert (code == 0 or code in BUDGETS) and ids == sorted(set(ids))
        assert ids and all(i in jobs and i not in methods for i in ids)
        methods.update(dict.fromkeys(ids, code))
    original = {i: box for i, box in jobs.items() if i not in methods}
    first, rest = star_middle.select(original)
    assert len(first) + len(rest) + len(methods) == len(jobs) == 25629
    print(
        "Additional assignments", sorted(Counter(methods.values()).items()), flush=True
    )
    return methods, original, first, rest


def payload(jobs, methods):
    rows = list(controls())
    assert len(rows) == 896
    for i in sorted(methods):
        digits = star_strip.word(jobs[i])
        assert 7 in digits
        rows.append((i, 4764940, *digits))
    return rows


def run_table(rows):
    text = str(len(rows)) + "\n" + "".join(" ".join(map(str, r)) + "\n" for r in rows)
    with TemporaryDirectory() as folder:
        exe = str(Path(folder) / "table")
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
                "-DSEVEN_SECTOR",
                "-DSEVEN_CHARGE",
                "-DSEVEN_ROOF",
                str(HERE / "star_strip.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        return subprocess.check_output([exe], input=text, text=True).splitlines()


def check(rows, lines, methods):
    assert list(map(int, lines[0].split())) == grid()
    groups = {code: {} for code in BUDGETS}
    for row, result in zip(rows, lines[1:], strict=True):
        i, target, *digits = row
        j, passes, count, *masks = map(int, result.split())
        assert j == i and 0 < passes <= 12 and 0 <= count <= 7168
        assert len(masks) == 7 and all(0 <= m <= 255 for m in masks)
        if i < 0:
            assert count > 0
            for d, m in zip(digits, masks, strict=True):
                value = 2 * Q**2 if d in (0, 7) else 0
                assert any(
                    3 * min(a * a, b * b) <= value <= 3 * max(a * a, b * b)
                    for k in range(8)
                    if m >> k & 1
                    for a, b in [cell(d, k)]
                )
        elif methods[i] == 0:
            assert count == 0
        else:
            assert count > 0
            groups[methods[i]][i] = target, " ".join(map(str, hull(digits, masks)))
    return groups


def main():
    p = argparse.ArgumentParser(description=__doc__)
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--inventory", action="store_true", help="only check assignments")
    mode.add_argument(
        "--all", action="store_true", help="also replay the original grid proofs"
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    jobs, _ = star_orbits.roots()
    methods, original, first, rest = inventory(jobs)
    if args.inventory:
        print("All products assigned. No payment proofs replayed.")
        return
    rows = payload(jobs, methods)
    groups = check(rows, run_table(rows), methods)
    print("Checked all 896 controls and regenerated the residual products.", flush=True)
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        for code, batch in groups.items():
            if batch:
                star_chain.run(exe, batch, BUDGETS[code])
    print("Verified all additional products at B > .0010079.", flush=True)
    if args.all:
        star_middle.replay(original, first, rest)
        print("Verified the complete cube of radius 27/32.")


if __name__ == "__main__":
    main()
