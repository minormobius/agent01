"""Which exact triples can complete 233, with and without the adjacent constraints?"""

from itertools import combinations
import json
from pathlib import Path

import long_straight_crossing as crossing
import long_straight_threechanges as minimum
from long_straight_threechanges import (retained, edges, implies, roots, reflected,
                                        tests, pierces, moving_pairs)

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def support(entry):
    a, b, rows = entry
    return set(a[0]+b[0]) | {i for row in a[1]+b[1]+rows for i in row if i < 617}


def dependencies(neighbors, pairs):
    # Each two-change exclusion remains valid when a third change misses
    # every old coordinate it uses. Include even unused neighbors of both
    # sites to cover all anchor choices and all original mirror positions.
    cuts = {q: (neighbors[q[0]] | neighbors[q[1]])-set(q) for q in pairs}
    for i, j, sign, row in minimum.DATA['dead']:
        cuts[i, j].update(set(row)-{i, j})
    cuts[235, 588].update(support(minimum.DATA['deny'][2])-{235, 588})
    for key, first, a, b, old, new in minimum.DATA['turns']:
        i, j = sorted(key[:2])
        rows = first[1]+a[1]+b[1]+old+new
        labels = set(key+first[0]+a[0]+b[0]) | {k for row in rows for k in row if k < 617}
        cuts[i, j].update(labels-{i, j})
    return cuts


def solve(rules, scopes, cuts):
    out, seen = set(), set()

    def visit(s):
        if s in seen:
            return
        seen.add(s)
        need = [u for u in scopes if not u & s]
        need.extend(u for i in s for u in rules[i] if not u & s)
        need.extend(cuts[q] for q in combinations(sorted(s), 2)
                    if q in cuts and not cuts[q] & s)
        if not need:
            # A satisfied smaller set would require enumerating supersets.
            assert len(s) == 3
            out.add(tuple(sorted(s)))
        elif len(s) < 3:
            for i in min(need, key=len):
                visit(s | {i})

    visit(frozenset())
    return out


def eliminate(p, f, es, marked, rest, tree):
    kind = tree[0]
    if kind == 'dead':
        assert rest.isdisjoint(tree[1])
        assert pierces(p, tests(f, [tree[1]]))
        return
    i = tree[1]
    assert i in rest
    if kind == 'mirror':
        anchors = sorted({j for e in es if i in e for j in e} - marked)
        # All three anchors are outside the original triple.
        w = reflected(p, i, anchors, es)
        eliminate(w, f, es, marked, rest-{i}, tree[2])
        return
    assert kind == 'branch'
    _, _, o, a, b, branches = tree
    assert len({o, a, b}) == 3 and rest.isdisjoint({o, a, b})
    assert all(tuple(sorted(e)) in es for e in [(o, a), (o, b), (i, o), (i, a), (i, b)])
    choices = roots(p, o, a, b)
    assert choices is not None and set(choices) == {s for s, _ in branches}
    for sign, child in branches:
        w = p.copy()
        w[i] = choices[sign]
        eliminate(w, f, es, marked, rest-{i}, child)


def triples(patch, bits, scopes, rules, pairs):
    p, f = retained(*patch, [])
    es = edges(f)
    neighbors = {i: {j for e in es if i in e for j in e}-{i} for i in range(len(p))}
    cuts = dependencies(neighbors, pairs)
    assert len(solve(rules, scopes, cuts)) == 41
    for i, item in DATA['pins']:
        rules[i].append(implies(p, f, es, i, item))
    candidates = solve(rules, scopes, cuts)
    assert len(candidates) == 39
    print('after pair dependencies and two pins', len(candidates))
    for q, tree in DATA['dead']:
        candidates.remove(tuple(q))
        eliminate(p, f, es, set(q), set(q), tree)
    print('after old crossings', len(candidates))
    assert len(candidates) == 21

    jobs, pending = [], []
    for q, job in DATA['jobs']:
        candidates.remove(tuple(q))
        key = job[0]
        movers = set(key[:2]+key[6:7])
        assert movers <= set(q) and len(movers) in (2, 3)
        w = p
        if len(movers) == 2:
            i, = set(q)-movers
            w = reflected(p, i, sorted(neighbors[i]-set(q)), es)
        jobs.append((w, job))
        pending.append(tuple(sorted(movers)))
    moving_pairs(p, f, pending, bits, jobs)
    print('233 alone, remaining triples', sorted(candidates))
    assert len(candidates) == 6
    coupled = {q for q in candidates if not crossing.SUPPORT.isdisjoint(q)}
    print('with 235, 236, 378 and bridge 232--387', sorted(coupled))
    assert coupled == {(233, 386, 553), (234, 386, 590)}


def verify(patch, bits):
    crossing.verify(patch, bits)
    triples(patch, bits, *minimum.verify(patch, bits))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40)
