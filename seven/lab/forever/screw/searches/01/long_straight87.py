"""Every choice of four on one eighth band. Periods four and five."""

from collections import Counter
from itertools import combinations
from math import comb

from long_straight84 import recipe, verify
from long_straight86 import new_state, record
from long_straight_repair import spacing, pairs
from long_straight10 import here, json, box, lifted, children, start, fans

changes = json.loads((here / "long_straight87.json").read_text())
gaps = {
    "A": {3582, 5798, 5821},
    "B": {3582, 5798, 3597},
    "C": {3582, 5799, 3597},
    "D": {5798, 5799, 3597},
    "E": {3582, 5798, 3590},
    "F": {5798, 5799, 5821},
    "G": {3583, 5821, 3597},
    "H": {3582, 5799, 3590, 5821},
    "I": {3590, 3583},
    "J": {5821, 3583},
    "K": {5798, 3582},
    "L": {3590, 5798, 5799},
    "M": {5811, 3590, 3582, 5799},
    "N": {5825, 5826, 3597, 5808, 5822},
    "five": {3589, 5809},
    "four": {3589, 5809, 5808, 3598},
}


def states():
    p, groups = new_state(True)
    original, _ = recipe("open")
    for key in ["changes", "next"]:
        original.update({int(t): x for t, x in record[key].items()})
    common = groups[6]
    cases = {}
    for k, missing in gaps.items():
        delta = {int(t): x for t, x in changes[k].items()}
        assert all(2584 <= t and original.get(t) != x for t, x in delta.items())
        if k == "five":
            assert set(delta) == {9365, 9366, 15155} <= set(fans[5789])
            assert min(delta) >= start
        q, fs = verify(original | delta, missing, k, common)
        assert all(
            (v is None) == (w is None)
            for v, w in zip(q[:start], p[:start], strict=True)
        )
        cases[k] = (q, fs)
    assert not gaps["A"] & gaps["five"]
    assert len(set(children) - (gaps["A"] | gaps["five"])) == 84
    coverage()
    return p, groups, cases


def coverage():
    # Only intersections with the union of gap sets matter. Count all choices
    # of centers outside that union at once.
    support = sorted(set.union(*gaps.values()))
    assert set(support) <= set(children)
    outside = len(children) - len(support)
    for n, low in [(2, 87), (3, 86), (4, 84)]:
        hist = Counter()
        for k in range(n + 1):
            for selected in combinations(support, k):
                best = max(
                    len(children) - len(g)
                    for g in gaps.values()
                    if not g.intersection(selected)
                )
                hist[best] += comb(outside, n - k)
        assert sum(hist.values()) == comb(89, n) and min(hist) == low
        print("requested", n, "best from table", dict(hist))
    missed = [
        t for t in combinations(support, 5) if all(set(t) & g for g in gaps.values())
    ]
    print("five-star requests outside this table", len(missed))


def repeat():
    p, groups, cases = states()
    # All same-height, common base, and ordered offset-six comparisons.
    spacing(p, groups[6], [(p, sum(groups[7:], [])), *cases.values()])
    for name, m in [("five", 5), ("four", 4)]:
        q, fs = cases[name]
        first = [box(lifted(q, f, 0)) for f in fs]
        second = [box(lifted(q, f, m)) for f in fs]
        pairs(first, second)
        # Higher multiples exceed the joint span of <7 checked in spacing.
        print(
            "period",
            m,
            "additional complete stars per period",
            52 + 89 - len(gaps[name]),
        )


if __name__ == "__main__":
    repeat()
