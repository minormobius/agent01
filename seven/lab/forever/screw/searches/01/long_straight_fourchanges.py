"""A fourth old position must change to complete four fans and a bridge."""

from pathlib import Path
import subprocess
import tempfile

from long_straight_tail234 import (crossing, retained, tests, run, triples, signs, slide,
                                  filter_tip, MOVED, DATA)


def verify(patch, bits):
    p, f = retained(*patch, [])
    assert bits in (40, 44) and len(p) == 617
    assert MOVED == {234, 386, 590}
    assert {r for r in f if not MOVED.isdisjoint(r)} == {
        (109, 115, 234), (109, 234, 386), (109, 233, 386),
        (115, 234, 590), (115, 590, 591)}
    w = [v if i not in MOVED else p[0] for i, v in enumerate(p)]
    h = [r for r in f if MOVED.isdisjoint(r)]
    assert {(78, 109, 115), (109, 110, 233), (110, 233, 553),
            (112, 378, 479), (114, 376, 427)} <= set(h)
    # Neither 378 nor the initial turn filter sees any of the three movers.
    assert crossing.project378(w, h) == [[1, -1, 119, 440]]
    first = DATA['filter']
    assert first[0] == [109, 233, 110] and first[2] == [[-1, 1, 289, 430], [1, 1, 0, 49]]
    filter_tip(w, h, first)
    old, new = DATA['wing']
    tests(f, old)
    crossing.trial(f, 233, 386, 553, 617, new)
    # The derivative test uses a particular edge and triangle unconditionally.
    fan = [(233, 386, 617), (233, 553, 618), (233, 617, 619), (233, 618, 619)]
    tests(f+fan, [[376, 427, 233, 386, 617]])
    d = [(378, 479, 620)]
    contacts = crossing.between(fan, d)
    tests(f+fan+d, contacts)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'joint'
        flags = ['-DSEVEN_FINE_GRID', '-fsanitize=signed-integer-overflow',
                 '-fno-sanitize-recover=all'] if bits == 44 else []
        subprocess.run(['g++', '-std=c++20', '-O3', *flags,
                        Path(__file__).with_name('long_straight_slide386.cpp'),
                        '-o', exe], check=True)
        run([exe, '--joint'], [[bits]]+crossing.coordinates(w, bits), [old, new, contacts])


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    bits = 44 if '--fine' in sys.argv else 40
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, g))[-1])
    if '--chain' in sys.argv:
        triples(patch, bits)
        signs(patch, bits)
        slide(patch, bits)
    verify(patch, bits)
