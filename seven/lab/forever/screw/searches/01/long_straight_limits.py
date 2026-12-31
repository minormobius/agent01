"""Individual capacity of the tips exposed by the 169 construction."""

from long_straight_assemble import bank, changes, unpack, stage as join, spacing
from long_straight_restore import (
    here,
    json,
    base,
    baseline,
    req,
    rows,
    faces,
    levels,
    bands,
    start,
    boundary,
    grow,
    realize,
    pairs,
    box,
    lifted,
    Q,
    move,
)
from long_straight8_cuts import check_fan
from long_straight import tower, canonical
from long_28 import sub, dot, cross
from long_free import middle_alternative
from types import SimpleNamespace

data = json.loads((here / "long_straight_limits.json").read_text())
order = tower(10)[3]
fans = {v: [start + i - 1, start + i] for i, v in enumerate(order) if v in req[11]}
for t in bands[11]:
    if t not in boundary:
        fans[rows[t][0][0]].append(t)


def guides169():
    g = baseline | unpack(bank["first"])
    for stage in bank["stages"]:
        for patch in stage.values():
            g.update(unpack(patch))
    return g


def setup(check=False):
    g = guides169()
    state = realize(changes(g))
    p, ext, full, edges = state
    assert len(full) == 169 and edges == boundary
    if check:
        edits = data["together"]
        assert set(edits) == {"9387", "9434"}
        assert all(int(t) >= start for patch in edits.values() for t in patch)
        after, _ = join(state, g, edits)
        assert len(after[2]) == 171
        spacing([state, after])
    p = p[:start] + [None] * (len(p) - start)
    fixed = [f for f in ext if all(t < start for t, m in f)]
    assert len(fixed) == 518
    return p, fixed, set(req[11]) - full


def cross_corner(L, R):
    """A change of side through the union of two old face cones."""
    assert L.center == R.args[1] == (9432, 0)
    assert fans[9432] == [24694, 24695, 39958]
    assert (L.tip, R.args[2]) == (24694, 24695)
    assert L.top == (15262, 0) and R.top == (5830, 0)
    P, B, Z = [sub(L.point((t, 0)), L.O) for t in (3602, 15263, 5830)]

    def coords(x):
        return dot(x, cross(B, Z)), dot(x, cross(Z, P)), dot(x, cross(P, B))

    assert coords(P)[0].lo > 0
    # At U=P the new triangle would duplicate the old one.
    for j, (u, _) in enumerate(L.U):
        if not j and L.apex is not None:
            assert L.apex == (3602, 0)
            continue
        a, b, c = coords(u)
        assert a.lo > 0 and b.hi < 0 and c.lo > 0
    for x in L.X:
        a, b, c = coords(x)
        assert c.lo > 0 and (c + a).lo > 0 and (c + b).lo > 0
    for v in R.X:
        a, b, c = coords(v)
        assert a.lo > 0 and b.lo > 0 and (c + a).lo > 0 and (c + b).lo > 0


