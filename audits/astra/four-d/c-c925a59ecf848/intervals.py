"""Triangular comparisons, joins and supporting planes on the entire set of charts."""

from tube import cell, scalar as c, scale, one, zero
from curve import geometry, operator, tested, U, T, W, R, Z, solve
from sweep import read, F
from marks import ball, mark
from boxes import dot
from concurrent.futures import ProcessPoolExecutor
from sys import argv


def request(mode, domain):
    X = geometry(domain)
    m = tested(X, mode == "inside")[2]
    inv = operator(X)
    a = [zero] * 14
    a[0], a[11] = one, m
    return X, inv(a), m


def marks(record):
    mode, left, u, chart = record
    X, V, _ = request(mode, chart[:5])

    def cover(l0, l1):
        z = cell(l0, l1)
        a0 = [ball(t.value(z)) for t in [chart[R], chart[W], *chart[-2:]]]
        vb = [ball(t.value(z)) for t in V["B"]]
        change = left >= F("-.3726") and u <= F("-.37235")
        try:
            for n in [3, 4] if change else [4] if left < F("-.3726") else [3]:
                p = mark(*a0, n, change and n == 3)
                assert (
                    p.U2 < 1
                    and dot(vb, p.B) < -2
                    and p.lam > 1.3
                    and p.lam < 1.8
                    and p.drift > 1.2
                    and p.drift < 1.4
                )
                assert p.gamma > -25 and p.gamma < -4
                if change:
                    if n == 3:
                        assert p.gr < 0
                elif n == 4:
                    assert p.mu > 0
                else:
                    assert p.g < 0
            return 1
        except (AssertionError, ZeroDivisionError) as exc:
            if l1 - l0 < F(1, 4096):
                raise AssertionError((mode, left, u, l0, l1, exc)) from exc
            mid = (l0 + l1) / 2
            return cover(l0, mid) + cover(mid, l1)

    return cover(F(-1), F(1))


def join(table):
    segments = {}
    for mode, left, u, q in table:
        segments.setdefault(mode, []).append((left, u, q))
    for mode in segments:
        for (_, left, p), (ll, _, q) in zip(segments[mode], segments[mode][1:]):
            assert left == ll
            for j in [U, T, W] + ([Z] if mode == "inside" else []):
                assert (p[j].guess().value(one) - q[j].guess().value(-one)).size * 2 < p[j].e
    assert segments["inside"][0][0] == F("-.4") and segments["free"][-1][1] == F("-.365")
    for key, r, both in [
        ("T", "-.3998693752", ["inside", "active"]),
        ("U", "-.385334915", ["active", "free"]),
    ]:
        x, _ = solve(c(r), key)
        for mode in both:
            left, u, y = next(p for p in segments[mode] if p[0] < F(r) < p[1])
            param = (2 * x[R] - c(left + u)) * c(u - left).inv()
            assert param.size < scale
            for j in [U, T, W] + ([Z] if mode == "inside" else []):
                assert (y[j].guess().value(param) - x[j]).size < y[j].e
    print("Overlapping charts and both stationary joins verified", flush=True)


if __name__ == "__main__":
    table = list(read(argv[1]))
    join(table)
    with ProcessPoolExecutor(max_workers=3) as pool:
        print("Active sets and B support", sum(pool.map(marks, table)), "boxes", flush=True)
