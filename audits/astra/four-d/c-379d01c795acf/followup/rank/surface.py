"""Test the cut and deletion on a non-simple quotient. No owner imports."""

from collections import Counter
from itertools import product
from random import Random
from fractions import Fraction as F

# A closed oriented map. Paired darts 2i and 2i+1 have opposite directions.
# Obtained by diagonal exchanges starting from the simple genus-two example.
faces = [
    (0, 62, 66),
    (1, 20, 24),
    (2, 26, 22),
    (3, 32, 12),
    (4, 77, 16),
    (5, 59, 81),
    (6, 80, 44),
    (7, 53, 37),
    (8, 74, 49),
    (9, 70, 21),
    (10, 57, 71),
    (11, 27, 35),
    (13, 29, 41),
    (14, 83, 25),
    (15, 55, 50),
    (17, 33, 19),
    (18, 34, 30),
    (23, 72, 56),
    (28, 47, 64),
    (31, 79, 36),
    (38, 76, 68),
    (39, 63, 46),
    (40, 69, 78),
    (42, 45, 75),
    (43, 60, 82),
    (48, 54, 73),
    (51, 58, 52),
    (61, 67, 65),
]
assert sorted(t for f in faces for t in f) == list(range(84))
succ = {a: b for f in faces for a, b in zip(f, f[1:] + f[:1])}
tail = {}
links = []
for a in range(84):
    if a in tail:
        continue
    j = a
    link = []
    while j not in tail:
        tail[j] = len(links)
        link.append(j)
        j = succ[j ^ 1]
    assert j == a and len(link) == 7
    links.append(link)
edges = [(tail[a], tail[a ^ 1]) for a in range(0, 84, 2)]
triangles = [{tail[d] for d in f} for f in faces]
assert all(len(t) == 3 for t in triangles) and all(a != b for a, b in edges)
neighbors = [[tail[a ^ 1] for a in link] for link in links]
for a in range(84):
    assert tail[succ[a]] == tail[a ^ 1]
V = frozenset(range(len(links)))
assert len(V) == 12
multiplicities = Counter(tuple(sorted(e)) for e in edges)
assert max(multiplicities.values()) > 1


def components(A):
    remain = set(A)
    while remain:
        seen = set()
        queue = [next(iter(remain))]
        while queue:
            v = queue.pop()
            if v not in seen:
                queue.extend(w for w in neighbors[v] if w in remain)
                remain.remove(v)
                seen.add(v)
        yield frozenset(seen)


def rank(rows):
    pivots = {}
    for x in rows:
        while x:
            j = x.bit_length()
            if j not in pivots:
                pivots[j] = x
                break
            x ^= pivots[j]
    return len(pivots)


