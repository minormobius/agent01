"""Exclude two moving pairs even after 558 reflects."""

from pathlib import Path
import tempfile

import long_straight_support334 as support
from long_straight_support334 import product, omit, last, tri, crossing, compile_cover, edges


def erase520(q, f, mask, bits, exe):
    data = omit.contacts()
    for k in omit.CENTERS:
        data[str(k)] = [[r for r in g if omit.OMIT.isdisjoint(r)] for g in data[str(k)]]
    assert tri.labels(omit.CENTERS, data) <= mask-omit.OMIT
    circle = tri.complement([])
    shared = [[-1, -1, 0, 180], [-1, 1, 0, 100], [1, 1, 0, 25]]
    arcs = {
        326: (circle, [[-1, -1, 0, 200], [-1, 1, 0, 10]]),
        333: (shared, circle),
        334: ([[-1, -1, 0, 160], [-1, 1, 0, 410], [1, -1, 740, 880]], shared),
    }
    tri.joint(q, f, bits, exe, omit.CENTERS, data=data, arcs=arcs)


def turn523(q, f, mask, bits, exe, other):
    # The original 523 turn proof uses contacts involving 558.
    # Re-establish the surviving band after the reflection.
    key, a, b, bands = last.DATA['turns'][1]
    assert key == [523, 522, 333, 332, 188, 187]
    assert bands == [[-1, -1, 0, 180, -1], [-1, 1, 0, 95, -1], [-1, -1, 460, 560, 1]]
    core = [r for r in f if set(r) <= mask]
    assert {(187, 188, 333), (188, 333, 523), (188, 522, 523), (188, 332, 522)} <= set(core)
    h = [r for r in core if 522 not in r]
    early = a+crossing.between([r for r in h if 523 in r], h)
    both = b+crossing.between([r for r in core if 522 in r], core)
    tri.tests(h, early)
    tri.tests(core, both)
    w = [v if i in mask-product.PAIR else q[334] for i, v in enumerate(q)]
    compile_cover(Path(last.__file__).with_suffix('.cpp'), other, bits)
    # Only the negative sphere sign is permitted in the conclusion.
    tri.run([other], [[bits, *key]]+crossing.coordinates(w, bits), [early, both, bands[:2]])
    compile_cover(product.HERE.with_suffix('.cpp'), other, bits)
    product.sweep(w, core, -1, bits, exe, other)


def controls(p, q, f):
    for i, j, k, g, o, v, x, overlaps in [
            (523, 522, 333, 332, 188, 187, -11000000, 146),
            (520, 521, 335, 336, 185, 186, -6800000, 94)]:
        w = q.copy()
        w[i] = tri.five.point(q, k, o, v, -1, x)
        w[j] = tri.five.roots(w, o, g, i)[-1]
        sites = {558, i, j}
        faces = [(183, 337, 558), (183, 558, 559), (o, k, i), (o, g, j), (o, i, j)]
        assert {r for r in f if sites.intersection(r)} == {tuple(sorted(r)) for r in faces}
        assert tuple(sorted((k, o, v))) in f
        assert all(tri.five.norm2(tri.five.sub(p[t], w[t])).lo > 0 for t in sites)
        assert tri.check_pairs(w, f, sites) == (4220, overlaps)


def verify(patch, bits, chain=False):
    if chain:
        support.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    es = edges(f)
    mask = last.candidates(p, f, es)
    assert {i for e in es if 558 in e for i in e}-{558} == {183, 337, 559} <= mask
    q = tri.reflected(p, 558, [183, 337, 559], es)
    left = set(map(tuple, support.DATA['remaining']))
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fans'
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        turn523(q, f, mask, bits, exe, Path(tmp)/'cover')
        left.remove((522, 523, 558))
        erase520(q, f, mask, bits, exe)
        left.remove((520, 521, 558))
    controls(p, q, f)
    assert len(left) == 14
    print('remaining', sorted(left))
    return left


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
