"""Exclude the 510 motion and most of the short 512 band using 334 against 326."""

from pathlib import Path
import subprocess
import tempfile

import long_straight_tip510 as previous
import long_straight_eightattained as control
from long_straight_tip510 import (tri, crossing, last, omit, product, groups, edges,
                                   compile_cover)
from long_straight_paths import Q, ray, add

CUTS = {510: [66, 90, 120, 150, 180, 220, 258],
        512: [8, 30, 55, 65, 70, 75, 76, 77]}


def enclosure(w, i, lo, hi):
    t, c, d, s = {510: (326, 220, 1, -1), 512: (327, 221, -1, 1)}[i]
    assert Q % 10000 == 0 and lo < hi
    step = Q//10000
    q = w.copy()
    first, second = [], []
    for n in range(lo*10, hi*10):
        q[i] = add(w[t], ray(w, [t, c, c-1], [d, 1, n*step, (n+1)*step]))
        first.append(q[i])
        second.append(tri.five.roots(q, c, t+1, i)[s])
    q[i], q[i+1] = product.hull(first), product.hull(second)
    return q


def sweep(p, f, mask, bits, exe, arcs):
    core = [r for r in f if set(r) <= mask]
    data = omit.contacts()
    for rows, extra in zip(data['334'], product.DATA['334'], strict=True):
        rows.extend(extra)
    for t in (334, 326):
        i, u, j, v = tri.AXES[t]
        assert {tuple(sorted(r)) for r in [(t, i, u), (t, u, v), (t, v, j)]} <= set(core)
    rows = groups(core, 334, data['334']) + groups(core, 326, data['326'], 3)
    left, right = tri.faces(334, 617), tri.faces(326, 620)
    cross = crossing.between(left, right)
    tri.tests(core+left+right, cross)

    def check(q, a, b, blocks):
        tri.run([exe, '--against326'], [[bits]]+crossing.coordinates(q, bits),
                rows+[cross, a, b, blocks])

    # Negative control. This rectangle includes the known joint solution.
    q = control.refit(p, f)
    h, s = f.copy(), q.copy()
    control.extend(s, h)
    assert tri.check_pairs(s, h, control.MOVED | set(range(617, 629))) == (17892, 470)
    rhombus = [[-1, 1, 0, 1]]
    try:
        check(q, rhombus, rhombus, [[1, -1, 862, 863, -1, -1, 152, 153]])
    except subprocess.CalledProcessError as e:
        assert e.returncode == 1
        print('compatible product stayed unresolved')
    else:
        raise AssertionError('known solution excluded')

    r = tri.reflected(p, 558, [183, 337, 559], edges(f))
    circle = tri.complement([])
    assert (CUTS[510][0], CUTS[510][-1]) == (66, 258)
    assert (CUTS[512][0], CUTS[512][-1]) == (8, 77)
    for i, cuts in CUTS.items():
        t, c = {510: (326, 220), 512: (327, 221)}[i]
        assert {(c-1, c, t), (c, t, i), (c, i, i+1), (c, t+1, i+1)} <= set(core)
        w = [a if k in mask-{i, i+1} else r[c] for k, a in enumerate(r)]
        for lo, hi in zip(cuts, cuts[1:]):
            print(i, lo, hi, end=' ', flush=True)
            check(enclosure(w, i, lo, hi), circle, circle, tri.rectangles(*arcs))


def verify(patch, bits, chain=False):
    if chain:
        previous.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    mask = last.candidates(p, f, edges(f))
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        arcs = previous.project(p, f, mask, bits, exe, erased={510, 511, 512, 513})
        compile_cover(product.HERE.with_suffix('.cpp'), exe, bits)
        sweep(p, f, mask, bits, exe, arcs)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
