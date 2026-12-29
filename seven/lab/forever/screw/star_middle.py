"""Certify the ordinary inequality when all seven absolute heights are at most 1/2."""

import argparse
from collections import Counter
from fractions import Fraction
from itertools import product
from tempfile import TemporaryDirectory

import star_chain
import star_orbits
import star_strip
from star_bounds import verify
from star_grid import PI, S, arc, atan


def direct():
    # All 28 relabellings, even for boxes that fail longitude immediately.
    words = set()
    for q in product(range(-2, 2), repeat=7):
        w = max(
            tuple(a[(i + step * j) % 7] for j in range(7))
            for a in (q, tuple(-v - 1 for v in q))
            for i in range(7)
            for step in (-1, 1)
        )
        words.add(w)
    assert len(words) == 650
    return {
        i: (4764940, " ".join(str(k * 250000000000) for j in w for k in (j, j + 1)))
        for i, w in enumerate(sorted(words))
    }


def inventory():
    # No reduction by the earlier numerical workers or their input queue.
    p = (16 * atan(Fraction(1, 5)) - 4 * atan(Fraction(1, 239))) * S
    assert PI + Fraction(1, 10) < p < PI + 1 - Fraction(1, 10)
    words = Counter()
    excluded = 0
    for q in product(range(-2, 2), repeat=7):
        faces = [arc(q[i - 1], q[i]) for i in range(7)]
        assert all(faces)
        if sum(x for x, y in faces) > 2 * (PI + 1) or sum(y for x, y in faces) < 2 * PI:
            excluded += 1
            continue
        images = {
            tuple(a[(i + step * j) % 7] for j in range(7))
            for a in (q, tuple(-v - 1 for v in q))
            for i in range(7)
            for step in (-1, 1)
        }
        assert max(images) == star_orbits.canonical(q)
        words[max(images)] += 1
    assert (excluded, sum(words.values()), len(words)) == (4652, 11732, 450)
    print(
        "16,384 closed boxes. Longitude excludes 4,652. The other 11,732 reduce to 450.",
        flush=True,
    )
    return {
        i: " ".join(str(k * 250000000000) for j in w for k in (j, j + 1))
        for i, w in enumerate(sorted(words))
    }


def select(jobs):
    # Read only the choice of proof for each index. The coordinates passed
    # to every checker are always those generated above.
    universe = range(25629)
    direct, _ = star_orbits.partition(universe)
    tables, _ = star_strip.partition(universe)
    first = {i: k for k, ids in direct.items() for i in ids if i in jobs}
    rest = {
        i: k for k, ids in tables.items() for i in ids if i in jobs and i not in first
    }
    assert first.keys().isdisjoint(rest) and first.keys() | rest.keys() == jobs.keys()
    print("Whole-box budgets", sorted(Counter(first.values()).items()), flush=True)
    print("Table methods", sorted(Counter(rest.values()).items()), flush=True)
    return first, rest


def replay(jobs, first, rest):
    with TemporaryDirectory() as tmp:
        exe = star_chain.compile_checker(tmp)
        for code in sorted(set(first.values())):
            batch = {i: (4764940, jobs[i]) for i, k in first.items() if k == code}
            star_chain.run(exe, batch, star_orbits.BUDGETS[code])

    cut = {i: k for i, k in rest.items() if k in star_strip.SHORTENED}
    if cut:
        import star_roof

        star_roof.shortened(jobs, cut)
        rest = {i: k for i, k in rest.items() if i not in cut}
    joint = {i: k for i, k in rest.items() if k in star_strip.JOINT}
    triple = {i: k for i, k in rest.items() if k in star_strip.TRIPLE}
    joint.update(triple)
    groups = {method: {} for method in (8, 16, 24, 32)}
    for i, code in rest.items():
        if i in joint:
            groups[16][i] = groups[24][i] = code
            if i in triple:
                groups[32][i] = code
        else:
            groups[16 if code in star_strip.REMAINDER else code][i] = code
    masks = {
        method: star_strip.run(method, assigned, jobs)
        for method, assigned in groups.items()
        if assigned
    }
    if joint:
        star_strip.join_proofs(joint, jobs, masks[16], masks[24], masks.get(32))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    group = p.add_mutually_exclusive_group()
    group.add_argument(
        "--inventory", action="store_true", help="check the table inventory only"
    )
    group.add_argument(
        "--tables", action="store_true", help="use the alternate grid proofs"
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    if not args.inventory and not args.tables:
        verify()
        jobs = direct()
        with TemporaryDirectory() as tmp:
            exe = star_chain.compile_checker(tmp)
            star_chain.run(exe, jobs, (12000, 56, 15, 500, 5))
        return
    jobs = inventory()
    first, rest = select(jobs)
    if args.inventory:
        print("Inventory only. No payment proofs replayed.")
        return
    verify()
    replay(jobs, first, rest)
    print("All 450 central products passed at B > .0010079.")


if __name__ == "__main__":
    main()
