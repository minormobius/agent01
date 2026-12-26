"""Joint reflections. Strengthens the 81-site count at every mark."""

from math import isqrt
from collections import Counter
from bounds import B, D, bars, cross, dot, faces, full, links, load, norm2, sub
from count import implication, components, minimum
from remaining import hits
from clearance import clearance


def reflect(x, y, i, centers):
    assert len(centers) == 3 and set(centers) <= links[i]
    a, b, c = centers
    n = cross(sub(y[b], y[a]), sub(y[c], y[a]))
    u, v = dot(sub(y[i], y[a]), n), norm2(n)
    assert v * 10**6 > B**4
    x[i] = tuple((t * v - 2 * u * h) * D // (B * v) for t, h in zip(y[i], n))


def crossing(x, e, t):
    assert tuple(sorted(e)) in bars and tuple(sorted(t)) in faces
    assert hits(x, e, t)


def extra_conditions(Y, present):
    assert {948, 949, 1539, 988, 969, 970, 1603, 817, 828, 1327, 1344} <= present
    assert 1573 not in present and links[1573] == {969, 970, 366}
    for mark, y in enumerate(Y):
        x = [tuple(t * D // B for t in p) for p in y]
        reflect(x, y, 948, [358, 583, 1539])
        reflect(x, y, 949, [358, 584, 1539])
        crossing(x, [583, 948], [358, 949, 1539])
        if mark == 3:
            reflect(x, y, 817, [308, 502, 1327])
            reflect(x, y, 828, [312, 509, 1344])
            crossing(x, [502, 817], [312, 509, 828])
        reflect(x, y, 988, [373, 608, 1603])
        p, q = sub(x[969], x[366]), sub(x[970], x[366])
        h = D**2 + dot(p, q)
        w = cross(p, q)
        assert 10 * h > 6 * D**2 and norm2(w) * 100 > D**4
        s = 10**40
        factor = isqrt((2 * h - D**2) * s * s * D**4 // (2 * h * norm2(w)))
        for sign in (1, -1):
            x[1573] = tuple(
                a + (b + c) * D**2 // (2 * h) + sign * d * factor // (D * s)
                for a, b, c, d in zip(x[366], p, q, w)
            )
            if sign == 1:
                crossing(x, [373, 988], [366, 970, 1573])
            else:
                crossing(x, [227, 371], [366, 969, 1573])


def check_joint(Y, tri, guards):
    present = {v for f in tri for v in f}
    extra_conditions(Y, present)
    doc = load("joint")
    rows = {(frozenset(), frozenset(guards[key])) for key in doc["labels"]}
    for i, s, centers in doc["rules"]:
        assert i in present and i >= 617 and i not in s
        assert set(centers) <= set(range(617)) | set(s)
        assert len(set(centers)) == len(centers) and len(centers) in (3, 4)
        assert set(centers) <= links[i]
        implication(i, s, centers, Y)
        rows.add((frozenset([i]), frozenset(s)))
    assert len(rows) == 163

    def require(trigger, s):
        rows.add((frozenset(trigger), frozenset(s)))

    require([948, 949], [1539])
    require([988], [969, 970, 1603])
    for n, solution in [(83, doc["abc"]), (84, doc["all"])]:
        if n == 84:
            require([817, 828], [1327, 1344])
        sol = set(solution)
        assert len(sol) == n and sol <= present - set(range(617))
        for trigger, s in rows:
            assert s and s <= present - set(range(617))
            assert not trigger <= sol or sol & s
        costs = Counter(minimum(part) for part in components(rows))
        assert sum(k * w for k, w in costs.items()) == n
        print(
            "Necessary changes",
            n,
            "at",
            ("all marks" if n == 83 else "D"),
            "components by cost",
            sorted(costs.items()),
        )
    # The 84-site example is tested only on its forced subpatch.
    chosen = set(doc["all"])
    fixed = present - chosen
    forced = {i for i in chosen if len(links[i] & fixed) == 3}
    assert len(forced) == 14 and all(len(links[i] & fixed) <= 3 for i in chosen)
    retained = [t for t in full if set(t) <= fixed | forced]
    assert {v for f in retained for v in f} == fixed | forced
    for y in Y:
        x = [tuple(t * D // B for t in p) for p in y]
        for i in forced:
            reflect(x, y, i, sorted(links[i] & fixed))
            assert norm2(sub(x[i], tuple(t * D // B for t in y[i]))) * 10**12 > D**2
            assert not (links[i] & forced)
        clearance({"Q": D, "X": x}, retained, 100, 100)
    print("All 14 forced reflections coexist on the retained subpatch at A–D")
