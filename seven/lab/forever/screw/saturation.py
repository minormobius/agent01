"""Rigorous local checks for saturation.md, including all speed endpoints."""

from itertools import product

from check import I, Q, one, rat
from credit import factors, kernel_box, rho, tiny
from thin_tips import h, half, pi

# F means a speed at least 256^4 times E's. L means at most 256^-4.
N = 4096
D = rat(1, 256)
SMALL = rat(1, 256**4)


def boxes(tag, width, amax, test):
    stack = [(I(0, amax.hi), I(0, width.hi), 0)]
    leaves = 0
    while stack:
        a, r, d = stack.pop()
        if test(a, r):
            leaves += 1
            continue
        assert d < 60, (tag, a.lo / Q, r.lo / Q, d)
        if a.hi - a.lo > r.hi - r.lo:
            mid = (a.lo + a.hi) // 2
            stack.extend((b, r, d + 1) for b in (I(a.lo, mid), I(mid, a.hi)))
        else:
            mid = (r.lo + r.hi) // 2
            stack.extend((a, b, d + 1) for b in (I(r.lo, mid), I(mid, r.hi)))
    print(tag, leaves, "leaves")


def bound(tag, side, width, amax, goal, angle=None):
    def passes(a, r):
        K = kernel_box(a, r, side, "E", False, ceiling=angle)
        return K.lo > goal.hi

    boxes((tag, side), width, amax, passes)


def cover(tip, side, width, bound):
    def passes(a, r):
        K = kernel_box(a, r, side, tip, False, refine=True)
        return K is None or K.lo > bound.hi

    boxes((tip, side, bound.lo * 1000 // Q), width, one, passes)


def spine():
    assert SMALL.hi < tiny.lo
    cover("E", 1, D, rat(-315, 1000))
    for num, den, goal in [
        (12, 1, 1410),
        (8, 1, 1260),
        (5, 1, 1040),
        (4, 1, 910),
        (3, 1, 715),
        (5, 2, 580),
        (2, 1, 406),
        (1, 1, 0),
    ]:
        cover("W", -1, rat(den, num).root().root(), rat(goal, 1000))
    cover("W", 1, one, rat(-33, 100))
    assert rho.lo * 100 > 33 * Q
    deficit = rat(315, 1000) + rat(2) * rho
    for pair in [1080, 1260, 1316, 1121, 1160]:
        assert (rat(pair, 1000) - deficit - rat(1, 1000)).lo > 0
    light = (
        rat(2)
        - rho
        - rat(33, 100)
        - deficit
        - (rat(2) - rho + rat(33, 100)) * rat(1, 12)
    )
    assert light.lo * 100 > 2 * Q
    assert ((rat(2) - rho - rat(33, 100) - deficit) - rat(20, 100)).lo > 0


def sector():
    d = D
    u = rat(36, 100)
    assert (
        (u - u * u * u * rat(1, 6)) * h * (one - SMALL * SMALL).root()
        - rat(3, 10)
        - SMALL * half
    ).lo > 0
    assert (
        rat(1, 10000) * half * h * (one - SMALL * SMALL).root() - SMALL * rat(3, 2)
    ).lo > 0
    assert (h + SMALL * half - rat(867, 1000)).hi < 0
    assert (rat(3, 10) - SMALL - rat(29, 100) * h).lo > 0
    for sign in [1, -1]:
        bound("wide M", sign, one, half, rat(-97, 100))
        bound("M", sign, one, rat(3, 10), rat(-6, 100))
    bound("L", 1, d, one, rat(-32, 100))
    bound("L-M", 1, d, one, rat(-16, 100), pi * half + rat(36, 100))
    bound("L-L", 1, d, one, rat(-105, 1000), pi * half + rat(1, 10000))
    bound("F", -1, d, one, rat(1445, 1000))
    bound("F-small", -1, d, rat(6, 10), rat(180, 100))
    bound("F-M", -1, d, one, rat(165, 100), pi * half)
    bound("F-L", -1, d, rat(867, 1000), rat(180, 100), pi * half - rat(29, 100))


def patterns():
    # Use only the direction of the six successive rays, with V at both ends.
    def pay(c, neighbors):
        if c == "F":
            return 1800 if "L" in neighbors else (1650 if "M" in neighbors else 1445)
        if c == "M":
            return -60
        return -105 if "L" in neighbors else (-160 if "M" in neighbors else -320)

    words = ["".join(t) for t in product("FLM", repeat=6)]
    for k in range(3, 7):
        result = min(
            sum(pay(c, l + r) for l, c, r in zip("F" + w, w, w[1:] + "F"))
            for w in words
            if w.count("F") == k
        )
        print(k, "fast, lower in thousandths", result)
        assert result >= 4260
    assert 3300 + 2 * 1445 - 2 * 970 >= 4210
    assert 3300 * 2 - 2390 >= 4210
    assert (rat(5).root() - rat(7) + rat(1445 + 4210, 1000) - rat(89, 100)).lo > 0
    gain = rat(5).root() - rat(5) - rat(2) * rho + rat(4210 - 660, 1000)
    assert gain.lo * 1000 > 22 * Q


def neighbor(x):
    if x <= Q // 2:
        return N - 1
    x = I(x, x)
    r = (one - x * x).root() if x.lo < Q else rat(0)
    return min(N - 1, (x * half + h * r).hi * N // Q)


def fast():
    assert Q % N == 0
    tab = []
    low = 10 * Q
    for j in range(N):
        x = I(j * Q // N, (j + 1) * Q // N)
        K = kernel_box(x, I(0, Q // 256), -1, "E", False)
        tab.append(K.lo)
    prefix = []
    for v in tab:
        low = min(low, v)
        prefix.append(low)
    both = min(v + prefix[neighbor(j * Q // N)] for j, v in enumerate(tab))
    print("two fast, lower in millionths", both * 10**6 // Q)
    assert both * 100 > 330 * Q
    return prefix, tab


def one_fast(tables, side):
    tab, full = tables

    def passes(a, r):
        K = kernel_box(a, r, side, "E", False)
        x = a * factors(r.lo, r.hi)[0] if side == 1 else a
        v = tab[neighbor(x.lo)]
        if x.lo * 100 >= 98 * Q:
            y = I(x.lo, x.lo)
            r0 = (one - y * y).root() if x.lo < Q else rat(0)
            v = min(full[(y * half - h * r0).lo * N // Q : neighbor(x.lo) + 1])
        value = v + min(K.lo, 0)
        return value * 100 > -239 * Q

    boxes(("one fast", side), one, one, passes)


def sample():
    # Rebuild the finite S sample. The same theorem allows any sixth ray.
    import json

    from check import here, norm2
    from thin_tips import link
    from two_still import checked_pair

    p, v, *_ = checked_pair(json.loads((here / "two_still.json").read_text()))
    u = [norm2(y).root() for y in v]
    seq, *_ = link(p, v, 6)
    assert (u[0] * SMALL - u[6]).lo > 0
    fast_tips = sorted(i for i in seq if i != 0 and (u[i] * SMALL - u[6]).lo > 0)
    assert fast_tips == [5, 9, 12, 18, 21]
    print("verified in S at E6", fast_tips)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    spine()
    sector()
    patterns()
    table = fast()
    for sign in [-1, 1]:
        one_fast(table, sign)
    sample()
