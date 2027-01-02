"""Exclude six-site supports by common old turns and one free fan at a time."""

from argparse import ArgumentParser
from collections import Counter
import json
from pathlib import Path
import tempfile

from long_straight_sixsets569 import G, M, five, free, gain, keep, sets, six, tri
import long_straight_sixsets569 as screen

seven = keep.seven
EXTRA = {405, 537, 544, 603}


def projected(rows, pattern, protect):
    return {i for i, e in enumerate(rows) if pattern <= e and (e-pattern).isdisjoint(protect)}


def union(rows, ids):
    return set.union(*(rows[i] for i in ids))


def positive313(base, rows, ids, bits, chain):
    # In the positive-root case reinsert 313 and 534 on each band.
    # The 572 chain allows 573 to turn in mode 1, 308 in mode 2.
    edge, _, lo, hi, _ = seven.TURNS[0]
    assert edge == (206, 207, 313, 415, 312, 534, 535)
    cuts = list(range(lo, 0, 8))+list(range(0, hi, 8))+[hi]
    for mode, want in [(1, {415, 572, 573} | EXTRA), (2, {308, 414, 415, 572})]:
        group = {i for i in ids if (573 in rows[i]) == (mode == 1)}
        omit = union(rows, group)-{313, 534}
        assert omit == want
        nodes = leaves = 0
        for u, v in zip(cuts, cuts[1:]):
            p, h = keep.turn(base, (206, 207, 313, 415, 312), u, v)
            p[534] = five.roots(p, 207, 313, 535)[1]
            a, b = sets.chain((p, h), G-omit, mode, bits, chain, quiet=True)
            nodes += a
            leaves += b
        print('positive 534, mode, nodes, leaves', mode, nodes, leaves)


def triples(base, rows, bits, wing, fan, chain):
    removed = set()
    for edge, t, lo, hi, step in seven.TURNS:
        a, b, c = edge[2], edge[3], edge[5]
        pattern = {a, b, c}
        protect = set(edge) | free.support(keep.ITEMS[t])
        ids = projected(rows, pattern, protect)
        if a == 313:
            assert len(ids) == 114
            more = {i for i in ids if 572 in rows[i]}
            assert len(more) == 5
            seven.project(base, edge, G-(union(rows, ids-more)-pattern), lo, hi, bits, wing)
            seven.project(base, edge, G-(union(rows, more)-pattern), lo, hi, bits, wing, both=True)
            positive313(base, rows, more, bits, chain)
        elif a == 344:
            assert len(ids) == 165
            seven.project(base, edge, G-(union(rows, ids)-pattern), lo, hi, bits, wing)
        else:
            assert a == 345 and len(ids) == 121
            first = projected(rows, pattern, protect | {311, 312, 346})
            more = {i for i in ids if rows[i] == pattern | {311, 531, 532}}
            assert len(first) == 119 and len(more) == 1
            ids = first | more
            lo, hi = -16, 119
            for group in [first, more]:
                seven.project(base, edge, G-(union(rows, group)-pattern), lo, hi, bits, wing)
        seven.cover(base, edge, keep.ITEMS[t], G-(union(rows, ids)-pattern), lo, hi, step, bits, fan)
        removed.update(ids)
    return removed


def tips(base, rows, bits, old, fan):
    pattern = {568, 569}
    job = keep.ITEMS[568]
    ids = set()
    for extra in [{311, 312, 346}, {530, 531, 532, 533}]:
        group = projected(rows, pattern, set(keep.G) | free.support(job) | extra)
        print('568 projection group', len(group))
        allowed = G-(union(rows, group)-pattern)
        six.project(base, keep.G, allowed, bits, old, ranges={568: [(-6, 140), None]})
        ids.update(group)
    assert len(ids) == 151
    omit = union(rows, ids)-pattern
    assert free.support(job) <= G-omit
    visits = 0
    for u in range(-6, 140, 2):
        p = keep.turn(base, keep.G, u, u+2, 1)
        visits += keep.visit(p, 568, omit, bits, fan)
    print('568 fan visits', visits)
    return ids


def pivots(base, rows, bits, old, fan, two):
    pattern = {534, 535}
    job = keep.ITEMS[569]
    protected = set(keep.P) | {572, 308} | free.support(job)
    spans = {534: [(-128, 192), (-128, 192)]}
    plain = projected(rows, pattern, protected)
    assert len(plain) == 50
    for moved in (False, True):
        group = {i for i in plain if (341 in rows[i]) == moved}
        allowed = G-(union(rows, group)-pattern)
        six.project(base, keep.P, allowed, bits, old, ranges=spans)
    triple = pattern | {314}
    left = projected(rows, triple, protected | {208, 536, 470, 471})
    right = {i for i in projected(rows, triple, protected | {208, 536, 583}) if 471 in rows[i]}
    assert len(left) == 98 and len(right) == 5
    for group in [left, right]:
        allowed = G-(union(rows, group)-triple)
        p = keep.reflect(base, 314, [207, 208, 536], allowed-triple)
        six.project(p, keep.P, allowed, bits, old, ranges=spans)
    ids = left | right | plain
    assert free.support(job) <= G-(union(rows, ids)-{534})
    six.fan_cover(base, keep.P, job, bits, fan, ranges=spans)

    more = {i for i, e in enumerate(rows) if {313, 534, 535, 572, 573} <= e and e & EXTRA}
    assert len(more) == 4
    p, h = keep.reflect(base, 313, [206, 207, 415], G-union(rows, more))
    assert (206, 207, 313) in h[:847]
    p[534] = p[206]
    keep.project_two((p, h), 25, bits, two, allowed=G-EXTRA, expected=[29, 377, 0])
    return ids | more


def verify(bases, rows, bits):
    assert len(rows) == 1685
    rows = list(map(set, rows))
    base, other = bases
    assert base[1][:1232] == other[1][:1232]
    for i in G:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(base[0][i], other[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        exes = []
        for mod in [sets, seven, six, keep, free]:
            path = Path(tmp)/mod.__name__
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), path, bits)
            exes.append(path)
        chain, wing, old, two, fan = exes
        killed = triples(base, rows, bits, wing, fan, chain)
        killed |= tips(base, rows, bits, old, fan)
        killed |= pivots(base, rows, bits, old, fan, two)
    live = [sorted(e) for i, e in enumerate(rows) if i not in killed]
    print('removed, remaining', len(killed), len(live))
    check_list(live)
    return live


def check_list(live):
    assert live == json.loads(Path(__file__).with_suffix('.json').read_text())
    assert len(live) == 978 and len(set(map(tuple, live))) == 978
    assert all(len(set(e)) == 6 and set(e) <= screen.R for e in live)
    assert Counter(tuple(sorted(M.intersection(e))) for e in live) == {
        (): 466, (534,): 436, (534, 573): 59, (426, 534): 8, (573,): 6, (426,): 3}
    assert all(426 not in e or {310, 530} <= set(e) for e in live)
    assert all(573 not in e or 572 in e for e in live)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--fine', action='store_true')
    parser.add_argument('--write', type=Path)
    args = parser.parse_args()
    bits = 44 if args.fine else 40
    bases = gain.run()
    result = verify(bases, screen.verify(bases, bits), bits)
    if args.write:
        args.write.write_text(json.dumps(result)+'\n')
