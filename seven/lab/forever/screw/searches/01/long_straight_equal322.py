"""Attain the four-change bound for the original centers plus 568 and 569."""

from pathlib import Path
import json

import long_straight_relay568 as relay
from long_straight_trade534 import gain, six, tri
from check import I, add, cross, rat, scale, sub

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
TIPS = {624, 630, 632, 691, 696, 709, 725, 757, 758, 799, 800, 833, 834, 839, 867, 940}
ADD = {310, 313, 534}
REBUILT = {308, 311, 314, 340, 345, 407, 470, 471, 530, 531, 535, 536, 568, 569, 572, 573}
N = 10**8


def box_point(p, t, j, k, d, value):
    # Each signed turn has independent radius 100/N. At 691 we
    # enclose its difference from the old opposite before adding it.
    assert d in (-1, 1) and 100 < abs(value) <= N-100
    u, v = sub(p[j], p[t]), sub(p[k], p[t])

    def band(z):
        return I(rat(z-100, N).lo, rat(z+100, N).hi)

    if d == 1 and abs(value) < 5*10**6:
        z = band(value)
        a = add(scale(sub(u, scale(v, rat(2))), z), scale(cross(u, v), rat(2)))
        return add(p[k], scale(a, z*(rat(1)+z*z).inv()))
    return add(p[t], six.circle(u, v, d, band(abs(value)), 1 if value > 0 else -1))


def exchange(base, *, exact=False):
    p, h = base
    assert {344, 568, 569} <= gain.centers(h)
    g = h[:1232]+[r for r in h[1232:] if r[0] != 344]
    kept = sorted(set().union(*g))
    assert kept[:1002] == list(range(1002)) and len(p)-len(kept) == 1
    labels = {k: n for n, k in enumerate(kept)}
    q = [p[k] for k in kept]
    g = [tuple(labels[k] for k in r) for r in g]
    assert {r[1] for r in ROWS if r[0] != 'B'} == ADD | REBUILT
    assert [sum(r[0] == kind for r in ROWS) for kind in 'BDS'] == [16, 12, 7]
    point = gain.ring.five.point if exact else box_point
    v, f = gain.ring.refit((q, g), ROWS, ADD, point=point)
    assert f[:1232] == h[:1232]
    assert {j for j in range(1002) if v[j] is not p[j]} == TIPS
    assert gain.centers(f) == (gain.centers(h)-{344}) | ADD
    return v, f


def verify(i, sheet):
    base = relay.verify(i, sheet)
    p, h = exchange(base)
    assert {j for j in range(617) if p[j] is not sheet[0][j]} == relay.MOVED
    assert relay.MOVED == {309, 426, 534, 573}
    original = gain.centers(sheet[1])
    current = gain.centers(h)
    assert original-current == {344, 426} and current-original == {568, 569}
    assert (len(p), len(tri.edges(h)), len(h), len(current)) == [
        (1502, 3555, 2054, 322), (1492, 3530, 2039, 317)][i]
    assert gain.ring.patch.local.audit(p, h) == [
        (33615, 49661, 58, 0), (32986, 48912, 58, 1)][i]
    # Cross-check the central prescription using the original point routine.
    v, f = exchange(base, exact=True)
    assert f == h
    assert all(a.lo <= b.lo <= b.hi <= a.hi
               for x, y in zip(p, v, strict=True) for a, b in zip(x, y, strict=True))
    return p, h


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for index, sheet in enumerate(gain.run()):
        verify(index, sheet)
