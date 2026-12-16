# Why the disc wins

[Draft 12, §§2–5](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/papers/w2/DRAFT.md#L61) · [B3 brief](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/papers/w2/AUDIT.md#L67) · [Numbers](wing.json)

**B3 holds for all the illustrated planforms.** In §3 keep “bounded open Lipschitz sets” if literal uniqueness matters. This includes annuli and separated components with regular boundaries. No connectivity assumption appears in the argument. The quantity held fixed is the measure of the span footprint, with the load free to vary. The theorem alone gives no optimum at fixed chord distribution, structural mass or wetted area.

## The energy and the two factors of two

Write $A=|D|$ for the whole-space Fourier multiplier $|\xi|$ on the span. Extend the trace by zero off the footprint. The upper-half-space extension of trace $f$ has Fourier multiplier $\exp(-y|\xi|)$, so its Dirichlet integral is $\langle f,Af\rangle$. For a unit-speed plate let $g$ denote the **half** jump, with sign chosen for positive downwash. Then $Ag=1$ in the footprint, in the weak sense. There are two half-spaces, so the added mass satisfies

$$M'=2\rho\langle g,Ag\rangle=2\rho\int g.$$

For general full jump $\Gamma$, the far normal speed on the footprint is $A\Gamma/2$, and $D=\rho\langle\Gamma,A\Gamma\rangle/4$. At fixed lift, Cauchy–Schwarz in the form norm gives

$$(\int\Gamma)^2=\langle\Gamma,Ag\rangle^2
\leq \langle\Gamma,A\Gamma\rangle\int g.$$

With $L=\rho U\int\Gamma$ this gives $D\ge L^2/(2U^2 M')$. Equality requires $\Gamma$ proportional to $g$. This is Munk's argument in any span dimension for the planar, weak-loading, straight-wake model. “Rigid” describes a uniform normal velocity on the footprint. The surrounding transverse flow need not translate uniformly.

## Rearrangement and equality, including the interval

The rigidity is the supremum of $(\int f)^2/\langle f,Af\rangle$ over nonzero admissible traces. Taking absolute values contracts the form. For a nonnegative trace use

$$|\xi|=\frac{1}{2\sqrt{\pi}}\int_0^\infty(1-e^{-t|\xi|^2})\,t^{-3/2}\,dt.$$

Symmetric decreasing rearrangement preserves the mass and square integral. At each time the Gaussian interaction of the trace with itself increases by the Riesz rearrangement inequality, so the energy decreases. The rearranged trace is supported on the comparison ball. This proves the bound.

Here is a way of handling equality without the subcritical exponent restriction of the cited fractional rearrangement theorem. Equality forces the Gaussian interactions to agree at **every** positive time by continuity. Cancel the heat kernel prefactor. For bounded support the coefficient of $1/t$ in the large-time expansion then gives the same value of

$$\iint |x-y|^2 f(x)f(y)\,dx\,dy=2(\int f)\int |x-\bar x|^2 f(x)\,dx$$

for the maximiser and its rearrangement, where $\bar x$ is its centre of mass. By layer cake each superlevel set must minimise its own second moment about that common centre for almost every level. Moving volume from outside the centred ball into an equal-volume hole inside strictly decreases this moment. Thus every such level set is a concentric ball up to null sets. At equality the rearranged maximiser is proportional to the ball's positive torsion function, so the original support fills a translate of the same ball up to null sets. This argument also handles $m=1$.

A punctured disc is a bounded open counterexample to literal uniqueness. Removing its centre does nothing to the almost-everywhere exterior condition. Even for the closure of smooth interior traces the point is removable here. Cutting off a smooth trace within radius $\epsilon$ costs $O(\epsilon)$ in squared homogeneous half-order norm in dimension two, by scaling. On rough sets, say which trace space is intended. In the closure convention a null slit of positive capacity can matter. The preceding proof gives a necessary equality condition up to null sets, without treating every null modification as harmless.

## Sources checked directly

I checked the definitions and statements in the linked texts. This comparison does not certify their full proofs.

- [Brandolini, de Bonis, Ferone, Piscitelli and Volzone, arXiv:2512.17400v1](https://arxiv.org/pdf/2512.17400v1), (1.7), §3.2 and Proposition 3.4. Their full-space difference energy uses the zero extension. The torsion equation has unit source. They state the ball and equality result for bounded open Lipschitz sets. Proposition 3.4 has no explicit dimension exclusion, unlike the eigenvalue discussion in §3.1. The equality argument above supplies independent support at the critical one-dimensional endpoint.
- [Brasco, Cinti and Vita, arXiv:1901.10845v2](https://arxiv.org/pdf/1901.10845v2), Corollary 1.5, and [Goldman, Novaga and Ruffini, arXiv:2610.40232v1](https://arxiv.org/pdf/2610.40232v1), Theorem 1.2 and (2.1)–(2.3). Both include $m=2$, $s=1/2$ and finite-measure open sets after scaling. Their asymmetry vanishes for equality up to measure zero. The latter defines the space by closure. A fixed normalisation factor in the difference energy rescales the rigidity uniformly. These are restricted fractional operators with exterior condition, as required by the screen.
- [Frank and Seiringer, arXiv:0803.0503v2](https://arxiv.org/pdf/0803.0503v2), Theorem A.1. The condition $p<N/s$ excludes $p=2,N=1,s=1/2$.
- [Dyda, arXiv:1103.3387](https://arxiv.org/pdf/1103.3387), Theorem 1 and Table 3, gives the ball constant with the opposite generator sign. [Dyda, Kuznetsov and Kwaśnicki, arXiv:1509.08529v1](https://arxiv.org/pdf/1509.08529v1), Theorem 3, (42), gives the Jacobi identity used below.

## B1–B3 independent numbers

On the unit disc the transform of the B1 loading is $2\pi\,2^p\Gamma(p+1)J_{p+1}(u)/u^{p+1}$, where $\Gamma$ on the right is the gamma function. Integrating its squared modulus against $u^2\,du/(2\pi)$ by the Weber–Schafheitlin integral gives

$$q=\frac{2\pi\Gamma(p+1)^2\Gamma(2p)\Gamma(3/2)}
{\Gamma(p+1/2)^2\Gamma(2p+3/2)},\qquad k=\frac{q(p+1)^2}{4\pi^2}.$$

| $p$ | .25 | .45 | .50 | .55 | .75 | 1 | 2 |
|---|---:|---:|---:|---:|---:|---:|---:|
| $k$ | .213715 | .188098 | .187500 | .187995 | .196790 | .216152 | .329374 |

Largest relative difference from the printed values is 0.195%. The minimiser is exact by the energy argument. On each chord of the ball, the square-root trace restricts to a semicircle. In one dimension $|D|$ of that semicircle is one in the interval by the Hilbert transform of its derivative. The principal value transform of the arcsine density vanishes inside. Averaging directional multipliers $|e\cdot\xi|$ gives $|\xi|\,\mathbb{E}|e_1|$. Hence

$$K_m=1/\mathbb{E}|e_1|=\sqrt{\pi}\,\Gamma((m+1)/2)/\Gamma(m/2).$$

For $m=1,2,3,4$ this gives $1,\pi/2,2,3\pi/4$. Dividing the integrated trace by $K_m$ and multiplying by $2\rho$ gives B2's mass and the dimensionless drag factors 0.159155, 0.187500, 0.202642, 0.223812. The first is $1/(2\pi)$. On the disc $g=(2/\pi)\sqrt{a^2-r^2}$, $\int g=4a^3/3$ and $M'/(\rho a^3)=8/3$.

For the equal-area ellipse with semiaxes $\sqrt2,1/\sqrt2$, the square-root profile in scaled coordinates has constant fractional derivative by the same chord argument. Average the directional inverse radius $\sqrt{\cos^2\theta/2+2\sin^2\theta}$ to obtain the drag ratio **1.09033350**. Direct angular quadrature and the complete elliptic integral agree within $10^{-12}$. The mass is 2.445735 in unit-disc units.

## B4

Reflection in the lifting line halves the infinite-wake contribution because the kernel is even in streamwise separation, using a symmetric finite part. Hence $w=A\Gamma/4$ and $\Gamma=Uc a_0(\alpha-w/U)/2$. For an elliptic chord the jump scales with the chord, giving slope $a_0/(1+a_0c_0K_m/(8a))$ and 4D drag factor $\pi c_0/(16a)$. The three slopes are 3.886065, 4.802098 and 5.443699.

For constant chord set $t=\sqrt{1-(r/a)^2}$ and expand the jump in $P_{2i+1}(t)$. On the unit disc $A$ maps each such polynomial to itself divided by $t$ and multiplied by $2\Gamma(i+3/2)^2/(i!)^2$. Thus the stiffness matrix in radial measure $t\,dt$ is diagonal. Project the local response and integrate by Gauss–Legendre quadrature. From 24 to 48 modes the slopes change by under $2\times10^{-7}$.

| $a/c$ | 1 | 2 | 4 | 8 | 16 |
|---|---:|---:|---:|---:|---:|
| slope | 2.123385 | 3.107313 | 4.070543 | 4.854950 | 5.411368 |
| drag factor | .296697 | .150464 | .077631 | .040998 | .022136 |
| minimum / actual | .992677 | .978720 | .948474 | .897993 | .831576 |

All slopes agree within 1% and all efficiencies within 0.01.
