"""A third continuous angle at 312 and 268. Each test frees a fifth-ring site."""

import json
from pathlib import Path
from math import isqrt

from long_straight_14edits import (improve, complete, repair, start, classify, check,
                                    augment, candidates, exclude, factored, edges)
from long_straight_gates import blocked, valid, terms
from long_straight_paths import complement, ray, pierces
from check import Q, I, rat, add, sub, scale, dot, cross


def adjacent(p, f, edge, box, data, *, signs=(1, -1), test=pierces):
    """Rule out the selected roots of an adjacent old site on an interval."""
    assert signs in ((1, -1), (-1,), (1,))
    u, _, k = edge
    j, m, cases = data
    assert len({u, k, j, m}) == 4
    es = edges(f)
    assert tuple(sorted((u, m))) in es
    assert all(tuple(sorted((i, j))) in es for i in (u, m, k))
    scope = {u, m}
    rows = []
    for case in cases:
        valid(case, f, es)
        scope.update(case)
        rows.append(terms(*case))
    a = sub(p[m], p[u])

    def visit(z, depth=0):
        b = ray(p, edge, z)
        q = dot(a, b)
        if 2*q.hi < -Q:
            return 1
        if -Q < q.lo and q.hi < Q:
            h = I(max(0, 2*Q+4*q.lo), 2*Q+4*q.hi)*(rat(1)-q).inv()
            r = h.root() if h.lo else I(0, isqrt(h.hi*Q)+1)
            w = p.copy()
            w[k] = add(p[u], b)
            for sign in signs:
                x = add(add(a, b), scale(cross(a, b), rat(sign)*r))
                w[j] = add(p[u], scale(x, (rat(2)*(rat(1)+q)).inv()))
                if not test(w, rows):
                    break
            else:
                return 1
        assert depth < 24, (edge, z)
        d, s, l, r = z
        mid = (l+r)//2
        return visit((d, s, l, mid), depth+1) + visit((d, s, mid, r), depth+1)

    count = visit(box)
    print("adjacent site, terminal intervals", j, count)
    return scope - {j, k}


def swing(p, f, data):
    edge, tests, recipes, bands = data
    u, t, k = edge
    assert tuple(sorted(edge)) in f and len(set(edge)) == 3
    # Use old k only as angular origin. Rename the actual k to 617 here.
    pool = [tri for tri in f if k not in tri] + [tuple(sorted((u, t, 617)))]
    es = edges(pool)
    scope = {u, t}
    for case in tests:
        valid(case, pool, es)
        scope.update(case)
    keep = [row[:4] for row in bands]
    assert any(d == 1 and a == 0 for d, s, a, b in keep)
    stats = blocked(p, edge, tests, complement(keep), tip=617)
    print("swing, first angle leaves and paired", edge, stats)
    assert Q % 1000 == 0
    for d, s, a, b, index in bands:
        box = d, s, a*(Q//1000), b*(Q//1000)
        recipe = recipes[index]
        if isinstance(recipe[0], int):
            used = adjacent(p, f, edge, box, recipe)
        else:
            w = p.copy()
            w[k] = add(p[u], ray(p, edge, box))
            center, used = exclude(w, f, recipe, cover=factored)
            assert center == t
        scope.update(used)
    return scope - {k, 617}


def swings(p, f):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    return [swing(p, f, d) for d in data]


def enumerate_sets(required, rules, budget):
    from long_straight_14edits import reduced, ball, reference, exclude_small
    _, h = reference()
    fixed = set()
    found = []
    for radius in range(6):
        layer = ball(h, 5, radius) - fixed
        sets, pins = reduced(required, rules, fixed)
        supports = []
        # If a smaller solution is found, exclude_small asserts instead of
        # recording it. In the last layer no forced label is needed.
        if radius < 5:
            count = sum(exclude_small(sets, pins, budget, [i], supports=supports)
                        for i in sorted(layer))
        else:
            assert fixed == set(range(232))
            count = exclude_small(sets, pins, budget, supports=supports)
        found.append(set(supports))
        print("first layer, nodes, distinct sets", radius, count, len(found[-1]))
        fixed.update(layer)
    assert fixed == set(range(617))
    return found


def bound(required, rules):
    found = enumerate_sets(required, rules, 16)
    assert list(map(len, found)) == [0, 0, 0, 0, 474, 7584]
    assert all(set(x).intersection(range(232)) == {205} for x in found[4])
    assert set.intersection(*map(set, found[4])) == {205, 311, 312, 532, 533}
    assert not set.intersection(*map(set, found[5]))
    total = found[4] | found[5]
    print("sixteen-position candidates", len(total))
    return total


def certify(q, g):
    scopes = classify(q, g)
    rules = check(q, g, scopes)
    p, f = q[:617], g[:847]
    required = augment(p, f, scopes, rules)
    previous = candidates(required, rules)
    left, right = swings(p, f)
    assert all(left.isdisjoint(s) and right.isdisjoint(s) for s in previous)
    return bound(required+[left, right], rules)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    certify(*improve(*complete(*repair(*start()))))
