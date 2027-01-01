"""Both endpoint bands, the remaining sign and a moving-591 test at 236."""

import json
from pathlib import Path
import tempfile

import long_straight_endturn as ends
from long_straight_hinge386 import crossing, compile_cover, run, filter_tip
from long_straight_threechanges import retained, tests
from long_straight_paths import ray, add, Q

DATA = json.loads(Path(__file__).with_suffix(".json").read_text())
MASK = ends.flip.WINGS.MASK
LOCAL = ends.flip.LOCAL
FREE = {234, 386, 590, 591}


def second(p, f, bits, exe):
    # 591 is free. This first filter excludes its incident triangles entirely.
    h = [r for r in f if FREE.isdisjoint(r)]
    w = [x if i in MASK-FREE else p[109] for i, x in enumerate(p)]
    tip = LOCAL.HINGE['tip233']
    other, l, former = LOCAL.HINGE['other']
    assert tip[0] == [233, 553, 110] and other[0] == [235, 588, 116]
    assert tip[2] == [[-1, -1, 0, 278], [-1, 1, 0, 149], [1, 1, 0, 47], [1, 1, 218, 649]]
    assert [l[0], former[0]] == [[236, 589, 116], [236, 388, 117]]
    cases = [v for v in former[1] if 591 not in v]+DATA['236']
    r = [former[0], cases, [[-1, -1, 0, 1000], [-1, 1, 0, 22], [1, -1, 0, 256],
                            [1, 1, 0, 2], [1, 1, 64, 99], [1, 1, 408, 1000]]]
    for entry in (tip, other, l, r):
        assert LOCAL.circle(entry) <= MASK-FREE
        filter_tip(w, h, entry)
    # Enclose 591 over the entire surviving interval. Restore the one face
    # that uses this turn but neither 234 nor 590 nor 386.
    assert {(115, 116, 235), (115, 235, 591)} <= set(f)
    w[591] = add(w[115], ray(w, [115, 235, 116], [-1, 1, 0, 190*(Q//1000)]))
    h.append((115, 235, 591))
    fan = [(236, 589, 617), (236, 388, 618), (236, 617, 619), (236, 618, 619)]
    a, b = [(233, 553, 621)], [(235, 588, 624)]
    local = [row for row in crossing.EXTRA['local236']+crossing.CERT['extra236']
             if (FREE-{591}).isdisjoint(row)]
    groups = [local, crossing.between(fan, a), crossing.between(fan, b)]
    assert LOCAL.labels(groups) <= MASK-(FREE-{591})
    for extra, rows in zip([[], a, b], groups):
        tests(h+fan+extra, rows)
    low = []
    for sign, cuts in [(-1, [0, 35, 70, 100, 150, 210, 278]), (1, [0, 25, 40])]:
        low.extend([-1, sign, i, j] for i, j in zip(cuts, cuts[1:]))
    run([exe, '--236'], [[bits]]+crossing.coordinates(w, bits),
        groups+[other[2], l[2], r[2], low])
    print('233--553 on negative chart requires parameter > 0.040')


def verify(patch, bits, replay=False):
    if replay:
        ends.verify(patch, bits, True)
    p, f = retained(*patch, [])
    assert len(MASK) == 97 and Q % 1000 == 0
    f = [r for r in f if set(r) <= MASK]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'bands'
        source = Path(__file__)
        compile_cover(source.with_suffix('.cpp'), exe, bits)
        for k, t, v, j, a, b, c in [(233, 110, 69, 553, 552, 232, 111),
                                    (234, 115, 78, 590, 591, 235, 116)]:
            required = [(109, t, v), (109, t, k), (t, k, j), (t, j, a), (t, a, b), (t, b, c)]
            assert {tuple(sorted(r)) for r in required} <= set(f)
            early, late = DATA[str(k)]
            assert LOCAL.labels(early) <= MASK-{j, 386}
            assert LOCAL.labels(late) <= MASK-{386}
            tests(f, early+late)
            w = [x if i in MASK-{k, j, a, 386} else p[109] for i, x in enumerate(p)]
            run([exe], [[bits, k]]+crossing.coordinates(w, bits), [early, late])
        compile_cover(source.with_name('long_straight_fourfans.cpp'), exe, bits)
        second(p, f, bits, exe)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
