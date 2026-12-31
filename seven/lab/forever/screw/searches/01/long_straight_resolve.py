"""Reject a 186-star near miss even with a free last tip and moving parents."""

from long_straight_lens import margin, shortcuts
from long_straight_refits import endpoint, here, json, realize, changes, spacing
from long_straight_neighbors import unpack
from long_rim import dot, cross, sub, rat, Q

center, a, b, d, e, f = 15214, 24615, 39830, 24616, 9402, 39831
record = json.loads((here / "long_straight_resolve.json").read_text())


def minors(origin, A, B, D, E):
    u, v, x, y = sub(A, origin), sub(B, origin), sub(origin, D), sub(origin, E)
    return (
        dot(v, cross(x, y)),
        -dot(x, cross(y, u)),
        dot(y, cross(u, v)),
        -dot(u, cross(v, x)),
    )


def dual(p):
    common = [p[i] for i in (center, a, b, d)]
    return minors(*common, p[e]), minors(*common, p[f])


def signs(z):
    return tuple(1 if x.lo > 0 else -1 if x.hi < 0 else 0 for x in z)


def check():
    g = endpoint(3)
    old = realize(changes(g))
    p, ext, centers, edges = realize(changes(g | unpack(record)))
    assert len(centers) == 186 and centers == old[2] | {center} and edges == old[3]

    def face(i, j):
        (x,) = [s for s in ext if set(s) == {(center, 0), (i, 0), (j, 0)}]
        return x

    A = face(a, b)
    E = face(d, e)
    face(d, f)
    face(b, f)
    left, right = dual(p)
    assert signs(left) == (-1,) * 4 and signs(right) == (1, 1, 1, -1)
    assert rat(-172, 10**12).hi < left[-1].lo and left[-1].hi < rat(-171, 10**12).lo
    path = a, b, f, d, e
    r = margin(p, path)
    assert r.lo * 10**8 // Q == r.hi * 10**8 // Q == 7809990
    # The sole bad face pair is (A,E). Both deletion controls pass separately
    # and in mixed order at every relevant translation.
    spacing([(p, [x for x in ext if x != excluded]) for excluded in (A, E)])
    control = realize(changes(endpoint(6)))
    assert center in control[2]
    assert all(set(signs(z)) == {-1, 1} for z in dual(control[0]))
    assert margin(control[0], path) is None
    for i, j in shortcuts(path):
        x = sub(control[0][i], control[0][j])
        length2 = dot(x, x)
        assert length2.lo > 0
        if (i, j) == (a, d):
            assert (
                rat(1000841, 10**6).hi < length2.lo
                and length2.hi < rat(1000842, 10**6).lo
            )
        else:
            assert length2.hi < Q
        print(
            "repaired chord",
            i,
            j,
            "squared length × 10^12, rounded down",
            length2.lo * 10**12 // Q,
        )
    print("excluded within 0.07809990 even with the center and 39831 free")


if __name__ == "__main__":
    check()
