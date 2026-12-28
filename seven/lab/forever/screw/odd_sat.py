"""One whole-block SAT budget for odd.md. Optional, requires python-sat."""

from pysat.card import ITotalizer
from pysat.solvers import Solver

from fifth_sat import formula

EXAMPLE = {
    2: [11, 12, 13, 23, 24, 25, 35, 36, 37, 48, 49, 50, 51],
    3: [31, 32, 33, 34, 62, 63, 64, 65, 93, 94, 95, 96, 135],
}


CLOSED = {
    2: [12, 13, 14, 18, 19, 20, 27, 28, 29, 33, 34, 35, 49],
    3: [34, 35, 36, 73, 74, 75, 127, 128, 129],
    4: [334, 335, 336, 337],
}


def block(cyclic=False):
    ids, rows, order = formula(faces=True, cyclic=cyclic)
    for group in [(20, 21, 22, 37, 38), (26, 27, 28, 10, 11),
                  (35, 36, 37, 22, 23), (11, 12, 13, 25, 26)]:
        rows.append([ids[2, j] for j in group])
    return ids, rows, order


def check():
    ids, rows, order = block(cyclic=True)
    for example in (CLOSED, EXAMPLE):
        chosen = {ids[d, i] for d, indices in example.items() for i in indices}
        assert len(chosen) == 26
        valid = all(any((abs(v) in chosen) == (v > 0) for v in row) for row in rows)
        assert valid == (example is CLOSED)
    print(len(rows), 'cyclic clauses. The 13 + 9 + 4 pattern passes, 13 + 13 fails.')
    ids, rows, order = block()
    chosen = {ids[d, i] for d, indices in EXAMPLE.items() for i in indices}
    with Solver(name='cadical195', bootstrap_with=rows) as solve:
        assert solve.solve(assumptions=[v if v in chosen else -v for v in order])
        print(len(ids), 'sites,', len(rows), 'clauses. The relaxed example passes.')
        with ITotalizer(lits=order, ubound=25) as bound:
            solve.append_formula(bound.cnf.clauses)
            assert not solve.solve(assumptions=[-bound.rhs[25]])
        print('No support of at most 25 sites.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    check()
