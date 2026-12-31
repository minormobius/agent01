"""Thirteen complete stars through an arbitrarily narrow fold."""

from itertools import combinations

from long_straight_diamond import audit, fold_sign, grow
from check import I, Q, add, choose, cross, dot, norm2, rat, scale, sub
from long_straight_hinge_pair import fixed

LIMIT = 10**6
COSTS = {4: 9, 30: 8, 33: 7, 34: 9}


def family(k):
    p, links = fixed()
    u = p[5]
    zero = choose([u, p[4], p[24]], 1, 1)
    a0, b, e = (sub(v, u) for v in (zero, p[4], p[24]))
    step = sub(cross(b, a0), scale(sub(a0, scale(b, rat(1, 2))), k))
    p.append(add(zero, scale(step, rat(2)*k*(rat(1) + k*k).inv())))
    p.append(choose([p[4], p[30]], (-396, 1457, 234), 1000))
    p.append(choose([p[4], p[31], p[18]], 1, 1))
    tip = choose([u, p[30]], (523, 1111, 1083), 1000)
    p.extend([choose([u, tip, p[24]], 1, 1), tip])
    links[4] = [18, 3, 7, 5, 30, 31, 32]
    links[5] = [30, 4, 7, 6, 24, 33, 34]
    grow(p, links, 30, [31, 4, 5, 34], [(96, 172, 43), (-1, 165, 63)], 1, 100)
    grow(p, links, 33, [24, 5, 34], [(112, 159, 44), (111, 66, 80), (131, 143, 20)], 1, 100)
    grow(p, links, 34, [35, 30, 5, 33, 38], [(142, 73, 85)], 1, 100)

    a, x, y = (sub(p[i], u) for i in (30, 33, 34))
    r = cross(add(a, x), y)
    # x-a = k * factor * r, with r nonzero even at k = 0.
    factor = -rat(2) * dot(step, e) * (rat(1) + k*k).inv() * dot(e, r).inv()
    assert factor.lo > 0
    speed = factor * norm2(r).root()
    assert 100*speed.lo > 126*Q and 100*speed.hi < 128*Q
    assert dot(b, r).hi < 0 and dot(r, cross(a, y)).lo > 0
    # The two extra unit ties in the limiting star at 34.
    assert dot(sub(p[35], p[30]), r).lo > Q
    assert dot(sub(p[38], p[33]), r).lo > Q
    return p, links, r


def separated(differences):
    # A proposed direction succeeds only by strict interval comparison.
    def valid(n):
        return all(sum(c*(z.lo if c >= 0 else z.hi) for z, c in zip(r, n)) > 0
                   for r in differences)

    g = [tuple((x.hi + x.lo)*10**12//(2*Q) for x in v) for v in differences]
    if valid(tuple(map(sum, zip(*g)))) or any(valid(n) for n in g):
        return True
    for a, b in combinations(g, 2):
        z = sub(a, b)
        if valid(cross(z, cross(a, z))):
            return True
    for a, b, c in combinations(g, 3):
        n = cross(sub(a, b), sub(a, c))
        if valid(n) or valid(tuple(-z for z in n)):
            return True
    return False


def separation(p, links, r, first_new=0):
    faces = sorted({tuple(sorted((t, j, row[i-1])))
                    for t, row in links.items() for i, j in enumerate(row)})

    def delta(i, j):
        if (i, j) == (33, 30):
            return r
        if (i, j) == (30, 33):
            return tuple(-z for z in r)
        return sub(p[i], p[j])

    checks = special = pairs = 0
    for f, g in combinations(faces, 2):
        if max(f[-1], g[-1]) < first_new:
            continue
        common = sorted(set(f) & set(g))
        for mask in range(1 << len(common)):
            drop = {v for i, v in enumerate(common) if mask >> i & 1}
            left = set(f) - drop
            right = set(g) - (set(common) - drop)
            assert separated([delta(i, j) for i in left for j in right]), (f, g, mask)
            checks += 1
            special += (30 in left and 33 in right) or (33 in left and 30 in right)
        pairs += 1
    return len(faces), pairs, checks, special


def patterns(p, links, control):
    # Handle every chord and sign approaching equality by the formulas
    # in the proof. The original two flat folds are fixed.
    critical = {(5, 0, 4): True, (5, 1, 5): True,
                (34, 0, 3): False, (34, 1, 4): True}
    for t in (4, 5, 30, 33, 34):
        L, h = control[t]
        v = [sub(p[j], p[t]) for j in links[t]]
        for i, j in combinations(range(7), 2):
            if j-i in (1, 6):
                continue
            if (t, i, j) in critical:
                assert ((i, j) in L) == critical[t, i, j]
                continue
            d = norm2(sub(v[i], v[j]))
            assert d.lo > Q if (i, j) in L else d.hi < Q
        for i in range(7):
            if (t, i) in ((5, 6), (34, 2)):
                assert h[i] == -1
            else:
                assert h[i] == fold_sign(v, i) != 0


def verify():
    # Independent snapped-grid audit of a single nondegenerate member.
    p, links, _ = family(rat(1, LIMIT))
    control = audit(p, links, 9, COSTS, (44, 55, 1485))
    p, rows, r = family(I(0, Q//LIMIT))
    assert rows == links
    patterns(p, rows, control)
    counts = separation(p, rows, r)
    print("faces, pairs, partitions, rescaled", *counts)
    assert counts == (55, 1485, 1881, 58)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
