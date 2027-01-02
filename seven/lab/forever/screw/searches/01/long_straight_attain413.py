"""An exact match to the three-change obstruction at 413 on both fifth disks."""

from long_straight_six413 import gain, five, tri, LEFT


def attain(base):
    q, h = base
    p, g = q[:617], h[:847]
    changed = {305, 413, 542}
    assert changed <= LEFT
    assert {t for t in g if not changed.isdisjoint(t)} == {
        (198, 199, 305), (198, 304, 413), (198, 305, 413),
        (199, 305, 542), (199, 542, 543)}
    # The original point is the angular origin. The two remaining
    # changed sites have three already placed unit neighbors each.
    p[305] = five.point(p, 198, 199, 305, -1, -71526772)
    p[413] = five.roots(p, 198, 305, 304)[-1]
    p[542] = five.roots(p, 199, 305, 543)[-1]
    assert all(five.norm2(five.sub(p[i], q[i])).lo > 0 for i in changed)
    p.append(five.point(p, 304, 413, 198, 1, 2754729))
    p.append(five.point(p, 413, 305, 198, -1, -20162996))
    p.append(five.point(p, 413, 618, 305, 1, 97443532))
    p.append(five.roots(p, 413, 619, 617)[1])
    g.extend([(304, 413, 617), (305, 413, 618), (413, 618, 619),
              (413, 619, 620), (413, 617, 620)])
    counts = tri.identify6(p, g)
    assert {i for i, n in counts.items() if n == 7} == set(range(232)) | {413}
    assert tri.check_pairs(p, g, changed | set(range(617, 621))) == (8465, 227)
    return p, g


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for sheet in gain.run():
        attain(sheet)
