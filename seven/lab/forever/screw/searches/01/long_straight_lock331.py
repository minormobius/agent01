"""The 330 repair prevents 331 throughout a closed subinterval, with all tips free."""

from pathlib import Path
import json
import subprocess
import sys
import tempfile

from long_straight_attain429 import arm, crossing, hinges, tri
from long_straight_pair523 import joint, ANY, rect

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
SCALE = 16


def cover(bases, exe, bits):
    q, h = bases[0]
    axis = (524, 189, 410, 190)
    old = h[:847]
    assert {f for f in old if 331 in f} == {
        (189, 331, 524), (189, 190, 331), (190, 331, 410)}
    assert {(84, 190, 231), (190, 231, 330), (190, 330, 410), (231, 330, 509)} <= set(old)
    assert {(331, 410, 785), (331, 524, 673)} <= set(h[847:1232])
    fan = [(331, 524, 617), (331, 410, 618), (331, 617, 619), (331, 618, 619)]
    for group, part in zip(ROWS, [fan[:1], fan[1:2], fan], strict=True):
        tri.tests(old+part, group)
    support = {v for group in ROWS for row in group for v in row if v < 617}
    support.update({331, *axis, 84, 190, 231, 508})
    assert support.isdisjoint({439, 452, 484, 558})
    assert len(bases) == 2 and bases[1][1][:1232] == h[:1232]
    for i in support:
        assert all((a.lo, a.hi) == (b.lo, b.hi) for a, b in zip(q[i], bases[1][0][i]))
    tail = []
    for group in ROWS+[rect(ANY, ANY)]:
        tail.extend([[len(group)], *group])

    def visit(lo, hi):
        y = q[:617]
        arm(y, lo, hi, scale=SCALE)
        lines = [[bits, 0, 331, *axis]]+crossing.coordinates(y, bits)+tail
        request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
        result = subprocess.run([exe], input=request, text=True, stdout=subprocess.PIPE)
        if result.returncode == 1:
            assert hi-lo > 1, (lo, hi)
            mid = (lo+hi)//2
            return visit(lo, mid)+visit(mid, hi)
        result.check_returncode()
        words = result.stdout.split()
        assert words[:5] == ['fan', '331', 'mode', '0', 'leaves']
        return [int(words[5])]

    # The parameter used by arm is the signed half angle in units of 1/2048.
    counts = []
    for lo in range(-1900, -1685, 10):
        counts.extend(visit(lo*SCALE, min(lo+10, -1685)*SCALE))
    print('331 excluded, intervals and leaves', len(counts), sum(counts))


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        tri.compile_cover(joint.HERE.with_suffix('.cpp'), exe, bits)
        cover(bases, exe, bits)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), 44 if '--fine' in sys.argv else 40)
