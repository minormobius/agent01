"""Exact identities used when changing the hinge parameter and measuring the gap."""

from sympy import Matrix, symbols, sqrt, Rational as Q, cancel, expand

h = sqrt(3) / 2
half = Q(1, 2)
a = Matrix([1, 0, 0])
b = Matrix([half, h, 0])
x, y, z, r, f = symbols("x y z r f")
c = Matrix([r, (1 - r) / (2 * h), f])
N = b.cross(c)
j = c - b
e = b + c
B = a + (2 * r - 1) * b
assert expand(B.dot(j)) == 0
assert expand(B.dot(b) - (2 * r - half)) == 0
X, Y, Z, vx, vy, vz = symbols("X Y Z vx vy vz")
E = h * X - half * Y
P = z * vy - y * vz
wx = Q(2, 3) * P
wz = (-P - y * vz) / z
bound = Matrix([X, Y, Z]).dot(Matrix([vx, vy, vz]) + Matrix([wx, vz, wz]).cross(b))
G = -Y / 2 - h * X - Z * z / (2 * y)
assert cancel(bound.subs(vz, z * vy / y) - X * vx + G * vy) == 0
assert expand(bound.diff(vz) - Z * (half - 2 * h * y / 3)) == 0
fan = Q(28, 100) + x
assert (
    expand(
        fan
        - Q(1, 4)
        + 10 * x * (fan**2 - Q(1, 4))
        - (Q(3, 100) - Q(716, 1000) * x + Q(56, 10) * x**2 + 10 * x**3)
    )
    == 0
)
print("AB force at B, OB slope elimination and wider fan polynomial pass")

t, s, gap, D = symbols("t s gap D")
u = t**2 / 4
sine = t / (1 + u)
cosine = (1 - u) / (1 + u)
m = 2 * t / (1 - u)
d = (u * e - t * N) / (1 + u)
assert all(cancel(v) == 0 for v in d.diff(t) - ((t / 2) * e - (1 - u) * N) / (1 + u) ** 2)
assert cancel(-sine + m * (half - u / (1 + u))) == 0
assert cancel(cosine**2 * (1 + m**2 / 4) - 1) == 0
# In the x,z coordinates the metric is diag(3,3/4).
shift = m * gap / (4 + m**2)
assert cancel(3 * shift**2 + h * h * (m * shift - gap) ** 2 - (h * cosine * gap) ** 2) == 0
assert cancel(cosine * (m * D - t * D) - t * D) == 0
assert (
    cancel((t / (2 * sqrt(1 + u))) ** 2 * (3 * D**2 + h * h * (t * D) ** 2) - (h * t * D) ** 2) == 0
)
assert cancel(h * (t + s) * (t - s) / 2 - sqrt(3) * (t * t - s * s) / 4) == 0
print(
    "D velocity, tilted plane, perpendicular foot, pair optimum, nesting equality and simultaneous law pass"
)
