"""Optional single-block check of nine.md. Requires python-sat (tested on 1.9.dev28).

No regional lower bounds. Reconstruct the graph and use a single totalizer.
The primary standard-library proof is nine.py.
"""

from pysat.card import ITotalizer
from pysat.solvers import Solver


def build(*, faces=False, cyclic=False):
    # Each star has an ordered list of children, then the next lateral,
    # the parents in reverse order and the previous lateral.
    n = 30
    family, link, parents, projection, fixed = {}, {}, {}, {}, {}
    for j in range(n):
        i = (j // 2) * 2 % 9
        fixed[1, j] = ('110110110' if j % 2 else '110111101')[i] == '1'
        parents[1, j] = [None] * (1 + j % 2)
    for d in range(1, 9):
        cursor = 0
        for k in range(n):
            v = d, k
            fam = []
            for _ in range(4 - len(parents[v])):
                child = d + 1, cursor
                parents[child] = [(d, k - 1), v] if not fam else [v]
                projection[child] = (cursor if d == 1 else
                                     min(projection.get(p, -1) for p in parents[child]))
                fam.append(child)
                cursor += 1
            family[v] = fam + [(d + 1, cursor)]
            link[v] = family[v] + [(d, k + 1)] + parents[v][::-1] + [(d, k - 1)]
        n = cursor
    inside = [q for q in projection if q[0] <= 8 and 7 <= projection[q] <= 51]
    ids = {v: i + 1 for i, v in enumerate(inside)}
    rows = []

    if cyclic:
        # Optional repeat of the activity bits. Charge all wraparound
        # neighbors to this same block. No activity past the tested rims.
        spans = {}
        for depth in range(2, 9):
            sites = sorted(i for d, i in inside if d == depth)
            assert sites == list(range(sites[0], sites[-1] + 1))
            spans[depth] = (sites[0], len(sites))
        assert [spans[d][1] for d in (2, 3, 4)] == [45, 117, 306]

        def wrap(q):
            d, i = q
            if d == 1:
                return d, i % 18
            if d == 9:
                fixed[q] = False
                return q
            lo, length = spans[d]
            return d, lo + (i - lo) % length

    def rule(hyp, alternatives):
        if cyclic:
            hyp, alternatives = list(map(wrap, hyp)), list(map(wrap, alternatives))
        # All members of hyp active implies some alternative active.
        if any(q not in ids and not fixed.get(q, False) for q in hyp):
            return
        if any(q not in ids and fixed.get(q, True) for q in alternatives):
            return
        rows.append([-ids[q] for q in hyp if q in ids] +
                    [ids[q] for q in alternatives if q in ids])

    for q in ids:
        seq = link[q] * 2
        if faces:
            for i in range(7):
                rule([q], [seq[i+j] for j in (1, 3, 5, 6)])
        for j in range(7):
            rule([q], seq[j:j + 5])
        if len(parents[q]) == 1:
            rule([q], family[q] + parents[q])
    for a, b in [(10, 13), (20, 23), (25, 28), (35, 38), (43, 50)]:
        rule([], [(2, i) for i in range(a, b + 1)])

    for d, shift in [(1, 6), (2, 15)]:
        sites = [(1, i) for i in range(1, 23)] if d == 1 else [(2, i) for i in range(7, 52)]
        for v in sites:
            for u in sites:
                if v == u or (v[1] - u[1]) % shift:
                    continue
                if d == 2:
                    # Both centers active, source arc of four inactive,
                    # two consecutive target rays and a fifth quiet.
                    source, target = link[v] * 3, link[u] * 3
                    for j in range(7, 14):
                        for t in range(j, j + 3):
                            for k in [j - 1, j + 4]:
                                rule([v, u], source[j:j + 4] + target[t:t + 2] + [target[k]])
                if faces and len(parents[v]) == 1:
                    # Flat fan at a repeat with all four children quiet.
                    m, e = family[u][1:3]
                    rule([v, m], family[v] + family[m] + family[e])
                if len(parents[v]) == 2:
                    for side in [-1, 1]:
                        arc = family[v] + [(d, v[1] + side)]
                        m, e = family[u][1], family[u][1 + side]
                        rule([v, m], arc + family[m] + family[e] + [(d + 1, e[1] + side)])
    order = [ids[k] for k in sorted(ids, key=lambda q: (projection[q], q[0], q[1]))]
    return ids, rows, order


def check():
    ids, rows, order = build()
    target = [ids[2, j] for j in [*range(13, 21), *range(28, 36), *range(45, 49)]]
    assert len(target) == 20
    with Solver(name='cadical195', bootstrap_with=rows) as solve:
        assert solve.solve(assumptions=[i if i in target else -i for i in ids.values()])
        print(len(ids), 'sites,', len(rows), 'clauses. The listed support passes.')
        solve.add_clause([-i for i in target])
        with ITotalizer(lits=order, ubound=20) as bound:
            solve.add_clause([-bound.rhs[20]])
            solve.append_formula(bound.cnf.clauses)
            assert solve.solve() is False
        print('No other support with at most twenty sites.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    check()
