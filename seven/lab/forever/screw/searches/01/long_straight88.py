"""88 simultaneous stars, every pair and one fixed placement through band nine."""

from collections import Counter
from itertools import combinations
from long_straight84 import recipe, verify
from long_straight86 import new_state, record
from long_straight87 import changes
from long_straight_repair import spacing
from long_straight10 import here, json, children, start

table = json.loads((here / "long_straight88.json").read_text())
gaps = {
    "63007": {3583},
    "63000": {5799, 3590},
    "63002": {5797, 3582, 5800, 3590},
    "60000": {3582, 5798, 5799, 5821},
}


def joint():
    p, groups = new_state(True)
    core = groups[6]
    guides, _ = recipe("open")
    for part in [record["changes"], record["next"], changes["I"]]:
        guides.update({int(t): x for t, x in part.items()})
    baseline, base_faces = verify(guides, {3583, 3590}, "I", core)
    versions = []
    for key, missing in gaps.items():
        fresh = {int(t): x for t, x in table[key].items()}
        assert all(t >= start and guides.get(t) != x for t, x in fresh.items())
        z, fs = verify(guides | fresh, missing, key, core)
        assert [g for g in fs if all(i < start for i, m in g)] == [
            g for g in base_faces if all(i < start for i, m in g)
        ]
        versions.append((z, fs))
    spacing(p, core, [(baseline, base_faces), *versions])
    hist = Counter(
        max(89 - len(lost) for lost in gaps.values() if not lost.intersection(pair))
        for pair in combinations(children, 2)
    )
    print("pairs on fixed I", dict(hist))
    assert hist == {88: 3828, 87: 86, 85: 2}


if __name__ == "__main__":
    joint()
