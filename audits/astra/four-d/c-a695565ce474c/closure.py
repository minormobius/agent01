"""Independently replay the obstruction and optimize the Boolean conditions."""

import sys
from pathlib import Path
from itertools import product, combinations
from math import isqrt
from collections import Counter
from motions import read, pairs, separate, check

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-87cc7ca303efe"))
from guards import (
    Y,
    present,
    fixed,
    rim,
    support,
    grid,
    G,
    B,
    adj,
    parents,
    arc,
    sub,
    dot,
    cross,
    norm,
    bars,
    tris,
    rings,
    crossing,
    find,
    single,
    pairs as old_pairs,
)

stats = Counter()


def cramer(a, b, c, d, e):
    f, g, h, r = sub(b, a), sub(c, d), sub(c, e), sub(c, a)
    det = dot(f, cross(g, h))
    t = dot(r, cross(g, h))
    u = dot(f, cross(r, h))
    v = dot(f, cross(g, r))
    return det - t, t, det - u - v, u, v


def fan(i, present=present):
    a, b = sorted(adj[i] & set(range(617, 1002)))
    holes = adj[i] - present
    (j,) = adj[a] & holes
    (k,) = adj[b] & holes
    (left_label,) = parents[a] - {i}
    (r,) = parents[b] - {i}
    assert j != k and holes == {j, k} and {i, j, k} in tris
    return a, b, j, k, left_label, r


