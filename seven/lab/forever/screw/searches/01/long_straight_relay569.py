"""Realize 569 at minimum cost with all 385 bridges and the original 426."""

import json
from pathlib import Path

from long_straight_solo569 import MOVED, fit, gain, tri, five

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
LOST = {244, 311, 313, 344, 345, 346, 407, 567}
TIPS = {623, 624, 627, 630, 632, 696, 702, 713, 714, 715, 740, 757, 868}


def verify(index, base):
    q, h = base
    initial = gain.centers(h)
    assert LOST | {426, 405, 566} <= initial and 569 not in initial
    # Change just the sign at 405 from the isolated two-star witness.
    p, old = fit(base, 1)
    g = h[:1232]+[t for t in h[1232:] if t[0] not in LOST]
    kept = sorted(set().union(*g))
    assert kept[:1002] == list(range(1002))
    ids = {j: i for i, j in enumerate(kept)}
    g = [tuple(ids[i] for i in t) for t in g]
    assert old == g[:847] and g[:1232] == h[:1232]
    p.extend(q[i] for i in kept[617:])
    rebuilt = {r[1] for r in ROWS if r[0] != 'B'}
    assert rebuilt == {291, 347, 405, 551, 566, 569}
    assert (initial & MOVED)-LOST <= rebuilt
    v, f = gain.ring.refit((p, g), ROWS, {569})
    assert f[:1232] == h[:1232] and gain.centers(f) == (initial-LOST) | {569}
    assert {i for i in range(1002) if v[i] is not q[i]} == MOVED | TIPS
    assert all(five.norm2(five.sub(v[i], q[i])).lo > 0 for i in MOVED | TIPS)
    for t in h[1232:]:
        if t[0] == 426:
            assert all(v[ids[j]] is q[j] for j in t)
    assert (len(v), len(tri.edges(f)), len(f), len(gain.centers(f))) == [
        (1493, 3530, 2038, 315), (1483, 3505, 2023, 310)][index]
    assert gain.ring.patch.local.audit(v, f) == [
        (33146, 49052, 58, 0), (32489, 48275, 58, 1)][index]
    return v, f


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for i, sheet in enumerate(gain.run()):
        verify(i, sheet)
