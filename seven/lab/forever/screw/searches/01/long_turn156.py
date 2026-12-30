"""Propagate the mandatory change at 158 to the edge from 67 to 110."""

from long_turn158 import (
    load,
    run,
    against,
    configuration,
    inner,
    source,
    obstacle,
    rows,
    half,
    scale,
    add,
    sub,
    rat,
    dot,
    control,
    exclude,
)
from long_search import checked

arcs = [(-1, 220, 221), (-1, 221, 235), (-1, 235, 256)]


def force(data):
    _, p = inner(source, 10**12)
    assert rows[156] == [(67, 0), (110, 0)]
    total = 0
    # Two facts already proved by long_turn158: 194 is outside the
    # obstacle and 158 is positive with parameter at least 12/256.
    skip = {194: [obstacle], 158: [(-1, 0, 256), (1, 0, 12)]}
    for arc, (cert, tests) in zip(arcs, data["trees"], strict=True):
        assert [side[0][0] for side in cert[0]] == [[35, 0], [22, 0]]
        l, r, c = against(p, 69, cert, tests, 156, 38, arc, skip)
        total += l * r + c["split"]
    pos, _, move, _ = configuration(load("phase")[0])

    def point(label):
        t, k = label
        return move(pos[t], k)

    m = scale(add(pos[67], pos[110]), half)
    for sign, stop in [(1, 256), (-1, 220)]:
        for j in range(stop):
            for u, _ in control(point, 156, (38, 0), sign, j, j + 1, 8, m):
                chord2 = rat(3, 2) - rat(2) * dot(sub(pos[156], m), u)
                assert chord2.lo > rat(67**2, 10**6).hi
    assert total == 174
    print("terminal", total, "required motion of 156 exceeds 67/1000")


def branches(data):
    parent = load("rim65")
    parent.pop("wings")
    for v in (58, 71):
        g, c = data[str(v)]
        assert g == sorted(set(g)) and {69, 105, 90, 56, 67, 110, 92, v} <= set(g)
        pts, _ = checked(dict(parent, extra=g, choices=parent["choices"][:143] + c))
        print("branch", v, len(g), "complete centers")
        origin = configuration(load("phase")[0])[0]
        for i, bound in [(156, 67), (158, 169)]:
            z = sub(pts[i], origin[i])
            assert dot(z, z).lo > rat(bound**2, 10**6).hi


if __name__ == "__main__":
    exclude(load("foldpair"))
    run(load("turn158"))
    data = load("turn156")
    force(data)
    branches(data)
