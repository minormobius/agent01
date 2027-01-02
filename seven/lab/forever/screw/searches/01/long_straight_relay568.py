"""Four fifth-disk moves, both stars at 568 and 569 and the entire bridge ring."""

import json
from pathlib import Path

import long_straight_attain568 as first
from long_straight_attain568 import five, gain, tri, MOVED, refine
from check import Q

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
LOST = {310, 313, 426, 534}
GAINED = {568, 569}
TIPS = {623, 624, 625, 630, 632, 696, 725, 757, 758, 798, 800,
        801, 833, 834, 839, 941}


def reflect(base):
    q, h = base
    anchors = [207, 313, 535]
    p = tri.reflected(q, 534, anchors, tri.edges(h[:847]))
    for _ in range(3):
        p[534] = refine(p[534], *(p[j] for j in anchors))
    return p, h


def compact(base):
    # Only vertices internal to the four deleted fans lose their labels.
    q, h = base
    assert LOST <= gain.centers(h)
    g = h[:1232]+[t for t in h[1232:] if t[0] not in LOST]
    kept = sorted(set().union(*g))
    assert kept[:1002] == list(range(1002)) and len(kept) == len(q)-6
    index = {j: i for i, j in enumerate(kept)}
    return [q[j] for j in kept], [tuple(index[j] for j in t) for t in g]


def verify(i, base):
    q, h = base
    original, _ = first.attain(base)
    gap = five.norm2(five.sub(original[426], original[204]))
    assert gap.lo * 1000**2 > Q * 28**2
    p, g = reflect(compact(base))
    # Use the opposite end of the linkage as the free variable.
    assert (203, 204, 310) in g[:847] and (310, 426, 801) in g[847:1232]
    p[426] = five.point(p, 203, 310, 204, 1, -30000)
    p[309] = five.roots(p, 203, 426, 202)[1]
    p[573] = five.roots(p, 202, 309, 572)[1]
    p[801] = five.point(p, 310, 426, 203, -1, 89100000)
    assert all(t not in gain.centers(g) for t in (310, 426))
    rebuilt = {r[1] for r in ROWS if r[0] != 'B'}
    assert {t for t in gain.centers(g) if t in MOVED} <= rebuilt
    v, f = gain.ring.refit((p, g), ROWS, GAINED)
    assert f[:1232] == h[:1232]
    assert gain.centers(f) == (gain.centers(h)-LOST) | GAINED
    assert {k for k in range(1002) if v[k] is not q[k]} == MOVED | TIPS
    assert all(five.norm2(five.sub(v[k], q[k])).lo > 0 for k in MOVED | TIPS)
    assert (len(v), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1499, 3547, 2049, 320), (1489, 3522, 2034, 315)][i]
    assert gain.ring.patch.local.audit(v, f) == [
        (33544, 49549, 58, 0), (32913, 48798, 58, 1)][i]
    return v, f


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for index, sheet in enumerate(gain.run()):
        verify(index, sheet)
