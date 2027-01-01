"""Localize the fourth change and enumerate the remaining four-site sets."""

from itertools import combinations
from pathlib import Path
import json

import long_straight_fourchanges as joint
import long_straight_fifteen as fifteen
import long_straight_triple233 as triples
import long_straight_threechanges as minimum
from long_straight_hinge386 import DATA as HINGE
from long_straight_slide386 import DATA as SLIDE
from long_straight_tail234 import DATA as TAIL
from long_straight_pivot375 import check_pairs
from long_straight_crossing import (SUPPORT, CERT, DATA as ARC, EXTRA, between, shift,
                                   trial, filters, paired, joint as fan_cover)
from long_straight_threechanges import edges, retained, reflected, norm2, sub, implies

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def mirror479(p, f, es):
    # 479 has just these three anchors. A reflection leaves the old
    # fifth disk embedded, but excludes even a single free fan at 233.
    anchors = [112, 378, 478]
    assert set(anchors) == {v for e in es if 479 in e for v in e}-{479}
    w = reflected(p, 479, anchors, es)
    assert norm2(sub(p[479], w[479])).lo > 0
    check_pairs(w, f, {479})
    h = [r for r in f if set(r) <= SUPPORT]
    w = [v if i in SUPPORT else w[233] for i, v in enumerate(w)]
    _, _, _, l, r, extra = ARC['projections'][0]
    assert [l[0], r[0]] == [[233, 386, 109], [233, 553, 110]]
    filters(w, h, l, r)
    fan = [(233, 386, 617), (233, 553, 618), (233, 617, 619), (233, 618, 619)]
    through = between(fan, [(112, 378, 479), (112, 478, 479)])
    rows = shift(EXTRA['local233'], -3)+through+extra
    cases = list(dict.fromkeys(map(tuple, rows)))
    contacts = trial(h, 233, 386, 553, 617, cases)
    count = fan_cover(w, l, r, contacts, test=paired, depth_limit=36)
    assert count == (481, 30)
    print('reflected 479, fan 233', count)
    # Original 479 is excluded by the previous 47-site theorem.
    return SUPPORT-{479}


def labels(items):
    if isinstance(items, (list, tuple)):
        return {i for v in items for i in labels(v)}
    return {items} if isinstance(items, int) and 0 <= items < 617 else set()


def circle(row):
    # Third entry is a list of numerical intervals, never site labels.
    return labels(row[:2])


def tree_sites(tree, neighbors):
    kind = tree[0]
    if kind == 'dead':
        return set(tree[1])
    if kind == 'mirror':
        return neighbors[tree[1]] | tree_sites(tree[2], neighbors)
    assert kind == 'branch'
    return set(tree[1:5]) | set().union(*(tree_sites(child, neighbors)
                                        for _, child in tree[5]))


def special_sites():
    # Include all fixed anchors and contacts used by the two exceptional
    # triples. The 378 link, the bridge at 232 and all generated cross-fan
    # rows use only the explicit endpoints below and new sites.
    dep = SUPPORT | {109, 110, 114, 115, 233, 234, 375, 376, 386, 427, 553, 590, 591}
    dep |= labels([SLIDE[0], SLIDE[1], TAIL['wing'], ARC['gate'][2],
                   EXTRA['local236'], CERT['local235'], CERT['extra236']])
    for key, turn, rows in HINGE['turns']:
        dep |= labels([key, rows]) | circle(turn)
    for row in (HINGE['other']+SLIDE[2]+CERT['arcs235']+EXTRA['arcs378']
                +EXTRA['arcs236']+[EXTRA['bridge'], TAIL['filter'], HINGE['tip233']]):
        dep |= circle(row)
    return dep


def dependencies(neighbors):
    cuts = {}
    for q, tree in triples.DATA['dead']:
        cuts[tuple(q)] = tree_sites(tree, neighbors)-set(q)
    for q, (key, turn, a, b, old, new) in triples.DATA['jobs']:
        fixed = set().union(*(neighbors[i] for i in q))
        fixed |= labels([key, old, new]) | circle(turn) | circle(a) | circle(b)
        cuts[tuple(q)] = fixed-set(q)
    for q in ((233, 386, 553), (234, 386, 590)):
        cuts[q] = special_sites()-set(q)
    assert len(cuts) == 35
    return cuts


def enumerate_sets(mask, budget, rules, scopes, books):
    # A rule can force a change inside this mask only when every
    # possible way of escaping that rule lies inside the mask.
    pins = {i: [r for r in rows if r <= mask] for i, rows in rules.items() if i in mask}
    required = [r for r in scopes if r <= mask]
    cuts = {q: r for book in books for q, r in book.items() if r <= mask}
    seen, out = set(), set()

    def visit(s):
        if s in seen:
            return
        seen.add(s)
        pending = [r for r in required if not r & s]
        pending.extend(r for i in s for r in pins.get(i, []) if not s & r)
        pending.extend(cuts[q] for k in range(2, len(s)+1)
                       for q in combinations(sorted(s), k) if q in cuts and not s & cuts[q])
        if not pending:
            out.add(tuple(sorted(s)))
        elif len(s) < budget:
            for i in min(pending, key=lambda r: (len(r), sorted(r))):
                visit(s | {i})

    visit(frozenset())
    print('mask', len(mask), 'budget', budget, 'nodes', len(seen), 'remaining', len(out))
    return out


def verify(patch, bits, chain=False):
    p, f = retained(*patch, [])
    es = edges(f)
    neighbors = {i: {j for e in es if i in e for j in e}-{i} for i in range(617)}
    if chain:
        joint.crossing.verify(patch, bits)
        scopes, rules, pairs = minimum.verify(patch, bits)
        triples.triples(patch, bits, scopes, rules, pairs)
        joint.signs(patch, bits)
        joint.slide(patch, bits)
        joint.verify(patch, bits)
    else:
        _, scopes, rules, pairs = minimum.classify(p, f)
        for i, item in triples.DATA['pins']:
            rules[i].append(implies(p, f, es, i, item))
    scopes = scopes+[mirror479(p, f, es), fifteen.verify(p, f, bits)]
    for i, item in DATA['pins']:
        rules[i].append(implies(p, f, es, i, item))
    books = [triples.dependencies(neighbors, pairs), dependencies(neighbors)]
    masks = list(map(set, DATA['masks']))
    assert [len(x) for x in masks] == [30, 60, 80, 97]
    assert all(x <= set(range(617)) for x in masks)
    for budget, mask in enumerate(masks[:3], 1):
        assert not enumerate_sets(mask, budget, rules, scopes, books)
    small, large = masks[2:]
    before = enumerate_sets(large, 4, rules, scopes, books)
    dead = {}
    for q, tree in DATA['dead']:
        assert len(q) == 4 and q == sorted(set(q))
        triples.eliminate(p, f, es, set(q), set(q), tree)
        dead[tuple(q)] = tree_sites(tree, neighbors)-set(q)
    left = enumerate_sets(large, 4, rules, scopes, books+[dead])
    assert left <= before and sorted(map(list, left)) == DATA['remaining']
    assert all(len(q) == 4 and set(q) <= small for q in left)
    assert set().union(*left) <= set(range(232, 617))
    print('possible sites at four changes', sorted(set().union(*left)))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    c = joint.crossing
    q, g = c.together(*c.complete(*c.repair(*c.start())))
    verify(c.both(q, c.gains(*c.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
