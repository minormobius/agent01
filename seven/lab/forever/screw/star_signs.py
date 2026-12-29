"""Verify the ordinary payment inequality when both signs reach a given height."""

import argparse
from collections import Counter

import star_middle
import star_orbits
import star_roof
import star_strip
from star_bounds import verify


def opposite(digits, quarters):
    return min(digits) <= 3 - quarters and max(digits) >= 4 + quarters


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--half", action="store_true", help="require the stronger half-height result"
    )
    p.add_argument("--replay", action="store_true", help="rerun the payment tests")
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    jobs, weights = star_orbits.roots()
    digits = {i: star_strip.word(box) for i, box in jobs.items()}
    _, a = star_orbits.partition(jobs)
    layers, b = star_strip.partition(jobs)
    missing = a & b
    targets = {}
    for q in (3, 2, 1):
        subset = {i: jobs[i] for i, d in digits.items() if opposite(d, q)}
        assert len(subset) == {3: 1918, 2: 12375, 1: 20212}[q]
        for d in digits.values():
            assert opposite(d, q) == opposite([7 - x for x in d], q)
        remaining = sorted(missing.intersection(subset))
        print(
            f"Both signs at {q}/4. {len(subset)} representatives, "
            f"{sum(weights[i] for i in subset)} starting boxes, {len(remaining)} unassigned."
        )
        if 0 < len(remaining) <= 20:
            print("Unassigned indices", remaining)
        if q == (2 if args.half else 3):
            targets = subset
    assert targets and missing.isdisjoint(targets)
    cut = {
        i: k
        for k, ids in layers.items()
        if k in star_strip.SHORTENED
        for i in ids
        if i in targets
    }
    methods, outer = star_roof.assignment(jobs, cut)
    print(
        "Inside the cut",
        Counter(methods.values()),
        "outer branches",
        {code: len(group) for code, group in outer.items() if group},
    )
    first, rest = star_middle.select(targets)
    if args.replay:
        star_middle.replay(targets, first, rest)
        print("Verified the payment bound for the indicated sign class.")
    else:
        print("Geometry and assignments checked. No payment tests replayed.")


if __name__ == "__main__":
    main()
