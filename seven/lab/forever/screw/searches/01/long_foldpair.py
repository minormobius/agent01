"""A forced intersection two places apart and the classification through six consecutive centers."""

from collections import Counter
from itertools import product
from long_free import (
    I,
    rat,
    one,
    half,
    base_faces,
    faces,
    rows,
    fans,
    verify,
    hull,
    dot,
    cross,
    sub,
    add,
    scale,
    strict,
    scale_det,
    volumes,
    checked,
    here,
)
from long_28 import control
from long_link_replay import inner
from long_joined import load, boundary
import long_capacity65

source = here / "long_rim65.json"
den = 10**10
short = [1, 0, 1]
allowed = {71: [[-1, 137, 175]], 58: [[-1, 114, 118], [-1, 214, 218]]}
tip = {71: 160, 58: 181}


def det(x, y, z):
    return dot(x, cross(y, z))


def fold(v, point, A, B):
    """Check the signs for the two Cramer expansions in long_foldpair.md."""

    assert v in (58, 71)
    C = (v, 0)
    O = point(C)

    def old(q):
        return sub(point((q, 0)), O)

    b, t = map(old, (120, 43) if v == 58 else (109, 37))
    z = old(24)
    T = 181 if v == 58 else 160
    assert fans[v][:2] == ([181, 147] if v == 58 else [198, 160])
    assert rows[T] == ([(92, 0), C] if v == 58 else [C, (92, 0)])
    l, r = [sub(point(q), O) for q in rows[T]]
    m = scale(add(l, r), half)
    g = cross(sub(r, l), sub(z, m))
    # U-z = positive * J
    s = I(0, rat(1, 256).hi)
    J = sub(scale(g, one - s), scale(sub(z, m), s))
    U, W = [hull([a for a, w in h.U]) for h in ((A, B) if v == 58 else (B, A))]
    X = hull(A.X)
    H = add(t, X)

    def pos(*vs):
        assert all(q.lo > 0 for q in vs)

    pos(dot(t, H))
    if v == 58:
        K = cross(t, U)
        pos(dot(J, t), det(J, t, z), det(J, X, z), det(U, b, t), -det(U, X, b))
        pos(det(U, K, H), det(U, cross(t, z), H), -det(U, cross(b, t), H))
    else:
        K = cross(t, z)
        pos(-dot(J, t), -det(J, t, z), -det(J, X, z), det(W, t, z), -det(X, W, z))
        pos(det(U, K, H), det(U, cross(t, U), H), det(U, cross(t, W), H))


def outside(*cells):
    out = []
    for s in (1, -1):
        j = 0
        for a, b in sorted((a, b) for sign, a, b in cells if sign == s):
            assert j <= a < b <= 256
            if j < a:
                out.append([s, j, a])
            j = b
        if j < 256:
            out.append([s, j, 256])
    return out


def wall(p):
    o = p((92, 0))
    a = sub(p((71, 0)), o)
    b = sub(p((58, 0)), o)

    def arc(i, l, h):
        return [u for u, _ in control(p, i, (24, 0), -1, l, h, 8, o)]

    us = arc(160, 137, 175)
    for l, h in [(115, 118), (214, 218)]:
        arr = [
            [-det(u, b, v), det(a, b, v), det(a, u, v), -det(a, u, b)]
            for u, v in product(us, arc(181, l, h))
        ]
        assert strict(sum(arr, []))
    return [add(u, o) for u in us]


def cut(A, p, us):
    b = p((58, 0))
    c = p((71, 0))
    d = p((92, 0))
    tests = [(c, u, d) for u in us]
    new = [(b, add(b, v), add(b, x)) for (v, k), x in product(A.U, A.X)]
    # Test the open segment from 58 to 236 against (71,160,92).
    assert strict(
        [scale_det(*w) for f, g in product(tests, new) for w in volumes(f, g, 3)]
    )


