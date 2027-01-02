"""Close all the remaining fixed-coordinate openings on both denser sheets."""

from pathlib import Path
import json
import sys
import tempfile

import long_straight_gain322 as growth
from long_straight_locked303 import fixed, five, tri, SINGLES

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def verify(index, base, bits, exe):
    q, h = base
    left = set(range(232, 617))-growth.centers(h)
    fixed_tips, all_sites = {}, {}
    for t, witnesses in SINGLES[index].items():
        left.remove(t)
        a, b = sorted(k for i, j, k in h[847:1232] if t in (i, j))
        fan = [(t, a, len(q)), (t, b, len(q))]
        roots = five.roots(q, t, a, b)
        used = {a, b}
        for sign, row in zip((-1, 1), witnesses, strict=True):
            test = [len(q) if i == [1463, 1449][index] else i for i in row]
            assert five.pierces(q+[roots[sign]], tri.tests(h[:1232]+fan, [test]))
            used.update(i for i in test if 617 <= i < 1002)
        fixed_tips[t] = all_sites[t] = used
    assert min(left) >= 379
    counts, leaves = [0]*3, [0]*3
    for mode, x, rows, expected, tight in DATA[index]:
        t, a, c, b = x
        left.remove(t)
        if mode == 0:
            faces = h[:847]+[r for r in h[847:1232] if t in r]
        elif mode == 1:
            faces = h[:1232]
        else:
            assert mode == 2
            faces = h
        option = '--tight' if tight else '--paired'
        n, used = fixed.visit(q, faces, x, rows, bits, exe, option, fresh=2000)
        assert n == expected and {a, b} <= used
        assert mode or used == {a, b}
        all_sites[t] = used
        if mode < 2:
            assert max(used) < 1002
            fixed_tips[t] = used
        counts[mode] += 1
        leaves[mode] += n
    assert not left
    assert counts == [[38, 17, 6], [39, 17, 10]][index]
    assert leaves == [[870, 425, 107], [873, 449, 158]][index]
    assert fixed.packing(fixed_tips) == 42 and fixed.packing(all_sites) == 45
    print('singles', sorted(SINGLES[index]), 'double counts', counts, 'leaves', leaves)
    print('disjoint requirements for tips and for all sites',
          fixed.packing(fixed_tips), fixed.packing(all_sites))
    for option in ('--paired', '--tight'):
        fixed.controls(q, h, bits, exe, option, centers=(428, 494, 599), fresh=2000)


def replay(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fixed'
        tri.compile_cover(fixed.HERE.with_suffix('.cpp'), exe, bits)
        for i, base in enumerate(bases):
            verify(i, base, bits, exe)


if __name__ == '__main__':
    replay(growth.run(), 44 if '--fine' in sys.argv else 40)
