"""Mirror alternatives and an integer lower bound on changes to the partial rim."""

from collections import Counter

from fourth import cross
from remaining import B, D, obstacle
from verify22 import dot, edges, norm2, read, sub


def constrain(i, support, centers, Y, tri):
    # Only the five labels in the final edge and triangle test must survive.
    allowed = set(range(617)) | set(support)
    known = [f for f in tri if i not in f]
    moving = sorted(
        [f for f in tri if i in f], key=lambda f: len(set(f) - set(centers) - {i})
    )
    assert i not in allowed and set(centers) <= allowed
    for y in Y:
        a, b, c = centers[:3]
        normal = cross(sub(y[b], y[a]), sub(y[c], y[a]))
        if len(centers) == 4:
            assert abs(dot(normal, sub(y[centers[3]], y[a]))) * 10**5 > B**3
            continue
        assert len(centers) == 3
        v = norm2(normal)
        assert v * 10**6 > B**4
        u = dot(sub(y[i], y[a]), normal)
        x = [tuple(t * D // B for t in p) for p in y]
        x[i] = tuple((d * v - 2 * k * u) * D // (B * v) for d, k in zip(y[i], normal))
        hit = set(obstacle(x, moving, known))
        assert i in hit and hit <= allowed | {i}


def prove(Y, tri, guards):
    doc = read("repair")
    bars = set(edges(tri))
    present = {x for f in tri for x in f if x >= 617}
    solution = set(doc["solution"])
    assert len(solution) == 52 and solution <= present
    assert all(solution & g for g in guards.values())
    load = Counter()
    groups = []

    def add(s, w):
        # Merge components connected by a single inequality.
        rest = []
        for t, value in groups:
            if t & s:
                s = s | t
                w += value
            else:
                rest.append((t, value))
        groups[:] = rest + [(s, w)]

    for key, w in doc["weights"].items():
        g = guards[int(key)]
        assert type(w) is int and w > 0 and g <= present
        for v in g:
            load[v] += w
        add(g, w)

    for i, s, centers, w in doc["rules"]:
        assert type(w) is int and w > 0 and set(s) | {i} <= present
        assert len(set(centers)) == len(centers) and len(set(s)) == len(s)
        assert all(tuple(sorted((i, j))) in bars for j in centers)
        constrain(i, s, centers, Y, tri)
        assert i not in solution or solution & set(s)
        for j in s:
            load[j] += w
        load[i] -= w
        add(set(s) | {i}, 0)
    assert len(doc["weights"]) == 44 and len(doc["rules"]) == 27
    assert max(load.values()) == 6
    assert sum(v for _, v in groups) == 302
    assert sorted(v for _, v in groups if v % 6) == [8, 9, 9]
    assert sum((v + 5) // 6 for _, v in groups) == 52
    print("44 fan inequalities, 27 dependencies, total 302, maximum load 6")
    print("Component ceilings require 52 changes, matching the discrete cover")
    return doc
