"""Exact replay of contact.md with standard Python and check.py."""

from itertools import permutations, product

from check import Q, add, choose, cross, dot, norm2, one, rat, scale, sub

# One label per residue. F[0] has the orientation of the limiting disk.
F = [
    (0, 1, 2),
    (0, 3, 1),
    (0, 2, 4),
    (1, 5, 2),
    (0, 6, 3),
    (0, 4, 6),
    (1, 3, 7),
    (1, 7, 5),
    (2, 5, 8),
    (2, 8, 4),
]
MIRROR = (6, 9, 10, 3, 4, 11, 0, 12, 13)
B = [(MIRROR[i], MIRROR[k], MIRROR[j]) for i, j, k in F]
T = F + [f for f in B if 0 not in f]
CAPS = [(3, 12, 14), (3, 14, 7), (4, 8, 15), (4, 15, 13)]
zero = rat(0)
ex = (one, zero, zero)
ey = (zero, one, zero)
origin = (zero, zero, zero)


def flip_y(p):
    x, y, z = p
    return x, -y, z


def turn(a):
    t = (one + a * a).inv()
    return (one - a * a) * t, (a + a) * t


def positions():
    h = rat(3, 4).root()
    c, s = turn(rat(21, 40))
    d, t = turn(rat(21, 20))
    a = (-h * c, rat(1, 2), h * s)
    w = choose([origin, ex, a], 1, 1)
    z = (-h * (c + d), zero, h * (s + t))
    e = choose([a, w, z], -1, 1)
    Y = [origin, a, flip_y(a), w, flip_y(w), z, ex, e, flip_y(e)]
    for i in (1, 2, 5, 7, 8):
        x, y, z = Y[i]
        Y.append((one - x, y, z))
    cap = choose([Y[i] for i in (3, 7, 12)], 1, 1)
    Y.extend([cap, flip_y(cap)])
    return Y


def normal(Y, f):
    i, j, k = f
    return cross(sub(Y[j], Y[i]), sub(Y[k], Y[i]))


def solve(rows, rhs):
    # Row system, by Cramer's rule.
    cof = [cross(rows[i - 2], rows[i - 1]) for i in range(3)]
    d = dot(rows[0], cof[0])
    assert d.lo > Q // 10000 or d.hi < -Q // 10000
    inv = d.inv() if d.lo > 0 else -(-d).inv()
    r = origin
    for v, b in zip(cof, rhs, strict=True):
        r = add(r, scale(v, b))
    return scale(r, inv)


def rates(Y):
    G = [None] * 14
    U = [None] * 9

    def assign(V, k, parents, extra=None):
        A = [sub(Y[k], Y[j]) for j in parents]
        b = [dot(v, V[j]) for v, j in zip(A, parents)]
        if extra:
            A.append(extra[0])
            b.append(extra[1])
        V[k] = solve(A, b)

    # Derivative of the two-angle family at angular rates 1, 11/20.
    G[0] = G[6] = (zero, zero, rat(59, 100))

    def angular(p):
        x, _, z = p
        return z, zero, -x

    G[1] = G[2] = add(G[0], angular(Y[1]))
    G[5] = add(G[1], scale(angular(sub(Y[5], Y[1])), rat(11, 20)))
    assign(G, 3, [0, 6, 1])
    G[4] = flip_y(G[3])
    assign(G, 7, [1, 3, 5])
    G[8] = flip_y(G[7])
    for k in (1, 2, 5, 7, 8):
        x, y, z = G[k]
        G[MIRROR[k]] = (-x, y, z)

    # Velocity per three steps on one pleat.
    U[0] = U[1] = U[2] = normal(Y, F[0])
    assign(U, 3, [0, 1], (ey, rat(-37, 10)))
    assign(U, 4, [0, 2], (ey, rat(37, 10)))
    assign(U, 5, [1, 2], (ex, rat(1, 2)))
    assign(U, 6, [0, 3, 4])
    assign(U, 7, [1, 3, 5])
    assign(U, 8, [2, 4, 5])
    return G, U


def small(v):
    assert -(10**25) < v.lo <= 0 <= v.hi < 10**25


def verify_edges(Y, faces, V):
    speeds = []
    for f in faces:
        n = normal(Y, f)
        for i, a in enumerate(f):
            b = f[i - 1]
            small(norm2(sub(Y[a], Y[b])) - one)
            if a < len(V):
                speeds.append(dot(n, V[a]).lo)
                if b < len(V):
                    small(dot(sub(Y[a], Y[b]), sub(V[a], V[b])))
    return min(speeds)


def directions():
    for w in product(range(-5, 6), repeat=3):
        if max(map(abs, w)) == 5:
            yield w


GRID = list(directions())


