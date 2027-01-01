"""Necessary three-label supports near 334 at either sixth-disk lower bound."""

from copy import deepcopy
from itertools import combinations
import json
from pathlib import Path
import tempfile

import long_straight_product523 as product
from long_straight_product523 import omit, last, tri, five, crossing, compile_cover, edges
from long_straight_localfour import tree_sites, enumerate_sets, triples, minimum

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
# The first cover erases A. The other two reflect 420 and erase B or C.
A = {170, 351, 352, 611, 612, 613, 558, 559, 508, 509, 331, 410, 524, 332, 522, 525}
B = {508, 509, 512, 513, 510, 511, 524, 525, 612, 613}
C = {558, 559}


def available(p, f, es, mask):
    # Reconstruct the sets in the disjoint-budget proof. At equality only
    # these other positions and the 91 may change. Ignore their entire union.
    joint = tri.joint240
    frozen = {i for i, _ in joint.PINS} | {479}
    for i, r in joint.PINS:
        frozen |= tri.implies(p, f, es, i, r)
    assert len(frozen) == 97
    first = frozen | joint.five.MASK | set(joint.five.DATA['extra'])
    rows = [[i-883 if i >= 1500 else i for i in r] for r in joint.DATA['240']]
    second = frozen | {3, 7, 32, 55, 79, 177, 592, 125, 126, 240, 593, 600}
    second |= {i for r in rows for i in r if i < 617}
    assert len(first) == 144 and len(second) == 105
    assert five.MASK <= first and frozen.isdisjoint(five.MOVED)
    allow = set(range(617))-(first | second | five.MOVED)
    assert mask <= allow
    return allow


def scope(centers, erased):
    data = omit.contacts()
    for k in centers:
        data[str(k)] = [[r for r in g if erased.isdisjoint(r)] for g in data[str(k)]]
    return tri.labels(centers, data)


def candidates(p, f, mask, allow, nbr):
    es = edges(f)
    rules = minimum.requirements(p, f, {'reflections': []})
    scopes = [tri.labels({333, 334, k}) for k in (326, 337)]
    base = set.union(*scopes)
    for i, v in tri.DATA['pins']:
        dep = tri.implies(p, f, es, i, v)
        rules[i].append(dep)
        base |= dep
    assert len(base) == 64 and base <= mask
    for i in (420, 558):
        rules[i].append(base-{i})
    for i in rules:
        rules[i] = [r & mask for r in rules[i] if r <= allow]
    # Earlier proofs use subsets of these dependencies.
    scopes += [scope({333, 334, 326}, pair) for pair in ({520, 521}, C)]
    scopes.append(scope({333, 334, 337}, {508, 509, 512, 513}))
    assert all(u <= mask for u in scopes)
    cuts = {q: mask-set(q) for q in combinations(sorted(mask), 2)}
    for pair, tree in last.DATA['dead']:
        cuts[tuple(pair)] = tree_sites(tree, nbr)-set(pair)
    cuts[420, 558] = (scope({333, 334, 326}, set()) | nbr[420] | nbr[558])-{420, 558}
    out = enumerate_sets(mask, 3, rules, scopes, [cuts])
    assert len(out) == 108 and all(len(q) == 3 for q in out)
    for q, tree in DATA['dead']:
        out.remove(tuple(q))
        assert tree_sites(tree, nbr) <= allow
        triples.eliminate(p, f, es, set(q), set(q), tree)
    assert len(out) == 29
    return out


def cover(p, f, mask, omit_set, k, bits, exe):
    arcs = deepcopy(tri.ARCS)
    shared = [[-1, -1, 0, 300], [-1, 1, 0, 100], [1, 1, 0, 25]]
    arcs[334] = ([[-1, -1, 0, 160], [-1, 1, 0, 410], [1, -1, 740, 880]], shared)
    if omit_set == C:
        arcs[326] = ([[1, 1, 0, 180], [-1, -1, 320, 420]],
                     [[-1, -1, 0, 60], [-1, 1, 0, 10], [-1, -1, 385, 470]])
    else:
        arcs[333] = (shared, tri.complement([]))
    data = omit.contacts()
    keep = {333, 334, k}
    for i in (333, 334):
        for group, extra in zip(data[str(i)], product.DATA[str(i)], strict=True):
            group.extend(extra)
    if omit_set == C:
        data['334'][2] += crossing.between(tri.faces(334, 617), [r for r in f if 420 in r])
    for i in keep:
        data[str(i)] = [[r for r in g if omit_set.isdisjoint(r)] for g in data[str(i)]]
    assert tri.labels(keep, data) <= mask-omit_set
    tri.joint(p, f, bits, exe, keep, data=data, arcs=arcs, split326=omit_set == C)


