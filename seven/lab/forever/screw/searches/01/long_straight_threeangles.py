"""One surviving root choice for each triple and continuous four-star controls."""

from itertools import combinations, product
from long_straight_gap567 import (together, complete, repair, start, read, blocked, tests,
                                  complement, paired, root, refine, Q, sub, dot, norm2,
                                  identify6, check_pairs)
from long_straight_pair6 import scope
from long_straight_fiveofsix import four, reflected, edges
from long_straight_paths import add, ray, pierces
from check import I, cross
from long_straight_193 import disjoint


# Center, axis, wings and their fixed neighbors, bounds in thousandths,
# common root sign and endpoints of the four-star control in millionths.
ROWS = [(311, 204, 205, 531, 530, 532, 533, -26, 47, 1, -24000, 45000),
        (343, 177, 178, 407, 344, 465, 464, -8, 154, 1, -7000, 152000),
        (344, 176, 177, 568, 569, 407, 343, -12, 4, -1, -10000, 2000)]


def mirror(p, f):
    # The pair 292/385 is forced in the three surviving supports.
    anchors = (106, 107, 434)
    w = reflected(p, 292, anchors, edges(f))
    w[292] = refine(w[292], *(w[j] for j in anchors))
    assert {(106, 291, 385), (106, 292, 385)} <= set(f)
    a = w[106], w[292], w[291]
    w[385] = root(*a, 1)
    assert pierces(w, tests(f, [[45, 77, 106, 291, 385]]))
    w[385] = refine(root(*a, -1), *a)
    return w


def turn(p, edge, d, l, h):
    # Signed fixed-point endpoints. The reference position at zero
    # remains in every enclosure that contains the origin.
    j, k, t = edge
    w = p.copy()
    w[t] = add(w[j], ray(p, edge, (d, 1, l, h)))
    return w


