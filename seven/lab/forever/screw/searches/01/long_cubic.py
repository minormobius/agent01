"""Replay the cubic family in long_cubic.md. Python 3.10+, assertions on."""

from collections import Counter, defaultdict
from fractions import Fraction as F
from functools import cache
from itertools import product

from long_five import proof, shifted
from long_joined import load
from long_rim import construct
from check import Q, add, sub, scale, dot, cross, norm2, rat

# (center, backward support, forward support) at the start of a ray.
# These names for the supports refer to the direction of the parent ray.
ROOT = (336, 335, 212)
N = (rat(-1), rat(-1), rat(0))


def translate(p, a, i):
    return add(p, scale(a, rat(i)))


def close(x):
    # Redundant enclosure check only. See the exact identities in the note.
    assert -(10**50) < x.lo <= 0 <= x.hi < 10**50


def equal(p, q):
    for x in sub(p, q):
        close(x)


def triangle(labels, points):
    assert len(set(labels)) == len(points) == 3
    for i, p in enumerate(points):
        close(norm2(sub(p, points[i - 1])) - rat(1))
    return {t: tuple(y.grid() for y in x) for t, x in zip(labels, points)}


counts = Counter()


def compare(f, g, case):
    shared = sorted(f.keys() & g.keys())
    assert len(shared) < 3
    counts[case] += 1
    if any(
        min(p[i] for p in f.values()) > max(q[i] for q in g.values()) + 2
        or min(p[i] for p in g.values()) > max(q[i] for q in f.values()) + 2
        for i in range(3)
    ):
        assert not shared
        return
    for v in shared:
        assert all(abs(a - b) <= 2 for a, b in zip(f[v], g[v]))
    for mask in range(1 << len(shared)):
        drop = {s for i, s in enumerate(shared) if mask >> i & 1}
        left = [p for s, p in f.items() if s not in drop]
        right = [p for s, p in g.items() if s not in set(shared) - drop]
        assert proof.separate(left, right), (case, f, g)


def block(ray, axis, side, tip, j, initial=None, tag="ray"):
    # The extra vertex is a tetrahedron apex. Its base is omitted.
    def key(i, k):
        if k == 0 and i < 3 and initial is not None:
            return initial[i]
        return (tag, i, k)

    points = {}
    for k in (j, j + 1):
        for i, x in enumerate(ray):
            points[key(i, k)] = translate(x, axis, k)
    v, w, y = key(0, j), key(0, j + 1), key(3, j)
    points[y] = add(points[v], tip)
    fs = []
    for i in (1, 2):
        r, t = key(i, j), key(i, j + 1)
        fs.append((v, w, t))
        fs.extend([(v, r, y), (v, y, t)] if i == side else [(v, r, t)])
    assert len(fs) == 5
    return [triangle(f, [points[t] for t in f]) for f in fs]


def self_test(ray, axis, modes):
    for mode in modes:
        fs = block(ray, axis, *mode, 0)
        for i, f in enumerate(fs):
            for g in fs[:i]:
                compare(f, g, "within")
        for mode2 in modes:
            for f, g in product(fs, block(ray, axis, *mode2, 1)):
                compare(f, g, "successive")


def turn(ray, axis, mode, child_mode, adjacent):
    side, tip = mode
    base = ray[side]
    child = add(ray[0], tip), base, add(base, axis)
    labels = ("ray", 3, 0), ("ray", side, 0), ("ray", side, 1)
    first = block(child, tip, *child_mode, 0, initial=labels, tag="child")
    for j in (-1, 0, 1):
        old = block(ray, axis, *(mode if j == 0 else adjacent), j)
        for f, g in product(first, old):
            compare(f, g, "junction")
    return child


def base(X, faces, move, h, ray, a, modes):
    # Global cylinder and z bounds for the old strip.
    assert h.lo * 20 > 9 * Q
    for x, y, _ in X.values():
        assert (x * x + y * y).hi < 36 * Q
    for f in faces:
        for i, k in f:
            z = move(X[i], k)[2]
            assert -4 * Q < z.lo <= z.hi < 4 * Q
    # Only j=0,1,2 need testing. The later centers have N-coordinate > 7 sqrt(2).
    assert dot(N, a).lo > 0
    assert dot(N, translate(ray[0], a, 3)).lo > (rat(7) * rat(2).root()).hi
    assert 18 * h.lo > 8 * Q
    initial = tuple((v, 0) for v in ROOT)
    first = []
    for j in range(3):
        z = translate(ray[0], a, j)[2]
        assert -3 * Q < z.lo <= z.hi < 3 * Q
        first.extend(block(ray, a, *modes[j % 2], j, initial=initial))

    @cache
    def pt(i, k):
        return move(X[i], k)

    for k in range(-17, 18):
        for f in faces:
            g = shifted(f, k)
            old = triangle(g, [pt(*t) for t in g])
            for new in first:
                compare(new, old, "strip")


