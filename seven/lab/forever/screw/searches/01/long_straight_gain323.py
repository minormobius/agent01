"""A strict gain on both references with eight old changes and every bridge."""

from pathlib import Path
import json

from long_straight_attain426 import box_point, five, gain, tri, REGION

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
MOVED = {308, 414, 470, 471, 534, 535, 572, 573}
ADD = {568, 569}
TIPS = {623, 624, 630, 632, 691, 696, 709, 757, 798, 799, 800,
        833, 834, 867, 897, 940, 951, 981}
REBUILT = {307, 308, 309, 313, 314, 340, 341, 345, 407, 414,
           470, 471, 534, 535, 536, 566, 572, 573}


def shift(sheet, point=box_point):
    q, h = sheet
    p = q[:617]
    assert {r for r in h[:847] if not MOVED.isdisjoint(r)} == {
        (207, 313, 534), (207, 534, 535), (207, 314, 535),
        (201, 202, 308), (201, 308, 414), (201, 307, 414),
        (202, 309, 573), (202, 572, 573), (202, 308, 572),
        (180, 340, 470), (180, 470, 471), (180, 341, 471)}
    assert (202, 203, 309) in h[:847]
    # Reverse the turn used for the six-site witness to tighten 535.
    p[535] = point(p, 207, 314, 535, 1, 50894594)
    p[534] = five.roots(p, 207, 535, 313)[-1]
    p[308] = point(p, 202, 201, 308, 1, 19548000)
    p[414] = five.roots(p, 201, 308, 307)[-1]
    p[573] = point(p, 202, 309, 203, 1, 41075000)
    p[572] = five.roots(p, 202, 573, 308)[-1]
    p[470] = point(p, 180, 340, 470, 1, 7180273)
    p[471] = five.roots(p, 180, 470, 341)[-1]
    assert {i for i in range(617) if p[i] is not q[i]} == MOVED <= REGION
    assert all(five.norm2(five.sub(p[i], q[i])).lo > 0 for i in MOVED)
    return p


def place(sheet, point=box_point):
    q, h = sheet
    assert {344, 426} | REBUILT <= gain.centers(h)
    f = h[:1232]+[r for r in h[1232:] if r[0] != 344]
    kept = sorted(set().union(*f))
    assert kept[:1002] == list(range(1002)) and len(kept) == len(q)-1
    names = {t: i for i, t in enumerate(kept)}
    f = [tuple(names[i] for i in r) for r in f]
    v = shift(sheet, point)+[q[i] for i in kept[617:]]
    assert {r[1] for r in ROWS if r[0] != 'B'} == REBUILT | ADD
    assert [sum(r[0] == k for r in ROWS) for k in 'BSD'] == [18, 8, 12]
    p, g = gain.ring.refit((v, f), ROWS, ADD, point=point)
    assert g[:1232] == h[:1232]
    assert {i for i in range(1002) if p[i] is not q[i]} == MOVED | TIPS
    assert gain.centers(g) == (gain.centers(h)-{344}) | ADD
    for r in h:
        if 426 in r:
            assert tuple(names[i] for i in r) in g and all(p[names[i]] is q[i] for i in r)
    return p, g


def verify(i, sheet):
    p, g = place(sheet)
    assert (len(p), len(tri.edges(g)), len(g), len(gain.centers(g))) == [
        (1504, 3560, 2057, 323), (1494, 3535, 2042, 318)][i]
    center, f = place(sheet, five.point)
    assert f == g and all(a.lo <= b.lo <= b.hi <= a.hi
                          for u, v in zip(p, center, strict=True)
                          for a, b in zip(u, v, strict=True))
    assert gain.ring.patch.local.audit(p, g) == [
        (33614, 49685, 58, 0), (32978, 48929, 58, 1)][i]
    return p, g


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for index, sheet in enumerate(gain.run()):
        verify(index, sheet)
