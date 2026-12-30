"""Rational checks in the basis of long_cubic.md for unbounded successive splits."""

from collections import Counter
from itertools import product, combinations
from long_cubic import topology, proof
from check import add, sub, scale

# Numerators, denominator 12. The Gram matrix has a.c = 1/3.
O = (0, 0, 0)
B = (0, 12, 0)
C = (0, 0, 12)
P = (-9, 6, -3)
V = (-9, -6, -3)
W = (3, -10, -7)
D = (-12, -4, 4)
A = (-12, 4, 4)


def length(p):
    x, y, z = p
    return 3 * (x * x + y * y + z * z) + 2 * x * z


def build(kind, row=0, m=0):
    """Five outgoing faces. Label all input and output vertices explicitly."""
    loc = add(scale(B, row), scale(C, m))

    def v(name, r=row, n=m):
        return (name, r, n)

    def out(name):
        return v(name, n=m + 1)

    s = V if kind in ("seed", "B0", "D0") else W
    ps = {v("O"): O, out("O"): C, out("P"): add(P, C), out("S"): add(s, C)}
    if kind == "join":
        # The join uses the previous row's P and P+C as its input.
        lo, hi = v("P", row - 1), v("P", row - 1, m + 1)
        ps.update({lo: sub(P, B), hi: add(sub(P, B), C), v("Y"): W})
        path = [lo, v("Y"), out("S"), out("O"), out("P"), hi]
    else:
        tip = {"seed": A, "B0": B, "D0": D, "B": B, "D": D}[kind]
        ps.update({v("P"): P, v("S"): s, v("Y"): tip})
        path = [v("S"), out("S"), out("O"), out("P"), v("P")]
        path.insert(1 if kind == "seed" else 4, v("Y"))
    for x, y, z in ps.values():
        assert -12 <= x <= 3 and -10 <= y <= 12 and -7 <= z <= 12
        assert -18 <= x + 3 * z <= 36  # scalar projection along c
    faces = []
    for t, u in zip(path, path[1:]):
        f = {i: add(loc, ps[i]) for i in (v("O"), t, u)}
        assert all(length(sub(p, q)) == 432 for p, q in combinations(f.values(), 2))
        faces.append(f)
    assert len(faces) == 5
    return faces


counts = Counter()


def test(f, g, case):
    both = sorted(set(f) & set(g))
    assert len(both) < 3 and all(f[x] == g[x] for x in both)
    for mask in range(1 << len(both)):
        drop = {x for i, x in enumerate(both) if mask >> i & 1}
        a = [scale(p, 1000) for i, p in f.items() if i not in drop]
        b = [scale(p, 1000) for i, p in g.items() if i not in set(both) - drop]
        # An invertible linear map and rescaling preserve hull intersection.
        # Reuse the stricter padded separation test, even on exact inputs.
        assert proof.separate(a, b), (case, f, g)
    counts[case] += 1


def cross(old, new, offset):
    f = build(old, 0, offset)
    g = build(new, 1, 0)
    if new == "join" and offset == 0:
        assert old in ("B0", "B")
        for h in f:
            if ("Y", 0, 0) in h:
                h["O", 1, 0] = h.pop(("Y", 0, 0))
    for x, y in product(f, g):
        test(x, y, "adjacent rows")


def replay():
    counts.clear()
    for t in ("seed", "B0", "D0", "join", "B", "D"):
        for f, g in combinations(build(t), 2):
            test(f, g, "internal")
    for first, b, d in [("seed", "B0", "D0"), ("join", "B", "D")]:
        for u, v in ((first, b), (b, b), (b, d), (d, d)):
            for f, g in product(build(u), build(v, m=1)):
                test(f, g, "same row")
        # The child activates at height zero after shifting the origin.
        for old in [first, b]:
            cross(old, "join", -1)
        cross(b, "join", 0)
        cross(d, "join", 1)
        for child in ["B", "D"]:
            for offset in [-1, 0, 1]:
                cross(d, child, offset)
        cross(b, "B", -1)
    print("local face comparisons", dict(counts))
    assert counts == {"internal": 60, "same row": 200, "adjacent rows": 550}


def fastest(u):
    if len(u) == 1:
        return 1 + u[0] % 2
    if len(u) == 2 or u[-1] == 1:
        return 1
    return 2


if __name__ == "__main__":
    replay()
    assert topology(
        12, fastest, split=lambda u: u[0] >= 3 if len(u) == 1 else u[-1] == 2
    ) == {1: 12, 2: 36, 3: 21, 4: 10, 5: 3}
