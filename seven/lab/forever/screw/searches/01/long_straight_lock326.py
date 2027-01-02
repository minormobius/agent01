"""All remaining stars need movement even after the 547 repair."""

from pathlib import Path
import sys
import tempfile

import long_straight_gain326 as best
from long_straight_lock323 import fixed, five, prior, tri, trials


def requirements(i, refs, base, bits, exe, skip=()):
    q, h = base
    left = set(range(232, 617))-best.gain.centers(h)
    assert set(skip) <= left
    left.difference_update(skip)
    tips, full = {}, {}
    for t, rows in prior.SINGLES[i].items():
        left.remove(t)
        a, b = sorted(k for j, u, k in h[847:1232] if t in (j, u))
        n = len(q)
        fan = [(t, a, n), (t, b, n)]
        roots = five.roots(q, t, a, b)
        used = {a, b}
        for sign, row in zip((-1, 1), rows, strict=True):
            test = [n if v == [1463, 1449][i] else v for v in row]
            assert five.pierces(q+[roots[sign]], tri.tests(h[:1232]+fan, [test]))
            used.update(v for v in test if 617 <= v < 1002)
        tips[t] = full[t] = used
    assert min(left) >= 379
    counts, leaves = [0]*3, [0]*3
    # 506 now uses the first disk's fan on both disks. Transfer the
    # 507 contacts from that disk as well, relabelling by incidence.
    for k in (0, 1):
        for mode, x, rows, _, tight in trials(k, refs[k][1], h):
            t, a, _, b = x
            if t not in left or k != (0 if t == 507 else i):
                continue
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
            assert {a, b} <= used and (mode or used == {a, b})
            if t == 507:
                assert n == (26, 25)[i]
            counts[mode] += 1
            leaves[mode] += n
            full[t] = used
            if mode < 2:
                assert max(used) < 1002
                tips[t] = used
    assert not left
    return tips, full, counts, leaves


def check(i, refs, base, bits, exe):
    q, h = base
    tips, full, counts, leaves = requirements(i, refs, base, bits, exe)
    assert counts == [[34, 17, 6], [35, 15, 10]][i]
    assert leaves == [[725, 425, 107], [728, 400, 164]][i]
    for option in ('--paired', '--tight'):
        fixed.controls(q, h, bits, exe, option, centers=(428, 494, 599), fresh=2000)
    print('disk, bits, singles, doubles, leaves, disjoint tip and overall requirements',
          i, bits, sorted(prior.SINGLES[i]), counts, leaves,
          fixed.packing(tips), fixed.packing(full), flush=True)


def verify(refs, bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'lock'
        tri.compile_cover(fixed.HERE.with_suffix('.cpp'), exe, bits)
        for i, base in zip(range(2), bases, strict=True):
            check(i, refs, base, bits, exe)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    refs = best.gain.run()
    bases = best.stage(best.build(refs, 8), refs, 8)
    verify(refs, bases, 44 if '--fine' in sys.argv else 40)
