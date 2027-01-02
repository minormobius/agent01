"""Necessary turns of three bridge tips when restoring 344 after the gain."""

from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_far569 as far
import long_straight_gain323 as fit
from long_straight_price569 import arms, free, gain, tri
from check import I, Q, add, rat, sub

HERE = Path(__file__)
SUPPORT = {
    49, 50, 59, 60, 63, 64, 93, 171, 175, 176, 177, 178, 179, 180, 182, 204, 205,
    206, 207, 291, 310, 311, 312, 313, 342, 343, 344, 345, 346, 385, 407, 415,
    530, 531, 532, 533, 566, 567, 568, 569,
}


def request(sheet, bits):
    p, h = sheet
    assert len(SUPPORT) == 40 and SUPPORT.isdisjoint(fit.MOVED | far.M | {535})
    near, used = far.near.request(sheet, 345, bits)
    assert len(used) == 19 and used <= SUPPORT
    old = [r for r in h[:847] if set(r) <= SUPPORT]
    for t in (344, 569):
        j, c, k, d = far.AXES[t]
        assert {frozenset(e) for e in arms(h, t).values()} == {
            frozenset((t, j)), frozenset((t, k))}
        incident = [(t, j, c), (t, k, d)] + ([(t, c, d)] if c != d else [])
        assert {r for r in old if t in r} == {tuple(sorted(r)) for r in incident}
    assert (206, 313, 415) in old
    assert {(313, 415, 696), (344, 407, 757), (344, 568, 632),
            (345, 569, 624), (568, 569, 630)} <= set(h[847:1232])
    # B,F,U,V of 569 are 590..593. The two tips and the closing
    # point at 344 are 617..619. Reuse 617 for the separate P test.
    fan = [(568, 569, 591), (345, 569, 590), (569, 591, 592),
           (569, 592, 593), (569, 590, 593)]
    side = [(344, 568, 617), (344, 407, 618), (344, 617, 619), (344, 618, 619)]
    stages = [side[:1], side[1:2], side]
    bridge = [(313, 415, 617)]
    lines = [[bits]] + free.crossing.coordinates([p[i] if i in SUPPORT | {94} else p[0]
                                                 for i in range(617)], bits)
    for name, groups, faces in (
            ('569', far.DATA['569'], [fan[:1], fan[1:2], fan[:3], fan]),
            ('344', far.DATA['344'], stages),
            ('joint344', far.DATA['joint344'], [g+fan for g in stages]),
            ('P', far.DATA['313'][:1], [bridge]),
            ('joint313', far.DATA['joint313'], [bridge+[fan[3]]])):
        for group, stage in zip(groups, faces, strict=True):
            rows = [r for r in group if {534, 535}.isdisjoint(r)]
            assert rows
            allowed = SUPPORT | ({94} if name == 'P' else set())
            fixed = [r for r in h[:847] if set(r) <= allowed]
            tri.tests(fixed+stage, rows)
            lines.extend([[len(rows)], *rows])
    return near, ''.join(' '.join(map(str, row))+'\n' for row in lines)


def displacement(q, h):
    # Turn endpoints in units of 1/128. Displacement bounds in hundredths.
    # For each fan neighbor use |old neighbor - new tip| and the unit edge.
    turns = [
        (569, 568, 176, 630, 70, [(-1, 80, 99)], [(569, -67), (568, 20)]),
        (344, 407, 177, 757, 102, [(1, 80, 128), (-1, -128, -19)], []),
        (313, 415, 206, 696, 12, [(1, -27, 0), (1, 126, 128), (-1, -128, -35)],
         [(313, 9)]),
    ]
    changed = set()
    cells = 0
    for t, a, b, tip, bound, arcs, fans in turns:
        changed.add(tip)
        neighbors = []
        for center, gap in fans:
            (other,) = [i for f in h[1232:] if f[0] == center and tip in f
                        for i in f if i >= 1002]
            changed.add(other)
            neighbors.append((other, gap))
        for chart, lo, hi in arcs:
            for j in range(4*lo, 4*hi):
                z = I(rat(min(abs(j), abs(j+1)), 512).lo,
                      rat(max(abs(j), abs(j+1)), 512).hi)
                ray = far.trade.six.circle(sub(q[a], q[t]), sub(q[b], q[t]),
                                           chart, z, -1 if j < 0 else 1)
                point = add(q[t], ray)
                assert fit.five.norm2(sub(point, q[tip])).lo * 10000 > Q * bound**2
                for other, gap in neighbors:
                    d = fit.five.norm2(sub(point, q[other]))
                    limit = Q * (100+gap)**2
                    if gap < 0:
                        assert d.hi * 10000 < limit
                    else:
                        assert d.lo * 10000 > limit
                cells += 1
    assert len(changed) == 6
    print('cells, displaced labels', cells, sorted(changed), flush=True)


def controls(sheets):
    for i, sheet in enumerate(sheets):
        for build, small in [(fit.verify, True), (far.near.prior.verify, False)]:
            q, h = build(i, sheet)
            assert all(q[t] is sheet[0][t] for t in SUPPORT | {94})
            assert {345, 568, 569} <= gain.centers(h)
            assert (344 in gain.centers(h)) != small
            d = fit.five.norm2(sub(q[630], q[176]))
            if small:
                assert 100*d.lo > 274*Q
                displacement(q, h)
            else:
                assert 100*d.hi < 216*Q
            print('control, small x, squared distance bounds / Q', i, small, d.lo, d.hi,
                  flush=True)


def verify(sheets, bits):
    with tempfile.TemporaryDirectory() as tmp:
        elbow, joint = Path(tmp)/'elbow', Path(tmp)/'joint'
        tri.compile_cover(far.near.HERE.with_suffix('.cpp'), elbow, bits)
        tri.compile_cover(HERE.with_suffix('.cpp'), joint, bits)
        for i, sheet in enumerate(sheets):
            print('sheet, bits', i, bits, flush=True)
            for exe, data in zip((elbow, joint), request(sheet, bits), strict=True):
                subprocess.run([exe], input=data, text=True, check=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    sheets = gain.run()
    if '--controls' in sys.argv:
        controls(sheets)
    else:
        verify(sheets, 44 if '--fine' in sys.argv else 40)
