"""Project the remaining path to a short negative arc at 233--386."""

from pathlib import Path
import tempfile

import long_straight_right235 as previous
from long_straight_right386 import (MASK, LOCAL, retained, crossing, tests,
                                    run, compile_cover)

FREE = {233, 386, 552, 553}


def problem(patch, bits):
    p, f = retained(*patch, [])
    f = [r for r in f if set(r) <= MASK]
    assert {(69, 109, 110), (109, 110, 233), (109, 233, 386), (109, 234, 386),
            (110, 111, 232), (110, 232, 552), (110, 552, 553), (110, 233, 553)} <= set(f)
    w = [x if i in MASK-FREE else p[109] for i, x in enumerate(p)]
    old, new = LOCAL.SLIDE[:2]
    extra = [[233, 619, 110, 111, 232], [110, 111, 233, 617, 619],
             [617, 619, 69, 110, 111], [159, 160, 233, 553, 618],
             [553, 618, 58, 159, 160], [553, 618, 159, 160, 362],
             [233, 619, 124, 125, 239], [124, 125, 233, 617, 619],
             [235, 588, 233, 618, 619], [110, 232, 233, 618, 619],
             [618, 619, 110, 233, 553]]
    local = [r for r in old if 552 not in r]
    rows = list(dict.fromkeys(map(tuple, extra+[r for r in new if 552 not in r])))
    central = [r for r in old if {552, 553}.isdisjoint(r)]
    first = [r for r in new if 617 in r and {552, 553, 618, 619}.isdisjoint(r)]
    first += [[115, 590, 233, 386, 617], [233, 617, 115, 234, 590],
              [386, 617, 117, 236, 388], [386, 617, 115, 235, 591]]
    groups = [local, rows, central, first]
    assert LOCAL.labels(groups) <= MASK-{552}
    assert LOCAL.labels([central, first]) <= MASK-{552, 553}
    tests(f, local+central)
    crossing.trial(f, 233, 386, 553, 617, rows+first)
    return w, f, [[bits]]+crossing.coordinates(w, bits), groups


def verify(patch, bits, replay=False):
    if replay:
        previous.verify(patch, bits, True)
    w, f, lines, groups = problem(patch, bits)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'left'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        run([exe], lines, groups)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
