"""Repeated-star conflicts and bounded search for twopins.md."""
from sys import argv

from pysat.card import ITotalizer
from pysat.solvers import Solver

from oneflank import MINIMA, RIM, collar, formula, link, read


def tests(c, centers, starts, spans):
    for o in centers:
        d, i = o
        r = link(c, o)
        step = spans[d]//3
        for j in range(7):
            g = (r*2)[j:j+4]
            pins = g[1:3]
            if any(v[0] < 2 for v in pins):
                continue
            x = set().union(*(set(link(c, v)) for v in pins)) - set(r) - {o}
            assert len(x) == 7
            for k in (0, 1, 2):
                p = d, starts[d]+(i+k*step-starts[d])%spans[d]
                u = (link(c, p)*2)[j:j+4]
                for a in (0, 1):
                    yield o, g, p, u[a:a+3], x


def witnesses():
    c = collar()
    for fields, expected in zip(MINIMA, [{(6, 18), (13, 19)}, {(5, 17), (12, 18)}]):
        s = read(fields) | c.on
        found = set()
        for o, g, p, u, x in tests(c, RIM, {1: 3}, {1: 18}):
            if any(v not in s for v in g[1:3]+[p]):
                continue
            if any(v in s or v[0] == 0 for v in x | set(u)):
                continue
            assert all(v[0] == 1 or 7 <= c.projection[v] <= 51 for v in x | set(g) | set(u))
            print(o, g, p, u, sorted(x))
            found.add((o[1], p[1]))
        assert found == expected


def build(last):
    assert 5 <= last <= 8
    ids, rows, order = formula(extra=True)
    c = collar()
    starts, spans = {1: 3}, {1: 18}
    for d in range(2, 9):
        a = [i for k, i in ids if k == d]
        starts[d], spans[d] = min(a), len(a)
    out = {i for q, i in ids.items() if q[0] > last}
    order = [i for i in order if i not in out]
    rows = [[i for i in r if i not in out] for r in rows if not any(-i in out for i in r)]
    ids = {q: i for q, i in ids.items() if i not in out}

    def wrap(v):
        d, i = v
        if d <= 1:
            return v
        return d, starts[d]+(i-starts[d])%spans[d]

    centers = RIM + [q for q in ids if q[0] <= 4]
    for _, g, p, u, x in tests(c, centers, starts, spans):
        a = [wrap(v) for v in g[1:3]+[p]]
        b = [wrap(v) for v in sorted(x | set(u)) if v[0] <= last]
        if any(v[0] == 1 and v not in c.on for v in a):
            continue
        if any(v[0] == 0 or v in c.on for v in b) or set(a) & set(b):
            continue
        rows.append([-ids[v] for v in a if v[0] > 1]+[ids[v] for v in b if v[0] > 1])
    print(len(ids), "sites,", len(rows), "clauses with two pins", flush=True)
    return ids, rows, order


CANDIDATES = [
    "13-48 60-67,99-106,112-119 298-308",
    "7-35,45-51 21-28,60-67,125-132 332-342",
]


def conflicts(c, s, last):
    """Same direction at two active visits. Include quiet slots from either visit."""
    starts = {1: 3}
    spans = {1: 18}
    for d in range(2, last+1):
        starts[d] = 7 if d == 2 else c.children[d-1, starts[d-1]][0][1]+1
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
            if any((l+1)%7 in a & b for l in a & b) and any(
                all((l+t)%7 in a | b for t in range(5)) for l in range(7)
            ):
                quiet = {v for visit in visits for v in visit if v not in on and 2 <= v[0] <= last}
                yield [(d, i), (d, j)], sorted(quiet)


def scan(last):
    ids, rows, order = build(last)
    c = collar()
    for fields in CANDIDATES:
        s = read(fields)
        assert len(s) == 71 and not list(conflicts(c, s, last))
        active = {ids[q] for q in s}
        assert all(any((abs(v) in active) == (v > 0) for v in row) for row in rows)
    with Solver(name="cadical195", bootstrap_with=rows) as solve, ITotalizer(lits=order, ubound=71) as b:
        solve.append_formula(b.cnf.clauses)
        for n in range(53, 72):
            count = 0
            while solve.solve(assumptions=[-b.rhs[n]]):
                model = set(solve.get_model())
                selected = sorted(q for q, v in ids.items() if v in model)
                bad = list(conflicts(c, set(selected), last))
                if bad:
                    for pair, quiet in bad:
                        solve.add_clause([-ids[q] for q in pair]+[ids[q] for q in quiet])
                    continue
                print(n, selected, flush=True)
                count += 1
                solve.add_clause([-ids[q] for q in selected])
                if count >= 50:
                    print("Stopped at fifty examples.")
                    return
            print(n, "count", count, flush=True)
            if count:
                return


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    witnesses()
    for arg in argv[1:]:
        scan(int(arg))
