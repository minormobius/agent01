# The shrinking family closes 193 stars in the sixth ring

[Construction](long_straight_193.py) · [Circle guides and branch signs](long_straight_193.json) · [Bridge patch](long_straight_385.md) · [Single-vertex maximum](long_straight_gaps6.md)

With the entire bridge patch fixed, **57 single-vertex and 136 two-vertex gaps** can close together. This preserves all 385 bridges throughout the same input box and the entire positive shrinking interval. It attains the single-vertex maximum. There is no optimality claim for the two-vertex gaps.

| Quantity | Achieved | Complete radius six |
|---|---:|---:|
| Vertices | 1,331 | 1,625 |
| Triangles | 1,754 | 2,240 |
| Full stars | 425 | 617 |

The 192 remaining centers consist of 90 one-vertex gaps and 102 two-vertex gaps. The single-vertex bound means at least some earlier positions must change to finish the ring.

## Search and proof

For each two-vertex gap I sampled 1,600 angles about the first edge and tried both sphere branches for the last point. The numerical screen found individual closures at 142 centers. I kept up to twelve representatives per sign, then selected compatible candidates across centers, prioritizing the single-vertex maximum. Two choices failed the first interval test and were removed before selecting again. Numerical trials serve only to propose the final rows.

At each center t the two bridge tips a,b are taken in face order. With an empty guide, solve for the new vertex against t,a,b using the [signed formula](long_straight_gaps6.md#the-two-signs-at-a-center). Otherwise project the guide in billionths onto the circle at unit distance from t and a. Use the resulting new point in place of a in the signed formula. All unit constraints are imposed exactly by construction.

The verifier maps the added triangles into a freshly generated rooted radius-six disk. Starting at the known fifth disk, each new vertex is identified as the unique unused third vertex across an already labeled edge. All images of triangles are distinct. The check counts 3,084 edges and verifies the complete stars by label.

Separation tests cover all 779,085 pairs involving new triangles. Strict separation on a coordinate axis suffices for all but 7,079 pairs. The remaining pairs pass every partition of their common vertices. This argument leaves the continuous choice on the bridge patch unchanged.

Run `python3 -BS long_straight_193.py` from this directory with assertions enabled after the [fifth-disk checks](long_straight_disk5.md). The separate single-vertex classification is needed only for optimality of the 57. For further repairs use `q, g = close(*complete(*repair(*start())))` from the construction. The first 1,232 faces are still the bridge patch. The next question is how many of its tips have to move even if every other sixth-ring choice is free.
