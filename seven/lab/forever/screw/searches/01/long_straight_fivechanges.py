"""A supporting inequality at the near-coincidence of 386 and 115."""

import long_straight_left386 as previous
from long_straight_left386 import MASK, FREE, retained, crossing, tests
from long_straight_paths import Q, I, rat, sub, add, scale, dot, cross, ray, edges
from long_straight_fiveofsix import root

# All coefficients are in millionths. The old-edge multipliers apply
# to (squared distance - 1)/2, unlike the multiplier on 233--386.
WEIGHTS = {
    (69, 109): 1481656, (69, 110): -1988451, (109, 110): 1851785,
    (109, 115): 720697, (109, 234): -31111, (114, 376): -485645,
    (114, 427): -1131862, (115, 234): -29357, (115, 590): -206343,
    (234, 590): -121091, (376, 427): 1437621,
}
FIXED = {69, 109, 110, 114, 115, 234, 376, 427, 590, 591, 235}
ROWS = [[386, 617, 115, 235, 591], [376, 427, 233, 386, 617],
        [233, 617, 115, 590, 591]]


def band(a, b):
    assert Q % 1000 == 0
    return I(a*Q//1000, b*Q//1000)


X, T = band(552, 553), band(-615, -606)
NEG, POS = band(-3, 0), band(0, 4)


def recover(p):
    o = p[109]
    u, b = (sub(p[i], o) for i in (234, 115))
    assert Q % 100000 == 0
    for i in range(55200, 55300):
        x = ray(p, [109, 110, 69], [-1, 1, i*Q//100000, (i+1)*Q//100000])
        c = sub(root(o, add(o, x), p[234], 1), o)
        cosine = dot(sub(b, scale(u, rat(1, 2))), c)
        assert cosine.lo > 0
        v = dot(cross(u, b), c)*(rat(3, 4)+cosine).inv()
        assert NEG.lo <= v.lo and v.hi <= POS.hi


def det(a, b, c):
    return dot(a, cross(b, c))


def positions(p, x, v, t, constant=rat):
    """Independent smooth extension. L is (386 - 115)/v even at the limit."""
    one, two, half = constant(1), constant(2), constant(1, 2)

    def negative(o, i, j, z):
        a, b = sub(i, o), sub(j, o)
        r = scale(a, half)
        s = add(scale(sub(b, r), one-z*z), scale(cross(a, b), two*z))
        return sub(add(o, r), scale(s, (one+z*z).inv()))

    o = p[109]
    u = negative(o, p[110], p[69], x)
    a, b = sub(p[234], o), sub(p[115], o)
    ell = scale(add(scale(sub(a, scale(b, two)), v), scale(cross(a, b), two)),
                (one+v*v).inv())
    c = add(p[115], scale(ell, v))
    return u, c, negative(u, c, o, t), ell


def signs(p, x, v, t, negative):
    u, c, a, ell = positions(p, x, v, t)
    if negative:
        # Row 1. In its first, third and fifth determinants divide
        # by -v, positive since at zero 386 would coincide with 115.
        b, d, e = p[115], p[235], p[591]
        return [-det(sub(d, b), sub(e, b), tuple(-z for z in ell)),
                -det(sub(d, b), sub(a, b), sub(e, b)),
                det(sub(a, c), ell, sub(d, c)),
                det(sub(a, c), sub(d, c), sub(e, c)),
                det(sub(a, c), sub(e, c), ell)]
    # Rows 2 and 3, withholding respectively the fourth and third
    # determinants F and G. A positive missing sign forces a piercing.
    i, j, b, d, e = (p[k] for k in (376, 427, 115, 590, 591))
    return [-det(sub(c, u), sub(a, u), sub(i, u)),
            -det(sub(c, u), sub(j, u), sub(a, u)),
            det(sub(j, i), sub(u, i), sub(c, i)),
            det(sub(j, i), sub(a, i), sub(u, i)),
            -det(sub(d, b), sub(e, b), sub(u, b)),
            -det(sub(d, b), sub(a, b), sub(e, b)),
            det(sub(a, u), sub(d, u), sub(e, u)),
            det(sub(a, u), sub(e, u), sub(b, u))]


class Node:
    """Value interval, point evaluation, and reverse interval derivatives."""
    tape = []

    def __init__(self, value, point, *parents):
        self.value, self.point, self.parents = value, point, parents
        self.adjoint = rat(0)
        self.tape.append(self)

    def __add__(a, b):
        return Node(a.value+b.value, a.point+b.point, (a, rat(1)), (b, rat(1)))

    def __sub__(a, b):
        return Node(a.value-b.value, a.point-b.point, (a, rat(1)), (b, rat(-1)))

    def __mul__(a, b):
        return Node(a.value*b.value, a.point*b.point, (a, b.value), (b, a.value))

    def inv(a):
        r = a.value.inv()
        return Node(r, a.point.inv(), (a, -(r*r)))


def bound(p, x, v, t, weights=WEIGHTS):
    Node.tape.clear()
    inputs = []

    def variable(q, left=False):
        m = q.lo if left else (q.lo+q.hi)//2
        n = Node(q, I(m, m))
        inputs.append(n)
        return n

    def constant(a, b=1):
        q = rat(a, b)
        return Node(q, q)

    def error(a, b):
        r = sub(a, b)
        return dot(r, r)-constant(1)

    X0, V0, T0 = variable(x), variable(v, True), variable(t)
    w = {i: tuple(variable(z) for z in p[i]) for i in sorted(FIXED)}
    u, c, a, _ = positions(w, X0, V0, T0, constant)
    i = w[376]
    f = det(sub(w[427], i), sub(c, i), sub(a, i))
    g = det(sub(a, u), sub(w[115], u), sub(w[590], u))
    h = error(u, c)
    total = (constant(20232231, 10**6)*f + constant(838466, 10**6)*g
             + constant(1687234, 10**6)*h)
    for (i, j), q in weights.items():
        total = total + constant(q, 2*10**6)*error(w[i], w[j])
    total.adjoint = rat(1)
    for n in reversed(Node.tape):
        for parent, derivative in n.parents:
            parent.adjoint = parent.adjoint + n.adjoint*derivative
    result = total.point
    for n in inputs:
        result = result + n.adjoint*(n.value-n.point)
    return result, [n.adjoint for n in inputs[:3]], total.point


def split8(q):
    points = [q.lo+(q.hi-q.lo)*i//8 for i in range(9)]
    return [I(a, b) for a, b in zip(points, points[1:])]


def verify(patch, bits, replay=False):
    if replay:
        previous.verify(patch, bits, True)
    p, f = retained(*patch, [])
    assert FIXED <= MASK-FREE and FREE == {233, 386, 552, 553}
    f = [r for r in f if set(r) <= FIXED | {233, 386}]
    assert {(69, 109, 110), (109, 110, 233), (109, 115, 234),
            (109, 234, 386), (109, 233, 386)} <= set(f)
    assert set(WEIGHTS) <= edges([r for r in f if set(r) <= FIXED])
    tests(f+[(233, 386, 617)], ROWS)
    # No other reference coordinates enter either the angles or the bound.
    p = {i: p[i] for i in FIXED}
    recover(p)
    for v in (NEG, POS):
        values = signs(p, X, v, T, v is NEG)
        margin = min(z.lo for z in values)
        assert margin > 0
        print('strict signs', len(values), 'minimum in millionths', margin*10**6//Q)

    # The partial derivative in v is positive on the entire box. Therefore
    # the lower face at v = 0 suffices, even though it is noninjective.
    derivative = bound(p, X, POS, T)[1][1].lo
    assert 4*derivative > Q
    print('v derivative lower in millionths', derivative*10**6//Q)
    lows = [bound(p, x, rat(0), t)[0].lo for x in split8(X) for t in split8(T)]
    assert len(lows) == 64 and min(lows)*10**6 > 24*Q
    print('lower face boxes', len(lows), 'minimum in billionths', min(lows)*10**9//Q)

    # Control for the effect of the old edges on this particular enclosure.
    sample = (p, rat(55265, 100000), rat(0), rat(-6091, 10000))
    without = bound(*sample, weights={})[0].lo
    with_edges = bound(*sample)[0].lo
    assert without < 0 < with_edges
    print('control bounds in billionths', without*10**9//Q, with_edges*10**9//Q)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
