"""Every pair on one eighth band. Periods four and five."""

from itertools import combinations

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
    scores = [
        max(
            len(children) - len(missing)
            for missing in gaps.values()
            if not missing.intersection(pair)
        )
        for pair in combinations(children, 2)
    ]
    assert len(scores) == 3916 and min(scores) == 86
    print(
        "best verified counts over all pairs",
        {x: scores.count(x) for x in sorted(set(scores))},
    )
    return p, groups, cases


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
