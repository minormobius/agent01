"""Read the published slice inventory. Symbolic gradient checks, no box replay here."""

from fractions import Fraction as Q
import hashlib
import sys
from pathlib import Path
import sympy as s

assert __debug__
lab = Path(sys.argv[1])
note = (lab / "FACE-CERT.md").read_bytes()
assert (
    hashlib.sha256(note).hexdigest()
    == "1550b7ba76fed39374d9c109a6d6195d3b9182be95b2078811d230c0df5721b6"
)
assert (
    hashlib.sha256((lab / "face_cert.rs").read_bytes()).hexdigest()
    == "8a205836351d7da2fdc6b8832e3d4085c4e6d589e4e2601850d7b2b03dd34194"
)
rows = []
for line in note.decode().splitlines():
    if line.startswith("| 0."):
        a, b, n, z = [v.strip() for v in line.split("|")[1:-1]]
        assert int(z) == 0
        rows.append((a, b, int(n.replace(",", ""))))
assert len(rows) == 21
right = Q(float(".32"))
for i, (a, b, n) in enumerate(rows):
    assert Q(float(a)) <= right and Q(float(a)) < Q(float(b))
    right = max(right, Q(float(b)))
    print(i + 1, a, b, "F2" if i < 2 else "F1", n)
assert right == 1
assert sum(n for a, b, n in rows) == 1379358135
assert sum(row[2] for row in rows[:2]) == 731422214
assert sum(row[2] for row in rows[2:]) == 647935921
print("excess of binary .32 and .001", Q(float(".32")) - Q(".32"), Q(float(".001")) - Q(".001"))

# Repair of the unshifted endpoint for F2, given the reported shifted endpoint.
C = (Q(5, 7) + 2 * Q(".974")) * Q("3.142")
derivative = 2 * C / (Q("2.718") * Q(".32"))
assert derivative < 20
loss = 20 * (Q(float(".32")) - Q(".32"))
assert 0 < loss < Q("1.34e-16") < Q(".001")
print("F2 derivative bound", float(derivative), "loss below 1.34e-16")
a, b, k, kb, L = s.symbols("a b k kb L", real=True)
h = s.S.Half
ea, eb, x = b - h * a, a - h * b, h - a * b
D = s.Rational(3, 4) - a * a - b * b + a * b
assert s.expand(D - (s.Rational(3, 4) * (1 - a * a) - ea**2)) == 0
assert s.expand(D - (s.Rational(3, 4) * (1 - b * b) - eb**2)) == 0


def zero(z):
    assert s.cancel(z) == 0


def arg_d(y, x, t):
    return (x * s.diff(y, t) - y * s.diff(x, t)) / (x * x + y * y)


def df(t):
    return arg_d(L, x, t) - k * arg_d(ea, L, t) - kb * arg_d(eb, L, t)


# Ordinary height constrained to the sphere and free-height extensions.
for t, y, partial in [
    (
        a,
        ((ea + k * x) / (1 - a * a) - kb) / L,
        b * L / (x * x + L * L) + h * k * L / (ea**2 + L * L) - kb * L / (eb**2 + L * L),
    ),
    (
        b,
        ((eb + kb * x) / (1 - b * b) - k) / L,
        a * L / (x * x + L * L) - k * L / (ea**2 + L * L) + h * kb * L / (eb**2 + L * L),
    ),
]:
    zero(df(t) - partial)
    zero(s.cancel((df(t) + df(L) * s.diff(D, t) / (2 * L) - y) * L).subs(L**2, D))
zero(df(L) - x / (x * x + L * L) - k * ea / (ea**2 + L * L) - kb * eb / (eb**2 + L * L))
# Polar chart after the swap/sign reductions.
q = b + h
den = s.Rational(3, 4) * (1 + a) - ea * q
zero(x + ea - (1 - a) * q)
zero(D - x * ea - (1 - a) * den)
r = q * L / den
zero(s.diff(r, a) + r * (s.Rational(3, 4) + q * h) / den)
zero(s.diff(r, b) - (L + r * (q + ea)) / den)
zero(s.diff(r, L) - q / den)
# Differentiate the unrolled five inputs with placeholder corner Jacobians.
p, t, x, y, z = s.symbols("p t x y z")
P, T = [s.Function(f)(v) for f, v in [("P", p), ("T", t)]]
f, g, u = s.symbols("f g u", cls=s.Function)
A, B, C = f(x, p), g(y, t), u(z, p * t)
blocks = [(p * x, -p * t * z, P * A, -P * T * C), (t * y, -x, T * B, -A), (z, -y, C, -B)]
G0, G1, G2 = [s.Function("g" + str(i))(*v) for i, v in enumerate(blocks)]
tot = G0 + P * (G1 + T * G2)


# Use formal directional jets to avoid inverse substitutions at product arguments.
def grad(fun, args):
    dummy = s.symbols("d0:4")
    return [
        s.diff(fun.func(*dummy), d).subs(dict(zip(dummy, args)), simultaneous=True) for d in dummy
    ]


H, J, K = [grad(fun, w) for fun, w in zip((G0, G1, G2), blocks)]
p1, t1 = P.diff(p), T.diff(t)
A1, A2 = A.diff(x), A.diff(p)
B1, B2 = B.diff(y), B.diff(t)
C1, C2 = C.diff(z), C.diff(p) / t
formulas = [
    H[0] * x
    + H[2] * (p1 * A + P * A2)
    - H[1] * t * z
    - H[3] * (p1 * T * C + P * T * C2 * t)
    + p1 * (G1 + T * G2)
    - P * J[3] * A2
    + P * T * K[2] * C2 * t,
    -H[1] * p * z
    - H[3] * (P * t1 * C + P * T * C2 * p)
    + P * (J[0] * y + J[2] * (t1 * B + T * B2))
    + P * t1 * G2
    + P * T * (K[2] * C2 * p - K[3] * B2),
    H[0] * p + H[2] * P * A1 - P * (J[1] + J[3] * A1),
    P * (J[0] * t + J[2] * T * B1) - P * T * (K[1] + K[3] * B1),
    -H[1] * p * t - H[3] * P * T * C1 + P * T * (K[0] + K[2] * C1),
]
for v, m in zip((p, t, x, y, z), formulas):
    # SymPy chooses different names for the dummy variables of Subs.
    expr = s.expand(tot.diff(v) - m)
    assert expr == 0 or s.simplify(expr) == 0
print("ordinary, free height, pole and five chain derivatives agree symbolically")
