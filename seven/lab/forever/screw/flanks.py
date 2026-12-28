"""Three-corner rules and the next repeat count. Requires python-sat."""

from sys import argv

from pysat.card import ITotalizer
from pysat.solvers import Solver

from four import BASE, CARRY, extend, link, read
from placement import Collar

REPS = """
13-20,28-35,44-45 47-49,86-88,115-118 303-308 801-803
13-20,28-35,44 47-49,86-88,114-117 300-306 793-795
13-20,28-35,44 47-49,86-88,114-116 299-303 785-790
13-20,28-35,44 47-49,86-88,114-116 300-304 790-795
13-20,28-35,44 47-49,86-88,114-116 300-303 787-793
13-20,28-35,44 47-49,86-88,115-117 302-306 793-798
13-20,28-35,44 47-49,86-88,115-117 303-307 798-803
13-20,28-35,44 47-49,86-88,115-117 303-306 795-801
""".strip().splitlines()


def triples(c, o):
    ring = link(c, o)
    for j in range(7):
        group = (ring * 2)[j:j+5]
        if min(q[0] for q in group) < 2:
            continue
        exterior = set()
        for k, v in enumerate(group):
            around = link(c, v)
            i = around.index(o)
            rays = (around * 2)[i+2:i+6]
            if k in (0, 4):
                adjacent = group[1 if k == 0 else 3]
                if rays[0] in link(c, adjacent):
                    rays = rays[:3]
                else:
                    assert rays[-1] in link(c, adjacent)
                    rays = rays[1:]
            exterior.update(rays)
        assert len(exterior) == 14
        yield group[1:4], exterior


def two(c, support, centers):
    hits = []
    for i in centers:
        choices = [(g, x) for g, x in triples(c, (2, i)) if all(t[0] == 3 for t in g)]
        (g, x), = choices
        assert set(g) <= support and not x & support
        assert all(q[0] in (3, 4) and 7 <= c.projection[q] <= 51 for q in x)
        hits.append(x)
    assert not hits[0] & hits[1]


def cases():
    c = Collar("110111101", "110110110")
    for s in [BASE] + CARRY:
        two(c, s, [15, 30])
    print("Two separate triples in the short block and both entry cases.")
    expected = set()
    for line in REPS:
        s = read(line)
        assert len(s) == 37
        two(c, s, [18, 33])
        expected.add(frozenset(s))
        other = set()
        for d, size, first, offset in [(2, 45, 7, 3), (3, 117, 19, 10),
                                        (4, 306, 50, 28), (5, 801, 131, 75)]:
            other.update((d, first + (offset - i - first) % size) for k, i in s if d == k)
        two(c, other, [15, 30])
        expected.add(frozenset(other))
    assert len(expected) == 16
    return expected


def previous():
    expected = cases()
    ids, rows, order, _, c = extend("repeat", 7)
    with Solver(name="cadical195", bootstrap_with=rows) as solve:
        with ITotalizer(lits=order, ubound=37) as bound:
            solve.append_formula(bound.cnf.clauses)
            assert not solve.solve(assumptions=[-bound.rhs[36]])
            while solve.solve(assumptions=[-bound.rhs[37]]):
                model = set(solve.get_model())
                s = frozenset(q for q, i in ids.items() if i in model)
                expected.remove(s)
                solve.add_clause([-ids[q] for q in sorted(s)])
            assert not expected
    print("Exactly sixteen at 37. Each has two separate obstructions.")


def build(mode):
    repeat = mode == "repeat"
    ids, rows, order, _, c = extend(mode, 6 if repeat else 5)
    spans = {}
    for d in range(2, 9):
        a = [i for k, i in ids if d == k]
        spans[d] = min(a), len(a)

    def wrap(q):
        if not repeat or q[0] == 1:
            return q
        d, i = q
        lo, n = spans[d]
        return d, lo + (i - lo) % n

    for o in ids:
        if o[0] > (7 if repeat else 5):
            continue
        for triple, exterior in triples(c, o):
            group = list(map(wrap, triple))
            quiet = [wrap(t) for t in exterior if not repeat or t[0] <= 8]
            if any(q not in ids for q in group):
                continue
            if any(q in c.on or (q[0] > 1 and q not in ids) for q in quiet):
                continue
            rows.append([-ids[q] for q in group] + [ids[q] for q in quiet if q in ids])
    print(mode, len(rows), "clauses with flanks", flush=True)
    return ids, rows, order


