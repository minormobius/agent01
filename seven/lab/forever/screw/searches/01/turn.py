"""Interval test for closing both ends of D's last bridge step. Python 3.10+."""
from collections import Counter
from math import isqrt
import json

from chain import HERE, STEPS, check, extend, dot, cross, sub, Q
from joins import links


G = 10**18


class I:
    def __init__(self, lo, hi):
        assert type(lo) is type(hi) is int and lo <= hi
        self.lo, self.hi = lo, hi

    def __add__(self, b):
        if type(b) is int:
            b = const(b)
        return I(self.lo+b.lo, self.hi+b.hi)

    __radd__ = __add__

    def __neg__(self):
        return I(-self.hi, -self.lo)

    def __sub__(self, b):
        return self + (-b)

    def __mul__(self, b):
        p = (self.lo*b.lo, self.lo*b.hi, self.hi*b.lo, self.hi*b.hi)
        return I(min(p)//G, -(-max(p)//G))

    def __truediv__(self, b):
        if b.lo <= 0:
            raise ZeroDivisionError
        return self * I(G*G//b.hi, -(-G*G//b.lo))

    def root(self):
        # Restrict this operation to arguments where the real root exists.
        assert self.hi >= 0
        return I(isqrt(max(0, self.lo)*G), isqrt(self.hi*G)+1)


def const(x):
    return I(x*G, x*G)


def scale(k, x):
    return tuple(k*u for u in x)


def add(x, y):
    return tuple(u+v for u, v in zip(x, y))


def unit(x):
    return scale(const(1)/dot(x, x).root(), x)


def bounds(x, pad):
    return tuple(I(z*G//Q-pad, z*G//Q+pad+1) for z in x)


def test(x, v, t, position, direction):
    assert links(t)[888] == [1702, 1442, 335, 546, 1441]
    assert links(t)[1702] == [2163, 1700, 1701, 1442, 888]
    o, a, c, d = (bounds(x[i], position) for i in (888, 1702, 2163, 1441))
    a, c, d = sub(a, o), sub(c, o), sub(d, o)
    motion = unit(bounds(v[888], 0))
    motion = tuple(I(z.lo-direction, z.hi+direction) for z in motion)
    one, two = const(1), const(2)
    u = unit(cross(a, (const(0), const(0), one)))
    w = cross(a, u)
    height = const(3).root()/two

    def reject(side, q):
        # Tip r on the shared edge, measured from 888.
        cs = (one-q*q)/(one+q*q)
        sn = two*q/(one+q*q)
        r = add(scale(one/two, a), scale(height*const(side), add(scale(cs, u), scale(sn, w))))
        gap = sub(r, c)
        if dot(gap, gap).lo > 3*G:
            return 'reach'
        if dot(motion, cross(r, a)).hi < 0:
            return 'shared'
        h = dot(r, d)
        if h.hi < -G//2:
            return 'local reach'
        h = I(max(-G//2, h.lo), min(G, h.hi))
        base = scale(one/(two*(one+h)), add(r, d))
        axis = cross(r, d)
        off = scale(((one+two*h)/(two*(one+h)*dot(axis, axis))).root(), axis)
        for y in (add(base, off), sub(base, off)):
            if min(dot(motion, cross(d, y)).hi, dot(motion, cross(y, r)).hi) >= 0:
                return None
        return 'outer'

    counts = Counter()
    stack = [(-1, -G, G, 0), (1, -G, G, 0)]
    while stack:
        side, left, right, depth = stack.pop()
        try:
            why = reject(side, I(left, right))
        except ZeroDivisionError:
            why = None
        if why:
            counts[why] += 1
        else:
            assert depth < 24, (side, left, right)
            mid = (left+right)//2
            stack.extend(((side, left, mid, depth+1), (side, mid, right, depth+1)))
    return counts


if __name__ == '__main__':
    data = json.loads((HERE/'joins.json').read_text())
    x, v, t, *_ = check('D', data['D'])
    for step in STEPS['D'][:2]:
        extend(x, v, t, *step)
    print('D turns', test(x, v, t, G//2000, G//50))
