"""Finite checks for README.md here. Standard library only: python3 -BS central.py"""
from fractions import Fraction as Q
from itertools import combinations, product
from random import Random

DEG = 4  # Magnus series are kept through this degree


def mul(a, b):
    out = {}
    for u, x in a.items():
        for v, y in b.items():
            if len(u) + len(v) <= DEG:
                out[u + v] = out.get(u + v, 0) + x * y
    return {k: v for k, v in out.items() if v}


def magnus(word):  # letters are (generator, +1 or -1)
    out = {(): 1}
    for g, e in word:
        out = mul(out, {(): 1, (g,): 1} if e > 0 else {(g,) * k: (-1) ** k for k in range(DEG + 1)})
    return out


inv = lambda w: tuple((g, -e) for g, e in reversed(w))


def reduce(w):
    out = []
    for g, e in w:
        if out and out[-1] == (g, -e):
            out.pop()
        else:
            out.append((g, e))
    return tuple(out)


def lead(w):  # (c, degree-c part), where w is in gamma_c and not gamma_(c+1); None beyond DEG
    m = magnus(w)
    for c in range(1, DEG + 1):
        part = {k: v for k, v in m.items() if len(k) == c}
        if part:
            return c, part
    return None


def positive(w):  # sign by the leading part: a + b sqrt 2 in degree one, first coefficient above that
    c, part = lead(w)
    if c == 1:
        a, b = part.get((0,), 0), part.get((1,), 0)
        return (a >= 0 and b >= 0) or (a * a > 2 * b * b if a > 0 else 2 * b * b > a * a if b > 0 else False)
    return part[min(part)] > 0


def order_checks():
    rng = Random(8)
    word = lambda n: reduce([(rng.randrange(2), rng.choice((1, -1))) for _ in range(n)])
    com = lambda x, y: reduce(inv(x) + inv(y) + x + y)
    less = lambda x, y: positive(reduce(inv(x) + y))
    pool = [word(rng.randrange(1, 7)) for _ in range(60)]
    pool += [com(word(2), word(2)) for _ in range(30)]
    pool += [com(com(((0, 1),), ((1, 1),)), word(1)) for _ in range(10)]
    pool = [w for w in dict.fromkeys(pool) if w and lead(w)]
    done = 0
    for _ in range(3000):
        g, x, y = rng.choice(pool), rng.choice(pool), rng.choice(pool)
        d = reduce(inv(x) + y)
        if not d or not lead(d):
            continue
        assert less(x, y) != less(y, x)
        assert less(x, y) == less(reduce(g + x), reduce(g + y)) == less(reduce(x + g), reduce(y + g))
        # cosets are convex: a word z of deeper level than d cannot carry x past y
        z = rng.choice(pool)
        if lead(z)[0] > lead(d)[0]:
            assert less(reduce(x + z), y) == less(x, y)
        done += 1
    # A nontrivial word of n letters has level at most n.
    for n in range(1, 5):
        for w in product(((0, 1), (0, -1), (1, 1), (1, -1)), repeat=n):
            r = reduce(w)
            assert not r or lead(r)[0] <= n
    print(done, "comparisons: total, invariant on both sides, cosets convex; level <= length through 4")


