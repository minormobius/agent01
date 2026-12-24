"""Rational slack in the local inequalities of THIN.md, independent of the fit."""

from fractions import Fraction as F

e = F(1, 10**6)
p, pi_upper = F(19, 12), F(22, 7)
# Lower bound for sqrt(3)/2.
h = F(866, 1000)
assert h**2 < F(3, 4)
assert 4 * e < 1 and 4 / (1 - 4 * e) < 5
assert 4 + 4 * e < 5 * h
assert 2 * e < h / 3
assert 8 * e < 1 and (1 - 4 * e) * 8 * h / 3 > 2
assert 1 + 32 * e < 2
assert 10**2 + 12**2 < 16**2
assert pi_upper * 16 / 2 < 26 and 26 * e < 2
alpha = 42 * e
mass = F(7, 1000) * (1 - 2 * alpha)
step_error = 7 * pi_upper * p * (1 + alpha) * (alpha + 2 * e)
angle_error = 7 * 26 * e
assert mass - step_error - angle_error > F(1, 200)
print("Certified scalar bound >", F(1, 200))
