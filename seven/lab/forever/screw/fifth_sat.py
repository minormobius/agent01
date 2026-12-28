"""Optional global budget cross-check for fifth.md. Requires python-sat."""

from pysat.card import ITotalizer
from pysat.solvers import Solver

from nine_sat import build
from placement import Collar

# One solution of the relaxed eight-ring problem. No velocities attached.
EXAMPLE = {
    2: [12, 13, 14, 23, 24, 25, 26, 37, 50, 51],
    3: [34, 35, 36, 65, 66, 67, 99, 135],
    4: [261], 5: [684], 6: [1793], 7: [4696], 8: [12295],
}


def formula(*, faces=False, cyclic=False):
    ids, rows, order = build(faces=faces, cyclic=cyclic)
    c = Collar('110111101', '110110110')
    for i, step, target in [(13, 1, (43, 44)), (28, 1, (43, 44)),
                            (20, -1, (49, 50)), (35, -1, (49, 50))]:
        x, y = (2, i), (2, i + step)
        choices = ([(2, i - step * j) for j in (1, 2, 3)] +
                   c.children[x] + c.children[y] + [(2, j) for j in target])
        rows.append([-ids[x], -ids[y]] + [ids[q] for q in choices])
    return ids, rows, order


def check():
    ids, rows, order = formula()
    example = {ids[d, i] for d, indices in EXAMPLE.items() for i in indices}
    assert len(example) == 23
    with Solver(name='cadical195', bootstrap_with=rows) as solve:
        assert solve.solve(assumptions=[v if v in example else -v for v in ids.values()])
        print(len(ids), 'sites,', len(rows), 'clauses. The relaxed example passes.')
        with ITotalizer(lits=order, ubound=22) as bound:
            solve.add_clause([-bound.rhs[22]])
            solve.append_formula(bound.cnf.clauses)
            assert solve.solve() is False
        print('No support of at most 22 sites.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    check()
