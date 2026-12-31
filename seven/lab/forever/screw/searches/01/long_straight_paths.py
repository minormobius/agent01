"""Exhaust all angles at three one-point gaps of the fifth ring."""

from math import isqrt
from itertools import product

from long_straight_122 import read, edges, Q, sub, norm2
from long_straight_19 import circle, terms
from long_straight_gates import blocked, valid, pin
from check import I, rat, dot, cross, add, scale


def complement(keep):
    # All endpoints are in thousandths of the half-angle parameter.
    ans = []
    for d, s in product((1, -1), repeat=2):
        start = 0
        for chart, side, a, b in sorted(keep):
            assert chart in (-1, 1) and side in (-1, 1)
            if (chart, side) != (d, s):
                continue
            assert start <= a < b <= 1000
            if start < a:
                ans.append((d, s, start, a))
            start = b
        if start < 1000:
            ans.append((d, s, start, 1000))
    return ans


def ray(p, edge, box):
    t, u, v = edge
    d, s, x, y = box
    return circle(sub(p[u], p[t]), sub(p[v], p[t]), d, I(x, y), s)


def pierces(p, rows):
    signs = {}
    for row in rows:
        ok = True
        for group in (row[:2], row[2:]):
            first = 0
            for key, parity in group:
                if key not in signs:
                    a, b, c, d = (p[j] for j in key)
                    z = dot(sub(d, a), cross(sub(b, a), sub(c, a)))
                    signs[key] = 1 if z.lo > 0 else -1 if z.hi < 0 else 0
                sign = signs[key]*parity
                if not sign or sign*first < 0:
                    ok = False
                    break
                first = sign
            if not ok:
                break
        if ok:
            return True
    return False


