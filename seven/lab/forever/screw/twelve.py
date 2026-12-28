"""Open block check of twelve.md. Requires python-sat with assertions."""
from pysat.card import ITotalizer
from pysat.solvers import Solver

from oneflank import collar, fans, formula


def obstruction(c, ids, active):
    for o in sorted(active):
        if o[0] != 7:
            continue
        for g, x, sides in fans(c, o):
            if not set(g[1:4]) <= active:
                continue
            for side in sides:
                wanted = x | side
                if not wanted & active and all(
                    v in ids or v[0] == 9 and 8 <= c.projection[v] <= 50 for v in wanted
                ):
                    return o[1], g[1:4], sorted(wanted)
    raise AssertionError(active)


def main():
    ids, rows, order = formula("interior")
    c = collar()
    centers = {5437, 5440, 5442, 5445, 5448, 5450, 5453}
    with Solver(name="cadical195", bootstrap_with=rows) as solve, ITotalizer(lits=order, ubound=39) as b:
        solve.append_formula(b.cnf.clauses)
        while solve.solve(assumptions=[-b.rhs[36]]):
            model = set(solve.get_model())
            active = {q for q, i in ids.items() if i in model}
            assert len(active) == 36
            j, triple, quiet = obstruction(c, ids, active)
            print("Center", j, "triple", triple, "quiet", quiet, flush=True)
            centers.remove(j)
            solve.add_clause([-ids[q] for q in sorted(active)])
    assert not centers
    print("All seven fail. No open budget through 36 under interior inactivity.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    main()