def basis(a, b, c):
    # a.c = 1/3. Give the coefficients in this (nonorthogonal) basis.
    def coords(p):
        x, y, z = dot(p, a), dot(p, b), dot(p, c)
        return (rat(9, 8) * (x - rat(1, 3) * z), y, rat(9, 8) * (z - rat(1, 3) * x))

    return coords


def window(x, low, high):
    assert low.hi < x.lo and x.hi < high.lo


def parallel(ray, a, b, c, modes, t, sign):
    """One deliberately non-translated block, then another infinite ray."""
    coords = basis(a, b, c)
    o, p, _ = ray
    d = modes[0][1]
    v = add(o, d)
    q = add(p, c)
    end = add(v, c)
    s = proof.choose([v, q, end], 1, 1)
    mid = scale(add(v, end), rat(1, 2))
    u = sub(s, mid)
    f = rat(t, 25)
    one = rat(1)
    rot = scale(
        add(scale(u, one - f * f), scale(cross(c, u), rat(2) * f)), (one + f * f).inv()
    )
    w = add(mid, rot)
    y = proof.choose([v, p, w], sign, 1)
    g = sub(proof.choose([end, w, add(w, c)], 1, 1), end)
    Z = end, w, s
    labels = [("ray", 3, 0), ("ray", 1, 0), ("ray", 1, 1), ("link", 3, 0)]
    joins = [("link", i, 1) for i in range(3)]
    labels += joins
    xy = [v, p, q, y, *Z]
    link = [
        triangle([labels[i] for i in f], [xy[i] for i in f])
        for f in [(0, 1, 3), (0, 3, 5), (0, 5, 4), (0, 4, 6), (0, 6, 2)]
    ]
    first = block(Z, c, 1, g, 0, initial=joins, tag="new")
    self_test(Z, c, [(1, g)])
    for i, f in enumerate(link):
        for h in link[:i] + first:
            compare(f, h, "new link")
    for i in (-1, 0, 1):
        old = block(ray, c, *modes[int(i > 0)], i)
        for f, h in product(link, old):
            compare(f, h, "link vs parent")
    # For the first parallel block and its translates the old relative
    # block at offset zero can be in either mode. Later ones use mode 2.
    for i in (0, 1, 2):
        for mode in (modes if not i else modes[1:]):
            old = block(ray, c, *mode, i)
            for f, h in product(first, old):
                compare(f, h, "parallel vs parent")
    for index, point in enumerate(
        xy + [add(end, g), add(end, c), add(s, c), add(w, c)]
    ):
        x, r, z = coords(sub(point, o))
        window(x, rat(-2), rat(0))
        window(r, rat(-3, 5), rat(6, 5))
        if index < 7:
            window(z, rat(-1, 2), rat(3, 2))
        if index >= 4:
            window(z, rat(1), rat(5, 2))


def geometry():
    X, faces, move, h = construct(load("rim66"))
    assert len(X) == 339 and len(faces) == 460
    dense = {t: i for i, t in enumerate(X)}
    proof.all_pairs(
        list(X.values()), [tuple((dense[t], k) for t, k in f) for f in faces], move, h
    )
    assert [f for f in faces if any(i == 336 for i, _ in f)] == [
        ((123, 0), (335, 0), (336, 0)),
        ((123, 0), (336, 0), (212, 0)),
    ]
    ray = tuple(X[t] for t in ROOT)
    o = ray[0]
    a = sub(o, X[123])
    modes = []
    for i in (1, 2):
        p = ray[i]
        b = sub(proof.choose([o, p, add(p, a)], 1, 1), o)
        modes.append((i, b))
    base(X, faces, move, h, ray, a, modes)
    self_test(ray, a, modes)
    assert dot(modes[0][1], modes[1][1]).hi < 0
    for i, b in modes:
        # In a^⊥, z = u - b/2 has squared length 1/2.
        u = add(sub(ray[i], o), scale(a, rat(1, 2)))
        z = sub(u, scale(b, rat(1, 2)))
        c = add(scale(a, rat(1, 3)), scale(z, rat(4, 3)))
        close(norm2(z) - rat(1, 2))
        close(dot(z, a))
        close(dot(z, b))
        assert dot(cross(b, z), a).lo > 0
        assert min(dot(N, b).lo, dot(N, c).lo) > 0
        # Minimum height of a steered branch in the N direction.
        lower = dot(N, o) + dot(N, a) + rat(7, 5) * dot(N, b) + rat(3, 2) * dot(N, c)
        assert lower.lo > (rat(6) * rat(2).root()).hi
        second = (1, c)
        B = turn(ray, a, (i, b), second, modes[2 - i])
        self_test(B, b, [second])
        plus = sub(scale(add(c, b), rat(1, 3)), a)
        minus = sub(scale(sub(c, b), rat(1, 3)), a)
        third = [(1, plus), (2, minus)]
        C = turn(B, b, second, third[0], second)
        self_test(C, c, third)
        for t, sgn in product((-8, -7), (-1, 1)):
            parallel(C, a, b, c, third, t, sgn)
        for j, sign in ((1, -1), (2, 1)):
            equal(
                sub(C[j], C[0]),
                add(
                    scale(a, rat(-3, 4)),
                    add(scale(b, rat(sign, 2)), scale(c, rat(-1, 4))),
                ),
            )
    assert counts == {
        "strip": 241500,
        "within": 160,
        "successive": 550,
        "junction": 300,
        "new link": 280,
        "link vs parent": 600,
        "parallel vs parent": 800,
    }
    print("new pair tests", dict(counts))