def excludes(p, fixed):
    core = base() + fixed
    # Keep the original tower faces incident to these 233 centers.
    window = [f for f in faces if any(i in fans for i, m in f)]
    names = {canonical(f) for f in core}

    def known(f):
        g = tuple(map(tuple, f))
        assert canonical(g) in names and all(t < 377 or m == 0 for t, m in g)
        return g

    assert all(
        tuple((t, 0) for t in f) in core
        for f in [(3602, 5830, 9432), (5830, 9432, 15263)]
    )

    def alternatives(L, R):
        j, (test, a, test2, b) = next(extra)
        assert j in (0, 1)
        assert (L.center, R.center) == ((15247, 0),) * 2
        assert fans[15247] == [24669, 24670, 39917, 39918]
        A = L if j else R
        assert A.tip == fans[15247][1 - j]
        labels = A.center, (fans[15247][3 - j], 0), (A.tip, 0)

        def witness(pair, weak):
            face, code = pair
            assert 0 <= code < 6
            return middle_alternative(
                A,
                SimpleNamespace(X=[u for u, _ in A.U]),
                labels,
                (known(face), code),
                weak,
            )

        ids, s = witness(test, a)
        assert witness(test2, b) == (ids, -s)

    extra = iter(data["side"])
    results = {}
    for label, (reverse, cert) in data["cuts"].items():
        v = int(label)
        assert reverse == 0
        reads = set()
        a, b, c = check_fan(
            v,
            cert,
            Q // 10**7,
            p,
            core,
            rows,
            window,
            fans,
            order,
            known,
            reads=reads,
            remote={9432: cross_corner, 15247: alternatives}.get(v),
        )
        assert c["remote"] == {9432: 6, 15247: 16}.get(v, 0)
        assert all(t < start for t, m in reads)
        support = {t for t, m in reads if levels[t] == 10}
        assert v in support and support <= set(bands[10])
        results[v] = a * b + c["split"], support
        print("cut", v, results[v][0], len(support), flush=True)
    assert next(extra, None) is None
    cells = sum(n for n, s in results.values())
    print("total cuts", len(results), "cells", cells, flush=True)
    assert len(results) == 33 and cells == 7056
    return [s for n, s in results.values()]


def solos(p, fixed):
    previous = [box(lifted(p, f, m)) for f in base() for m in range(-9, 10)] + [
        box(lifted(p, f, 0)) for f in fixed
    ]
    known = set(map(canonical, faces))
    for label, guide in data["solo"].items():
        v = int(label)
        a, b, *private = fans[v]
        assert set(map(int, guide)) == set(fans[v])
        z = p[:]
        grow(z, rows, unpack(guide))
        path = [a, *private, b]
        new = [(*rows[t], (t, 0)) for t in (a, b)] + [
            ((v, 0), (i, 0), (j, 0)) for i, j in zip(path, path[1:])
        ]
        assert (
            set(map(canonical, new)) <= known
            and len(new) + sum((v, 0) in f for f in fixed) == 7
        )
        zs = [move(z[i], m)[2] for f in base() + fixed + new for i, m in f]
        assert max(r.hi for r in zs) - min(r.lo for r in zs) < 10 * Q
        cells = [box(lifted(z, f, 0)) for f in new]
        for i, bx in enumerate(cells):
            pairs([bx], cells[:i])
        pairs(cells, previous)
    print("individual witnesses", len(data["solo"]), flush=True)


def expand(a):
    a = set(a)
    for v in sorted(bands[10], reverse=True):
        if v in a:
            assert all(i < v for i, m in rows[v])
            a.update(i for i, m in rows[v] if levels[i] == 10)
    return a


def curve(groups):
    masks = {v: sum(1 << k for k, s in enumerate(groups) if v in s) for v in bands[10]}
    allsets = sorted(set(masks.values()) - {0}, key=int.bit_count, reverse=True)
    choices = [t for t in allsets if not any(t != u and (u & t) == t for u in allsets)]
    assert all(groups)
    achieved = {0}
    result = []
    while True:
        best = max(a.bit_count() for a in achieved)
        result.append(233 - len(groups) + best)

        if best == len(groups):
            return result
        achieved.update({a | b for a in achieved for b in choices if b & ~a})


def run():
    p, fixed, gaps = setup(check=True)
    blocked = set(map(int, data["cuts"]))
    possible = set(map(int, data["solo"]))
    assert blocked.isdisjoint(possible) and blocked | possible == gaps
    assert len(blocked) == 33 and len(possible) == 31
    groups = excludes(p, fixed)
    by_position = curve(groups)
    by_guide = curve(list(map(expand, groups)))
    assert by_position == [200, 209, 215, 220, 224, 227, 230, 232, 233]
    assert by_guide == [200, 212, 218, 222, 226, 230, 232, 233]
    print("vertex bounds", by_position, flush=True)
    print("guide bounds", by_guide, flush=True)
    solos(p, fixed)
    print("all 64 classified")


if __name__ == "__main__":
    run()
