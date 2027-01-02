"""Exclude the last two supports for keeping 426 while completing 568 and 569."""

from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_keep426 as keep
from long_straight_keep426 import free, tri, gain
from check import Q, cross, dot, rat, scale, sub

# a,b,t,d,J,L,r,q in the two-angle projection. The first endpoint t
# is the center at which we test all three remaining fan angles.
CASES = {12: (344, 407, 569, 568, 177, 343, 345, 175),
         15: (345, 566, 568, 569, 175, 567, 344, 177)}


def job(base, index, bits, *, omit=frozenset(), central=False):
    positions, faces = base
    old = faces[:847]
    a, b, t, d, j, l, r, q = CASES[index]
    changed = {a, b, t, d}
    assert changed == keep.CASES[index]
    if central:
        assert index == 15 and omit == {b, l}
        changed.remove(b)
    assert changed.isdisjoint(omit)
    fixed = keep.LARGER-changed-omit
    assert {176, j, r, q} <= fixed and len(set(CASES[index]) | {176}) == 9
    assert central or l in fixed
    assert tuple(sorted((176, r, q))) in old
    core = [f for f in old if set(f) <= fixed]
    lines = [[bits, *CASES[index]]]+free.crossing.coordinates(positions[:617], bits)
    live = []
    for group in [[(176, r, t)], [(176, t, d)], [(176, a, d), (176, j, a)],
                  [] if central else [(j, a, b), (j, l, b)]]:
        live.extend(tuple(sorted(f)) for f in group)
        rows = free.crossing.between(live, core+live)
        tri.tests(core+live, rows)
        assert set().union(*rows) <= fixed | changed
        lines.extend([[len(rows)], *rows])
    assert set(live) == {f for f in old if not changed.isdisjoint(f) and omit.isdisjoint(f)}

    item = keep.prev.trim(keep.ITEMS[t], {a, b})
    x, groups, _ = item
    assert x == [t, r, d, 176] and free.support(item) <= fixed | {t, d}
    assert {i+h-t for i, h, _ in faces[847:1232] if t in (i, h)} == {r, d}
    assert {f for f in old if t in f} == set(live[:2])
    fan = [tuple(sorted(f)) for f in free.parts(x)]
    lines.append(x)
    for stage, rows in zip((fan[:1], fan[1:2], fan[:3], fan), groups, strict=True):
        tri.tests(old+stage, rows)
        lines.extend([[len(rows)], *rows])
    return ''.join(' '.join(map(str, row))+'\n' for row in lines)


def reference_cell(base, index):
    # Invert the two charts on the unaltered reference. The perpendicular
    # radius squared is 3/4, and the sign of its projected cosine gives
    # the chart. The same cell must survive at every parameter value.
    p, _ = base
    _, _, t, d, _, _, r, q = CASES[index]

    def coord(i, j, k, sign):
        u = sub(p[i], p[176])
        mid = scale(u, rat(1, 2))
        v = sub(sub(p[j], p[176]), mid)
        w = sub(sub(p[k], p[176]), mid)
        co = dot(v, w)*rat(sign)
        assert co.lo > 0
        z = dot(cross(u, v), w)*rat(sign)*(co+rat(3, 4)).inv()
        assert z.lo*512//Q == z.hi*512//Q
        return z.lo*512//Q

    chart = 1 if t == 569 else -1
    return [coord(r, q, t, chart), coord(t, r, d, -chart)]


def audit(base, index, output, *, reflected=False, central=False):
    projection, *cells, fan = [list(map(int, row.split())) for row in output.splitlines()]
    print('case, products, initial, removed, final, fan bands, visits',
          index, *projection, *fan)
    if central:
        assert index == 15 and not reflected
        assert projection+fan == [11502, 1060, 72, 988, 329, 2267152]
    elif reflected:
        assert index == 15 and projection+fan == [11502, 1034, 46, 988, 319, 1587328]
    else:
        assert projection+fan == {12: [4368, 703, 0, 703, 196, 2684542],
                                  15: [11502, 1034, 46, 988, 329, 2267152]}[index]
    assert len(cells) == projection[3] == projection[1]-projection[2]
    assert len(set(map(tuple, cells))) == len(cells)
    assert reference_cell(base, index) in cells


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'ends'
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        for index in CASES:
            first, second = bases
            assert first[1][:1232] == second[1][:1232]
            for i in keep.LARGER:
                assert all((u.lo, u.hi) == (v.lo, v.hi)
                           for u, v in zip(first[0][i], second[0][i], strict=True))
            request = job(first, index, bits)
            result = subprocess.run([exe], input=request, text=True, check=True,
                                    stdout=subprocess.PIPE)
            audit(first, index, result.stdout)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    precision = 44 if '--fine' in sys.argv else 40
    sheets = gain.run()
    if '--chain' in sys.argv:
        keep.six.verify(sheets, precision)
        keep.seven.verify(sheets, precision)
        for sheet in sheets:
            keep.choices.classify(sheet)
        keep.gate.run(sheets, precision)
        keep.verify(sheets, precision)
    verify(sheets, precision)
