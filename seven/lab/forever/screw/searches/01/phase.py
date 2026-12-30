"""Force certificates varying with the fold on the B--A edge."""
from collections import Counter
from itertools import product
import json

import gate
from joins import HERE, frame, grid, links
from patch import H, cross, dot, edges, normal, sub, vertices
from turn import I, G, add, scale, unit, const

A, B, D = 1702, 888, 1441
R, Y = 2157, 2158
NEW = [(B, R, A), (B, D, Y), (B, Y, R)]
SITES = sorted(gate.SITES+[889, 1700])
ORDER = 4
W = 10**9


class Jet:
    """Intervals for derivatives divided by factorial, through ORDER."""
    def __init__(self, v, *rest):
        self.c = (v, *rest, *([const(0)]*(ORDER-len(rest))))

    def __add__(self, other):
        return Jet(*(x+y for x, y in zip(self.c, other.c)))

    def __neg__(self):
        return Jet(*(-x for x in self.c))

    def __sub__(self, other):
        return self + (-other)

    def __mul__(self, other):
        return Jet(*(sum(self.c[j]*other.c[i-j] for j in range(i+1))
                     for i in range(ORDER+1)))

    def __truediv__(self, other):
        q = []
        for i, x in enumerate(self.c):
            q.append((x-sum((q[j]*other.c[i-j] for j in range(i)), const(0)))/other.c[0])
        return Jet(*q)

    def root(self):
        if self.c[0].lo <= 0:
            raise ZeroDivisionError
        q = [self.c[0].root()]
        for i in range(1, ORDER+1):
            q.append((self.c[i]-sum((q[j]*q[i-j] for j in range(1, i)), const(0)))/(q[0]+q[0]))
        return Jet(*q)


def inner(a, b):
    return sum((x*y for x, y in zip(a, b)), Jet(const(0)))


def jets(p, q, sign):
    a, d = [tuple(Jet(v) for v in sub(p[i], p[B])) for i in (A, D)]
    one, two = Jet(const(1)), Jet(const(2))
    u = tuple(Jet(v) for v in unit(cross(sub(p[A], p[B]), (const(0), const(0), const(1)))))
    w = cross(a, u)
    cs, sn = (one-q*q)/(one+q*q), two*q/(one+q*q)
    z = Jet(const(3).root()/const(2))
    r = sub(scale(one/two, a), scale(z, add(scale(cs, u), scale(sn, w))))
    h = inner(r, d)
    # |r x d|^2 = 1-h^2 for exact unit steps.
    y = scale(one/(two*(one+h)), add(r, d))
    k = ((one+two*h)/(two*(one+h)*(one+h)*(one-h))).root()
    y = add(y, scale(Jet(const(sign))*k, cross(r, d)))
    return r, y


