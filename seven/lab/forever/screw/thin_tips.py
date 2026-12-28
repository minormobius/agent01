"""Integer interval verification of low first-ring balances, Python 3.10+."""

import json
from itertools import combinations

from check import (
    I,
    Q,
    choose,
    cross,
    dot,
    here,
    norm2,
    one,
    rat,
    scale,
    separate,
    sub,
    two,
)

zero = rat(0)
half = rat(1, 2)
h = rat(3).root() * half
grid = 10**15
faces = [(0, 1, 2)]
for i in range(3):
    j = (i + 2) % 3
    w = (5, 3, 4)[i]
    e = 6 + i
    a = 9 + i
    b = 12 + i
    x = 21 + i
    y = 18 + i
    z = 15 + i
    other = (5, 3, 4)[(i + 1) % 3]
    faces.extend(
        [
            (i, j, w),
            (i, w, e),
            (i, e, other),
            (e, other, a),
            (e, a, x),
            (e, x, y),
            (e, y, b),
            (e, b, w),
            (w, b, z),
            (w, z, 9 + j),
        ]
    )


# Orient the triangles from the central triangle.
def oriented_faces():
    left = faces[1:]
    out = [faces[0]]
    directed = {(0, 1), (1, 2), (2, 0)}
    while left:
        t = next(t for t in left if any(len(set(t) & set(f)) == 2 for f in out))
        left.remove(t)
        if any(p in directed for p in zip(t, t[1:] + t[:1])):
            t = t[::-1]
        for pair in zip(t, t[1:] + t[:1]):
            assert pair not in directed
            directed.add(pair)
        out.append(t)
    return out


T = oriented_faces()
parents = [sorted({a for t in T if v in t for a in t if a < v}) for v in range(24)]
assert sum(map(len, parents)) == 54


def triples(t):
    return tuple(rat(a, grid) for a in t)


def positions(s):
    p = [(zero, zero, zero), (one, zero, zero), (half, h, zero)]
    for a in range(3, 24):
        p.append(choose([p[j] for j in parents[a]], s["points"][a - 3], grid))
    return p


def reciprocal(a):
    return -(-a).inv() if a.hi < 0 else a.inv()


def flex(p, seed, vertical):
    # Restore all edge equations, retaining the free normal components.
    guess = list(map(triples, seed))
    t, u = guess[0][:2]
    omega = guess[1][1] - u
    if vertical:
        t = u = omega = zero
    v = [
        (t - omega * y, u + omega * x, guess[j][2]) for j, (x, y, z) in enumerate(p[:3])
    ]
    for i in range(3, 24):
        v.append(solve_at(p, v, i, parents[i], guess[i]))
    return v


def solve_at(p, v, i, old, hint):
    rows = [sub(p[i], p[j]) for j in old]
    rhs = [dot(r, v[j]) for r, j in zip(rows, old)]
    if len(rows) == 2:
        rows.append(cross(*rows))
        rhs.append(dot(rows[2], hint))
    a, b, c = rows
    dual = [cross(b, c), cross(c, a), cross(a, b)]
    det = dot(a, dual[0])
    return scale(
        tuple(sum((rhs[j] * dual[j][k] for j in range(3)), zero) for k in range(3)),
        reciprocal(det),
    )


def motion(p, v):
    for i, prev in enumerate(parents):
        for j in prev:
            e = sub(p[i], p[j])
            for r in [norm2(e) - one, dot(e, sub(v[i], v[j]))]:
                assert -(10**60) < r.lo <= 0 <= r.hi < 10**60
    out = []
    for f in T:
        a, b, c = (p[j] for j in f)
        n = cross(sub(b, a), sub(c, a))
        for j in f:
            out.append(dot(n, v[j]).lo)
    m = min(out)
    assert m > 0, m / Q
    return m / Q


def mid(x):
    return tuple(a.grid() for a in x)


