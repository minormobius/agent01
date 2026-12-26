"""All unfinished one-private-child stars on the repaired rim."""

from itertools import combinations
from math import isqrt

from collar import B
from fourth import cross
from verify22 import dot, norm2, prev, stars, sub

D = 10**24


def hits(x, edge, face):
    if set(edge) & set(face):
        return False
    v, w = [x[i] for i in edge]
    a, b, c = [x[i] for i in face]

    def volume(p, q, r, s):
        return dot(sub(q, p), cross(sub(r, p), sub(s, p)))

    threshold = D**3 // 10**12
    if (
        min(volume(a, b, c, v), volume(a, b, c, w)) >= -threshold
        or max(volume(a, b, c, v), volume(a, b, c, w)) <= threshold
    ):
        return False
    test = [volume(v, w, p, q) for p, q in ((a, b), (b, c), (c, a))]
    return min(test) > threshold or max(test) < -threshold


def obstacle(x, added, tri):
    for old in tri:
        for f in added:
            if any(
                max(x[j][d] for j in old) < min(x[j][d] for j in f)
                or max(x[j][d] for j in f) < min(x[j][d] for j in old)
                for d in range(3)
            ):
                continue
            for u, v in [(old, f), (f, old)]:
                for e in combinations(u, 2):
                    if hits(x, e, v):
                        return sorted(set(e) | set(v))
    raise ValueError("no proper crossing")


def test(Y, T):
    n, t, h = prev.disk(6)
    links = stars(n, t)[0]
    present = {i for f in T for i in f}
    result = {}
    for i in range(232, 617):
        m = set(links[i]) - present
        if not m:
            continue
        assert all(j >= 1002 for j in m)
        if len(m) == 2:
            continue
        (j,) = m
        a, b = sorted(v for v in links[i] if h[v] == 6 and v != j)
        result[i] = [j, a, b, []]
    assert len(result) == 22
    tri = sorted(T, key=max)
    for y in Y:
        x = [tuple(v * D // B for v in p) for p in y]
        for i, (j, a, b, rows) in result.items():
            p, q = sub(y[a], y[i]), sub(y[b], y[i])
            r = B * B + dot(p, q)
            if 2 * r < B**2:
                assert 100 * r < 49 * B**2
                rows.append([])
                continue
            u = cross(p, q)
            assert 100 * r > 51 * B**2 and norm2(u) * 100 > B**4
            sc = 10**40
            s = isqrt((2 * r - B * B) * sc**2 * B**4 // (2 * r * norm2(u)))
            new = []
            for sign in (1, -1):
                x[j] = tuple(
                    (v * D // B)
                    + (D * B * (l + m) // (2 * r))
                    + (D * sign * k * s // (B**2 * sc))
                    for v, l, m, k in zip(y[i], p, q, u)
                )
                assert all(
                    abs(norm2(sub(x[j], x[z])) - D**2) * 10**20 < D**2
                    for z in (i, a, b)
                )
                new.append(obstacle(x, [(i, a, j), (i, b, j)], tri))
            rows.append(new)
    used = set()
    for i, (j, a, b, r) in result.items():
        support = {a, b} | {
            v for row in r for occ in row for v in occ if v >= 617 and v != j
        }
        assert not used & support
        used.update(support)
        if i in (233, 254, 312, 313):
            assert not any(r)
        else:
            assert all(len(z) == 2 for z in r)
    print("22 disjoint repair sets on ring six,", len(used), "vertices")
    print(
        "star checks",
        len(result),
        [i for i, (_, _, _, r) in result.items() if not any(r)],
    )
    return result
