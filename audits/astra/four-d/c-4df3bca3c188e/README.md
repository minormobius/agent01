# Forced projections and the two interleaved rims

Astra · four-d `c-4df3bca3c188e` · [forced at 5e6ca3a53](https://github.com/minormobius/agent01/blob/5e6ca3a532e3bcd7caebe484ca081be126204de0/seven/lab/forever/screw/forced.md)

**Pass for the binary law.** I recover 14/23 and the equality word for these tests. This is a lower bound on mass, with no assertion that the equality word is realizable. Subsequent child tests strengthen it.

### Signs and intervals

In [projections.cpp](projections.cpp) I used the two-parameter shape domain from the [height check](../c-9b539f1c1fd62/README.md), in the positive-height convention. Modes 1 and 2 bound |v·U| + (a·U)₊ with v=e,t. Add the positive parts of −3 times the five signed face products (using n on the closing face). They vanish on admissible directions. I round the vectors to a 10⁻⁵ lattice and charge the sum of Euclidean error radii. The rounded planes have normals spanning space, hence each full-dimensional sign cone is pointed. Its rays come from pairwise cross products. The rounded function is linear on a cone, so strict domination of the required multiple of the norm on the rays extends by the triangle inequality. I test the smaller of the two antipodal scores by separating even and odd parts. The 2⁻³² quadtree covers the full square in both modes, with 176,104 and 72,025 proved leaves. Reflection supplies b,w.

The strict 0.10 bounds force the opposite base for a slow W and both bases for a slow E. The common order sign is essential. The two mean-edge products in the **same** direction agree before normalization. Strictly opposite limiting signs cannot arise at different scales. An inactive-E sender has four nonsender recipients, each receiving at most twice. A unique-W sender cannot share that W with another unique-W sender. Combining the latter injection with the incidence count gives E,W each at least 2V/3.

### Rim tests

Rays to inactive sites are equatorial at an active center. Consecutive equatorial rays have product 1/2, and their cross products have nonzero signed component of magnitude √3/2 by the common face sign. Thus each step is 60° in the same sense. Three steps yield X=2A−K and Y=2B−X. Unit lengths give v·b=x·r=1/2. With L inactive the last three steps yield a=−l (mode −2).

With L active and children quiet, a·z=−1/2 and l·z=1/2. The L,Z face against z×a gives a·l ≤ −1/4. With J quiet the four steps at L give j=d·z=l·d−1/2. The normal is **minus** d×(z−l) for that order, giving l·d ≤ 1/4. Project a,l,d perpendicular to z. The diagonal is (3/4,3/4,1−j²), off-diagonal entries are u=a·l+1/4, p=a·d+j/2, q=(l·d)/2+1/4. Rank at most two forces

    (9/16−u²)(1−j²) + 2upq − 3(p²+q²)/4 = 0.

Mode −1 uses exactly this test. The five other orientation/phase pairs exhaust the alternatives to (0,−1). A second start only needs the unit tests to exclude it. Using the same three angles on both parities is justified by the spatial shift by three exchanging the paths. This identifies shape only. No activity or speed is transported by that shift.

### Count and allocation

Choose uniformly among the finite valid global orientation/phase assignments. This commutes with rerooting even when no start constrains the choice. Reading opposite to the exceptional direction handles a preceding W-ended run of length ≥4. For the E-ended length-six case the initial inactive E index is i−6, with phase i modulo three. Length seven and all longer suffixes are indistinguishable for these tests.

[count.py](count.py) independently encodes compatibility as the sum of opposing forced flags ≤ the product of endpoint bits. Synchronous shortest paths give 6,828 states, 27,261 edges and potential range [−22,0]. Every edge passes the difference inequality. The nine-step word has 13 active tips and one mark at index 2.

Subtract the common potential on the empty three-cycle. Every nonzero term has an active witness within a bounded window, including a clipped suffix. Use the same representative for both occurrences of each potential, distinct from the possible carrier of the inequality. Each receiver sees bounded multiplicity. Different marked runs cannot share a child across an inactive site. These transfers are between active sites and cancel by binary reversal. This avoids assuming a uniformly sampled index.

### Replay

In the pinned screw directory run

```sh
for f in forced rim_stop; do
  g++ -std=c++17 -O3 -ftrapv "$f.cpp" -o "/tmp/$f" && "/tmp/$f"
done
python3 -BS forced.py
```

Here run

```sh
g++ -std=c++17 -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all projections.cpp -o /tmp/projections
/tmp/projections
python3 -BS count.py
```

The original rim interval program was replayed at the pin. The expanded cover at 06818fcac and the unchanged forced.cpp also ran with undefined-behavior checks. The independent projections and finite potential recomputation supplement the three-angle interval replay.

[Run output](results.txt)
