from exact import *
import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
from math import lcm


def solve(A, B, guess):
    fixed = {i: Q(round(v)) for i, v in enumerate(guess) if abs(v - round(v)) < 1.0e-8}
    equations = []
    for row, c in zip(A, B):
        d = {}
        for i, v in row.items():
            if i in fixed:
                c -= v * fixed[i]
            elif v != Q(0):
                d[i] = v
        if d:
            equations.append((d, c))
        else:
            assert c == Q(0), c
    print("fixed", len(fixed), "eq", len(equations))
    pivots = []
    while equations:
        k = min(range(len(equations)), key=lambda i: len(equations[i][0]))
        d, c = equations.pop(k)
        i = min(d)
        a = d.pop(i)
        d = {j: v / a for j, v in d.items()}
        c = c / a
        pivots.append((i, d, c))
        rem = []
        for row, b in equations:
            if i in row:
                x = row.pop(i)
                for j, v in d.items():
                    w = row.get(j, Q(0)) - x * v
                    if w != Q(0):
                        row[j] = w
                    elif j in row:
                        del row[j]
                b -= x * c
            if row:
                rem.append((row, b))
            else:
                assert b == Q(0), b
        equations = rem
    print("pivots", len(pivots), "unassigned", len(guess) - len(fixed) - len(pivots))
    for i, d, c in reversed(pivots):
        fixed[i] = c - sum(v * fixed[j] for j, v in d.items())
    return [fixed[i] for i in range(len(guess))]


def run():
    E, A, B = layout()
    rr, cc, v = zip(
        *[(r, k, float(v)) for r, row in enumerate(A) for k, v in row.items()]
    )
    M = coo_matrix((v, (rr, cc)), shape=(len(A), 2 * len(E))).tocsc()
    bounds = [(-1 - kind, 1 - kind) for kind, k, j in E for _ in range(2)]
    z = linprog(
        np.zeros(len(bounds)),
        A_eq=M,
        b_eq=[float(v) for v in B],
        bounds=bounds,
        method="highs-ds",
    )
    print(z.status, z.message)
    sol = solve(A, B, z.x)

    def code(x):
        d = lcm(x.a.denominator, x.b.denominator)
        return (int(x.a * d), int(x.b * d), d)

    with open("transfers.txt", "w") as f:
        for i, key in enumerate(E):
            pair = sol[2 * i : 2 * i + 2]
            assert all(Q(-1 - key[0]) <= x <= Q(1 - key[0]) for x in pair)
            if any(x != Q(0) for x in pair):
                print(*key, *code(pair[0]), *code(pair[1]), file=f)


if __name__ == "__main__":
    run()
