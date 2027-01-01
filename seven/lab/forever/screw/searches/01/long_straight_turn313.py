"""An obstruction at 311 and 344 across the whole old turn at 313."""

from long_straight_mirror314 import (cover, compiler, read, tests, scope, filters, trial, reject,
                                     clash, blocked, complement, paired, adjacent, root, Q, add,
                                     ray, identify6, check_pairs, choose, sub, norm2, witnesses,
                                     together, complete, repair, start)


def turn(p, lo, hi):
    # Endpoints in ten-thousandths, including the original position at zero.
    w = p.copy()
    v = ray(p, (206, 207, 313), (1, 1, lo*(Q//10000), hi*(Q//10000)))
    w[313] = add(w[206], v)
    w[534] = root(w[207], w[535], w[313], 1)
    return w


def controls(p, f):
    changed = {313, 415, 534}
    assert {t for t in f if changed.intersection(t)} == {
        (206, 207, 313), (206, 312, 415), (206, 313, 415),
        (207, 313, 534), (207, 534, 535)}
    for sign in (1, -1):
        w = turn(p, -340, -340)
        w[415] = root(w[206], w[312], w[313], sign)
        assert all(norm2(sub(w[i], p[i])).lo > 0 for i in changed)
        for t, arms in [
                (311, next(z[2] for z in witnesses() if z[0] == 311)),
                (344, [(344, 568, [32677728615, 9789057250, -7568918103]),
                       (344, 407, [26277068458, 5722925165, -20076566928])])]:
            q, g = w.copy(), f.copy()
            for j, i, guide in arms:
                assert j == t
                g.append((t, i, len(q)))
                q.append(choose([q[t], q[i]], guide, 10**10))
            q.append(root(q[t], q[617], q[618], 1))
            g.extend([(t, 617, 619), (t, 618, 619)])
            assert identify6(q, g)[t] == 7
            check_pairs(q, g, changed | {617, 618, 619})


def bound(p, f):
    (edge, rows, keep), contacts, more = read("turn313")
    assert edge == [206, 207, 313] and tuple(edge) in f
    assert keep == [[-1, -1, 0, 135], [-1, 1, 0, 6], [1, -1, 0, 37], [1, 1, 0, 30]]
    pool = [t for t in f if {313, 415, 534}.isdisjoint(t)] + [(206, 207, 617)]
    tests(pool, rows)
    print("old 313", blocked(p, edge, rows, complement(keep), tip=617))
    used = set(edge[:2]).union(*rows) - {617}
    assert len(contacts) == len(keep)
    for (d, s, lo, hi), cases in zip(keep, contacts):
        # Reversing the axis negates the signed parameter.
        arc = d, -s, lo*(Q//1000), hi*(Q//1000)
        signs = (1, -1) if d == -1 else (-1,)
        used |= adjacent(p, f, [207, 206, 313], arc, [534, 535, cases], signs=signs, test=paired)
    return used, more


def last(p, f, first, second):
    l, r, cases = first
    a, b, other = second
    assert l[0] == [311, 531, 204] and r[0] == [311, 532, 205]
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    assert b[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    assert len(l[2]) >= 4 and l[2][0][:2] == [-1, -1] and l[2][3][:2] == [1, 1]
    reject(p, l, r, trial(f, 311, 531, 532, 617, cases), l[2][1:3], r[2])
    rows = trial(f, 344, 568, 407, 617, other)
    for arc in a[2]:
        reject(p, a, b, rows, [arc], [b[2][1], [-1, -1, 600, 1000]])
    for arc in (l[2][0], l[2][3]):
        clash(p, f, (l[0], tuple(arc)), (b[0], (-1, -1, 166, 600)))
    clash(p, f, (l[0], tuple(l[2][3])), (b[0], tuple(b[2][-1])))


def force(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 10000 == 0
    used, more = bound(p, f)
    controls(p, f)
    _, _, first, second = read("turn534")
    l, r, cases = first
    a, b, _ = second
    l[1] = [t for t in l[1] if 415 not in t] + [[311, 617, 203, 204, 310], [311, 617, 204, 310, 530]]
    cases[:] = [t for t in cases if 415 not in t] + more
    l[2] = [[-1, -1, 205, 1000], [1, 1, 0, 10], [1, 1, 68, 73], [1, 1, 728, 1000],
            [-1, 1, 800, 1000], [1, -1, 725, 1000]]
    a[2] = [[-1, 1, 710, 905], [1, -1, 0, 24]]
    cuts = [-370, -365, -360, -350, -340, -320, -300, -250, -200, -100, 0, 150, 300]
    for lo, hi in zip(cuts, cuts[1:]):
        w = turn(p, lo, hi)
        filters(w, f, l, r)
        filters(w, f, a, b)

    last(turn(p, -370, 300), f, first, second)
    with compiler(fine) as exe:
        for (lo, hi), local, joint in [
                ((-370, -200), (6, 194, 4, 0, 96), (3, 533, 0, 40, 228)),
                ((-200, 0), (6, 56, 4, 0, 27), (3, 237, 0, 15, 105)),
                ((0, 300), (6, 6, 4, 0, 2), (3, 625, 0, 12, 302))]:
            w = turn(p, lo, hi)
            # No terminal rectangle uses 344 in this first check. Thus
            # the two extra arcs fail regardless of the 344 bridge.
            assert cover(w, cases, f, l[2][4:], r[2], b[2][-1], fine, binary=exe) == local
            assert local[3] == 0
            assert cover(w, cases, f, l[2][:1], r[2], b[2][-1], fine, binary=exe) == joint
    used |= scope(first) | scope(second)
    assert used.isdisjoint({415, 292, 385, 550, 551, 566, 567, 600, 601, 552, 553})
    used -= {313, 534}
    assert len(used) == 41
    print("fixed positions excluding 311 and 344", len(used), sorted(used))
    return used


def reduce313(q, g, rows, *, fine=False):
    used = force(q, g, fine=fine)
    rest = [r for r in rows if used.intersection(r["pair"]+r["triple"]+[552, 553])]
    assert (len(rows), len(rest), sum(r["with292"] for r in rest)) == (38, 34, 29)
    assert all(313 not in r["triple"] for r in rest)
    print("remaining, with 292", len(rest), sum(r["with292"] for r in rest))
    return rest


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    from long_straight_mirror346 import reduce346
    from long_straight_mirror314 import reduce314
    q, g = together(*complete(*repair(*start())))
    reduce313(q, g, reduce314(q, g, reduce346(q, g)))
