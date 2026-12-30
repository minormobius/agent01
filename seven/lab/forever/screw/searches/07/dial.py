"""Checks for dial.md. Only rational interval arithmetic, no trigonometric calls."""
from fractions import Fraction as Q

from eight import common, det, points, positive
from eight_open import old
from fourchain import cross, dot, minus, plus
from shut import Box, box, mul

H = box(Q(3, 4)).sqrt()
K = (box(0), box(0), box(1))
A = (box(1), box(0), box(0))
B = (box(Q(1, 2)), H, box(0))
W = tuple(box(Q(i, 100)) for i in (30, 88, 37))
L, R = Q('.83'), Q('.87')
J, T = Q('-.4'), Q('-.365')


def frame(w, r):
    y = (w-Q(1, 4))*H.reciprocal()
    v = (1-r)*H.reciprocal()*Q(1, 2)
    return ((box(Q(1, 2)), y, (Q(3, 4)-y*y).sqrt()),
            (r, v, (1-r*r-v*v).sqrt()))


def slopes(o, c, gap):
    # Additional bound when w fails to increase to first order.
    _, y, z = o
    n, e = cross(B, c), plus(B, c)
    t = c[2]*(2*n[2]).reciprocal()
    assert n[2].lo > 0
    x0 = t*n[0]-e[0]*Q(1, 2)
    assert x0.lo > 0
    x = x0+gap*n[0]
    v = n[1]*(t+gap)-e[1]*Q(1, 2)
    d = gap*n[2]
    # Bound E from below at gap zero, and the third coordinate from above.
    low = H*x0-(t*n[1]-e[1]*Q(1, 2))*Q(1, 2)
    assert (low*z.reciprocal()-Q(2, 3)*H*d).lo > 0
    assert (low*y*z.reciprocal()-Q(1, 2)*d).lo > 0
    den = -v*Q(1, 2)-H*x-z*y.reciprocal()*d*Q(1, 2)
    assert den.lo > 0
    return x*den.reciprocal()


def negative(o, c, gap):
    a, b = A, B
    r, v, f = c
    _, y, z = o
    n0 = cross(o, a)
    m, n = minus(a, mul(o, Q(1, 2))), mul(n0, -1)

    slope = (Q(1, 2)+r)*(-2*r*H).reciprocal()
    slope = box(max(slope.hi, slopes(o, c, gap).hi))
    assert y.lo > 0 and z.lo > 0 and v.lo > 0 and 0 < f.lo <= f.hi < Q('.5')
    assert slope.hi < 2*y.lo and z.lo > Q('.48')
    assert (r+slope*(v+f*z*y.reciprocal())).hi < 0
    ratio = z*slope*(Q(3, 2)-y*slope).reciprocal()
    assert 0 < ratio.lo <= ratio.hi < Q('.15')
    assert dot(o, c).lo > Q('.5')
    assert dot(m, b).lo > 0 and dot(n, b).hi < 0
    assert dot(m, c).hi < Q('-.6') and Q('-.17') < dot(n, c).lo <= dot(n, c).hi < 0
    # Endpoint t = -ratio. The distance decreases until the shadow.
    ratio = box(ratio.hi)
    sq = ratio*ratio
    p = mul(plus(plus(minus(o, a), mul(n, 2*ratio)), mul(a, sq)),
            (1+sq).reciprocal())
    diff = minus(p, c)
    assert dot(diff, diff).hi < Q('.32')**2
    assert (y-Q('.3')*z).lo > 0 and (z-Q('.3')*y).lo > 0
    for sign, s in zip((-1, 1), common(o, c), strict=True):
        delta = minus(s, b)
        assert dot(delta, delta).lo > 0
        face = cross(c, s) if sign == -1 else cross(s, o)
        x, j, k = face
        assert x.hi < 0 and (x+j*slope).hi < 0 and (x+(j+k*z*y.reciprocal())*slope).hi < 0
    lo, hi = common(c, mul(a, -1))
    assert det(c, lo, a).hi < 0
    positive((minus(o, a), o, mul(hi, -1)), c)


