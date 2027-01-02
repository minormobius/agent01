"""Test the closest five-sets and reuse each exclusion across untouched labels."""

import json
from pathlib import Path
import sys
import tempfile

import long_straight_fivesets426 as sets
from long_straight_fivesets426 import free, gain, gate, keep, last, six, tri
from long_straight_keep426 import seven, five
from check import I, Q, add, sub

G = last.REGION
CASES = [set(v) for v in json.loads(Path(sets.__file__).with_suffix('.json').read_text())]


def joined(indices):
    return set().union(*(CASES[i] for i in indices))


def direct(base, bits, old, fan):
    removed = set()
    for t, omit in [(568, {343, 465}), (569, {343, 407}), (569, {310, 530}), (569, {178, 343})]:
        job = six.prev.trim(keep.ITEMS[t], omit)
        support = free.support(job)
        assert support <= G and support.isdisjoint(omit)
        cnt = free.visit(base, *job[:2], bits, fan)
        assert cnt is not None
        removed.update(i for i, e in enumerate(CASES) if e.isdisjoint(support))
        print('free fan, removed labels, visits, cumulative', t, sorted(omit), cnt[0], len(removed))
    assert len(removed) == 48
    for indices in [[30], [129], [242, 269, 270, 271]]:
        assert all({534, 535} <= CASES[i] for i in indices)
        omit = joined(indices)-{534, 535}
        job = six.prev.trim(keep.ITEMS[569], omit)
        assert free.support(job) <= G-omit-{535}
        six.project(base, keep.P, G-omit, bits, old)
        six.fan_cover(base, keep.P, job, bits, fan)
        removed.update(indices)
    assert len(removed) == 54
    return removed


def paired(base, bits, two, fan):
    # Cases with all four sites of the old index 25, plus a fifth.
    extra = {246, 278, 281, 284}
    pattern = keep.CASES[25]
    assert pattern == {534, 535, 572, 573}
    assert all(pattern <= CASES[i] for i in extra | {88, 120})
    omit = joined(extra)-pattern
    assert omit == {405, 537, 544, 603}
    keep.project_two(base, 25, bits, two, allowed=G-omit)
    assert CASES[120] == pattern | {314}
    p = keep.reflect(base, 314, [207, 208, 536], G-CASES[120])
    keep.project_two(p, 25, bits, two, allowed=G, expected=[15, 2595, 135])

    # Both projections imply T+ in [-6,15]/64 for 534. No other
    # altered position is needed in the 569 fan.
    dropped = joined(extra | {120})-{534}
    assert free.support(keep.ITEMS[569]) <= G-dropped
    visits = sum(keep.visit(keep.turn(base, keep.P, l*32, r*32), 569, dropped, bits, fan)
                 for l, r in [(-6, 0), (0, 8), (8, 15)])
    print('paired, 569 visits', visits)

    assert CASES[88] == pattern | {313}
    q, h = keep.reflect(base, 313, [206, 207, 415], G-CASES[88])
    # The original 534 is no longer a valid origin about the new axis.
    assert (206, 207, 313) in h[:847]
    q[534] = q[206]
    keep.project_two((q, h), 25, bits, two, allowed=G, expected=[29, 377, 0])
    return extra | {88, 120}


