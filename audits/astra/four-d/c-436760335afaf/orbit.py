"""Rational feasibility and endpoint certificates, without sorted states or arc sums."""

from fractions import Fraction as Q
from math import floor, ceil


def tail(x, upper):
    step = ceil if upper else floor
    return [step((j + 1) * x) - step(j * x) for j in range(1, x.denominator + 1)]


def cycle(model, x, y, upper):
    """Move along supporting lines of the physical return from zero.
    Each unsuccessful step passes a new kink. The first fixed point is least.
    """
    a, R, d, M, K = model
    bits = tail(x, upper)
    v = Q(0)
    for _ in range(len(bits) + 2):
        w = v
        left = right = Q(1)
        inputs = [[], []]
        for bit in reversed(bits):
            inputs[bit].append(w)
            small = a * w + bit * d * y
            big = R * w + 1 - R + bit * y
            left *= a if small >= big else R
            right *= R if big >= small else a
            w = max(small, big)
        if w == v:
            assert v == (max(inputs[1]) if upper else min(inputs[0]))
            assert max(inputs[0]) <= M and max(inputs[1]) <= M - y / K
            assert max(inputs[0] + inputs[1]) <= 1
            return v, left, right
        assert w > v and right < 1
        v += (w - v) / (1 - right)
    raise ArithmeticError


def check(model, x, ends):
    a, R, d, M, K = model
    f = (R - 1) / (R - a)
    assert ends[0] <= ends[1]
    for upper, y in enumerate(ends):
        v, left, right = cycle(model, x, y, upper)
        assert left < 1 and v <= M - y / K
        if v == M - y / K:
            continue  # a further increase violates the required input
        if upper:
            assert right >= 1  # no fixed point survives raising y
        else:
            # At an unchanged lower end the first low is precisely the cut.
            P = d * y / a if y <= R - 1 else y / R
            assert v == (P - (y + 1 - R)) / (R - a)
        # Independent orbit check on the continuous lift.
        C = (1 - f) * (a / d if y <= R - 1 else R)
        omega = f + C * (y + 1 - R) / y
        z = f if upper else Q(0)
        start = z
        for _ in range(x.denominator):
            j = floor(z)
            z = j + max(a * (z - j), R * (z - j) + 1 - R) + omega
        assert z - start == x.denominator - x.numerator
