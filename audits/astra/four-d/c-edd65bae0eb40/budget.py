"""One-sided budget for the computed 7-cycle at the decimal rule and default depths."""

from dataclasses import dataclass
from fractions import Fraction as F
from pathlib import Path
from sys import argv

a = {k: abs(F(v)) for k, v in (row.split() for row in Path(argv[1]).read_text().splitlines())}
P = "6 10 14 27 29 32".split()
Q = "1 3 4 5".split()
scaled = "37 39 41".split()
assert set(a) == set(P + Q + scaled)
lo, hi = F("3.14"), F("3.142")
p = 1 + sum(a[k] for k in P)
q = sum(a[k] for k in Q) + sum(a[k] for k in scaled) / lo
cost = p + hi * q
assert cost < 11
print("P, Q, payment ceilings", float(p), float(q), float(cost))

# Rounds 0..19. Every updated bracket end either stays inside the running
# bound or is still an exterior sentinel and cannot be used for a midpoint.
mu = 17 * (F(1, 4) + F("1e-14"))
u = F(1, 2**24)
d = F("9e-6")  # hypothetical local excess per already computed m
tiny = F(1, 2**149)
# Sum of the seven true nonnegative longitudes is 2*pi.
product = 2 * hi * mu * ((1 + u) ** 2 - 1) + 28 * tiny
edge = 7 * F(1, 2**20)
walk = 6 * F(1, 2**18)
limit = F(1, 2**19)
double = F("1e-12")
padding = F("1e-4")
assert 11 + d + mu * hi + product + edge < 32
assert 7 * (11 + d) + 2 * hi * mu + product + edge + walk < 128
assert 1 + 5 + padding + 2 * hi * mu + double < 64
loss = product + edge + walk + limit + double
assert loss + 7 * d < padding
for name, x in [
    ("multiplier and products", product),
    ("edge additions", edge),
    ("walk additions", walk),
    ("float threshold", limit),
    ("double reserve", double),
    ("total", loss),
    ("total with 7 local allowances", loss + 7 * d),
    ("remaining", padding - loss - 7 * d),
]:
    print(name, f"{float(x):.12g}")

# Compare each endpoint operation to a scalar value at the true point.
# A bound stores (exact magnitude, possible one-sided loss). The interval
# enlarged by the loss contains that value. Nearest rounding is monotone.

eps = F("2e-16")
small = F("1e-300")


@dataclass
class Bound:
    mag: F
    err: F = F(0)

    def rounded(self):
        return Bound(self.mag, self.err + eps * (self.mag + self.err) + small)

    def __add__(self, other):
        return Bound(self.mag + other.mag, self.err + other.err).rounded()

    def __mul__(self, other):
        m = self.mag * other.mag
        return Bound(m, (self.mag + self.err) * (other.mag + other.err) - m).rounded()


def coeff(i):
    return Bound(a[str(i)]).rounded()


unit = Bound(F(1))
t = Bound(F(1), F("1e-13"))
t2 = t * t
t3 = t2 * t
power = Bound(F(1), F("2e-12"))
dp = unit + coeff(6) * unit + coeff(10) * unit + coeff(14) * unit
dp = dp + t * (coeff(27) * unit + coeff(29) * unit) + t2 * (coeff(32) * unit)
dq = Bound(1 / lo, F("3e-16")) * (t * (coeff(37) * unit) + t2 * (coeff(39) + coeff(41) * unit))
dq = dq + coeff(4) * t + coeff(5) * t3 + coeff(1) * power + coeff(3) * power
raw = dp + dq * Bound(hi)
assert raw.mag == cost and raw.err < F("1e-10")
assert F(1, 2**20) < F("1e-6") * (1 - u)
print("direct scalar loss before bias", f"{float(raw.err):.12g}")
