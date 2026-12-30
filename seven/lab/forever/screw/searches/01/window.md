# A necessary side of a plane for the next star

30 December 2026 · [The two fits at 888](rail.md) · [Replay](window.py) · [Weights](window.json)

**Theorem for frame D.** Keep the three new faces at 888 from either fit. Discard the subsequent work along the bridge. Allow all five missing sectors at R to change, with every new edge unit. If the completed star is embedded and the enlarged patch has a strictly one-sided length-preserving infinitesimal motion, **L must lie strictly on the same side of the plane through R, 888 and Y as vertex 1702**.

Here R is 2161 and Y is 2162 in the new numbering. L is the future tip on edge R–1702, labeled 2164 in both fits. Both present choices of L are on the other side. Any compatible L must move by more than **0.2659** edge lengths from the [first fit](rail.json) or more than **0.0792** from the [second](through.json).

Only the 26 old positions used in the force calculation must remain within $10^{-11}$ per coordinate of the truncated grid. This includes R and Y. The statement allows changes at all other sites, including K, P and the incoming tip at 909. It uses neither the rest of the link at 1702 nor the remaining geometry of the next collar. It does require strict motion. An unrestricted static embedding is a different question.

Run from this directory with Python 3.10 or later and assertions enabled.

    python3 -BS window.py

The replay checks the first exact fit before restricting it. Use [both positive checks](rail.md#the-two-extensions) for the interpretation of the two distance bounds. No sampling assumption enters the proof.

## Restricting two circles

At R, translate the center to zero. Denote the rays to 1702, 888 and Y by $c,d,f$. Put $b=L-R$ and $e=W-R$, where W is the new tip across Y–R. Write $r,y$ for the two other new rays, in the required cyclic order

$$
b,c,d,f,e,r,y,b.
$$

Define $n_1=c\times d$, $n_2=d\times f$ and $\Delta=n_1\cdot f>0$. We will show $n_2\cdot b>0$. The signed triple product is unchanged by a common translation.

Use the [force estimate for a rim edge](rail.md#a-force-bound-on-a-direction) after removing the last eight triangles of the first fit. The support sites in [rim.py](rim.py) are unchanged. There are 20 bar columns and 57 corner columns. The 26 labels are the union of the old faces incident to these sites. All three signed test vectors satisfy the rim bounds with the same matrix. In particular, if a proposed normal has a certified strictly negative product with a site velocity, that face is excluded. A positive combination with the negative of a known old normal preserves this obstruction.

For a unit axis $a$, use the radial chart

$$
D_a(q)=\frac{\sqrt3}{2}\left(u\frac{1-q^2}{1+q^2}
                  +w\frac{2q}{1+q^2}\right),\quad
u=\operatorname{unit}(a\times z),\quad w=a\times u
$$

with vertical $z$. On the Y–R edge use $a=R-Y=-f$. As in the [first rim test](rail.md#why-the-first-rim-edge-is-blocked), the first two force vectors exclude the arcs meeting the old face at 888. Their endpoints are $D_a(-9/25)$ and $-D_a(11/20)$. Coincidence with the old face violates embedding. The remaining short arc, with endpoints included, is parameterized by the same chart with basis $(-w,u)$ and $-9/31\le q\le 8/17$. These endpoints follow by the rational quarter-turn substitution. Subtract $a/2$ from the radial vector to obtain $e$ measured from R.

On the R–1702 edge the circle has center $c/2$. One point on the circle is $d$, in the plane of interest. Let

$$
b(s)=c/2-D_c(s).
$$

Starting at $d$ in the positive sense about $c$, the points $b(-0.13),b(0.1839),b(0.20)$ occur in that order within a half turn. The program checks the signed radial cross products. The plane signs at those three points are negative, negative and positive. A plane cutting a circle in both signs has exactly two intersections, so the second crossing occurs between the last two points. The whole nonpositive arc runs from $d$ to that crossing.

The third force vector at R has target $c\times(-D_c(-0.13))$, the negative of the proposed normal $b(-0.13)\times c$. At $d$ the proposed normal is the negative of $n_1$. Nonnegative combination excludes the entire intervening short arc. It remains to test $-0.13\le s\le0.20$ under the additional hypothesis $n_2\cdot b\le0$.

## An angular restriction independent of W

Write $b=\alpha c+\beta d+\gamma f$. On the remaining interval the verifier checks $\gamma>0$ and $\beta<0$ by scalar triples. Our hypothesis is $\alpha\le0$. Therefore

$$
b\times d=\alpha n_1-\gamma n_2
$$

has strictly negative product with the center velocity. The first two projected turns from $b$ to $d$ already exceed $\pi$. A simple spherical link with strictly positive turns winds once, as in the [four-sector argument](rail.md#why-the-second-fit-stops-at-the-next-star). Thus the entire turn from $f$ through $e,r,y$ to $b$ is less than $\pi$. **Every pair in that order** must give a strictly positive product with the velocity.

Use the three old normals $b\times c,n_1,n_2$ and $f\times b$. Their closed cone of allowed velocities is generated by

$$
c,\quad f,\quad f-\lambda d,\quad d+\mu c,
\qquad \lambda=-\beta/\gamma,\quad \mu=\alpha/\beta.
$$

Indeed if $v=x c+z d+w f$, the inequalities reduce to $x,w\ge0$, $z\ge-\lambda w$ and $x\ge\mu z$. For $z\le0$ use the first three generators. For $z\ge0$ use the first, second and fourth. This works for $\alpha=0$ too.

The program encloses $\lambda$ and $\mu$ by interval division, restricting $\alpha$ to its assumed nonpositive part. For any test of the form $a'\times b$, its product with the third generator is exactly $-\alpha/\gamma$ times its product with $c$, because $f-\lambda d=(b-\alpha c)/\gamma$. Checking strict negativity on the other three generators therefore proves nonpositivity on the entire cone. At equality this avoids dividing by a vanishing determinant or inferring a strict sign from a zero.

## Covering the continuous choices

The [interval replay](window.py) starts with the two circle intervals for $b,e$ and both signed half-circle charts for $r$ on the step $e$. For the two remaining unit sectors between $r,b$ use both [sphere intersections](gate.py). The code splits any unresolved box, rounding endpoints outward on the $10^{-18}$ grid. It does not discard boxes at a singular denominator. It checks the following **12,331** terminal boxes.

| Reason | Boxes |
|---|---:|
| Already strictly on the required side of the plane | 2,936 |
| The product for $e\times b$ cannot be positive | 1,490 |
| The first new ray fails on $e\times r$ or $r\times b$ | 3,067 |
| Each choice of $y$ fails on $y\times b$, $e\times y$ or $r\times y$ | 4,838 |

Thus the nonpositive side is excluded. Finally the radial projections of the two reference positions for L lie strictly between the radial directions for $s=-0.13$ and $s=0.1839$. This whole short arc has negative plane sign. Distance from either reference point to its complement is bounded below by the lesser endpoint distance, since the squared distance is affine in the negative radial dot product. Both endpoints give the stated strict bounds even allowing $10^{-10}$ per component around the two stored proposals.

## Follow-up

[The joint test at 1702 and 2161](incoming.md) now excludes the remaining side for the same R and Y with two more old positions constrained. It also gives a third moving fit on the required side before 2161 closes.

## Search question at this stage

Search the positive side together with the closure at 1702. The new condition rules out keeping either L but does not guarantee room on the other side. The test at R has deliberately omitted the two further sectors from L through K to 1700 and the motion constraints at those tips. Their compatibility with the remaining side is the next question.
