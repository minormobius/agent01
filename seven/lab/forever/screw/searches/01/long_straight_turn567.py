"""Force the turn of 567 on the unique triple, with and without bridge 715."""

from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_solo569 import G, MOVED, fit, free, gain, keep, seven, six, tri
from long_straight_six426 import fan_cost, turn
from long_straight_fiveofsix import root
from check import Q, dot, sub

EDGE = (175, 566, 567, 346, 171)
EXTRA = {347, 172, 466, 129, 130, 244}
ROWS = [(130, 244, 566, 567, 617), (171, 175, 566, 567, 617),
        (171, 405, 566, 567, 617), (175, 346, 566, 567, 617),
        (291, 385, 566, 567, 617), (566, 617, 175, 346, 567),
        (567, 617, 175, 176, 345), (567, 617, 175, 345, 566),
        (567, 617, 205, 532, 533)]


def check_tip(base, bits, exe):
    p, h = base
    assert (175, 566, 567) in h[:847]
    assert set().union(*ROWS) <= G | EXTRA | {617}
    tri.tests(h[:847]+[(566, 567, 617)], ROWS)
    lines = [[bits]]+free.crossing.coordinates(p[:617], bits)+[[len(ROWS)]]+ROWS
    data = ''.join(' '.join(map(str, r))+'\n' for r in lines)
    result = subprocess.run([exe], input=data, text=True, stdout=subprocess.PIPE)
    assert result.returncode in (0, 1)
    return int(result.stdout) if not result.returncode else None


def near(base, i, sign):
    p, h = keep.turn(base, EDGE, i, i+1)
    # The direct dot product can straddle one. Use the intersection
    # with the two squared-distance forms before taking square roots.
    p[346] = root(p[175], p[567], p[171], sign)
    for _ in range(4):
        p[346] = seven.refine(p[346], p[175], p[567], p[171])
    return p, h


def verify(bases, bits):
    a, b = bases
    assert not G & EXTRA and len(G | EXTRA) == 148 and MOVED == {346, 405, 567}
    assert a[1][:1232] == b[1][:1232] and (566, 567, 715) in a[1][847:1232]
    for i in G | EXTRA:
        assert all((x.lo, x.hi) == (y.lo, y.hi)
                   for x, y in zip(a[0][i], b[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        old, fan, wings, tip = [Path(tmp)/s for s in ('old', 'fan', 'wings', 'tip')]
        for mod, exe in [(six, old), (free, fan), (seven, wings)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), tip, bits)
        cells = six.project(a, EDGE, G-{405}, bits, old,
                            ranges={567: [(-1444, 3), (18, 22)]})
        assert len(cells) == 61
        assert all(mask == 1 and (i < -1420 or i >= -30) or mask == 2
                   for d, i, mask in cells)
        cost = sum(fan_cost(near(a, i, 1), 569, {405}, bits, fan) for i in range(-30, 3))
        print('near 567, positive root at 346, 569 visits', cost)

        # Viewed from 346 instead, only its positive chart is possible.
        seven.project(a, (171, 175, 346, 405, 347, 567, 566), G | EXTRA,
                      -870, 77, bits, wings, positive=True)
        original = sub(a[0][346], a[0][175])
        for i in range(18, 22):
            p, h = near(a, i, -1)
            assert 4*dot(original, sub(p[346], p[175])).hi < Q
        print('opposite chart required at 346 for all four cells')

        # On the surviving branch, test the negative 405 sign.
        assert (171, 347, 405) in a[1][:847]
        tests = 0
        for i in range(-1442, -1420):
            p, h = turn(a, EDGE, i, i+1, 1)
            p[405] = root(p[171], p[346], p[347], -1)
            for _ in range(4):
                p[405] = seven.refine(p[405], p[171], p[346], p[347])
            visits = check_tip((p, h), bits, tip)
            assert visits is not None
            tests += visits
        print('negative 405, bridge exclusions and visits', 22, tests)
        assert check_tip(fit(a, -1), bits, tip) is not None
        assert check_tip(fit(a, 1), bits, tip) is None
        print('fixed turn control, negative 405 blocked and positive retained')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
