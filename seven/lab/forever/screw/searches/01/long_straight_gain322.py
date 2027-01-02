"""Restore every completion from both dense references and strictly enlarge both sets."""

import json
from pathlib import Path

import long_straight_ring329 as ring
from long_straight_pair523 import crossing, hinges, tri

HERE = Path(__file__)
RECOVERY = json.loads(HERE.with_name('long_straight_return318.json').read_text())
MORE = json.loads(HERE.with_suffix('.json').read_text())
FIRST = [{429, 470, 561, 606}, {429, 470, 537, 561, 606}]
SECOND = [{428, 494, 598, 599}, {428, 446, 447, 494, 556, 598, 599}]
COUNTS = [
    [(1493, 3533, 2041, 318, 33035, 48977), (1501, 3553, 2053, 322, 33379, 49420)],
    [(1477, 3493, 2017, 310, 32343, 48091), (1491, 3528, 2038, 317, 32762, 48683)]
]


def centers(f):
    return {t for t, _, _ in f[1232:]}


def grow(index, base, reference):
    q, h = base
    assert len(reference) == (314, 305)[index]
    v, g = q, h
    required = reference.copy()
    for step, (gains, rows) in enumerate([
            (FIRST[index], RECOVERY[0]+(RECOVERY[1] if index else [])),
            (SECOND[index], MORE[index])]):
        assert gains.isdisjoint(required)
        required |= gains
        assert centers(g) <= required
        v, g = ring.refit((v, g), rows, required-centers(g))
        assert centers(g) == required
        assert g[:1232] == h[:1232] and all(v[j] is q[j] for j in range(617))
        vertices, edges, faces, complete, boxes, partitions = COUNTS[index][step]
        assert (len(v), len(tri.edges(g)), len(g), len(required)) == (
            vertices, edges, faces, complete)
        assert ring.patch.local.audit(v, g) == (boxes, partitions, 58, index)
    missing = set(range(232, 617))-required
    assert missing & set(range(379)) == [{233, 234}, {234, 240}][index]
    print('sheet', index, 'gains over reference', sorted(required-reference))
    print('missing', len(missing), sorted(missing))
    return v, g


def verify(bases, original):
    recovered = ring.verify(bases, original)
    results = []
    for i, base in enumerate(bases):
        # The input has 303 or 296 closures. The two earlier steps retained
        # all of them and added the relay gains and then 383, 484 and 485.
        reference = centers(base[1]) | ring.patch.dense.relay.GAINS[i] | {383, 484, 485}
        results.append(grow(i, recovered[i], reference))
    return results


def run():
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    start = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    return verify(hinges.previous.growth.verify(start), start[0])


if __name__ == '__main__':
    run()
