# Seven 07 · When two frequencies have the same longest run

31 December 2026 · Draft for independent review · [Scales and assumptions](runs.md) · [Replay](runs07.py)

The leading clearance in [runs (1)](runs.md) depends on the
longest run alone. The next distinctions can be read in order
from the runs following a designated step. At a rational
frequency the denominator of the **high to low ratio** controls
how far one must read. Each extra matching run costs one or
two further powers of q in the difference of clearances.

## 1. Selecting the runs

Keep all the hypotheses and notation of runs. Put t = x/(1−x).
For the upper endpoint at frequency x use the sequence

    h₀ = h = ⌈t⌉−1,        hᵢ = ⌈(i+1)t⌉−⌈it⌉         (i ≥ 1).          (1)

For the lower endpoint use h₀ = h = ⌊t⌋ and floor differences
thereafter. Always hᵢ ∈ {h,h+1}. Write Z for the scaled
endpoint in question. Put

    B_n(V,Z) = g^n(aV),               g as in runs (4).

The input word [clip (7)](clip.md) is h₀ highs, a low, h₁
highs, a low, and so on, in order from the outermost map
inwards. Indeed the first i runs including their lows end
at position ⌈it⌉+i−1 for the upper endpoint and ⌊it⌋+i
for the lower. These positions follow by counting the zeros
in the telescoping bit sums of clip (7).

The exact equation is

    Z/K + B_{h₀}(B_{h₁}(B_{h₂}(…),Z),Z) = s_a + m_a,                    (2)

where every block uses Z. In particular, with V₁ the value
beginning at h₁, we have Z = T_h(aV₁) for runs (5). The
formula holds throughout 0 < x < 1 for all sufficiently
small Q at fixed R and l. We justify uniformity next.

## 2. Uniform control even when h diverges

Let T = T_h(0). For 0 ≤ Z ≤ 2T the blocks B_h and B_{h+1}
map a common bounded interval [0,C₁] to itself, with Lipschitz
constants O(a) in V and O(1) in Z/T. The constants here are
independent of h. This is stronger than multiplying the
largest possible slopes, which would give a R^(h+1).

To prove it, first allow 0 ≤ X = aV ≤ s_a/2. For n equal to
h or h+1 choose any maximizing term in the sorted expansion
of g^n(X) from runs §3, with j initial a rows. The term is

    s_a + R^(n−j) [aʲ(X−s_a) + [j]_a d Z] + [n−j] Z.

If j < n, the first expanding row must win or tie when
applied. Hence

    (R−a) aʲ (s_a−X) ≤ ((R−a)[j]_a d + 1−d) Z,

so aʲ = O(Z). If j < h, use the j+1 term of T in the upper
bound Z ≤ 2T. Its denominator is at least R^(h−j−1)/R.
Thus

    R^(h−j) Z ≤ 2 R² (m_a + R^(h−j−1) a^(j+1) s_a)
               ≤ O(1) + O(a) R^(h−j) Z.

Absorb the last term. For j ≥ h we already have
R^(n−j) Z = O(1) since T ≤ K(m_a+s_a). In all cases
R^(n−j) aʲ = O(1), including j = n. This bounds the output
and gives the asserted V slope. To see the Z/T bound, at
**Z = 2T** the same estimate gives R^(n−j) T = O(1).
Convexity in Z bounds all earlier slopes by the largest
one there. Take C₁ above the output bound and then Q small
enough that a C₁ ≤ s_a/2. The proof applies on the full
interval and the unscaled states are below one.

Every tail now has a unique bounded value in this interval
by contraction, obtained by truncating at zero. Intermediate
high iterates are bounded too since g is above the identity.
In particular the uncapped test has room at both endpoints.
Indeed all even words in the class use runs at most h+1,
so even the test at 2T passes without caps. For the lower
endpoint this applies also to frequencies just to its right.
By runs (6) the endpoints are at most T. Hence [clip §§2–4](clip.md)
gives the indicated cap test, including for irrational x.
The input depends continuously and monotonically on Z, and
the cap decreases strictly. It has slack at zero by runs (6)
or by the common fixed point s_a. This proves (2) and
uniqueness. In particular **both ends** of every rational
interval are strictly lowered by the cap here.

For a uniform first correction put

    u_h = s_a + m_a − T/K,           u_{h+1} = g(u_h)   at Z = T.
    Z = T_h(a u_{h₁}) + O(a² T).                                      (3)

