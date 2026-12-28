"""One-sided tests for oneflank.md. Requires python-sat and assertions."""
from sys import argv

from pysat.card import ITotalizer
from pysat.solvers import Solver

from flanks import Collar, build, link, read

OLD = [
    "13-21,28-36,44-45 47-54,86-93,114-117 300-307 793-795,798-803",
    "13-21,28-36,44 47-54,86-93,114-116 299-303 785-793 2062-2068",
]
MINIMA = [
    "13-30,33-45 65-75,104-114",
    "7-15,18-35,48-51 19-23,52-62,130-135",
]
RIM = [(1, i) for i in range(3, 21)]


def collar():
    c = Collar("110111101", "110110110", last_ring=8)
    # E_i touches V_i. W_i touches V_i and V_{i+2}.
    for i in range(len(c.rim)):
        c.parents[1, i] = [(0, i-i%2)] + ([(0, i+1)] if i%2 else [])
    return c


def fans(c, o):
    ring = link(c, o)
    for j in range(7):
        g = (ring*2)[j:j+7]
        if min(q[0] for q in g[1:4]) < 2:
            continue
        assert min(q[0] for q in g[:5]) >= 1
        sets = []
        for v in g[:5]:
            around = link(c, v)
            i = around.index(o)
            exterior = (around*2)[i+2:i+6]
            assert set(exterior) == set(around) - set(ring) - {o}
            sets.append(exterior)
        x = set().union(*sets[1:4])
        assert len(x) == 10
        sides = []
        for k in (0, 4):
            r = sets[k]
            assert (r[0] in x) != (r[-1] in x)
            sides.append(set(r[:3] if r[0] in x else r[1:]))
        assert len(x | sides[0] | sides[1]) == 14
        assert all(len(x | side) == 12 for side in sides)
        yield g, x, sides


def witnesses():
    c = collar()
    for s in map(read, OLD):
        used = set()
        for i in (20, 35):
            o = 2, i
            (g, x, sides), = [t for t in fans(c, o) if t[0][0][0] == 1 and t[0][1] == (2, i+1)]
            full = x | sides[0] | sides[1]
            assert set(g[1:4]) <= s and not full & (s | c.on | used)
            assert all(v[0] == 1 or 7 <= c.projection[v] <= 51 for v in full)
            used.update(full)
            print(len(s), o, g[:5], sorted(full))
        for i in (50, 89):
            j = 130 if i == 50 else 232
            run = {(4, k) for k in range(j, j+7)}
            (g, x, sides), = [t for t in fans(c, (3, i)) if set(t[0][1:4]) ==
                              {(4, k) for k in range(j, j+3)}]
            side = sides[0] if g[0] == (4, j+3) else sides[1]
            assert all(v[0] == 5 for v in side) and not (x | side) & (s | run)
    print("Both failures and both seven-site attempts checked.")


def formula(mode="repeat", extra=False):
    ids, rows, order = build(mode)
    c = collar()
    spans = {}
    for d in range(2, 9):
        a = [i for k, i in ids if k == d]
        spans[d] = min(a), len(a)

    def wrap(q):
        d, i = q
        if mode != "repeat" or d < 2:
            return q
        low, n = spans[d]
        return d, low+(i-low)%n

    def add(g, quiet):
        a = [wrap(v) for v in g[1:4]]
        b = [wrap(v) for v in sorted(quiet) if mode != "repeat" or v[0] <= 8]
        if any(d == 0 or (d, i) in c.on or (d > 1 and (d, i) not in ids) for d, i in a+b):
            return
        rows.append([-ids[v] for v in a] + [ids[v] for v in b if v in ids])

    # First extend the existing two-sided test to include first-rim flanks.
    for o in [(2, i) for i in range(7, 52)] + RIM:
        for g, x, sides in fans(c, o):
            if min(v[0] for v in g[:5]) == 1:
                add(g, x | sides[0] | sides[1])
    assert len(rows) == (465028 if mode == "repeat" else 395354)

    for o in ids:
        if o[0] <= (7 if mode == "repeat" else 6):
            for g, x, sides in fans(c, o):
                for side in sides:
                    add(g, x | side)
    assert len(rows) == (587816 if mode == "repeat" else 441030)
    if extra:
        assert mode == "repeat"
        for o in RIM:
            for g, x, sides in fans(c, o):
                for side in sides:
                    add(g, x | side)
        for o in [q for q in ids if q[0] <= 5] + RIM:
            for g, x, _ in fans(c, o):
                for u in g[-2:]:
                    add(g, x | {u})
        assert len(rows) == 604542
    print(len(ids), "sites,", len(rows), "clauses", flush=True)
    return ids, rows, order


def floor():
    ids, rows, order = formula()
    with Solver(name="cadical195", bootstrap_with=rows) as solve, ITotalizer(lits=order, ubound=55) as b:
        solve.append_formula(b.cnf.clauses)
        assert not solve.solve(assumptions=[-b.rhs[41]])
        print("Rejected through 41.")


def retain():
    ids, rows, order = formula()
    with Solver(name="cadical195", bootstrap_with=rows) as solve, ITotalizer(lits=order, ubound=80) as b:
        solve.append_formula(b.cnf.clauses)
        for s in map(read, OLD):
            forced = [ids[q] for q in sorted(s)]
            for n in range(len(s)+14, 81):
                assert not solve.solve(assumptions=forced+[-b.rhs[n]])
                print(len(s), "kept, rejected through", n, flush=True)


def confined(last, stop=53, scan=False):
    ids, rows, order = formula(extra=True)
    out = {i for q, i in ids.items() if q[0] > last}
    order = [i for i in order if i not in out]
    rows = [[i for i in r if i not in out] for r in rows if not any(-i in out for i in r)]
    ids = {q: i for q, i in ids.items() if i not in out}
    print("Confined through", last, len(ids), "sites,", len(rows), "clauses", flush=True)
    expected = {frozenset(read(s)) for s in MINIMA}
    for s in expected:
        model = {ids[q] for q in s}
        assert all(any((abs(v) in model) == (v > 0) for v in r) for r in rows)
    with Solver(name="cadical195", bootstrap_with=rows) as solve, ITotalizer(lits=order, ubound=55) as b:
        solve.append_formula(b.cnf.clauses)
        for n in range(41, min(53, stop+1)):
            if solve.solve(assumptions=[-b.rhs[n]]):
                model = set(solve.get_model())
                selected = sorted(q for q, i in ids.items() if i in model)
                if not scan:
                    raise AssertionError(selected)
                print("First hit", n, selected)
                return
            print("Rejected through", n, flush=True)
        if stop < 53:
            return
        while solve.solve(assumptions=[-b.rhs[53]]):
            model = set(solve.get_model())
            selected = sorted(q for q, i in ids.items() if i in model)
            print("Hit", selected, flush=True)
            if not scan or frozenset(selected) in expected:
                expected.remove(frozenset(selected))
            solve.add_clause([-ids[q] for q in selected])
    assert not expected
    print("Search finished at 53." if scan else "Exactly the two displayed supports at 53.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    for test in argv[1:] or ["witnesses"]:
        {"witnesses": witnesses, "floor": floor, "retain": retain, "six": lambda: confined(6),
         "seven": lambda: confined(7), "eight": lambda: confined(8, 45),
         "scan": lambda: confined(8, scan=True)}[test]()
