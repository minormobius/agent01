"""Sharp one-private-tip capacity for the five-ring part of long_pair.json."""

from collections import Counter
from itertools import product
from long_rim import (
    proof,
    Q,
    I,
    one,
    half,
    here,
    json,
    realize,
    shifted,
    faces,
    fans,
    rows,
    split,
    strict,
    add,
    sub,
    scale,
    rat,
    cross,
    dot,
    clearance,
)
from long_edge import (
    polynomials,
    bisect,
    find,
    dual,
    locate,
    volumes,
    scale_det,
    base_faces,
    base_rows,
)

retained = {shifted(f, -f[0][1]) for f in base_faces}


def old(f):
    f = tuple(map(tuple, f))
    assert shifted(f, -f[0][1]) in retained
    return f


def edge_arcs(
    point, tip, source, origin, counts, exempt=(), *,
    rows=rows, faces=faces, base_faces=base_faces, old=old,
):
    """Discard the complement of the suggested arcs with signed-volume tests."""
    assert len(source) in (3, 4)
    top, tests, allowed = source[:3]
    depth = 8 if len(source) == 3 else source[3]
    assert type(depth) is int and 8 <= depth <= 24
    # The shared-tip exemptions are always enumerated on the original grid.
    assert not exempt or depth == 8
    top = tuple(top)
    edge = rows[tip]
    assert (edge[0], (tip, 0), edge[1]) in faces
    assert any(
        set(f) == set([*edge, top])
        for f in (shifted(f, -k) for f in base_faces for i, k in f if (i, 0) in edge)
    )
    tests = [(old(f), j) for f, j in tests]
    for f, j in tests:
        assert 0 <= j < 6
        seg, tri = (f, (*edge, None)) if j < 3 else ((*edge, None), f)
        assert not {seg[j % 3], seg[j % 3 - 1]} <= set(tri)
    H = list(polynomials(point, edge, top, tests))
    D = 2**depth
    assert all(s in (1, -1) and 0 <= a < b <= D for s, a, b in allowed)

    def cover(P, lo, hi):
        # An optional list of dyadic cells handled at the OTHER end of
        # a shared tip. Defaults to the empty list for full exclusions.
        if any(s == sign and a <= lo and hi <= b for s, a, b in exempt):
            return
        if any(s == sign and a <= lo and hi <= b for s, a, b in allowed):
            return
        if find(P, lo == 0) is not None:
            counts["strict"] += 1
            return
        if dual(P, lo == 0, tests, edge) is not None:
            counts["dual"] += 1
            return
        assert hi - lo > 1
        A, B = bisect(P)
        mid = (lo + hi) // 2
        cover(A, lo, mid)
        cover(B, mid, hi)

    for sign in (1, -1):
        cover([[(a, b if sign == 1 else -b, c) for a, b, c in row] for row in H], 0, D)
    return [control(point, tip, top, *arc, depth, origin, rows=rows) for arc in allowed]


def control(point, tip, top, sign, lo, hi, depth, origin, *, rows=rows):
    """Homogeneous Bernstein controls on a restricted semicircle."""
    a, b = map(point, rows[tip])
    z = point(top)
    w = sub(add(a, b), z)
    g = cross(sub(b, a), sub(z, scale(add(a, b), half)))
    D = 2**depth

    def at(j, k):
        A = (D - j) * (D - k)
        C = j * k
        B = sign * ((D - j) * k + (D - k) * j)
        assert A + C > 0
        p = add(
            add(scale(z, rat(A, A + C)), scale(w, rat(C, A + C))),
            scale(g, rat(B, A + C)),
        )
        return sub(p, origin), A + C

    return (at(lo, lo), at(lo, hi), at(hi, hi))


def hull(seq):
    return tuple(I(min(z.lo for z in s), max(z.hi for z in s)) for s in zip(*seq))


