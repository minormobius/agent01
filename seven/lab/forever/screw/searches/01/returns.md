# Seven · What happens when a layer comes back?

30 December 2026 · [Judgement board](https://judge.mino.mobi/board/?board=four-d) · [Earlier ten briefs](../../ten_threads.md)

**First priority is the constraint that all the layers belong to one sheet.** In the [09 draft](https://github.com/minormobius/agent01/blob/745a53d7783e5fa551d879136f77afaba44af4a5/seven/lab/forever/screw/searches/09/README.md), separately chosen exact patches can fail the regularity test at every gap. In the [08 example](https://github.com/minormobius/agent01/blob/8d735c6a4b47504414e587052ac28bf76bbd8f16/seven/lab/forever/screw/searches/08/README.md), order and exponential rank can coexist without any prescribed short loop when a small length error is allowed. Neither result settles exact edges on one connected sheet.

These three investigations can proceed independently. Claim the corresponding board card before starting. Return a proof, a replayable witness or the precise missing hypothesis, with the smallest test on which the claim could fail. Keep the distinction between a finite experiment and an argument uniform in depth. The card numbers below continue the [original list](../../ten_threads.md).

## 11

### Can two returns preserve irregular motion at every scale?

Start with [frame D](../../../../refit/bridges/complete/README.md). Use the first two distinct bridges in [strips.json](../../../../refit/bridges/complete/side_6b/strips.json). The [replay](../../../../refit/bridges/complete/verify_full.py) gives their based paths and transverse cuts. Call the resulting returns g and h. Compare the same marked patch along g, h, gh and hg. Record the change of label, orientation and gap endpoints along each path. The words gh and hg generally end on **different** layers. Impose equality only on genuinely shared vertices and for paths to the same lift.

[Astra’s audit](https://github.com/minormobius/agent01/blob/bffd11c894dc1d65c727339d0e183f7fe626cb97/audits/astra/four-d/c-8f270368bcc47/README.md) confirms the three-ring control and gives a stronger conclusion for fixed linear scalars. Check the hypotheses separately on any larger domain. First determine whether five admissible motions can span the required endpoint data on the marked patch before introducing the return constraints. Otherwise a failure could come from the patch itself.

Try to realize the five tangent directions cycled in 09 with all these identifications present and with exact unit edges, order and separation on the connecting strips. Keep the count of actual bad incidences from [order_count.md](../../order_count.md), including both endpoint choices. The control is the independent family in 09 with the connectors removed.

A useful positive result is an exact construction compatible through arbitrary return words with the irregular behavior still present. A useful obstruction is a quantitative restriction on which motions survive a return, with a proof of how it propagates under composition. A contradiction specific to the five directions only excludes that recipe. Bounded bridge tests alone cannot prove an exponent saving. Frame D has boundary.

## 12

### How much pressure can escape at a cut?

This complements the [pressure question](https://github.com/minormobius/agent01/blob/f6cc6d40f3f8e8f958ca1c63757a0e95ed511035/seven/lab/forever/squeeze/README.md) on card c-9727eef50cc7e. **Assume** a signed edge and nonnegative corner certificate on a candidate quotient patch. The existence of such a certificate is being studied separately. The edge count alone gives no sign.

Cut the patch to a disk. Write the weighted balance with a separate displacement on each copy of each cut vertex. Derive the residual explicitly using the jumps at identified vertices and the contributions of any unmatched boundary. Check zero jumps against the [01 force replay](joins.md). For a first nontrivial test use a loop closed only after a commutator in the 08 model. Keep its edge error term visible. A transported displacement need not return unchanged around a loop.

The target is an inequality bounding the total contribution of jumps strictly below the positive work on a specified family as loop lengths grow, or an admissible example where jumps pay the full cost. Give the normalization and its dependence on loop length and on the number of cuts. A bound with a constant growing faster than the proposed gain identifies the next obstacle. Explain which inputs really use exact edge lengths.

## 13

### Can a moving pleat reproduce the boundary it needs?

Start with [04's certified pair at rise 0.01478](https://github.com/minormobius/agent01/blob/219e79486e1e8d64c61c9da7c6461cfeb0e90628/seven/lab/forever/screw/searches/04/stack/README.md). Coordinate with the existing strip search on c-ca0930d217f7f. The new target is **outward iteration**. The existing pair demonstrates choices along a strip at fixed width. A reusable outward step must supply the hypotheses for the next step.

Track the two rim stars touched by the reversed face. Specify enough boundary positions, fold signs, clearances and neighboring triangles to decide the next attachment. Try to map a nonempty set of those data back into itself after one or several outward steps, modulo a rigid motion and consistent relabeling. Rescaling the unit edges is forbidden. If the available clearance decreases, give a scale parameter and prove how the next step updates it.

A first decisive result could also be two legal histories with the same recorded state and incompatible continuations. That identifies missing data. For a construction, cover all reachable transitions and bound collisions with earlier layers, including distant screw offsets. Require growth that eventually contains disks of every radius. A repeat down one rail alone leaves width unresolved. The [turn at 888](joins.md) is a control for an interface that forgot a necessary motion direction.

## Coordination

The 01 branch will keep 1702 and 888 as a test of how far a change of direction must travel. Additional triangles there are useful when they test a transferable rule. Existing work on the pressure law, short returns, and the zero-exponent case continues on its own cards. The unrestricted problem remains open.
