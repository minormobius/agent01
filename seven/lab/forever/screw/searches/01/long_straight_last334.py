"""Only three pairs of boundary positions remain at the seven-change budget."""

from copy import deepcopy
import json
from pathlib import Path
import tempfile

import long_straight_triad334 as tri
from long_straight_localfour import enumerate_sets, tree_sites, triples, minimum
from long_straight_triad334 import (five, joint240, retained, edges, implies, crossing,
                                    reflected, compile_cover, complement)

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
LAST = {(520, 521), (522, 523), (560, 561)}
FREE = [(508, 509, 512, 513), (558, 559)]


def candidates(p, f, es):
    rules = minimum.requirements(p, f, {'reflections': []})
    scopes = [tri.labels({333, 334, t}) for t in (326, 337)]
    base = set.union(*scopes)
    for i, row in tri.DATA['pins']:
        dep = implies(p, f, es, i, row)
        base |= dep
        rules[i].append(dep)
    assert len(base) == 64 and {219, 325, 326, 183, 337, 559} <= base
    # Mirror exclusions from the two-change theorem, conditional on a change.
    for i in (420, 558):
        rules[i].append(base-{i})
    nbr = {i: {j for e in es if i in e for j in e}-{i} for i in range(617)}
    mask = base | {25, 167}
    for pair, tree in DATA['dead']:
        mask |= tree_sites(tree, nbr)
    other = {i for i, _ in joint240.PINS} | {479}
    for i, witness in joint240.PINS:
        other |= implies(p, f, es, i, witness)
    assert len(mask) == 88 and mask.isdisjoint(five.MASK | other)
    found = enumerate_sets(mask, 2, rules, scopes, [])
    assert len(found) == 47 and all(len(q) == 2 for q in found)
    for pair, tree in DATA['dead']:
        found.remove(tuple(pair))
        triples.eliminate(p, f, es, set(pair), set(pair), tree)
    assert found == LAST | {(420, 558), (508, 509), (512, 513), (558, 559)}
    print('after old contacts', sorted(found))
    mask |= {90, 210, 211}
    assert len(mask) == 91 and mask.isdisjoint(five.MASK | other)
    return mask


def turns(p, f, mask, bits, exe):
    core = [r for r in f if set(r) <= mask]
    compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
    found = set()
    for key, early, both, ranges in DATA['turns']:
        i, j, t, g, c, v = key
        assert len(set(key)) == 6 and set(key) <= mask
        assert {tuple(sorted(r)) for r in [(t, c, v), (t, c, i), (c, i, j), (c, g, j)]} <= set(core)
        found.add(tuple(sorted((i, j))))
        tri.tests([r for r in core if j not in r], early)
        tri.tests(core, both)
        fixed = mask-{i, j}
        w = [a if k in fixed else p[c] for k, a in enumerate(p)]
        groups = [early, both]
        if i == 560:
            bridge = [(333, 429, 617)]
            assert (187, 333, 429) in core
            rows = [r for r in tri.DATA['333'][0] if 561 not in r]
            rows += crossing.between(bridge, [r for r in core if 560 in r and 561 not in r])
            tri.tests([r for r in core if 561 not in r]+bridge, rows)
            groups.append(rows)
        tri.run([exe], [[bits, *key]]+crossing.coordinates(w, bits), groups+[ranges])
    assert found == LAST
    # The thin positive strip contains a valid fifth disk on its own.
    q = p.copy()
    q[560] = five.point(q, 334, 186, 187, 1, 71400000)
    q[561] = five.roots(q, 186, 335, 560)[1]
    assert {r for r in f if {560, 561}.intersection(r)} == {
        (186, 334, 560), (186, 335, 561), (186, 560, 561)}
    assert five.check_pairs(q, f, {560, 561}) == (2535, 109)


def verify(patch, bits, chain=False):
    if chain:
        tri.verify(patch, bits, True)
    p, f = retained(*patch, [])
    es = edges(f)
    mask = candidates(p, f, es)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'joint'
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        for omit in FREE:
            keep = {333, 334, 337 if 508 in omit else 326}
            arcs, data = deepcopy(tri.ARCS), deepcopy(tri.DATA)
            if 558 not in omit:
                # Project only the 429 tip and take all of 523's circle.
                arcs[333] = (arcs[333][0], complement([]))
            else:
                data['334'][2] += DATA['extra']
            for t in keep:
                data[str(t)] = [[r for r in g if set(omit).isdisjoint(r)]
                                for g in data[str(t)]]
            assert tri.labels(keep, data) <= mask-set(omit)
            print('omit', omit)
            tri.joint(p, f, bits, exe, keep, arcs=arcs, data=data)

        # If both 420 and 558 are marked their three anchors each
        # are fixed. Reconstruct their alternative positions.
        q = reflected(p, 420, [219, 325, 326], es)
        q = reflected(q, 558, [183, 337, 559], es)
        keep = {333, 334, 326}
        arcs, data = deepcopy(tri.ARCS), deepcopy(tri.DATA)
        arcs[326] = ([[1, 1, 0, 180], [-1, -1, 320, 420]],
                     [[-1, -1, 0, 60], [-1, 1, 0, 10], [-1, -1, 385, 470]])
        data['334'][2] += crossing.between(tri.faces(334, 617), [r for r in f if 420 in r])
        assert tri.labels(keep, data) <= mask
        print('double reflection')
        tri.joint(q, f, bits, exe, keep, arcs=arcs, data=data, split326=True)
        turns(p, f, mask, bits, exe)
    print('only pairs left', sorted(LAST))
    return mask


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
