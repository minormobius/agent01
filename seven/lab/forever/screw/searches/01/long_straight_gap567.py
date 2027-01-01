"""A forbidden interval for displacement of 567 at seven changes with 292."""

from long_straight_partners345 import together, complete, repair, start, read, enclose
from long_straight_free531 import (tests, blocked, complement, adjacent, paired,
                                  root, identify6, check_pairs, Q, rat, sub, norm2)
from long_straight_fiveofsix import refine
from check import dot, cross


def solve(p, edge, lo, hi, site, anchor, sign):
    w = enclose(p, edge, lo, hi)
    a = w[175], w[anchor], w[edge[2]]
    w[site] = refine(root(*a, sign), *a)
    return w


def initial(p, f, h, free):
    edge, rows, keep = h
    assert tuple(edge) in f and edge[2] in free and set(edge[:2]).isdisjoint(free)
    assert free.isdisjoint(set().union(*rows))
    pool = [r for r in f if free.isdisjoint(r)] + [(*edge[:2], 617)]
    tests(pool, rows)
    print("old", edge, blocked(p, edge, rows, complement(keep), tip=617))


def intervals(p, f, h, contacts, site, anchor, parts, free):
    edge = h[0]
    used = set()
    for d, s, l, r, signs in parts:
        used |= adjacent(p, f, edge, (d, s, l*(Q//1000), r*(Q//1000)),
                         [site, anchor, contacts], signs=signs, test=paired)
    assert used.isdisjoint(free)


def pair(p, f, h, contacts, free):
    edge = h[0]
    assert edge == [175, 345, 566]
    assert h[2] == [[-1, 1, 33, 38], [1, -1, 0, 715], [1, 1, 0, 143]]
    initial(p, f, h, free)
    intervals(p, f, h, contacts, 567, 346, [
        (-1, 1, 33, 38, (1, -1)), (1, -1, 0, 11, (-1,)),
        (1, -1, 11, 510, (1, -1)), (1, -1, 510, 715, (1,)),
        (1, 1, 0, 143, (-1,))], free)
    # Express the solved point on its own circle about 175--346.
    assert (175, 346, 567) in f and 346 not in free
    axis, guide = sub(p[346], p[175]), sub(p[567], p[175])
    for lo, hi, sign, low, high in [(-11, 143, 1, -163, 15), (-715, -510, -1, -920, -695)]:
        values = []
        for k in range(lo, hi, 5):
            w = solve(p, edge, k, min(k+5, hi), 567, 346, sign)
            v = sub(w[567], w[175])
            den = rat(1, 2)+dot(guide, v)
            assert den.lo > 0
            z = dot(cross(axis, guide), v)*den.inv()
            assert low*Q < 1000*z.lo <= 1000*z.hi < high*Q
            values.append(z)
        print("turn at 567", len(values), min(z.lo for z in values)/Q,
              max(z.hi for z in values)/Q)


def triple(p, f, h, contacts, free):
    assert h[0] == [175, 566, 567]
    assert h[2] == [[1, -1, 0, 14], [1, -1, 691, 817], [1, 1, 0, 129]]
    initial(p, f, h, free)
    intervals(p, f, h, contacts, 346, 171, [
        (1, -1, 707, 817, (1, -1)), (1, 1, 20, 129, (1, -1)),
        (1, -1, 691, 707, (1,))], free)


def controls(p, f):
    pair_sites = {566, 567}
    triple_sites = {346, 405, 567}
    assert {t for t in f if pair_sites.intersection(t)} == {
        (175, 345, 566), (175, 346, 567), (175, 566, 567)}
    assert {t for t in f if triple_sites.intersection(t)} == {
        (171, 175, 346), (171, 346, 405), (171, 347, 405), (175, 346, 567), (175, 566, 567)}
    for t, sites in [(100, pair_sites), (-650, pair_sites),
                     (-9, triple_sites), (-699, triple_sites)]:
        if sites == pair_sites:
            w = solve(p, [175, 345, 566], t, t, 567, 346, 1 if t > 0 else -1)
        else:
            w = solve(p, [175, 566, 567], t, t, 346, 171, -1)
            a = w[171], w[347], w[346]
            w[405] = refine(root(*a, -1), *a)
        assert all(norm2(sub(w[i], p[i])).lo > 0 for i in sites)
        d = norm2(sub(w[567], p[567]))
        if t < -500:
            assert 984**2*Q < 10**6*d.lo <= 10**6*d.hi < 1173**2*Q
        else:
            assert 10**6*d.hi < 279**2*Q
        print("control", t, "squared displacement", d.lo/Q, d.hi/Q)
        identify6(w, f)
        check_pairs(w, f, sites)


def gap(q, g):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    rows = [r for r in read("remaining8") if r["with292"]]
    assert len(rows) == 5
    a = [r for r in rows if r["pair"] == [566, 567]]
    b = [r for r in rows if r["triple"] == [346, 405, 567]]
    assert len(a) == 3 and len(b) == 2 and all((r in a) != (r in b) for r in rows)
    h, cases, other, more = read("gap567")
    for group, proof, data, contacts in [(a, pair, h, cases), (b, triple, other, more)]:
        free = {552, 553}.union(*(r["pair"]+r["triple"] for r in group))
        proof(p, f, data, contacts, free)
    # d^2 = 3 z^2/(1+z^2). Integer comparisons for the outer ranges.
    assert 3*163**2*10**6 < 279**2*(10**6+163**2)
    assert 3*691**2*10**6 > 984**2*(10**6+691**2)
    assert 3*920**2*10**6 < 1173**2*(10**6+920**2)
    controls(p, f)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    gap(*together(*complete(*repair(*start()))))
