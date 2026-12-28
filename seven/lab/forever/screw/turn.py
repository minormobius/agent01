"""Block exhaustion and cyclic examples for turn.md. Requires python-sat."""

from itertools import product

from pysat.card import ITotalizer
from pysat.solvers import Solver

from odd_sat import CLOSED, block
from placement import Collar


def build(cyclic=False):
    ids, rows, order = block(cyclic)
    c = Collar("110111101", "110110110")

    def add(active, alternatives):
        # Bare indices are on ring two. A pair denotes (depth, index).
        def var(i):
            return ids[(2, i) if isinstance(i, int) else i]

        rows.append([-var(i) for i in active] + [var(i) for i in alternatives])

    for x, d, j in [(13, 1, 44), (28, 1, 44), (20, -1, 49), (35, -1, 49)]:
        p, q, r = x, x + d, x + 2 * d
        preceding = [x - d * k for k in (1, 2, 3)]
        pair = c.children[2, p] + c.children[2, q]
        # The middle child must be active on the second visit.
        add([p, q], preceding + [j] + pair)
        # Neither extreme child of that middle site can stay quiet
        # when both lateral neighbors stay quiet and all three arcs hold.
        for e in (0, -1):
            add(
                [p, q, r, j],
                preceding + [r + d, j - 1, j + 1, c.children[2, j][e]] + pair + c.children[2, r],
            )

    for i, step, j in [(23, 1, 38), (25, -1, 10), (10, -1, 25), (38, 1, 23)]:
        preceding = [i - k * step for k in (1, 2, 3)]
        for z in (i, j):
            children = c.children[2, z]
            assert len(children) == 3
            add([], preceding + [z])
            near = children[1:] if step == 1 else children[:-1]
            add([], preceding + [z + step] + near)

    for step in (-1, 1):
        far = list(range(43, 46) if step < 0 else range(48, 51))
        ends = [20, 35] if step < 0 else [13, 28]
        centers = ends + ([50] if step < 0 else [43])
        for x in ends:
            triple = [x + j * step for j in (0, 1, 2)]
            kids = [q for i in triple for q in c.children[2, i]]
            for t, z in product(ends, centers):
                # Mode -11. The end and the middle of the rim may each
                # supply their required quiet arc on a different visit.
                add(
                    triple,
                    far
                    + kids
                    + [x - step, x + 3 * step]  # T and S quiet on this visit
                    + [t - step * j for j in (1, 2, 3)]
                    + [z + step * j for j in (3, 4, 5)],
                )
            for z, k in product(centers, ends):
                # Mode -9 on repeated positions, without identifying speeds.
                add([], far + [z + step * j for j in (2, 3, 4, 5)] + triple + [k])

    for i, step, j in [(23, 1, 38), (25, -1, 10), (10, -1, 25), (38, 1, 23)]:
        add([i], [j - step, j] + c.children[2, i])
    return ids, rows, order


def patterns():
    # Starts of the consecutive groups of three and four in the table.
    def sites(roots, threes, fours):
        result = {(2, j) for j in roots}
        for d, starts in [(3, threes), (4, fours)]:
            result.update((d, j + k) for j in starts for k in range(d))
        assert len(result) == 30
        return frozenset(result)

    for i, j in product((0, 1), repeat=2):
        yield f"A{i}{j}", sites(
            [13, 14, 15, 18, 19, 20, 28, 29, 30, 33, 34, 35, 44, 45, 48, 49],
            [114 + i, 127 + j],
            [300 + 3 * i, 334 + 3 * j],
        )
    for i in (0, 1):
        yield f"B{i}", sites(
            [12, 13, 14, 18, 19, 20, 27, 28, 29, 33, 34, 35, 45, 46, 47, 48, 49],
            [34, 73, 127 + i],
            [334 + 3 * i],
        )
        yield f"C{i}", sites(
            [13, 14, 15, 19, 20, 21, 28, 29, 30, 34, 35, 36, 44, 45, 46, 47, 48],
            [52, 91, 114 + i],
            [300 + 3 * i],
        )
        runs = list(range(13, 21)) + list(range(28, 36))
        yield f"D{i}", sites(runs + [44], [47, 86, 114 + i], [300 + 3 * i])
        yield f"E{i}", sites(runs + [49], [39, 78, 127 + i], [334 + 3 * i])
    yield "F", frozenset(
        [(2, j) for j in (12, 13, 14, 19, 20, 21, 27, 28, 29, 34, 35, 36, 50, 51)]
        + [(3, j) for j in (34, 35, 36, 52, 53, 54, 73, 74, 75, 91, 92, 93, 132, 133, 134, 135)]
    )


def passes(ids, rows, support):
    chosen = {ids[q] for q in support}
    return all(any((abs(v) in chosen) == (v > 0) for v in row) for row in rows)


def check():
    ids, rows, order = build()
    print(len(ids), "sites and", len(rows), "clauses with the exterior free.")
    expected = {x for _, x in patterns()}
    assert len(expected) == 13 and all(len(x) == 30 for x in expected)
    with Solver(name="cadical195", bootstrap_with=rows) as solve:
        with ITotalizer(lits=order, ubound=30) as bound:
            solve.append_formula(bound.cnf.clauses)
            assert not solve.solve(assumptions=[-bound.rhs[29]])
            print("Every support has at least 30 sites.")
            while solve.solve(assumptions=[-bound.rhs[30]]):
                live = set(solve.get_model())
                result = frozenset(q for q, i in ids.items() if i in live)
                assert result in expected
                expected.remove(result)
                solve.add_clause([-ids[q] for q in result])
            assert not expected
    print("Exactly thirteen supports pass at 30. The bound is 43/52.")
    ids, rows, _ = build(cyclic=True)
    assert not passes(ids, rows, {(d, i) for d, seq in CLOSED.items() for i in seq})
    for name, support in patterns():
        assert passes(ids, rows, support) == (name != "F")
    print(len(rows), "cyclic clauses. All twelve A–E variants pass. F fails.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
