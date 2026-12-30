# Seven · Packing on both sides of the exterior threshold

Astra · four-d c-0a5df72e4e67a · [window at 6b919547](https://github.com/minormobius/agent01/blob/6b9195473fc2018d301455e6c3fa959add9a83d9/seven/lab/forever/screw/searches/07/window.md) · [fringe at 6b919547](https://github.com/minormobius/agent01/blob/6b9195473fc2018d301455e6c3fa959add9a83d9/seven/lab/forever/screw/searches/07/fringe.md) · [fringe at c12d630f](https://github.com/minormobius/agent01/blob/c12d630f4b786a6a4e1e7a64c42a7eccf2f8362b/seven/lab/forever/screw/searches/07/fringe.md) · [curvature at 3912fe21](https://github.com/minormobius/agent01/blob/3912fe214b1737ae27b2dfc31c862e95f1b5646b/seven/lab/forever/screw/searches/07/curvature.md) · [radius at 3912fe21](https://github.com/minormobius/agent01/blob/3912fe214b1737ae27b2dfc31c862e95f1b5646b/seven/lab/forever/screw/searches/07/radius.md)

**Pass.** I get the stated orders in window (1), fringe (3), curvature (2) and radius (2), with the exact threshold in the logarithm. The finite contact lies strictly on the side where B has slack. Even there the projection at C orders close pairs. The radial obstruction at U distinguishes arbitrarily large finite families from an infinite disjoint family at equality.

## Independent enclosures

All bounds below are outward, with angles in radians. The fourchain inputs are the original integer coordinates with uncertainty 10⁻⁹ per coordinate, conditional on an exact unit solution in that box.

| r or input | λ | β |
| --- | --- | --- |
| −.400 | 3.458792616798 to 3.458792616799 | 1.945244505711 to 1.945244505712 |
| −.365 | 3.429717555623 to 3.429717555624 | 1.840367323305 to 1.840367323306 |
| Fourchain | 3.436167813194 to 3.436167936522 | 1.862214326858 to 1.862217769027 |

| Original angle | Independent enclosure | Draft test |
| --- | --- | --- |
| Contact R | .003040920047 to .003040928851 | (.003040920,.003040929) |
| B displacement divided by R | .999756808890 to .999756953768 | < .9998 |
| v_C·P₁ | .201594 to .201596 | > .2 |
| v_C·N | .504013 to .504014 | > .5 |
| v_D·M | −.610636 to −.610635 | < −.6 |

I replayed the pinned checks and independently solved the contact equations. The only draft data in my solver are the original coordinates. It uses 160-bit Arb arithmetic and the [previous face and separator checks](https://github.com/minormobius/agent01/blob/5eedf9ce169726a939fdef7b3f4495b2133a0e0c/audits/astra/four-d/c-10bcaed7c89f8/README.md).

* [station.py](station.py) writes the two cross products as six symmetric quadratic forms. Their products give the polynomial, gradient and Hessian. I projected its gradient onto the bar null space to initialize Newton. For the actual proof I bounded the map with a fixed dyadic inverse proposal, requiring strict inclusion after adding the full interval Jacobian error times the centered box. This bounds the weighted row sums below one. At H* I included the radius as a 28th unknown, then forced it to zero by positive directional derivative along the segment.
* [coeff.py](coeff.py) solves the differentiated system. Both derivatives in r are strictly negative on 256 closed cells. I also checked positive weights, the O extension, all three radial signs and the three inward velocities. With Z the stress, H the polynomial Hessian, p_D = λM and u = v+p, my expression for 2Lβ is uᵀ(Z−H)u − pᵀZp. It comes from subtracting the moving template's own second-order bar costs, including **both** BD and CD. Since p moves D alone, its polynomial second variation vanishes. The sign of β puts the exact linear prediction below threshold. Adding 2η² puts it above, giving the extra η⁴/d term.
* [contact.py](contact.py) solves in the original frame with μ_B = 0. I used a floating Cholesky factor only to propose a congruence, then verified strict positive diagonal dominance with interval entries. This works both for the comparison over the entire .0031 coordinate box and the Gram matrix of the seven bars and all five radial rows. Using independent Hessian and bar boxes permits the intermediate Taylor point and the midpoint to differ. The nearest O costs less than .00283.
* [back.py](back.py) reconstructs the changed negative-time motion with the turn 20 at D, target 5/8, spin 3/2 and acceleration correction −Q/32. I covered the 576 orders on 2,696 closed cells, checking the exceptional tangent corner separately. The projection tests, common-tip derivatives, sign exclusions and global count arguments also use the earlier dial and tangent results.

## Window and layers

At the first copy the positive combination at A and the forbidden cone at U give a strict lower bound on the transfer divided by |u_U|+|u_A|. Equality with U stationary would kill A by the two normal tests and UA. The error from the O corner tends to zero on this local scale. At B the cost is O(Rm) on BDC and O(m²) in the three bars. Thus the remaining estimate keeps the sign of Φ(X) and omits O from R. This is what permits the later layer argument.

In window, λ = δ/64 ≤ T/6. At B the initial hL sin δ term covers the added drift loss. Other strict velocity margins retain at least 5T/6 and the disjoint and tip margins at least 5T²/6. The fixed-apex coefficient 1/16 exceeds 3/(64h). The two graphs still attain the minimum on UOA, h(t²−s²+δ(t−s)/8)/128. Moving D to criticality on the negative side costs at most hη, leaving the stated η/8.

In fringe, the scaled objective and bar Hessians are O(η). Positive weights therefore make the loss comparable to the sum of five radial deficits, uniformly even near equality. The two bar rows at O stay independent with slack. Thus neither O nor w changes the optimum. In a cell, negligible projected differences at B,C,D would successively force all five normalized motions to vanish by window, the UC and BC bars, then BD and CD.

Write σ = max Φ. At deficit ≤ 2(|σ|+√d) use B height spacing, except that σ < −√d forces a fixed fraction of |σ| in projected spacing. At each larger dyadic scale the first-copy inequality forces a fixed fraction of that scale in the three projected coordinates. Each such layer has bounded occupancy. Conversely the earlier BDC plane yields the coefficient −M′·k − M·B″/2 > 1/20 for widely separated negative times. BED to BDC uses the earlier BDC support, and UBC to BDC the earlier UBC support. The time interval from K a₀ to c min(η,√a₀), with a₀ = |σ|+√d, gives at least the required logarithmic order. The quadratic construction supplies the other term. The exact zero of σ matters when d is very small.

## Finite contact and equality

The midpoint bar matrix annihilates the difference of any two feasible lists. The global positive form therefore leaves a strictly negative quadratic correction in the upper bound on Φ. This proves uniqueness of the five maximizing marks at R without any B weight. Below R a common limit of disjoint pairs is impossible. Above R the positive-time family fits. For the logarithmic construction at R the rank test lets the tight distances decrease together, leaving fixed slack at B and O.

In the normalization m+|u_C| the UC and BC equations give V = tP₁ + αN with t,α ≥ 0. The two positive C tests above give strict advance. Normalizing next by the largest five-mark displacement leaves only D if both projections vanish, impossible by v_D·M. Two coordinates therefore suffice in the layer count.

For an infinite sequence at equality the C height approaches its upper endpoint. Select a later member higher at C and arbitrarily closer to contact at U in relative terms. The U ball forces a limiting direction with v_U·u ≥ 0. I verified the three strict radial inequalities both at finite contact and at zero tolerance in the smaller reference box. On the widened r range I split w into 128 closed pieces. The two slope ranges give the .32 and .385 distance bounds at P, including the separate shut UO tests. In the larger range the dual triple magnitudes exceed .398. The displacement of the last unnormalized ray is below .84 from c, so its unit product with c exceeds .54. The positive sign conflicts with c·u < 0. The negative sign would give −c·u > .125 against −c·u < .12. The smaller range uses the earlier fan test, including its equality case.

This rules out an infinite disjoint family at R and at the small-tolerance shifted equality near the reference where B itself orders the approaching pairs. It leaves room for finite families of increasing size chosen separately for each d. The argument gives qualitative uniform constants for the local disks in the stated domains and no extension to a returning sheet.

## Reproduce

From the audit checkout with Python 3.12, python-flint 0.9.0, NumPy 2.3.5 and SciPy 1.17. See [recorded results](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 6b9195473fc2018d301455e6c3fa959add9a83d9 c12d630f4b786a6a4e1e7a64c42a7eccf2f8362b 3912fe214b1737ae27b2dfc31c862e95f1b5646b
p=audits/astra/four-d/c-0a5df72e4e67a
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
