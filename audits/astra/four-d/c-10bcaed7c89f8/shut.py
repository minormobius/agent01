"""Independent closed-cell tests for the shut crease and all four C cuts."""

from itertools import combinations, product
from vec import (
    R,
    cell,
    frame,
    a,
    b,
    k,
    h,
    zero,
    add,
    sub,
    dot,
    cross,
    mul,
    common,
    turn,
    det,
    link,
    tri_normal,
    old,
    ext,
    ring,
)
from planes import separate


def sqrt_feasible(q):
    assert not q < 0
    return q.sqrt() if q > 0 else R(0).union(q.upper().sqrt())


def tips(x, y, slack):
    # slack = x.y + 1/2, possibly crossing zero. Enclose both branches.
    z = slack - R(".5")
    assert z < 1 and z > -1
    base = mul(add(x, y), 1 / (2 + 2 * z))
    radius = sqrt_feasible(slack) / ((1 - z).sqrt() * (1 + z))
    return [add(base, mul(cross(x, y), s * radius)) for s in (-1, 1)]


def eliminates(ns):
    # Four constraints with no surviving intersection ray. Strict witnesses
    # of both signs for each pair also guarantee full rank.
    for i, j in combinations(range(4), 2):
        p = cross(ns[i], ns[j])
        z = [dot(p, ns[t]) for t in range(4) if t not in (i, j)]
        if not (any(u > 0 for u in z) and any(u < 0 for u in z)):
            return False
    return True


def cone(r, u):
    o, c, e, n = frame(R(".83"), r)
    x = sub(a, b)
    slack = (r + 2 * h * c[2] * u + u * u) / (1 + u * u)
    if slack < 0:
        return True
    ell = sub(mul(add(e, mul(n, 2 * u)), 1 / (1 + u * u)), b)
    M = cross(ell, sub(c, b))
    return all(
        any(eliminates(q) for q in combinations([cross(o, a), k, n, cross(x, G), M], 4))
        for G in tips(x, ell, slack)
    )


def certify(key, X, f, g, rows):
    # Work directly in the annihilator of the common simplex. For an
    # edge e write axis=e x w. Then w.(v x e) = axis.v and |axis| <= |w|.
    share = set(f) & set(g)
    if len(share) == 3:
        n = tri_normal(X, f)
        return any(all(s * dot(n, v) > h * d for v, d in rows) for s in (-1, 1))
    if not share:
        rows = rows + [(sub(X[y], X[x]), 0) for x, y in product(f, g)]
    else:
        p = min(share)
        rows = (
            rows
            + [(sub(X[y], X[p]), 0) for y in g if y not in share]
            + [(sub(X[p], X[x]), 0) for x in f if x not in share]
        )
        if len(share) == 2:
            edge = sub(X[max(share)], X[p])
            rows = [(cross(v, edge), d) for v, d in rows]
    return separate(key, rows)


base = "UOA UAB UBC UCS USZ UZP UPO AGB BGF BFC AOR ART ATJ AJG C1S C21 C32".split()
drift = tuple(map(R, (".3", "1", ".41")))


def geometry(r, w):
    o, c, e, n = frame(w, r)
    assert dot(cross(o, a), n) < 0
    for sign in (-1, 1):
        arc = [o, a, b, c, common(c, o, sign)]
        for j, m in combinations([cross(x, y) for x, y in ring(arc)], 2):
            assert any(abs(z) > 0 for z in cross(j, m))
    p = sub(mul(o, R(".5")), cross(o, a))
    s = turn(c, b, -20)
    z = common(s, p, -1)
    fan = [o, a, b, c, s, z, p]
    v = add(e, mul(n, R(".3")))
    assert all(det(x, y, v) > R(".1") for x, y in ring(fan))
    assert all(det(o, y, v) * (1 if j <= 2 else -1) > 0 for j, y in enumerate(fan[1:], 1))
    G = turn(sub(a, b), mul(b, -1), ".5")
    X = dict(
        U=zero, A=a, B=b, O=o, C=c, P=p, S=s, Z=z, G=add(b, G), F=add(b, common(G, sub(c, b), 1))
    )
    link(X, "AOUBGRTJ", "3.5", ".7", -1)
    seq = "US123"
    for i, u in enumerate([-4, -5, "-.75"]):
        m1, m2, target = seq[i : i + 3]
        X[target] = add(c, turn(sub(X[m2], c), sub(X[m1], c), u))
    speeds = {m: cross(add(sub(b, c), sub(s, c)), sub(X[m], c)) for m in "S12"}
    speeds.update(U=mul(n, -1), C=mul(n, -1))
    return X, speeds


def jobs():
    for f, g in product(base, repeat=2):
        yield ("stack", f, g), f, g, None
    for j, miss in enumerate(ext[4:]):
        # D-side chain runs U S 1 2, S-side chain runs S 1 2 3.
        values = "S12"[:j] + "321"[j:]
        replace = dict(zip("DEILV", "UC" + values, strict=True))

        def name(i):
            return replace.get(i, i)

        shift = "DE" + "ILV"[:j]
        pairs = [(q, "".join(map(name, q))) for q in old + ext if q != miss]
        assert len(pairs) == 19 and all(set(f) in list(map(set, base)) for _, f in pairs)
        for (aa, f), (bb, g) in combinations(pairs, 2):
            split = [
                (name(x), int(y in shift) - int(x in shift))
                for x, y in product(aa, bb)
                if name(x) == name(y) and x != y
            ]
            if split:
                assert all(t != 0 for _, t in split)
                yield (miss, aa, bb), f, g, split


def cover(todo=None, i=0, n=1, j=0, m=1):
    r = cell("-.4", "-.365", i, n)
    upper = todo is None
    w = cell(0, 1, j, m) if upper else cell(".83", ".87", j, m)
    try:
        if upper:
            if cone(r, w):
                return 1
        else:
            X, sp = geometry(r, w)
            pending = []
            for key, f, g, lst in todo:
                rows = [(drift, R(".005"))] if lst is None else [(mul(sp[u], z), 0) for u, z in lst]
                if not certify(key, X, f, g, rows):
                    pending.append((key, f, g, lst))
            todo = pending
            if not todo:
                return 1
    except AssertionError:
        if n * m >= 2**21:
            raise
    assert n * m < 2**21, (r, w, todo and todo[:2])
    if r.rad() > w.rad():
        return sum(cover(todo, 2 * i + q, 2 * n, j, m) for q in range(2))
    return sum(cover(todo, i, n, 2 * j + q, 2 * m) for q in range(2))


if __name__ == "__main__":
    print("Cone over feasible r,u including merged tips, cells", cover(), flush=True)
    todo = list(jobs())
    print(
        "Tests for translations, then split contacts by cut CDI CIL CLV CVS",
        *[sum(key[0] == name for key, *_ in todo) for name in ["stack"] + ext[4:]],
        flush=True,
    )
    print("Shut links, linear packing and C deletions, cells", cover(todo))
