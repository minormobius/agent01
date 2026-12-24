"""Check the numerical bounds in Corollary 7 with rational arithmetic."""
from fractions import Fraction as Q

assert __debug__
c = Q(7, 1000)
p = Q(19, 12)
delta = Q(1, 10000)
retained = c - 7 * delta
assert retained == Q(63, 10000)
cap = 10**6
tail = Q(4, 10**10)
assert tail**p.denominator * cap**p.numerator > 1
# Use pi < 22/7. Both appearances give a lower bound for 1 - kappa.
margin = retained / 22 - 22 * tail / retained
assert margin > Q(28, 100000)
# -log(kappa) >= 1-kappa, p-d <= p for every d in [0,1].
assert margin / p > Q(1, 6000)
assert delta / 2 == Q(1, 20000)
print("Lower bound for capped log growth per step", margin / p, "> 1/6000")