def separate(Y, V, f, g):
    common = set(f) & set(g)
    # Require strictly positive products with all vectors in D.
    if common:
        a = min(common)
        D = [sub(Y[a], Y[k]) for k in f if k not in common]
        D += [sub(Y[k], Y[a]) for k in g if k not in common]
        D += [V[k] for k in common if k < len(V)]
    else:
        D = [sub(Y[j], Y[i]) for i in f for j in g]
    if len(common) == 2:
        h = sub(Y[max(common)], Y[a])
        # Project the trial covector onto the normal plane of the unit edge.
        # Equivalently project each test vector before taking products.
        D = [sub(d, scale(h, dot(d, h))) for d in D]
    # Fast prefilter only. Every success is checked by outward intervals.
    mid = [tuple(a.lo + a.hi for a in d) for d in D]
    for x, y, z in GRID:
        if all(x * a + y * b + z * c > Q // 10 for a, b, c in mid):
            w = (rat(x), rat(y), rat(z))
            assert all(dot(w, v).lo > Q // 20 for v in D)
            return
    raise AssertionError((f, g))


def topology():
    # A uses the orientation of F on even blocks. These cyclic orders
    # reverse on odd blocks. B reverses the displayed orders before relabeling.
    labels = ((0, 2, 1), (3, 4, 5), (6, 8, 7))

    def v(i):
        return labels[0][i % 3], i

    def w(i):
        return labels[1][i % 3], i

    def e(i):
        return labels[2][i % 3], i

    def block(i):
        return [
            (v(i), v(i + 2), v(i + 1)),
            (v(i), w(i), v(i + 2)),
            (v(i), e(i), w(i)),
            (v(i), w(i - 2), e(i)),
        ]

    def cycle(f):
        return min(f[i:] + f[:i] for i in range(3))

    offsets = {}
    seen = set()
    for i in range(3):
        for j, f in enumerate(block(i)):
            seen.add(cycle(tuple(a for a, k in f)))
            if j == 0:
                continue
            for (a, k), (b, l) in permutations(f, 2):
                assert offsets.setdefault((a, b), l - k) == l - k
    assert seen == set(map(cycle, F))
    glue = {0: 0, 6: 0, 3: 0, 4: -2}
    for (a, b), d in offsets.items():
        if a in glue and b in glue:
            assert d == glue[b] - glue[a]
    assert offsets[3, 7] == 2 and offsets[4, 8] == 0
    assert set(map(cycle, F)) & set(map(cycle, B)) == set(map(cycle, F[4:6]))

    # Check complete and boundary links and orientation in a window containing
    # the gluing and several periods on both sides. All other links repeat.
    def vertex(a, k, side):
        return (a, k, 2 if glue.get(a) == k else side)

    for caps in [False, True]:
        faces = set()
        for side in range(2):
            for i in range(-12, 13):
                for f in block(i):
                    g = tuple(vertex(MIRROR[a] if side else a, k, side) for a, k in f)
                    if (i + side) % 2:
                        g = g[::-1]
                    faces.add(cycle(g))
        if caps:
            indices = {3: 0, 4: -2, 7: 2, 8: -2, 12: 2, 13: -2, 14: 0, 15: -2}
            faces.update(
                cycle(tuple(vertex(a, indices[a], int(a >= 12)) for a in f))
                for f in CAPS
            )
        links = {}
        for f in faces:
            for j, p in enumerate(f):
                if abs(p[1]) > 7:
                    continue
                m = links.setdefault(p, {})
                assert f[j - 2] not in m and f[j - 1] not in m.values()
                m[f[j - 2]] = f[j - 1]
        for (a, k, side), m in links.items():
            joint = (a, k) in [(3, 0), (4, -2)]
            full = (
                (side == 2 and a in (0, 6))
                or (side == 0 and a in (0, 1, 2))
                or (side == 1 and a in (6, 9, 10))
            )
            if joint:
                full = caps
            if full:
                assert len(m) == 7
            elif joint:
                assert len(m) == 5
            else:
                assert len(m) in (2, 3)
            start = set(m) - set(m.values())
            assert len(start) == int(not full)
            u = next(iter(start or m))
            x = u
            for _ in range(len(m)):
                x = m.pop(x)
            assert (x == u) == full


def verify():
    topology()
    Y = positions()
    G, U = rates(Y)
    assert len(Y) == 16 and len(T) == 18
    for i, j in enumerate(MIRROR):
        x, y, z = Y[i]
        for a in sub((one - x, y, z), Y[j]):
            small(a)
    # The W constraints on the second initial triangle have independent
    # derivatives in the three rotation variables.
    axes = [cross(sub(Y[a], Y[6]), sub(Y[b], Y[6])) for a, b in [(9, 3), (10, 4)]]
    assert norm2(cross(*axes)).lo > Q // 100
    assert verify_edges(Y, T, G) > Q // 5
    assert verify_edges(Y, T, U) > Q * 8 // 100
    verify_edges(Y, CAPS, U)
    for key, V, faces in [("joint", G, T), ("opening", U, T + CAPS)]:
        count = [0, 0, 0]
        for f, g in permutations(faces, 2):
            separate(Y, V, f, g)
            count[len(set(f) & set(g))] += 1
        print(key, len(faces), "faces, ordered pairs by overlap", count)
    print("PASS contact")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
