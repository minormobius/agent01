"""88 simultaneous stars, two different obstructions and one fixed placement through band nine."""

from collections import Counter
from itertools import combinations
from long_straight84 import recipe, verify
from long_straight86 import new_state, record
from long_straight87 import changes
from long_straight_repair import spacing
from long_straight10 import here, json, children, start, move, rows, faces, fans
from long_edge import locate
from long_relay_pair import dets, strict
from check import Q, sub, dot, choose

table = json.loads((here / "long_straight88.json").read_text())
gaps = {
    "63007": {3583},
    "82002": {5799},
    "82003": {3582, 5798},
    "63000": {5799, 3590},
    "63002": {5797, 3582, 5800, 3590},
    "60000": {3582, 5798, 5799, 5821},
}


def frozen(states):
    # In each of the two 88s, freeze the old vertices and consider the
    # last missing vertex. The excess widths are absolute, per coordinate.
    def labels(*ids):
        return tuple((t, 0) for t in ids)

    p, _ = states["63007"]
    assert fans[3583][-1] == 15183 and p[15183] is None
    assert rows[15183] == list(labels(3583, 9382, 9383))
    point = locate(p, move, Q // 10**4)
    o, u, w = map(point, rows[15183])
    assert 10 * dot(sub(u, o), sub(w, o)).hi < -7 * Q

    q, fs = states["82002"]
    assert fans[5799][-1] == 15182 and q[15182] is None
    assert rows[15182] == list(labels(5799, 15181, 9382))
    assert labels(5799, 15181, 15182) in faces
    point = locate(q, move, Q // 10**8)
    anchors = list(map(point, rows[15182]))
    for sign, retained in [
        (-1, labels(2215, 5799, 3583)),
        (1, labels(2214, 5796, 5797)),
    ]:
        assert retained in fs
        tip = choose(anchors, sign, 10**9)
        assert strict(dets([*anchors[:2], tip], list(map(point, retained)), 2))
    print("both last tips excluded for their respective frozen placements")


def coverage():
    for size, expected in [
        (2, {88: 3915, 87: 1}),
        (3, {88: 113477, 87: 85, 85: 1, 0: 1}),
    ]:
        hist = Counter()
        exceptions = []
        for selected in combinations(children, size):
            best = max(
                (89 - len(g) for g in gaps.values() if not g.intersection(selected)),
                default=0,
            )
            hist[best] += 1
            if not best:
                exceptions.append(set(selected))
        print(size, "requested on fixed I", dict(hist))
        assert hist == expected
        assert exceptions == ([] if size == 2 else [{3582, 3583, 5799}])


def joint():
    p, groups = new_state(True)
    core = groups[6]
    guides, _ = recipe("open")
    for part in [record["changes"], record["next"], changes["I"]]:
        guides.update({int(t): x for t, x in part.items()})
    baseline, base_faces = verify(guides, {3583, 3590}, "I", core)
    versions = {}
    assert set(gaps) == set(table)
    for key, missing in gaps.items():
        fresh = {int(t): x for t, x in table[key].items()}
        assert all(t >= start and guides.get(t) != x for t, x in fresh.items())
        z, fs = verify(guides | fresh, missing, key, core)
        assert [g for g in fs if all(i < start for i, m in g)] == [
            g for g in base_faces if all(i < start for i, m in g)
        ]
        versions[key] = (z, fs)
    frozen(versions)
    coverage()
    spacing(p, core, [(baseline, base_faces), *versions.values()])
    return p, core, versions


if __name__ == "__main__":
    joint()