def interval_points(x):
    return [tuple(I(v*G//H-G//10**8, v*G//H+G//10**8) for v in row)
            for row in grid(x)]


class Forces:
    def __init__(self, p, old, sites):
        self.p = p
        self.ids = {i: 3*j for j, i in enumerate(sites)}
        self.bars = [e for e in edges(old+NEW) if set(e) <= self.ids.keys()]
        self.faces = [(i, f) for f in old+NEW for i in f if i in self.ids]
        self.width = len(self.bars)+len(self.faces)
        self.size = len(sites)*3
        self.fixed = {i: tuple(Jet(c) for c in p[i]) for i in vertices(
            [f for i, f in self.faces]) if i < R}

    def extra(self, r, y):
        return {}

    def coefficients(self, lo, hi, sign):
        """Sparse Taylor coefficients on t in [-1,1], last one encloses remainder."""
        a = I((lo+hi)//2, -(-(lo+hi)//2))
        h = I((hi-lo)//2, -(-(hi-lo)//2))

        def matrix(q):
            x = self.fixed.copy()
            r, y = jets(self.p, Jet(q, h), sign)
            x[R], x[Y] = add(x[B], r), add(x[B], y)
            items = {}
            for j, e in enumerate(self.bars):
                for v, w in (e, e[::-1]):
                    for k, d in enumerate(sub(x[v], x[w])):
                        items[self.ids[v]+k, j] = d.c
            for j, (i, f) in enumerate(self.faces, len(self.bars)):
                for k, d in enumerate(normal(x, f)):
                    items[self.ids[i]+k, j] = d.c
            items.update(self.extra(r, y))
            return items

        center, whole = matrix(a), matrix(I(lo, hi))
        return {key: vals[:-1]+(whole[key][-1],) for key, vals in center.items()}

    def error(self, entries, z):
        assert len(z) == ORDER and all(len(w) == self.width for w in z)
        assert all(type(x) is int for w in z for x in w)
        assert all(z[0][j] >= W+sum(abs(w[j]) for w in z[1:])
                   for j in range(len(self.bars), self.width))
        low = [[0]*self.size for _ in range(2*ORDER)]
        high = [[0]*self.size for _ in range(2*ORDER)]
        for (i, j), vals in entries.items():
            for b, w in enumerate(z):
                if not w[j]:
                    continue
                for a, val in enumerate(vals):
                    left, right = val.lo*w[j], val.hi*w[j]
                    low[a+b][i] += min(left, right)
                    high[a+b][i] += max(left, right)
        return sum(max(abs(l), abs(h)) for a, b in zip(low, high) for l, h in zip(a, b))


def setup():
    x, _, t = frame('D')
    assert len(x) == R and links(t)[B] == [A, 1442, 335, 546, D]
    p = interval_points(x)
    gate.matrix(grid(x), t, SITES)
    return p, t, {mode: Forces(p, t, SITES+extra) for mode, extra in
                  [('both', [R, Y]), ('outer', [Y]), ('old', [])]}


def outside(p):
    """Use only old directions at B before the variable-force test."""
    a, d = (sub(p[i], p[B]) for i in (A, D))
    one, two = const(1), const(2)
    u = unit(cross(a, (const(0), const(0), one)))
    w = cross(a, u)
    corners = [tuple(map(const, (-100, -v, -z))) for v, z in product(*gate.BOXES[0])]

    def blocked(n):
        return all(dot(n, v).hi < 0 for v in corners)

    def classify(side, q):
        if side == -1 and q.lo >= -18*G//100 and q.hi <= 8*G//10:
            return 'force'
        cs, sn = (one-q*q)/(one+q*q), two*q/(one+q*q)
        r = add(scale(one/two, a), scale(const(side)*const(3).root()/two,
                                        add(scale(cs, u), scale(sn, w))))
        shared = cross(r, a)
        if blocked(shared):
            return 'shared'
        pair = gate.sphere_pair(r, d)
        if not pair:
            return 'span'
        for y in pair:
            n = cross(y, r)
            if not (blocked(n) or blocked(cross(d, y)) or blocked(add(shared, scale(two, n)))):
                return None
        return 'other'

    return gate.circle_cover(classify)


def replay():
    p, old, ms = setup()
    x, _, _ = frame('D')
    weights = json.loads((HERE/'gate.json').read_text())[0]
    gate.check_forces(grid(x), old, weights, B, gate.BOXES[0])
    print('Circle', dict(outside(p)))
    proofs = json.loads((HERE/'phase.json').read_text())
    todo = iter(proofs)
    counts = Counter()
    for sign, lo, hi in [(1, -180, 800), (-1, -180, 490), (-1, 625, 800)]:
        pos = lo*G//1000
        while pos < hi*G//1000:
            s, left, right, name, z = next(todo)
            assert s == sign and pos == left < right <= hi*G//1000
            m = ms[name]
            assert 50*m.error(m.coefficients(left, right, s), z) < G*W
            pos = right
            counts[sign, name] += 1
    assert next(todo, None) is None
    print('Variable forces', len(proofs), sorted(counts.items()))
    print('Remaining R, negative chart 0.490 < q < 0.625 and negative Y')


if __name__ == '__main__':
    replay()
