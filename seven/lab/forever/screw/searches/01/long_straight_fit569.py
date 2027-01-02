"""Attain the unique four-position repair for 426,567,569 on both bridge rings."""

import json
from pathlib import Path

from long_straight_solo569 import five, gain, seven, six, tri
from long_straight_triad569 import REGION, FINAL
from check import I, add, cross, rat, sub
from long_straight_fiveofsix import scale

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
LOST = {244, 291, 311, 313, 344, 345, 566}
MOVED = {405, 346, 567, 566}
TIPS = {623, 624, 627, 630, 632, 696, 713, 714, 715, 740, 757, 868}
N = 10**8


def old(base, width=0):
    q, h = base
    p = q[:617]
    assert MOVED == FINAL[2] <= REGION
    assert {f for f in h[:847] if set(f) & MOVED} == {
        (175, 345, 566), (175, 566, 567), (175, 346, 567),
        (171, 175, 346), (171, 346, 405), (171, 347, 405)}
    assert (175, 176, 345) in h[:847]
    assert 0 <= width < 100000

    def interval(n):
        return I(rat(n-width, N).lo, rat(n+width, N).hi)

    u, v = (sub(p[i], p[175]) for i in (345, 176))
    p[566] = add(p[175], six.circle(u, v, -1, interval(5468750), 1))
    # T+ from 345. Group the small displacement as in five.point.
    a = sub(p[566], p[175])
    z = interval(1200000)
    d = add(scale(sub(a, scale(u, rat(2))), z), scale(cross(a, u), rat(2)))
    p[567] = add(p[345], scale(d, z*(rat(1)+z*z).inv()))
    for i, u, v, w in [(346, 175, 567, 171), (405, 171, 346, 347)]:
        p[i] = five.roots(p, u, v, w)[1]
        for _ in range(4):
            p[i] = seven.refine(p[i], p[u], p[v], p[w])
    assert all(five.norm2(sub(p[i], q[i])).lo > 0 for i in MOVED)
    assert all(p[i] is q[i] for i in set(range(617))-MOVED)
    return p


def construct(base, width=0):
    return refit(base, width, ROWS, LOST, TIPS, {346, 347, 405, 407, 567, 569})


def refit(base, width, rows, lost, tips, expected):
    q, h = base
    initial = gain.centers(h)
    assert lost | MOVED | {426} <= initial and 569 not in initial
    p = old(base, width)
    g = h[:1232]+[r for r in h[1232:] if r[0] not in lost]
    kept = sorted(set().union(*g))
    assert kept[:1002] == list(range(1002))
    ids = {j: i for i, j in enumerate(kept)}
    g = [tuple(ids[i] for i in r) for r in g]
    p.extend(q[i] for i in kept[617:])
    rebuilt = {r[1] for r in rows if r[0] != 'B'}
    assert rebuilt == expected
    assert (initial & MOVED)-lost <= rebuilt
    assert {k for i, j, k in h[847:1232] if {i, j} & MOVED} <= tips
    v, f = gain.ring.refit((p, g), rows, {569})
    assert f[:1232] == h[:1232] and gain.centers(f) == (initial-lost) | {569}
    assert {i for i in range(1002) if v[i] is not q[i]} == MOVED | tips
    assert all(five.norm2(sub(v[i], q[i])).lo > 0 for i in MOVED | tips)
    for r in h[1232:]:
        if r[0] == 426:
            assert all(v[ids[j]] is q[j] for j in r)
    return v, f


def verify(index, base):
    v, f = construct(base, 1000)
    assert (len(v), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1495, 3535, 2041, 316), (1485, 3510, 2026, 311)][index]
    assert gain.ring.patch.local.audit(v, f) == [
        (33277, 49208, 58, 0), (32611, 48422, 58, 1)][index]
    return v, f


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for i, sheet in enumerate(gain.run()):
        verify(i, sheet)
