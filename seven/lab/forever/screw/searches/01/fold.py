"""No simultaneous closure at B,A,R when the old patch is retained."""
from collections import Counter
from functools import lru_cache

import branch
import fold_input
import lean
import phase
import port
import shut
from branch import circle, pair, ONE, TWO, HALF, HEIGHT, TMAX
from lean import TAU, RATIO
from port import BANDS, EMAX
from patch import dot, sub, cross
from turn import I, G, const, add, scale

Z = const(0)
C = HEIGHT, Z, HALF
D = Z, Z, ONE
OFFSET = (ONE-HALF*HALF)/(RATIO-HALF)


@lru_cache(maxsize=2048)
def trig(box):
    x, y = circle(I(*box))
    return -x, y


@lru_cache(maxsize=2048)
def start(t):
    x, y = trig(t)
    b = HEIGHT*HALF*(ONE-x), -HEIGHT*y, (ONE+const(3)*x)/const(4)
    return b, cross(b, C)


@lru_cache(maxsize=2048)
def stop(s, angle):
    tau = I(*angle)
    sigma = (ONE-tau*tau).root()
    f = HEIGHT*tau, -HEIGHT*sigma, HALF
    v = (D, (HEIGHT, Z, OFFSET), (f[0], f[1], OFFSET*tau))
    x, y = trig(s)
    h = HALF*(ONE-x)
    e = (h*f[0]-y*f[1], h*f[1]+y*f[0], (ONE+const(3)*x)/const(4))
    fe = cross(f, e)
    return v, e, fe, sub(f, scale(HALF, e))


def negative(n, v):
    return n[2].hi < 0 and all(dot(n, h).hi < 0 for h in v[1:])


@lru_cache(maxsize=16384)
def sector(t, s, angle):
    b, bc = start(t)
    v, e, fe, u = stop(s, angle)
    eb = cross(e, b)
    if negative(eb, v):
        return 'edge'
    if negative(add(eb, scale(HALF, add(bc, fe))), v):
        return 'sum'
    return b, e, fe, u, v


def test(t, s, angle, q, side):
    val = sector(t, s, angle)
    if type(val) is str:
        return val
    b, e, fe, u, v = val
    x, y = trig(q)
    # r=e/2+side*(cos(z)*(f-e/2)+sin(z)*(e x f)).
    x, y = const(-side)*x, const(side)*y
    er = sub(scale(-x, fe), scale(y, u))
    if negative(er, v):
        return 'first'
    r = add(scale(HALF, e), sub(scale(x, u), scale(y, fe)))
    rb = cross(r, b)
    if negative(rb, v):
        return 'first'
    ys = pair(r, b)
    if not ys:
        return 'span'
    for last in ys:
        yb = cross(last, b)
        if negative(yb, v):
            continue
        ey = cross(e, last)
        if negative(ey, v):
            continue
        ry = cross(r, last)
        if (negative(ry, v) or negative(add(er, yb), v) or
                negative(add(rb, ey), v) or negative(add(rb, ry), v)):
            continue
        return None
    return 'last'


def contact():
    """Exclude e.b = 1/2 when e x b is required to have nonnegative work."""
    stack = [[(130*G//1000, 900*G//1000), (-250*G//1000, 700*G//1000), TAU]]
    counts = Counter()
    while stack:
        t, s, angle = boxes = stack.pop()
        b, _ = start(t)
        _, e, _, _ = stop(s, angle)
        h = dot(b, e)
        if h.hi < G//2 or h.lo > G//2:
            counts['distance'] += 1
            continue
        reason = sector(t, s, angle)
        if type(reason) is str:
            counts[reason] += 1
            continue
        j = max(range(3), key=lambda i: boxes[i][1]-boxes[i][0])
        a, z = boxes[j]
        assert z-a > 1
        m = (a+z)//2
        for piece in ((a, m), (m, z)):
            stack.append(boxes[:j]+[piece]+boxes[j+1:])
    print('Middle fold contacts', dict(counts))


def cover():
    for lo, hi, tmin, emin in BANDS:
        counts = Counter()
        stack = [([(tmin*G//1000, TMAX*G//1000), (emin*G//1000, EMAX*G//1000),
                   TAU, (a, a+G)], side) for side in (-1, 1) for a in (-G, 0)]
        while stack:
            boxes, side = stack.pop()
            try:
                reason = test(*boxes, side)
            except ZeroDivisionError:
                reason = None
            if reason:
                counts[reason] += 1
                continue
            widths = [(b-a)*w for (a, b), w in zip(boxes, (1, 2, 2, 1))]
            assert max(widths) > G//10**6, (side, [(a/G, b/G) for a, b in boxes])
            j = widths.index(max(widths))
            a, b = boxes[j]
            m = (a+b)//2
            for piece in ((a, m), (m, b)):
                stack.append((boxes[:j]+[piece]+boxes[j+1:], side))
        print(lo, hi, dict(counts), sum(counts.values()), flush=True)


def replay():
    fold_input.check()
    phase.replay()
    port.replay()
    shut.replay()
    branch.cover()
    lean.check()
    lean.check(False)
    lean.skew()
    contact()
    cover()


if __name__ == '__main__':
    replay()