def close_inner(s, c):
    # An open 35-site support with the entire interior on nine quiet.
    # Find four blocked corners on a sixth-ring center without even
    # appealing to the inactivity of ring nine in this final step.
    assert len(s) == 35
    for o in sorted(s):
        if o[0] != 6:
            continue
        around = link(c, o)
        for j in range(7):
            g = (around * 2)[j:j+4]
            if not set(g) <= s:
                continue
            x = set().union(*(set(link(c, q)) for q in g)) - {o} - set(around)
            assert len(x) == 13
            if not s & x and all(2 <= v[0] <= 8 and 7 <= c.projection[v] <= 51 for v in x):
                print("Eliminated at", o, g, flush=True)
                return
    raise AssertionError(s)


def interior():
    ids, rows, order = build("interior")
    c = Collar("110111101", "110110110", last_ring=8)
    with Solver(name="cadical195", bootstrap_with=rows) as solve:
        with ITotalizer(lits=order, ubound=37) as bound:
            solve.append_formula(bound.cnf.clauses)
            assert not solve.solve(assumptions=[-bound.rhs[34]])
            count = 0
            while solve.solve(assumptions=[-bound.rhs[35]]):
                model = set(solve.get_model())
                s = sorted(q for q, i in ids.items() if i in model)
                close_inner(set(s), c)
                count += 1
                solve.add_clause([-ids[q] for q in s])
            assert count == 8
            print("Eight interior supports at 35. All fail.")


def frontier(mode, start, stop, budget):
    ids, rows, order = build(mode)
    with Solver(name="cadical195", bootstrap_with=rows) as solve:
        with ITotalizer(lits=order, ubound=budget) as bound:
            solve.append_formula(bound.cnf.clauses)
            for n in range(start, stop + 1):
                if solve.solve(assumptions=[-bound.rhs[n]]):
                    model = set(solve.get_model())
                    print("First hit in this range", sorted(q for q, i in ids.items() if i in model))
                    return
                print("Rejected through", n, flush=True)


def retain(budget):
    """Reject a proposed total when all 37 sites of any one case are retained."""
    ids, rows, order = build("repeat")
    c = Collar("110111101", "110110110")
    with Solver(name="cadical195", bootstrap_with=rows) as solve:
        with ITotalizer(lits=order, ubound=budget) as bound:
            solve.append_formula(bound.cnf.clauses)
            for j, s in enumerate(sorted(cases(), key=sorted), 1):
                centers = (18, 33) if (2, 44) in s else (15, 30)
                regions = []
                for i in centers:
                    quiet, = [x for g, x in triples(c, (2, i)) if all(v[0] == 3 for v in g)]
                    region = set(quiet)
                    for v in quiet:
                        assert len(set(link(c, v)) & s) <= 2
                        region.update(link(c, v))
                    assert all(v in ids for v in region)
                    regions.append(region)
                assert not regions[0] & regions[1]
                forced = [ids[q] for q in sorted(s)]
                if solve.solve(assumptions=forced + [-bound.rhs[budget]]):
                    model = set(solve.get_model())
                    print("Added sites", sorted(q for q, i in ids.items() if i in model and q not in s))
                    return
                print(j, "of 16 rejected with total through", budget, flush=True)


def expanded():
    """Check both examples against all clauses, then combine quiet arcs on revisits."""
    ids, rows, _ = build("repeat")
    support = [
        ("13-21,28-36,44-45 47-54,86-93,114-117 300-307 793-795,798-803", 57, [2, 7]),
        ("13-21,28-36,44 47-54,86-93,114-116 299-303 785-793 2062-2068", 59, [3, 5]),
    ]
    c = Collar("110111101", "110110110", last_ring=7)
    steps = {2: 15, 3: 39, 4: 102, 5: 267, 6: 699}
    for fields, n, starts in support:
        chosen = read(fields)
        assert len(chosen) == n
        assert all(read(REPS[i-1]) < chosen for i in starts)
        model = {ids[v] for v in chosen}
        assert all(any((abs(i) in model) == (i > 0) for i in row) for row in rows)
        on = chosen | c.on
        for d, i in chosen:
            v = d, i
            assert all(t[0] == 1 or t in ids for t in link(c, v))
            a = {j for j, t in enumerate(link(c, v)) if t not in on}
            for k in (1, 2):
                u = d, i + k * steps[d]
                if u not in chosen:
                    continue
                b = {j for j, t in enumerate(link(c, u)) if t not in on}
                if any((j+1) % 7 in a & b for j in a & b):
                    assert not any(all((j+r) % 7 in a | b for r in range(5)) for j in range(7))
        print(n, "sites pass the listed tests, containing", starts)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    for test in argv[1:] or ["previous"]:
        {"previous": previous, "cases": cases,
         "open": lambda: frontier("open", 33, 33, 33),
         "expanded": expanded, "interior": interior, "retain": lambda: retain(48),
         "repeat": lambda: frontier("repeat", 38, 40, 40)}[test]()
