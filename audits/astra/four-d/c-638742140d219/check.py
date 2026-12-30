"""Independent ball checks on the lifted strip. Use winding angles and LP witnesses."""

from collections import Counter
from itertools import combinations, product
from flint import arb_mat
from vec import R, add, mul, sub, dot, cross, det, norm2, common, ring
from planes import separate

s = 1 / R(2).sqrt()
h = s.sqrt() / 2
b = (s, R(0), h)
ex = (R(1), R(0), R(0))
ez = (R(0), R(0), R(1))


def transform(i, p):
    x, y, z = p
    co = (1, s, 0, -s, -1, -s, 0, s)
    C, S = co[i % 8], co[(i - 2) % 8]
    return C * x - S * y, S * x + C * y, z if i % 2 == 0 else -z


def solve(rows, rhs):
    a = arb_mat(rows)
    assert abs(a.det()) > 0
    ans = a.solve(arb_mat([[x] for x in rhs]))
    return tuple(ans[i, 0] for i in range(3))


def unit(x):
    return mul(x, 1 / norm2(x).sqrt())


def tip(start, end, u, w, t):
    theta = 2 * t.atan()
    return add(
        mul(add(start, end), R(".5")),
        mul(u, R(3).sqrt() * theta.cos() / 2),
        mul(w, R(3).sqrt() * theta.sin() / 2),
    )


def base():
    bars = [sub(transform(j, b), b) for j in (1, 2)]
    inv = arb_mat(bars + [ex]).inv()
    assert all(sum(abs(inv[i, j]) for j in range(3)) < R("2.415") for i in range(3))
    rows = [add(z, mul(sub(transform(-j, b), b), R(10) ** (-j))) for j, z in enumerate(bars, 1)]
    v = cross(*rows)
    assert v[0] > 0
    A, C = transform(2, b), transform(-2, b)
    q = tip(b, A, (s, s, 0), ez, R("1.79"))
    z = tip(b, C, (s, -s, 0), ez, R("1.33"))
    m = add(b, common(sub(q, b), sub(z, b), 1))
    d = sub(q, A)
    side = unit(cross(d, ez))
    w = tip(A, q, side, cross(d, side), R("-.402"))
    P = dict(B=b, Q=q, Z=z, M=m, W=w, A=A, C=C)
    V = dict(B=v, A=mul(transform(2, v), R(".01")), C=mul(transform(-2, v), 100))
    for vertex, neighbors, axis, speed in [
        ("Q", "BA", ex, 20),
        ("Z", "BC", ex, 990),
        ("M", "BQZ", None, 0),
        ("W", "AQ", cross(sub(w, A), d), 1),
    ]:
        rows = [sub(P[vertex], P[p]) for p in neighbors]
        rhs = [dot(y, V[p]) for y, p in zip(rows, neighbors, strict=True)]
        if axis:
            rows.append(axis)
            rhs.append(speed)
        V[vertex] = solve(rows, rhs)
    return P, V


P, V = base()


def vertex(i, k="B"):
    return (i, k)


def residue(part):
    i, k = part
    return (i % 8, k)


def pos(v):
    i, k = v
    return transform(i, P[k])


def vel(v):
    i, k = v
    return mul(transform(i, V[k]), R(10) ** (-i))


def turn(i):
    orient = 1 - 2 * (i % 2)
    yield tuple(vertex(j) for j in range(i, i + 3))[::orient]
    if i % 4 < 2:
        path = [vertex(i + 2)] + [vertex(i, j) for j in "QMZ"] + [vertex(i - 2)]
        for p, q in zip(path, path[1:]):
            yield (vertex(i), p, q)[::orient]
        yield (vertex(i + 2), vertex(i, "W"), vertex(i, "Q"))[::orient]


# Test every lifted bar at actual scale and with the deck shift, not a cyclic derivative list.
for i in range(-8, 16):
    for tri in turn(i):
        for p, q in ring(tri):
            x, y = sub(pos(p), pos(q)), sub(vel(p), vel(q))
            assert abs(norm2(x) - 1) < R("1e-35") and abs(dot(x, y)) < R("1e-25")
            assert abs(norm2(sub(vel((p[0] + 8, p[1])), mul(vel(p), R("1e-8"))))) < R("1e-56")
F = [tuple(map(residue, tri)) for i in range(8) for tri in turn(i)]
links = {}
edges = Counter()
for tri in F:
    for j, p in enumerate(tri):
        links.setdefault(p, []).append((tri[(j + 1) % 3], tri[j - 1]))
        edges[p, tri[(j + 1) % 3]] += 1
assert len(F) == 28 and len(links) == 24 and max(edges.values()) == 1
assert len({frozenset(e) for e in edges}) == 52
print("24 vertices, 52 edges, 28 faces. Lifted bars across three turns pass")
least = R(1)
counts = Counter()
for p, arcs in links.items():
    direction = unit(vel(p))
    steps = dict(arcs)
    start = set(steps) - set(steps.values())
    full = p[1] == "B" and p[0] % 4 < 2
    assert len(start) == int(not full)
    assert len(arcs) == len(steps) == len(set(steps.values()))
    if p[1] == "B":
        assert len(arcs) == 6 + int(full)
    counts[len(arcs)] += 1
    first = ptr = min(start or steps)
    total = R(0)
    while ptr in steps:
        nxt = steps.pop(ptr)
        u, v = [sub(pos(q), pos(p)) for q in (ptr, nxt)]
        sine = det(u, v, direction)
        assert sine > R(".004576")
        least = min(least, sine.lower())
        total += R.atan2(sine, dot(u, v) - dot(u, direction) * dot(v, direction))
        ptr = nxt
    assert not steps and (first == ptr) == full
    if full:
        assert abs(total - 2 * R.pi()) < R("1e-32")
    else:
        assert total < 2 * R.pi()
print("fan size counts", sorted(counts.items()), "least normalized product %.9f" % float(least))

pairs = 0
for i, (f, g) in enumerate(combinations(F, 2)):
    if not set(f) & set(g):
        assert separate(i, [(sub(pos(j), pos(k)), 0) for j, k in product(f, g)])
        pairs += 1
assert pairs == 246
print(pairs, "strict integer separating planes verified on balls")


def cone(i, j, cycle, indices, bounds):
    rays = [sub(v, pos(vertex(i))) for v in cycle]
    assert all(norm2(sub(x, rays[t - 2])) > 0 for t, x in enumerate(rays))
    normals = [cross(x, y) for x, y in ring(rays)]
    target = sub(pos(vertex(i)), pos(vertex(j)))
    coeff = solve(list(zip(*(normals[j] for j in indices))), target)
    assert all(1000 * x > k for x, k in zip(coeff, bounds, strict=True))
    print("outward", i, indices, "coefficients exceed", bounds, "/1000")


def x(i, k="B"):
    return pos(vertex(i, k))


assert norm2(sub(x(0, "W"), x(4, "Z"))) < R(9) / 16
for branch, basis, expected in [(1, (1, 4, 6), (824, 584, 577)), (-1, (0, 2, 5), (855, 963, 1081))]:
    Y = add(x(2), common(sub(x(0, "Q"), x(2)), sub(x(4, "Z"), x(2)), branch))
    cone(2, 4, [x(0), x(1), x(3), x(4), x(4, "Z"), Y, x(0, "Q")], basis, expected)
cone(4, 2, [x(2), x(3), x(5), x(6), x(4, "Q"), x(4, "M"), x(4, "Z")], (0, 2, 4), (963, 855, 1081))
