"""Enumerate obligatory old-site sets at the attained minimum of five."""

import json
from pathlib import Path

import long_straight_chain232 as chain
import long_straight_fiveattained as small
import long_straight_pairarms as arms
from long_straight_wings import MASK, DATA as WINGS, local, turns
from long_straight_localfour import (minimum, triples, fifteen, SUPPORT,
    labels, retained, edges, implies, enumerate_sets, tree_sites)

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def exclusions():
    # Conservative dependencies including all old edge endpoints.
    # Keep the angle intervals out of the old-label lists.
    yield {386}, {109, 110, 233, 234, 386, 553} | labels(WINGS['reflected'])
    for moved, active, _ in turns():
        yield moved, active
    left, _, right = minimum.DATA['turns']
    a, b = triples.DATA['jobs'][0][1], triples.DATA['jobs'][2][1]
    for moved, extra, rows, arcs in [
        (chain.MOVED, {110, 111, 378}, list(chain.DATA.values()),
         [left[1], left[2], left[3], a[1]]),
        (chain.previous.MOVED, {115, 116, 589}, [WINGS['right'], right[4], right[5], b[4]],
         [right[1], right[2], right[3], b[1]]),
        (arms.LEFT | arms.RIGHT, {232, 235},
         [left[4:], right[4:], WINGS['left'], WINGS['right'], left[2][1]],
         [left[1], right[1], right[2], left[3]])]:
        active = moved | extra | labels(rows)
        for arc in arcs:
            active |= local.circle(arc)
        yield moved, active
    for moved in [{233, 386, 553, 479}, {234, 386, 590, 479}]:
        yield moved, local.special_sites() | {479, 112, 378, 478}


def verify(patch, bits, replay=False):
    if replay:
        small.verify(patch, bits, True)
    p, f = retained(*patch, [])
    es = edges(f)
    nbr = {i: {j for e in es if i in e for j in e}-{i} for i in range(617)}
    _, scopes, rules, pairs = minimum.classify(p, f)
    for i, v in triples.DATA['pins']+local.DATA['pins']:
        rules[i].append(implies(p, f, es, i, v))
    scopes += [SUPPORT-{479}, fifteen.SITES]
    dead = {tuple(q): tree_sites(tree, nbr)-set(q) for q, tree in local.DATA['dead']}
    books = [triples.dependencies(nbr, pairs), local.dependencies(nbr), dead]
    four = enumerate_sets(MASK, 4, rules, scopes, books)
    assert sorted(map(list, four)) == local.DATA['remaining']
    # The lower bound eliminates every one of these complete masks.
    # Add a requirement to choose at least one different member of MASK.
    books.append({q: MASK-set(q) for q in four})
    five = enumerate_sets(MASK, 5, rules, scopes, books)
    assert len(five) == 800 and all(len(q) == 5 for q in five)
    extended = MASK | set(DATA['extra'])
    assert len(extended) == 130 and extended <= set(range(617))
    for i, v in DATA['pins']:
        required = implies(p, f, es, i, v)
        assert required <= extended
        five = {q for q in five if i not in q or required.intersection(q)}
    assert len(five) == 192
    for q, tree in DATA['dead']:
        five.remove(tuple(q))
        assert tree_sites(tree, nbr) <= extended
        triples.eliminate(p, f, es, set(q), set(q), tree)
    assert len(five) == 121
    for moved, active in exclusions():
        assert moved <= active <= MASK
        five = {q for q in five if active.intersection(q) != moved}
        print('excluding', sorted(moved), 'on', len(active), 'remaining', len(five))
    assert len(five) == 68 and sorted(map(list, five)) == DATA['remaining']
    assert tuple(sorted(small.MOVED)) in five
    possible = set().union(*five)
    assert len(possible) == 36 and min(possible) >= 232

    def connected(q):
        reached = {q[0]}
        for _ in range(4):
            reached |= set(q).intersection(set().union(*(nbr[i] for i in reached)))
        return len(reached) == len(q)

    chains = sorted(filter(connected, five))
    assert len(chains) == 4
    print('connected', chains)
    print('all possible old labels', sorted(possible))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    c = small.crossing
    q, g = c.together(*c.complete(*c.repair(*c.start())))
    verify(c.both(q, c.gains(*c.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
