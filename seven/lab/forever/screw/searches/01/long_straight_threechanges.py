"""Prove that 233 alone requires exactly three old changes on the 144-fan disk."""

from pathlib import Path
import json
import subprocess
import tempfile

from long_straight_crossing import (together, complete, repair, start, gains, build,
                                     both, retained, filters, trial, joint, paired, tests)
from long_straight_cost6 import exclude_small, requirements
from long_straight_repair6 import reflected, implies, edges
from long_straight_turn569 import coordinates
from long_straight_arc427 import DATA as ARC, control
from long_straight_paths import blocked, complement, add, sub, scale, dot, rat, pierces
from long_straight_pivot375 import roots, norm2

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())


def deny(p, f, entry):
    a, b, rows = entry
    assert [a[0], b[0]] == [[233, 386, 109], [233, 553, 110]]
    filters(p, f, a, b)
    contacts = trial(f, 233, 386, 553, 617, rows)
    support = set(a[0]+b[0]) | {i for row in a[1]+b[1]+rows for i in row if i < 617}
    print('233 sites, contact leaves, infeasible', len(support),
          *joint(p, a, b, contacts, test=paired, depth_limit=36))
    return support


def pin427(p, f):
    assert (114, 375, 427) in f and (114, 376, 427) in f
    o = p[114]
    u, v, x = [sub(p[j], o) for j in (375, 376, 427)]
    assert norm2(sub(u, v)).lo > 0 and norm2(add(u, v)).lo > 0
    w = p.copy()
    w[427] = add(o, sub(scale(add(u, v), (rat(1)+dot(u, v)).inv()), x))
    assert pierces(w, tests(f, [[70, 113, 114, 375, 427]]))
    return {70, 113, 114, 375, 376}


def classify(p, f):
    scopes = [deny(p, f, item) for item in DATA['deny'][:2]]
    es = edges(f)
    rules = requirements(p, f, {'reflections': []})
    for i, item in DATA['pins']:
        rules[i].append(implies(p, f, es, i, item))
    rules[427].append(pin427(p, f))
    print('one-site exclusion nodes', exclude_small(scopes, rules, 1))
    pairs = []
    print('two-site nodes', exclude_small(scopes, rules, 2, supports=pairs))
    assert len(pairs) == len(set(pairs)) == 23
    hits = {(i, j, s): row for i, j, s, row in DATA['dead']}
    remain = set()
    mirrors = empty = 0
    for i, j in sorted(pairs):
        a = sorted({k for edge in es if i in edge for k in edge} - {i, j})
        b = sorted({k for edge in es if j in edge for k in edge} - {i, j})
        assert (i, j) in es
        if len(a) == len(b) == 2:
            remain.add((i, j))
            continue
        assert len(a) == 3 and len(b) == 2
        w = reflected(p, i, a, es)
        k, = set(a) & set(b)
        t, = set(b)-{k}
        assert (k, i) in es and (k, t) in es
        choices = roots(w, k, i, t)
        assert choices is not None
        empty += int(not choices)
        for s, v in choices.items():
            w[j] = v
            if (i, j, s) == (235, 588, -1):
                deny(w, f, DATA['deny'][2])
            else:
                assert pierces(w, tests(f, [hits.pop((i, j, s))]))
                mirrors += 1
    assert not hits and remain == {(552, 553), (588, 589), (590, 591)}
    print('empty pairs, old crossings, surviving pairs', empty, mirrors, sorted(remain))
    return remain, scopes, rules, pairs


def moving_pairs(p, f, remaining, bits, jobs=None, *, bound_roots=False):
    """A job uses one turning vertex and one or two reconstructed wings."""
    if jobs is None:
        jobs = [(p, row) for row in DATA['turns']]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'turn'
        options = ['-DSEVEN_FINE_GRID', '-ftrapv'] if bits == 44 else []
        if bound_roots:
            options.append('-DSEVEN_BOUND_ROOTS')
        subprocess.run(['g++', '-O3', '-std=c++20', *options,
                        Path(__file__).with_suffix('.cpp'), '-o', exe], check=True)
        for base, (key, first, a, b, old, new) in jobs:
            assert len(key) in (6, 8) and len(set(key)) == len(key)
            assert all(0 <= i < 617 for i in key)
            k, j, o, t, v, u = key[:6]
            movers = {k, j}
            triangles = [(o, t, k), (o, k, j), (o, j, u)]
            if len(key) == 8:
                l, endpoint = key[6:]
                movers.add(l)
                triangles.extend([(t, k, l), (t, endpoint, l)])
            else:
                key = key+[-1, -1]
            remaining.remove(tuple(sorted(movers)))
            assert first[0] == [o, t, v]
            assert a[0] == [233, 386, 109] and b[0] == [233, 553, 110]
            h = [r for r in f if movers.isdisjoint(r)]
            expected = [tuple(sorted(r)) for r in triangles]
            assert set(f)-set(h) == set(expected)
            assert tuple(sorted((o, t, v))) in h and tuple(sorted((o, u))) in edges(h)
            if len(movers) == 3:
                assert tuple(sorted((t, endpoint))) in edges(h)
            assert {(109, 110, 233), (109, 233, 386), (110, 233, 553)} <= set(f)
            w = base.copy()
            for i in movers:
                w[i] = p[0]
            for edge, cases, ranges in (first, a, b):
                if movers.intersection(edge):
                    # The second bridge at 233 can be based on a moving
                    # endpoint. In that case we give it the entire circle.
                    assert not cases and not complement(ranges)
                    continue
                assert tuple(sorted(edge)) in h
                tests(h+[(*edge[:2], 617)], cases)
                print('filter', edge, blocked(w, edge, cases, complement(ranges), tip=617))
            tests(f, old)
            trial(f, 233, 386, 553, 617, new)
            lines = [[bits], key]+coordinates(w, bits)
            for rows in (old, new, first[2], a[2], b[2]):
                lines.extend([[len(rows)], *rows])
            request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
            subprocess.run([exe], input=request, text=True, check=True)
    assert not remaining


def verify(patch, bits):
    p, f = retained(*patch, [])
    remaining, scopes, rules, pairs = classify(p, f)
    moving_pairs(p, f, remaining, bits)
    witness, _ = control(patch, *ARC['controls'][-1], {233, 236, 375, 376, 378})
    for i in (375, 427, 579):
        assert norm2(sub(witness[i], p[i])).lo > 0
    print('minimum for 233 alone', 3)
    return scopes, rules, pairs


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = together(*complete(*repair(*start())))
    verify(both(q, gains(*build(q, g))[-1]), 44 if '--fine' in sys.argv else 40)
