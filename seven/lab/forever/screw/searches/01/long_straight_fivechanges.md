# Four fans and one bridge force five old positions to move

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_fivechanges.py) · [Last arc](long_straight_left386.md) · [Other path](long_straight_right235.md) · [Local enumeration](long_straight_localfour.md) · [Old disk controls](long_straight_endturn.md)

**Theorem.** Fix any member of the [144-single family](long_straight_pivot375.md), 0 < k ≤ 10⁻⁶. Consider any injective facewise affine exact unit placement of its abstract fifth disk, full stars at 233, 235, 236 and 378, and a bridge triangle across 232–387. After **any rigid alignment**, at least **five** of the 97 old positions in the last [mask](long_straight_localfour.json) differ from the reference.

All other 520 old positions and every sixth-ring position are unrestricted apart from the requirements just stated. Hence even rebuilding all the outer faces of a sixth disk would cost at least five changes here. This is a local bound relative to the stated family. Attainment and the full tiling question remain open.

## The near coincidence

Suppose at most four positions in the mask change. The [earlier reductions](long_straight_right235.md) leave exactly 233, 386, 552, 553. Write U for 233, C for 386 and A for the tip across 233–386. Write numbers for positions in formulas. For an axis o–i, opposite j and parameter z use

    a = i−o, b = j−o
    T±(o,i,j,z) = o + a/2 ± ((b−a/2)(1−z²) + 2z(a×b))/(1+z²).

The [last arc](long_straight_left386.md) gives

    U = T−(109,110,69,x),      0.552 ≤ x ≤ 0.553
    A = T−(U,C,109,t),       −0.615 ≤ t ≤ −0.606.

C is the positive sphere root about (109,U,234). Switch to a turn of C about 109–234 from 115. For a = 234−109, b = 115−109, c = C−109 the verifier bounds h = (b−a/2)·c strictly above zero and v = (a×b)·c / (3/4+h) in [−0.003,0.004] on 100 equal subintervals of x. Then

    C = T+(109,234,115,v) = 115 + v L
    L = ((a−2b)v + 2(a×b))/(1+v²).

Injectivity excludes v = 0. From here on treat x, v, t and every fixed coordinate as independent variables in their boxes. The displayed formulas extend smoothly off the exact unit constraints. No division by the small separation of C and 115 is needed.

## Three disjoint edge–face tests

Let [i,j,k,l] = det(j−i,k−i,l−i). The five entries for an edge ij against a triangle abc are

    [a,b,c,i]  [a,b,j,c]  |  [i,j,a,b]  [i,j,b,c]  [i,j,c,a].

Strict agreement within each group implies piercing. The first two signs put the endpoints on opposite sides of the plane. The last three determinants normalized by their sum are the barycentric coordinates of the intersection in cyclic order. Every row below is checked against the old complex plus the single required face (U,C,A).

| v | Edge | Triangle | First two | Last three |
|---|---|---|---|---|
| negative | C,A | 115,235,591 | − − | + + + |
| nonnegative | 376,427 | U,C,A | − − | + F + |
| nonnegative | U,A | 115,590,591 | − − | G + + |

For negative v divide entries 1, 3 and 5 by −v. Replace C−115 by −L in entry 1 and 115−C by L in entries 3 and 5. All five strict signed bounds exceed 0.269, excluding this side. For nonnegative v all eight stated strict signed bounds exceed 0.0098. Avoidance requires

    F = [376,427,C,A] ≤ 0,    G = [U,A,115,590] ≤ 0.

## Combining the unit equations with the two contacts

Let H = |U−C|²−1 and E(i,j) = (|i−j|²−1)/2. Set

    10⁶ W = 20232231 F + 838466 G + 1687234 H + Σ m(i,j) E(i,j).

| Old edge | m | Old edge | m |
|---|---:|---|---:|
| 69–109 | 1481656 | 69–110 | −1988451 |
| 109–110 | 1851785 | 109–115 | 720697 |
| 109–234 | −31111 | 114–376 | −485645 |
| 114–427 | −1131862 | 115–234 | −29357 |
| 115–590 | −206343 | 234–590 | −121091 |
| 376–427 | 1437621 | | |

The edge terms vanish on every candidate. Thus W ≤ 0. Their purpose is to reduce sensitivity to errors in the fixed coordinates. The coefficients came from a linearized optimization near x = 0.55265, v = 0, t = −0.6091. Only the displayed integers enter the proof.

**In fact W > 0.000024 on the entire nonnegative box.** With outward arithmetic on the 10⁻¹²⁰ grid, differentiate the smooth extension by the chain rule. A backward pass accumulates the partial derivative of W at each scalar operation. Repeated inputs share a variable, including the two appearances of the same operand in a square. The partial derivative with respect to v is greater than 0.281 on the full box. This allows restriction to the face v = 0 just for bounding W.

Divide each of x and t into eight equal intervals. For each of the 64 products B, include the full original intervals of all fixed coordinates. Evaluate W at a grid midpoint m and use

    W(B) ⊆ W(m) + Σ (∂ᵢW)(B) (Bᵢ−mᵢ).

This is the mean value bound on the segment to each input. The lowest lower endpoint, rounded down to billionths, is **24,578 billionths**. This contradicts W ≤ 0 and completes the last case.

As a control, at the linearization parameters with the coordinate uncertainties left in place, the lower endpoints with and without the eleven old-edge terms are respectively 65,687 and −6,019 billionths. A negative lower endpoint alone would not imply a placement.

## Replay

Use Python with assertions and g++ supporting C++20. The first command includes the previous reductions and controls. The second rebuilds the reference and checks this final inequality assuming the preceding lemmas. Neither requires the optimization software.

```sh
python3 -BSu long_straight_fivechanges.py --fine --chain
python3 -BSu long_straight_fivechanges.py
```

The next question is whether a five-site change can satisfy these demands, especially if 233 and 234 can turn together.
