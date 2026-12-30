"""An exact sixth-band triangle across every old rim edge. Standard library only."""

from collections import Counter
from functools import lru_cache
from itertools import product
from long_five import here, proof, realize, clearance, ball, json, shifted
from long_search import ids, faces, rows, fans, boundary, start, middle
from long_arcs import dets

I, Q, rat = proof.I, proof.Q, proof.rat
one = proof.one
add, sub, cross, dot, scale, norm2 = (
    proof.add,
    proof.sub,
    proof.cross,
    proof.dot,
    proof.scale,
    proof.norm2,
)
half = rat(1, 2)


def construct(data):
    selected = set(data["extra"])
    assert data["rings"] == 5 and data["grid"] == 10**9
    pts, block, move, h = realize(data)
    active = ids(selected)
    X = dict(zip(active, pts, strict=True))
    wings = {int(i): guide for i, guide in data["wings"].items()}
    assert set(wings) == set(range(start, middle)) - set(active)
    for i, guide in wings.items():
        ns = [move(X[t], k) for t, k in rows[i]]
        assert len(ns) == 2
        X[i] = proof.choose(ns, guide, data["grid"])
        for a in ns:
            err = norm2(sub(a, X[i]))
            assert err.lo <= Q <= err.hi
    full = [f for f in faces if all(i in X for i, k in f)]
    # Check both the attachment and that no additional faces were silently inferred.
    original = {tuple((active[i], k) for i, k in f) for f in block}
    required = set()
    for i in range(start, middle):
        a, b = rows[i]
        assert a[1] == 0 and boundary[a[0]] == b
        f = (a, (i, 0), b)
        assert f in full
        if i in wings:
            required.add(f)
    assert set(full) == original | required and original.isdisjoint(required)
    degree = Counter(i for f in full for i, k in f)
    assert max(degree.values()) == 7
    assert {i for i in X if degree[i] == 7} == set(range(min(boundary))) | selected
    return X, full, move, h


def geometry(data, grid):
    X, full, move, h = construct(data)
    dense = {v: i for i, v in enumerate(X)}
    block = [tuple((dense[v], k) for v, k in f) for f in full]
    assert ball(block, 5) == ([1, 7, 21, 56, 147, 385], 1463, 847)
    print("extended orbits", len(X), 2 + sum(len(rows[v]) for v in X), len(full))
    print(
        "complete stars",
        min(boundary) + len(data["extra"]),
        "rim edges covered",
        len(boundary),
    )
    proof.all_pairs(list(X.values()), block, move, h)
    clearance(list(X.values()), block, move, h, grid)
    return X, full, move


def charts(u):
    # The control points are spokes. Weights are positive on each quarter circle.
    e = cross(u, (rat(0), rat(0), one))
    e = scale(e, half * rat(3).root() * norm2(e).root().inv())
    f = cross(u, e)
    c = scale(u, half)
    for l, r in [(scale(f, rat(-1)), e), (e, f)]:
        for sign in (-1, 1):
            yield tuple(
                (add(c, scale(w, rat(sign))), weight)
                for w, weight in zip((l, add(l, r), r), (1, 1, 2))
            )


def split(A):
    # de Casteljau in homogeneous coordinates, with weights rescaled by four
    def twice(a):
        return (a[0], 2 * a[1])

    def avg(a, b):
        w = a[1] + b[1]
        return add(scale(a[0], rat(a[1], w)), scale(b[0], rat(b[1], w))), w

    a, b, c = A
    p, q = avg(a, b), avg(b, c)
    m = avg(p, q)
    return (twice(twice(a)), twice(p), m), (m, twice(q), twice(twice(c)))


def strict(vals):
    return all(z.lo > 0 for z in vals) or all(z.hi < 0 for z in vals)