def ordered(p, v, f, g, sh):
    # In the shared-edge case eliminate the component along that edge.
    o = sh[0]
    rows = (
        [sub(p[o], p[j]) for j in f if j not in sh]
        + [sub(p[j], p[o]) for j in g if j not in sh]
        + [v[j] for j in sh]
    )
    if len(sh) == 2:
        edge = sub(p[sh[1]], p[o])
        rows = [cross(edge, r) for r in rows]
        # rows now lie in the plane orthogonal to the edge
        hints = [mid(r) for r in rows]
        directions = (cross(mid(edge), sub(a, b)) for a, b in combinations(hints, 2))
    else:
        hints = [mid(r) for r in rows]
        directions = (cross(sub(a, c), sub(b, c)) for a, b, c in combinations(hints, 3))
    for n in directions:
        vals = [dot(n, r) for r in hints]
        if max(vals) < 0:
            n = scale(n, -1)
        elif min(vals) <= 0:
            continue
        if min(dot(tuple(map(rat, n)), r).lo for r in rows) > 0:
            return True
    return False


def test_pairs(p, v):
    pts = list(map(mid, p))
    count = [0, 0, 0]
    for f, g in combinations(T, 2):
        sh = sorted(set(f) & set(g))
        count[len(sh)] += 1
        if not sh:
            assert separate([pts[j] for j in f], [pts[j] for j in g])
        else:
            for a, b in ((f, g), (g, f)):
                assert ordered(p, v, a, b, sh), (a, b, sh)
    assert count == [321, 105, 39], count


def power(x, n):
    y = one
    for _ in range(n):
        y = y * x
    return y


