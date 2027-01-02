"""Hold 310,311,313 in the small x band on the all-bridge repair."""

import json
from pathlib import Path

import long_straight_relay568 as relay
from long_straight_trade534 import I, add, gain, rat, six, sub, tri

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
TIPS = {624, 630, 632, 696, 725, 757, 758, 833, 834, 839}
DROP = {344, 572}
ADD = {310, 313, 534}
REBUILT = {311, 345, 407, 530, 531, 535, 568, 569}
N = 10**8


def splice(base, width=100):
    p, h = base
    assert 0 <= width <= 100
    g = h[:1232]+[r for r in h[1232:] if r[0] not in DROP]
    kept = sorted(set().union(*g))
    assert kept[:1002] == list(range(1002)) and len(p)-len(kept) == 3
    ids = {k: n for n, k in enumerate(kept)}
    q = [p[k] for k in kept]
    g = [tuple(ids[k] for k in r) for r in g]
    assert {r[1] for r in ROWS if r[0] != 'B'} == ADD | REBUILT
    assert [sum(r[0] == kind for r in ROWS) for kind in 'BDS'] == [10, 7, 4]

    def point(v, t, j, c, d, z):
        assert d in (-1, 1) and width < abs(z) <= N-width
        w = I(rat(abs(z)-width, N).lo, rat(abs(z)+width, N).hi)
        ray = six.circle(sub(v[j], v[t]), sub(v[c], v[t]), d, w, 1 if z > 0 else -1)
        return add(v[t], ray)

    v, f = gain.ring.refit((q, g), ROWS, ADD, point=point)
    assert f[:1232] == h[:1232]
    assert {j for j in range(1002) if v[j] is not p[j]} == TIPS
    assert gain.centers(f) == (gain.centers(h)-DROP) | ADD
    return v, f


def verify(i, sheet):
    p, h = splice(relay.verify(i, sheet))
    assert {j for j in range(617) if p[j] is not sheet[0][j]} == relay.MOVED
    assert gain.centers(h) == (gain.centers(sheet[1])-{344, 426, 572}) | {568, 569}
    assert {310, 311, 313, 345, 407, 530, 531, 534, 535, 567, 568, 569} <= gain.centers(h)
    assert (len(p), len(tri.edges(h)), len(h), len(gain.centers(h))) == [
        (1500, 3550, 2051, 321), (1490, 3525, 2036, 316)][i]
    assert gain.ring.patch.local.audit(p, h) == [
        (33524, 49545, 58, 0), (32893, 48794, 58, 1)][i]
    return p, h


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for index, sheet in enumerate(gain.run()):
        verify(index, sheet)
