"""Every completion of the 368-star placement moves at least 17 current sites."""

import json
from itertools import combinations

from fans import (
    D,
    arcs,
    bars,
    circle,
    faces,
    halves,
    here,
    length,
    links,
    orientation,
    sub,
    third_balls,
)
from carry import R, bound, evaluate, sample, speed


def labels(w):
    assert len(set(w)) == len(w) == 5
    assert tuple(sorted(w[:2])) in bars and tuple(sorted(w[2:])) in faces
    return set(w)


def cuts(points, w):
    b = [points[i] for i in w]
    try:
        for d in range(5):
            u = orientation(*(b[:d] + b[d + 1 :])) * (-1) ** d * (1 if d < 2 else -1)
            if d == 0:
                side = u
            elif side != u:
                return False
    except AssertionError:
        return False
    return True


def enclose(paths, index, support, test):
    # Cover time using path one and outward bounds for the other eight.
    # Use separate paths if their spread is too large for a joint test.
    def cover(cs, limit):
        reference = cs[0]
        drift = {
            v: max(
                bound(
                    [
                        [x - y for x, y in zip(a, b, strict=True)]
                        for a, b in zip(c[index[v]], reference[index[v]], strict=True)
                    ]
                )
                for c in cs
            )
            for v in support
        }

        def visit(k, m):
            h = sample(k, m)
            b = {}
            for v, d in drift.items():
                p = reference[index[v]]
                x = tuple(x * D // (R * m ** (len(h) - 1)) for x in evaluate(p, h))
                r = (
                    (R // 10**6 + d + (speed(p) + m - 1) // m) * (D // R)
                    + 2
                    + D // 100000
                )
                b[v] = (x, r)
            if test(b):
                return 1
            if m >= limit:
                return 0
            left = visit(2 * k - 1, 2 * m)
            if not left:
                return 0
            right = visit(2 * k + 1, 2 * m)
            return left + right if right else 0

        return visit(0, 1)

    n = cover(paths, 512)
    if n:
        return n
    counts = [cover([c], 8192) for c in paths]
    assert all(counts)
    return sum(counts)


def single(paths, index, i, witnesses):
    (j,) = links[i] - index.keys()
    l, r = sorted(links[j] - {i})
    assert links[j] == {i, l, r} and {l, r} <= links[i] & index.keys()
    support = {i, l, r}
    assert len(witnesses) in (0, 2)
    for w in witnesses:
        assert j in w
        support.update(labels(w) - {j})

    def test(b):
        try:
            roots = third_balls(b[i], [b[l]], [b[r]])
        except AssertionError:
            return False
        if not witnesses:
            return roots is None
        if roots is None:
            return True
        return all(cuts(b | {j: p}, w) for p, w in zip(roots, witnesses, strict=True))

    return support, enclose(paths, index, support, test)


def shared(paths, index, rows):
    # Free R657 completely. Its center must lie on the common unit circle.
    assert {247, 403} <= links[657] & links[90] and 403 in links[247]
    support = {247, 403, 90, 658, 1066}
    neighbors = [(247, 1068, 658), (403, 1067, 1066)]
    for i, j, l in neighbors:
        assert links[j] == {i, 657, l} and l in links[i]
    for v, candidates in rows.items():
        assert v in (657, 1067, 1068)
        for w in candidates:
            assert v in w
            s = labels(w) - {v, 657}
            assert s <= index.keys()
            support.update(s)
    assert 657 not in support

    def test(b):
        control = circle(b[247], b[403], b[90])

        def visit(arc, d):
            points = [control(z)[0] for z in arc]
            center = points[1][0]
            b[657] = center, max(length(sub(p, center)) + r for p, r in points)
            if any(cuts(b, w) for w in rows[657]):
                return True
            for i, j, l in neighbors:
                try:
                    roots = third_balls(b[i], points, [b[l]])
                except AssertionError:
                    continue
                if roots is None:
                    return True
                if all(any(cuts(b | {j: p}, w) for w in rows[j]) for p in roots):
                    return True
            return d < 8 and all(visit(child, d + 1) for child in halves(arc))

        return all(visit(a, 0) for a in arcs)

    return support, enclose(paths, index, support, test)


def check(paths, index):
    assert D % R == 0 and R % 10**6 == 0 and len(paths) == 9
    data = json.loads((here / "locks.json").read_text())
    rows = {int(i): w for i, w in data["singles"].items()}
    assert set(rows) == {i for i in range(232, 617) if not links[i] <= index.keys()}
    assert len(rows) == 17 and {i for i, w in rows.items() if not w} == {
        326,
        450,
        483,
        562,
        582,
    }
    g = {}
    for i, w in rows.items():
        g[i], n = single(paths, index, i, w)
        print("R", i, "intervals", n, "support", sorted(g[i]), flush=True)
    # The only overlap between single-gap supports is R657.
    for i, j in combinations(rows, 2):
        assert g[i] & g[j] == ({657} if {i, j} == {247, 403} else set())
    extra, n = shared(paths, index, {int(i): w for i, w in data["circle"].items()})
    assert all(extra.isdisjoint(g[i]) for i in rows.keys() - {247, 403})
    print("Free R657, intervals", n, "support", sorted(extra))
    print("At least 17 displacements above 0.00001 throughout all nine motions.")
