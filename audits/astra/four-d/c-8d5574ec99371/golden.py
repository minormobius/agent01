"""Numerical brackets on the grouped problem, independent of record positions."""

from decimal import Decimal as D, getcontext
from math import isqrt

getcontext().prec = 62
unit = 10**27
sigma = (D(5).sqrt() - 1) / 2
lam = (-sigma * D(4).ln()).exp()


def rounding(x):
    # Nearest integer is within one unit. Allow two further units of slack.
    return int((unit * x).to_integral_value())


def maps(h, loss, side):
    # R=2, m=2, S=C=3/4, dR/a=.53, K=2-a. Model mu=1.
    a = lam / 4**h
    nu = a / (2 - a)
    e = a / 2
    u = 1 - loss
    s = -(1 - a) * loss
    y0 = (1 - a) / (1 - a + D(".265") * a)
    cap = (1 - e) * (1 - 4 * nu * (D("1.5") - y0)) - a * (1 - 3 * nu) * loss

    def row(delta):
        w = lam * 4**delta
        return tuple(
            rounding(v) + side * 3 for v in [w, w * s, w * e, w * (e * s + (1 - e) * u / 4)]
        )

    return (row(0), row(1)), rounding(cap) - side * 3


def evaluate(bits, rows, X):
    peak = 0
    for bit in reversed(bits):
        c, d, p, q = rows[bit]
        X = max(c * X // unit + d, p * X // unit + q)
        peak = max(peak, X)
    return X, peak


def test(h):
    a = lam / 4**h
    # Rational ceiling word above sigma, exact irrational prefix below.
    # Any upper rational suffices for a feasibility certificate.
    q, p = 2, 1
    while q * a < 18 or p * p + p * q < q * q:
        p, q = q, q + p
    assert p * p + p * q > q * q
    up = bytes(((i + 1) * p + q - 1) // q - (i * p + q - 1) // q for i in range(q))

    def c(i):
        return (isqrt(5 * i * i) - i) // 2 + int(i > 0)

    true = bytes(c(i + 1) - c(i) for i in range(q))

    def passes(r):
        rows, cap = maps(h, r * a * a, 1)
        X, _ = evaluate(up, rows, 0)
        # A single supersolution, verification does not require convergence.
        X = min(X + 10**9, cap)
        value, peak = evaluate(up, rows, X)
        return value <= X and peak <= cap

    def fails(r):
        rows, cap = maps(h, r * a * a, -1)
        return evaluate(true, rows, 0)[1] > cap

    def search(pred, which):
        left, right = D(0), D(2)
        for _ in range(12):
            t = (left + right) / 2
            if pred(t) == which:
                right = t
            else:
                left = t
        return right if which else left

    lower = search(fails, False)
    upper = search(passes, True)
    assert 0 < lower <= upper < 2 and fails(lower) and passes(upper)

    # The predicted envelope is read only after solving the two inequalities.
    def term(i):
        t = sigma**i / a
        return t * (D("1.5") - t * D(4).ln())

    pred = D(5).sqrt() * D(4).ln() / 3 * max(term(i) for i in range(1, 101, 2))
    print(f"h={h} groups={q} loss/a^2 in [{lower:.12f}, {upper:.12f}] envelope={pred:.7f}")
    return max(abs(lower - pred), abs(upper - pred))


if __name__ == "__main__":
    errors = [test(h) for h in (3, 4, 5, 6)]
    assert max(errors) < D(".08") and errors[-1] < D(".01")