def band():
    """Six punctured icosahedra and six tunnels round a hexagon of the diamond graph (order_flat.md section 3)."""
    r5, r2 = 5 ** .5, 2 ** .5
    phi = (1 + r5) / 2
    s = (1 + phi + r2) / 3
    dirs = [t for t in product((1, -1), repeat=3) if t[0] * t[1] * t[2] == 1]
    steps = [dirs[0], dirs[1], dirs[2], dirs[0], dirs[1], dirs[2]]
    site, sites = (0, 0, 0), []
    for i, t in enumerate(steps):
        sites.append(site)
        site = tuple(a + (b if i % 2 == 0 else -b) for a, b in zip(site, t))
    assert site == (0, 0, 0) and len(set(sites)) == 6
    ico = [p[k:] + p[:k] for p in ((0., a / 2, b * phi / 2) for a in (1, -1) for b in (1, -1)) for k in range(3)]
    pts = [tuple(s * c + o for c, o in zip(site, p)) for site in sites for p in ico]
    near = lambda a, b: abs(sum((x - y) ** 2 for x, y in zip(a, b)) - 1) < 1e-9
    assert len(pts) == 72
    edges = [(i, j) for i, j in combinations(range(72), 2) if near(pts[i], pts[j])]
    E = set(edges)
    tri = [t for t in combinations(range(72), 3) if all(e in E for e in combinations(t, 2))]
    mouths = []  # triangles in a mouth plane: normal is +-t on A sites, the opposite on B sites
    for t in tri:
        k = {v // 12 for v in t}
        if len(k) == 1:
            k = k.pop()
            c = [sum(pts[v][i] for v in t) / 3 - s * sites[k][i] for i in range(3)]
            if max(c, key=abs) and max(map(abs, c)) - min(map(abs, c)) < 1e-9 and (c[0] * c[1] * c[2] > 0) == (k % 2 == 0):
                mouths.append(t)
    faces = [t for t in tri if t not in mouths]
    return edges, faces, mouths


def quotient(edges, faces):
    """Integer first homology by elimination with unit pivots: a vector for each directed edge."""
    adj = {}
    for i, j in edges:
        adj.setdefault(i, []).append(j); adj.setdefault(j, []).append(i)
    tree, seen, todo = set(), {0}, [0]
    while todo:
        x = todo.pop()
        for y in adj[x]:
            if y not in seen:
                seen.add(y); todo.append(y); tree.add((min(x, y), max(x, y)))
    val = {e: ({} if e in tree else {e: 1}) for e in edges}
    add = lambda a, b, k: {t: c for t in set(a) | set(b) if (c := a.get(t, 0) + k * b.get(t, 0))}
    for a, b, c in faces:
        rel = add(add(val[a, b], val[b, c], 1), val[a, c], -1)
        if rel:
            t = next(t for t, x in rel.items() if abs(x) == 1)
            sub = {k: -x * rel[t] for k, x in rel.items() if k != t}
            for e, v in val.items():
                if t in v:
                    val[e] = add({k: x for k, x in v.items() if k != t}, sub, v[t])
    free = sorted({t for v in val.values() for t in v})
    vec = lambda v, k=1: tuple(k * v.get(t, 0) for t in free)
    return len(free), {**{e: vec(v) for e, v in val.items()}, **{(j, i): vec(v, -1) for (i, j), v in val.items()}}


def band_checks():
    edges, faces, mouths = band()
    deg = [sum(v in e for e in edges) for v in range(72)]
    cut = sum(7 - d for d in deg)
    assert (len(edges), len(faces), len(mouths), cut) == (216, 132, 24, 72)
    rank, volt = quotient(edges, faces)
    assert rank == 13 == 1 - (72 - 216 + 132)
    zero = (0,) * rank
    plus = lambda a, b: tuple(x + y for x, y in zip(a, b))
    for a, b, c in faces:
        assert plus(plus(volt[a, b], volt[b, c]), volt[c, a]) == zero
    for a, b, c in mouths:
        assert plus(plus(volt[a, b], volt[b, c]), volt[c, a]) != zero
    print("band: 72 vertices, 216 edges, 132 faces, cut 72, rank 13; all 24 mouth loops nonzero in homology")
    # The inequality of section 3 in the free abelian cover: h|A| - |cut A| >= 88.99 |B| - 432 (|B+| - |B|).
    h, moves = Q(2236060, 10 ** 6), set(volt.values())
    ball = {zero}
    for j in range(2):
        bigger = {plus(g, x) for g in ball for x in moves}
        out = sum(plus(g, x) not in ball for g in ball for x in volt.values())
        deficit = h * 72 * len(ball) - 72 * len(ball) - out
        assert ball <= bigger and out <= 432 * (len(bigger) - len(ball))
        assert deficit >= Q(8899, 100) * len(ball) - 432 * (len(bigger) - len(ball))
        print("radius", j, "ball", len(ball), "next", len(bigger), "deficit", float(deficit))
        ball = bigger


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    order_checks()
    band_checks()