def roots(w, o, t, z):
    # None asks the caller to subdivide or use the other wing alone.
    a = w[o], w[t], w[z]
    q = dot(sub(w[t], w[o]), sub(w[z], w[o]))
    if 2*q.hi < -Q:
        return {}
    if 2*q.lo <= -Q or q.hi >= Q:
        return None
    out = {}
    for s in (1, -1):
        point = root(*a, s)
        mid = [I((v.lo+v.hi)//2, (v.lo+v.hi)//2) for v in point]
        r, u, v = [sub(mid, b) for b in a]
        det = dot(r, cross(u, v))
        out[s] = refine(point, *a) if det.lo > 0 or det.hi < 0 else point
    return out


def classify(w, f, args, data):
    t, j, k, x, a, y, b, low, high, sg, _, _ = args
    (edge, rows, keep), left, right, _ = data
    assert edge == [j, k, t]
    moving = {t, x, y}
    free = moving | {552, 553}
    assert {r for r in f if moving.intersection(r)} == {
        tuple(sorted(r)) for r in [(j, k, t), (j, t, x), (j, a, x), (k, t, y), (k, b, y)]}
    assert {j, k, a, b, 45, 77, 106, 107, 291, 292, 385, 434}.isdisjoint(free)
    assert free.isdisjoint(set().union(*rows))
    assert {y, 552, 553}.isdisjoint(set().union(*left))
    assert {x, 552, 553}.isdisjoint(set().union(*right))
    tests([r for r in f if free.isdisjoint(r)]+[(j, k, 617)], rows)
    print("center filter", t, blocked(w, edge, rows, complement(keep), tip=617))
    extra = [[343, 407, 178, 464, 465]] if t == 343 else []
    both = tests(f, left+right+extra)
    first, second = tests(f, left), tests(f, right)
    counts = [0]*4

    def surviving(v, site, choices, contacts):
        if choices is None:
            return None
        out = {}
        for sign, point in choices.items():
            u = v.copy()
            u[site] = point
            if not paired(u, contacts):
                out[sign] = point
        return out

    def visit(d, l, h, allow, depth=0):
        v = turn(w, edge, d, l, h)
        X = surviving(v, x, roots(v, j, t, a), first)
        if X == {}:
            counts[0] += 1
            return
        Y = surviving(v, y, roots(v, k, t, b), second)
        if Y == {}:
            counts[1] += 1
            return
        if X and Y:
            for u, z in product(X, Y):
                if allow and (u, z) == (sg, sg):
                    continue
                v[x], v[y] = X[u], Y[z]
                if not paired(v, both):
                    break
            else:
                counts[2+int(allow and sg in X and sg in Y)] += 1
                return
        m = (l+h)//2
        assert l < m < h and depth < 22, (t, d, l/Q, h/Q)
        visit(d, l, m, allow, depth+1)
        visit(d, m, h, allow, depth+1)

    for d, s, l, h in keep:
        l, h = sorted((s*l, s*h))
        cuts = [l]+[v for v in (low, high) if d == 1 and l < v < h]+[h]
        for lo, hi in zip(cuts, cuts[1:]):
            visit(d, lo*(Q//1000), hi*(Q//1000), d == 1 and low <= lo < hi <= high)
    print("center, left, right, joint, retained", t, *counts)
    return counts


def old_clash(p, f):
    # At these turns the old 345 bridge obstructs the changed fifth disk.
    # Only the new point 627 is needed. Its two anchors stay fixed.
    x, y = (205, 311, 532), (345, 569, 627)
    rows = tests(f, [(*e, *t) for u, t in ((x, y), (y, x)) for e in combinations(u, 2)])
    unit = Q//10**6

    def visit(l, h):
        w = turn(p, [204, 205, 311], 1, l*unit, h*unit)
        w[532] = roots(w, 205, 311, 533)[1]
        if pierces(w, rows):
            return 1
        m = (l+h)//2
        assert l < m < h
        return visit(l, m)+visit(m, h)

    print("old bridge contact intervals", visit(28000, 47000))


def retune(p, f):
    assert (345, 569, 627) in f and (176, 345, 569) in f
    assert {r for r in f if {627, 628}.intersection(r)} == {
        (345, 569, 627), (345, 626, 628), (345, 627, 628)}
    unit = Q//10**7

    def move(l, h):
        v = p.copy()
        v[627] = add(v[345], ray(p, [345, 569, 176], (-1, 1, l*unit, h*unit)))
        v[628] = roots(v, 345, 626, 627)[1]
        return v

    # Same chart and last root as four(). The first parameter is 77967.
    cuts = [77967, 93983, 101991, 110000]
    for l, h in zip(cuts, cuts[1:]):
        check_pairs(move(l, h), f, {627, 628})
    v = move(110000, 110000)
    assert norm2(sub(v[627], p[627])).lo > 0
    check_pairs(v, f, {627, 628})
    return v


def combine(groups):
    # All unchanged pairs and pairs with only one moving triple have
    # been checked. No face or unit edge joins the two moving triples.
    left, source, first = groups[311]
    for t in (343, 344):
        right, target, second = groups[t]
        assert left.isdisjoint(right)
        assert len(source) == len(target) == 5 and source.isdisjoint(target)
        count = 0
        for a, b in product(first, second):
            v = a.copy()
            for i in right:
                v[i] = b[i]
            for x, y in product(source, target):
                disjoint(v, x, y)
                count += 1
        print("simultaneous with 311, boxes, pairs", t, len(first)*len(second), count)


def controls(q, g, data):
    # The pair scopes are needed by the earlier construction. No lower
    # bound depends on its output in this proof.
    pairs = read("pair6")
    scopes = [scope(a) | scope(b) for a, b in zip(pairs[::2], pairs[1::2])]
    p, f = four(q, g, scopes)
    counts = identify6(p, f)
    assert {i for i, n in counts.items() if n == 7} == set(range(232)) | {235, 236, 291, 345}
    old_clash(p, f)
    p = retune(p, f)
    groups = {}
    for row, record in zip(ROWS, data, strict=True):
        t, j, k, x, a, y, b, _, _, sg, lo, hi = row
        changed = {t, x, y}
        assert all(changed.isdisjoint(face) for face in f[847:])
        cuts = record[-1]
        assert (cuts[0], cuts[-1]) == (lo, hi)
        unit = Q//10**6
        bands = []
        groups[t] = changed, {r for r in f if changed.intersection(r)}, bands
        total = fine = 0
        for l, h in zip(cuts, cuts[1:]):
            assert l < h
            v = turn(p, [j, k, t], 1, l*unit, h*unit)
            v[x] = roots(v, j, t, a)[sg]
            v[y] = roots(v, k, t, b)[sg]
            bands.append(v)
            n, m = check_pairs(v, f, changed)
            total += n
            fine += m
        for z in (lo, hi):
            v = turn(p, [j, k, t], 1, z*unit, z*unit)
            v[x] = roots(v, j, t, a)[sg]
            v[y] = roots(v, k, t, b)[sg]
            assert all(norm2(sub(v[i], q[i])).lo > 0 for i in changed)
        print("control, intervals, contacts, overlaps", t, len(cuts)-1, total, fine)
    combine(groups)


def three(q, g):
    p, f = q[:617], g[:847]
    assert Q % 10**7 == 0 and (len(p), len(f)) == (617, 847)
    rest = [r for r in read("remaining8") if not r["with292"]]
    assert all(r["pair"] == [292, 385] for r in rest)
    assert [r["triple"] for r in rest] == [sorted((r[0], r[3], r[5])) for r in ROWS]
    data = read("threeangles")
    w = mirror(p, f)
    for args, entry in zip(ROWS, data, strict=True):
        classify(w, f, args, entry)
    controls(q, g, data)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    three(*together(*complete(*repair(*start()))))
