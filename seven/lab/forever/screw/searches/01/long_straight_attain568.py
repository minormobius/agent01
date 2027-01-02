"""Attain the four-change bound in J for the two stars sharing 568--569."""

from long_straight_choices568 import DATA, J
from long_straight_six413 import gain, five, tri
from long_straight_fiveofsix import refine

MOVED = {309, 426, 534, 573}


def repair(base):
    q, h = base
    p, g = q[:617], h[:847]
    assert sorted(MOVED) in DATA['remaining'] and MOVED <= J
    assert {t for t in g if not MOVED.isdisjoint(t)} == {
        (202, 203, 309), (202, 309, 573), (202, 572, 573),
        (203, 309, 426), (203, 310, 426),
        (207, 313, 534), (207, 534, 535)}
    anchors = [207, 313, 535]
    p = tri.reflected(p, 534, anchors, tri.edges(g))
    for _ in range(3):
        p[534] = refine(p[534], *(p[j] for j in anchors))
    p[309] = five.point(p, 203, 202, 309, -1, -82270568)
    p[426] = five.roots(p, 203, 309, 310)[-1]
    p[573] = five.roots(p, 202, 309, 572)[1]
    assert all(five.norm2(five.sub(p[i], q[i])).lo > 0 for i in MOVED)
    assert all(p[i] is q[i] for i in set(range(617))-MOVED)
    return p, g


def attain(base):
    p, g = repair(base)
    # Label 618 occurs in both fans. The shared bridge is inserted once.
    p.append(five.point(p, 345, 569, 176, -1, 8262974))
    p.append(five.point(p, 569, 568, 176, -1, 8084031))
    p.append(five.point(p, 569, 618, 568, 1, -84759782))
    p.append(five.roots(p, 569, 619, 617)[-1])
    p.append(five.point(p, 568, 344, 176, 1, 770787))
    p.append(five.point(p, 568, 621, 344, 1, -11190825))
    p.append(five.roots(p, 568, 622, 618)[-1])
    g.extend([(345, 569, 617), (568, 569, 618), (569, 618, 619),
              (569, 619, 620), (569, 617, 620), (344, 568, 621),
              (568, 621, 622), (568, 622, 623), (568, 618, 623)])
    counts = tri.identify6(p, g)
    assert {i for i, n in counts.items() if n == 7} == set(range(232)) | {568, 569}
    assert tri.check_pairs(p, g, MOVED | set(range(617, 624))) == (13560, 458)
    return p, g


def conflict(base):
    # Only the particular old turn in long_straight_attain413.py is tested.
    p, g = repair(base)
    p[305] = five.point(p, 198, 199, 305, -1, -71526772)
    for row in [(199, 305, 203, 309, 426), (203, 426, 198, 199, 305)]:
        assert five.pierces(p, tri.tests(g, [row]))
    print('two strict piercings with the earlier 305 turn')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for sheet in gain.run():
        attain(sheet)
        conflict(sheet)
