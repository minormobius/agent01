"""Project out both ends of the 234 turn while 591 is free."""

from pathlib import Path
import tempfile

import long_straight_endbands as bands
from long_straight_endbands import MASK, LOCAL, FREE, retained, crossing, tests
from long_straight_hinge386 import filter_tip, run, compile_cover
from long_straight_tail234 import geometry


def problem(patch, bits):
    p, f = retained(*patch, [])
    f = [r for r in f if set(r) <= MASK]
    w = [x if i in MASK-FREE else p[109] for i, x in enumerate(p)]
    h = [r for r in f if FREE.isdisjoint(r)]
    assert {(109, 110, 233), (78, 109, 115), (115, 116, 235), (110, 233, 553),
            (112, 378, 479), (114, 376, 427)} <= set(h)
    assert {(109, 115, 234), (109, 234, 386), (109, 233, 386),
            (115, 234, 590), (115, 590, 591), (115, 235, 591)} <= set(f)
    fan = [(233, 386, 617), (233, 553, 618), (233, 617, 619), (233, 618, 619)]
    old, new = LOCAL.TAIL['wing']
    # Contacts involving the endpoint require a separate quantified cover.
    end = {590, 591}
    base = [r for r in old if end.isdisjoint(r)]
    local = [r for r in new if end.isdisjoint(r)]
    extended = [r for r in old if end.intersection(r)]+sum(bands.DATA['234'], [])
    extra = [r for r in new if end.intersection(r)]
    single = [r for r in extra if {618, 619}.isdisjoint(r)]
    d = [(378, 479, 620)]
    contacts = crossing.between(fan, d)
    groups = [base, local, contacts, extended, extra, single]
    assert LOCAL.labels(groups) <= MASK
    tests(f, base+extended)
    tests(f+fan, [[376, 427, 233, 386, 617]])
    crossing.trial(f, 233, 386, 553, 617, local+extra)
    tests(f+fan+d, contacts)
    return w, h, [[bits]]+crossing.coordinates(w, bits), groups


def verify(patch, bits, replay=False):
    if replay:
        bands.verify(patch, bits, True)
    w, h, lines, groups = problem(patch, bits)
    assert crossing.project378(w, h) == [[1, -1, 119, 440]]
    arc = LOCAL.TAIL['filter']
    assert arc[0] == [109, 233, 110] and arc[2] == [[-1, 1, 289, 430], [1, 1, 0, 49]]
    filter_tip(w, h, arc)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        run([exe], lines, groups)
    geometry(w)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
