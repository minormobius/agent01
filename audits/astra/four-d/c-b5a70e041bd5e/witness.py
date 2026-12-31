"""Verify an actual closed star and the two incoming spin cells with Arb."""

from flint import arb as A, ctx

ctx.prec = 192
h = A(3).sqrt() / 2
pi = A.pi()
t = list(
    map(
        A,
        [
            ".6616219518207171",
            ".1300795488370543",
            "-.4925868169939386",
            ".05047837326906948",
            "-.22867616166504023",
            "-.5006869601380858",
            "-.286762266278363",
        ],
    )
)
z = [
    -A(q) * 10**14
    for q in (
        "1",
        ".9981186125163326",
        "-5",
        "-2.949610007102897",
        "4.999027520571449",
        "5",
        ".000007",
    )
]


def J(a, b):
    return (h * h - a * a - b * b + a * b).sqrt()


def lon(a, b):
    return A.atan2(J(a, b), A(1) / 2 - a * b)


def lean(a, b):
    return A.atan2(b - a / 2, J(a, b))


def closure(r):
    vals = t[:]
    vals[3] = r
    return sum(lon(vals[i - 1], v) for i, v in enumerate(vals)) - 2 * pi


x = t[3]
a, b = x - A("1e-14"), x + A("1e-14")
assert closure(a) * closure(b) < 0
t[3] = A(x, A("1e-14"))
assert all(J(q, t[i - 1]) > 0 for i, q in enumerate(t))
assert t[0] > max(map(abs, t[1:])) and t[1] > t[6]
for q in t:
    k = (q * 2**30).floor().unique_fmpz()
    assert k is not None and k < q * 2**30 < k + 1
m = [(q + t[(i + 1) % 7]) / (4 * h) for i, q in enumerate(t)]


def signed(a):
    return 1 if a > 0 else -1


for i, q in enumerate(t):
    theta = lean(q, t[i - 1]) + lean(q, t[(i + 1) % 7])
    x, y = m[i] + z[i], m[i - 1] - z[i - 1]
    c, s = theta.cos(), theta.sin()
    # r sin(al), r sin(be). In particular both chosen angles are strictly in (0,pi).
    a, b = (y + c * x) / s, (x + c * y) / s
    assert min(a, b) > 0 and (abs(theta) < pi)
    al, be = A.atan2(a, x), A.atan2(b, y)
    assert abs(al + be + theta - pi) < A("1e-9")
    assert abs((a * a + x * x) / (b * b + y * y) - 1) < A("1e-9")
    assert min(signed(s) * (y + c * x), signed(s) * (x + c * y)) > 299000000
    if not i:
        print(
            "Fold, projections, signed Y+X cos",
            *[v.str(11, radius=False) for v in (theta, x, y, -y - c * x)],
        )
        assert -z[0] > 10**12 and 8 * 3**14 < -z[6] < 10**12
print("Closed star, all 14 signed inequalities exceed 299000000")
