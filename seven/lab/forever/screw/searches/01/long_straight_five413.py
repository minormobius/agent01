"""Force five local moves from just four boundary centers with free sixth ring."""

from collections import defaultdict
import json
from pathlib import Path
import sys
import tempfile

import long_straight_gain322 as gain
import long_straight_free311 as free
from long_straight_distance303 import five, tri, cross, dot, sub
from check import Q

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
LOCAL = set(DATA['local'])
EXTENDED = LOCAL | set(DATA['extra'])
FANS = [(413, {532, 533, 551}), (569, {532, 533}), (532, {434, 566, 567}),
        (532, {434, 568, 569}), (533, {434, 568, 569})]


def trim(item, omit):
    x, rows, _ = item
    assert omit.isdisjoint(x)
    return x, [[r for r in group if omit.isdisjoint(r)] for group in rows], None


def demands(base, bits, exe, fans_to_check=FANS):
    q, h = base
    old = h[:847]
    es = tri.edges(old)
    items = {r[0][0]: r for r in json.loads(free.HERE.with_suffix('.json').read_text())['common']}
    gaps = []
    fans = []
    for t, omit in fans_to_check:
        item = trim(items[t], omit)
        support = free.support(item)
        assert support <= LOCAL-omit
        counts = free.visit(base, *item[:2], bits, exe)
        assert counts is not None
        print('fan', t, len(support), counts[0])
        fans.append(item)
        gaps.append(support)

    # Leave 292 and 385 unconstrained. Both possible values of 292
    # give at most two possible values of 385.
    assert fans_to_check[0] == FANS[0]
    anchors = [106, 291, 292]
    assert {292, 385} <= gaps[0]
    assert (106, 291) in es and (106, 292) in es
    w = tri.reflected(q, 385, anchors, es)
    assert five.pierces(w, tri.tests(old, [[45, 79, 106, 291, 385]]))
    w = tri.reflected(q, 292, [106, 107, 434], es)
    choices = five.roots(w, *anchors)
    assert choices and set(choices) == {-1, 1}
    w[385] = choices[-1]
    assert five.pierces(w, tri.tests(old, [[45, 46, 106, 291, 385]]))
    w[385] = choices[1]
    counts = free.visit((w, h), *fans[0][:2], bits, exe)
    assert counts is not None
    gaps.append((gaps[0] | {45, 46, 79, 106, 107, 291, 434})-{292, 385})
    print('413 with two labels erased', len(gaps[-1]), counts[0])
    assert set.union(*gaps) <= LOCAL
    return gaps


def pins(base, records=DATA['pins'], region=EXTENDED, sources=LOCAL):
    q, h = base
    old = h[:847]
    es = tri.edges(old)
    rules = []
    for kind, i, anchors, *cases in records:
        assert i in sources and all(tuple(sorted((i, j))) in es for j in anchors)
        support = set(anchors)
        if kind == 'four':
            assert not cases
            a, b, c, d = (q[j] for j in anchors)
            z = dot(sub(a, d), cross(sub(b, d), sub(c, d)))
            assert z.lo > 0 or z.hi < 0
        else:
            assert kind == 'mirror'
            row, = cases
            assert i in row
            p = tri.reflected(q, i, anchors, es)
            assert five.pierces(p, tri.tests(old, cases))
            support.update(set(row)-{i})
        assert i not in support and support <= region
        rules.append((i, support))
    return rules


def screen(gaps, rules, region, budget, sites=LOCAL):
    # All changes in region must lie in sites. A smaller sites set needs
    # a separate proof that its minimum already exhausts the budget.
    assert sites <= region and all(g <= sites for g in gaps)
    forced = defaultdict(list)
    for i, support in rules:
        if i in sites and support <= region:
            forced[i].append(support & sites)
    calls = 0
    candidates = set()

    def search(selected, excluded):
        nonlocal calls
        calls += 1
        pending = [g for g in gaps if selected.isdisjoint(g)]
        for i in sorted(selected):
            pending.extend(e for e in forced[i] if selected.isdisjoint(e))
        if not pending:
            candidates.add(tuple(sorted(selected)))
            return
        if len(selected) == budget:
            return
        chosen = min(pending, key=lambda g: len(g-excluded))
        for j in sorted(chosen-excluded):
            search(selected | {j}, excluded)
            excluded = excluded | {j}

    search(set(), set())
    print('region, budget, pins, calls, survivors', len(region), budget,
          sum(map(len, forced.values())), calls, len(candidates))
    return sorted(candidates)


def sphere_cuts(base, cases):
    q, h = base
    es = tri.edges(h[:847])
    for i, anchors, j, a, b, upper in [
            (313, [206, 207, 415], 534, 207, 535, -848),
            (305, [198, 199, 542], 413, 198, 304, -530)]:
        # With these anchors fixed, i can move only by reflection.
        # Then the three unit spheres for j have empty intersection.
        support = set(anchors) | {a, b}
        assert support <= LOCAL-{i, j} and a in anchors
        assert all(tuple(sorted(edge)) in es for edge in
                   [(a, b), (a, j), (i, j), (b, j)])
        w = tri.reflected(q, i, anchors, es)
        z = dot(sub(w[i], w[a]), sub(w[b], w[a]))
        assert 1000*z.hi < upper*Q and upper < -500
        keep = [s for s in cases if i not in s or not support.isdisjoint(s)]
        print('reflection at', i, 'removed', len(cases)-len(keep))
        cases = keep
    assert len(cases) == 23
    return cases


def verify(bases, bits):
    assert len(LOCAL) == 80 and len(EXTENDED) == 104
    assert EXTENDED <= set(range(617))-{439, 484, 330, 410, 509, 558}
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        tri.compile_cover(free.HERE.with_suffix('.cpp'), exe, bits)
        for index, base in zip(range(2), bases, strict=True):
            print('sheet', index, 'bits', bits)
            free.controls(base, bits, exe)
            gaps = demands(base, bits, exe)
            rules = pins(base)
            assert not screen(gaps, rules, LOCAL, 4)
            survivors = screen(gaps, rules, EXTENDED, 5)
            assert len(survivors) == 29 and all(len(s) == 5 for s in survivors)
            assert survivors == list(map(tuple, DATA['cases']))
            sphere_cuts(base, survivors)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
