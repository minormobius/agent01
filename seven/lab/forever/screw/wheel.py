"""Discrete replay for wheel.md. Python 3, with python-sat and assertions."""

from itertools import product
from sys import argv

from pysat.card import ITotalizer
from pysat.solvers import Solver

from placement import Collar
from turn import build, patterns

# One per reversal pair. Each field is one ring starting at ring two.
REPS = """
13-15,18-20,28-30,33-35,44-46 49-52,88-91,115-119 303-308
12-15,18-20,28-30,33-35,47-49 34-36,75-78,125-129 332-337
13-16,18-20,28-30,33-35,47-49 39-41,75-78,125-129 332-337
13-15,17-20,28-30,33-35,44-46 47-49,88-91,115-119 303-308
13-15,18-21,28-30,33-35,44-46 52-54,88-91,115-119 303-308
13-20,28-35,44 47-49,86-88,114-116 300-303 787-790
13-20,28-35,44 47-49,86-88,114-116 300-303 790-793
13-20,28-35,44 47-49,86-88,115-117 303-306 795-798
13-20,28-35,44 47-49,86-88,115-117 303-306 798-801
13-20,28-35,44 47-49,86-88,114-116 299-303 785-787
13-20,28-35,44 47-49,86-88,114-116 300-304 793-795
13-20,28-35,44 47-49,86-88,115-117 302-306 793-795
13-20,28-35,44 47-49,86-88,115-117 303-307 801-803
13-20,28-35,44 47-49,86-88,114-117 300-306
12-15,18-20,27-30,33-35,47-49 34-36,73-75,125-129 332-337
13-16,18-20,28-31,33-35,47-49 39-41,78-80,125-129 332-337
13-20,28-35,44-45 47-49,86-88,115-118 303-308
7-10,18-20,23-25,33-35,45-51 23-26,62-65,130-135
""".strip().splitlines()


def examples(ids, c):
    spans = {d: sorted(i for k, i in ids if k == d) for d in range(2, 6)}
    offset = 0
    mirror = {}
    for d, sites in spans.items():
        offset = c.children[d - 1, offset][-1][1]
        n = len(sites)
        assert sites == list(range(sites[0], sites[0] + n))
        for i in sites:
            mirror[d, i] = d, sites[0] + (offset - i - sites[0]) % n
    for row in REPS:
        chosen = set()
        for d, groups in enumerate(row.split(), 2):
            for group in groups.split(","):
                ends = list(map(int, group.split("-")))
                chosen.update((d, i) for i in range(ends[0], ends[-1] + 1))
        assert len(chosen) == 34
        yield frozenset(chosen)
        yield frozenset(mirror[q] for q in chosen)


def link(c, q):
    d, i = q
    return c.parents[q] + [(d, i+1)] + c.children[q][::-1] + [(d, i-1)]


def wheels(c, v):
    a = link(c, v)
    for j in range(7):
        five = (a * 2)[j:j+5]
        if any(q[0] < 2 for q in five):
            continue
        outside = set()
        for q in five:
            rays = set(link(c, q)) - set(a) - {v}
            assert len(rays) == 4
            outside.update(rays)
        assert len(outside) == 16
        yield five, outside


def diamonds(c, v):
    a = set(link(c, v))
    for p in sorted(a):
        if v > p or p[0] < 2:
            continue
        b = set(link(c, p))
        ends = sorted(a & b)
        if min(q[0] for q in ends) < 2:
            continue
        core = [v, p] + ends
        quiet = (a | b) - set(core)
        slots = [set(link(c, q)) - a - b for q in ends]
        assert len(ends) == 2 and len(quiet) == 8
        assert all(len(s) == 3 for s in slots)
        for x, y in product(*slots):
            yield core, quiet | (slots[0] - {x}) | (slots[1] - {y})


