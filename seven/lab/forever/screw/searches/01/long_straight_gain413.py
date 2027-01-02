"""Close 413 without any losses at the proved minimum of five old moves."""

import long_straight_gain326 as prior
from long_straight_gain326 import fit, gain, tri
from long_straight_last413 import four, SETS
from check import sub, norm2

MOVED = {304, 305, 413, 541, 542}
TIPS = {675, 676, 677, 783, 815, 858, 891, 894}
REBUILT = {303, 304, 305, 306, 540, 541, 542, 543}
ROWS = [
    ['B', 306, 543, 199, 783, -1, -14872794],
    ['S', 306, 783, 982, -1],
    ['B', 542, 543, 199, 815, -1, -50287713],
    ['D', 543, 783, 306, 815, -1, -68943959, -1],
    ['B', 305, 542, 199, 894, 1, 45294004],
    ['D', 542, 815, 543, 894, 1, 1999404, 1],
    ['B', 305, 413, 198, 677, -1, -79845975],
    ['S', 305, 677, 894, -1],
    ['B', 304, 413, 198, 675, -1, 66873349],
    ['D', 413, 675, 304, 677, -1, -24732182, 1],
    ['B', 304, 541, 197, 676, -1, -11672487],
    ['S', 304, 675, 676, -1],
    ['B', 540, 541, 197, 858, -1, -10352772],
    ['D', 541, 676, 304, 858, 1, 33226327, -1],
    ['B', 303, 540, 197, 891, -1, 15500540],
    ['D', 540, 858, 541, 891, -1, -25180196, 1],
    ['S', 303, 891, 898, -1],
]


def shift(base, point=fit.box_point):
    q, h = base
    assert sorted(MOVED) in SETS['cases'] and MOVED <= four.REGION
    assert {f for f in h[:847] if not MOVED.isdisjoint(f)} == {
        (197, 198, 304), (197, 304, 541), (197, 540, 541),
        (198, 199, 305), (198, 304, 413), (198, 305, 413),
        (199, 305, 542), (199, 542, 543)}
    p = q.copy()
    p[304] = point(p, 197, 198, 304, -1, 60473633)
    p[305] = point(p, 199, 198, 305, 1, 41625977)
    p[541] = fit.five.roots(p, 197, 304, 540)[-1]
    p[542] = fit.five.roots(p, 199, 305, 543)[-1]
    p[413] = fit.five.roots(p, 198, 304, 305)[-1]
    return p


def place(base, point=fit.box_point):
    q, h = base
    old = gain.centers(h)
    assert REBUILT | {291, 292, 436} <= old and 413 not in old
    assert {r[1] for r in ROWS if r[0] != 'B'} == REBUILT | {413}
    assert {k for i, j, k in h[847:1232] if MOVED & {i, j}} == TIPS-{783, 891}
    assert {t for i, j, k in h[847:1232] if k in TIPS for t in (i, j)} == REBUILT | {413}
    p, f = gain.ring.refit((shift(base, point), h), ROWS, {413}, point=point)
    assert f[:-3] == h and gain.centers(f) == old | {413}
    interior = {k for t, i, j in h[1232:] if t in REBUILT for k in (i, j) if k >= 1002}
    changed = {i for i in range(len(q)) if p[i] is not q[i]}
    assert len(interior) == 12 and changed == MOVED | TIPS | interior
    assert all(norm2(sub(p[i], q[i])).lo > 0 for i in changed)
    return p, f


def verify(index, base):
    q, h = base
    p, f = place(base)
    v, g = place(base, fit.five.point)
    assert f == g and all(a.lo <= b.lo <= b.hi <= a.hi
                          for x, y in zip(p, v, strict=True)
                          for a, b in zip(x, y, strict=True))
    assert (len(p), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1511, 3578, 2068, 327), (1505, 3563, 2059, 324)][index]
    print('disk, complete boundary', index, len(gain.centers(f)), flush=True)
    assert gain.ring.patch.local.audit(p, f) == [
        (34015, 50179, 58, 0), (33637, 49730, 58, 1)][index]
    return p, f


def run():
    refs = gain.run()
    bases = prior.stage(prior.build(refs, 8), refs, 8)
    return [verify(i, base) for i, base in enumerate(bases)]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    run()
