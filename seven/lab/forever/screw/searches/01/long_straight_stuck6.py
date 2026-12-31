"""An inclusion-maximal simultaneous placement of 136 single fans."""

from long_straight_compat6 import grow, together, complete, repair, start, read, partition
from long_straight_gates import valid, blocked, terms, edges
from long_straight_locks6 import joint, paired
from long_straight_paths import complement, ray
from long_straight_corner344 import blocked as factored
from check import Q, rat, scale, add, sub, cross, dot


def at_334(w, tests, left, right):
    # A, B are the two tips, Z the final ray and V the old ray toward 429.
    # Write Z-V = k N. The exact point k=0 is inadmissible.
    a, b, z, v = [sub(w[i], w[334]) for i in (1022, 1023, 1024, 429)]
    normal = cross(b, add(z, v))
    d = dot(a, normal)
    if d.lo <= 0 <= d.hi:
        return False
    k = (rat(1, 2)-dot(a, v)) * (d.inv() if d.lo > 0 else -(-d).inv())
    p = w[:-1] + [add(w[429], scale(normal, k))]
    for sign in (-1, 1):
        if (k.hi <= 0 if sign == 1 else k.lo >= 0):
            continue
        delta = {1024: (429, scale(normal, rat(sign)))}
        if not factored((p, delta), tests):
            return False
    return True


def frame(q, g):
    # Drop all unattached bridges and even the retained seed fan at 304.
    # Group the other fans into triples to expose each proof's dependencies.
    singles = partition(g)
    names = [t for t, _, _ in read("compat6")["fans"]]
    order = list(range(617))
    for k, t in enumerate(names):
        order.extend((*singles[t], 1002+k))
    ids = {i: j for j, i in enumerate(order)}
    assert len(ids) == len(order) == 1022
    f = [tuple(sorted(ids[i] for i in tri)) for tri in g if all(i in ids for i in tri)]
    assert len(f) == 847 + 4*135
    return [q[i] for i in order], f, names


def exclude(p, f, names, recipe):
    left, right, cases = recipe
    t, i, a = left[0]
    u, j, b = right[0]
    assert t == u and t not in names and t != 304
    assert len({t, i, j, a, b}) == 5
    assert {tri for tri in f if t in tri} == {
        tuple(sorted(r)) for r in ((t, i, a), (t, a, b), (t, b, j))}
    support = set()

    def validate(pool, tests):
        es = edges(pool)
        for case in tests:
            valid(case, pool, es)
            support.update(names[(v-617)//3] for v in case if 617 <= v < 1022)

    for edge, tests, keep in (left, right):
        validate(f + [tuple(sorted((*edge[:2], 1022)))], tests)
        blocked(p, edge, tests, complement(keep), tip=1022)
    new = [(t, i, 1022), (t, j, 1023), (t, 1022, 1024), (t, 1023, 1024)]
    validate(f + [tuple(sorted(r)) for r in new], cases)
    retry = None
    if t == 334:
        assert j == 429
        retry = at_334
    leaves = joint(p, left, right, [terms(*c) for c in cases],
                   test=paired, depth_limit=42, retry=retry)
    print("excluded, obstruction, leaves and empty", t, sorted(support), leaves)
    return t, support


def band(p, f, recipe):
    # The entire proof at 311 uses just one additional vertex, on 344--407.
    left, right, cases = recipe
    tests = left[1]+right[1]+cases
    assert {i for row in tests for i in row if 617 <= i < 1022} == {927}
    edge = (344, 407, 177)
    assert tuple(sorted(edge)) in f and (344, 407, 927) in f
    assert all(i < 617 or i >= 1022 for c in cases for i in c)
    w = list(p)
    for n in range(167, 189):
        box = (-1, -1, n*(Q//1000), (n+1)*(Q//1000))
        w[927] = add(p[344], ray(p, edge, box))
        for e, tests, keep in (left, right):
            blocked(w, e, tests, complement(keep), tip=1022)
    print("344--407 forbids 311 on chart (-1,-1), thousandths", 167, 189)


def minimum(clauses):
    if not clauses:
        return 0
    return 1 + min(minimum([s for s in clauses if i not in s])
                   for i in min(clauses, key=len))


def verify(q, g):
    p, f, names = frame(q, g)
    recipes = read("stuck6")
    results = [exclude(p, f, names, row) for row in recipes]
    band(p, f, next(row for row in recipes if row[0][0][0] == 311))
    assert {t for t, _ in results} == set(range(232, 379)) - set(names) - {304}
    cost = minimum([s for t, s in results])
    assert cost == 12
    print("minimum fans disrupted by these clauses", cost)
    return results


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify(*grow(*together(*complete(*repair(*start())))))