def bound(A, B):
    """Enclose the two possible private tips, including tangency at r=1."""
    P = [a for a, _ in A]
    R = [b for b, _ in B]
    dots = [dot(u, v) for u, v in product(P, R)]
    lo = 2 * (Q + min(z.lo for z in dots))
    hi = 2 * (Q + max(z.hi for z in dots))
    if hi < Q:
        return []
    assert hi < 4 * Q
    r = I(max(Q, lo), hi)
    sq = (r - one) * (rat(4) - r).inv()
    h = (I(0, I(1, max(1, sq.hi)).root().hi) if sq.lo == 0 else sq.root()) * rat(2)
    u = hull(P)
    w = hull(R)
    m = add(u, w)
    n = scale(cross(u, w), h)
    return [(u, scale(c, r.inv()), w) for c in [sub(m, n), add(m, n)]]


def verify(v, point, edges, certificate):
    left, right, x = fans[v]
    center = (v, 0)
    assert center in rows[left] and center in rows[right]
    assert (center, (left, 0), (x, 0)) in faces and (
        center,
        (x, 0),
        (right, 0),
    ) in faces
    assert set(edges) == {str(left), str(right)}
    O = point(center)
    counts = Counter()
    U, W = [edge_arcs(point, i, edges[str(i)], O, counts) for i in (left, right)]
    labels, tree = certificate
    stream = iter(tree)
    cuts = []
    for k, j, f in labels:
        assert k in (0, 1) and 0 <= j < 6
        cuts.append((k, j, [point(a) for a in old(f)]))

    def box(A, B):
        code = next(stream)
        if code in (-2, -3):
            for child in split(A if code == -2 else B):
                if code == -2:
                    box(child, B)
                else:
                    box(A, child)
            counts["splits"] += 1
            return
        Z = bound(A, B)
        if code == -1:
            assert Z == []
            counts["chord"] += 1
            return
        assert len(Z) == 2
        for triple, index in zip(Z, (code, next(stream))):
            assert 0 <= index < len(cuts)
            k, j, f = cuts[index]
            new = [O, add(O, triple[k]), add(O, triple[k + 1])]
            assert strict([scale_det(*a) for a in volumes(f, new, j)])
        counts["both"] += 1

    for A, B in product(U, W):
        box(A, B)
    assert next(stream, None) is None
    assert len(U) * len(W) + counts["splits"] == counts["chord"] + counts["both"]
    return len(U), len(W), counts


def run():
    original = json.loads((here / "long_pair.json").read_text())
    witness = json.loads((here / "long_28.json").read_text())
    gaps = json.loads((here / "long_28_cells.json").read_text())
    family = {v for v, t in fans.items() if len(t) == 3}
    assert family == set(range(55, 89))
    assert set(map(int, gaps)) == {55, 57, 62, 77, 81, 85}
    assert witness["extra"] == sorted(family - set(map(int, gaps)))
    assert original["grid"] == witness["grid"] == 10**9
    assert original["rings"] == witness["rings"] == 5
    n = len(base_rows) - 1
    assert original["choices"][:n] == witness["choices"][:n]
    pts, block, move, h = realize(witness)
    assert set(
        i
        for i in range(len(base_rows))
        if sum(t == i for f in block for t, k in f) == 7
    ) == set(range(55)) | set(witness["extra"])
    proof.all_pairs(pts, block, move, h)
    clearance(pts, block, move, h, 10**6)
    original.pop("wings")
    original.pop("extra")
    original["choices"] = original["choices"][:n]
    pts, block, move, h = realize(original)
    assert block == base_faces
    total = Counter()
    for label, (den, edges, tree) in gaps.items():
        assert 0 < den <= 500000
        point = locate(pts, move, (Q + den - 1) // den)
        a, b, counts = verify(int(label), point, edges, tree)
        print("excluded", label, "at 1 /", den, "arcs", a, b, dict(counts))
        total.update(counts)
    print("28 possible together, 6 excluded even individually", dict(total))


if __name__ == "__main__":
    run()
