"""After reflecting 420, exclude 520 and 521 using 337 on its full domain."""

from pathlib import Path
import tempfile

import long_straight_mirror420 as previous
from long_straight_mirror420 import support, product, omit, last, tri, crossing, compile_cover, edges
from long_straight_paths import Q, ray, add

CUTS = [-1500, -1250, -1000, -750, -500, -250]


def hulls(w):
    assert (CUTS[0], CUTS[-1]) == (-1500, -250) and Q % 10000 == 0
    boxes = []
    step = Q//10000
    for l, h in zip(CUTS, CUTS[1:]):
        q = w.copy()
        first, second = [], []
        for n in range(l, h):
            q[520] = add(w[335], ray(w, [335, 185, 186], [-1, 1, n*step, (n+1)*step]))
            first.append(q[520])
            second.append(tri.five.roots(q, 185, 336, 520)[-1])
        q[520], q[521] = product.hull(first), product.hull(second)
        boxes.append(q)
    full = w.copy()
    for i in (520, 521):
        full[i] = product.hull([q[i] for q in boxes])
    return full, boxes


def sweep(w, core, bits, exe, joint):
    full, boxes = hulls(w)
    circle = tri.complement([])
    shared = [[-1, -1, 0, 300], [-1, 1, 0, 100], [1, 1, 0, 25]]
    arcs = {
        333: (shared, circle),
        334: ([[-1, -1, 0, 160], [-1, 1, 0, 410], [1, -1, 740, 880]], shared),
        337: (circle, circle),
    }
    data = omit.contacts()
    data['334'][2] += crossing.between(tri.faces(334, 617), [r for r in core if 420 in r])
    for k in arcs:
        i, u, j, v = tri.AXES[k]
        assert {tuple(sorted(r)) for r in [(k, i, u), (k, u, v), (k, v, j)]} <= set(core)
        if k == 337:
            continue
        a, b = arcs[k]
        blocks = tri.rectangles(tri.complement(a), circle)+tri.rectangles(a, tri.complement(b))
        tri.run([exe], [[bits, 0, k, *tri.AXES[k]]]+crossing.coordinates(full, bits),
                previous.groups(core, k, data[str(k)])+[blocks])
        for rows, extra in zip(data[str(k)], product.DATA[str(k)], strict=True):
            rows.extend(extra)
    fan = tri.faces(337, 617)
    moving = [r for r in core if {520, 521}.intersection(r)]
    for rows, extra, g in zip(data['337'], previous.EXTRA, [fan[:1], fan[1:2], fan[2:]], strict=True):
        rows.extend(extra)
        rows.extend(crossing.between(g, moving))
    a, b = arcs[334]
    for k, sign in ((333, -1), (337, 1)):
        left, right = tri.faces(334, 617), tri.faces(k, 620)
        cross = crossing.between(left, right)
        tri.tests(core+left+right, cross)
        groups = previous.groups(core, 334, data['334'])+previous.groups(core, k, data[str(k)], 3)
        blocks = tri.rectangles([r for r in a if r[0] == sign], b)
        cmd = [joint, '--337'] if k == 337 else [joint]
        for q in boxes if k == 337 else [full]:
            print('334 against', k, end=' ', flush=True)
            tri.run(cmd, [[bits]]+crossing.coordinates(q, bits), groups+[cross, *arcs[k], blocks])


def next_turns(p, f, es, mask, bits, exe):
    # Two remaining triples with a forced mirror of 558.
    assert {i for e in es if 558 in e for i in e}-{558} == {183, 337, 559} <= mask
    q = tri.reflected(p, 558, [183, 337, 559], es)
    data = [
        ([510, 511, 326, 327, 220, 219], [[1, 1, 66, 258, -1]], [(1, 15000000, -1, 119)]),
        ([512, 513, 327, 328, 221, 220],
         [[-1, -1, 723, 821, 1], [-1, 1, 8, 79, 1], [1, 1, 503, 504, -1], [1, 1, 552, 554, 1]],
         [(-1, -77000000, 1, 106), (-1, 4000000, 1, 99)]),
    ]
    core = [r for r in f if set(r) <= mask]
    for key, bands, controls in data:
        i, j, k, g, o, v = key
        assert tuple(sorted((k, o, v))) in core
        moving = {tuple(sorted(t)) for t in [(k, o, i), (o, i, j), (o, g, j)]}
        assert moving <= set(core)
        assert {r for r in f if {i, j, 558}.intersection(r)} == moving | {
            (183, 337, 558), (183, 558, 559)}
        h = [r for r in core if j not in r]
        early = crossing.between([r for r in h if i in r], h)
        both = crossing.between([r for r in core if j in r], core)
        tri.tests(h, early)
        tri.tests(core, both)
        w = [pos if a in mask-{i, j} else q[o] for a, pos in enumerate(q)]
        tri.run([exe], [[bits, *key]]+crossing.coordinates(w, bits), [early, both, bands])
        for d, x, sign, overlaps in controls:
            w = q.copy()
            w[i] = tri.five.point(q, k, o, v, d, x)
            w[j] = tri.five.roots(w, o, g, i)[sign]
            assert all(tri.five.norm2(tri.five.sub(p[t], w[t])).lo > 0 for t in (i, j, 558))
            assert tri.check_pairs(w, f, {i, j, 558}) == (4220, overlaps)


def verify(patch, bits, chain=False):
    if chain:
        previous.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    es = edges(f)
    mask = last.candidates(p, f, es)
    assert {i for e in es if 420 in e for i in e}-{420} == {219, 325, 326} <= mask
    q = tri.reflected(p, 420, [219, 325, 326], es)
    core = [r for r in f if set(r) <= mask]
    w = [v if i in mask-{520, 521} else q[334] for i, v in enumerate(q)]
    key, a, b, band = last.DATA['turns'][0]
    assert key == [520, 521, 335, 336, 185, 186] and band == [[-1, -1, 25, 150, -1]]
    assert {(185, 186, 335), (185, 335, 520), (185, 520, 521), (185, 336, 521)} <= set(core)
    h = [r for r in core if 521 not in r]
    early = a+crossing.between([r for r in h if 520 in r], h)
    both = b+crossing.between([r for r in core if 521 in r], core)
    tri.tests(h, early)
    tri.tests(core, both)
    with tempfile.TemporaryDirectory() as tmp:
        exe, joint = Path(tmp)/'fan', Path(tmp)/'pair'
        compile_cover(Path(last.__file__).with_suffix('.cpp'), exe, bits)
        tri.run([exe], [[bits, *key]]+crossing.coordinates(w, bits), [early, both, band])
        next_turns(p, f, es, mask, bits, exe)
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        compile_cover(product.HERE.with_suffix('.cpp'), joint, bits)
        sweep(w, core, bits, exe, joint)
    q[520] = tri.five.point(q, 335, 185, 186, -1, -6800000)
    q[521] = tri.five.roots(q, 185, 336, 520)[-1]
    moved = {420, 520, 521}
    assert {r for r in f if moved.intersection(r)} == {
        (219, 325, 420), (219, 326, 420), (185, 335, 520), (185, 336, 521), (185, 520, 521)}
    assert all(tri.five.norm2(tri.five.sub(p[i], q[i])).lo > 0 for i in moved)
    assert tri.check_pairs(q, f, moved) == (4220, 57)
    left = set(map(tuple, support.DATA['remaining']))
    for triple in [(522, 523, 558), (520, 521, 558), (420, 522, 523), (420, 520, 521)]:
        left.remove(triple)
    assert len(left) == 12
    print('remaining', sorted(left))
    return left


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