def wings(base, bits, wing, fan, chain):
    triple = {313, 415, 534}
    omit = {312, 535, 572, 573} | free.support(keep.ITEMS[569])
    indices = {i for i, e in enumerate(CASES) if triple <= e and (e-triple).isdisjoint(omit)}
    assert len(indices) == 17 and CASES[73] == triple | {572, 573}
    allowed = G-(joined(indices)-triple)
    edge, t, lo, hi, step = seven.TURNS[0]
    assert edge == (206, 207, 313, 415, 312, 534, 535)
    seven.project(base, edge, allowed, lo, hi, bits, wing)
    seven.project(base, edge, G-{572, 573}, lo, hi, bits, wing, both=True)
    seven.cover(base, edge, keep.ITEMS[t], allowed-{572, 573}, lo, hi, step, bits, fan)
    # Index 73 also admits the positive 534 sign in the projection.
    # Turn 573 from 203 and solve 572 over every such band.
    q, h = base
    assert Q % 2048 == 0
    cuts = list(range(lo, 0, 8))+list(range(0, hi, 8))+[hi]
    nodes = leaves = 0
    for l, r in zip(cuts, cuts[1:]):
        z = I(min(abs(l), abs(r))*(Q//2048), max(abs(l), abs(r))*(Q//2048))
        p = q[:617]
        p[313] = add(q[206], six.circle(sub(q[207], q[206]), sub(q[313], q[206]),
                                       1, z, 1 if l >= 0 else -1))
        p[534] = five.roots(p, 207, 313, 535)[1]
        a, b = sets.chain((p, h), G-{415, 572, 573}, 1, bits, chain, quiet=True)
        nodes += a
        leaves += b
    print('positive sign, bands, nodes, leaves', len(cuts)-1, nodes, leaves)
    return indices | {73}


def ends(base, bits, old, wing, fan):
    removed = set()
    for edge, t, lo, hi, step in seven.TURNS[1:]:
        triple = {edge[2], edge[3], edge[5]}
        protected = set(edge) | free.support(keep.ITEMS[t])
        ids = {i for i, e in enumerate(CASES) if triple <= e and (e-triple).isdisjoint(protected)}
        assert len(ids) == {344: 23, 345: 18}[edge[2]]
        if edge[2] == 345:
            hi = 119
        allowed = G-(joined(ids)-triple)
        seven.project(base, edge, allowed, lo, hi, bits, wing)
        seven.cover(base, edge, keep.ITEMS[t], allowed, lo, hi, step, bits, fan)
        removed.update(ids)

    # The 568 fan needs the same two positions in both groups.
    # Cover their shared enclosure only once.
    pair = {568, 569}
    supports = set()
    for extra in [{311, 312, 346}, {530, 531, 532, 533}]:
        protected = set(keep.G) | free.support(keep.ITEMS[568]) | extra
        ids = {i for i, e in enumerate(CASES) if pair <= e and (e-pair).isdisjoint(protected)}
        print('shared pair, cases', sorted(ids))
        allowed = G-(joined(ids)-pair)
        six.project(base, keep.G, allowed, bits, old, ranges={568: [(-6, 140), None]})
        supports.update(ids)
    assert len(supports) == 15
    omit = joined(supports)-pair
    assert free.support(keep.ITEMS[568]) <= G-omit
    visits = 0
    for u in range(-6, 140, 2):
        p = keep.turn(base, keep.G, u, u+2, 1)
        visits += keep.visit(p, 568, omit, bits, fan)
    assert visits == 405676
    print('shared pair, 73 bands, visits', visits)
    return removed | supports


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        programs = []
        for mod in [six, free, keep, seven, sets]:
            exe = Path(tmp)/mod.__name__
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
            programs.append(exe)
        old, fan, two, wing, chain = programs
        first, second = bases
        assert first[1][:1232] == second[1][:1232]
        for i in G:
            assert all((u.lo, u.hi) == (v.lo, v.hi)
                       for u, v in zip(first[0][i], second[0][i], strict=True))
        killed = direct(first, bits, old, fan)
        killed |= paired(first, bits, two, fan)
        killed |= wings(first, bits, wing, fan, chain)
        killed |= ends(first, bits, old, wing, fan)
        live = [i for i in range(len(CASES)) if i not in killed]
        print('removed, remaining', len(killed), len(live))
        print('removed indices', sorted(killed))
        assert all(CASES[i].isdisjoint(gate.MOVED-{534}) for i in live)
        assert len(live) == 155 and sum(534 in CASES[i] for i in live) == 85
        assert live == json.loads(Path(__file__).with_suffix('.json').read_text())
        return live


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
