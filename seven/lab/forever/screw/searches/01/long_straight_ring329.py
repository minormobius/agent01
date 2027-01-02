"""Carry the single patch reflection at 874 through both full bridge rings."""

import json
from pathlib import Path

import long_straight_open656 as patch
from long_straight_pair523 import crossing, five, hinges, tri

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def refit(base, rows, add, *, point=five.point):
    """Replace any number of bridges and fans, preserving every complete star."""
    p, h = base
    v, g = p.copy(), h.copy()
    bridges = {k: (a, b) for a, b, k in h[847:1232]}
    assert set(bridges) == set(range(617, 1002))
    tips = {t: {k for k, e in bridges.items() if t in e} for t in range(232, 617)}
    done = {t for t, _, _ in h[1232:]}
    assert done.isdisjoint(add)
    changed, rebuilt = set(), set()
    for kind, *r in rows:
        if kind == 'B':
            t, j, c, u, d, z = r
            assert bridges[u] == tuple(sorted((t, j))) and u not in changed
            assert tuple(sorted((t, j, c))) in h[:847]
            v[u] = point(v, t, j, c, d, z)
            assert five.norm2(five.sub(v[u], p[u])).lo > 0
            changed.add(u)
    for kind, *r in rows:
        if kind == 'B':
            continue
        t = r[0]
        assert t in done | add and t not in rebuilt
        rebuilt.add(t)
        if kind == 'S':
            t, u, w, sign = r
            assert t < 379 and tips[t] == {u, w}
            if t in done:
                a, = [k for i, l, k in h[1232:] if (i, l) == (t, u)]
                assert (t, w, a) in h
            else:
                a = len(v)
                v.append(None)
                g.extend([(t, u, a), (t, w, a)])
            v[a] = five.roots(v, t, u, w)[sign]
        else:
            assert kind == 'D'
            t, u, j, w, d, z, sign = r
            assert t >= 379 and tips[t] == {u, w}
            assert bridges[u] == tuple(sorted((t, j)))
            if t in done:
                a, = [k for i, l, k in h[1232:] if (i, l) == (t, u)]
                b, = [k for i, l, k in h[1232:] if (i, l) == (t, w)]
                assert (t, min(a, b), max(a, b)) in h
            else:
                a, b = len(v), len(v)+1
                v.extend([None, None])
                g.extend([(t, u, a), (t, a, b), (t, w, b)])
            v[a] = point(v, t, u, j, d, z)
            v[b] = five.roots(v, t, a, w)[sign]
    assert {t for t in done if tips[t] & changed} <= rebuilt
    assert rebuilt - done == add
    assert all(v[i] is p[i] for i in set(range(1002))-changed)
    stars = tri.identify6(v, g)
    assert {t for t, n in stars.items() if n == 7} == set(range(232)) | done | add
    print('new stars', sorted(add), 'refit centers', sorted(rebuilt & done),
          'turned tips', sorted(changed))
    return v, g


def grow(index, base):
    p, h = base
    assert (329, 508, 874) in h
    a, = [k for i, l, k in h[1232:] if (i, l) == (508, 874)]
    es = tri.edges(h)
    anchors = sorted({j for e in es if 874 in e for j in e}-{874})
    assert anchors == [329, 508, a]
    v = tri.reflected(p, 874, anchors, es)
    common, first = DATA
    y, f = refit((v, h), common + ([] if index else first), {329})
    # Precisely one of the 28 patch stars' existing vertices changes.
    fixed = {j for r in h[1232:] if r[0] in patch.TARGET for j in r} | set(range(617))
    assert {i for i in fixed if p[i] is not y[i]} == {874}
    moved = {i for i in range(617, 1002) if y[i] is not p[i]}
    assert moved == {748, 763, 764, 765, 808, 809, 819, 850, 874, 938, 987}
    assert all(five.norm2(five.sub(y[i], p[i])).lo > 0 for i in moved)
    assert (len(y), len(tri.edges(f)), len(f)) == [(1473, 3479, 2007), (1453, 3429, 1977)][index]
    patch.local.audit(y, f)
    return y, f


def verify(bases, original):
    return [grow(i, patch.direct_fit(b, original, i)) for i, b in enumerate(bases)]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    start = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(start), start[0])
