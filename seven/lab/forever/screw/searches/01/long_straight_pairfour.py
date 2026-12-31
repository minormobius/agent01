"""Four changed labels leave four supports, each with two free angles."""

from itertools import product

from long_straight_paircost import cost, verify, read, together, complete, repair, start
from long_straight_pair6 import project, scope, clash, tests, filters, trial, reject
from long_straight_twomove import repair_pair
from long_straight_repair6 import reflected, edges
from long_straight_paths import pierces
from long_straight_gaps6 import third
from check import sub, dot, Q


def roots(p, f, i, j, rows, others):
    es = edges(f)

    def neighbors(t):
        return {a if b == t else b for a, b in es if t in (a, b)}

    h = neighbors(i) - {j}
    m = neighbors(j) - {i}
    assert j in neighbors(i) and len(h) == 3 and len(m) == 2
    assert others.isdisjoint(h | m)
    used = h | m
    w = reflected(p, i, sorted(h), es)
    o, = h & m
    b, = m - {o}
    if not rows:
        # Two points one unit from o cannot have a common unit neighbor
        # with o when their squared distance exceeds three.
        assert 2*dot(sub(w[i], w[o]), sub(w[b], w[o])).hi < -Q
        return used
    assert len(rows) == 2
    for s, row in zip((1, -1), rows):
        z = w.copy()
        z[j] = third(w[o], w[i], w[b], s)
        if row is not None:
            used.update(row)
            assert others.isdisjoint(row)
            assert pierces(z, tests(f, [row]))
        else:
            assert (i, j, s) == (234, 386, 1)
            a, b_record = read("pair6")[2:4]
            a[0][1] = [[112, 378, 235, 591, 617], [115, 590, 235, 591, 617],
                       [124, 391, 235, 591, 617], [233, 386, 235, 591, 617],
                       [235, 617, 111, 112, 378], [235, 617, 117, 236, 388]]
            used.update(scope(a) | scope(b_record))
            assert others.isdisjoint(used)
            clash(z, f, project(z, f, a), project(z, f, b_record))
    return used - {i, j}


def without532(p, f):
    # Repeat the projections after discarding all tests using 532 or 533.
    a, b = read("skip532")
    left, right, cases = a
    assert left[0] == [291, 551, 105] and right[0] == [291, 385, 106]
    assert left[2] == read("pair6")[0][0][2]
    assert right[2] == [[-1, -1, 322, 426], [-1, -1, 443, 518], [1, -1, 0, 49]]
    filters(p, f, left, right)
    rows = trial(f, 291, 551, 385, 617, cases)
    reject(p, left, right, rows, left[2], right[2][1:2])
    # For the original right ranges we already checked all these joint
    # rejections. No old right-angle filter is needed for this inference.
    assert all(row in cases for row in read("pair6")[0][2])
    x = right[0], (-1, -1, 322, 372)

    left, right, cases = b
    assert left[0] == [345, 566, 175] and right[0] == [345, 569, 176]
    assert right[2] == [[-1, -1, 0, 24], [-1, 1, 0, 118], [1, 1, 0, 16]]
    filters(p, f, left, right)
    rows = trial(f, 345, 566, 569, 617, cases)
    reject(p, left, right, rows, left[2], [[-1, 1, 52, 118]])
    reject(p, left, right, rows, left[2], right[2][2:])
    for s, h in ((-1, 24), (1, 52)):
        clash(p, f, x, (right[0], (-1, s, 0, h)))
    return scope(a) | scope(b)


def narrow(q, g, supports):
    p, f = q[:617], g[:847]
    implications = []
    candidates = set(supports)
    data = read("pairfour")
    assert len(candidates) == 350
    for i, j, rows in data:
        hit = {r for r in candidates if {i, j} <= set(r)}
        assert hit
        others = set().union(*hit) - {i, j}
        implications.append((i, roots(p, f, i, j, rows, others)))
        candidates -= hit
    print("after discrete pairs", len(candidates))
    left = [(552, 553), (588, 589), (590, 591), (592, 593)]
    right = [(532, 533), (566, 567), (568, 569)]
    assert candidates == {tuple(sorted(a+b)) for a, b in product(left, right)}

    # The 311/344 proof still works without 566 and 567. The eight
    # possible labels in the first group are already absent.
    a, b = read("pair6")[4:]
    a[1][1] = [r for r in a[1][1] if {566, 567}.isdisjoint(r)]
    a[2] = [r for r in a[2] if {566, 567}.isdisjoint(r)]
    used = scope(a) | scope(b)
    clash(p, f, project(p, f, a), project(p, f, b))
    candidates = {r for r in candidates if not used.isdisjoint(r)}
    assert candidates == {tuple(sorted(x+y)) for x, y in product(left, right[::2])}
    print("without 566/567", len(candidates))
    extra = without532(p, f)
    candidates = {r for r in candidates if not extra.isdisjoint(r)}
    assert candidates == {tuple(sorted(x+(568, 569))) for x in left}
    print("after both reductions", sorted(candidates))
    return implications, [used, extra], candidates


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    scopes = verify(q, g)
    repair_pair(q, g, scopes)
    narrow(q, g, cost(q, g, scopes))
