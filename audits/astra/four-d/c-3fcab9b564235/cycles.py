"""Compare the unreduced cyclic inequalities with the scalar predictions."""

import numpy as np
from scipy.optimize import linprog
from price07 import positive, system, ids, optimum, coeff
from tube import scalar as c, scale
from itertools import product


def val(t):
    return t.c[0] / scale


def full(t, b, word, slow=False):
    # Linear objective H in g units. Variables at each step are the
    # ten literal inputs, z, y. Do not eliminate a corner or the Z inequality.
    n = len(word)
    keys = ids + [4, 9]
    size = n * len(keys) + 1
    basis = np.eye(size)
    e = [dict(zip(keys, basis[j * 12 : (j + 1) * 12], strict=True)) for j in range(n)]

    def lin(j, d):
        return sum(val(d[i]) * e[j][i] for i in keys)

    cons = []
    rhs = []
    q = val(t.q)

    def constraint(v, u=0):
        cons.append(v)
        rhs.append(u)

    for j, bit in enumerate(word):
        k = (j + 1) % n
        target = basis[-1] * val(t.h) * bit
        for i in ids:
            constraint(target - e[j][i] + q * e[k][i])
        constraint(target - e[j][4] + q * lin(k, t.alpha), -q * val(b.B))
        constraint(-e[j][9])
        for cost, const in [(t.d, b.A), (t.j, b.J)] + ([(t.c, b.F)] if slow else []):
            constraint(target + lin(j, cost) - q * lin(k, cost), (1 - q) * val(const))
    r = linprog(
        -basis[-1],
        cons,
        rhs,
        bounds=(None, None),
        method="highs",
        options={"primal_feasibility_tolerance": 1e-9, "dual_feasibility_tolerance": 1e-9},
    )
    assert r.success, r.message
    return -r.fun


def cycles(N):
    for n in range(1, N + 1):
        for x in product((0, 1), repeat=n):
            if sum(x) and x == min(x[j:] + x[:j] for j in range(n)):
                yield x


def test(t, sigma):
    b = t.base(sigma)
    G = val(optimum(t, b, False))
    _, a, beta = coeff(t)
    rho = val(t.q * a)
    theta = val(t.q * beta)
    P = G * (1 + theta / (1 - rho))
    count = 0
    for x in cycles(7):
        n = len(x)
        tail = max(
            sum(rho ** (k - 1) * x[(j + k) % n] for k in range(1, n + 1))
            for j, z in enumerate(x)
            if z
        ) / (1 - rho**n)
        expected = P / (1 + theta * tail)
        actual = full(t, b, x)
        assert abs(expected - actual) < 2e-8, (x, expected, actual)
        count += 1
    print(
        "sigma",
        sigma,
        "full cyclic LP vs convolution, absolute error < 2e-8 on",
        count,
        "necklaces",
    )


def cadence():
    # Simultaneously compare all tails as base-7 integers.
    count = 0
    for n in range(1, 16):
        for x in product((0, 1), repeat=n):
            k = sum(x)
            if not k:
                continue
            tails = max(
                sum(7 ** (n - i) * x[(j + i) % n] for i in range(1, n + 1))
                for j, z in enumerate(x)
                if z
            )
            ideal = sum(7 ** (n - (i * n // k)) for i in range(1, k + 1))
            assert tails >= ideal
            if all(x[i * n // k] for i in range(k)):
                assert tails == ideal
            count += 1
    print("Worst designated tail vs even spacing, rho=1/7:", count, "words")


if __name__ == "__main__":
    Q = c(".003")
    t = system(positive("-.372359", "free", Q, 0), Q)
    for i in [0, 1]:
        test(t, i)
    cadence()
