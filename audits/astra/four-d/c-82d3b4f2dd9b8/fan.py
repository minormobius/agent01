"""Exact vector and scalar checks for twostars section 3, independent of the numerical band."""

from sympy import Matrix, symbols, expand
from fractions import Fraction as Q

c, s, z, t = (Matrix(symbols(v + "0:3")) for v in "cszt")
m, n, ell = c.cross(s), s.cross(z), z.cross(t)
D, E, F = c.dot(n), t.dot(n), c.dot(ell)
for v in [m.cross(n) - D * s, n.cross(ell) - E * z, ell.cross(m) - (E * c - F * s)]:
    assert all(expand(x) == 0 for x in v)
assert expand(m.dot(n.cross(ell)) - D * E) == 0
assert Q(".75") ** 2 - Q(".40") ** 2 > Q(".63") ** 2
assert Q(".15") / Q(".63") < Q(".24")
assert 1 - Q(".15") ** 2 / 2 - Q(".24") * Q(".65") > Q(".83")
assert Q(".88") - Q("1.24") * Q(".38") > 0
assert (Q(".38") - Q(".35")) / (Q(".5") - Q(".38")) == Q(1, 4)
assert 2 * Q(".7") - 1 > (1 - Q(".7") ** 2) / 4 and Q(".83") > Q("1.24") / 2
print("fan rays, determinant, strict sign and length margins pass")
