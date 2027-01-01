"""Exclude both four-site sets containing a reflected 479."""

from pathlib import Path
import tempfile

import long_straight_pairarms as arms
import long_straight_hinge386 as hinge
from long_straight_hinge386 import crossing, compile_cover, run, filter_tip
from long_straight_threechanges import edges, reflected, retained, tests

WINGS = arms.chain.previous.wings
LOCAL = WINGS.local


def verify(patch, bits, replay=False):
    if replay:
        arms.verify(patch, bits, True)
    p, f = retained(*patch, [])
    fixed = [112, 378, 478]
    assert set(fixed) <= WINGS.MASK
    q = reflected(p, 479, fixed, edges(f))
    mirrors = [r for r in f if 479 in r]
    assert set(mirrors) == {(112, 378, 479), (112, 478, 479)}
    # The dependency superset includes the filters, the signed turn
    # restriction, the link at 236, and the fixed barrier edge 376--427.
    active = LOCAL.special_sites() | {479, *fixed}
    assert active <= WINGS.MASK
    q = [v if i in active else p[109] for i, v in enumerate(q)]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        source = Path(__file__)
        compile_cover(source.with_name('long_straight_hinge386.cpp'), exe, bits)
        hinge.project(q, f, bits, exe)
        compile_cover(source.with_name('long_straight_fourfans.cpp'), exe, bits)
        hinge.restrict_second(q, f, bits, exe)
        compile_cover(source.with_name('long_straight_slide386.cpp'), exe, bits)
        fan = [(233, 386, 617), (233, 553, 618), (233, 617, 619), (233, 618, 619)]
        for k, moved, groups in [(233, {233, 386, 553}, LOCAL.SLIDE[:2]),
                                 (234, {234, 386, 590}, LOCAL.TAIL['wing'])]:
            assert sorted(moved | {479}) in WINGS.DATA['remaining']
            w = [v if i not in moved else p[109] for i, v in enumerate(q)]
            touched = [r for r in f if not moved.isdisjoint(r)]
            if k == 234:
                arc = LOCAL.TAIL['filter']
                assert arc[0] == [109, 233, 110]
                assert arc[2] == [[-1, 1, 289, 430], [1, 1, 0, 49]]
                filter_tip(w, [r for r in f if moved.isdisjoint(r)], arc)
                tests(f+fan, [[376, 427, 233, 386, 617]])
            old = groups[0] + crossing.between(touched, mirrors)
            new = groups[1] + crossing.between(fan, mirrors)
            assert LOCAL.labels([old, new]) <= active
            tests(f, old)
            crossing.trial(f, 233, 386, 553, 617, new)
            run([exe, '--flip'+str(k)], [[bits]]+crossing.coordinates(w, bits), [old, new])
    left = [v for v in WINGS.DATA['remaining'] if 386 in v and 479 not in v]
    assert left == [[233, 386, 552, 553], [234, 386, 590, 591]]
    print('remaining', left)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
