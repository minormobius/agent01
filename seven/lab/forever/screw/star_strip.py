"""Replay integer proofs on refinements of the quarter-height grid."""

import argparse
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import star_chain
import star_orbits
from star import HERE
from star_bounds import verify
from star_edges import controls

# Codes 8, 16, 24 and 32 stop at the finite-state proof. The remaining
# codes start the general chain on its surviving height hull.
REMAINDER = {
    17: (35, 32, 10, 500, 2),
    18: (350, 40, 14, 500, 2),
    19: (3600, 56, 15, 500, 2),
    20: (350, 40, 14, 500, 4),
    21: (3600, 56, 15, 500, 4),
    22: (3600, 56, 15, 500, 5),
    23: (45000, 64, 16, 500, 5),
    40: (350, 40, 14, 500, 8),
    41: (3600, 56, 15, 500, 8),
    42: (3600, 56, 15, 500, 9),
    43: (185000, 64, 16, 500, 10),
    44: (50000, 64, 16, 500, 11),
    45: (50000, 64, 16, 500, 12),
    46: (50000, 64, 16, 500, 13),
}


JOINT = {k + 8: v for k, v in REMAINDER.items()}
TRIPLE = {
    33: (35, 32, 10, 500, 4),
    34: (350, 40, 14, 500, 4),
    35: (3600, 56, 15, 500, 4),
    36: (3600, 56, 15, 500, 5),
    37: (45000, 64, 16, 500, 5),
    56: REMAINDER[40],
    57: REMAINDER[41],
    58: REMAINDER[42],
    59: REMAINDER[43],
    60: REMAINDER[44],
    61: REMAINDER[45],
    62: REMAINDER[46],
}
SHORTENED = (64, 65, 66, 67, 68, 69, 70, 71)
CUTS = (
    (0, 2, 6, 11, 18, 27, 38, 50, 64),
    (0, 12, 24, 35, 45, 53, 59, 62, 64),
    (0, 2, 5, 10, 18, 28, 39, 51, 64),
    (0, 13, 26, 37, 46, 54, 60, 63, 64),
)


def partition(representatives):
    left = set(representatives)
    layers = {}
    for line in (HERE / "star_strip.plan").read_text().splitlines():
        n, *ids = map(int, line.split())
        assert (
            n in (8, 16, 24, 32, *REMAINDER, *JOINT, *TRIPLE, *SHORTENED)
            and n not in layers
        )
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


def cell(digit, index, sector):
    # The bit index always runs from the far end towards zero.
    n = 8 if sector else 16
    assert 0 <= digit <= 7 and 0 <= index < n
    rank = 3 - digit if digit < 4 else digit - 4
    cuts = CUTS[rank] if sector else range(0, 65, 4)
    scale = 10**12 // 256
    a, b = [(rank * 64 + cuts[i]) * scale for i in (n - 1 - index, n - index)]
    return (-b, -a) if digit < 4 else (a, b)


def joint(digits, uniform, sector, charged=None):
    # Intersect the two closed unions first. At a single common
    # endpoint the resulting interval can have zero width.
    hull = []
    if charged is not None:
        assert len(charged) == 7 and all(0 < w < 2**8 for w in charged)
    for j, (digit, u, v) in enumerate(zip(digits, uniform, sector, strict=True)):
        assert 0 < u < 2**16 and 0 < v < 2**8
        left = [cell(digit, i, False) for i in range(16) if u >> i & 1]
        right = [cell(digit, i, True) for i in range(8) if v >> i & 1]
        pieces = [
            (max(a, c), min(b, d))
            for a, b in left
            for c, d in right
            if max(a, c) <= min(b, d)
        ]
        if charged is not None:
            third = [cell(digit, i, True) for i in range(8) if charged[j] >> i & 1]
            pieces = [
                (max(a, c), min(b, d))
                for a, b in pieces
                for c, d in third
                if max(a, c) <= min(b, d)
            ]
        if not pieces:
            return None
        hull.extend((min(p[0] for p in pieces), max(p[1] for p in pieces)))
    assert len(hull) == 14
    return " ".join(map(str, hull))


def chain_box(code, box):
    """Pin the heights of an edge on which the unit difference is forced."""
    if code not in (23, 31, 37, 43, 44, 45, 46, 51, 52, 53, 54, 59, 60, 61, 62):
        return box
    q = 10**12
    x = list(map(int, box.split()))
    assert len(x) == 14 and all(
        -q <= a <= b <= q for a, b in zip(x[::2], x[1::2], strict=True)
    )
    for j in range(7):
        k = (j + 1) % 7
        for a, b in ((2 * j, 2 * k), (2 * k, 2 * j)):
            # The central velocity must equal the directed unit edge.
            if (
                x[a] - x[b + 1] == q
                and x[a] <= q // 2 <= x[a + 1]
                and x[b] <= -q // 2 <= x[b + 1]
            ):
                x[a] = x[a + 1] = q // 2
                x[b] = x[b + 1] = -q // 2
    return " ".join(map(str, x))


