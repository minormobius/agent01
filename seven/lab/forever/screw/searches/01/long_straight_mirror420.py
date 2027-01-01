"""Exclude 420,522,523 by two products and an independent obstruction at 337."""

from pathlib import Path
import json
import tempfile

import long_straight_mirror558 as previous
from long_straight_mirror558 import support, product, omit, last, tri, crossing, compile_cover, edges

EXTRA = json.loads(Path(__file__).with_suffix('.json').read_text())
# First use products up to the common endpoint, then the 337 obstruction.
BANDS = {
    1: ([-5600, -5500, -5450, -5400, -5350, -5300, -5250, -5200, -5150, -5100, -5050],
        [-5050, -4900, -4750, -4600]),
    -1: ([-1700, -1650, -1600, -1550, -1500, -1350, -1200, -1100, -1000, -850, -700,
          -550, -400, -250, -150], [-150, 100, 350, 600, 850, 950]),
}


def groups(core, k, data, offset=0):
    fan = tri.faces(k, 617+offset)
    rows = [crossing.shift(g, offset) for g in data]
    for new, cases in zip([fan[:1], fan[1:2], fan], rows, strict=True):
        tri.tests(core+new, cases)
    return rows


def sweep(w, core, sign, bits, exe, joint):
    cuts, tail = BANDS[sign]
    assert cuts[-1] == tail[0]
    assert (cuts[0], tail[-1]) == ((-5600, -4600) if sign == 1 else (-1700, 950))
    full, boxes = product.envelopes(w, sign, cuts+tail[1:])
    circle = tri.complement([])
    shared = [[-1, -1, 0, 600 if sign == 1 else 300], [-1, 1, 0, 100], [1, 1, 0, 25]]
    arcs = {
        326: ([[1, 1, 0, 180], [-1, -1, 320, 420]],
              [[-1, -1, 0, 60], [-1, 1, 0, 10], [-1, -1, 385, 470]]),
        333: (shared, circle),
        334: ([[-1, -1, 0, 160], [-1, 1, 0, 410], [1, -1, 740, 880]], shared),
    }
    data = omit.contacts()
    moved = [r for r in core if not product.PAIR.isdisjoint(r)]
    assert set(moved) == {(188, 332, 522), (188, 522, 523), (188, 333, 523)}
    for k in tri.AXES:
        i, u, j, v = tri.AXES[k]
        assert {tuple(sorted(g)) for g in [(k, i, u), (k, u, v), (k, v, j)]} <= set(core)
    fan = tri.faces(337, 617)
    tests = [rows+extra+crossing.between(g, moved) for rows, extra, g in
             zip(data['337'], EXTRA, [fan[:1], fan[1:2], fan[2:]], strict=True)]
    local = groups(core, 337, tests)
    print('band', sign, cuts[0], tail[-1], flush=True)
    for l, h, q in zip(tail[:-1], tail[1:], boxes[len(cuts)-1:], strict=True):
        print(l, h, end=' ', flush=True)
        tri.run([exe], [[bits, 0, 337, *tri.AXES[337]]]+crossing.coordinates(q, bits),
                local+[tri.rectangles(circle, circle)])

    data['334'][2] += crossing.between(tri.faces(334, 617), [r for r in core if 420 in r])
    for k, (a, b) in arcs.items():
        blocks = tri.rectangles(tri.complement(a), circle)+tri.rectangles(a, tri.complement(b))
        tri.run([exe], [[bits, 0, k, *tri.AXES[k]]]+crossing.coordinates(full, bits),
                groups(core, k, data[str(k)])+[blocks])

    # Both positive first charts, on a hull of the whole band.
    both = groups(core, 334, data['334'])+groups(core, 326, data['326'], 3)
    left, right = tri.faces(334, 617), tri.faces(326, 620)
    cross = crossing.between(left, right)
    tri.tests(core+left+right, cross)
    a, b = arcs[334]
    x, y = arcs[326]
    tri.run([exe], [[bits, 2, 334, *tri.AXES[334]]]+crossing.coordinates(full, bits),
            both+[cross, [r for r in x if r[0] == 1], y,
                  tri.rectangles([r for r in a if r[0] == 1], b)])

    # Each negative first chart must coexist with the complete 333 fan.
    for k in (333, 334):
        for rows, extra in zip(data[str(k)], product.DATA[str(k)], strict=True):
            rows.extend(extra)
    for k in (326, 334):
        a, b = arcs[k]
        left, right = tri.faces(k, 617), tri.faces(333, 620)
        cross = crossing.between(left, right)
        tri.tests(core+left+right, cross)
        both = groups(core, k, data[str(k)])+groups(core, 333, data['333'], 3)
        blocks = tri.rectangles([r for r in a if r[0] == -1], b)
        command = [joint, '--326'] if k == 326 else [joint]
        for l, h, q in zip(cuts[:-1], cuts[1:], boxes[:len(cuts)-1], strict=True):
            print(k, l, h, end=' ', flush=True)
            tri.run(command, [[bits]]+crossing.coordinates(q, bits),
                    both+[cross, *arcs[333], blocks])


def controls(p, q, f):
    changed = {420, 522, 523}
    assert {r for r in f if changed.intersection(r)} == {
        (219, 325, 420), (219, 326, 420),
        (188, 332, 522), (188, 333, 523), (188, 522, 523)}
    assert (187, 188, 333) in f
    for s, x, overlaps in [(1, -52000000, 110), (-1, -11000000, 113)]:
        r = q.copy()
        r[523] = tri.five.point(q, 333, 188, 187, -1, x)
        r[522] = tri.five.roots(r, 188, 332, 523)[s]
        assert all(tri.five.norm2(tri.five.sub(r[i], p[i])).lo > 0 for i in changed)
        assert tri.check_pairs(r, f, changed) == (4220, overlaps)


def verify(patch, bits, chain=False):
    if chain:
        previous.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    es = edges(f)
    mask = last.candidates(p, f, es)
    assert {i for e in es if 420 in e for i in e}-{420} == {219, 325, 326} <= mask
    q = tri.reflected(p, 420, [219, 325, 326], es)
    w = [v if i in mask-product.PAIR else p[334] for i, v in enumerate(q)]
    core = [r for r in f if set(r) <= mask]
    key, a, b, _ = last.DATA['turns'][1]
    assert key == [523, 522, 333, 332, 188, 187]
    assert {(187, 188, 333), (188, 333, 523), (188, 522, 523), (188, 332, 522)} <= set(core)
    h = [r for r in core if 522 not in r]
    early = a+crossing.between([r for r in h if 523 in r], h)
    both = b+crossing.between([r for r in core if 522 in r], core)
    tri.tests(h, early)
    tri.tests(core, both)
    bands = [[-1, -1, 0, 170, -1], [-1, 1, 0, 95, -1], [-1, -1, 460, 560, 1]]
    with tempfile.TemporaryDirectory() as tmp:
        exe, joint = Path(tmp)/'fan', Path(tmp)/'pair'
        compile_cover(Path(last.__file__).with_suffix('.cpp'), exe, bits)
        tri.run([exe], [[bits, *key]]+crossing.coordinates(w, bits), [early, both, bands])
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        compile_cover(product.HERE.with_suffix('.cpp'), joint, bits)
        for sign in (1, -1):
            sweep(w, core, sign, bits, exe, joint)
    controls(p, q, f)
    left = set(map(tuple, support.DATA['remaining']))
    for triple in [(522, 523, 558), (520, 521, 558), (420, 522, 523)]:
        left.remove(triple)
    assert len(left) == 13
    print('remaining', sorted(left))
    return left


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
