# Testing every common cap with a finite list

28 December 2026 · Computer-assisted proof draft for independent review

[Signed estimate and notation](credit.md) · [Integer replay](credit_caps.py) ·
[Four templates](thin_tips.md) · [Two slow tips](two_still.md) ·
[Move the cap](https://proofs.mino.mobi/seven/explore/tips?patch=S)

## Result

Fix the geometry and velocities of one comparison, with positive
speeds, and fix the exponent s. To minimize the new spine balance
plus its three first-ring shares over **every common cap**, it
suffices to put the cap at each distinct speed in the two-ring
window. This works for arbitrary signed edge coefficients
independent of the cap.

For each of the five templates in the viewer and all three central
corners, the combined score exceeds **1.615761** at s = 1/4 for
every cap. A separate estimate gives **1.601** uniformly for
0 < s ≤ 1/4. Template S here is the finite motion at ε = 10⁻¹⁶.
These are results for fifteen particular corners. The test for
general motions is still open.

## Why there are only finitely many cases

Use the revised spine score S of [the flow proof](credit.md#1-accounting-on-the-weighted-graph).
For V take

    Cᵥ = Sᵥ + Σⱼ zᵥⱼ Bⱼ / hⱼ,

where j runs through the two shared neighbors W and the unshared
neighbor E, with h = 2 and 1 respectively. The first-ring B's
are positive here. The sharing rule spends at most B per unit
weight since at most h recipients use the same donor and
bᵥ zᵥⱼ ≤ bⱼ. Both this payment and the W–E transfer in S
involve two successive edge factors.

Write xᵢ = uᵢ^s, τ = T^s and bᵢ = min(xᵢ,τ), omitting the
common normalization. The crucial cancellation is

    zᵢⱼ zⱼₖ = min(bⱼ,bₖ) / max(bᵢ,bⱼ)
            = min(τ,min(xⱼ,xₖ)) / min(τ,max(xᵢ,xⱼ)).

Indeed min(bᵢ,bⱼ)/(bᵢ bⱼ) = 1/max(bᵢ,bⱼ). Single factors
have the same form by taking k = j. Thus every term apart from
its constant coefficient has the form min(τ,L)/min(τ,H)
with L ≤ H. It equals 1 below L, L/τ between the two endpoints
and L/H above H. C is continuous and affine in 1/τ on each
interval between successive vertex values, and constant on
the two tails. This proves the test, including tied speeds.
The same argument applies to any single donor row. When taking
limits with vanishing speeds one should evaluate the ratios
before passing to the limit.

## The five checks

The entries are minima of C at s = 1/4 rounded down to six
decimal places. Each row uses all 24 speeds including any repeats.

| Template | Corner 0 | Corner 1 | Corner 2 |
| --- | ---: | ---: | ---: |
| W | 12.170895 | 12.459945 | 13.147132 |
| A | 12.596538 | 12.433323 | 12.547607 |
| E | 11.528756 | 5.821233 | 10.261059 |
| X | 3.884733 | 8.953186 | 6.444175 |
| S | 1.615761 | 6.830319 | 8.017257 |

At the uncapped end on S, the original row B₀ is about −0.215182.
The new score S₀ already exceeds 0.917939 before sharing any B.
At full saturation S₀ is negative, but the two very slow tips
now have full weight and C₀ exceeds 12. The calculation checks
everything in between as well.

For the bound uniform in s, take dᵢⱼ = min(1,uⱼ/uᵢ)^(1/4).
Every zᵢⱼ belongs to [dᵢⱼ,1]. In Bⱼ replace each zⱼₖ Kⱼₖ
by min(Kⱼₖ,dⱼₖ Kⱼₖ), giving a lower bound Lⱼ. All six tip
bounds are positive in each template. In inequality (1) of
[the flow proof](credit.md), add the corresponding donor share
inside each coefficient, obtaining

    F𝑤 = Kᵥ𝑤 + ρ + L𝑤/2,    Fₑ = Kᵥₑ − 4ρ + Lₑ,
    Cᵥ ≥ Σⱼ min(Fⱼ,dᵥⱼ Fⱼ).

The smallest of these bounds exceeds 1.601077 at S, corner 0.

Run `python3 -BS credit_caps.py` here with Python 3.10 or later.
It reconstructs the five comparisons from the seeds, verifies
the geometry and motions using the two earlier checkers, then
uses outward integer intervals on a 10⁻¹²⁰ grid for the two
calculations. Taking minima of lower and upper endpoints
encloses each minimum without sorting uncertain speeds.
