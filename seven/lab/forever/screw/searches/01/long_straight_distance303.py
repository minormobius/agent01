"""Integer certificates for the number of labels a simultaneous refit must change."""

from collections import Counter
from functools import cache
from itertools import combinations
from pathlib import Path
import json
import sys

import long_straight_locked303 as locked
from long_straight_growth145 import five, tri
from check import cross, dot, sub


def requirements(index, cells):
    """Restore the old labels that did not need counting in the fixed-disk proof."""
    out = {}
    for _, x, groups, _ in locked.DATA[index]:
        t = x[0]
        labels = set(x) | {i for group in groups for row in group for i in row if i < 1500}
        assert cells[2][t] == {i for i in labels if i >= 617}
        out[t] = frozenset(labels)
    return out


def check(base, gaps, first, data, *, costs=None, alternatives=None):
    pins, rows = data["pins"], data["rows"]
    q, h = base
    es = tri.edges(h)
    assert all(tuple(sorted(f)) == f for f in h)
    assert first in (0, 617)
    fixed = frozenset(range(first))

    @cache
    def independent(a, b, c, d):
        z = dot(sub(q[a], q[d]), cross(sub(q[b], q[d]), sub(q[c], q[d])))
        return z.lo > 0 or z.hi < 0

    @cache
    def pin(kind, i, anchors, row):
        # cost * changed(i) <= sum(changed(j) for j in support)
        assert i >= first and len(set(anchors)) == len(anchors)
        assert all(tuple(sorted((i, j))) in es for j in anchors)
        if kind == 'mirror':
            assert i in row
            w = tri.reflected(q, i, anchors, es)
            assert five.pierces(w, tri.tests(h, [row]))
            support = (set(anchors) | set(row)) - {i}
            cost = 1
        else:
            assert not row and (kind == 'four' and len(anchors) == 4 or
                                kind == 'spread' and len(anchors) > 4)
            assert all(independent(*a) for a in combinations(anchors, 4))
            support = set(anchors)
            cost = len(anchors)-3
        assert i not in support
        return i, cost, frozenset(support)-fixed

    def rule(kind, i, anchors, row=()):
        return pin(kind, i, tuple(anchors), tuple(row))

    def lookup(index):
        assert type(index) is int and 0 <= index < len(pins)
        return rule(*pins[index])

    # A gap requires one displacement. If changing any member forces
    # another displacement, the union with all such supports costs two.
    if 'pairs' in data:
        assert not fixed and costs is not None and alternatives is not None
        gaps, costs = gaps.copy(), costs.copy()
        for key, (source, rules) in enumerate(data['pairs'], 5000):
            assert key not in gaps and costs.get(source, 1) == 1
            covered, extended = set(), set(gaps[source])
            for step in rules:
                if step >= 0:
                    i, _, support = lookup(step)
                else:
                    # A separately checked exclusion disallows fixing
                    # this support when the source member i moves.
                    i = -step-1
                    support = alternatives[source, i]
                assert i not in support and i not in covered
                covered.add(i)
                extended.update(support)
            assert covered == gaps[source]
            gaps[key], costs[key] = extended, 2

    total, load = 0, Counter()
    for entry in rows:
        weight, key, *rest = entry
        assert type(weight) is int and weight > 0
        if rest:
            path, = rest
            # Substitution preserves a requirement of at least one.
            # For higher costs use the complete proved support as given.
            cost = 1 if costs is None else costs.get(key, 1)
            assert type(cost) is int and cost >= 1
            if cost > 1:
                assert not path and not fixed
            total += weight*cost
            support = gaps[key]-fixed
            for step in path:
                i, _, extra = lookup(step)
                assert i in support
                support = (support-{i}) | extra
        else:
            i, cost, support = lookup(key)
            load[i] -= weight*cost
        assert support and min(support) >= first and max(support) < len(q)
        for j in support:
            load[j] += weight
    cap = max(load.values())
    assert total > 0 and cap > 0
    answer = (total+cap-1)//cap
    print('first chargeable label, rows, distinct pins, total, max load, lower bound',
          first, len(rows), pin.cache_info().currsize, total, cap, answer)
    return answer


EXPECTED = {617: [86, 89], 0: [68, 67]}


def verify(bases, bits):
    data = json.loads(Path(__file__).with_suffix('.json').read_text())
    covers = locked.replay(bases, bits)
    for i, (base, cells, cases) in enumerate(zip(bases, covers, data, strict=True)):
        gaps = requirements(i, cells)
        for first, rows in zip((617, 0), cases, strict=True):
            answer = check(base, gaps, first, rows)
            assert answer == EXPECTED[first][i]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(locked.sheets(), 44 if '--fine' in sys.argv else 40)
