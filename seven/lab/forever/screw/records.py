"""Integer interval bounds on the two shared heights in records.md."""

from check import I, Q, add, cross, one, rat, scale

half, h = rat(1, 2), rat(3, 4).root()
minimum, total = rat(15, 100), rat(96, 100)


def trig(x):
    def end(t):
        a = I(t, t)
        inv = (one + a * a).inv()
        return (one - a * a) * inv, (a + a) * inv

    c, s = end(x.lo)
    d, t = end(x.hi)
    return I(d.lo, c.hi), I(s.lo, t.hi)


def test(u, v):
    c, s = trig(u)
    d, r = trig(v)
    w = (half, h * c, h * s)
    t = (rat(1, 4) - rat(3, 4) * d, -half * h * (one + d), h * r)
    if min(w[2].lo, t[2].lo) > minimum.hi and (w[2] + t[2]).lo > total.hi:
        return 1
    z = rat(1, 8) - rat(3, 8) * (c + d + c * d) + rat(3, 4) * s * r
    lo, hi = max(z.lo, rat(-488, 1000).lo), min(z.hi, rat(7, 8).hi)
    if lo > hi:
        return 2
    z = I(lo, hi)
    factor = ((z + half) * (one - z).inv()).root()
    # The denominator 1+z is positive and immaterial for the signs.
    e = add(scale(add(w, t), half), scale(cross(w, t), -factor))
    if min(cross(w, e)[2].hi, cross(e, t)[2].hi) < 0:
        return 2
    return 0


def cover():
    stack = [(I(0, Q), I(0, Q), 0)]
    counts = [0, 0, 0]
    depth = 0
    while stack:
        u, v, d = stack.pop()
        depth = max(depth, d)
        result = test(u, v)
        counts[result] += 1
        if result:
            continue
        assert d < 44, (u.lo / Q, v.lo / Q)
        a = (u, v)[d % 2]
        mid = (a.lo + a.hi) // 2
        for x in I(a.lo, mid), I(mid, a.hi):
            stack.append((u, x, d + 1) if d % 2 else (x, v, d + 1))
    assert counts[0] + 1 == sum(counts[1:])
    print(*counts, "splits, passed, excluded. Maximum depth", depth)


def constants():
    assert (rat(1, 8) - rat(6).root() * rat(1, 4)).lo > rat(-488, 1000).hi
    k = rat(2, 3).root()
    p = rat(1, 50)
    normal = (one - p * p).root()
    assert (k * normal - rat(1, 3).root() * p).lo > rat(804, 1000).hi
    assert (minimum * normal - p).lo > rat(129, 1000).hi
    assert (total * normal - p - p).lo > rat(919, 1000).hi
    print("One-percent comparison bounds pass.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    constants()
    cover()
