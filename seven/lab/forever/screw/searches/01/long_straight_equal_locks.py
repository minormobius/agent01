"""Test each remaining sixth-ring center on the full exchange box."""

from pathlib import Path
import json
import sys
import tempfile

import long_straight_equal322 as fit
import long_straight_lock322 as prior
from long_straight_lock322 import fixed, five, tri

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def trials(i, old, h):
    # Identify each old fan interior by its center and adjacent bridge.
    lookup = {(t, k): j for t, k, j in h[1232:] if k < 1002}
    mapping = {j: lookup.get((t, k), -1) for t, k, j in old[1232:] if k < 1002}
    for mode, x, rows, count, tight in prior.DATA[i]:
        if x[0] in {415, 568, 569}:
            continue
        groups = [[[mapping.get(v, v) for v in row] for row in group
                   if all(mapping.get(v, v) >= 0 for v in row)] for group in rows]
        yield mode, x, groups, 83 if x[0] == 583 else count, tight
    yield from DATA


def check(i, sheet, base, bits, exe):
    q, h = base
    left = set(range(232, 617))-fit.gain.centers(h)
    tips, full = {}, {}
    singles = dict(prior.SINGLES[i])
    singles[344] = [(343, 407, 344, 757, 2000), (60, 177, 344, 757, 2000)]
    for t, pair in singles.items():
        left.remove(t)
        a, b = sorted(k for j, u, k in h[847:1232] if t in (j, u))
        fan = [(t, a, len(q)), (t, b, len(q))]
        roots = five.roots(q, t, a, b)
        used = {a, b}
        for sign, row in zip((-1, 1), pair, strict=True):
            test = [len(q) if v in ([1463, 1449][i], 2000) else v for v in row]
            assert five.pierces(q+[roots[sign]], tri.tests(h[:1232]+fan, [test]))
            used.update(v for v in test if 617 <= v < 1002)
        tips[t] = full[t] = used
    assert min(left) >= 379
    count, leaves = [0]*3, [0]*3
    for mode, x, rows, expected, tight in trials(i, sheet[1], h):
        t, a, _, b = x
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
        full[t] = used
        if mode < 2:
            assert max(used) < 1002
            tips[t] = used
        count[mode] += 1
        leaves[mode] += n
    assert not left
    assert count == [[37, 17, 6], [38, 17, 10]][i]
    assert leaves == [[860, 425, 107], [863, 449, 158]][i]
    assert fixed.packing(tips) == 43 and fixed.packing(full) == 46
    print('disk, bits, singles, doubles, leaves', i, bits, sorted(singles), count, leaves)
    print('disjoint supports', fixed.packing(tips), fixed.packing(full))
    for opt in ('--paired', '--tight'):
        fixed.controls(q, h, bits, exe, opt, centers=(428, 494, 599), fresh=2000)


def verify(sheets, bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'locks'
        tri.compile_cover(fixed.HERE.with_suffix('.cpp'), exe, bits)
        for i, (sheet, base) in enumerate(zip(sheets, bases, strict=True)):
            check(i, sheet, base, bits, exe)


if __name__ == '__main__':
    sheets = fit.gain.run()
    verify(sheets, [fit.verify(i, b) for i, b in enumerate(sheets)],
           44 if '--fine' in sys.argv else 40)
