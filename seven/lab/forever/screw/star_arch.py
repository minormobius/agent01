"""A complete ordinary payment test up to absolute height 111/128."""

import argparse
from collections import Counter
from itertools import product
from tempfile import TemporaryDirectory

import star_chain
import star_middle
import star_orbits
import star_roof
import star_strip
from star import HERE
from star_bounds import verify
from star_roof import ARCH, MAXIMUM, Q

SCALE = (125000, 64, 16, 500, 14)


def right(jobs, ids):
    """Cover the exceptional eight from the independent 27/32 tests."""
    words = {star_strip.word(jobs[i]) for i in ids}
    assert len(ids) == 8
    assert words == {(7, 5, 3, *bits, 4) for bits in product((3, 4), repeat=3)}
    inside = star_roof.inside_plan(ids)
    assert set(inside.values()) == {1}
    w = Q // 4
    bounds = [MAXIMUM, ARCH, w, 2 * w, -w, 0] + [-w, w] * 3 + [0, w]
    return inside, {1: (4764940, " ".join(map(str, bounds)))}


def classify(jobs, remainder):
    # The 54 are a fixed superset of all still necessary whole products.
    # Choose the upper quarter at 3/4, the lower one at -1/4.
    words = {star_strip.word(jobs[i]) for i in remainder}
    assert len(words) == len(remainder)
    assert all(min(d) >= 2 and 7 in d for d in words)
    single = {d for d in words if d.count(7) == 1}
    quarter = {d for d in words if 2 in d}
    triples = list(product((3, 4), repeat=3))
    assert quarter == {(7, v, 2, *r, 4) for v in (5, 6) for r in triples}
    assert single == quarter | {(7, 5, 3, *r, 4) for r in triples} | {
        (7, 5, 3, v, v, 3, 5) for v in (3, 4)
    }
    assert all(d.count(7) <= 4 for d in words)
    # Determinant bounds for either neighbour at absolute height 111/128.
    assert (111 * 100000 - 256 * 232) ** 2 > 12189 * 100000**2
    assert (256 * 865 - 111 * 1000) ** 2 > 12189 * 1000**2
    print("Isolated far ray", len(single), "opposite quarter", len(quarter))


def inventory(jobs):
    methods = {}
    ids = set()
    for line in (HERE / "star_arch.plan").read_text().splitlines():
        code, *batch = map(int, line.split())
        assert batch and batch == sorted(set(batch))
        assert all(i in jobs and i not in methods and i not in ids for i in batch)
        if code == 4:
            ids.update(batch)
        else:
            assert code == 0 or code in star_roof.BUDGETS
            methods.update(dict.fromkeys(batch, code))
    classify(jobs, ids | methods.keys())
    lower, shared = right(jobs, ids)
    rest = {i: v for i, v in jobs.items() if i not in methods and i not in ids}
    assert len(rest) == 25575 and len(methods) == 46
    assert 4 * ARCH**2 > 3 * Q**2
    first, tables = star_middle.select(rest)
    print("At 111/128", Counter(methods.values()), "shared band", len(ids), flush=True)
    return methods, lower, shared, rest, first, tables


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--inventory", action="store_true", help="check only the assignments"
    )
    mode.add_argument("--band", action="store_true", help="replay only the new band")
    mode.add_argument(
        "--all", action="store_true", help="also replay the whole products"
    )
    args = parser.parse_args()
    verify()
    jobs, _ = star_orbits.roots()
    methods, lower, shared, rest, first, tables = inventory(jobs)
    if args.inventory:
        print("All assignments checked. No payment tests replayed.")
        return
    replay(jobs, methods, lower, shared, rest, first, tables, args.band, args.all)


def replay(
    jobs,
    methods,
    lower,
    shared,
    rest,
    first,
    tables,
    band_only=False,
    all_products=False,
):
    with TemporaryDirectory() as folder:
        star_chain.run(star_chain.compile_checker(folder), shared, SCALE)
    if band_only:
        print("Verified the shared band above 27/32.")
        return
    star_roof.replay(jobs, lower, MAXIMUM)
    star_roof.replay(jobs, methods, ARCH)
    print("Verified all 54 additional products up to 111/128.", flush=True)
    if all_products:
        star_middle.replay(rest, first, tables)
        print("Verified the complete cube of radius 111/128.")


if __name__ == "__main__":
    main()
