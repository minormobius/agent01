"""Complete fifth rings, including packing the translating strips on both sides of E."""

from long_straight import here, realize, topology, clearance, move, add, rat
from check import Q, separate
import json


def packing(pts, faces):
    # Grid intervals use the ordinary 10^15 grid, not the coarser
    # same-strip perturbation test. Distinct chains have no shared labels.
    dx = rat(8, 9).root()
    loc = {z: move(pts[z[0]], z[1]) for f in faces for z in f}
    for x, y, z in loc.values():
        lam = x * dx.inv()
        assert -46 * Q < 10 * lam.lo and 10 * lam.hi < 36 * Q
        assert -51 * Q < 10 * y.lo and 10 * y.hi < 46 * Q
    assert (
        max(p[2].hi for p in loc.values()) - min(p[2].lo for p in loc.values()) < 4 * Q
    )

    def boxes(j, k, m):
        offset = (dx * rat(j), rat(k), rat(j, 3) + rat(m))
        points = {z: tuple(q.grid() for q in add(p, offset)) for z, p in loc.items()}
        for g in faces:
            tri = [points[z] for z in g]
            x, y, z = zip(*tri)
            yield (
                min(x) - 1,
                max(x) + 1,
                min(y) - 1,
                max(y) + 1,
                min(z) - 1,
                max(z) + 1,
                tri,
            )

    first = list(boxes(0, 0, 0))
    pairs = 0
    shifts = [
        (4 * s, k)
        for s in range(3)
        for k in range(-9, 10)
        if (k + 8 * s) % 18 == 0 and (s or k > 0)
    ]
    assert shifts == [(4, -8), (8, 2)]
    for j, k in shifts:
        count = 0
        for m in range(-7, 8):
            if abs(3 * m + j) >= 12:
                continue
            pairs += len(faces) ** 2
            for l, r, b, u, t, w, g in boxes(j, k, m):
                for L, R, B, U, T, W, f in first:
                    if l > R or L > r or b > U or B > u or t > W or T > w:
                        continue
                    assert separate(g, f)
                    count += 1
        assert count == {4: 12, 8: 2}[j]
        print("neighbor", j, k, "overlapping boxes", count)
    assert pairs == 16 * len(faces) ** 2
    print("cross-strip representatives", pairs)


if __name__ == "__main__":
    data = json.loads((here / "long_straight5.json").read_text())
    assert data["depth"] == 5 and data["clearance_grid"] == 30000
    pts, faces, levels, n = realize(data)
    topology(faces, levels, n, 5)
    clearance(pts, faces, move, rat(1), data["clearance_grid"])
    packing(pts, faces)