def construction(o, c, turn):
    a, b = A, B
    n, e = cross(b, c), plus(b, c)
    p = minus(mul(o, Q(1, 2)), cross(o, a))
    s = mul(plus(plus(b, mul(minus(c, b), turn**2)), mul(cross(c, b), 2*turn)),
            Q(1, 1+turn**2))
    z, _ = common(s, p)
    ring = [b, c, s, z, p, o, a]
    assert all(dot(e, x).hi < Q('1.5') for x in ring[2:])
    if turn < 0:
        assert all(dot(n, x).lo > 0 for x in ring[2:])
        assert all(det(i, j, e).lo > 0 for i, j in zip(ring[1:], ring[2:]+[b], strict=True))
        return
    assert all(det(i, j, W).lo > 0 for i, j in zip(ring, ring[1:]+[b], strict=True))
    assert all(det(a, x, W).hi < 0 for x in ring[1:-1])
    l = cross(c, s)
    assert dot(l, b).hi < 0 and dot(l, n).lo > 0
    assert det(minus(c, b), minus(a, b), K).lo > 0
    assert det(minus(b, c), minus(s, c), l).hi < 0
    # At criticality the normal is a positive multiple of the following vector.
    normal = minus(mul(n, c[2]), mul(e, n[2]))
    assert normal[1].hi < 0
    assert (-normal[1]*H.reciprocal()+dot(normal, W)*Q(1, 4)).lo > 0


def cells(lo, hi, count=8):
    step = (hi-lo)/count
    for i in range(count):
        yield Box(lo+i*step, lo+(i+1)*step)


def atan(x):
    """Alternating bounds through powers 23 and 25."""
    assert 0 < x.lo <= x.hi < Q('.4')
    power, total = x, box(0)
    for j in range(12):
        total += power*Q((-1)**j, 2*j+1)
        power *= x*x
    return Box(total.lo, (total+power*Q(1, 25)).hi)


def reference():
    o, a, b, c, d = points()
    k = mul(cross(a, b), H.reciprocal())
    assert L < dot(o, b).lo and dot(o, b).hi < R
    assert J < dot(a, c).lo and dot(a, c).hi < T
    assert dot(o, k).lo > 0 and dot(c, k).lo > 0
    assert det(b, c, d).lo > 0
    assert det(minus(d, b), minus(c, b), k).hi < 0
    print('the entire old coordinate box is on the excluded side')

    _, o, a, b, c, d = old()
    assert dot(o, b).lo > Q('.85')
    k = mul(cross(a, b), H.reciprocal())
    n = cross(b, c)
    nd = cross(minus(d, b), minus(c, b))
    pi = 16*atan(box(Q(1, 5)))-4*atan(box(Q(1, 239)))
    angle = 90+180*atan(dot(nd, n)*dot(d, n).reciprocal())*pi.reciprocal()
    threshold = 90+180*atan(dot(c, k)*(2*dot(n, k)).reciprocal())*pi.reciprocal()
    locked = 90+180*atan(dot(c, k)*(2*dot(n, k)).reciprocal()+Q('.05'))*pi.reciprocal()
    assert Q('111.1188') < locked.lo and locked.hi < Q('111.1189')
    gap = threshold-angle
    assert Q('107.9873') < angle.lo and angle.hi < Q('107.9874')
    assert Q('108.5850') < threshold.lo and threshold.hi < Q('108.5851')
    assert Q('.59769') < gap.lo and gap.hi < Q('.59772')
    print('reference 107.9873..107.9874, threshold 108.5850..108.5851 degrees')
    print('end of certified forced-motion range in 111.1188..111.1189 degrees')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    count = 0
    for w in cells(L, R):
        for r in cells(J, T, 16):
            o, c = frame(w, r)
            negative(o, c, Q('.01') if w.lo < Q('.85') else Q('.05'))
            construction(o, c, 10)
            construction(o, c, -20)
            count += 1
    print(count, 'closed cells pass exclusion tests and both constructions')
    reference()
