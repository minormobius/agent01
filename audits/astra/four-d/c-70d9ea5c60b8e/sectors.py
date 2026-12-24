"""Independent two-chart sector certificate. Run with python-flint 0.9.0."""

from flint import arb, ctx

if not __debug__:
    raise RuntimeError("enable assertions")

ctx.prec = 128
ZERO, ONE = arb(0), arb(1)
A, B = ONE / 4, 3 * ONE / 4
pi = arb.pi()
goal = ONE / 400


def f(x):
    """Monotone odd 19/12 power at a single exact endpoint."""
    assert x.is_exact()
    mag = (abs(x) ** 19).root(12)
    return -mag if x < 0 else mag


def power(x):
    return f(x.lower()).union(f(x.upper()))


def check(rev):
    # For x <= y take k=x/y, w=y^2. For y <= x take k=y/x, w=x^2.
    # Zero scale is included in both charts. Every input endpoint is dyadic.
    todo = [(ZERO, ONE, ZERO, A if rev else B, 0)]
    ok = skip = depth = 0
    lowest = ONE
    while todo:
        lo, hi, m, n, d = todo.pop()
        i, j = lo * lo * m, hi * hi * n
        if rev:
            x0, x1, y0, y1 = m, n, i, j
            X, Y = ONE, lo.union(hi)
        else:
            if i > A:
                skip += 1
                continue
            x0, x1, y0, y1 = i, min(j, A), m, n
            X, Y = lo.union(hi), ONE
        # Monotone square roots are taken BEFORE the ball hull.
        assert all(z.is_exact() for z in (x0, x1, y0, y1))
        r = (B - y1).sqrt().union((B - y0).sqrt())
        s = (A - x1).sqrt().union((A - x0).sqrt())
        C = (A + y0).sqrt().union((A + y1).sqrt())
        E = (B + x0).sqrt().union((B + x1).sqrt())
        F, G = power(r * E + s * C), power(r * E - s * C)
        t = arb.atan2(X, Y)
        alpha = arb.atan2(X * r, Y * E)
        beta = arb.atan2(Y * s, X * C)
        # On a wide box atan2 can span its branch cut. Require finite, strict
        # ball comparisons. Both expressions enclose the same sector value.
        arc = (2 * t - 2 * pi / 7) * 1163 / 1000
        bounds = (
            arc - F * (alpha - beta) - G * (alpha + beta),
            arc - (F + G) * alpha + (F - G) * beta,
        )
        wins = [u.lower() for u in bounds if u.is_finite() and u > goal]
        if wins:
            lowest = min(lowest, max(wins))
            depth = max(depth, d)
            ok += 1
        else:
            assert d < 30, (rev, lo, hi, m, n, bounds)
            k, w = (lo + hi) / 2, (m + n) / 2
            for a, b in ((lo, k), (k, hi)):
                for c, e in ((m, w), (w, n)):
                    todo.append((a, b, c, e, d + 1))
    assert lowest > goal
    print(
        "y<=x" if rev else "x<=y",
        "accepted",
        ok,
        "discarded",
        skip,
        "depth",
        depth,
        "minimum lower endpoint",
        lowest.str(14),
    )


if __name__ == "__main__":
    check(False)
    check(True)