def check_gap(v, cert, point, retained):
    t, w, *private = fans[v]
    O = point(v, 0)
    u, b = [sub(point(i, 0), O) for i in (t, w)]
    path = [t, *private, w]
    for i, j in zip(path, path[1:]):
        assert ((v, 0), (i, 0), (j, 0)) in faces
    counts = Counter()

    def cut(label):
        k, code, f = label
        assert 0 <= k < len(path) - 1 and 0 <= code < 6
        f = tuple(map(tuple, f))
        assert shifted(f, -f[0][1]) in retained
        old = [point(*z) for z in f]

        def test(*spokes):
            rays = (u, *spokes, b)
            new = [O, add(O, rays[k]), add(O, rays[k + 1])]
            return dets(old, new, code)

        return test

    if len(private) == 1:
        if not cert:
            assert norm2(sub(u, b)).lo > 3 * Q
            counts["chord"] += 1
            return counts
        # Given unit u and b the new spoke has scalar product 1/2 with both.
        s = add(u, b)
        r = norm2(s)
        n = cross(u, b)
        mid = scale(s, r.inv())
        arm = scale(n, ((one - r.inv()) * norm2(n).inv()).root())
        assert len(cert) == 2
        for vec, wit in zip((sub(mid, arm), add(mid, arm)), cert):
            assert strict(cut(wit)(vec))
            counts["sign"] += 1
        return counts
    assert len(private) == 2
    labels, tree = cert
    cuts = list(map(cut, labels))
    stream = iter(tree)

    def box(A, B):
        code = next(stream)
        if code == -2:
            counts["split"] += 1
            for L, R in product(split(A), split(B)):
                box(L, R)
        elif code == -1:
            assert strict([dot(p, q) - half for (p, _), (q, _) in product(A, B)])
            counts["distance"] += 1
        else:
            assert 0 <= code < len(cuts)
            # A single sign is required across all nine control pairs.
            assert strict(
                [z for (p, _), (q, _) in product(A, B) for z in cuts[code](p, q)]
            )
            counts["piercing"] += 1

    for A, B in product(charts(u), charts(b)):
        box(A, B)
    assert next(stream, None) is None
    assert counts["distance"] + counts["piercing"] == 16 + 3 * counts["split"]
    return counts


def classify(data, X, full, move, den, cells):
    remaining = boundary.keys() - set(data["extra"])
    assert set(map(int, cells)) == remaining
    eps = (Q + den - 1) // den if den else 0

    @lru_cache(None)
    def point(i, k):
        return tuple(I(a.lo - eps, a.hi + eps) for a in move(X[i], k))

    retained = {shifted(f, -f[0][1]) for f in full}
    total = Counter()
    for v in sorted(remaining):
        assert all(t not in X for t in fans[v][2:])
        counts = check_gap(v, cells[str(v)], point, retained)
        print(v, dict(counts))
        total.update(counts)
    print("excluded", len(remaining), "totals", dict(total))
    return total


def replay(name, expected):
    data = json.loads((here / f"long_{name}.json").read_text())
    assert data["extra"] == sorted(expected)
    X, full, move = geometry(data, 50000)
    cells = json.loads((here / f"long_{name}_cells.json").read_text())
    classify(data, X, full, move, 10**7, cells)
    choices = dict(zip(ids(data["extra"])[1:], data["choices"], strict=True))
    return X, full, move, cells, choices


if __name__ == "__main__":
    old = set(json.loads((here / "long_shift.json").read_text())["extra"])
    assert len(old) == 62 and old.isdisjoint({65, 137})
    X, full, _, cells, choices = replay("rim", old)
    Y, enlarged, move, _, revised = replay("pair", old | {65, 137})
    assert set(full) < set(enlarged)
    for i, choice in choices.items():
        if isinstance(choice, int):
            assert revised[i] == choice
    for i in X:
        d2 = norm2(sub(X[i], Y[i]))
        if i in (226, 188):
            lower = 103375 if i == 226 else 90104
            assert lower * Q < d2.root().lo * 100000
            assert d2.root().hi * 100000 < (lower + 1) * Q
        else:
            assert d2.hi * 10**6 < 87**2 * Q
    # Negative controls. Remove the new private tips. The old exclusions
    # must fail on the refitted points, since the removed tips actually fit.
    retained = {shifted(f, -f[0][1]) for f in full}
    for v in (65, 137):
        try:
            check_gap(v, cells[str(v)], lambda i, k: move(Y[i], k), retained)
        except AssertionError:
            print("old obstruction fails as expected at", v)
            continue
        raise AssertionError("excluded a known completion")
