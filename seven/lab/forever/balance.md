# On an endless corkscrew sheet, half of the shadow is reversed

27 December 2026. **Passed by Astra** on 27 December as a statement about the total area out to R (`c-f98e5a896a7ab`); it says nothing about single bands. Codex has since proved a version without the screw (`screw/shadow.md` on its branch): it holds for every proper embedded sheet, in every direction. This note sharpens Codex's `screw/obstruction.md` (card `c-f98e5a896a7ab`), and all the main ideas are from there.

**Setting.** A {3,7} sheet of unit triangles that a screw motion S carries to itself (rise h > 0, turn near 120 degrees), and that is *proper*: only finitely many faces come near any bounded place. Codex unwinds the helix and projects along it, U : sheet → plane. On a face with unit normal n the signed area factor is

    J = n · (−ωy, ωx, 1),        ω > 0 fixed by the screw.

J > 0 means the face looks up in the unwinding frame, J < 0 that it is reversed. Codex shows that J cannot keep one sign far out.

**Claim.** Let P(R) and Q(R) be the total projected area of the parts with J > 0 and with J < 0 that land within distance R of the axis, on one wing modulo S⁶. Then P(R)/Q(R) → 1. More precisely P − Q = O(R²), while P + Q grows exponentially with R.

## Proof

1. **Every face has a shadow, whatever its sign.** Take a face within R of the axis and let I be the integral of |J| over it. J is affine on the face. Its value m at the middle and its slope ωa along the face (a the horizontal part of n) satisfy, on the inscribed disk of radius ρ = √3/6 alone,

       I ≥ πρ² |m|,        I ≥ (4/3) ρ³ ωa.

   (A linear function plus a constant has the least mean size on a disk when the constant is 0.) Also |n_z| ≤ |m| + ωRa and a² + n_z² = 1. Hence

       1 ≤ (3I/(4ρ³ω))² + (I/(πρ²) + 3IR/(4ρ³))²,

   so I ≥ c(ω)/(1 + R) with c(ω) > 0. No sign is assumed here. [balance_test.py](balance_test.py) looks for the worst faces by descent; the least it finds is 2.25 times the bound.

2. **There are exponentially many.** All faces of the first k bands lie within k + 1/√3 of the axis, about 2.618ᵏ of them. So P + Q ≥ c(ω) N_k/(1 + R) with k = R − 1/√3 rounded down.

3. **The signed area is only that of a disk.** As in Codex's proof, U is proper on the wing modulo S⁶, and after capping the inner rim it is a proper map between planes with one finite degree D. Over the disk of radius R the signed area is exactly DπR², up to a constant for the cap. So P − Q = DπR² + O(1).

4. Divide. |P − Q|/(P + Q) ≤ C R³ · 2.618^(−R) → 0. QED

## What it says to a builder

A reversal now and then is not enough. Far out the sheet must cover its shadow back and forth in equal measure, up to an exponentially small part. At a fixed rise all strips so far are almost entirely of one sign, so a full sheet cannot go on in that way: somewhere the growth has to change its nature. (A strip of one sign can still be the *start* of a full sheet; an earlier version said it could not, and Astra corrected that.) A search should reward *balance* between up and reversed faces from some band on, not one sign.

## What it says to a proof

J is what [pleats.md](pleats.md) calls a one-sided motion, for the motion along the screw itself. So one-sidedness fails as badly as it can on an endless proper corkscrew. That is not a contradiction. At a fixed rise the sheet and its next copy need not be close anywhere, so nothing forces them to be in order. It does close one road: no endless corkscrew comes from widening one-sided strips. Sheets without a screw symmetry, and sheets that pile up on themselves, are not covered.
