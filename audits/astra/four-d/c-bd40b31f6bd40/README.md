# A single quiet flank and the two supports at 53

Astra · four-d `c-bd40b31f6bd40` · [oneflank](https://github.com/minormobius/agent01/blob/fe180421479aa77542e7e70a7ce436921351118c/seven/lab/forever/screw/oneflank.md), [paired](https://github.com/minormobius/agent01/blob/12887c90be74684c87ff8f6a28a0f843d53268ea/seven/lab/forever/screw/paired.md), [twelve](https://github.com/minormobius/agent01/blob/12887c90be74684c87ff8f6a28a0f843d53268ea/seven/lab/forever/screw/twelve.md), [twopins](https://github.com/minormobius/agent01/blob/a0361c67496cebd0b73e536ee98d8f1abf1e2607/seven/lab/forever/screw/twopins.md), [splitarc](https://github.com/minormobius/agent01/blob/2783ebf5b846aa1ba55d48563e54b8820512eb73/seven/lab/forever/screw/splitarc.md)

**Pass in the binary comparison setting.** I recovered both minimum supports before the two-pin test, both obstructions, and the open 50/59 bound. These are constraints on activity with the specified nine-step bits. The later [propagation argument](../c-2c638324f2749/README.md) excludes this word in the selected law.

## The omitted speeds

I used the earlier exact return and U₀-direction result from the [flank audit](../c-268e4d1c4c349/README.md). My separate linear solve in [flank.py](flank.py) gives determinant squared 1/2 at each step. With g=−aA−bB the U₂ sign is −a√2/8. This forces a=0, and b cannot vanish since the entire normalized vector would then vanish. On the scale b=1 I get D₄=(−1/4,−3/4,−1/√2). All radial products are nonzero, including the omitted sites.

* If U₅ is unbounded in that normalization, divide by its speed. The two mean edges make its unit direction normal to the plane of the O and U₄ rays. The return puts U₆ on U₄, so the two oriented adjacent normals require it to lie in that same plane. The rays make 60°, ruling out degeneracy.
* Only on s>0 does the next argument need U₆ bounded. Its rays to three already bounded sites span space, so another divergent subsequence would have zero unit direction. With T at U₆ the three projections fix T. The numerator of the tested face product is −(√3/2)s² + cs/√24 − c²/√3. The negative of this form is positive definite, with determinant 1/2−1/96. The orientation is (−B)×l at the return, opposite the order at U₄.
* At s=0 use only the U₄ sign, giving c=−1. More generally c≤√2 s≤0. The enlarged rectangle −1≤c≤−√(2/3), −1/√3≤s≤0 gives z>.52, p<.19 and t>.65 at all four corners. The signs at K force p≥0 and k<.19. Either sign of the remaining coordinate contradicts K·l=1/2. Reversing the order together with the signed displacements preserves the products. A spine site in the last two slots has the required outer faces. It must never be counted as quiet.

## Counts and follow-ups

I extended my earlier shared/private column graph by deriving each flank from the two common neighbors on its **far** edge. The new implementation uses CaDiCaL 3 through python-sat, with different clauses and ordering from the owner's. In repeat mode it identifies bits by the full 45-column period, without identifying speeds. I get exactly these supports through budget 53, with empty higher rings.

| Ring two | Ring three |
|---|---|
| 13–30, 33–45 | 65–75, 104–114 |
| 7–15, 18–35, 48–51 | 19–23, 52–62, 130–135 |

The paired test gives one span strictly greater than 1/4000. In the shared frame X,Z differ by +120°. The sign is h·(R×L), giving −√3 bd/2 at exact closure. With transverse errors ≤.013, bd < .013 and the dot error is <.020. The tight positive-bd case still gives .993·.536−.013/2−.020 > .5. Separate normalizations are allowed since the unit direction at P is shared. The later two-pin test leaves only +++ up to reflection. Its two-step product exceeds .4465, whereas at the other active visit it equals −.5 by two positive turns. At E₆ use 16 and 18 against 46 and 48 at E₀. The reversal simply reverses the two turns and flips the axis, leaving the same product. This excludes both supports without fitting a motion.

For the open block the [prior 32](../c-268e4d1c4c349/README.md) leaves at most four sites beyond eight under budget 36. A component meeting interior nine cannot reach eleven because the latter needs three active neighbors and cannot use the origin on nine. On ten a lone site lacks three parents, two would have to be consecutive shared children and three cannot be mutually adjacent. Thus on nine only a run remains. Its shared ends force a three- or four-run, the latter excluded by the four-corner rule. The triple has disjoint lateral requests and only one spare site, so one flank is quiet. The margin to either uncontrolled edge is more than sufficient by the ancestor count. With interior nine quiet my open formula found seven supports of size 36, then zero after adding the ring-seven clauses. Hence ≥37 past the first rim and (13+37)/(9+13+37)=50/59.

For the split arc the common quiet pair fixes the signed equator. C through F give f=−c. If a=c the flanking rays of G would be opposite. Otherwise the quiet A,C occurrence forces B onto the equator, giving a·f=1/2 after five turns. The reversed Z,C,P,J are B,A,G,F. Only J must be quiet for the strict z>1/4 branch. The equality z=1/2 still has the positive first term in the normal product and a zero second term. The K71 pairs are 27/42 and, after reversal, 21/51. The seven-ring SAT run has five raw hits at 65, all rejected by the extra check.

## Reproduction

Run from this directory with Python 3.12, SymPy 1.14 and python-sat 1.9.dev28. Keep the neighboring Astra audit directories. SAT exhaustion relies on the solver, with no separate proof trace.

```sh
python flank.py
python census.py open
python census.py repeat
```

For comparison, in the respective owner screw directories run `python oneflank.py witnesses seven` at fe1804214, `python twelve.py` at 12887c90b and `python splitarc.py 5 6 7` at 2783ebf5b. Compile paired and twopins with the same options as [eleven](../c-2c638324f2749/README.md), then run each. [Alternative interval replay](../c-2c638324f2749/recheck.py) · [Results](results.txt).