def joint(p, left, right, rows, *, test=pierces, depth_limit=32, retry=None):
    t = left[0][0]
    leaves = empty = 0

    def visit(l, r, depth=0):
        nonlocal leaves, empty
        a, b = ray(p, left[0], l), ray(p, right[0], r)
        q = dot(a, b)
        if 2*q.hi < -Q:
            empty += 1
            return
        if -Q < q.lo and q.hi < Q:
            # Restrict to the feasible part, allowing a double root.
            h = I(max(0, 2*Q+4*q.lo), 2*Q+4*q.hi)*(rat(1)-q).inv()
            k = h.root() if h.lo else I(0, isqrt(h.hi*Q)+1)
            base = p + [add(p[t], a), add(p[t], b)]
            for sign in (1, -1):
                z = add(add(a, b), scale(cross(a, b), rat(sign)*k))
                x = add(p[t], scale(z, (rat(2)*(rat(1)+q)).inv()))
                points = base + [x]
                if not test(points, rows) and not (retry and retry(points, rows, l, r)):
                    break
            else:
                leaves += 1
                return
        assert depth < depth_limit, (t, l, r)
        first = l[3]-l[2] >= r[3]-r[2]
        d, s, x, y = l if first else r
        m = (x+y)//2
        for child in ((d, s, x, m), (d, s, m, y)):
            visit(child if first else l, r if first else child, depth+1)

    def intervals(row):
        return [(d, s, x*(Q//1000), y*(Q//1000)) for d, s, x, y in row[2]]

    for l, r in product(intervals(left), intervals(right)):
        visit(l, r)
    return leaves, empty


def lock(p, f, recipe):
    assert (len(p), len(f)) == (232, 315)
    left, right, cases = recipe
    t, i, a = left[0]
    other, j, b = right[0]
    assert t == other and len({t, i, j, a, b}) == 5
    assert {face for face in f if t in face} == {
        tuple(sorted(tri)) for tri in ((t, i, a), (t, a, b), (t, b, j))}
    scope = set()
    angles = []
    for edge, tests, keep in (left, right):
        scope.update(edge)
        pool = f + [tuple(sorted((*edge[:2], 232)))]
        e = edges(pool)
        for case in tests:
            valid(case, pool, e)
            scope.update(case)
        angles.append(blocked(p, edge, tests, complement(keep)))
    pool = f + [tuple(sorted(tri)) for tri in
                ((t, i, 232), (t, j, 233), (t, 232, 234), (t, 233, 234))]
    e = edges(pool)
    for case in cases:
        valid(case, pool, e)
        scope.update(case)
    leaves = joint(p, left, right, [terms(*c) for c in cases])
    print("blocked center, angle filters, joint leaves and empty", t, angles, leaves)
    return scope - {232, 233, 234}


def necessity(p, f, data, expected):
    p, f = p[:232], f[:315]
    e = edges(f)
    pins = {int(i): row for i, row in data["pins"].items()}
    scopes = {}
    used = set()
    for rec in data["locks"]:
        t = rec[0][0][0]
        scope = lock(p, f, rec)
        enlarged = set(scope)
        for i in sorted(scope):
            if i in pins:
                enlarged.update(pin(p, f, e, i, pins[i]))
                used.add(i)
                continue
            # A possible isolated flip. Check the entire exclusion again.
            assert i in (104, 197)
            neighbors = sorted(j if i == k else k for j, k in e if i in (j, k))
            o, a, b = [p[j] for j in neighbors]
            enlarged.update(neighbors)
            n = cross(sub(a, o), sub(b, o))
            w = p.copy()
            w[i] = sub(p[i], scale(n, rat(2)*dot(n, sub(p[i], o))*norm2(n).inv()))
            print("rechecking after reflection at", i)
            assert lock(w, f, rec) == scope
        assert t not in scopes
        scopes[t] = enlarged
    assert set(scopes) == expected and used == set(pins)
    assert scopes[170].isdisjoint(set().union(*(s for t, s in scopes.items() if t != 170)))
    print("two required changes per enlarged set", {i: len(s) for i, s in scopes.items()})


def remote(p, f, data):
    from long_straight_122 import choose, extend
    repair = data["repair"]
    (targets, steps), = repair
    assert targets == [29]
    assert {i for i, _, _ in steps if i < 232} == {22, 23, 102, 103}
    assert [i for i, _, _ in steps[:3]] == [296, 297, 570]
    assert all(j < 232 or j in (296, 297) for _, a, _ in steps[:3] for j in a)
    q = p + [None]
    for i, a, guide in steps[:3]:
        q[i] = choose([q[j] for j in a], guide, 10**11)
    new = [v for v in f if 296 in v or 297 in v] + [(29, 296, 570), (29, 297, 570)]
    assert len(new) == 4
    seen = set()
    for face, case in data["hits"]:
        old = tuple(face)
        assert old in f and old not in seen and old not in new
        assert any(set(case[:2]) <= set(old) and tuple(sorted(case[2:])) == tri or
                   set(case[:2]) <= set(tri) and tuple(sorted(case[2:])) == old for tri in new)
        valid(case, [old]+new, edges([old]+new))
        assert pierces(q, [terms(*case)])
        seen.add(old)
    assert len(seen) == 11
    w, g = extend(p, f, repair)
    assert (len(w), len(g)) == (571, 777)


def verify():
    from long_straight_122 import samples, extend
    data = read("paths")
    for p, f in samples():
        necessity(p, f, data["122"], {27, 29, 170})
        remote(p, f, data)
        # Make the second comparison starting again at 122.
        groups = read("138")
        prefix = data["repair"][0][1][:3]
        assert not {i for _, row in groups for i, _, _ in row} & {
            j for _, a, _ in prefix for j in a if j < 232}
        q, g = extend(p, f, groups)
        assert len(q) == 602
        necessity(q, g, data["138"], {27, 170})
        steps = prefix[:2]+[[len(q), *prefix[2][1:]]]
        w, h = extend(q, g, [[[29], steps]])
        assert (len(w), len(h)) == (603, 825)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