def proof(i, y, trees, needed, present=present):
    rim = present - fixed
    a, b, j, k, left_label, r = fan(i, present)
    needed.update([a, b])
    x = {v: tuple(w * G // B for w in y[v]) for v in present}
    left, right = arc(y, i, a), arc(y, i, b)

    def visit(q, w, d, h, m, t):
        if isinstance(t, list) and len(t) == 4:
            for (u, v), child in zip(product(range(2), repeat=2), t, strict=True):
                visit(q, w, 2 * d + u, 2 * h + v, 2 * m, child)
            return
        tests = list(product(enumerate(left(q, d, m)), enumerate(right(w, h, m))))
        if t == 0:
            gaps = [2 * dot(sub(p, x[i]), sub(z, x[i])) - G * G for (_, p), (_, z) in tests]
            assert min(gaps) * 10**12 > G**2 or max(gaps) * 10**12 < -(G**2)
            stats["length"] += 1
            return

        def options(s):
            assert len(set(s)) == len(s) == 5 and set(s) <= (present | {j, k})
            assert set(s[:2]) in bars and set(s[2:]) in tris
            needed.update(rim & set(s))
            columns = [[] for _ in s]
            for (pnum, p), (znum, z) in tests:
                x[j] = p
                x[k] = z
                for h0, v in enumerate(cramer(*(x[g] for g in s))):
                    labels = s[:h0] + s[h0 + 1 :]
                    if (
                        (q * m + d == 0 and pnum == 0 or q == 3 and d == m - 1 and pnum == 2)
                        and {j, left_label} <= set(labels)
                    ) or (
                        (w * m + h == 0 and znum == 0 or w == 3 and h == m - 1 and znum == 2)
                        and {k, r} <= set(labels)
                    ):
                        assert v == 0
                        stats["structural"] += 1
                    else:
                        columns[h0].append(v)
            assert all(columns)
            for sign in (1, -1):
                bad = [
                    h0
                    for h0, col in enumerate(columns)
                    if min(sign * v for v in col) * 10**12 <= G**3
                ]
                if not bad:
                    return None
                if len(bad) == 1:
                    (z0,) = bad
                    labels = s[:z0] + s[z0 + 1 :]
                    # The two edge numerators are opposite to the three face numerators.
                    power = z0 + (z0 >= 2) + sum(a > b for a, b in combinations(labels, 2))
                    return sorted(labels), sign * (-1) ** power
            raise AssertionError(s)

        if len(t) == 5:
            assert options(t) is None
            stats["single"] += 1
        else:
            first, second = t
            ids, sign = options(first)
            assert options(second) == (ids, -sign)
            stats["switch"] += 1

    for (q, w), t in zip(product(range(4), repeat=2), trees, strict=True):
        visit(q, w, 0, 0, 1, t)


def reflect(y, i, centers):
    assert len(set(centers)) == 3 and set(centers) <= adj[i]
    a, b, c = [y[h] for h in centers]
    n = cross(sub(a, b), sub(c, b))
    d = norm(n)
    assert d * 10**6 > B**4
    return tuple((x * d - 2 * dot(n, sub(y[i], b)) * v) * G // (d * B) for x, v in zip(y[i], n))


def roots(x, i, a, b, frontier=False):
    p, q = sub(x[a], x[i]), sub(x[b], x[i])
    h = G**2 + dot(p, q)
    n = cross(p, q)
    if frontier:
        assert h * 10000 > 5001 * G**2 and norm(n) * 10**6 > G**4
    else:
        assert 5 * h > 3 * G**2 and norm(n) * 100 > G**4
    scale = 10**60
    factor = isqrt((4 * h - 2 * G**2) * scale**2 // (2 * G**2 - h))
    for s in [-1, 1]:
        r = tuple(
            z + ((u + v) * G * scale + s * k * factor) * G // (2 * h * scale)
            for u, v, k, z in zip(p, q, n, x[i])
        )
        assert all(abs(norm(sub(r, x[g])) - G**2) * 10**20 < G**2 for g in [i, a, b])
        yield r


def contacts(y, m):
    x = grid(y)
    assert adj[1269] == {294, 781, 782} and adj[1573] == {366, 969, 970}
    for pos in (x[782], reflect(y, 782, [294, 481, 1270])):
        x[782] = pos
        for x[1269] in roots(x, 294, 781, 782):
            find(x, 1269, fixed | {781, 782})
            stats["chain"] += 1

    def hit(a, b, c, d, e):
        assert {a, b} in bars and {c, d, e} in tris
        return crossing(*(x[j] for j in (a, b, c, d, e)))

    x[948] = reflect(y, 948, [358, 583, 1539])
    x[949] = reflect(y, 949, [358, 584, 1539])
    assert hit(583, 948, 358, 949, 1539)
    x[988] = reflect(y, 988, [373, 608, 1603])
    for x[1573] in roots(x, 366, 969, 970):
        assert hit(373, 988, 366, 970, 1573) or hit(227, 371, 366, 969, 1573)
    x[817] = reflect(y, 817, [308, 502, 1327])
    x[828] = reflect(y, 828, [312, 509, 1344])
    print("ABCD"[m], "817/828", hit(502, 817, 312, 509, 828))
    if m == 3:
        assert hit(502, 817, 312, 509, 828)


def minimize(rows, rim=rim):
    # Min-sum elimination. Each constraint is a factor of zero or infinite cost.
    allsites = set().union(*(s | t for s, t in rows))
    assert allsites <= rim
    bits = {v: 1 << j for j, v in enumerate(sorted(allsites))}

    def assign(S):
        masks = [0]
        for i in S:
            masks += [v | bits[i] for v in masks]
        return masks

    factors = []
    for a, b in rows:
        s = a | b
        bad = sum(bits[i] for i in a)
        assert not a & b and b
        factors.append((s, {m: 1000 * int(m == bad) for m in assign(s)}))
    width = 0
    costs = []
    while allsites:

        def scope(i):
            return set().union(*(s for s, _ in factors if i in s))

        v = min(allsites, key=lambda i: (len(scope(i)), i))
        neighbors = scope(v) - {v}
        width = max(width, len(neighbors))
        hit = [(sum(bits[k] for k in s), f) for s, f in factors if v in s]
        factors = [(s, f) for s, f in factors if v not in s]

        def total(m):
            return sum(f[m & mask] for mask, f in hit)

        tab = {m: min(total(m), 1 + total(m | bits[v])) for m in assign(neighbors)}
        if neighbors:
            factors.append((neighbors, tab))
        else:
            costs.append(tab[0])
        allsites.remove(v)
    print(len(rows), "conditions, width", width, sorted(Counter(costs).items()), "sum", sum(costs))
    return sum(costs)


def verify(doc, guards, joint):
    rows = {(frozenset(), frozenset(guards[k])) for k in doc["labels"]}
    for i, s, b in doc["rules"]:
        assert i in rim - set(s) and set(b) <= adj[i] & (fixed | set(s)) and len(set(b)) == len(b)
        for y in Y:
            if len(b) == 4:
                a, p, q, r = (y[k] for k in b)
                assert abs(dot(sub(p, a), cross(sub(q, a), sub(r, a)))) * 10**5 > B**3
            else:
                x = grid(y)
                x[i] = reflect(y, i, b)
                find(x, i, fixed | set(s))
        rows.add((frozenset([i]), frozenset(s)))

    def test(n, key):
        sol = set(doc[key])
        assert len(sol) == n and sol <= rim and all(not a <= sol or b & sol for a, b in rows)
        assert minimize(rows) == n

    if not joint:
        test(81, "solution")
        return
    rows.add((frozenset([948, 949]), frozenset([1539])))
    rows.add((frozenset([988]), frozenset([969, 970, 1603])))
    test(83, "abc")
    rows.add((frozenset([817, 828]), frozenset([1327, 1344])))
    test(84, "all")


def gap(x, live, g):
    t = [tuple(f) for f in tris if f <= live]
    assert {i for f in t for i in f} == live
    p = {i: [(v, v) for v in x[i]] for i in live}
    total = 0
    for a, b in pairs(t, p, g):
        assert separate([x[i] for i in a], [x[i] for i in b], g)
        total += 1
    return total


def static(y, m):
    omitted = set(read("joint")["all"])
    keep = present - omitted
    forced = {i for i in omitted if len(adj[i] & keep) == 3}
    assert len(forced) == 14
    x = grid(y)
    for i in forced:
        assert not adj[i] & forced
        x[i] = reflect(y, i, adj[i] & keep)
    t1 = gap(x, keep | forced, G // 10000 + 10**11)
    x = grid(y)
    raw = read("qadd")
    for (i, _), p in zip(raw["order"], raw["marks"][m], strict=True):
        x[i] = tuple(u * G // B for u in p)
    i = 429 if m < 2 else 402
    a, b, j, k, _, _ = fan(i)
    p, q = read("last")[m]
    axis = cross(sub(p, y[i]), sub(p, y[a]))
    check(p, [y[i], y[a]], [[z * B // isqrt(norm(axis)) for z in axis]])
    check(q, [y[i], y[b], p], [])
    x[j], x[k] = [tuple(v * G // B for v in point) for point in (p, q)]
    assert sum(adj[i] <= x.keys() for i in rings[5]) == 290
    print("static tests", m, t1, gap(x, set(x), G // 2500 + 10**11))


if __name__ == "__main__":
    single()
    old_pairs()
    guards = support.copy()
    guards[999] = {781, 1270}
    avail = [{i for i in rings[5] if adj[i] - present} - support.keys() for _ in Y]
    for key, rows in (read("blocks") | read("more")).items():
        i = int(key) % 1000
        needed = set()
        for m, (y, t) in enumerate(zip(Y, rows, strict=True)):
            if t is not None:
                proof(i, y, t, needed)
                avail[m].discard(i)
        if all(rows):
            guards[int(key)] = needed
    for m, y in enumerate(Y):
        contacts(y, m)
    print(stats)
    common = set.intersection(*avail)
    print("common", sorted(common), "extras", [sorted(g - common) for g in avail])
    plus = {v for v, b in read("qadd")["order"]}
    assert len(common) == 17 and plus == set.union(*(adj[i] - present for i in common))
    assert [s - common for s in avail] == [{429}, {429}, {402}, {402}]
    verify(read("cost"), guards, False)
    verify(read("joint"), guards, True)
    for m, y in enumerate(Y):
        static(y, m)
