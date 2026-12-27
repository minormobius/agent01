"""Common checks for the R326 insertion and its two later extensions."""

from itertools import combinations, product
from math import isqrt, prod
import json
from extend import extend, done, pack
from lift import paths
from covers import adj, faces, tri, sign
from catalogue import split, cuts, audit
from motions import induced, minus, R, speed, mag
from gaps import midpoint
from contacts import signs, excludes


def install(H):
    groups, owners = split(H[:4])
    patch = {v for v, s in H[4].items() if H[3].get(v) != s}
    assert len(patch) == 12 and min(patch) >= 617
    assert not owners.keys() & patch.union(*(adj[i] for i in patch))
    assert [sum(bool(set(f) & patch) and set(f) <= m.keys() for f in faces) for m in H[3:5]] == [
        15,
        17,
    ]
    assert [sum(326 in f and set(f) <= m.keys() for f in faces) for m in H[3:]] == [5] + [7] * (
        len(H) - 4
    )
    return groups


def maps(F, G):
    owner = {i: j for j, g in enumerate(G) for i in g[-1]}
    assert len(owner) == sum(len(g[-1]) for g in G)
    first = {i: s for i, s in F.items() if i not in owner}
    for g in G:
        assert all(F[i] == v for i, v in g[-1].items())
        assert all(a.keys() <= b.keys() for a, b in zip(g, g[1:]))
        first.update(g[0])
    assert len(done(first)) == 342
    return first, owner


def projections(G, indices, blocks):
    keys = sorted(indices)
    for levels in product(*(range(len(G[j])) for j in keys)):
        p = dict(zip(keys, levels))
        if not any(p.get(i) == x and p.get(j) == y for (i, x), (j, y), _, _ in blocks):
            yield p


def histogram(G, gains, blocks):
    # Polynomials at base 2^32. No carry since every coefficient is
    # bounded by the total number of input selections.
    assert prod(map(len, G)) < 2**32
    core = {j for row in blocks for j, _ in row[:2]}
    permitted = list(projections(G, core, blocks))
    encoded = sum(1 << (32 * sum(len(gains[j][k]) for j, k in p.items())) for p in permitted)
    for j, g in enumerate(gains):
        if j not in core:
            encoded *= sum(1 << (32 * len(a)) for a in g)
    hist = {}
    while encoded:
        encoded, count = divmod(encoded, 2**32)
        hist[342 + len(hist)] = count
    print(
        "tuples, valid, high tail", prod(map(len, G)), sum(hist.values()), sorted(hist.items())[-3:]
    )
    pairs = {frozenset(row) for p in permitted for row in combinations(p.items(), 2)}

    def ok(a, b):
        if a is None or b is None:
            return True
        if a[0] == b[0]:
            return a == b
        return not {a[0], b[0]} <= core or frozenset([a, b]) in pairs

    return hist, ok


def pierce(C, slots, ppm):
    # Full time intervals on each path separately. Each radius includes
    # perturbation, correction, the Lipschitz step and integer floor error.
    assert len(set(slots)) == 5
    leaves = depth = 0
    for c in C:
        rows = [(c[i], speed(c[i])) for i in slots]
        todo = [(0, 1)]
        while todo:
            k, m = todo.pop()
            s = signs([(midpoint(p, k, m), (ppm + 1) * (R // 10**6) + v // m + 3) for p, v in rows])
            if 0 in s:
                assert m < 32768, (slots, ppm, k, m)
                todo.extend((2 * k + d, 2 * m) for d in (-1, 1))
            else:
                assert len(set(s)) == 1, (slots, s)
                leaves += 1
                depth = max(depth, m)
    print("crossing", slots, "ppm, intervals, denominator", ppm, leaves, depth)


def family(F, plan, C, G, blocks):
    first, owner = maps(F, G)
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
                    a[i] != b[i] and all(excludes(c[a[i]], c[b[i]], 0, R // 1000) for c in C)
                    for i in a
                )
        gains.append([sorted(done(first | p) - done(first)) for p in group])
    for v in range(232, 617):
        assert len({owner[i] for i in (adj[v] & F.keys()) - first.keys()}) <= 1
    hist, ok = histogram(G, gains, blocks)
    # Rebuild every edge and triangle at the minimal selection and all
    # one-group extensions. Their label sets are nested within each group.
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
        assert any(a == y and set(t) == set(f) for f, a in copies)
        pierce(C, e + t, 5000 if y == (20, 2) else 0)
    assert all(
        ok((j, len(G[j]) - 1), (k, len(G[k]) - 1)) for j, k in combinations(range(len(G)), 2)
    )
    audit(copies, ok, C)
    return {
        "groups": [dict(variants=g, gains=gs) for g, gs in zip(G, gains)],
        "conflicts": [r[:2] for r in blocks],
        "counts": hist,
    }


def length_interval(p, q):
    # Direct product-to-sum on the Chebyshev coefficients of the squared chord.
    h = [0] * 63
    for a in minus(p, q):
        for i, x in enumerate(a):
            for j, y in enumerate(a):
                h[i + j] += x * y
                h[abs(i - j)] += x * y
    e = sum(map(abs, h[1:]))
    return isqrt(max(0, h[0] - e) // 2), isqrt((h[0] + e) // 2) + 1


def chord(C, i, j):
    low = min(length_interval(c[i], c[j])[0] for c in C)
    return (low - 2 * (R // 10**6) - isqrt(3 * R * R) - 1) // 2


def marked_change(C, base, final, v, ppm):
    assert all(excludes(c[base[v]], c[final[v]], 0, (ppm + 2) * (R // 10**6)) for c in C)


def main():
    H, _, _, _, plan = extend()
    before, F = H[3:5]
    C = paths()
    G = install(H)
    assert 764 in adj[1241] and (326, 864, 1403) in tri
    pierce(C, (before[764], before[1241], F[326], F[864], F[1403]), 10000)
    for v, limit in [(764, 700000), (865, 1700000)]:
        marked_change(C, before, F, v, limit)
    doc = family(F, plan, C, G, cuts)
    prior = json.loads((pack / "explore/catalogue.json").read_text())
    assert json.loads(json.dumps(doc["groups"])) == prior["groups"]
    assert doc["counts"] == {int(k) + 1: v for k, v in prior["counts"].items()}
    assert sum(doc["counts"].values()) == 4423680
    assert doc["counts"][369] == 1


if __name__ == "__main__":
    main()
