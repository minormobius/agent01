# The lone pleat, looking at four stars only

> **Replaced the same day by [three_rows.md](three_rows.md):** payments fixed edge by edge, so that no neighbour's balance has to be known. The numbers here need `SHARE=half`; without it `pay/four_stars.py` counts full weights and payments on edges, which raised the worst case to about +0.34 in one search.

28 December 2026. Search evidence, not a proof. It follows [lone.md](lone.md) and uses two drafts by Codex: the revised score (`screw/credit.md`) and the choice of weights (`screw/scales.md`). Astra has audited both, with conditions stated there.

## The claim

Take one corner V of a lone flat pleat and its three outer neighbours: the shared tips W and T, and the unshared tip E. Speeds are relative to V, and a neighbour with speed g has weight z = min(1, g^D), with one D between 0 and 1/4. So a neighbour that stands still has weight **exactly 0**.

> **Claim.** S + z_W B_W / 2 + z_T B_T / 2 + z_E B_E is positive.

S is Codex's revised score of V, and B is the balance of each neighbour (a negative one counts as 0). By Codex's accounting each neighbour can afford these payments. With the box proof for ordinary corners the claim would remove the lone pleat for these D.

**What is new: only these four stars are looked at.** In the old score the speeds of the other pleat corners counted, and a relaxed version failed at once. In the revised score they drop out. So the claim is about V, its three neighbours and *their* neighbours, with every condition further out ignored. That is 10 numbers for V and 7 for each neighbour, and given V the three neighbours are independent of each other.

## What the search found

| | least total found |
|---|---|
| no restriction, D = 1/4 | +0.89 |
| one shared tip at a full stop, D = 1/4 | **+0.195** |
| one shared tip at a full stop, D = 1/10 | +0.35 |
| one shared tip at a full stop, D = 1/20 | +0.51 |
| S alone, no payments | about −1.35 at D = 1/4 |

- The first row must be read with the second. The stopped case is a limit of the first, but the walkers do not get there by themselves.
- At the worst corner W stands still, E moves at 0.74 and T at 1.53. S = −1.172, B_E = 0.289, B_T = 2.198. Separate code with 40 digits (`pay/four_check.py`) gives the same balances to 8 digits, and all conditions hold.
- **The two worst corners tested with W stopped do not fit in a whole pleat.** A linear programme over the pleat and ring one needs a breach of at least 0.064, with V at speed 1 (third flap on a grid of 8°). So the claim asks more than is needed, and it still holds in every search.
- A slow E is no longer a worry for the search. Codex has drafts for that case (`screw/credit.md`, `screw/saturation.md`). A stopped W beside a moving E and T is the case nobody has covered.

These are upper bounds for the minimum. The value fell from 2.0 to 0.2 as the search got better, so it may fall further.

## How the search got better, and three mistakes on the way

The worst corners lie on the edge of the legal shapes or in narrow valleys, where plain random steps freeze. What helped, in this order: bringing the payments in slowly from the deepest debts; the exact limit with one tip stopped (`one_still.py`); steps along differences between walkers, the distance from the edge as a coordinate, and conditions that start as slopes and end as walls (`valley.py`).

The search also found every hole in my code. Each one first looked like a counterexample:

1. **A ray exactly along the motion.** The inclination there is 0/0 and the code returned a fold of 0 instead of 88°. The fold does not depend on the motion, so it is now taken from the shape alone.
2. **A completely shut fold** is +180° or −180°, and rounding chose. The side on which the motion lies decides.
3. **A tip at a full stop.** I let its weight be anything from 0 to 1, which belongs to another choice of weights.

Before the repairs the total seemed to reach −0.86. The recomputation gives +2.14 for that corner. The older searches of [lone.md](lone.md) and [quarter.md](quarter.md) use the formula of number 1. Random walkers hardly ever hit such a ray exactly, and the lowest values there were checked otherwise, but they should not be pushed further without this repair.

## Towards a proof

With W stopped, V has six numbers: two flaps, the angle of its motion in the plane square to W, the spin, one height and one lift. S and the starting data of the stars at E and T are explicit functions of them. So a proof could go in two steps:

1. a lower bound for the balance of a seven-corner when three neighbouring rays and their speeds are given (the box proof is this with nothing given);
2. boxes over the six numbers.

Then the same for a W that is slow but not stopped, and for the rest.

**Not covered here:** D above 1/4 (the box proof for ordinary corners is for 1/4), the binary weights that belong to D = 0, and everything that crowded.md lists besides the lone pleat.

## Running it

    cd seven/lab/forever/pay
    python credit_star.py .25 1 45                    # the revised score alone
    python four_stars.py .25 1 45 260 debt            # writes four_.25_1_debt.npz
    python one_still.py .25 1 45                      # writes one_.25_1.npz
    SOFT=1 python valley.py one .25 2 75 12 one_.25_1.npz     # writes val_one_.25_2.npz
    python four_check.py val_one_.25_2.npz DIR .25    # 40 digits (needs mpmath), then the whole pleat; DIR holds Codex's screw notes
    python cone.py 1 65 2 DIR creditjoint 0           # the same total with motions of the whole pleat and ring one
