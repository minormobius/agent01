"""Exclude 326, 333, 334 without reading either 520 or 521."""

from copy import deepcopy
from pathlib import Path
import tempfile

import long_straight_refitfive as budget
import long_straight_last334 as last
from long_straight_last334 import tri, five, crossing, edges, compile_cover

CENTERS = {326, 333, 334}
OMIT = {520, 521}
LEFT = {(522, 523), (560, 561)}


def contacts():
    data = deepcopy(tri.DATA)
    data['334'][2] += last.DATA['extra']+[[618, 619, 185, 335, 520], [185, 520, 334, 618, 619]]
    return data


def verify(patch, bits, chain=False):
    if chain:
        budget.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    mask = last.candidates(p, f, edges(f))
    data = contacts()
    for k in CENTERS:
        data[str(k)] = [[r for r in g if OMIT.isdisjoint(r)] for g in data[str(k)]]
    fixed = tri.labels(CENTERS, data)
    assert len(fixed) == 47 and fixed <= mask-OMIT
    # Each list contains chart sign, parameter sign and absolute endpoints
    # in thousandths. An empty complement gives an unrestricted circle.
    circle = tri.complement([])
    shared = [[-1, -1, 0, 180], [-1, 1, 0, 100], [1, 1, 0, 25]]
    arcs = {
        326: (circle, [[-1, -1, 0, 200], [-1, 1, 0, 10]]),
        333: (shared, circle),
        334: ([[-1, -1, 0, 160], [-1, 1, 0, 410], [1, -1, 740, 880]], shared),
    }
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'omit'
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        tri.joint(p, f, bits, exe, CENTERS, data=data, arcs=arcs)

    # Control. Both changes are possible in an otherwise unchanged old disk.
    assert {r for r in f if OMIT.intersection(r)} == {
        (185, 335, 520), (185, 336, 521), (185, 520, 521)}
    assert (185, 186, 335) in f
    q = p.copy()
    q[520] = five.point(p, 335, 185, 186, -1, -6800000)
    q[521] = five.roots(q, 185, 336, 520)[-1]
    assert all(five.norm2(five.sub(p[i], q[i])).lo > 0 for i in OMIT)
    assert tri.check_pairs(q, f, OMIT) == (2535, 39)
    assert last.LAST-{tuple(sorted(OMIT))} == LEFT
    print('remaining pairs', sorted(LEFT))
    return mask


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