def formula(mode):
    repeat = mode == "repeat"
    ids, rows, order = build(cyclic=repeat)
    c = Collar("110111101", "110110110", last_ring=8)
    spans = {}
    for d in range(2, 9):
        seq = sorted(i for k, i in ids if k == d)
        spans[d] = seq[0], len(seq)

    def wrap(q):
        d, i = q
        if d == 1:
            return q
        lo, n = spans[d]
        return d, lo + (i-lo) % n

    def add(active, choices):
        if repeat:
            active = list(map(wrap, active))
            choices = list(map(wrap, choices))
        if any(q not in ids for q in active):
            return
        if any(q in c.on or (q[0] > 1 and q not in ids) for q in choices):
            return
        rows.append([-ids[q] for q in active] + [ids[q] for q in choices if q in ids])

    previous = len(rows)
    for v in ids:
        if v[0] <= (6 if mode in ("repeat", "chains") else 5 if mode == "interior" else 4):
            for group, outside in wheels(c, v):
                add(group, outside)
        if mode == "interior" and v[0] == 8:
            # Apply the existing two star tests with only the *interior*
            # children on ring nine known inactive. Keep both edges free.
            if all(8 <= c.projection[q] <= 50 for q in c.children[v]):
                seq = link(c, v) * 2
                for j in range(7):
                    for steps in ((0, 1, 2, 3, 4), (1, 3, 5, 6)):
                        add([v], [seq[j+k] for k in steps if seq[j+k][0] != 9])
    if mode == "open":
        for _, support in patterns():
            chosen = {ids[q] for q in support}
            assert any(not satisfied(row, chosen) for row in rows[previous:])
        print("All thirteen former minima fail the five-corner test.")
    before_diamonds = len(rows)
    for v in ids:
        if v[0] <= (5 if mode == "interior" else 4):
            for core, outer in diamonds(c, v):
                add(core, outer)
    return ids, rows, order, before_diamonds, c


def satisfied(row, chosen):
    return any((abs(v) in chosen) == (v > 0) for v in row)


def check_join(c, support):
    # Find an active site with only two active neighbors inside.
    # Its only possible help must be in the first two columns of
    # the next block. That helper must itself have a third neighbor.
    for v in [(2, 51), (3, 135)]:
        if v not in support:
            continue
        around = link(c, v)
        if len((support | c.on).intersection(around)) > 2:
            continue
        choices = [q for q in around if q[0] > 1 and c.projection[q] > 51]
        assert choices and set(choices) <= {(2, 52), (3, 136)}
        for q in choices:
            neighbors = link(c, q)
            assert len((support | c.on).intersection(neighbors)) <= 2
            assert all(t[0] == 1 or 7 <= c.projection[t] <= 53 for t in neighbors)
        return
    raise AssertionError(support)


def replay(mode):
    ids, rows, order, cut, c = formula(mode)
    budget = {"open": 31, "interior": 33, "repeat": 34, "chains": 31}[mode]
    print(mode, len(ids), "sites,", len(rows), "clauses before budget", flush=True)
    # Enumerate repeats with just the wheel rule added, then check
    # the surviving list against the diamond rule as well.
    if mode == "repeat":
        expected = set(examples(ids, c))
        assert len(expected) == 36
        for s in expected:
            chosen = {ids[q] for q in s}
            assert all(satisfied(row, chosen) for row in rows[cut:])
        rows = rows[:cut]
    if mode == "chains":
        after = rows[cut:]
        rows = rows[:cut]
    with Solver(name="cadical195", bootstrap_with=rows) as solve:
        with ITotalizer(lits=order, ubound=budget) as count:
            solve.append_formula(count.cnf.clauses)
            if mode == "open":
                assert not solve.solve(assumptions=[-count.rhs[budget]])
                print("Open boundary rejects totals through 31.")
                return
            if mode == "interior":
                # Block a whole upward family at each step. If the hit
                # already has 32 sites, a 33-site superset may add only one.
                totals = {32: 0, 33: 0}
                while solve.solve(assumptions=[-count.rhs[budget]]):
                    model = set(solve.get_model())
                    support = {q for q, i in ids.items() if i in model}
                    n = len(support)
                    assert n in totals
                    left = [q for q in support if c.projection[q] <= 8]
                    assert len(left) <= n - 32
                    if n == 32:
                        check_join(c, support)
                    totals[n] += 1
                    solve.add_clause([-ids[q] for q in sorted(support)])
                print("Interior case covered by", totals)
                return
            assert not solve.solve(assumptions=[-count.rhs[budget - 1]])
            chains = 0
            while solve.solve(assumptions=[-count.rhs[budget]]):
                model = set(solve.get_model())
                chosen = frozenset(q for q, i in ids.items() if i in model)
                if mode == "chains":
                    assert any(not satisfied(r, model) for r in after)
                    chains += 1
                else:
                    expected.remove(chosen)
                solve.add_clause([-ids[q] for q in chosen])
            if mode == "chains":
                assert chains == 42
                print("All 42 open patterns at 31 before the diamond test fail it.")
                return
            assert not expected
            print("Exactly 36 repeats at 34, all pass the diamond rules.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    for mode in argv[1:] or ["open", "interior", "chains", "repeat"]:
        replay(mode)
