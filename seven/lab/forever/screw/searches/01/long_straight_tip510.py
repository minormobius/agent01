"""After reflecting 558, force a positive chart at 334 without 510 and 511."""

from pathlib import Path
import tempfile

import long_straight_bridge325 as previous
from long_straight_mirror420 import (product, omit, last, tri, crossing, compile_cover,
                                     edges, groups)


def project(p, f, mask, bits, exe, *, erased=frozenset({510, 511})):
    es = edges(f)
    assert {i for e in es if 558 in e for i in e}-{558} == {183, 337, 559} <= mask
    q = tri.reflected(p, 558, [183, 337, 559], es)
    data = omit.contacts()
    for k in (333, 334):
        for rows, extra in zip(data[str(k)], product.DATA[str(k)], strict=True):
            rows.extend(extra)
        data[str(k)] = [[r for r in rows if erased.isdisjoint(r)] for rows in data[str(k)]]
    fixed = tri.labels({333, 334}, data)
    assert fixed <= mask-erased and {183, 337, 558, 559} <= mask-erased
    core = [r for r in f if set(r) <= fixed]
    w = [a if i in fixed else q[334] for i, a in enumerate(q)]
    circle = tri.complement([])
    shared = [[-1, -1, 0, 300], [-1, 1, 0, 100], [1, 1, 0, 25]]
    first = [[-1, -1, 0, 160], [-1, 1, 0, 410], [1, -1, 740, 880]]
    for k, x, y in [(333, shared, circle), (334, first, shared)]:
        i, u, j, v = tri.AXES[k]
        assert {tuple(sorted(r)) for r in [(k, i, u), (k, u, v), (k, v, j)]} <= set(core)
        rows = groups(core, k, data[str(k)])
        blocks = tri.rectangles(tri.complement(x), circle)+tri.rectangles(x, tri.complement(y))
        tri.run([exe], [[bits, 0, k, *tri.AXES[k]]]+crossing.coordinates(w, bits), rows+[blocks])
    left, right = tri.faces(334, 617), tri.faces(333, 620)
    cross = crossing.between(left, right)
    tri.tests(core+left+right, cross)
    rows = data['334']+groups(core, 333, data['333'], 3)
    tri.run([exe], [[bits, -1, 334, *tri.AXES[334]]]+crossing.coordinates(w, bits),
            rows+[cross, shared, circle, tri.rectangles(first[:2], shared)])
    print('fixed after reflection', len(fixed), 'first 334 tip requires T+[-0.880,-0.740]')
    return first[2:], shared


def verify(patch, bits, chain=False):
    if chain:
        assert (510, 511, 558) in previous.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    mask = last.candidates(p, f, edges(f))
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        return project(p, f, mask, bits, exe)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
