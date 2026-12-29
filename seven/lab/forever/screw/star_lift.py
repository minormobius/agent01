"""Extend the ordinary payment bound from absolute height 111/128 to 7/8."""

import argparse
from collections import Counter
from tempfile import TemporaryDirectory

import star_arch
import star_chain
import star_orbits
from star_bounds import verify
from star_roof import ARCH, Q, branches
from star_strip import word

UPPER = 7 * Q // 8
BUDGETS = {
    1: (1000, 48, 14, 500, 14),
    2: (15000, 64, 16, 500, 14),
}
BAND = (95000, 64, 16, 500, 14)
MEDIUM = {154203, 154287, 154301, 161714, 161715, 161717, 161719}


def pieces(jobs, indices, top=UPPER):
    """Cover each part where the maximum is in [ARCH,top]."""
    assert ARCH < top <= Q
    # Both neighbours of any height >= 7/8 after sign choice.
    assert (7 * 100000 - 16 * 1823) ** 2 > 45 * 100000**2
    assert (16 * 85677 - 7 * 100000) ** 2 > 45 * 100000**2
    w = Q // 4
    shared = {
        8: [ARCH, top, w, 2 * w, -w, 0] + [-w, w] * 3 + [0, w],
        16: [ARCH, top, w, 3 * w, -2 * w, -w] + [-w, w] * 3 + [0, w],
    }
    combined = Counter()
    single = {}
    for i in sorted(indices):
        box = jobs[i]
        d = word(box)
        assert 7 in d and 0 not in d
        family = 16 if 2 in d else 8 if d[2] == 3 and d[-1] == 4 else None
        for j, leg in branches(box):
            clipped = [min(int(x), top) for x in leg.split()]
            assert len(clipped) == 14
            assert all(a <= b for a, b in zip(clipped[::2], clipped[1::2], strict=True))
            if family:
                assert j == 0 and d.count(7) == 1
                assert all(
                    u <= a <= b <= v
                    for u, a, b, v in zip(
                        shared[family][::2],
                        clipped[::2],
                        clipped[1::2],
                        shared[family][1::2],
                        strict=True,
                    )
                )
                combined[family] += 1
            else:
                single[7 * i + j] = (4764940, " ".join(map(str, clipped)))
    assert combined == {8: 8, 16: 16} and len(single) == 72
    assert len({k // 7 for k in single}) == 30
    return single, {
        k: (4764940, " ".join(map(str, vals))) for k, vals in shared.items()
    }


def groups(pending):
    assert MEDIUM <= pending.keys()
    grouped = {c: {} for c in BUDGETS}
    for i, pair in pending.items():
        grouped[2 if i in MEDIUM else 1][i] = pair
    return grouped


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    mode = p.add_mutually_exclusive_group()
    mode.add_argument(
        "--inventory", action="store_true", help="only regenerate the products"
    )
    mode.add_argument(
        "--all", action="store_true", help="also replay the underlying cube at 111/128"
    )
    args = p.parse_args()
    verify()
    jobs, _ = star_orbits.roots()
    methods, lower, previous, rest, first, tables = star_arch.inventory(jobs)
    single, shared = pieces(jobs, methods.keys() | lower.keys())
    batches = groups(single)
    print("Individual branches", {c: len(a) for c, a in batches.items()}, flush=True)
    if args.inventory:
        print("Assignments checked. No payment tests replayed.")
        return
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        for code, batch in batches.items():
            if batch:
                star_chain.run(exe, batch, BUDGETS[code])
        star_chain.run(exe, shared, BAND)
    print("Verified the extension to 7/8 on all 54 products.", flush=True)
    if args.all:
        star_arch.replay(
            jobs, methods, lower, previous, rest, first, tables, all_products=True
        )
        print("Verified the complete cube of radius 7/8.")


if __name__ == "__main__":
    main()
