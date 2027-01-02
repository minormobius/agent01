"""Six changes for 568 and 569, missing at least one of the four exchange sites."""

from argparse import ArgumentParser
from collections import Counter, defaultdict
from functools import lru_cache
from itertools import combinations
import json
from pathlib import Path
import tempfile
from unittest.mock import patch

from long_straight_fifth535 import REGION as G, far, free, gain, keep, sets, six, tri
from long_straight_local426 import REGION as R
from long_straight_next426 import choices, five

J, K, M = choices.J, keep.LARGER, far.M


def enumerate_six(base):
    assert J <= K <= G <= R and (len(J), len(K), len(G), len(R)) == (103, 137, 142, 165)
    gaps = choices.demands()+[free.support(six.prev.trim(keep.ITEMS[569], drop))
                              for drop in [{310, 530}, {343, 407}, {178, 343}]]
    assert set.union(*gaps) <= G
    # Verify the old reflection implication at 313 too.
    assert sets.last.screen(base) == {414, 535, 572}
    rules = six.prev.pins(base, six.DATA['pins'], six.LARGE, six.LARGE)
    rules += six.prev.pins(base, choices.DATA['pins'], J | choices.EXTRA, J)
    rules.append((313, {206, 207, 415, 535}))
    forced = defaultdict(list)
    for i, support in rules:
        assert i in R and support <= R
        forced[i].append(support)
    partial = six.prev.screen(gaps, rules, R, 6, R)
    assert Counter(map(len, partial)) == {3: 6, 4: 19, 5: 90, 6: 161}
    live = set()
    for row in partial:
        s = set(row)
        if len(s-J) > 2 or len(s-K) > 1:
            continue
        # Fill unused slots even when every current demand is met.
        options = J if len(s-J) == 2 else K if s-K else R
        for extra in combinations(sorted(options-s), 6-len(s)):
            e = s.union(extra)
            if len(e-J) > 2 or len(e-K) > 1 or M <= e:
                continue
            if any(e.isdisjoint(g) for i in extra for g in forced[i]):
                continue
            live.add(tuple(sorted(e)))
    assert len(live) == 70740
    return sorted(live)


def screen(base):
    rows = enumerate_six(base)
    original = sets.blocked

    @lru_cache(None)
    def pinned(anchors):
        return original(base[0], anchors)

    def cached(q, anchors):
        assert q is base[0]
        return pinned(frozenset(anchors))

    with patch.object(sets, 'blocked', cached):
        rows = sets.filter_disk(base, rows, allowed=R, expected=34643)
    assert len(rows) == 6054 and sum(not G.issuperset(e) for e in rows) == 4343
    # Each of the 289 downstream exclusions depends only on G.
    known = set(map(tuple, json.loads(Path(sets.__file__).with_suffix('.json').read_text())))
    assert len(known) == 289
    live = [set(e) for e in rows if tuple(sorted(G.intersection(e))) not in known]
    assert len(live) == 2713
    return live


def chains(base, live, bits, exe):
    groups = [[], [], []]
    left = []
    for e in live:
        if 534 not in e or not e.isdisjoint({207, 313, 535}):
            left.append(e)
        elif 308 not in e:
            groups[0].append(e)
        elif 573 not in e:
            groups[1].append(e)
        elif e.isdisjoint({307, 314}):
            groups[2].append(e)
        else:
            left.append(e)
    assert list(map(len, groups)) == [411, 151, 18]
    for mode, rows in enumerate(groups, 1):
        fixed = G-set.union(*rows)
        assert {207, 313, 535} <= fixed
        sets.chain(sets.gate.relay.reflect(base), fixed | {534}, mode, bits, exe)
    assert len(left) == 2133
    return left


def cut(base, live, bits, exe):
    # The direct 568 test in front426 and the 342 test in twoextra569.
    support = free.support(six.prev.trim(keep.ITEMS[568], {343, 465}))
    assert support <= G
    live = [e for e in live if not support.isdisjoint(e)]
    assert len(live) == 1997
    anchors = {178, 179, 341, 464}
    p, h = keep.reflect(base, 342, [178, 179, 464], anchors)
    assert {(179, 341), (179, 342), (179, 408), (341, 408), (342, 408)} <= tri.edges(h[:847])
    assert five.roots(p, 179, 341, 342) == {}
    live = [e for e in live if not ({342, 408} <= e and anchors.isdisjoint(e))]
    assert len(live) == 1817
    triple = {313, 534, 535}
    cases = [e for e in live if triple <= e and e.isdisjoint({206, 207, 415, 314, 572})]
    assert len(cases) == 132
    fixed = G-set.union(*cases)
    p, h = keep.reflect(base, 313, [206, 207, 415], fixed)
    assert (206, 207, 313) in h[:847]
    p[534] = p[206]
    six.project((p, h), keep.P, fixed | triple, bits, exe, empty=True)
    result = sorted(tuple(sorted(e)) for e in live if e not in cases)
    assert len(result) == 1685
    print('remaining, overlap with M', len(result), Counter(len(M.intersection(e)) for e in result))
    return result


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        chain, pair = Path(tmp)/'chain', Path(tmp)/'pair'
        for module, exe in [(sets, chain), (six, pair)]:
            tri.compile_cover(Path(module.__file__).with_suffix('.cpp'), exe, bits)
        a, b = [cut(base, chains(base, screen(base), bits, chain), bits, pair) for base in bases]
        assert a == b
        return a


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--fine', action='store_true')
    parser.add_argument('--write', type=Path)
    args = parser.parse_args()
    result = verify(gain.run(), 44 if args.fine else 40)
    if args.write:
        args.write.write_text(json.dumps(result)+'\n')
