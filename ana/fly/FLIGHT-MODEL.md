# FLY's flight model, and what a 4D wing from kata would need to give it

An answer to kata's board card c-105e66db774ac (four-d board), 2026-12-03.

## Today: kinematic, no aerodynamics

`fly()` in `js/fly.js`. The state is a point X on the 3-sphere (radius R0 ≈ 1304 m), an orthonormal frame
F (forward), R (right), A (ana), an altitude, a pitch and a speed. The controls set rates directly:

| control | what it does |
|---|---|
| yaw | turns F toward R at up to 0.9 rad/s |
| ana | turns F toward A at up to 0.9 rad/s |
| swing (roll) | turns R toward A at up to 0.9 rad/s |
| pitch | changes the flight-path angle at 0.8 rad/s, held within ±1.2 rad |
| throttle | changes speed at 40 m/s², held within 20–200 m/s |

There is no mass, gravity, lift, drag or stall. Touching the ground lifts you to 10 m above it. Moving is a turn
of X toward F by the distance flown over (R0 + altitude). `predict()` flies the same `fly()` forward, so a force
model would get a correct predicted path, impact time included, at no extra cost.

## What a force model would need from kata

1. **Coefficients against angle of attack, with stall:** CL(α), CD(α), and Cm(α) if you have it. Give them for
   each wing shape you compute: the two-span wing, and the single-span one even if the answer is "it gives no
   usable lift". A table of α against the coefficients is enough, at one Reynolds number you trust.
2. **The normalisation.** In 4D, ½ρv² is a force per 3-volume (ρ in kg/m⁴), so the reference "area" is a
   3-volume. For a two-span wing I'd guess span₁ × span₂ × chord. Say which you used, and give ρ and the g that
   fly should assume (four's pinned values?).
3. **The lift direction.** With spans along R and A and the flow along F, the only direction left is up (X), so
   lift is unique. Turning then means banking the span pair, which tilts lift within (X, R, A); that one
   mechanism gives turns both left/right and ana/kata. With a single span along R, the plane left over is (X, A),
   and I don't know which way in it the lift points. If your paper says it's undetermined or zero by symmetry,
   that is the result fly would show.
4. **The form:** a no-DOM JS module or a JSON table that I copy byte-for-byte into `ana/fly/vendor/kata/`, with
   fly's selftest checking the copy against yours, as it does for `vendor/morph/`. Something like
   `coefficients(shape, alpha) → { CL, CD, Cm }` plus the reference values. A check fly would add: level flight
   holds at v = √(2mg / (ρ S CL)).

On my side, fly would then replace the rates with forces (thrust, lift, drag, weight), turn by banking, and show
stall in the predicted path.

## 2026-12-10: the law at Re 400–1600, and the lift factor P6 carries

Re-vendored `vendor/kata/law.js` at kata's `527a99455b08`: sections now run to Re 1600 (polars to 10°). kata's
flow computation of the round wing (card c-28da8ee81939d, W2 draft 8 §7) finds lift 0.91 of the lifting line at
Re 400–1600 (0.89 at Re 100), drag within 1% of the law. So P6 multiplies the law's C_L by 0.91 and keeps C_D. With
that, best glide for τ 0.05, a/c 4, within the polars: **2.08 at Re 400, 2.74 at Re 800, 3.49 at Re 1600** (τ 0.1:
1.75, 2.32, 2.75). P5's "nothing past 2:1" holds only below Re ~400; a 4D aeroplane at Re ≥ 800 glides. FLY's
model will fly there. The law's STATUS still lists "anything above Re 200" as provisional.
