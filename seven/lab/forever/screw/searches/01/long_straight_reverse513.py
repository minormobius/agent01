"""Exclude 420,560,561 and force one sign for every remaining reflected pair."""

from pathlib import Path
import tempfile

import long_straight_mirror520 as previous
from long_straight_mirror520 import (support, product, last, tri, crossing, compile_cover,
                                     edges, Q, ray, add)

PAIR = {560, 561}
KEY = [513, 512, 328, 327, 221, 222]


def project(q, f, mask, key, bands, bits, exe):
    i, j, t, g, c, v = key
    assert set(key) <= mask and len(set(key)) == 6
    core = [r for r in f if set(r) <= mask]
    assert {tuple(sorted(r)) for r in [(t, c, v), (t, c, i), (c, i, j), (c, j, g)]} <= set(core)
    h = [r for r in core if j not in r]
    first = [r for r in h if i in r]
    early = crossing.between(first, h)
    both = crossing.between([r for r in core if j in r], core)
    tri.tests(h, early)
    tri.tests(core, both)
    groups = [early, both]
    if i == 560:
        assert (187, 333, 429) in h
        rows = [r for r in tri.DATA['333'][0] if 561 not in r]
        bridge = [(333, 429, 617)]
        rows += crossing.between(bridge, first)
        tri.tests(h+bridge, rows)
        groups.append(rows)
    w = [a if k in mask-{i, j} else q[c] for k, a in enumerate(q)]
    tri.run([exe], [[bits, *key]]+crossing.coordinates(w, bits), groups+[bands])
    return w


def reverse(q, f, mask, bits, exe):
    # Compare two projections of the same old point. An x coordinate
    # above 2.8 on the reverse turn rules out both forward positive strips.
    bands = [[-1, -1, 175, 260, -1], [1, 1, 710, 821, -1]]
    w = project(q, f, mask, KEY, bands, bits, exe)
    assert Q % 10000 == 0 and (220, 221, 327) in f
    step = Q//10000
    lower = []
    for d, side, lo, hi, sign in bands:
        for n in range(lo*10, hi*10):
            w[513] = add(w[328], ray(w, [328, 221, 222], [d, side, n*step, (n+1)*step]))
            lower.append(tri.five.roots(w, 221, 327, 513)[sign][0].lo)
    upper = []
    for lo, hi in [(503, 504), (552, 554)]:
        x = [1, 1, lo*(Q//1000), hi*(Q//1000)]
        upper.append(add(w[327], ray(w, [327, 221, 220], x))[0].hi)
    assert min(lower)*10 > 28*Q and max(upper)*10 < 23*Q
    print('reverse subintervals', len(lower), 'separated in coordinate 1')


def turn560(p, f, mask, pivot, bits, exe):
    es = edges(f)
    anchors = [219, 325, 326] if pivot == 420 else [183, 337, 559]
    assert {j for e in es if pivot in e for j in e}-{pivot} == set(anchors) <= mask
    q = tri.reflected(p, pivot, anchors, es)
    key, _, _, bands = last.DATA['turns'][2]
    assert key == [560, 561, 334, 335, 186, 187]
    assert bands == [[1, 1, 712, 716, 1], [-1, -1, 0, 180, 1], [-1, 1, 0, 20, 1]]
    print('mirror', pivot, flush=True)
    project(q, f, mask, key, bands, bits, exe)
    if pivot == 420:
        product.link.cover(q, f, mask, bits)
    else:
        assert pivot == 558
        reverse(q, f, mask, bits, exe)
    w = q.copy()
    w[560] = tri.five.point(q, 334, 186, 187, -1, -8000000)
    w[561] = tri.five.roots(w, 186, 335, 560)[1]
    changed = PAIR | {pivot}
    assert {r for r in f if PAIR.intersection(r)} == {
        (186, 334, 560), (186, 335, 561), (186, 560, 561)}
    assert all(tri.five.norm2(tri.five.sub(p[i], w[i])).lo > 0 for i in changed)
    assert tri.check_pairs(w, f, changed) == (4220, 95 if pivot == 420 else 134)


def verify(patch, bits, chain=False):
    if chain:
        previous.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    mask = last.candidates(p, f, edges(f))
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'turn'
        compile_cover(Path(last.__file__).with_suffix('.cpp'), exe, bits)
        for pivot in (558, 420):
            turn560(p, f, mask, pivot, bits, exe)
    left = set(map(tuple, support.DATA['remaining']))
    for triple in [(522, 523, 558), (520, 521, 558), (420, 522, 523), (420, 520, 521), (420, 560, 561)]:
        left.remove(triple)
    assert len(left) == 11
    print('remaining', sorted(left))
    return left


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
