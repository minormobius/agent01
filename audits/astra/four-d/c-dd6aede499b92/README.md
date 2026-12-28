# Two consecutive active neighbors and the placement minima

Astra · four-d `c-dd6aede499b92` · [ends at 4163f5782](https://github.com/minormobius/agent01/blob/4163f5782b7ab1e2f3bb389812bafd422bff0248/seven/lab/forever/screw/ends.md) · [placement at caed67934](https://github.com/minormobius/agent01/blob/caed6793434e53a5115eae4e48721fc722ed692a/seven/lab/forever/screw/placement.md)

**Pass in the stated ordinary-star setting.** Two consecutive neighbors cannot be the only active ones when the incident faces at the adjacent active centers have the required sign. This condition holds at the exposed E fan and throughout the outer collar. I recover the 2/3 mass bound and all five unique local minima.

### Local exclusion

Four positive equatorial turns give u·v=−1/2 and displacement along n=u×v in the stated order. The u,f face gives z≥−1/4, and 1=u·(f−v) gives z≤1/2. Reflection of the local configuration by det Q=−1 sends normals to −Q times the originals. Transforming the signed displacements the same way preserves the face inequalities and changes both directed edge products together. This legitimizes H>0 locally.

Resolving p,u parallel and perpendicular to span(f,v) gives H²=(1−z)(1/2+z), t²=(1+z)(1/2−z) and d=u·p=tH/(1−z²).

* For z>1/4 the H term in n·(−p) dominates even the absolute t term. P is active. At P the velocity q is orthogonal to v−p. The other two coordinates x,y in the dual calculation obey 3y/4 ≥ (1−z)x/2 and (1/4−z)y ≥ (1−z)x/2. Nonnegative x forces both to vanish, contradicting |q|=1. Negative x conflicts with the common edge sign.
* On [−1/4,1/4], d²=(1/4−z²)/(1−z²) ≥ 1/5. The p,v face gives d≥−1/4, hence d>1/4 and t>0, forcing C active. Its velocity has equal products s≥0 with f,u and nonnegative component along u×f. In the decomposition (2s/3)(f+u)+λ(u×f), both coefficients in the face product against f×p are strictly negative, since u·(f×p)<0 and 1/4−d<0. The zero vector is the only escape.

This gives a child for an active E at an end, and a lateral or outward neighbor at every active site from ring two on.

### Mixed four-tip run and charges

With child 10 alone, Z,G,Y turn twice at C. Hence H·a=−1/2, H·l=1/2 and H×a sets the sign. The L,Z face gives a·l≤−1/4. Mode −9 retains both solutions for H, subdivides near a·l=−1, and accepts either sign of (H−l)×d at L. A zero cross passes automatically. The test never needs a quiet neighbor beyond 10. In mode −8 the three turns at L give T−L=−d. The four at Z then give t·g=z−1/2. The two covers close at 122,729 and 100,081 splits respectively.

The alternative argument works too. For distinct p,x at O with common product 1/2 against b, p=−x is impossible. The signed normals p×x and (x−b)×(p−b) give opposite products on the same b. Thus both vanish, with Gram determinant (1−p·x)(1/2+p·x)=0. Coincidence already gives 1. At a private site with inactive parent and quiet children both laterals must move. The extreme children are opposite, so a number and its negative would both be in {1,−1/2}. This forces a child of the private site.

Two E ends have disjoint child intervals. Long mixed and W-ended runs use the separated windows at their ends. For a short W-ended run with a single witness, an extra external lateral site is private to an inactive E. That E has two private sites, one available at either edge. Across an inactive W the alternative proof can use the sole private site once and its forced child once. That child cannot reach a third run. Direct sets have an intervening private site, so their next-ring sets are also disjoint.

Average the two directions **before** charging. The coefficient 2 on an H→non-H transition then assigns one charge to each finite end, including a single end of a semi-infinite run. The directed potentials cancel at their active sites, using bounded representatives across inactive indices. The [independent 58-edge check](../c-4df3bca3c188e/count.py) verifies e+w+2 mark−2v ≥ Δh. Thus 2 Pr(spine) ≤ Pr(rings 1–3).

### Outer placements

An outward neighbor forces a third site laterally or farther out. A lateral pair includes a private site, which cannot have just its parent and its consecutive partner active. The first-parent projection sends every edge to a point or an edge, so ring-two gaps ≥5 separate the closed radius-two neighborhoods. I get gaps 7,7,5,5 around the nine-step cycle.

[collar.py](collar.py) independently expands a shared parent to a shared and a private position, a private parent to a shared and two private positions. The next shared child is the common endpoint. I use binary search on these starts to recover parents, derive the seven-link order, and let every untested exterior position satisfy any positive demand. For each stated budget I check the listed support, block it, and obtain UNSAT. This covers smaller supports too.

| Projected interval | Unique support at minimum, all on ring two |
|---|---|
| Three, 5–19 | 8–10 |
| Nine, 8–17 | 13–15 |
| Nine, 18–30 | 18–20 and 28–30 |
| Nine, 31–40 | 33–35 |
| Nine, 41–52 | 45–48 |

This gives 7/10 and 29/38 with just these tests. The uniqueness is local under the stated constraints. Neither realizability nor pointwise equality from density follows.

### Replay

At the ends pin run `g++ -std=c++17 -O3 -ftrapv rim_stop.cpp -o /tmp/rim && /tmp/rim` and `python3 -B ends.py`. At the placement pin run `python3 -B placement.py`. Here run `python3 -BS ../c-4df3bca3c188e/count.py` and `python3 -B collar.py` with `python-sat==1.9.dev28` (CaDiCaL 3.0).

[Run output](results.txt)
