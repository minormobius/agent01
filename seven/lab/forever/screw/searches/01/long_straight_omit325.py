"""Force the 334 first tip onto T- above 0.680 without using 325 or 326."""

from pathlib import Path
import tempfile

import long_straight_hinge334 as previous
from long_straight_reverse513 import product, last, tri, crossing, edges, compile_cover

ERASE = {325, 326, 420, 510, 517}
CENTERS = {333, 334, 337}


def cover(p, f, mask, bits, exe):
    data = product.omit.contacts()
    for k in CENTERS:
        if k != 337:
            for rows, extra in zip(data[str(k)], product.DATA[str(k)], strict=True):
                rows.extend(extra)
        data[str(k)] = [[r for r in g if ERASE.isdisjoint(r)] for g in data[str(k)]]
    fixed = tri.labels(CENTERS, data)
    assert len(fixed) == 48 and fixed <= mask-ERASE
    core = [r for r in f if set(r) <= fixed]
    w = [a if i in fixed else p[334] for i, a in enumerate(p)]
    coords = crossing.coordinates(w, bits)

    def send(mode, k, groups, blocks):
        tri.run([exe], [[bits, mode, k, *tri.AXES[k]]]+coords, groups+[blocks])

    # Ignore the old first-tip projection at 334. Reproject only its second tip.
    circle = tri.complement([])
    for k in sorted(CENTERS):
        i, u, j, v = tri.AXES[k]
        assert {r for r in f if k in r} == {
            tuple(sorted(r)) for r in [(k, i, u), (k, u, v), (k, v, j)]}
        fan = tri.faces(k, 617)
        rows = data[str(k)]
        for add, cases in zip([fan[:1], fan[1:2], fan], rows, strict=True):
            tri.tests(core+add, cases)
        a, b = tri.ARCS[k]
        if k == 337:
            tri.filter_tip(w, core, [[k, i, u], rows[0], a])
            blocks = tri.rectangles([x for x in a if x[0] == 1], tri.complement(b))
        elif k == 334:
            blocks = tri.rectangles(circle, tri.complement(b))
        else:
            blocks = tri.rectangles(tri.complement(a), circle)+tri.rectangles(a, tri.complement(b))
        send(0, k, rows, blocks)

    fan = tri.faces(334, 617)
    second = tri.ARCS[334][1]

    def sweep(mode, groups, first):
        send(mode, 334, data['334']+groups, tri.rectangles(first, second))

    for arc in ([1, 1, 0, 1000], [1, -1, 0, 740], [-1, -1, 20, 1000]):
        sweep(0, [], [arc])
    groups = []
    for i in (428, 558):
        bridge = [(337, i, 623)]
        rows = crossing.between(fan, bridge)
        tri.tests(core+fan+bridge, rows)
        groups.append(rows)
    x, y = tri.ARCS[337]
    sweep(1, groups+[[r for r in x if r[0] == -1], y], [[1, -1, 740, 1000]])

    other = tri.faces(333, 620)
    groups = [crossing.shift(rows, 3) for rows in data['333']]
    for add, cases in zip([other[:1], other[1:2], other], groups, strict=True):
        tri.tests(core+add, cases)
    cross = crossing.between(fan, other)
    tri.tests(core+fan+other, cross)
    groups += [cross, *tri.ARCS[333]]
    sweep(-1, groups, [[-1, -1, 0, 20], [-1, 1, 0, 393]])
    for lo, hi in [(393, 610), (610, 680)]:
        sweep(-1, groups, [[-1, 1, lo, hi]])
    print('fixed', sorted(fixed))
    print('334 first tip requires T- in (0.680, 1) and second T- in [-0.180, -0.008]')

    return fixed


def displacement(p, f, fixed, sites, milli):
    # The other fan checks use none of the sites in this box.
    from itertools import product as boxes
    from long_straight_gates import blocked, I, Q
    assert Q % 2000 == 0 and set(sites).isdisjoint(fixed)
    assert {219, 334, 560, 186} <= fixed
    assert (219, 326, 420) in f and (186, 334, 560) in f
    face = [(219, 326, 420)]
    bridge = [(334, 560, 617)]
    cases = crossing.between(bridge, face)
    tri.tests(face+bridge, cases)
    w = p.copy()
    step = milli*(Q//2000)
    leaves = paired = 0
    for indices in boxes(range(-2, 2), repeat=3*len(sites)):
        for j, site in enumerate(sites):
            w[site] = tuple(I(z.lo+i*step, z.hi+(i+1)*step)
                            for z, i in zip(p[site], indices[3*j:3*j+3], strict=True))
        n, m = blocked(w, [334, 560, 186], cases, [(-1, 1, 680, 1000)], tip=617)
        leaves += n
        paired += m
    print('displacement', sites, milli, 'leaves', leaves, 'paired', paired)
    return leaves, paired


def verify(patch, bits, chain=False):
    if chain:
        left = previous.verify(patch, bits, True)
        assert {(325, 420, 517), (326, 420, 510)} <= left
    p, f = tri.retained(*patch, [])
    mask = last.candidates(p, f, edges(f))
    assert tri.ARCS[334][1] == [[-1, -1, 8, 180]]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'pair'
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        fixed = cover(p, f, mask, bits, exe)
    displacement(p, f, fixed, (420,), 90)
    displacement(p, f, fixed, (326, 420), 18)
    return fixed


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
