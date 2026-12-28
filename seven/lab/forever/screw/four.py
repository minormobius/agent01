"""Count for four.md. Python 3 with python-sat, assertions and the wheel replays."""

from sys import argv

from pysat.card import ITotalizer
from pysat.solvers import Solver

from wheel import examples, formula, link, satisfied


def extend(mode, depth):
    ids, rows, order, _, c = formula(mode)
    spans = {}
    for d in range(2, 9):
        sites = [i for k, i in ids if d == k]
        spans[d] = min(sites), len(sites)

    def wrap(q):
        d, i = q
        if mode != "repeat" or d == 1:
            return q
        lo, n = spans[d]
        return d, lo + (i - lo) % n

    before = len(rows)
    for o in ids:
        if o[0] > depth:
            continue
        ring = link(c, o)
        for i in range(7):
            four = (ring * 2)[i:i+4]
            if min(v[0] for v in four) < 2:
                continue
            outside = set()
            for v in four:
                outside.update(set(link(c, v)) - set(ring) - {o})
            assert len(outside) == 13
            group = list(map(wrap, four))
            quiet = [wrap(q) for q in outside if mode != "repeat" or q[0] <= 8]
            if any(v not in ids for v in group):
                continue
            if any(q in c.on or (q[0] > 1 and q not in ids) for q in quiet):
                continue
            rows.append([-ids[q] for q in group] + [ids[q] for q in quiet if q in ids])
    print(mode, len(ids), "sites,", len(rows), "clauses", flush=True)
    return ids, rows, order, before, c


def read(line):
    result = set()
    for d, field in enumerate(line.split(), 2):
        for part in field.split(","):
            ends = list(map(int, part.split("-")))
            result.update((d, i) for i in range(ends[0], ends[-1] + 1))
    return result


BASE = read("13-20,28-35,48-51 39-41,78-80,130-135")
ENTRY = [(2, 7), (3, 19)]
CARRY = [BASE | {(3, 19), v} for v in [(2, 7), (4, 50)]]


def short():
    from wheel_check import COVER

    ids, rows, _, before, c = extend("interior", 5)
    assert len(COVER) == 12 and read(COVER[0]) == BASE and len(BASE) == 32
    for j, line in enumerate(COVER):
        s = read(line)
        chosen = {ids[q] for q in s}
        failed = [set(v for v in row if v > 0)
                  for row in rows[before:] if not satisfied(row, chosen)]
        if j == 0:
            assert not failed
        elif len(s) == 33:
            assert failed
        else:
            assert len(s) == 32 and failed and not set.intersection(*failed)
    for core in [BASE] + CARRY:
        v = 3, 135
        on = core | c.on
        known = set(link(c, v)) & on
        assert known == {(2, 51), (3, 134)}
        extra = {(4, i) for i in (353, 354, 355)}
        across = {(2, 52), (3, 136)}
        assert set(link(c, v)) == known | extra | across
        for q in extra:
            allowed = [x for x in link(c, q) if x in on or (x not in ids and x not in across)]
            assert len(allowed) <= 2
    print("Only the first cover member can occur below 34. All three cores require an exit.")


def entry(carry):
    ids, rows, order, _, _ = extend("interior" if carry else "open", 5)
    rows.append([ids[v] for v in ENTRY])
    budget = 35 if carry else 33
    expected = list(CARRY) if carry else []
    with Solver(name="cadical195", bootstrap_with=rows) as solver:
        with ITotalizer(lits=order, ubound=budget) as bound:
            solver.append_formula(bound.cnf.clauses)
            solver.add_clause([-bound.rhs[budget]])
            while solver.solve():
                model = set(solver.get_model())
                selected = {q for q, i in ids.items() if i in model}
                core = next(s for s in expected if s <= selected)
                expected.remove(core)
                solver.add_clause([-ids[q] for q in sorted(core)])
    assert not expected
    print("Every entry costs at least 34." if not carry else
          "An entry costing at most 35 contains one of the two stated supports.")


def former():
    ids, rows, _, before, c = extend("repeat", 6)
    site = {v: q for q, v in ids.items()}
    seen = set()
    for j, s in enumerate(examples(ids, c)):
        assert s not in seen
        seen.add(s)
        model = {ids[q] for q in s}
        row = next(r for r in rows[before:] if not satisfied(r, model))
        four = [site[-i] for i in row if i < 0]
        center, = set.intersection(*(set(link(c, q)) for q in four))
        name = f"W{j//2+1:02}" + ("R" if j % 2 else "")
        print(name, [center] + four)
    assert len(seen) == 36
    print("All former repeat supports fail.")



def tail(c, s):
    """Locate a contradiction at the median of the three ring-seven sites."""
    o = sorted(q for q in s if q[0] == 7)[1]
    around = link(c, o)
    for j in range(7):
        group = (around * 2)[j:j+4]
        if not set(group) <= s:
            continue
        quiet = set().union(*(set(link(c, q)) for q in group)) - set(around) - {o}
        assert len(quiet) == 13
        if not quiet & s:
            # None of the exterior sites through eight wrap the block.
            assert all(v[0] == 9 or 7 <= c.projection[v] <= 51 for v in quiet)
            return [o] + group
    raise AssertionError(s)


def report(c, solutions):
    from collections import Counter
    from itertools import groupby

    def ranges(values):
        parts = []
        for _, g in groupby(enumerate(sorted(values)), key=lambda pair: pair[1] - pair[0]):
            a = [i for _, i in g]
            parts.append(str(a[0]) if len(a) == 1 else f"{a[0]}-{a[-1]}")
        return ",".join(parts)

    mirrors = {}
    first, last, offset = 7, 52, 0
    for d in range(2, 9):
        if d > 2:
            first = c.children[d-1, first][0][1] + 1
            last = c.children[d-1, last][0][1] + 1
        offset = c.children[d-1, offset][-1][1]
        for i in range(first, last):
            mirrors[d, i] = d, first + (offset - i - first) % (last - first)

    assert len(solutions) == 90
    counts = Counter()
    key = 0
    for s in sorted(solutions, key=sorted):
        assert len(s) == 36
        opposite = frozenset(mirrors[v] for v in s)
        assert opposite in solutions and opposite != s
        groups = [[i for k, i in s if k == d] for d in range(2, 9)]
        counts[tuple(map(len, groups))] += 1
        obstruction = tail(c, s)
        if sorted(s) < sorted(opposite):
            key += 1
            print(f"T{key:02}", " ".join(map(ranges, groups)), obstruction)
    assert key == 45
    print("All 90 fail on ring seven.", counts)


def repeat():
    # Stop the four-corner tests at ring six, then test ring seven
    # directly on every survivor. No constraints on periodic speeds.
    ids, rows, order, _, c = extend("repeat", 6)
    solutions = set()
    with Solver(name="cadical195", bootstrap_with=rows) as solver:
        with ITotalizer(lits=order, ubound=40) as bound:
            solver.append_formula(bound.cnf.clauses)
            for n in range(32, 36):
                assert not solver.solve(assumptions=[-bound.rhs[n]])
                print("No repeat through", n, flush=True)
            while solver.solve(assumptions=[-bound.rhs[36]]):
                model = set(solver.get_model())
                selected = sorted(q for q, i in ids.items() if i in model)
                solutions.add(frozenset(selected))
                solver.add_clause([-ids[q] for q in selected])
    report(c, solutions)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    for test in argv[1:] or ["short", "former", "entry", "carry", "repeat"]:
        {"repeat": repeat, "short": short, "former": former, "entry": lambda: entry(False),
         "carry": lambda: entry(True)}[test]()
