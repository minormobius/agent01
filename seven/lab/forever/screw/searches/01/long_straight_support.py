"""Which vertices of the fourth ring have to vary with k?"""

from collections import Counter

from long_straight_collar import Jet
from long_straight_transfer import (
    add, ball, build, cross, dot, edges, faces, I, LIMIT, norm2, rat,
    scale, seed, sub, verify_inverse,
)


def away(x):
    return x.lo > 0 or x.hi < 0


def centers(samples, i, constant_neighbors):
    # At most two centers of unit spheres through the first three
    # samples. Count any already accounted for in the prescribed patch.
    o, a, b, c = [p[i] for p in samples]
    u, v, w = [sub(x, o) for x in (a, b, c)]
    assert norm2(cross(u, v)).lo > 0
    used = len(constant_neighbors)
    if used == 2:
        return "two used"
    det = dot(u, cross(v, w))
    assert away(det)
    if used == 1:
        return "one used"
    assert used == 0
    # Twice the determinant times the unique circumcenter relative to o.
    z = add(add(scale(cross(v, w), norm2(u)), scale(cross(w, u), norm2(v))),
            scale(cross(u, v), norm2(w)))
    assert away(norm2(z) - rat(4)*det*det)
    return "no unit center"


def verify():
    p, h, _ = build(rat(0))
    inner = ball(h, 5, 3)
    rim = inner - ball(h, 5, 2)
    outer = set(range(len(p))) - inner
    # All operations on the parameter in the seed propagate Jet type.
    # A plain interval therefore has no parameter dependency.
    t = rat(1, 2*LIMIT)
    data, _, _ = seed(Jet(t, rat(1), I(0, 0)))
    fixed = {i for i in inner if all(type(x) is I for x in data[i])}
    moved = inner - fixed
    assert len(moved) == 54 and len(moved & rim) == 38
    samples = [seed(rat(i, 5*LIMIT))[0] for i in range(1, 5)]
    assert all(norm2(sub(samples[0][i], samples[-1][i])).lo > 0 for i in moved)
    counts = Counter(centers(samples, i, fixed & set(h[i])) for i in moved & rim)
    print("moving parents, unit centers", len(moved & rim), dict(counts))
    assert counts == {"two used": 2, "one used": 2, "no unit center": 34}
    free = {j for i in moved & rim for j in h[i] if j in outer}
    frozen = set(range(len(p))) - free
    assert len(outer) == 147 and len(free) == 101
    assert all(not ({i, j} & moved and {i, j} & (outer-free))
               for i, j in edges(faces(h)))
    # The same contraction and separation proof as in the transfer,
    # this time with 46 additional vertices prescribed at the reference.
    assert verify_inverse(p, h, frozen) == 242
    print("ring four, forced to vary, kept constant", len(outer), len(free), len(outer-free))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
