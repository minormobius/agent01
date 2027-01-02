"""Localize a four-change repair of 568 and 569 after the seven triple exclusions."""

from itertools import combinations
import json
from pathlib import Path
import sys

import long_straight_seven413 as seven
from long_straight_seven413 import six, free, gain

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
J = seven.REGION-set().union(*six.DATA['A'])
EXTRA = set().union(*(set(r[2]) | (set(r[3]) if len(r) == 4 else set())
                      for r in DATA['pins']))-J


def demands():
    # The five right requirements of six.requirements in the same order.
    items = {r[0][0]: r for r in json.loads(free.HERE.with_suffix('.json').read_text())['common']}
    left = free.support(six.prev.trim(items[569], {532, 533}))
    direct = free.support(items[568])
    gaps = [left, direct, (direct | {207, 314, 534})-{535}]
    for a, b in [(534, 535), (569, 568)]:
        gaps.append((six.PROJECTION[a] | free.support(items[569]))-{a, b})
    assert set.union(*gaps) <= six.RIGHT <= J
    return gaps


def classify(base):
    assert len(J) == 103 and len(EXTRA) == 32 and max(EXTRA) < 617
    gaps = demands()
    # Use just the pins wholly supported in J, plus the 313 implication
    # proved in six.check. Take the extra 32 labels fixed by the cost four
    # in J, then apply a second list of pins using these anchors.
    rules = six.prev.pins(base, six.DATA['pins'], six.LARGE, six.LARGE)
    rules.append((313, {206, 207, 415, 535}))
    pins = {i: [] for i in J}
    for i, support in rules:
        if i in pins and support <= J:
            pins[i].append(support)
    extra = six.prev.pins(base, DATA['pins'], J | EXTRA, J)
    # Enumerate complete four-sets, including all supersets of the seven
    # triples. A fourth motion can invalidate an old geometric exclusion.
    kept = [r for r in combinations(sorted(J), 4)
            if all(not g.isdisjoint(r) for g in gaps)
            and all(not e.isdisjoint(r) for i in r for e in pins[i])]
    final = [r for r in kept if all(i not in r or not e.isdisjoint(r) for i, e in extra)]
    print('after initial pins, after extra pins', len(kept), len(final))
    assert len(kept) == 251 and len(final) == 41
    assert final == list(map(tuple, DATA['cases']))
    # The seven geometric exclusions allow either of these extra
    # positions to move, independently of all labels outside J.
    excluded = {tuple(sorted(t+[i])) for t in six.DATA['B'] for i in seven.OMITTED}
    assert len(excluded) == 14 and excluded <= set(final)
    remaining = sorted(set(final)-excluded)
    assert len(remaining) == 27 and remaining == list(map(tuple, DATA['remaining']))
    print('after geometric exclusions', len(remaining))
    return remaining


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    bits = 44 if '--fine' in sys.argv else 40
    sheets = gain.run()
    six.verify(sheets, bits)
    seven.verify(sheets, bits)
    for sheet in sheets:
        classify(sheet)
