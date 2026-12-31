"""At each old join solve directly for the time ratio at a positive deficit."""

from tube import scalar as c, scale
from curve import U, T, W, Q, Z, solve, assemble, inverse, dot


def at(y, delta, sigma, mode):
    ix = [U, T, Q] + ([Z] if mode == "inside" else [])

    def system(d):
        g = assemble(d, mode, sigma, range(6))
        return g, [[row[i] for i in ix] for row in g.D]

    d = y + [7 * delta]
    d[W] = y[W] - delta
    for _ in range(5):
        g, J = system(d)
        for i, row in zip(ix, inverse(J)):
            d[i] = (d[i] - dot(row, g.f)).guess()
    g, J = system(d)
    Y = [[entry.guess() for entry in row] for row in inverse(J)]
    e = c("1e-26").high
    full = [p.widen(e) if i in ix else p for i, p in enumerate(d)]
    bound, J = system(full)
    for i, row in enumerate(Y):
        err = dot(row, g.f).size
        lip = sum((int(i == j) - dot(row, col)).size for j, col in enumerate(zip(*J)))
        assert 2 * (err * scale + lip * e) < scale * e, (mode, err / scale, lip / scale)
    assert full[Q].low > 0 and bound.a[Q].high < 0 and bound.a[W].high < 0
    if mode == "free":
        assert bound.h.v.low > 0
    else:
        assert bound.nu.low > 0
    if mode == "inside":
        assert full[Z].low > 0 and bound.m.low > 0
    else:
        assert assemble(full, "inside", sigma, range(6)).a[Z].high < 0
    return full[Q]


if __name__ == "__main__":
    print("Direct inversion at old joins, ratios in 1e-22, scaled U gain in 1e-7")
    for join, r, branches in [
        ("T", "-.3998693752", ["active", "inside"]),
        ("U", "-.385334915", ["free", "active"]),
    ]:
        y, _ = solve(c(r), join, "1e-37", 7)
        for k in (5, 7, 9):
            h = c(1, 10**k)
            a, b = [at(y, h, i, m) for i, m in enumerate(branches)]
            assert a.low > b.high
            extra = [((a - b) * 10 ** (2 * k)).endpoints(7)] if join == "U" else []
            print(join, -k, a.endpoints(22), b.endpoints(22), *extra)