def topology(layers, choice, fork=None, *, split=None):
    """Independently walk actual seven-cycles in a sector of the full tiling."""
    from long_search import faces
    from strip import rim

    boundary = rim(faces)
    assert boundary[335] == (336, 0) and boundary[336] == (212, 0)
    assert sum(t == 336 for f in faces for t, _ in f) == 2
    row = [335, 336, 212]
    seen = set(row + [123])
    active = {(0,): ROOT}
    down = [(123, 335, 336), (123, 336, 212)]
    kept = set(map(frozenset, down))
    counts = Counter()
    for level in range(layers):
        # One apex per edge and 4-d private children at every interior site.
        stars = defaultdict(list)

        def register(f):
            for t in f:
                stars[t].append(f)

        for f in down:
            register(f)
        above = [(level, 0)]
        band = []
        for i, (p, q) in enumerate(zip(row, row[1:])):
            if i:
                deg = len(stars[p])
                assert deg in (2, 3)
                for _ in range(4 - deg):
                    v = (level, len(above))
                    band.append((p, above[-1], v))
                    above.append(v)
                band.append((p, above[-1], (level, len(above))))
                above.append((level, len(above)))
            band.append((p, q, above[-1]))
        for f in band:
            register(f)
        new = {}
        for address, (v, p, q) in active.items():
            assert sum(address) == level
            assert len(stars[v]) == 7
            link = [f for f in stars[v] if frozenset(f) not in kept]
            assert len(link) == 5
            # Follow the unique missing path p,...,q. Check the four new
            # labels are fresh even at the shared-apex starts.
            path = [p]
            while link:
                (f,) = [f for f in link if path[-1] in f]
                link.remove(f)
                (x,) = set(f) - {v, path[-1]}
                path.append(x)
                kept.add(frozenset(f))
            assert path[-1] == q and len(set(path)) == 6
            assert seen.isdisjoint(path[1:5])
            seen.update(path[1:5])
            rank = len(address)
            counts[rank] += 1
            side = choice(address)
            if side == 1:
                _, y, s, w, t, _ = path
                hinge = (y, p, s)
            else:
                _, s, w, t, y, _ = path
                hinge = (y, q, t)
            new[address[:-1] + (address[-1] + 1,)] = (w, s, t)
            split_here = (
                split(address)
                if split is not None
                else (
                    (rank == 1 and level >= 3)
                    or (rank == 2 and address[-1] % 2 == 0)
                    or (rank == 3 and address[-1] == fork)
                )
            )
            if split_here:
                new[address + (1,)] = hinge
        assert len({x[0] for x in new.values()}) == len(new)
        row, down, active = above, band, new
    print(
        "sector levels", layers, "new stars", dict(counts), "new faces", len(kept) - 2
    )
    return counts


def rule(u):
    if len(u) == 1:
        return 1 + u[0] % 2
    if len(u) == 2 or u[2] == 1:
        return 1
    return 1 + sum(u) % 2


def fourth():
    # Rational coordinates in the basis (a,b,c) relative to a third-ray center.
    # Check a strict interior crossing, not just failure of a separating test.
    for sign in (-1, 1):
        d = (-1, F(sign, 3), F(1, 3))
        p = (F(-3, 4), F(-sign, 2), F(-1, 4))
        f = (-2, 0, 0)
        q = (F(-3, 4), F(sign, 2), F(3, 4))
        assert add(scale(d, 2), scale(p, F(2, 3))) == add(f, scale(q, F(2, 3)))
        assert any(cross(p, q))
        assert add(scale(d, 2), scale(p, F(1, 2))) != add(f, scale(q, F(1, 2)))
    print("fourth straight turn blocked for both sides")


if __name__ == "__main__":

    def steered(u):
        if len(u) == 3:
            return 1 + int(u[2] > 2)
        return 1 if len(u) == 4 else rule(u)

    assert topology(11, rule) == {1: 11, 2: 28, 3: 22}
    assert topology(11, steered, 2) == {1: 11, 2: 28, 3: 22, 4: 7}

    geometry()
    fourth()
