"""Uniform radius-two collars on the post-split tails in long_relay.md."""

from collections import Counter
from itertools import combinations, product
from functools import cache

from long_relay import O, P, W, D
from long_cubic import proof, counts, compare, triangle
from long_five import ball, shifted
from check import rat, scale, add, sub

# Local coordinates use a=(sqrt(8)/3,0,1/3), b=(0,1,0), c=(0,0,1).
rt = rat(8).root()


def local(v, den=12):
    x, y, z = v
    return rt * rat(x, 3 * den), rat(y, den), rat(x + 3 * z, 3 * den)


b = local((0, 1, 0), 1)
c = local((0, 0, 1), 1)


def coords():
    o, p, w, d = map(local, (O, P, W, D))

    def guide(u, v, g):
        return proof.choose([u, v], g, 10**9)

    l = guide(p, sub(d, c), [-1567727635, 447329401, -1006515107])
    n = guide(p, d, [-1539081527, -3936431, -732090707])
    m = proof.choose([p, l, n], 1, 1)
    i = guide(d, n, [-561003434, -126121061, -900715023])
    j = proof.choose([d, i, add(l, c)], -1, 1)
    t = local((-150, -160, 50), 228)
    h = local((-51, 14, -97), 228)
    return dict(O=o, P=p, W=w, D=d, L=l, M=m, N=n, I=i, J=j, T=t, H=h)


def fan(o, *ns):
    return [(o, p, q) for p, q in zip(ns, ns[1:])]


def faces():
    return (
        fan("O", "W", "W+", "O+", "P+", "D", "P")
        + fan("W", "W+", "T", "H", "T-")
        + fan("P", "D-", "L", "M", "N", "D")
        + fan("D", "N", "I", "J", "L+")
    )


def vertex(k):
    return k[0], {"": 0, "+": 1, "-": -1}[k[1:]]


def band_control(block):
    # Coordinates along one abstract row, indexed by type and depth.
    depth = dict(O=0, W=0, P=0, D=1, H=1, T=1, N=1, M=1, L=1, J=2, I=2)
    expected = set()
    for f in block:
        low = min(depth[t] + k for t, k in f)
        expected.add(frozenset((t, depth[t] + k - low) for t, k in f))

    def row(s):
        return [(t, 0) for t in s]

    def upper(s):
        return [(t, 1) for t in s]

    # Edge apices H,W,D,L,I and the private children between them.
    generated = set()
    for t, chain in [("W", "HTW"), ("O", "WOPD"), ("P", "DNML"), ("D", "LJI")]:
        generated.update(
            frozenset(row(t) + upper(x + y)) for x, y in zip(chain, chain[1:])
        )
    for pair, apex in zip(("TW", "WO", "OP", "PD", "DN"), "HWDLI"):
        generated.add(frozenset(row(pair) + upper(apex)))
    assert len(generated) == 15 and generated == expected


def topology():
    # Check all links and count the disk in the infinite tail.
    block = [tuple(map(vertex, f)) for f in faces()]
    band_control(block)
    assert (
        len(set(tuple(sorted(shifted(f, -min(i for _, i in f)))) for f in block)) == 15
    )
    deg = Counter(t for f in block for t, i in f)
    assert {x for x in deg if deg[x] == 7} == set("OPWD")
    for t, d in deg.items():
        edges = set()
        for f in block:
            for i, (s, j) in enumerate(f):
                if s == t:
                    edges.add(tuple(sorted(shifted([f[i - 1], f[(i + 1) % 3]], -j))))
        seen = {next(iter(edges))[0]}
        while True:
            nxt = seen | {a for e in edges if set(e) & seen for a in e}
            if seen == nxt:
                break
            seen = nxt
        assert len(edges) == d and len(seen) == d + (d != 7)
        assert max(Counter(v for e in edges for v in e).values()) == 2
    disk = ball([tuple(("OPWDLMNIJTH".index(t), i) for t, i in f) for f in block], 2)
    print("disk", disk, "degrees", dict(deg))
    assert disk == ([1, 7, 21], 63, 35)


def replay():
    X = coords()
    counts.clear()

    @cache
    def patch(row, m):
        def key(t):
            name, offset = vertex(t)
            return (name, row, m + offset)

        def pos(k):
            name, x, y = k
            return add(X[name], add(scale(b, rat(x)), scale(c, rat(y))))

        result = []
        for f in faces():
            keys = [key(t) for t in f]
            points = list(map(pos, keys))
            if row == m == 0:
                for x, y, z in points:
                    la = rat(3) * x * rt.inv()
                    nu = z - x * rt.inv()
                    assert rat(-17, 10).hi < la.lo <= la.hi < rat(13, 50).lo
                    assert rat(-9, 10).hi < y.lo <= y.hi < rat(4, 5).lo
                    assert rat(-1).hi < nu.lo <= nu.hi < rat(11, 10).lo
            result.append(triangle(keys, points))
        return result

    fs = patch(0, 0)
    for f, g in combinations(fs, 2):
        compare(f, g, "same block")
    for row, m in [(0, 1), (0, 2)] + [(1, i) for i in range(-2, 3)]:
        for f, g in product(fs, patch(row, m)):
            compare(f, g, "distinct blocks")
    print("tail comparisons", dict(counts))
    assert counts == {"same block": 105, "distinct blocks": 1575}


if __name__ == "__main__":
    topology()
    replay()
