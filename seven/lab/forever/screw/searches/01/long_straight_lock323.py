"""Test every remaining star on the eight-change gain with its sites fixed."""

from pathlib import Path
import sys
import tempfile

import long_straight_gain323 as fit
from long_straight_equal_locks import fixed, five, prior, trials, tri


def constraints(i, sheet, base, bits, exe, *, other=False):
    q, h = base
    left = set(range(232, 617))-fit.gain.centers(h)
    tips, full = {}, {}
    singles = dict(prior.SINGLES[i])
    if other:
        left.remove(313)  # both free-tip covers in long_straight_other323
    else:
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
        if t == 426:
            assert t in fit.gain.centers(h)
            continue
        left.remove(t)
        if t == 415:
            expected = 28 if other else 21
        if t == 583:
            assert mode == 0 and not tight
            mode, expected = 1, 157
            rows = [rows[0], rows[1]+[[671, 2001, 312, 415, 631],
                                      [2000, 2001, 339, 582, 670]]]
        if mode == 0:
            faces = h[:847]+[r for r in h[847:1232] if t in r]
        elif mode == 1:
            faces = h[:1232]
        else:
            assert mode == 2
            faces = h
        option = '--tight' if tight else '--paired'
        n, used = fixed.visit(q, faces, x, rows, bits, exe, option, fresh=2000)
        assert n == expected and {a, b} <= used, (t, n, expected)
        assert mode or used == {a, b}
        full[t] = used
        if mode < 2:
            assert max(used) < 1002
            tips[t] = used
        count[mode] += 1
        leaves[mode] += n
    assert not left
    assert count == [[35, 18, 6], [36, 18, 10]][i]
    assert leaves == [[769+7*other, 582, 107], [772+7*other, 606, 158]][i]
    print('disk, bits, singles, doubles, leaves', i, bits, sorted(singles), count, leaves)
    assert fixed.packing(tips) == 42-other and fixed.packing(full) == 45-other
    print('disjoint requirements', fixed.packing(tips), fixed.packing(full))
    for opt in ('--paired', '--tight'):
        fixed.controls(q, h, bits, exe, opt, centers=(428, 494, 599), fresh=2000)
    return tips, full


def separate(h, tips, full, *, other):
    def inner(t, k):
        (j,) = [j for a, b, j in h[1232:] if (a, b) == (t, k)]
        return j

    if other:
        # Union of both supports outside the fifth disk for the 313 proof.
        forbidden = {inner(344, 632), inner(569, 630), inner(569, 624),
                     725, 801, inner(310, 725), 799, inner(573, 798)}
        assert len(forbidden) == 8
    else:
        # The six forced displacements in the 344 proof.
        forbidden = {630, 696, 757, inner(569, 630), inner(568, 630), inner(313, 696)}
        assert len(forbidden) == 6

    def select(cells, size):
        remaining = {k: v for k, v in cells.items() if k not in {344, 415}
                     and v.isdisjoint(forbidden)}
        chosen = []
        used = set(forbidden)
        while remaining:
            t = min(remaining, key=lambda k: (
                sum(bool(v & remaining[k]) for v in remaining.values()), k))
            assert cells[t] and used.isdisjoint(cells[t])
            chosen.append(t)
            used.update(cells[t])
            remaining = {k: v for k, v in remaining.items() if used.isdisjoint(v)}
        assert len(chosen) == size
        print('disjoint openings', size, sorted(chosen))
        return sorted(chosen)

    return select(tips, 40), select(full, 43)


def verify(sheets, bases, bits, *, other=False):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'locks'
        tri.compile_cover(fixed.HERE.with_suffix('.cpp'), exe, bits)
        if other:
            import long_straight_other323 as second
            second.covers(bases, bits)
        selections = []
        for i, (sheet, base) in enumerate(zip(sheets, bases, strict=True)):
            tips, full = constraints(i, sheet, base, bits, exe, other=other)
            selections.append(separate(base[1], tips, full, other=other))
        return selections


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    refs = fit.gain.run()
    bits = 44 if '--fine' in sys.argv else 40
    choices = verify(refs, [fit.verify(i, b) for i, b in enumerate(refs)], bits)
    if '--both' in sys.argv:
        import long_straight_other323 as second
        assert choices == verify(refs, [second.verify(i, b) for i, b in enumerate(refs)],
                                 bits, other=True)
