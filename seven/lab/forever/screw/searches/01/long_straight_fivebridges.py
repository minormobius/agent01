"""Attain five changes with all 385 bridges and 143 single fans."""

import json
from pathlib import Path

import long_straight_fiveattained as small
from long_straight_fiveattained import (MOVED, TARGETS, crossing, point, roots,
    identify6, check_pairs, norm2, sub)
from long_straight_pivot375 import fans
from long_straight_gaps6 import disjoint
from check import dot, cross

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
OPEN = {234, 239, 240, 334}


def separation(p, f, changed):
    # The two nearly coincident fans require a varying separator.
    left, right = (375, 618, 1008), (376, 480, 756)
    assert left in f and right in f and changed.intersection(left)
    n = cross(sub(p[1008], p[375]), sub(p[756], p[376]))
    for i in (376, 480):
        for j in (375, 618):
            assert dot(n, sub(p[i], p[j])).lo > 0
    # Handle all comparisons with 'left' separately.
    other = [r for r in f if r != left]
    assert len(other) == len(f)-1
    for r in other:
        if r != right:
            disjoint(p, left, r)
    pairs, _ = check_pairs(p, other, changed)
    print('total affected pairs', pairs+len(other))


def build(patch):
    w, h = patch
    tips, centers = fans(w, h)
    p, f = small.refit(patch)
    # Replace just the triple, retaining the 592--593 choice. The
    # supporting triangle (113,114,376) was checked in small.refit.
    p[427] = point(w, 114, 376, 113, -1, 24330401)
    p[375] = roots(p, 114, 118, 427)[-1]
    p[579] = roots(p, 118, 375, 578)[-1]
    assert {i for i in range(617) if p[i] is not w[i]} == MOVED
    assert all(norm2(sub(p[i], w[i])).lo > 0 for i in MOVED)
    assert len(tips) == 385 and set(tips.values()) == set(range(617, 1002))
    assert {(a, i): k for a, i, k in h[847:1232]} == tips
    p.extend(w[617:1002])
    f.extend(h[847:1232])
    done, used = set(), set()
    for sign, arms in ROWS:
        assert sign in (-1, 0, 1) and len(arms) == 1+abs(sign)
        t = arms[0][0]
        pair = []
        for a, i, j, d, x in arms:
            assert a == t and tuple(sorted((t, i, j))) in f[:847]
            k = tips[t, i]
            assert k not in used
            used.add(k)
            p[k] = point(p, t, i, j, d, x)
            pair.append(k)
        if sign:
            assert t not in done and {k for e, k in tips.items() if t in e} == set(pair)
            done.add(t)
            f.extend((t, k, len(p)) for k in pair)
            p.append(roots(p, t, *pair)[sign])
    assert {k for e, k in tips.items() if MOVED.intersection(e)} <= used
    assert len(used) == 23 and done == TARGETS | {232, 241, 375, 376}
    changed = MOVED | used | set(range(1002, len(p)))
    # Copy each remaining center only with both its original tips.
    for t in sorted(set(centers)-OPEN-done):
        old = [r for r in h[1232:] if r[0] == t]
        assert t not in MOVED and len(old) == 2 and old[0][2] == old[1][2]
        assert all(k not in used for _, k, _ in old)
        f.extend((t, k, len(p)) for _, k, _ in old)
        p.append(w[old[0][2]])
    assert len(f) == 1518 and len(p) == 1145
    counts = identify6(p, f)
    assert {t for t, n in counts.items() if n == 7} == set(range(379))-OPEN
    assert fans(p, f)[0] == tips
    separation(p, f, changed)
    print('rebuilt tips', len(used), 'remaining single gaps', sorted(OPEN))
    return p, f


def verify(patch, bits, replay=False):
    if replay:
        small.verify(patch, bits, True)
    return build(patch)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
