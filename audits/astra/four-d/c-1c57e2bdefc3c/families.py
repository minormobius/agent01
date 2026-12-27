"""Astra catalogue and continuous obstruction checks for 373, 375 and 377."""

from itertools import combinations
from math import prod
import sys
from extended import build, paths, adj, done, B, norm, sub, induced, cross
from waves import patches
from disks import histogram, pierce, length_interval
from marks326 import distances
from catalogue import audit
from contacts import excludes, signs
from covers import tri, faces, sign, mag, speed, R, size, dot
from gaps import midpoint


def change(H, k, stage):
    return {i for i, s in H[stage].items() if H[k].get(i) != s}


def split(H, n):
    G, blocks, _ = patches([H[i] for i in [341, 362, 367, 368, 369, 370, 371]])

    def add(j, X, Y, *parts):
        g = G[j]
        need = set.union(*parts) - g[-1].keys()
        for m in g:
            m.update({i: X[i] for i in need & X.keys()})
        for part in parts:
            g.append(g[-1] | {i: Y[i] for i in part})

    def distant(i, d, patch):
        dist = distances(i)
        return {v for v in patch if dist[v] >= d}

    L = change(H, 371, 372)
    W = change(H, 372, 373)
    F = distant(415, 5, W)
    assert len(L) == 21 and len(F) == 15 and len(W - F) == 7
    add(15, H[371], H[373], L)
    add(4, H[371], H[373], F, W - F)
    blocks.extend([((4, k), *blocks[0][1:]) for k in [2, 3]])
    if n >= 375:
        U = change(H, 373, 374)
        V = change(H, 374, 375)
        far = distant(469, 6, U)
        rim = distant(566, 11, V)
        other = distant(566, 9, V) - rim
        assert len(far) == len(other) == 14 and rim == {1082, 1083}
        add(8, H[373], H[375], far, U - far)
        add(16, H[373], H[375], other, V - other - rim)
        add(3, H[373], H[375], rim)
        blocks.append(((3, 3), (16, 0), tuple(H[375][i] for i in (409, 1082)), blocks[1][3]))
        blocks.append(
            (
                (3, 2),
                (16, 3),
                tuple(H[373][i] for i in (1082, 1083)),
                tuple(H[375][i] for i in (568, 1499)),
            )
        )
    if n == 377:
        K = change(H, 375, 377)
        add(2, H[375], H[377], K)
        new = G[2].pop()
        assert new.keys() - G[2][-1].keys() == {1067, 1068}
        for plus in [set(), {1068}, {1067}, {1067, 1068}]:
            G[2].append({i: x for i, x in new.items() if i in G[2][1] or i in plus})
        for k in range(2, 6):
            blocks.append(
                (
                    (2, k),
                    (4, 0),
                    tuple(new[i] for i in (404, 659)),
                    tuple(G[4][0][i] for i in (255, 679, 417)),
                )
            )
    return G, blocks


def first_map(F, G):
    owner = {i: j for j, g in enumerate(G) for i in g[-1]}
    assert len(owner) == sum(len(g[-1]) for g in G)
    m = {i: s for i, s in F.items() if i not in owner}
    for g in G:
        assert all(F[i] == s for i, s in g[-1].items())
        assert all(g[0].keys() <= piece.keys() <= g[-1].keys() for piece in g)
        m.update(g[0])
    assert len(done(m)) == 342
    slots = {}
    for obj in [m] + [piece for g in G for piece in g]:
        for i, j in obj.items():
            assert slots.setdefault(j, i) == i
    return m, owner


