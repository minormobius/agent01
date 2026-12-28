"""Replay splitarc.md with python-sat and assertions enabled."""
from sys import argv

from pysat.card import ITotalizer
from pysat.solvers import Solver
from twopins import CANDIDATES, build, collar, conflicts, link, read


def split(a, b):
    """Return slots A...G, cyclically in either order, or None."""
    if not any(k in a & b and (k+1)%7 in a & b for k in range(7)):
        return None
    for x in (a, b):
        for k in sorted(x):
            for sign in (1, -1):
                t = [(k+sign*j)%7 for j in range(7)]
                if t[2] in x and set(t[2:6]) <= a | b:
                    return t
    return None


def check(c, s, last):
    starts, spans = {2: 7}, {2: 45}
    for d in range(3, last+1):
        starts[d] = c.children[d-1, starts[d-1]][0][1]+1
        spans[d] = c.children[d-1, spans[d-1]][0][1]

    def wrap(v):
        d, i = v
        if d <= 1 or d > last:
            return v
        return d, starts[d]+(i-starts[d])%spans[d]

    on = c.on | s
    for d, i in sorted(s):
        for k in (1, 2):
            j = i+k*spans[d]//3
            if (d, j) not in s:
                continue
            visits = [[wrap(v) for v in link(c, (d, t))] for t in (i, j)]
            a, b = [{l for l, v in enumerate(visit) if v not in on} for visit in visits]
            t = split(a, b)
            if t is not None:
                quiet = {v for visit in visits for v in visit if v not in on and 2 <= v[0] <= last}
                yield [(d, i), (d, j)], sorted(quiet), a, b, t


def terminal(c, supports, last):
    """Check the entire links at runs of eleven and at their six parents."""
    from itertools import groupby

    starts, spans = {2: 7}, {2: 45}
    for d in range(3, last+1):
        starts[d] = c.children[d-1, starts[d-1]][0][1]+1
        spans[d] = c.children[d-1, spans[d-1]][0][1]
    count = {3: 0, 5: 0, 6: 0}
    for s in supports:
        on = c.on | s

        def mask(v):
            def bit(w):
                r, j = w
                if 2 <= r <= last:
                    w = r, starts[r]+(j-starts[r])%spans[r]
                return str(int(w in on))
            return ''.join(bit(w) for w in link(c, v))

        per_set = 0
        for d in range(3, last+1):
            seq = sorted(i for r, i in s if r == d)
            for _, g in groupby(enumerate(seq), lambda t: t[1]-t[0]):
                run = [(d, i) for _, i in g]
                if len(run) != 11:
                    continue
                parents = sorted({w for v in run for w in c.parents[v]})
                assert all(v in s for v in parents)
                for group, word in [(run, '21211211212'), (parents, '121121')]:
                    assert ''.join(str(len(c.parents[v])) for v in group) == word
                assert [mask(v) for v in run] == [
                    '1110000' if i == 0 else '1110001' if i in (2, 5, 8) else '1100001'
                    for i in range(11)]
                middle = ['1111111']*4 if d == 3 else ['1011111']+['0111111']*3
                assert [mask(v) for v in parents] == ['1110001']+middle+['1100011']
                count[d] += 1
                per_set += 1
        assert per_set >= 1
    assert count == ({3: 0, 5: 4, 6: 0} if last == 5 else {3: 36, 5: 0, 6: 12})
    print("Verified terminal runs of eleven", count)


def scan(last):
    lo, hi = {5: (71, 75), 6: (66, 66), 7: (53, 65)}[last]
    ids, rows, order = build(last)
    c = collar()
    limit = 98 if last == 5 else 71
    survivors = set()
    with Solver(name="cadical195", bootstrap_with=rows) as solve, ITotalizer(lits=order, ubound=limit) as b:
        solve.append_formula(b.cnf.clauses)
        for n in range(lo, hi+1):
            while solve.solve(assumptions=[-b.rhs[n]]):
                model = set(solve.get_model())
                s = {q for q, v in ids.items() if v in model}
                bad = list(conflicts(c, s, last))+list(check(c, s, last))
                if last == 7:
                    # Exhaust the older formula as well, before the direction tests.
                    assert n == 65 and list(conflicts(c, s, last))
                elif bad:
                    for pair, quiet, *_ in bad:
                        solve.add_clause([-ids[q] for q in pair]+[ids[q] for q in quiet])
                    continue
                assert len(s) == n
                print(n, sorted(s), flush=True)
                survivors.add(frozenset(s))
                solve.add_clause([-ids[q] for q in s])
            print(n, "count", len(survivors), flush=True)
            if n < hi:
                assert not survivors
    assert len(survivors) == {5: 4, 6: 18, 7: 5}[last]
    if last in (5, 6):
        terminal(c, survivors, last)
    if last == 6:
        for s in survivors:
            for d, indices, step in [(2, [13, 14, 19, 20], 15), (3, range(39, 50), 39)]:
                for i in indices:
                    assert (d, i) in s and (d, i+step) in s
                    common = [a not in s | c.on and b not in s | c.on
                              for a, b in zip(link(c, (d, i)), link(c, (d, i+step)))]
                    assert any(common[j] and common[j-1] for j in range(7))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    c = collar()
    for fields, expected in zip(CANDIDATES, [(27, 42), (21, 51)]):
        hit, = check(c, read(fields), 5)
        assert hit[0] == [(2, i) for i in expected]
        print(hit)
    for arg in argv[1:]:
        scan(int(arg))
