"""Same old disk on the other side of the gap. Two free-tip exclusions at 313."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_price569 as price
from long_straight_restore344 import far, fit, free, gain, tri, displacement
from check import Q, sub

HERE = Path(__file__)
TESTS = json.loads(HERE.with_suffix('.json').read_text())
LOCAL = {313, 344, 345, 407, 566, 568, 569}
TIPS = {623, 624, 630, 632, 696, 757}
ROWS = (far.near.prior.ROWS[:11] + [['B', 313, 415, 206, 696, -1, -52000000]]
        + [r for r in fit.ROWS if (r[4] not in TIPS if r[0] == 'B' else r[1] not in LOCAL)])


def place(sheet, point=fit.box_point):
    q, h = sheet
    assert {313, 344, 426} <= gain.centers(h)
    g = h[:1232]+[r for r in h[1232:] if r[0] != 313]
    kept = sorted(set().union(*g))
    assert kept[:1002] == list(range(1002)) and len(kept) == len(q)-1
    names = {t: i for i, t in enumerate(kept)}
    g = [tuple(names[t] for t in r) for r in g]
    v = fit.shift(sheet, point)+[q[i] for i in kept[617:]]
    assert {r[1] for r in ROWS if r[0] != 'B'} == (fit.REBUILT | fit.ADD | {344})-{313}
    p, g = gain.ring.refit((v, g), ROWS, fit.ADD, point=point)
    assert g[:1232] == h[:1232]
    assert {i for i in range(1002) if p[i] is not q[i]} == fit.MOVED | fit.TIPS
    assert gain.centers(g) == (gain.centers(h)-{313}) | fit.ADD
    return p, g


def common(p, g, v, h):
    # Identify each interior vertex by center, and by adjacent tip
    # for a two-interior fan. Single-interior fans have both tips.
    def labels(f):
        ids = {(j,): j for j in range(1002)}
        for t, tip, w in f[1232:]:
            if tip < 1002:
                key = (t, tip if t >= 379 else 0)
                assert ids.setdefault(key, w) == w
        assert set(ids.values()) == set(range(len(ids)))
        faces = {tuple(sorted(row)) for row in f}
        return ids, faces

    a, fa = labels(g)
    b, fb = labels(h)
    assert len(a) == len(p) and len(b) == len(v)
    assert a.keys()-b.keys() == {(344, 0)} and b.keys()-a.keys() == {(313, 0)}
    shared = a.keys() & b.keys()
    def restrict(ids, faces):
        keep = {ids[k]: k for k in shared}
        return {tuple(sorted(keep[j] for j in r)) for r in faces if set(r) <= keep.keys()}
    assert restrict(a, fa) == restrict(b, fb)
    different = {(624,), (630,), (632,), (696,), (757,), (345, 0), (407, 757),
                 (407, 957), (568, 630), (568, 632), (569, 624), (569, 630)}
    for k in shared:
        x, y = p[a[k]], v[b[k]]
        if k in different:
            assert fit.five.norm2(sub(x, y)).lo > 0
        else:
            # The unchanged expressions are shared by construction.
            assert all((i.lo, i.hi) == (j.lo, j.hi) for i, j in zip(x, y, strict=True))
    print('common vertices, displaced', len(shared), len(different), flush=True)


def near_control(p, g):
    # Transplanting the original 696 row unchanged would pierce both
    # triangles of 311 at this fit.
    _, t, j, c, k, d, z = far.near.prior.ROWS[11]
    assert (t, j, c, k) == (313, 415, 206, 696)
    v = p.copy()
    v[k] = fit.box_point(p, t, j, c, d, z)
    (w,) = [w for a, b, w in g[1232:] if (a, b) == (311, 625)]
    for tip in (625, 758):
        row = (313, 696, 311, tip, w)
        assert fit.five.pierces(v, tri.tests(g, [row]))


def verify(i, sheet):
    p, g = place(sheet)
    center, f = place(sheet, fit.five.point)
    assert f == g and all(a.lo <= b.lo <= b.hi <= a.hi
                          for u, v in zip(p, center, strict=True)
                          for a, b in zip(u, v, strict=True))
    assert (len(p), len(tri.edges(g)), len(g), len(gain.centers(g))) == [
        (1504, 3560, 2057, 323), (1494, 3535, 2042, 318)][i]
    assert gain.ring.patch.local.audit(p, g) == [
        (33647, 49719, 58, 0), (33012, 48964, 58, 1)][i]
    v, h = fit.place(sheet)
    assert gain.centers(h)-{313} == gain.centers(g)-{344}
    common(p, g, v, h)
    near_control(p, g)
    assert 100*fit.five.norm2(sub(p[630], p[176])).hi < 216*Q
    assert 100*fit.five.norm2(sub(v[630], v[176])).lo > 274*Q
    displacement(v, h)
    return p, g


def request(base, bits, index):
    p, h = base
    assert price.arms(h, 313) == {696: {313, 415}, 833: {313, 534}}
    old = [r for r in h[:847] if max(r) < 590]
    assert (206, 313, 415) in old and (207, 313, 534) in old

    def inner(t, tip):
        (w,) = [w for i, j, w in h[1232:] if (i, j) == (t, tip)]
        return w

    # Local 590..597 are G, U, V, the two 310 tips and its interior,
    # the bridge on 308--572 and the interior at 573 next to tip 798.
    ids = [inner(344, 632), inner(569, 630), inner(569, 624),
           725, 801, inner(310, 725), 799, inner(573, 798)]
    assert len(set(ids)) == 8 and {696, 833}.isdisjoint(ids)
    label = {j: 590+i for i, j in enumerate(ids)}
    incident = [r for r in h[847:] if set(r) & set(ids)]
    assert all(not (590 <= j < 620) for r in incident for j in r)
    other = [tuple(sorted(label.get(j, j) for j in r)) for r in incident]
    allowed = {590, 591, 592} | ({593, 594, 595} if index == 0 else {596, 597})
    q = p[:590]+[p[j] if 590+i in allowed else p[0] for i, j in enumerate(ids)]+[p[0]]*19
    assert len(q) == 617
    lines = [[bits, 313, 415, 206, 313, 534, 207]]+free.crossing.coordinates(q, bits)
    fan = [(313, 415, 617), (313, 534, 618), (313, 617, 619), (313, 618, 619)]
    used = set()
    for rows, stage in zip(TESTS[index], (fan[:1], fan[1:2], fan), strict=True):
        tri.tests(old+other+stage, rows)
        used.update(j for r in rows for j in r if j >= 590)
        lines.extend([[len(rows)], *rows])
    assert used == allowed | {617, 618, 619}
    return ''.join(' '.join(map(str, r))+'\n' for r in lines)


def covers(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'price'
        tri.compile_cover(Path(price.__file__).with_suffix('.cpp'), exe, bits)
        for i, base in enumerate(bases):
            for index in range(2):
                data = request(base, bits, index)
                result = subprocess.run([exe], input=data, text=True, capture_output=True, check=True)
                print('disk, grid, test, visits', i, bits, index, int(result.stdout), flush=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    bases = [verify(i, b) for i, b in enumerate(gain.run())]
    covers(bases, 44 if '--fine' in sys.argv else 40)
