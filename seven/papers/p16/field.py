"""Exact arithmetic for a+b*alpha, alpha=(3-sqrt(5))/2."""

from fractions import Fraction
from functools import total_ordering
from dataclasses import dataclass


@total_ordering
@dataclass(frozen=True)
class Q:
    a: int | Fraction
    b: int | Fraction = 0

    def __add__(x, y):
        if type(y) is int:
            y = Q(y)
        return Q(x.a + y.a, x.b + y.b)

    __radd__ = __add__

    def __neg__(x):
        return Q(-x.a, -x.b)

    def __sub__(x, y):
        return x + -y

    def __rsub__(x, y):
        return -x + y

    def __mul__(x, y):
        if type(y) is int:
            y = Q(y)
        return Q(x.a * y.a - x.b * y.b, x.a * y.b + x.b * y.a + 3 * x.b * y.b)

    __rmul__ = __mul__

    def __lt__(x, y):
        z = x - y
        # Sign of twice z = (2a+3b) - b sqrt(5).
        a, b = 2 * z.a + 3 * z.b, z.b
        if b > 0:
            return a <= 0 or a * a < 5 * b * b
        return a < 0 and a * a > 5 * b * b

    def frac(x):
        while x < Q(0):
            x += 1
        while x >= Q(1):
            x -= 1
        return x

    def __truediv__(x, y):
        if type(y) == int:
            y = Q(y)
        # Field conjugation sends alpha to 3-alpha.
        d = y.a * y.a + 3 * y.a * y.b + y.b * y.b
        z = x * Q(y.a + 3 * y.b, -y.b)
        return Q(Fraction(z.a, d), Fraction(z.b, d))

    def __float__(x):
        # Only for the optional solver and displaying the result.
        return float(x.a) + float(x.b) * 0.38196601125010515


alpha = Q(0, 1)
