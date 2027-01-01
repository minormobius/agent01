"""Fit the optimal local 429 construction to both dense sheets, keeping all bridges."""

import json
from pathlib import Path

import long_straight_attain429 as local
import long_straight_refit314 as dense
from long_straight_pair523 import crossing, five, hinges, tri

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
OMIT = {332, 341}


def rebuild(base, original, rows, lo=-1670, hi=-1670):
    q, h = base
    p, g = q.copy(), h.copy()
    placed, _ = local.placement(base, original, (), lo, hi)
    p[:617] = placed[:617]
    bridges = {k: (a, b) for a, b, k in h[847:1232]}
    tips = {t: {k for k, e in bridges.items() if t in e} for t in range(232, 617)}
    assert set(bridges) == set(range(617, 1002)) and all(len(pair) == 2 for pair in tips.values())
    singles = {t: k for t, _, k in h[1232:1522]}
    doubles = {t for t, _, _ in h[1522:]}
    done = set(singles) | doubles
    assert OMIT <= set(singles) and 429 not in done
    changed, rebuilt = set(), set()
    for kind, *args in rows:
        if kind == 'B':
            t, j, c, u, d, z = args
            assert bridges[u] == tuple(sorted((t, j))) and u not in changed
            assert tuple(sorted((t, j, c))) in h[:847]
            p[u] = five.point(p, t, j, c, d, z)
            changed.add(u)
    assert {u for u, e in bridges.items() if not local.MOVED.isdisjoint(e)} <= changed
    for kind, *args in rows:
        if kind == 'B':
            continue
        t = args[0]
        assert t not in rebuilt | OMIT and args[-1] in (-1, 1)
        rebuilt.add(t)
        if kind == 'S':
            t, u, v, sign = args
            assert tips[t] == {u, v}
            a = singles[t]
            assert (t, u, a) in h and (t, v, a) in h
            p[a] = five.roots(p, t, u, v)[sign]
        else:
            assert kind == 'D' and (t in doubles or t == 429)
            t, u, j, v, d, z, sign = args
            assert tips[t] == {u, v} and bridges[u] == tuple(sorted((t, j)))
            if t == 429:
                a, b = len(p), len(p)+1
                p.extend([None, None])
                g.extend([(t, u, a), (t, a, b), (t, v, b)])
            else:
                a, = [k for i, l, k in h[1522:] if (i, l) == (t, u)]
                b, = [k for i, l, k in h[1522:] if (i, l) == (t, v)]
                assert (t, min(a, b), max(a, b)) in h
            p[a] = five.point(p, t, u, j, d, z)
            p[b] = five.roots(p, t, a, v)[sign]
    assert {t for t in done-OMIT if tips[t] & changed} <= rebuilt
    assert rebuilt-done == {429}
    assert {i for i in range(617) if p[i] is not q[i]} == local.MOVED
    drop = {singles[t] for t in OMIT}
    assert len(drop) == 2 and min(drop) >= 1002
    assert len([f for f in g if not drop.isdisjoint(f)]) == 4
    keep = {i: j for j, i in enumerate(k for k in range(len(p)) if k not in drop)}
    y = [p[i] for i in keep]
    f = [tuple(keep[i] for i in r) for r in g if drop.isdisjoint(r)]
    assert f[:1232] == h[:1232]
    n = tri.identify6(y, f)
    assert {t for t, k in n.items() if k == 7} == set(range(232)) | (done-OMIT) | {429}
    print('retuned tips, singles, previous doubles', len(changed),
          len(rebuilt & set(singles)), len(rebuilt & doubles))
    return y, f


def verify(bases, original):
    for i, base in enumerate(bases):
        start = dense.grow(i, dense.relay.grow(i, base))
        y, f = rebuild(start, original, local.ROWS+DATA[i])
        assert (len(y), len(tri.edges(f)), len(f)) == [(1485, 3512, 2028), (1467, 3467, 2001)][i]
        assert local.audit(y, f) == [(32702, 48533, 58, 0), (31938, 47550, 58, 1)][i]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0])
