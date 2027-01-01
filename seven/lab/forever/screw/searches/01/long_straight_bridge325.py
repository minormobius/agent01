"""Couple both paths through 420 to the necessary 334--560 bridge."""

from pathlib import Path
import tempfile

import long_straight_omit325 as previous
from long_straight_omit325 import previous as hinge, last, tri, crossing, edges, compile_cover


def verify(patch, bits, chain=False):
    if chain:
        fixed = previous.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    es = edges(f)
    mask = last.candidates(p, f, es)
    assert 91 in hinge.support.available(p, f, es, mask)-mask
    assert (90, 91, 211) in f and {90, 211} <= mask
    left = {(k, j, l) for (k, j, _, _, _, _, l, _), _ in hinge.DATA}
    left |= {(510, 511, 558), (512, 513, 558), (558, 560, 561)}
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'link'
        if not chain:
            compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
            fixed = previous.cover(p, f, mask, bits, exe)
        compile_cover(Path(hinge.__file__).with_suffix('.cpp'), exe, bits)
        for key, bands in hinge.DATA[:2]:
            k, j, _, _, _, _, l, _ = key
            assert fixed <= mask-{k, j, l}
            # The controls still pass without requiring a new bridge.
            hinge.project(p, f, mask, key, bands, bits, exe)
            # Use no allowed old-angle ranges. Both charts and all four
            # sphere sign pairs must be covered again from scratch.
            triple = hinge.project(p, f, mask | {91}, key, [], bits, exe, bridge=True)
            left.remove(triple)
    assert len(left) == 9 and all(420 not in t for t in left)
    choices = 3+sum(len({row[1:3] for row in bands}) for _, bands in hinge.DATA[2:])
    intervals = 4+sum(len(bands) for _, bands in hinge.DATA[2:])
    assert (choices, intervals) == (14, 18)
    print('remaining', sorted(left))
    print(choices, 'sign choices in', intervals, 'parameter bands')
    return left


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
