"""Find every pair still possible for a net gain with two changes outside M."""

from itertools import combinations
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_supplement426 as previous
import long_straight_return535 as moving
from long_straight_fifth535 import REGION as G, far, free, gain, keep, sets, six, tri
from long_straight_local426 import REGION as R
from long_straight_next426 import five, gate

HERE = Path(__file__)
M = far.M
LIVE = {(310, 530), (313, 415), (530, 531), (532, 533), (535, 572), (566, 567), (568, 569)}


def screen(base):
    assert M == previous.M and len(R-M) == 161 and len(G-M) == 138
    assert {310, 313, 344, 345, 426} <= gain.centers(base[1])
    s = far.request(base, 40)[1]
    a = s-{408, 465} | {49, 291, 385}
    assert s | a <= G and (s | a) & M == {534}
    rows = [tuple(sorted(M | set(e))) for e in combinations(sorted(G-M), 2)
            if s.intersection(e) and a.intersection(e)]
    assert len(rows) == 4994
    # Use both old screens. An exclusion in either one suffices.
    left = sets.filter_disk(base, rows, allowed=G, expected=774, optional=M-{534})
    assert len(left) == 59
    left = sets.filter_disk(base, left, allowed=R, expected=51, optional=M-{534})
    pairs = {tuple(sorted(set(row)-M)) for row in left}
    assert len(pairs) == 23
    pins = {(313, 405), (313, 414), (313, 537), (313, 544), (313, 572), (313, 603)}
    assert all({206, 207, 415, 535}.isdisjoint(e) for e in pins)
    # Apply the 313 dot product in fifth535 to each of these.
    special = {(306, 543), (306, 544), (313, 535), (342, 408)}
    via535 = {tuple(sorted((535, i))) for i in previous.EXTRA | {314, 414}}
    assert pairs == LIVE | pins | special | via535
    print('pairs after two filters', len(pairs), flush=True)


def old_cases(base, bits, pair):
    p, h = keep.reflect(base, 342, [178, 179, 464], G-M-{342, 408})
    assert {(179, 341), (179, 342), (179, 408), (341, 408), (342, 408)} <= tri.edges(h[:847])
    assert five.roots(p, 179, 341, 342) == {}
    p, h = keep.reflect(base, 313, [206, 207, 415], G-M-{313, 535})
    assert (206, 207, 313) in h[:847]
    p[534] = p[206]
    six.project((p, h), keep.P, G-{309, 426, 573}, bits, pair, empty=True)


def without306(base, bits, tips):
    # The only uses of 306 in the far proof are in the projection of P.
    p, h = far.near.prior.reflect(base)
    support = far.request(base, bits)[1] | {49, 291, 385}
    assert support.isdisjoint({543, 544})
    assert all(306 not in row for name in ('344', '569', 'joint313', 'joint344')
               for group in far.DATA[name] for row in group)
    assert all(306 not in row for group in far.near.DATA['345'] for row in group)
    lines = [[bits]]+free.crossing.coordinates(p[:617], bits)
    for group in far.DATA['313']:
        rows = [r for r in group if 306 not in r]
        lines.extend([[len(rows)], *rows])
    data = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    subprocess.run([tips], input=data, text=True, check=True)


def with535(base, bits, old, fan, pair, tips):
    # The old turn restriction here uses the bridge 310--426. This
    # bridge is supplied by the required completed star at 310.
    omit = previous.EXTRA | {314, 414}
    other = far.request(base, bits)[1] | {49, 291, 385, 199, 306, 202, 203, 204, 311}
    assert omit.isdisjoint(other) and previous.EXTRA.isdisjoint(gate.REGION)
    assert (310, 426, 801) in base[1][847:1232]
    assert previous.turn535(base, bits, old, fan, pair) == {
        tuple(sorted((535, i))) for i in omit}
    # For the reflected 314, the smaller turn range ends at -397.
    # Recheck the moving fan bounds on this range with the changed 314.
    p, _ = keep.reflect(base, 314, [207, 208, 536], G-M-{314, 535})
    lines = moving.inputs(base, bits)[0].splitlines()
    lines[315] = ' '.join(map(str, free.crossing.coordinates(p[:617], bits)[314]))
    subprocess.run([tips, '--mirror314'], input='\n'.join(lines)+'\n', text=True, check=True)


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        pair, old, fan, tips = [Path(tmp)/s for s in ('pair', 'old', 'fan', 'tips')]
        for mod, exe in [(six, pair), (gate, old), (free, fan)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        tri.compile_cover(HERE.with_suffix('.cpp'), tips, bits)
        for base in bases:
            screen(base)
            old_cases(base, bits, pair)
            without306(base, bits, tips)
            with535(base, bits, old, fan, pair, tips)
    print('unresolved', sorted(LIVE))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
