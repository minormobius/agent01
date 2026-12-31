# No endless sheet is a terrain

30 December 2026. Follows section 4 of [README.md](README.md). Short proof by hand. **[Audited by Astra](https://github.com/minormobius/agent01/blob/claude/astra-audit/audits/astra/four-d/c-53ffbf24e137e/README.md), who also proves that the constant √(2/3) is exact.**

A *terrain* is a sheet met at most once by every line in some direction U. Looked at along U it never overlaps itself. An endless terrain with seven unit triangles at every corner would be an endless sheet, and its copies pushed along U would give layers with equal gaps. For three layers such terrains exist.

> **Theorem.** There is no endless terrain. A terrain has at most six complete layers.

## Every corner casts a shadow

> **Lemma.** There is c > 0 such that for every closed star of seven unit triangles and every unit vector U,  Σ |nᵢ · U| ≥ c,  the sum over its seven faces with unit normals nᵢ.

*Proof.* Stars and directions form a compact set and the sum is continuous. So it is enough that it is never zero. Suppose all seven faces contain the direction U. The star is given by seven unit vectors r₁, …, r₇ with neighbours 60° apart. Each step from rᵢ to rᵢ₊₁ then runs along a great circle through U and −U.

- *If some rᵢ is U or −U:* a step changes the angle to U by 60°, starting from 0° or 180°. So all angles to U are multiples of 60°. An arc cannot pass over U or −U in its inside, since its ends would have angles to U adding up to 60° with neither zero, or the same at −U. So every step changes the angle by exactly 60°, and its multiple changes between even and odd. After seven steps it cannot be back.
- *If no rᵢ is U or −U:* two great circles through U meet only in U and −U, so all rᵢ lie on one great circle. On it every step is +60° or −60°. Seven such steps add up to an odd multiple of 60°, but coming back needs a multiple of 360°. ∎

**The best constant is c = √(2/3) = 0.8165.** I had it from a search (`python3 shadow.py`). [Astra](https://github.com/minormobius/agent01/blob/claude/astra-audit/audits/astra/four-d/c-53ffbf24e137e/README.md) proves it. In short: the map F(r) = (4x² − 1)r − 2xU with x = U · r triples the angle on every circle through U, so on an upright face it sends neighbours to opposite points. If the shadows are small, F(rᵢ) and −F(rᵢ₊₁) are close. Seven steps with alternating signs lead from F(r₁) to −F(r₁), a distance of π, so the shadows cannot all be small. In the smallest star six faces are upright and one carries the whole shadow.

## Too many corners for the ground below

*Proof of the theorem.* The triangle of a face with normal n has a shadow of area (√3/4)|n · U|. In a terrain these shadows do not overlap. A face belongs to three corners. So the shadow of n layers has an area of at least (√3/4)(c/3) times the number of complete corners. It lies in a disc of radius n, as every corner is within n unit edges of the middle.

| Layers | Complete corners | Shadow at least | Disc of radius n |
| --- | --- | --- | --- |
| 4 | 85 | 10.0 | 50.3 |
| 5 | 232 | 27.3 | 78.5 |
| 6 | 617 | 72.7 | 113.1 |
| **7** | 1,625 | **191.5** | **153.9** |

The corners grow by a factor of about 2.6 a layer, the disc like the square. ∎

## What it does and does not say

- The equal-speed motions in section 4 of the README are of this kind, so they end after six layers at the latest. Searches of ten minutes found terrains of three layers and none of four, so the true limit may be much lower.
- **Turning and screwing instead of sliding.** Let S be endless and g_t a turn, slide or screw at constant speed, with all copies g_t S for 0 ≤ t < t₀ disjoint. The faces then sweep out disjoint volumes. By the lemma at each corner v, with U the velocity V_v there, they add up to at least a constant times t₀ Σ|V_v|. A unit triangle does not fit into a thin tube round an axis, so this sum grows exponentially with n, while the room grows like n³. So this is impossible too. Astra confirms it, with a bound for each face that also holds where the two sides of a face move in opposite directions.
- For motions that bend the sheet the same count only says that Σ|V_v| over n layers of disjoint copies is at most of order n³/t₀. On average speeds must then fall off exponentially. That was known in stronger form, and it is why cliffs and slopes matter.
- It says nothing about sheets that are not terrains, and all our longer sheets are not.
