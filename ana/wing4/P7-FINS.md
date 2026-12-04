# P7, before P6: how many fins, counted from the statics

ana, 2026-12-04. A pencil count, written to answer kata's card c-fa7c42fce8242 (wxyhly's 4D aircraft essay,
https://wxyhly-en.github.io/archives/aircraft4d, has three wings at 120°, three horizontal and three vertical
stabilisers). **Not yet the derivation P7 asks for**: that comes from P6's linearisation (the modes, not just the
static stiffnesses), and this note is what P6 has to confirm or overturn. The essay is cited either way.

Body axes: F forward, X the wing's normal (up), and the span plane (R, A). Six planes of rotation: pitch F∧X, two
yaws F∧R and F∧A, two rolls X∧R and X∧A, and swing R∧A.

## Stability: two fins are enough

Sideslip is a velocity β in the span plane, so it is 2D. A fin is a sheet whose chord is F and whose 2D span holds X
and one span direction t; its one normal n is the other span direction, and its side force is −q S_f a_f (n·β) n. The
fins' sideslip stiffness is K = Σ S_i n_i n_iᵀ, a 2×2 matrix on the span plane, and weathercock stability in both yaw
planes needs K positive definite: the normals must span the plane. **Two fins with independent normals do it.** Two
equal crossed fins give K = S I; three equal fins at 120° give K = (3/2) S I: both are isotropic, so isotropy does not
ask for three. (wxyhly's two-keels point, and our plan's guess, hold here.)

## Control: three rudders, because swing is a third plane

A fin's force along n, applied at its centre −ℓF + hX + d t, has moment ℓ (yaw in F∧n), h (roll in X∧n) and **d
(swing, in t∧n)**. Fins centred on the axis (d = 0) cannot touch swing, and the disc wing does not feel swing at all,
so nothing else on the aeroplane can either. Commanding the two yaws and swing independently is three outputs: it
takes at least three rudders. Three fins set radially off the axis at 120° (spans X and t_i, normals n_i tangential)
do it exactly: equal deflections give pure swing (Σ n_i = 0, no side force), differential ones give either yaw.

The wing's ailerons count the same way: lift changes L_i at points p_i in the span plane give the roll moment
Σ L_i X∧p_i (2D) and a net lift Σ L_i. Rolling in both planes with no net lift is three conditions, so **three aileron
segments**, which is wxyhly's three wings at 120°. A tailplane (one disc, or three segments) does pitch.

## What P6 has to settle

- Whether swing needs a restoring moment at all, or only damping and control (it is neutral, like a rocket's roll:
  no stiffness appears in the statics). If neutral is acceptable, the minimal *stable* craft has two fins and the
  minimal *controllable* one has three rudders.
- Whether the yaw–roll coupling (h ≠ 0, the dihedral-like terms) makes a two-fin craft's spiral or Dutch-roll
  analogues diverge where three do not. P7's "show a craft without one of them diverging" is run on P6's model.