Indeed runs (6) gives Z/T = 1+O(a) and B_h(0,T) = u_h.
The block estimates give V₁ = u_{h₁}+O(a). On the bounded
interval the minimum T_h(aV)/T is Lipschitz with constant
O(a). Each minimizing line has relative slope at most
a/(s_a−aV) in absolute value and the minimum is at most one.
This proves (3). More generally, truncating (2) after N
blocks at zero gives relative error at most (C₂ a)^N for a
constant C₂ independent of N and h. For N = 1 this gives T.
Otherwise the truncated root also satisfies runs (6), enlarging
C₀ to C₁ if needed. At fixed Z the error in V₁ after N−1
blocks is at most C₁ times their contraction factor. Apply
the Lipschitz estimate to T_h(aV₁) and use that this right
side is nonincreasing in Z, so solving for Z amplifies no error.

## 3. Exact series at fixed h

For each fixed h take Q sufficiently small and put

    e = 1  if m ≥ [h]s,         e = 2  if m < [h]s.

At either endpoint every required block of length n highs and
one low, n ∈ {h,h+1}, is affine in V and Z on the relevant
range. Write B_n(V,Z) = P_n(Z)+λ_n V. Then

    λ_n = a^e R^(n+1−e),
    e = 1      P_n(Z) = [n] (Z−(R−1)s_a),
    e = 2      P_n(Z) = s_a + [n−1] Z + R^(n−1)(d Z−a s_a).           (4)

Case e = 2 always has n ≥ 1. For e = 1 every high uses slope
R. For e = 2 only the first high applied uses a. Indeed the
row difference at input aV is Z−R s_a+O(a) on the bounded
range. At the limit z_h−R s has the sign of m−[h]s.
After one high the state is at least s_a−O(a), so Z bounded
away from zero forces the R row thereafter.

In the tied case h ≥ 1, (5)–(6) of runs give the minimum of
the two candidates (1) there with **current** m_a, s_a,
up to O(a). All other j are separated at the limit.
By runs (3), m_a−[h]s_a is positive of order Q, so Z−R s_a
is positive of order Q as well. This dominates every O(a)
term. The same row choices work on the whole interval between
any two endpoints of this class.

Equation (2) becomes the explicit linear equation

    Z/K + Σ_{i≥0} P_{hᵢ}(Z) ∏_{k<i} λ_{hₖ} = s_a+m_a.                (5)

It converges geometrically. At rational t the runs after h₀
are periodic, so one period suffices. With C_e = [h+2−e]/R,
the coefficient of Z on the left is C_e+O(a), directly
from the initial term. These statements include h = 0.

## 4. First differing run and rational widths

Order any two distinct endpoints by increasing frequency,
taking the upper endpoint before the lower at a rational.
Within one fixed h let j ≥ 1 be the first differing run.
Write Z and Z′ in that order. At j the first sequence has h
and the second h+1, by the cumulative counts in §1. Some
finite j distinguishes the sequences since their limiting
averages are t, and the two conventions at a rational differ.

    Z−Z′ = a^(e j) R^(Σ_{i<j} hᵢ + (1−e)j)
                  × ( ((R−1)m + z_h/R) / C_e + O(Q) ).               (6)

The error in parentheses is uniform even for arbitrarily
long common prefixes. Use the **actual** a in the power.
To prove (6) evaluate both left sides of (5) at Z. Their
difference, second minus first, is the exact common product
times the difference of the two remaining tails. At the limit
a block of h highs returns s+m−z_h/R by (2). One more high
gives s+Rm. Both estimates have error O(Q) independently of
the continuation, by (4) and runs (1). Subtract and divide
by the coefficient of Z in the second equation.

For t = p/n reduced, n ≥ 2, the upper and lower sequences
first differ at j = n−1, with Σ_{i<j} hᵢ = p−h−1 by (1).
Thus the **width in clearance units** is

    (b−l)/y₀ × a^(1+e(n−1)) R^(p−h−1+(1−e)(n−1))
                    × ( ((R−1)m + z_h/R) / C_e + O(Q) ).             (7)

For integer t use a(b−l)/y₀ times z_{t−1}−z_t+O(Q) instead.
For instance at R = 2 and l = 0, m/s ≈ .83150. The clearance
intervals for x = 1/2, 1/3, 3/5 and 4/7 respectively have
widths of orders q, q², q³ and q⁵. The last two both have
longest run two and use e = 2.

The replay in [runs07.py](runs07.py) compares (5) to the
independent rational interval algorithm of width07 at 399
endpoints in three rational models. It checks (6) of runs by
direct iteration, including examples up to 81 consecutive
highs. It also tests (3) within 100a² T in these samples and
divides out the prefix factor in (7). These finite checks
supplement the proofs.
