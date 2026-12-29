"""Refine lower and upper height bounds for the remaining ordinary patterns."""

import argparse
from collections import Counter, defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory

import star_chain
import star_orbits
import star_patterns
from star_bounds import verify
from star_roof import Q

HERE = Path(__file__).resolve().parent
COST = {
    29: (
        (1000, 48, 14),
        (15000, 64, 16),
        (80000, 64, 16),
        (15000, 64, 16),
        (85000, 64, 16),
        (85000, 64, 16),
    ),
    30: (
        (1500, 48, 14),
        (20000, 64, 16),
        (90000, 64, 16),
        (180000, 64, 16),
        (420000, 64, 16),
    ),
    999: ((2400, 48, 14), (40000, 64, 16), (180000, 64, 16), (95000, 64, 16)),
}


def steps(digits, level):
    """Take the first position reaching (level-1)/32. Include all ties."""
    assert level in (29, 30)
    lower = (level - 1) * Q // 32
    upper = level * Q // 32
    assert 0 not in digits and digits.count(7) >= 2
    cells = [[(d - 4) * Q // 4, min((d - 3) * Q // 4, upper)] for d in digits]
    for j, d in enumerate(digits):
        if d != 7:
            continue
        assert cells[j] == [3 * Q // 4, upper]
        cells[j][0] = lower
        yield j, " ".join(str(y) for pair in cells for y in pair)
        cells[j] = [3 * Q // 4, lower]


def cover(inside, outside):
    """Can a cyclic shift or a reversal embed inside in outside?"""
    a = list(map(int, inside.split()))
    b = list(map(int, outside.split()))
    assert len(a) == len(b) == 14
    for direction in (1, -1):
        for j in range(7):
            if all(
                b[2 * k] <= a[2 * i] <= a[2 * i + 1] <= b[2 * k + 1]
                for i in range(7)
                for k in [(j + direction * i) % 7]
            ):
                return True
    return False


def allot(d, level, index, codes):
    """Every branch is tested or contained in an earlier tested product."""
    paid = []
    for (j, box), code in zip(steps(d, level), codes, strict=True):
        if not code:
            assert level == 30 and any(cover(box, b) for b in paid)
            continue
        key = 7 * index + j
        if level == 30 and code == 5:
            a, b, w = 29 * Q // 32, 15 * Q // 16, Q // 4
            large = [a, b, 2 * w, 3 * w, 3 * w, b, 0, w, -w, w, -w, w, 0, w]
            common = " ".join(map(str, large))
            assert cover(box, common)
            key, box = 1, common
        else:
            assert 1 <= code <= (4 if level == 30 else 3)
        paid.append(box)
        yield key, code, box


def collar(key):
    """Orient and rotate the marked positive maximum to position zero."""
    delta = Q // 1000
    e = Q // 25
    cap = 9999 * Q // 10000
    assert 2 * e > delta and (2 * e - delta) ** 2 >= 6 * Q * delta
    assert 8 * (Q - delta) - Q > 0 and (8 * (Q - delta) - Q) ** 2 > 45 * Q**2
    side = [Q // 2 - e, Q // 2 + e]
    cells = [Q - delta, cap] + side
    assert len(str(key)) == 4
    for d in map(int, str(key)):
        assert 1 <= d <= 7
        cells.extend([(d - 4) * Q // 4, min((d - 3) * Q // 4, cap)])
    return " ".join(map(str, cells + side))


def sides(remaining, near, key):
    """Keep the incident quarters when the free word determines them."""
    cells = list(map(int, collar(key).split()))
    choices = set()
    for i, j in near[key]:
        d = remaining[i]
        v = d[j:] + d[:j]
        a = tuple(map(int, str(key)))
        for w in (v, v[:1] + v[:0:-1]):
            if w[2:6] == a:
                choices.add((w[1], w[6]))
        assert a in (v[2:6], v[2:6][::-1])
    assert choices and choices <= {(5, 5), (6, 5)}
    cells[13] = Q // 2
    if choices == {(5, 5)}:
        cells[3] = Q // 2
    return " ".join(map(str, cells))


def pairs(multiple):
    """Separate one and two heights above 7/8, over three double patterns."""
    selected = {i: multiple[i] for i in (22029, 22041, 22043)}
    paid = {}
    for i, d in selected.items():
        assert d[:4] == (7, 6, 7, 4) and d[6] == 4
        paid[7 * i + 2] = (4764940, dict(steps(d, 29))[2])
    assert {d[4:6] for d in selected.values()} == {(3, 3), (4, 3), (4, 4)}
    # For the mixed-sign word also take position 0 high and position 2
    # no higher than 7/8. The other words are symmetric about position 1.
    v = list(map(int, paid[154289][1].split()))
    v[:2], v[4:6] = v[4:6], v[:2]
    flip = {1: (4764940, " ".join(map(str, v)))}
    # Both steep coordinates in [7/8,29/32]. Merge all remote signs.
    w = Q // 4
    band = [7 * Q // 8, 29 * Q // 32]
    twin = band + [2 * w, 3 * w] + band + [0, w, -w, w, -w, w, 0, w]
    return paid, flip, {1: (4764940, " ".join(map(str, twin)))}


def inventory(remaining):
    star_patterns.test(remaining)
    near = star_patterns.polar(remaining)
    multiple = {i: d for i, d in remaining.items() if d.count(7) >= 2}
    assert len(multiple) == 26
    batches = defaultdict(dict)
    passed = {k: set() for k in COST}
    for row in (HERE / "star_range.plan").read_text().splitlines():
        level, key, *codes = map(int, row.split())
        assert level in COST and key not in passed[level]
        if level == 999:
            assert key in near
            assert len(codes) == 1
            assert 1 <= codes[0] <= 4
            box = sides(remaining, near, key) if codes[0] == 4 else collar(key)
            branches = [(key, codes[0], box)]
        else:
            branches = list(allot(multiple[key], level, key, codes))
        assert branches
        for label, code, box in branches:
            prev = batches[level, code].setdefault(label, (4764940, box))
            assert prev == (4764940, box)
        passed[level].add(key)
    # These assertions are the hypotheses for the two short lists
    # in star_range.md. Both are preserved when the cover grows.
    low = set(multiple) - passed[29]
    for i in low:
        d = multiple[i]
        assert d.count(7) == 2 and (
            d[:4] == (7, 6, 7, 4) and d[4] in (3, 4) and d[5] in (3, 4) and d[6] == 4
        )
    # Cover every free word including both orders at a tie.
    assert passed[999] == set(near)
    # With the multiple-steep threshold 29/32 the shared cosine
    # is below (sqrt(1281)-55)/96 < -1/5.
    assert 1281 * 5**2 < (55 * 5 - 96) ** 2
    cumulative = set(multiple)
    for level in (29, 30):
        cumulative &= passed[level]
        print(
            f"Through {level}/32",
            len(cumulative),
            "of 26",
            Counter(multiple[i].count(7) for i in cumulative),
            flush=True,
        )
        print("Unassigned in the plan", sorted(set(multiple) - cumulative))
    assert low <= {22029, 22041, 22043}
    print(
        "Including the pair tests, all 26 through 29/32,",
        len(passed[30]),
        "through 15/16.",
    )
    for i in set(multiple) - passed[30]:
        d = multiple[i]
        assert d.count(7) in (2, 4)
        if d.count(7) == 2:
            assert d[:4] == (7, 6, 7, 4) and d[6] == 4
            assert d[4] in (3, 4) and d[5] in (3, 4)
    # With three steep rays M > 15/16, hence cos(theta) < -29/100.
    assert 217 * 100**2 < (29 * 100 - 48 * 29) ** 2
    pending = set(near) - passed[999]
    print(
        "Near .999", len(passed[999]), "of 20. Unassigned", sorted(pending), flush=True
    )
    # The three subtests are independent of the plan.
    batches[29, 4], batches[29, 5], batches[29, 6] = pairs(multiple)
    return batches


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--inventory",
        action="store_true",
        help="regenerate the inputs without payment tests",
    )
    p.add_argument(
        "--level", type=int, choices=sorted(COST), help="repeat just one interval"
    )
    args = p.parse_args()
    verify()
    jobs, _ = star_orbits.roots()
    remaining, *_ = star_patterns.fixed(jobs)
    batches = inventory(remaining)
    if args.inventory:
        print("Assignments checked. No payment tests replayed.")
        return
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        total = 0
        for (level, code), batch in sorted(batches.items()):
            if args.level and args.level != level:
                continue
            print("Level", level, "method", code, flush=True)
            star_chain.run(exe, batch, (*COST[level][code - 1], 500, 14))
            total += len(batch)
        assert total > 0
        print("Replayed", total, "assigned products.")


if __name__ == "__main__":
    main()
