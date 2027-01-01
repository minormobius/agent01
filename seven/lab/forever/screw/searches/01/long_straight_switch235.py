"""One old motion supports three pairs, each blocking the missing third fan."""

import json
from pathlib import Path

from long_straight_hinge386 import crossing, retained
from long_straight_pivot375 import point, roots, identify6, check_pairs, norm2, sub
from long_straight_optimal import fan

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
CENTERS = {'L': 234, 'A': 235, 'C': 235, 'R': 236, 'D': 378}
MOVED = {234, 386, 590}


def base(patch):
    p, f = retained(*patch, [])
    assert {r for r in f if not MOVED.isdisjoint(r)} == {
        (109, 115, 234), (109, 234, 386), (109, 233, 386),
        (115, 234, 590), (115, 590, 591)}
    assert (78, 109, 115) in f
    w = p.copy()
    w[234] = point(w, 109, 115, 78, -1, -33539000)
    w[386] = roots(w, 109, 234, 233)[-1]
    w[590] = roots(w, 115, 234, 591)[1]
    assert all(norm2(sub(w[i], p[i])).lo > 0 for i in MOVED)
    return w, f


def place(p, f, name):
    sign, arms = DATA['poses'][name]
    if name == 'B':
        (i, j, k, d, x), = arms
        assert (i, j, k) == (232, 387, 111) and (111, 232, 387) in f[:847]
        f.append((i, j, len(p)))
        p.append(point(p, i, j, k, d, x))
    else:
        t = CENTERS[name]
        assert all(row[0] == t for row in arms)
        fan(p, f, t, sign, [row[1:] for row in arms])


def verify(patch):
    p, f = base(patch)
    for names, target, ends in [('LA', 236, [(589, 116), (388, 117)]),
                                ('LR', 235, [(591, 115), (588, 116)]),
                                ('CR', 234, [(386, 109), (590, 115)])]:
        w, h = p.copy(), f.copy()
        for name in names:
            place(w, h, name)
        # The obstruction gets only the two fans. Do not fix 378
        # or the bridge, or even assume either of them exists.
        assert len(w) == 623 and len(h) == 855
        a, b, rows = DATA[str(target)]
        assert [a[0], b[0]] == [[target, *e] for e in ends]
        crossing.filters(w, h, a, b)
        contacts = crossing.trial(h, target, a[0][1], b[0][1], 623, rows)
        print(names, 'excludes', target, crossing.joint(
            w, a, b, contacts, test=crossing.paired, depth_limit=36))
        for name in 'BD':
            place(w, h, name)
        counts = identify6(w, h)
        expected = set(range(232)) | ({234, 235, 236, 378}-{target})
        assert {i for i, n in counts.items() if n == 7} == expected
        check_pairs(w, h, MOVED | set(range(617, len(w))))
    print('all three pairs, common old disk, common 378 and 232--387')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]))
