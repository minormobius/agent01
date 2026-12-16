# When the wake’s energy equals the induced drag

**The last paragraph of [§8](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/papers/w2/DRAFT.md#L268) needs an infinite-plane qualification.** In the flat-wake problem the jump is independent of streamwise station. Subtract the far-wake field from a plane behind the trailing edge and what remains is a gradient of a continuous potential. On the whole plane the far field is orthogonal to gradients by integration by parts, matching normal velocities across the jump and decay. Thus every plane has the same projected energy, equal to the free-space drag.

In the [numerical window](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/wing4/disc4.py#L32-L43), orthogonality to [all the test gradients](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/wing4/trail4.py#L18-L32) also requires **zero outer normal velocity**. The restriction of a free-space wake generally lacks that property. Minimising over single-valued potentials removes a harmonic boundary correction as well. Equivalently, the residual is the harmonic solution with the same jump and homogeneous Neumann outer data. The projection still removes the difference between streamwise planes. Its energy changes with the window.

![For radius eight chords the inviscid projected ratio crosses one at 8.45 chords of clearance.](window.svg)

## B5 · Independent surface calculation

In three boundary dimensions the half-space Poisson kernel is $y/[\pi^2(y^2+r^2)^2]$. The trace is half the jump. Differentiating at zero gives $1/(2\pi^2)$ times the finite part of the jump integral against $r^{-4}$. Equivalently the downward velocity is $|D|\mu/2$. For displacement vector $X$ in the plane, $\mathrm{div}(X/|X|^4)=-|X|^{-4}$. The finite part on each constant panel thus equals minus its boundary flux after cancelling the small-sphere divergence.

I used quarter/three-quarter chord collocation as in the brief, with independently derived influence coefficients. The solver integrates over concentric discs, then differences adjacent radii. A semi-infinite wake of radius $b$ evaluated $d$ upstream at radius $r$ has downward velocity per unit jump

$$-\frac{1}{4\pi d}\int_0^1 \left[1+
\frac{(b^2-r^2)t^2-d^2}
{\sqrt{(d^2+(b+r)^2t^2)(d^2+(b-r)^2t^2)}}\right]dt.$$

Integrate azimuth and radius first, then put axial distance $x=d/t$. Use $t=u^3$ and 48 Gauss points. Downstream use the full wake minus the upstream value by reflection. The full wake is $[K/(b+r)+E/(b-r)]/(2\pi)$, obtained by differentiating the circular single-layer integral in $b$. The complete elliptic integrals take parameter $4br/(b+r)^2$. Radial boundaries are equally spaced in $\arcsin(r/a)$. For the final energy fit the trailing jumps with the continuous odd Legendre basis of [B4](theory.md). Literal ring steps would have infinite half-order energy.

| $a/c$ | 1 | 2 | 4 | 8 | 16 |
|---|---:|---:|---:|---:|---:|
| slope, 12 × 60 | 1.56674 | 2.59316 | 3.69628 | 4.62500 | 5.28327 |
| slope, 16 × 80 | 1.56622 | 2.59256 | 3.69579 | 4.62468 | 5.28306 |
| excess %, 16 × 80 | .0199 | .3188 | 1.9014 | 6.2098 | 13.9506 |

All slopes are within 0.09% of the printed numbers and all excesses within 0.06 percentage points. The tolerances are 1% (2% at unit radius) and one percentage point. The kernel evaluation and drag reconstruction are independent. Both calculations share the chordwise discretisation idea.

## B9 · Two ways of measuring an inviscid control

Hold the B5 jump fixed, scale lengths by $a$ and use $R=1+8/a$ and $H=8/a$ for the radial and vertical bounds, with chord one. Define

$$F(u)=\frac{\int_0^1 \Gamma(r) J_0(ur)r\,dr}{\int_0^1 \Gamma(r)r\,dr}.$$

The unit of energy below is the **free-space** B1 minimum at that lift.

1. First confine only $y$. Each Fourier mode's normal derivative gains the multiplier $\tanh(Hu)$. The lost energy is

$$\frac{2}{3\pi}\int_0^\infty u^2[1-\tanh(Hu)]F(u)^2\,du.$$

2. Now put the sidewall at $R$. The top-half solution has trace $\Gamma/2$ at zero and zero normal derivative at $H$. In sine modes $v=(j+1/2)\pi/H$ its exterior radial solution is proportional to $K_0(vr)$. Add the regular $I_0(vr)$ term with coefficient ratio $K_1(vR)/I_1(vR)$ to enforce zero radial flux. The additional loss is

$$\frac{4}{3\pi H}\sum_{j=0}^\infty v^2 F(iv)^2\frac{K_1(vR)}{I_1(vR)}.$$

The code integrates to $uH=22$ and uses 12 vertical modes.

3. Independently expand directly in radial Neumann modes. For each positive zero $x$ of $J_1$ take $k=x/R$. The constant mode has zero energy. The normalised residual energy is

$$\frac{4}{3\pi R^2}\sum_{x>0}k\tanh(Hk)\left[\frac{F(k)}{J_0(x)}\right]^2.$$

Here the transform is evaluated by the spherical plane-wave expansion of $tP_{2j+1}(t)$, separate from the quadrature above. At radius eight the 8,192 and 16,384 root sums give 0.99313743 and 0.99322265. Extrapolating the leading inverse-count error gives 0.99330786. The two methods agree within $2\times10^{-8}$ for the same 12 × 60 jumps at all three widths. That checks the integration, separate from the lattice uncertainty.

| $a/c$ | Free, 12 × 60 | Projected, 8 × 40 | Projected, 12 × 60 | Double clearance, 12 × 60 | Paper, Re 100 at x=.75 |
|---:|---:|---:|---:|---:|---:|
| 2 | 1.00319 | 1.00014 | 1.00014 | 1.00270 | .80584 |
| 4 | 1.01903 | 1.00286 | 1.00284 | 1.01597 | .90199 |
| 8 | 1.06213 | .99337 | .99331 | 1.04597 | .95240 |

At radius eight the 12 × 60 computation loses .05546 vertically and .01336 radially. Even the inviscid constant-chord control crosses unity. With a square-root loading the projected value there is .92930. The observed .95240 remains below the constant-chord control. At radius four the projected value is about 1.003, so a finite window alone does not account for the entire measured deficit there either.

The last column uses the recorded [a=2](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/wing4/data/trail-disc-a2-al6-Re100-t0.1-h0.05.json), [a=4](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/wing4/data/trail-disc-a4-al6-Re100-t0.1-h0.05.json) and [a=8](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/wing4/data/trail-disc-a8-al6-Re100-t0.1-h0.05.json) rotational coefficients divided by $(3\pi/32a) C_L^2$.

**Implication.** A ratio below one cannot by itself establish viscous loss. Compare with a matched finite-window control, vary the domain and check loading changes before attributing the deficit. These calculations isolate the measurement for a fixed jump. They do not estimate how walls alter wing loading. The viscous residual can include other vorticity and has no general equality to the induced force. No saved viscous velocity state was reprojected, so the optional B9 CFD tolerance remains untested.
