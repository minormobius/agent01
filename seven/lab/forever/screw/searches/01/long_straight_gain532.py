"""After 413, close 532 by changing one tip or four interiors."""

import long_straight_gain413 as prior
from long_straight_gain413 import fit, gain, tri
from check import norm2, sub

ROWS = [
    ['D', 532, 683, 533, 625, -1, -68466524, -1],
    ['D', 434, 836, 435, 692, 1, 44183311, -1],
    ['D', 435, 836, 434, 816, 1, -81955388, -1],
]

ONE = [
    ['B', 532, 533, 205, 683, -1, 21531042],
    ['D', 532, 683, 533, 625, -1, -5401352, -1],
]


def place(base, point=fit.box_point, *, turn=False):
    q, h = base
    assert {434, 435} <= gain.centers(h) and 532 not in gain.centers(h)
    p, f = gain.ring.refit(base, ONE if turn else ROWS, {532}, point=point)
    assert f[:-3] == h and gain.centers(f) == gain.centers(h) | {532}
    moved = {k for t, i, j in h[1232:] if t in (434, 435) for k in (i, j) if k >= 1002}
    assert len(moved) == 4
    if turn:
        assert 533 not in gain.centers(h)
        moved = {683}
    assert moved == {j for j in range(len(q)) if p[j] is not q[j]}
    assert all(norm2(sub(p[i], q[i])).lo > 0 for i in moved)
    return p, f


def verify(index, base, *, turn=False):
    p, f = place(base, turn=turn)
    v, g = place(base, fit.five.point, turn=turn)
    assert f == g and all(a.lo <= b.lo <= b.hi <= a.hi
                          for x, y in zip(p, v, strict=True)
                          for a, b in zip(x, y, strict=True))
    assert (len(p), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1513, 3583, 2071, 328), (1507, 3568, 2062, 325)][index]
    print('disk, complete boundary', index, len(gain.centers(f)), flush=True)
    result = gain.ring.patch.local.audit(p, f)
    if turn:
        assert result == [(34130, 50318, 58, 0), (33752, 49869, 58, 1)][index]
    else:
        assert result == [(34157, 50345, 58, 0), (33780, 49897, 58, 1)][index]
    return p, f


def run():
    bases = prior.run()
    for i, base in enumerate(bases):
        verify(i, base, turn=True)
    return [verify(i, base) for i, base in enumerate(bases)]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    run()
