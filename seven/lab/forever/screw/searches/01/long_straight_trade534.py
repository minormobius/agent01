"""Recover 310 and 534 at the cost of 311 on the all-bridge 568,569 fit."""

import json
from pathlib import Path

import long_straight_relay568 as prior
from long_straight_solo569 import gain, six, tri
from check import I, add, rat, sub

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
TIPS = {725, 758, 833, 834, 839}
NEW = {310, 534}
REBUILT = {530, 531, 535, 573}
N = 10**8


def trade(base, width):
    p, h = base
    assert 0 <= width <= 100000
    # Remove the one interior vertex of 311. Keep its bridge faces.
    g = h[:1232]+[r for r in h[1232:] if r[0] != 311]
    kept = sorted(set().union(*g))
    assert len(kept) == len(p)-1 and kept[:1002] == list(range(1002))
    ids = {j: i for i, j in enumerate(kept)}
    g = [tuple(ids[j] for j in r) for r in g]
    q = [p[j] for j in kept]
    assert {r[1] for r in ROWS if r[0] != 'B'} == NEW | REBUILT
    assert len(ROWS) == 11

    def point(v, t, j, c, d, z):
        assert d in (1, -1) and width < abs(z) <= N-width
        w = I(rat(abs(z)-width, N).lo, rat(abs(z)+width, N).hi)
        ray = six.circle(sub(v[j], v[t]), sub(v[c], v[t]), d, w, 1 if z > 0 else -1)
        return add(v[t], ray)

    v, f = gain.ring.refit((q, g), ROWS, NEW, point=point)
    assert f[:1232] == h[:1232]
    assert {i for i in range(1002) if v[i] is not p[i]} == TIPS
    assert gain.centers(f) == (gain.centers(h)-{311}) | NEW
    return v, f


def verify(index, sheet):
    base = prior.verify(index, sheet)
    v, f = trade(base, 50000)
    assert gain.centers(f) == (gain.centers(sheet[1])-{311, 313, 426}) | {568, 569}
    assert {345, 567, 568, 569, 310, 534} <= gain.centers(f)
    assert {i for i in range(617) if v[i] is not sheet[0][i]} == prior.MOVED
    assert (len(v), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1501, 3552, 2052, 321), (1491, 3527, 2037, 316)][index]
    assert gain.ring.patch.local.audit(v, f) == [
        (33561, 49590, 58, 0), (32937, 48846, 58, 1)][index]
    return v, f


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for index, sheet in enumerate(gain.run()):
        verify(index, sheet)