def exclude(data):
    _, point = inner(source, den)
    # Order from 92 through the three new tips to the other rim neighbor,
    # then back along the old link. At 71 this reverses the stored order.
    for v, nb, t, mid in [
        (58, 120, 43, [181, 236, 147]),
        (71, 109, 37, [160, 249, 198]),
    ]:
        link = [92, *mid, nb, t, 24]
        for a, b in zip(link, link[1:] + link[:1]):
            assert any(set(f) == {(a, 0), (b, 0), (v, 0)} for f in faces)
        for a, b in [(nb, t), (t, 24), (24, 92)]:
            assert any(set(f) == {(a, 0), (b, 0), (v, 0)} for f in base_faces)
    stats = Counter()

    def run(v, name, skip, extra=None):
        cert = data[name]
        i = tip[v]
        idx = fans[v][:2].index(i)
        record = cert[0][idx][0]
        assert record[0] == [24, 0] and len(record) == 3
        if name.startswith("near"):
            assert record[2] == [short]
        if name == "pierce":
            assert record[2] == [[-1, 114, 115]]
        l, r, c = verify(v, point, cert, {i: skip}, remote=extra)
        print(name, l, r, dict(c))
        stats.update(c)
        stats["start"] += l * r
        return c

    for v in [58, 71]:
        run(v, str(v), [short, *allowed[v]])
        c = run(v, "near" + str(v), outside(short), lambda A, B: fold(v, point, A, B))
        assert c["remote"] == 3
    # All negative arcs are now necessary. The wall test covers 181 on
    # [115,118] and [214,218]. Test [114,115] with the entire 160 arc.
    assert allowed == {71: [[-1, 137, 175]], 58: [[-1, 114, 118], [-1, 214, 218]]}
    assert short == [1, 0, 1]
    us = wall(point)
    c = run(58, "pierce", outside([-1, 114, 115]), lambda A, B: cut(A, point, us))
    assert c["remote"] == 1
    assert stats["start"] == 224 and stats["split"] == 2042
    print(
        "pair impossible",
        71,
        58,
        "terminal",
        stats["start"] + stats["split"],
        dict(stats),
    )


def windows(centers, width):
    out = set()
    for a in boundary:
        v = a
        for _ in range(width):
            if v not in centers:
                break
            v = boundary[v][0]
        else:
            out.add(a)
    return out


def positive(data):
    old = load("capacity65")
    rim = load("rim65")
    possible = boundary.keys() - set(map(int, old["negative"]))
    assert (
        {71, 92, 58} <= possible and boundary[71] == (92, 0) and boundary[92] == (58, 0)
    )
    assert len(possible) == 75
    assert [boundary[v][0] for v in [109, 71, 92, 58, 120, 121]] == [
        71,
        92,
        58,
        120,
        121,
        77,
    ]
    assert {109, 77}.isdisjoint(possible)
    print("simultaneous bounds", len(rim["extra"]), len(possible) - 1)
    sets = [rim["extra"]] + [s for s, _ in old["positive"]]
    rim.pop("wings")
    prefix = rim["choices"][:143]
    for centers, choices in data["witness"]:
        assert centers == sorted(set(centers)) and set(centers) <= possible
        print("additional strip", centers)
        checked(dict(rim, extra=centers, choices=prefix + choices))
        sets.append(centers)
    for width in range(3, 12):
        found = set.union(*(windows(group, width) for group in sets))
        upper = windows(possible, width)
        if width <= 5:
            upper.remove(71)
        assert found <= upper
        print(
            "width",
            width,
            "realized",
            len(found),
            "excluded",
            89 - len(upper),
            "open",
            sorted(upper - found),
        )
        if width <= 6:
            assert found == upper and len(found) == {3: 58, 4: 52, 5: 46, 6: 44}[width]


def run():
    data = load("foldpair")
    exclude(data)
    long_capacity65.run()
    positive(data)


if __name__ == "__main__":
    run()
