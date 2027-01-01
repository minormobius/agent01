"""Grow two-vertex openings while keeping 145 singles and all 385 bridges."""

from pathlib import Path
import json

import long_straight_return334 as dense
from long_straight_return334 import tri, five, crossing, edges
from long_straight_audit145 import audit

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


# Rows in the order of the two 145-single references.
EXPECTED = [
    ((62, 29, 158), (1008909, 11089), (32064, 47634, 58, 0)),
    ((52, 28, 151), (950334, 10011), (31386, 46786, 58, 1)),
]


def grow(base, recipe, expected, *, full=False):
    w, h = base
    assert (len(w), len(h)) == (1147, 1522)
    tips, singles = dense.other.dense.fans(w, h)
    assert len(singles) == 145
    final = {t: k for t, i, k in h[1232:]}
    pairs = {t: {i for e, i in tips.items() if t in e} for t in range(232, 617)}
    assert all(len(pair) == 2 for pair in pairs.values())
    q, g = w.copy(), h.copy()
    moved = set()
    for a, b, c, k, d, x in recipe['turns']:
        assert k == tips[tuple(sorted((a, b)))] and k not in moved
        assert tuple(sorted((a, b, c))) in g[:847]
        q[k] = five.point(q, a, b, c, d, x)
        moved.add(k)
    affected = {t for t in singles if not moved.isdisjoint(pairs[t])}
    for t, u, v, k, sign in recipe['refit']:
        assert k == final[t] and {u, v} == pairs[t] and sign in (-1, 1)
        affected.remove(t)
        q[k] = five.roots(q, t, u, v)[sign]
        moved.add(k)
    assert not affected
    assert all(five.norm2(five.sub(q[i], w[i])).lo > 0 for i in moved)
    assert all(q[i] is w[i] for i in range(len(w)) if i not in moved)

    done = set()
    for t, u, j, v, d, x, sign in recipe['double']:
        assert 379 <= t < 617 and t not in done
        assert {u, v} == pairs[t] and tips[tuple(sorted((t, j)))] == u
        # The updated bridge supports the first circle. The last point
        # is at unit distance from t, m and v.
        assert sign in (-1, 1)
        m = len(q)
        q.append(five.point(q, t, u, j, d, x))
        q.append(five.roots(q, t, m, v)[sign])
        g.extend([(t, u, m), (t, m, m+1), (t, v, m+1)])
        done.add(t)
    assert (len(q), len(edges(g)), len(g)) == (1147+2*len(done), 2668+5*len(done), 1522+3*len(done))
    counts = tri.identify6(q, g)
    assert {i for i, v in counts.items() if v == 7} == set(range(232)) | set(singles) | done
    assert sum(counts[i] == 5 for i in range(232, 379)) == 2
    assert sum(counts[i] == 4 for i in range(379, 617)) == 238-len(done)
    print('changed tips, refitted singles, added doubles',
          len(recipe['turns']), len(recipe['refit']), len(done))
    assert (len(recipe['turns']), len(recipe['refit']), len(done)) == expected[0]
    assert tri.check_pairs(q, g, moved | set(range(1147, len(q)))) == expected[1]
    if full:
        assert audit(q, g) == expected[2]
    return q, g


def verify(patch, *, full=False):
    return [grow(base, rows, expected, full=full)
            for base, rows, expected in zip(dense.verify(patch, 40), DATA, EXPECTED, strict=True)]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]), full='--audit' in sys.argv)
