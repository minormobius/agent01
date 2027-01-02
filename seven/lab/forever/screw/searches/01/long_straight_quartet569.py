"""Four old moves cannot preserve 345 alongside 426,567,569."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_price569 import REGION, arms, free, gain, left, old, tri

HERE = Path(__file__)
LOCAL = left.G | left.EXTRA
MOVERS = {405, 346, 567, 566}


def request(base, bits):
    q, h = base
    disk = h[:847]
    assert len(LOCAL) == 148 and MOVERS <= LOCAL <= REGION
    assert {171, 175, 176, 345, 347, 568, 569} <= LOCAL
    assert (175, 176, 345) in disk
    lines = [[bits]] + free.crossing.coordinates(q[:617], bits)
    groups = [[(171, 175, 346)], [(171, 346, 405), (171, 347, 405)],
              [(175, 346, 567)], [(175, 345, 566), (175, 566, 567)]]
    assert set(sum(groups, [])) == {f for f in disk if set(f) & MOVERS}
    core = [f for f in disk if set(f) <= LOCAL-MOVERS]
    for group in groups:
        stage = core + group
        rows = free.crossing.between(group, stage)
        tri.tests(stage, rows)
        lines.extend([[len(rows)], *rows])
        if 405 not in group[0]:
            core = stage

    # The new labels are local to each test. Check availability at
    # each stage, including the one-sided tests on individual tips.
    core = [f for f in disk if set(f) <= LOCAL-{405, 567}]
    assert {f for f in disk if 345 in f} == {
        (175, 345, 566), (175, 176, 345), (176, 345, 569)}
    assert {f for f in disk if 569 in f} == {(176, 345, 569), (176, 568, 569)}
    a, b = json.loads(HERE.with_suffix('.json').read_text())
    left_fan = [(345, 566, 617), (345, 569, 618), (345, 617, 619), (345, 618, 619)]
    right_fan = [tuple(sorted(f)) for f in free.parts([569, 345, 568, 176])]
    for t, rows, fan, stages in [(345, a, left_fan, [left_fan]),
                                (569, b, right_fan, [right_fan[:3], right_fan])]:
        assert set(map(frozenset, arms(h, t).values())) == {
            frozenset(f[:2]) for f in fan[:2]}
        for group, stage in zip(rows, [fan[:1], fan[1:2]] + stages, strict=True):
            tri.tests(core + stage, group)
            lines.extend([[len(group)], *group])
    return ''.join(' '.join(map(str, row))+'\n' for row in lines), b


def verify(bases, bits):
    a, b = bases
    assert a[1][:1232] == b[1][:1232]
    for i in LOCAL:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(a[0][i], b[0][i], strict=True))
    data, rows = request(a, bits)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'quartet'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        subprocess.run([exe], input=data, text=True, check=True)
        # Known 569 fit. Its complete fan must survive the exclusion.
        tri.compile_cover(free.HERE.with_suffix('.cpp'), exe, bits)
        assert free.visit((old(a), a[1]), [569, 345, 568, 176], rows, bits, exe) is None
        print(bits, 'controls passed')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
