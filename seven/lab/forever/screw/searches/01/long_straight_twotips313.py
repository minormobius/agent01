"""A sharp two-bridge cost for restoring 313 on the second 323/318 fit."""

from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_gain324 as new
import long_straight_other323 as other
from long_straight_lock323 import fixed
from long_straight_restore344 import far, fit, free, gain, tri
from check import sub


def inner(h, t, a, b):
    (u,) = [w for i, j, w in h[1232:] if (i, j) == (t, a)]
    assert (t, b, u) in h[1232:]
    return u


def contacts(labels):
    return [[[labels.get(i, i) for i in r] for r in group] for group in far.DATA['569'][2:]]


def pin(q, h, t, a, b, edge):
    n = len(q)
    u = inner(h, t, a, b)
    plus = fit.five.roots(q, t, a, b)[1]
    fan = [(t, a, n), (t, b, n)]
    assert fit.five.pierces(q+[plus], tri.tests(h[:847]+fan, [(*edge, t, a, n)]))
    assert fit.five.norm2(sub(plus, q[u])).lo > 0
    return u


def anchored(q, h, bits, exe):
    H = pin(q, h, 344, 632, 757, (177, 178))
    pin(q, h, 310, 725, 801, (572, 573))
    n = len(q)
    roots = fit.five.roots(q, 313, 696, 833)
    fan = [(313, 696, n), (313, 833, n)]
    assert fit.five.pierces(q+[roots[-1]], tri.tests(
        h[:1232]+fan, [(696, n, 313, 534, 833)]))
    assert fit.five.pierces(q+[roots[1]], tri.tests(
        h[:847]+[(344, 632, H)]+fan, [(344, H, 313, 696, n)]))
    rows = contacts({590: 624, 591: 630, 592: 2000, 593: 2001})
    rows[1].append([313, n, 569, 2000, 2001])
    leaves, used = fixed.visit(q+[roots[1]], h[:1232]+fan, [569, 630, 568, 624],
                               rows, bits, exe, '--paired', fresh=2000)
    assert used == {624, 630, n}
    return leaves


def request(q, h, bits):
    # No sixth-ring positions supplied except H, I and the four named tips.
    # 591 and 592 are computed in the outer cover, 617..619 in the inner.
    H, I = inner(h, 344, 632, 757), inner(h, 310, 725, 801)
    labels = {590: H, 593: 725, 594: 801, 595: I, 598: 630, 599: 624}
    p = q[:590]+[q[0]]*27
    for local, actual in labels.items():
        p[local] = q[actual]
    old = [r for r in h[:847] if max(r) < 590]
    assert (206, 313, 415) in old and (207, 313, 534) in old
    assert other.price.arms(h, 313) == {696: {313, 415}, 833: {313, 534}}
    extra = [(344, 590, 632), (310, 593, 595), (310, 594, 595),
             (568, 569, 598), (345, 569, 599)]
    actual = {tuple(sorted(r)) for r in h[847:]}
    for row in extra:
        assert tuple(sorted(labels.get(j, j) for j in row)) in actual
    u, v = (j for a in (630, 624) for t, b, j in h[1232:] if (t, b) == (569, a))
    assert (569, u, v) in h or (569, v, u) in h
    outer = [(569, 591, 598), (569, 591, 592), (569, 592, 599)]
    fan = [(313, 415, 617), (313, 534, 618), (313, 617, 619), (313, 618, 619)]
    groups = contacts({590: 599, 591: 598, 592: 591, 593: 592})+other.TESTS[0]
    lines = [[bits]]+free.crossing.coordinates(p, bits)
    stages = [outer[:1], outer, outer+fan[:1], outer+fan[1:2], outer+fan]
    used = set()
    for stage, tests in zip(stages, groups, strict=True):
        tri.tests(old+extra+stage, tests)
        used.update(j for r in tests for j in r if j >= 590)
        lines.extend([[len(tests)], *tests])
    assert used == set(labels) | {591, 592, 617, 618, 619}
    return ''.join(' '.join(map(str, r))+'\n' for r in lines)


def verify(bases, controls, bits):
    with tempfile.TemporaryDirectory() as folder:
        one, pair = Path(folder)/'one', Path(folder)/'pair'
        tri.compile_cover(fixed.HERE.with_suffix('.cpp'), one, bits)
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), pair, bits)
        for i, (base, control) in enumerate(zip(bases, controls, strict=True)):
            n = anchored(*base, bits, one)
            result = subprocess.run([pair], input=request(*base, bits), text=True,
                                    capture_output=True, check=True)
            # On the 324/319 placement H has changed. The two free fans must escape.
            check = subprocess.run([pair], input=request(*control, bits), text=True,
                                   capture_output=True)
            assert check.returncode == 1 and check.stderr.startswith('fail ')
            print('disk, bits, anchored leaves, joint visits/solves/inner/max, control',
                  i, bits, n, result.stdout.strip(), 'escaped', flush=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    sheets = gain.run()
    verify([other.verify(i, b) for i, b in enumerate(sheets)],
           [new.verify(i, b, True) for i, b in enumerate(sheets)],
           44 if '--fine' in sys.argv else 40)
