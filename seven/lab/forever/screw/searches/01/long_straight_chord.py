"""Bound the missing chord at 28 for every pair of two-triangle extensions."""

from itertools import product

from long_straight_146 import edges, read, single
from long_straight_19 import circle, collision, terms
from long_straight_gates import blocked, pin, valid
from long_straight_fans import pad, Q, norm2, scale
from long_straight_paths import add, complement, cross, dot, rat, sub

# Samples in one dimension are ordered 0, -1, 1.
HALF = rat(1, 2)
ZERO = rat(0)
VALUES = (ZERO, rat(-1), rat(1))
INDICES = range(3)


def transform(z, axis, fn):
    out = {}
    for i in z:
        if i[axis] != 0:
            continue
        keys = [i[:axis]+(k,)+i[axis+1:] for k in INDICES]
        out.update(zip(keys, fn(*(z[k] for k in keys))))
    return out


def power(samples):
    z = samples
    for axis in range(len(next(iter(z)))):
        z = transform(z, axis, lambda a, l, r: (a, (r-l)*HALF, (r+l)*HALF-a))
    return z


def bernstein(z, intervals):
    for axis, (l, r) in enumerate(intervals):
        l, r = rat(l, 1000), rat(r, 1000)
        z = transform(z, axis, lambda a, b, c: (
            a+l*(b+l*c), a+(l+r)*HALF*b+l*r*c, a+r*(b+r*c)))
    return z


def halves(z, axis):
    def split(a, b, c):
        u, v = (a+b)*HALF, (b+c)*HALF
        return (a, u, (u+v)*HALF) if left else ((u+v)*HALF, v, c)
    for left in (True, False):
        yield transform(z, axis, split)


def rays(p, cell, x, y, chart=1):
    e, d, s = cell[:3]
    u = sub(p[e], p[28])
    a = circle(u, sub(p[11], p[28]), d, x, s)
    return a, circle(a, u, chart, y, 1)


def denominators(*args):
    g = rat(1)
    for x in args:
        g = g*(rat(1)+x*x)
    return g


def second(p, cell, cases):
    e, d, _, l, r, m, n = cell
    assert -1000 < m < 0 < n < 1000
    rows = [terms(*c) for c in cases]
    keys = sorted({k for row in rows for k, _ in row})
    samples = {k: {} for k in keys}
    stats = [0, 0]

    def visit(b, depth):
        signs = {}
        for key, z in b.items():
            signs[key] = (1 if all(t.lo > 0 for t in z.values()) else
                          -1 if all(t.hi < 0 for t in z.values()) else 0)
        hit = collision(rows, signs)
        if hit:
            stats[len(hit)-1] += 1
            return
        assert depth < 32, (cell, chart, path.copy())
        children = {k: tuple(halves(z, depth % 2)) for k, z in b.items()}
        for j in (0, 1):
            path.append(j)
            visit({k: v[j] for k, v in children.items()}, depth+1)
            path.pop()

    for chart in (1, -1):
        for i, j in product(INDICES, repeat=2):
            x, y = VALUES[i], VALUES[j]
            a, u = rays(p, cell, x, y, chart)
            w = p + [add(p[28], a), add(p[28], u)]
            for key in keys:
                o, b, c, v = (w[h] for h in key)
                z = dot(sub(v, o), cross(sub(b, o), sub(c, o)))
                if d == 1 and i == 0 and 232 in key and 11 in key:
                    z = ZERO
                samples[key][i, j] = z*denominators(x, y)
        table = {}
        for key in keys:
            z = power(samples[key])
            if d == 1 and 232 in key and 11 in key:
                # x = 0 would identify A with 11. Divide by x > 0.
                assert all(z[0, j].lo == z[0, j].hi == 0 for j in INDICES)
                z = transform(z, 0, lambda a, b, c: (b, c, ZERO))
            table[key] = z
        for lo, hi in ([(-1000, m), (n, 1000)] if chart == 1 else [(-1000, 1000)]):
            path = [(lo, hi)]
            visit({k: bernstein(v, [(l, r), (lo, hi)]) for k, v in table.items()}, 0)
    return stats


def chord(p, left, right):
    # One polynomial in the four independent angles after clearing
    # the positive half-angle denominators.
    samples = {}
    for i in product(INDICES, repeat=4):
        x, y, a, b = (VALUES[j] for j in i)
        u = rays(p, left, x, y)[1]
        v = rays(p, right, a, b)[1]
        samples[i] = (dot(u, v)-rat(56, 100))*denominators(x, y, a, b)
    boxes = [cell[k:k+2] for cell in (left, right) for k in (3, 5)]

    def visit(z, depth):
        if all(x.lo > 0 for x in z.values()):
            return 1
        assert depth < 32
        return sum(visit(v, depth+1) for v in halves(z, depth % 4))

    return visit(bernstein(power(samples), boxes), 0)


def exclude(p, f, data):
    p, f = p[:232], f[:315]
    assert {v for v in f if 28 in v} == {(11, 27, 28), (11, 28, 29)}
    cells = data["cells"]
    assert [c[0] for c in cells] == [27, 29, 29]
    for e, cases in zip((27, 29), data["first"], strict=True):
        pool = f + [tuple(sorted((28, e, 232)))]
        for case in cases:
            valid(case, pool, edges(pool))
        keep = [c[1:5] for c in cells if c[0] == e]
        print("first", e, blocked(p, (28, e, 11), cases, complement(keep)))
    for cell, cases in zip(cells, data["second"], strict=True):
        pool = f + [tuple(sorted((28, cell[0], 232))), (28, 232, 233)]
        for case in cases:
            valid(case, pool, edges(pool))
        print("second", cell[0], second(p, cell, cases))
    for right in cells[1:]:
        print("chord", right[1], chord(p, cells[0], right))


def verify(p, f):
    p, f = p[:232], f[:315]
    data = read("chord")
    # All unit disks within this coordinate box obey the same bound.
    exclude(pad(p, Q//10**5), f, data)
    scope = {11, 27, 28, 29}
    for tests in data["first"]+data["second"]:
        for case in tests:
            scope.update(case)
    scope -= {232, 233}
    pins = {int(i): row for i, row in data["pins"].items()}
    assert scope == set(pins) | {104}
    enlarged = set(scope)
    e = edges(f)
    for i, row in pins.items():
        enlarged.update(pin(p, f, e, i, row))
    neighbors = sorted(i if j == 104 else j for i, j in e if 104 in (i, j))
    assert neighbors == [9, 21, 105]
    enlarged.update(neighbors)
    o, a, b = (p[i] for i in neighbors)
    n = cross(sub(a, o), sub(b, o))
    w = p.copy()
    w[104] = sub(p[104], scale(n, rat(2)*dot(n, sub(p[104], o))*norm2(n).inv()))
    print("rechecking after single reflection at 104")
    exclude(w, f, data)
    print("scope and enlarged set", len(scope), len(enlarged))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    for p, f in single():
        verify(p, f)