def chains(A):
    # Fundamental graph cycles as bit vectors on individual edges.
    tree = {}
    loops = []
    for v in sorted(A):
        if v in tree:
            continue
        tree[v] = 0
        q = [v]
        while q:
            x = q.pop()
            for a in links[x]:
                y = tail[a ^ 1]
                if y not in A:
                    continue
                path = tree[x] ^ (1 << (a // 2))
                if y not in tree:
                    tree[y] = path
                    q.append(y)
                elif path != tree[y] and x < y:
                    loops.append(path ^ tree[y])
    bd = [sum(1 << (a // 2) for a in f) for f, t in zip(faces, triangles) if t <= A]
    assert rank(loops + bd) == len(loops)
    return loops, bd


def data(A):
    e = sum(a in A and b in A for a, b in edges)
    f = sum(t <= A for t in triangles)
    cut = sum((a in A) != (b in A) for a, b in edges)
    z, b = chains(A)
    chi = len(A) - e + f
    assert cut == 7 * len(A) - 2 * e and chi == len(list(components(A))) - len(z) + rank(b) + (
        A == V
    )
    return chi, 2 * e - 3 * f, cut, z, b


def check():
    tab = {frozenset(i for i in V if (mask >> i) & 1): None for mask in range(1 << len(V))}
    for A in tab:
        tab[A] = data(A)
    assert list(components(V)) == [V] and tab[V][0] == -2

    def defect(A):
        return sum(max(0, -tab[c][0]) for c in components(A))

    def capped(A):
        # Colour a regular neighbourhood by its vertex set. A complementary
        # component of Euler characteristic 1 is a disk, adding one to chi.
        return sum(
            max(0, -tab[c][0] - sum(tab[u][0] == 1 for u in components(V - c)))
            for c in components(A)
        )

    counts = Counter()
    for A, (chi, b, cut, loops, bd) in tab.items():
        n = len(A)
        d = defect(A)
        small = capped(A)
        assert small <= d
        counts["disk gains"] += small < d
        for charge in d, min(2, small):
            assert 5 * max(0, n - 6 * charge) ** 2 <= cut**2
        R = frozenset(v for v in A if any(w not in A for w in neighbors[v]))
        interior = A - R

        def deletion(B):
            z, faces_B = tab[B][3:]
            assert rank(z + bd) - rank(bd) == len(z) - rank(faces_B)
            assert defect(B) <= d

        deletion(interior)
        for v in R:
            deletion(A - {v})
            counts["single deletions"] += 1
        if not R or any(sum(w in A for w in neighbors[v]) < 3 for v in A):
            continue
        ell = sum(x in R and y in R for x, y in edges)
        runs = sum(
            x in A and y not in A
            for v in R
            for x, y in zip(neighbors[v], neighbors[v][1:] + neighbors[v][:1])
        )
        assert runs == b and min(b, ell) >= len(R)
        chi1, b1 = tab[interior][:2]
        assert b + b1 + len(interior) == 3 * len(R) - ell - 3 * (chi + chi1)
        counts["peels"] += 1
    print(
        len(tab),
        "sets, multiplicity histogram",
        sorted(Counter(multiplicities.values()).items()),
        dict(counts),
    )
    rng = Random(991)
    moves = [(d, j, k) for d in range(84) for j, k in product(range(7), repeat=2)]
    assert len(moves) == 12 * 7 * 49
    strict = 0
    tests = [[[1] * 7 for _ in V], [[int(j == 0) for j in range(7)] for _ in V]]
    tests.extend([[rng.randrange(6) for j in range(7)] for v in V] for _ in range(256))
    for masses in tests:
        W = sum(map(sum, masses))
        s = list(map(sum, masses))
        layers = [frozenset(v for v in V if s[v] >= t) for t in range(1, max(s) + 1)]
        cut = sum(tab[A][2] for A in layers)
        D = sum(min(2, capped(A)) for A in layers)
        assert sum(map(len, layers)) == W
        # S is the directed sum on integer vertex masses, i.e. 7M.
        S = sum(min(s[tail[d]], s[tail[d ^ 1]]) for d in range(84))
        actual = sum(min(masses[tail[d]][j], masses[tail[d ^ 1]][k]) for d, j, k in moves)
        assert S + cut == 7 * W and actual <= 7 * S
        assert 5 * max(0, W - 6 * D) ** 2 <= cut**2
        strict += actual < 7 * S
    print(
        len(tests),
        "weight arrays, strict comparisons",
        strict,
        "directed flag pairs per test",
        len(moves),
    )
    assert 10079**2 > 5 * (6 * 750) ** 2
    # Independent stronger uniform loss using w in [0,1] and the signs of P.
    Rupper = F("0.7082") * F(22, 7) + F("3.081")
    Rlower = -F(".3604") * F(22, 7)
    Kmin = 1 - F("1.4227") - max(Rupper, -Rlower)
    Hmin = F("2.2360679") - 7 + 7 * Kmin
    assert Hmin > -45
    print("lower bound on H", Hmin, "conservative loss 45")


if __name__ == "__main__":
    check()