def pow12(x):
    # floor of Q times x^(1/12) at the lower endpoint
    def down(t):
        assert t > 0
        m = t * Q**11
        a = 1 << ((m.bit_length() + 11) // 12)
        while True:
            b = (11 * a + m // a**11) // 12
            if b >= a:
                break
            a = b
        assert a**12 <= m < (a + 1) ** 12
        return a

    return I(down(x.lo), down(x.hi) + 1)


def arctan(t):
    # Repeated half angles, followed by an alternating series.
    for _ in range(10):
        t = t * (one + (one + t * t).root()).inv()
    assert max(-t.lo, t.hi) * 256 < Q
    s = zero
    # Omitted term <= (1/256)^41/41 < 10^-99.
    for j in reversed(range(20)):
        s = rat(1, 2 * j + 1) - t * t * s
    return rat(1024) * (t * s + I(-(10**21), 10**21))


pi = rat(4) * arctan(one)


def angle(y, x):
    # atan2(y,x) away from the negative real axis.
    return two * arctan(y * ((x * x + y * y).root() + x).inv())


def low(x, y):
    return I(min(x.lo, y.lo), min(x.hi, y.hi))


def tanh2(x):
    return one - two * (x + one).inv()


def sech(x):
    return two * x * (x * x + one).inv()


def absval(x):
    return I(max(0, x.lo, -x.hi), max(-x.lo, x.hi))


def kernel(t, theta, g):
    # pc.py::K specialized to corner_box.rule, coefficients in 1/10000.
    m = low(g, one)
    a = absval(t) * m.inv()
    z = absval(t) * g.root().inv()
    assert z.lo > 0
    w = pow12(z)
    p = one + rat(1, 10000) * (
        rat(9182) * tanh2(g)
        - rat(482) * tanh2(g * g)
        + rat(313) * tanh2(power(g, 6))
        + a * (rat(4732) * tanh2(g.root()) - rat(643) * tanh2(g * g))
        - rat(4292) * a * a * tanh2(power(g, 6))
    )
    q = rat(1 if t.lo > 0 else -1, 10000) * (
        -rat(10686) * (power(w, 19))
        + rat(1436) * (power(z, 4))
        + rat(1648) * a
        + rat(520) * a * a * a
        - (
            rat(14783) * sech(g) * a
            + (rat(11094) + rat(4933) * sech(g.root().root())) * a * a
        )
        * pi.inv()
    )
    return p + theta * q


def cycle(i):
    succ = {}
    for tri in T:
        if i in tri:
            j = tri.index(i)
            succ[tri[(j + 1) % 3]] = tri[(j + 2) % 3]
    seq = [min(succ)]
    while succ[seq[-1]] != seq[0]:
        assert succ[seq[-1]] not in seq
        seq.append(succ[seq[-1]])
    assert len(succ) == len(seq) == (5 if i < 3 else 7)
    return seq


def link(p, v, i):
    seq = cycle(i)
    speed = norm2(v[i]).root()
    d = scale(v[i], speed.inv())
    rays = [sub(p[j], p[i]) for j in seq]
    t = [dot(r, d) for r in rays]
    hts = [dot(d, cross(a, b)) for a, b in zip(rays, rays[1:] + rays[:1])]
    turn = sum(
        (angle(hts[k], half - t[k] * t[(k + 1) % len(seq)]) for k in range(len(seq))),
        zero,
    )
    assert (
        (turn - two * pi).lo <= 0 <= (turn - two * pi).hi
        and turn.lo > 6 * Q
        and turn.hi < 7 * Q
    )
    return seq, speed, rays, t, hts


def row(p, v, i, *, mixed=None):
    seq, speed, rays, t, hts = link(p, v, i)
    count = 0
    lower = raw = saturated = rat(5).root() - rat(7)
    for k, j in enumerate(seq):
        g = norm2(v[j]).root() * speed.inv()
        special = None
        if i < 3 and j < 3:
            val = one
            copies = 2
        else:
            theta = angle(t[k - 1] - half * t[k], hts[k - 1]) + angle(
                t[(k + 1) % len(seq)] - half * t[k], hts[k]
            )
            copies = 1
            special = mixed(i, j, rays[k], theta) if mixed else None
            if special is None:
                val = kernel(t[k], theta, g)
        if special is not None:
            val, term = special
        else:
            term = val * low(one, g).root().root()
        count += copies
        lower = lower + rat(copies) * low(term, val)
        raw = raw + rat(copies) * term
        saturated = saturated + rat(copies) * val
    assert count == 7
    return lower, raw, saturated


def signed(p, v):
    bal = [row(p, v, i) for i in range(9)]

    def total(i):
        val = bal[i][0]
        for j in cycle(i):
            if j >= 3:
                b = bal[j][0]
                assert b.lo > 0
                g = norm2(v[j]).root() * norm2(v[i]).root().inv()
                val = val + b * low(g, one).root().root() * (half if j < 6 else one)
        return val

    return bal, [total(i) for i in range(3)]


def checked(name, s):
    p = positions(s)
    v = flex(p, s["rates"], "vertical" not in s)
    # The strip construction uses a lift with vertical central velocities.
    lift = v if "vertical" not in s else flex(p, s["vertical"], True)
    assert all(t.lo == t.hi == 0 for u in lift[:3] for t in u[:2])
    for field in [v] if lift is v else [v, lift]:
        motion(p, field)
        test_pairs(p, field)
    bal, combined = signed(p, v)
    assert min(a.lo for a in combined) * 10 > 34 * Q

    # Truncate downwards only after checking that both ends agree.
    def digits(x):
        t = x.lo * 10**6 // Q
        assert x.hi * 10**6 < (t + 1) * Q
        return t

    print(name, "joint scores in millionths:", [digits(x) for x in combined])
    targets = [3, 4, 5] if name == "A" else [s["tip"]]
    limits = {
        "A": (810000, 976000),
        "E": (900000, 1610000),
        "W": (103000, 213000),
        "X": (129000, 316000),
    }
    lb, ub = limits[name]
    for j in targets:
        lower, raw, saturated = bal[j]
        upper = raw + saturated - lower
        assert 0 < lower.lo and lower.hi * 10**6 < lb * Q
        assert upper.hi * 10**6 < ub * Q
        print(
            "  tip",
            j,
            "lower, raw, saturated, upper:",
            [digits(u) for u in (lower, raw, saturated, upper)],
        )
    if name == "E":
        assert bal[1][0].hi * 10 < -6 * Q and bal[7][1].hi * 10 < 9 * Q
    return p, v, lift, bal, combined


def main():
    data = json.loads((here / "thin_tips.json").read_text())
    assert {k: s["tip"] for k, s in data.items()} == {"W": 3, "A": 4, "E": 7, "X": 6}
    assert [k for k, s in data.items() if "vertical" in s] == ["X"]
    for name, s in data.items():
        checked(name, s)
    print("Passed all four templates, five motions, and the signed bounds.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    main()