def mirror335(p, f, es, mask, allow, bits, exe):
    # Use one more fixed label at equality. The old face (90,91,211)
    # removes a spurious negative turn on the reflected disk.
    assert 91 in allow-mask
    fixed = mask | {91}
    core = [r for r in f if set(r) <= fixed]
    assert (90, 91, 211) in core
    assert {i for e in es if 335 in e for i in e}-{335, 561} == {185, 186, 520}
    assert {(185, 186, 335), (186, 187, 334), (186, 334, 560), (186, 560, 561),
            (186, 335, 561), (187, 333, 429)} <= set(core)
    q = tri.reflected(p, 335, [185, 186, 520], es)
    w = [v if i in fixed-{560, 561} else p[186] for i, v in enumerate(q)]
    h = [r for r in core if 561 not in r]
    first = [r for r in h if 560 in r]
    early = crossing.between(first, h)
    both = crossing.between([r for r in core if 561 in r], core)
    bridge = [r for r in tri.DATA['333'][0] if 561 not in r]
    bridge += crossing.between([(333, 429, 617)], first)
    tri.tests(h, early)
    tri.tests(core, both)
    tri.tests(h+[(333, 429, 617)], bridge)
    key = [560, 561, 334, 335, 186, 187]
    strip = [[1, 1, 712, 716, s] for s in (1, -1)]
    compile_cover(Path(last.__file__).with_suffix('.cpp'), exe, bits)
    tri.run([exe], [[bits, *key]]+crossing.coordinates(w, bits), [early, both, bridge, strip])
    # Control inside the surviving old band.
    q[560] = five.point(q, 334, 186, 187, 1, 71400000)
    q[561] = five.roots(q, 186, 335, 560)[1]
    changed = {335, 560, 561}
    assert all(five.norm2(five.sub(p[i], q[i])).lo > 0 for i in changed)
    assert {r for r in f if changed.intersection(r)} == {
        (185, 186, 335), (185, 335, 520), (186, 335, 561), (186, 334, 560), (186, 560, 561)}
    assert tri.check_pairs(q, f, changed) == (4220, 148)


def recipes(p, es, nbr, allow, out):
    # Give a one-circle parameterization for each three-site support.
    # All fixed anchors agree between the two families at equality.
    count = 0
    for q in sorted(out):
        moved = set(q)
        assert all(nbr[i] <= allow for i in moved)
        mirrors = [i for i in q if len(nbr[i]-moved) == 3]
        if mirrors:
            m, = mirrors
            w = tri.reflected(p, m, sorted(nbr[m]-moved), es)
            assert five.norm2(five.sub(p[m], w[m])).lo > 0
            assert m in {420, 558} and not nbr[m] & moved
            t = min(moved-{m})
            rest = moved-{m, t}
        else:
            t, = [i for i in q if len(nbr[i] & moved) == 2]
            rest = moved-{t}
        a, b = sorted(nbr[t]-moved)
        assert (a, b) in es and nbr[t] & moved == rest
        roots = []
        for i in sorted(rest):
            u, v = sorted(nbr[i]-{t})
            if u not in nbr[t]:
                u, v = v, u
            assert u in nbr[t] and v in nbr[u] and rest.isdisjoint({u, v})
            roots.append((i, u, v, t))
        count += 2**len(roots)
        print(q, 'mirror', mirrors, 'turn', (t, a, b), 'roots', roots)
    assert count == 48
    print('at most', count, 'one-angle sign choices')


def verify(patch, bits, chain=False):
    if chain:
        product.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    es = edges(f)
    nbr = {i: {j for e in es if i in e for j in e}-{i} for i in range(617)}
    mask = last.candidates(p, f, es)
    allow = available(p, f, es, mask)
    print('available', len(allow))
    out = candidates(p, f, mask, allow, nbr)
    assert nbr[420] == {219, 325, 326} <= mask-(B | C)
    assert (A | B | C) <= mask
    q = tri.reflected(p, 420, sorted(nbr[420]), es)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fans'
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        for group, k, expected in [(A, 326, 6), (B, 337, 5), (C, 326, 1)]:
            mirror = group != A
            cover(q if mirror else p, f, mask, group, k, bits, exe)
            removed = {s for s in out if set(s) <= group} if not mirror else {
                s for s in out if 420 in s and set(s)-{420} <= group}
            assert len(removed) == expected
            out -= removed
            print('removed', sorted(removed), 'remaining', len(out))
        mirror335(p, f, es, mask, allow, bits, exe)
        out.remove((335, 560, 561))
    assert sorted(map(list, out)) == DATA['remaining'] and len(out) == 16
    recipes(p, es, nbr, allow, out)
    return out


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
