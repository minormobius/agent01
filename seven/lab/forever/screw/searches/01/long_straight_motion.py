"""Exact open interval of injective completions of the frozen nine-star patch."""

from itertools import combinations, product
from collections import Counter
from long_straight_diamond import patch
from long_straight_diamond_bound import collision, TESTS
from check import Q, I, rat, add, sub, dot, cross, scale

ONE, TWO = rat(1), rat(2)
# Endpoint data: moving tip, adjacent fixed tip, old edge end, old face
# vertex, orientation on the interior, rational window in thousandths.
ENDS = [(34, 30, 31, 4, 1, -78, -77), (33, 24, 25, 6, -1, 1049, 1050)]


def volume(p, i, j, k, l):
    return dot(cross(sub(p[j], p[i]), sub(p[k], p[i])), sub(p[l], p[i]))


def motion(points):
    d, a = points[24], points[30]
    mid = scale(d, rat(1, 2))
    u = sub(points[6], mid)
    v = cross(d, u)

    def evaluate(t, chart=-1):
        z = ONE + t*t
        if z.lo <= 0:
            return None
        w = rat(chart)*z.inv()
        x = add(mid, scale(add(scale(u, ONE-t*t), scale(v, TWO*t)), w))
        q = dot(x, a)
        if 2*q.lo <= -Q or q.hi >= Q:
            return None
        k = ((TWO + rat(4)*q)*(ONE-q).inv()).root()
        m = (TWO + TWO*q).inv()
        y = scale(add(add(x, a), scale(cross(x, a), k)), m)
        dx = scale(sub(scale(v, ONE-t*t), scale(u, TWO*t)), TWO*w*z.inv())
        dq = dot(dx, a)
        dk = rat(3)*dq*(k*(ONE-q)*(ONE-q)).inv()
        dy = scale(sub(add(dx, add(scale(cross(dx, a), k), scale(cross(x, a), dk))),
                       scale(y, TWO*dq)), m)
        return points + [x, y], {33: dx, 34: dy}
    return evaluate


def contacts(evaluate):
    for r, s, b, h, m, low, high in ENDS:
        def value(x):
            p, _ = evaluate(x)
            return volume(p, 5, r, s, b)
        a, c = rat(low, 1000), rat(high, 1000)
        assert value(a).hi < 0 and value(c).lo > 0
        for i in range(low*100, high*100):
            t = I(rat(i,100000).lo, rat(i+1,100000).hi)
            p, dp = evaluate(t)
            assert dot(dp[r], cross(p[s], p[b])).lo > 0
            assert all(z.lo > 0 for z in (
                rat(m)*volume(p,h,s,b,5), rat(-m)*volume(p,h,s,b,r),
                rat(-m)*volume(p,5,r,h,s), rat(-m)*volume(p,5,r,b,h),
                rat(m)*dot(cross(p[r], sub(p[b],p[s])),p[67-r]),
                rat(-m)*dot(cross(p[r], sub(p[b],p[s])),p[h])))
        for _ in range(35):
            mid = (a+c)*rat(1,2)
            z = value(mid)
            if z.hi < 0:
                a = mid
            else:
                assert z.lo > 0
                c = mid
        print("contact, bounds in trillionths", r, a.lo*10**12//Q, -(-c.hi*10**12//Q))


def exterior(evaluate):
    hist = Counter()

    def prove(lo, hi, chart, depth=0):
        a = evaluate(I(lo, hi), chart)
        if a:
            p, _ = a
            for i in (4, 3, 2, 7, 8, 0, 1, 5, 6):
                if collision(p, *TESTS[i]):
                    hist[i] += 1
                    return
        assert depth < 26, (chart, lo/Q, hi/Q)
        mid = (lo+hi)//2
        prove(lo, mid, chart, depth+1)
        prove(mid, hi, chart, depth+1)

    prove(-Q//2, Q, 1)
    prove(-Q, rat(-78,1000).hi, -1)
    prove(rat(1050,1000).lo, 2*Q, -1)
    print("exterior intervals and piercings", sum(hist.values()), hist)


def partitions(f, g):
    both = sorted(f & g)
    for bits in product((0,1), repeat=len(both)):
        a = {v for v, keep in zip(both,bits) if keep}
        yield tuple(sorted(f-a)), tuple(sorted(g-(set(both)-a)))


def gap(p, a, b):
    # Integer directions from the interval midpoints. All checks are
    # against the entire enclosing boxes, with no rounding of the bounds.
    def center(i):
        return tuple((z.lo+z.hi)*10**12//(2*Q) for z in p[i])
    def edges(row):
        return [sub(center(x), center(y)) for x,y in combinations(row,2)]
    u, v = edges(a), edges(b)

    def axes():
        for group in (u,v):
            if len(group) == 3:
                yield cross(group[0],group[1])
        for x in u:
            for y in v:
                yield cross(x,y)
        for i in a:
            for j in b:
                delta = sub(center(i),center(j))
                yield delta
                for x in u+v:
                    yield cross(x,cross(delta,x))

    def lower(i, n):
        return sum(k*(q.lo if k >= 0 else q.hi) for k,q in zip(n,p[i]))

    for n in axes():
        neg = tuple(-x for x in n)
        for r,s in ((a,b),(b,a)):
            if min(lower(i,n) for i in r) + min(lower(i,neg) for i in s) > 0:
                return True
    return False


def interior(evaluate, links):
    old = {frozenset((j, row[i-1], t)) for t, row in links.items() for i, j in enumerate(row)}
    new = [frozenset(v) for v in ((5,24,33),(5,33,34),(5,34,30))]
    pairs = [(f,g) for f in new for g in sorted(old, key=sorted)] + list(combinations(new,2))
    assert len(old) == 40 and len(pairs) == 123
    hist = Counter()

    def prove(lo, hi, pending, depth=0):
        a = evaluate(I(lo, hi))
        if a:
            p, _ = a
            need = [item for item in pending if not gap(p, *item)]
            if not need:
                hist[depth] += 1
                return
            pending = need
        assert depth < 26, (lo/Q, hi/Q, pending[:1])
        mid = (lo+hi)//2
        prove(lo, mid, pending, depth+1)
        prove(mid, hi, pending, depth+1)

    for low, high, end in [(-78, -77, 0), (-77, 1049, None), (1049, 1050, 1)]:
        skip = []
        if end is not None:
            r, s, b, h = ENDS[end][:4]
            skip = [(frozenset((5,r,j)),frozenset((s,b,h))) for j in (s,67-r)]
            assert all(pair in pairs for pair in skip)
        pending = [part for pair in pairs if pair not in skip for part in partitions(*pair)]
        prove(rat(low,1000).lo, rat(high,1000).hi, pending)
        print("interior, partitions, total leaves", low, high, len(pending), sum(hist.values()))
    print("depths", hist)


def verify():
    points, links = patch()
    points = [sub(v, points[5]) for v in points]
    evaluate = motion(points)
    contacts(evaluate)
    exterior(evaluate)
    interior(evaluate, links)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
