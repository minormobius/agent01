"""Individual impossibilities on state 2, including the double coincidence at 522."""

from collections import Counter
from itertools import product

from long_straight7 import Q, here, json, make, tower, move, canonical, locate
from long_free import verify
from long_28 import hull, scale_det, sub, add, scale, dot, cross, rat, half

p, core, _ = make(1)
rows, faces, _, rim = tower(8)
_, _, _, order = tower(7)
start = len(p)
end = start + len(order)
fans = {
    v: [start + (j - 1) % len(order), start + j]
    + [t for t in rim if t >= end and rows[t][0] == (v, 0)]
    for j, v in enumerate(order)
}
allowed = {canonical(g) for g in core}


def old(f):
    g = tuple(map(tuple, f))
    assert canonical(g) in allowed
    return g


def corner(L):
    # The proof uses just the first two triangles of the new fan.
    assert L.center == (522, 0) and L.tip == 1368 and L.top == (846, 0)
    assert fans[522] == [1368, 1369, 2216]
    for f in [(522, 323, 199), (522, 199, 847), (199, 847, 523), (522, 846, 323)]:
        old([(t, 0) for t in f])
    P, Z, B, H = [sub(L.point((t, 0)), L.O) for t in (323, 199, 847, 523)]

    # Orient the three coordinate functionals so the basis determinant is positive.
    def coords(y):
        return dot(y, cross(B, Z)), dot(y, cross(Z, P)), dot(y, cross(P, B))

    assert coords(P)[0].lo > 0
    for j, (u, _) in enumerate(L.U):
        if not j and L.apex is not None:
            assert L.apex == (323, 0)  # u=P at this endpoint. It is inadmissible.
            continue
        assert all(a.lo > 0 for a in coords(u))
        assert dot(u, Z).lo > half.hi
    values = [coords(x) for x in L.X]
    assert all(c.lo > 0 for a, b, c in values)
    if any(all(z[j].hi < 0 for z in values) for j in (0, 1)):
        return
    X = hull(L.X)
    assert dot(sub(X, Z), sub(X, Z)).hi * 2000 < Q
    U = hull([u for u, _ in L.U])
    F, G = [sub(v, scale(Z, half)) for v in (P, B)]
    assert dot(U, F).lo * 20 > 13 * Q and dot(U, G).lo * 20 > -Q
    # If x=aP+bB+cZ avoids the two old cones, a,b>0. Unit length
    # then forces x-Z=b*(G+rF-sZ), with r in [0,1/10], s in [0,1/70].
    # Edge x--u pierces ZBH. Divide the three vanishing volumes by b.
    assert scale_det(Z, U, B, H, -1).hi < 0
    assert scale_det(X, U, B, H, -1).hi < 0
    for r, s in product((rat(0), rat(1, 10)), (rat(0), rat(1, 70))):
        D = sub(add(G, scale(F, r)), scale(Z, s))
        for y, w in [(B, H), (U, H), (B, U)]:
            assert dot(cross(D, sub(y, Z)), sub(w, Z)).hi < 0


def star(v, cert, e):
    assert v in (522, 523, 524, 850)
    return check_fan(
        v, cert, e, p, core, rows, faces, fans, order, old, corner if v == 522 else None
    )


def check_fan(
    v,
    cert,
    e,
    p,
    core,
    rows,
    faces,
    fans,
    order,
    old,
    defer=None,
    *,
    reverse=False,
    exempt=None,
    reads=None,
    remote=None,
):
    point = locate(p, move, e)

    def pt(label):
        if reads is not None:
            reads.add(label)
        return point(label)

    assert v not in (order[0], order[-1])
    l, r, *private = fans[v]
    assert rows[l][1] == rows[r][0] == (v, 0)
    fs = [(a, (i, 0), b) for i in (l, r) for a, b in [rows[i]]]
    if reverse:
        l, r = r, l
        private.reverse()
        fans = {v: [l, r, *private]}
    path = [l, *private, r]
    fs += [((v, 0), (t, 0), (w, 0)) for t, w in zip(path, path[1:])]
    assert set(map(canonical, fs)) <= set(map(canonical, faces))
    assert len(fs) + sum(t == v for f in core for t, m in f) == 7
    return verify(
        v,
        pt,
        cert,
        fans=fans,
        rows=rows,
        faces=fs,
        old=old,
        base_faces=core,
        defer=defer,
        remote=remote,
        exempt=exempt,
    )


def run():
    data = json.loads((here / "long_straight8_cuts.json").read_text())
    assert set(map(int, data)) == {522, 523, 524, 850}
    total = Counter()
    powers = {522: 7, 523: 5, 524: 6, 850: 5}
    for name, cert in data.items():
        l, r, c = star(int(name), cert, Q // 10 ** powers[int(name)])
        print(name, l, r, c)
        total.update(c)
        total["products"] += l * r
    assert total["products"] + total["split"] == 212 and total["deferred"] == 20
    print("terminal tests", total["products"] + total["split"], dict(total))


if __name__ == "__main__":
    run()