def crossings(C, slots):
    assert len(set(slots)) == 4
    for c in C:

        def at(k, m):
            return [midpoint(c[i], k, m) for i in slots]

        for j in (0, 13, 14, 24, 35, 37, 40, 80, 120):
            r = (21 if j in (0, 24, 40) else 1) * (R // 10**6) + 2
            points = at(j - 60, 60)
            assert -sign(*[(x, r) for x in points]) == (-1 if j in [14, 24, 35] else 1)
            if j == 40:
                d = [78469 * a + 21531 * b - 67081 * p - 32919 * q for a, b, p, q in zip(*points)]
                assert size(d) < 41 * R
        m = 480
        r = 21 * (R // 10**6) + max(speed(c[i]) for i in slots) // m + 3
        for j in range(m // 3):
            a, b, p, q = at(2 * j + 1 - m, m)
            u, v, w = sub(b, a), sub(q, p), sub(p, a)

            # Bound the actual three cross products separately. A vector
            # difference has radius 2r. Then bound the three dot products.
            def area(x, y):
                return cross(x, y), 2 * r * (size(x) + size(y) + 2 * r)

            n, e = area(u, v)
            for vec in [u, v]:
                h, d = area(w, vec)
                assert dot(n, h) > e * size(h) + d * (size(n) + e)
                assert dot(n, sub(n, h)) > e * size(sub(n, h)) + (d + e) * (size(n) + e)
    print("opposite signs on both brackets, interior on AB, 9 paths")


def marked_change(C, X, Y, i, ppm):
    d = (ppm + 2) * (R // 10**6)
    for c in C:
        x, y = c[X[i]], c[Y[i]]
        assert length_interval(x, y)[0] > d or excludes(x, y, 0, d), i


def chains(H, n, C):
    def arrow(X, Y, seed, region, ppm=1000):
        old = region & X.keys()
        pad = (2 * ppm + 2) * (R // 10**6)

        def far(i, j, t):
            return all(excludes(c[Y[i]], c[X[j]], t, pad) for c in C)

        assert all(far(i, i, 0) for i in old)
        layers = [[seed]]
        unseen = region - {seed}
        while unseen:
            new = {j for i in layers[-1] for j in adj[i] & unseen if far(i, j, R)}
            assert new
            layers.append(sorted(new))
            unseen -= new
        print("seed, ppm, layers", seed, ppm, layers)
        return list(map(len, layers))

    X, Y = H[371], H[373]
    assert all(Y[i] == X[i] for i in [415, 94, 257])
    for t, k in [((94, 421, 258), 50000), ((94, 257, 421), 5000)]:
        assert tuple(sorted(t)) in tri and 1098 in adj[415]
        pierce(C, (Y[415], Y[1098], *(X[i] for i in t)), k)
    assert arrow(X, Y, 1478, change(H, 371, 372)) == [1, 3, 4, 5, 5, 2, 1]
    assert arrow(X, Y, 1097, {1097, 1098}) == [1, 1]
    assert arrow(X, Y, 421, {i for i in change(H, 372, 373) if distances(415)[i] >= 5}) == [
        1,
        5,
        4,
        3,
        1,
        1,
    ]
    for v, k in [(1477, 957), (560, 231), (1098, 450), (421, 393), (686, 745)]:
        marked_change(C, X, Y, v, 1000 * k)
    if n < 375:
        return
    X, Y = H[373], H[375]
    for e, t, old, k in [
        ((296, 786), (470, 1241, 1242), True, 30000),
        ((1241, 1242), (483, 786, 296), False, 30000),
        ((366, 596), (566, 1493, 1494), True, 3500),
        ((1493, 1494), (596, 969, 366), False, 3500),
    ]:
        assert e[1] in adj[e[0]] and tuple(sorted(t)) in tri
        M, N = (X, Y) if old else (Y, X)
        pierce(C, tuple(M[i] for i in e) + tuple(N[i] for i in t), k)
    V = change(H, 374, 375)
    d = distances(566)
    assert arrow(X, Y, 1493, {i for i in V if d[i] <= 5}) == [1, 3, 4, 8, 7, 9, 1, 1]
    assert arrow(X, Y, 596, {i for i in V if d[i] in (9, 10)}) == [1, 5, 4, 2, 1, 1]
    if n == 377:
        X, Y = H[375], H[377]
        for seed, k in [(1068, 1000), (1067, 500)]:
            assert sum(arrow(X, Y, seed, (change(H, 375, 377) & X.keys()) | {seed}, k)) == 24
        for v, k in [(246, 1332), (401, 373), (657, 1185), (1065, 2229)]:
            marked_change(C, X, Y, v, k * 1000)


def family(F, plan, C, G, blocks, Y, n):
    first, owner = first_map(F, G)
    gains = []
    for c in C:
        assert (
            sign(*[(tuple(a[0] for a in p), mag([a[1:] for a in p]) + R // 10**6) for p in c[:4]])
            == -1
        )
    assert not set(range(4)) & owner.keys()
    for group in G:
        for a, b in combinations(group, 2):
            if a.keys() == b.keys():
                assert any(
                    a[i] != b[i]
                    and (
                        all(excludes(c[a[i]], c[b[i]], 0, R // 1000) for c in C)
                        or (
                            n >= 375
                            and any(norm(sub(y[a[i]], y[b[i]])) > (B // 100000) ** 2 for y in Y)
                        )
                    )
                    for i in a
                )
        gains.append([sorted(done(first | p) - done(first)) for p in group])
    for v in range(232, 617):
        assert len({owner[i] for i in (adj[v] & F.keys()) - first.keys()}) <= 1
    print("groups", list(map(len, G)), prod(map(len, G)))
    hist, ok = histogram(G, gains, blocks)
    # Rebuild every edge and triangle at the minimal selection and all
    # one-group extensions. Each level contains its minimal domain.
    bars = {frozenset((i, j)) for i, prior in plan for j in prior}
    for i in F:
        for j in adj[i] & F.keys():
            if i in owner and j in owner:
                assert owner[i] == owner[j]
    for levels in G:
        for piece in levels:
            m = first | piece
            assert len(m) == len(set(m.values()))
            induced(m)
            for i in m:
                for j in adj[i] & m.keys():
                    if i > j and i >= 85:
                        assert frozenset((m[i], m[j])) in bars
    copies = []
    for t in faces:
        if not set(t) <= F.keys():
            continue
        touched = {owner[i] for i in t if i in owner}
        if not touched:
            copies.append((tuple(first[i] for i in t), None))
        else:
            (j,) = touched
            for lv, p in enumerate(G[j]):
                if all(i not in owner or i in p for i in t):
                    copies.append((tuple(p.get(i, F[i]) for i in t), (j, lv)))
    for x, y, e, t in blocks:
        assert not ok(x, y)
        assert any(a == x and set(e) <= set(f) for f, a in copies)
        assert any(a == y and set(t) <= set(f) for f, a in copies)
        if len(t) == 2:
            crossings(C, e + t)
        elif y == (4, 0):
            for c in C:
                w = signs(
                    [
                        (midpoint(c[i], -999, 1000), 3001 * (R // 10**6) + speed(c[i]) // 1000 + 3)
                        for i in e + t
                    ]
                )
                assert 0 not in w and len(set(w)) == 1
        else:
            pierce(C, e + t, 5000 if y == (20, 2) else 0)
    assert all(
        ok((j, len(G[j]) - 1), (k, len(G[k]) - 1)) for j, k in combinations(range(len(G)), 2)
    )
    assert (len(copies), len(blocks), sum(hist.values()), hist[n]) == {
        373: (3142, 7, 36864000, 1),
        375: (3628, 9, 143769600, 1),
        377: (3827, 13, 488816640, 1),
    }[n]
    audit(copies, ok, C)
    return {
        "groups": [dict(variants=g, gains=gs) for g, gs in zip(G, gains)],
        "conflicts": [r[:2] for r in blocks],
        "counts": hist,
    }


if __name__ == "__main__":
    H, Y, _, _, plan, _ = build()
    C = paths()
    stop = int(sys.argv[3])
    chains(H, stop, C)
    for n in [375, 377] if stop == 377 else [373]:
        G, blocks = split(H, n)
        doc = family(H[n], plan, C, G, blocks, Y, n)
        import json
        from extended import pack

        fil = {373: "return", 375: "pass", 377: "tip"}[n] + "-choices.json"
        ref = json.loads((pack / "explore" / fil).read_text())
        for key, val in doc.items():
            assert json.loads(json.dumps(val)) == ref[key], key
        print(fil, "matches")
