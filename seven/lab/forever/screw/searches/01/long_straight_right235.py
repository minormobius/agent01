"""Eliminate the remaining four-position path through 234."""

from pathlib import Path
import tempfile

import long_straight_right386 as previous
from long_straight_right386 import (LOCAL, FREE, MASK, retained, crossing, tests,
                                    filter_tip, compile_cover, run, problem)


def verify(patch, bits, replay=False):
    if replay:
        previous.verify(patch, bits, True)
    w, h, lines, groups = problem(patch, bits)
    # The preceding theorem places 386 in the negative chart (.293,.315).
    # The full fan at 235 is now used, with the second tip filtered anew.
    previous.geometry(w)
    second = LOCAL.CERT['arcs235'][1]
    assert second[0] == [235, 588, 116]
    assert second[2] == [[-1, -1, 115, 422], [1, -1, 0, 16]]
    assert LOCAL.circle(second) <= MASK-FREE
    filter_tip(w, h, second)
    left = [(233, 386, 617), (233, 553, 618), (233, 617, 619), (233, 618, 619)]
    right = [(235, 591, 620), (235, 588, 621), (235, 620, 622), (235, 621, 622)]
    _, f = retained(*patch, [])
    fixed = [r for r in f if set(r) <= MASK-{234, 386, 590}]
    # No ranges from the old 235--591 filter are assumed. Reuse some
    # individual contacts against its first triangle, on the whole circle.
    old = LOCAL.CERT['arcs235'][0][1]
    pre = LOCAL.shift([r for r in old if {234, 386, 590}.isdisjoint(r)], 3)
    local = LOCAL.shift([r for r in LOCAL.CERT['local235']
                         if {234, 386, 590}.isdisjoint(r)], 3)
    extra = [r for r in LOCAL.CERT['other235'] if {234, 386, 590}.isdisjoint(r)]
    rows = extra+pre+local+crossing.between(right, left)
    rows = list(dict.fromkeys(map(tuple, rows)))
    assert LOCAL.labels(rows) <= MASK-{234, 590}
    tests(fixed+left+right, rows)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'finish'
        compile_cover(Path(previous.__file__).with_suffix('.cpp'), exe, bits)
        run([exe, '--finish'], lines, groups+[rows])


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