def run(method, assignment, jobs):
    sector = method in (24, 32)
    n = 8 if sector else method
    count_cells = 16 if sector else 8
    label = "Sector table" if sector else f"{n} slices per quarter"
    if method == 32:
        label = "Weighted sector table"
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
                *(["-DSEVEN_SECTOR"] if sector else []),
                *(["-DSEVEN_CHARGE"] if method == 32 else []),
                str(HERE / "star_strip.cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        lines = subprocess.check_output([exe], input=payload, text=True).splitlines()
    if sector:
        grid = [
            v
            for d in range(8)
            for j in range(8)
            for v in cell(d, j if d < 4 else 7 - j, True)
        ]
        assert list(map(int, lines.pop(0).split())) == grid
    pending = {}
    passes = 0
    extra = {code: {} for code in REMAINDER}
    for line, (i, _, digits) in zip(lines, data, strict=True):
        key, s, count, *masks = map(int, line.split())
        assert len(masks) == 7
        assert (
            key == i
            and 1 <= s <= (12 if sector else 18)
            and 0 <= count <= 7 * n * n * count_cells
        )
        if key < 0:
            assert count > 0, (n, line)
            continue
        passes += s
        if assignment[key] == method:
            assert count == 0, (n, line)
        elif assignment[key] in JOINT or assignment[key] in TRIPLE:
            assert method in (16, 24, 32) and count > 0
            pending[key] = masks
        else:
            assert n == 16 and count > 0
            extra[assignment[key]][key] = (
                4764940,
                chain_box(assignment[key], residual(digits, masks)),
            )
    print(
        f"{label}. Kept all 224 controls. Tested {len(assignment)} representatives in {passes} passes.",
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
    print(
        f"Proved {len(assignment) - len(pending)} representatives. Saved {len(pending)} sets of masks.",
        flush=True,
    )
    return pending


def join_proofs(assigned, jobs, uniform, sector, charged=None):
    assert uniform.keys() == sector.keys() == assigned.keys()
    if charged is None:
        charged = {}
    assert charged.keys() == {i for i, k in assigned.items() if k in TRIPLE}
    configs = JOINT | TRIPLE
    more = {code: {} for code in configs}
    empty = 0
    for i, code in assigned.items():
        box = joint(word(jobs[i]), uniform[i], sector[i], charged.get(i))
        if box is None:
            empty += 1
        else:
            more[code][i] = (4764940, chain_box(code, box))
    print(f"{empty} excluded by disjoint closed masks.", flush=True)
    if any(more.values()):
        with TemporaryDirectory() as tmp:
            exe = star_chain.compile_checker(tmp)
            for code, batch in more.items():
                if batch:
                    star_chain.run(exe, batch, configs[code])
    print(f"Proved all {len(assigned)} joint assignments.", flush=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    group = p.add_mutually_exclusive_group()
    group.add_argument(
        "--slices", type=int, choices=(8, 16), help="replay one uniform group only"
    )
    group.add_argument(
        "--sector",
        dest="slices",
        action="store_const",
        const=24,
        help="replay the sector table only",
    )
    group.add_argument(
        "--joint",
        dest="slices",
        action="store_const",
        const=25,
        help="replay just the joint proofs using two tables",
    )
    group.add_argument(
        "--charge",
        dest="slices",
        action="store_const",
        const=32,
        help="replay the weighted sector table alone",
    )
    group.add_argument(
        "--triple",
        dest="slices",
        action="store_const",
        const=33,
        help="replay the combined proofs using all three tables",
    )
    group.add_argument(
        "--shortened",
        dest="slices",
        action="store_const",
        const=64,
        help="replay products with the 111/128 cut",
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    jobs, weights = star_orbits.roots()
    layers, left = partition(jobs)
    combined = (
        {i: k for k, v in layers.items() if k in JOINT for i in v}
        if args.slices in (None, 25)
        else {}
    )
    triple = (
        {i: k for k, v in layers.items() if k in TRIPLE for i in v}
        if args.slices in (None, 33)
        else {}
    )
    combined.update(triple)
    masks = {}
    if args.slices in (25, 33) and not combined:
        p.error("No joint assignments")
    for n in (8, 16, 24, 32):
        assigned = (
            {
                i: k
                for k, v in layers.items()
                if (16 if k in REMAINDER else k) == n
                for i in v
            }
            if args.slices in (None, n)
            else {}
        )
        if args.slices == n and not assigned:
            p.error("No assignments for this group")
        if n in (16, 24):
            assigned.update(combined)
        if n == 32:
            assigned.update(triple)
        if assigned:
            masks[n] = run(n, assigned, jobs)
    if combined:
        join_proofs(combined, jobs, masks[16], masks[24], masks.get(32))
    if args.slices in (None, 64):
        import star_roof

        cut = {i: k for k, v in layers.items() if k in SHORTENED for i in v}
        if cut:
            star_roof.shortened(jobs, cut)
        elif args.slices == 64:
            p.error("No assignments for this group")
    if not args.slices:
        covered = set(jobs) - left
        print(
            f"Strip proof alone covers {len(covered)} representatives and {sum(weights[i] for i in covered)} starting boxes."
        )


if __name__ == "__main__":
    main()
