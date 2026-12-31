"""Exact six-long classification, with a seven-plus-six check at a marked edge."""

from itertools import combinations
from long_straight_six import test_star, rat, choose, norm2, sub, Q
from check import separate

V = range(7)


def edge(i, j):
    return tuple(sorted((i, j)))


rim = {edge(i, (i + 1) % 7) for i in V}
chords = set(combinations(V, 2)) - rim
word = [edge(i, (i + d) % 7) for i in V for d in (2, 3)]
window = {(0, 4), (1, 3), (1, 4), (1, 5), (2, 5), (3, 5), (4, 6)}


def orbit(L):
    return {
        tuple(sorted(edge((k + h * i) % 7, (k + h * j) % 7) for i, j in L))
        for k in V
        for h in (-1, 1)
    }


def rep(L):
    return min(orbit(L))


def name(L):
    return " ".join(str(i) + str(j) for i, j in sorted(L))


def base(L):
    # Three-entry test, then the common-cap obstruction.
    if any(not L.intersection((word * 2)[i : i + 3]) for i in range(14)):
        return False
    far = L | rim
    for a, b in far:
        common = [
            t
            for t in V
            if t not in (a, b) and edge(a, t) not in L and edge(b, t) not in L
        ]
        for triple in combinations(common, 3):
            if all(e in far for e in combinations(triple, 2)):
                return False
    return True


def classify():
    first = {rep(L) for L in combinations(sorted(chords), 6) if base(set(L))}
    certain = {L for L in first if all(set(L).intersection(w) for w in orbit(window))}
    for L in sorted(first):
        print(name(L), "realized" if L in certain else "excluded", len(orbit(L)))
    assert len(first) == 5 and len(certain) == 3
    assert sum(len(orbit(L)) for L in certain) == 35
    return certain


zero = (rat(0),) * 3


def star(guides, branch=1):
    p = [(rat(1), rat(0), rat(0)), (rat(1, 2), rat(3, 4).root(), rat(0))]
    for g in guides:
        p.append(choose([zero, p[-1]], g, 1))
    p.append(choose([zero, p[-1], p[0]], branch, 1))
    return p


samples = [
    [(2, 1, 2), (1, 3, 0), (0, 2, -3), (2, 2, 0)],
    [(1, 1, 2), (1, 2, 0), (2, 0, -1), (2, -1, 1)],
    [(2, 0, -1), (1, 2, 0), (1, 0, -1), (0, 2, -1)],
]


def hinge():
    # The common vertices are 0,7 (centers) and 1,6 (opposite vertices).
    h = rat(511, 1000)
    b = (rat(3, 4) - h * h).root()
    u = (rat(1), rat(0), rat(0))
    a = (rat(1, 2), b, h)
    d = (rat(1, 2), b, -h)
    assert norm2(sub(a, d)).lo > Q
    left = [
        (421827167, -711952272, 561414110),
        (579455685, -484724612, -655189407),
        (417456328, 306910462, 855298885),
    ]
    right = [
        (343071872, 381861585, -858186122),
        (-420210764, 727126969, 542871333),
        (639711954, -117618747, 759562010),
    ]

    def link(guides, branch):
        p = [u, a]
        for g in guides:
            p.append(choose([zero, p[-1]], g, 10**9))
        return p + [choose([zero, p[-1], d], branch, 1), d]

    p = link(left, -1)
    q = link(right, 1)
    assert len(test_star(p)) == 7 and len(test_star(q)) == 6
    x = p + [zero] + [(rat(1) - r, s, t) for r, s, t in q[2:6]]
    grid = [tuple(y.grid() for y in v) for v in x]
    faces = set()
    for center, cycle in [(7, list(V)), (0, [7, 1, 8, 9, 10, 11, 6])]:
        for i in V:
            faces.add(tuple(sorted([center, cycle[i - 1], cycle[i]])))
    assert len(faces) == 12
    for f, g in combinations(sorted(faces), 2):
        common = sorted(set(f) & set(g))
        for mask in range(1 << len(common)):
            drop = {v for i, v in enumerate(common) if mask >> i & 1}
            assert separate(
                [grid[v] for v in set(f) - drop],
                [grid[v] for v in set(g) - (set(common) - drop)],
            )
    print("marked edge, opposite distance 511/500, 7 + 6 long, 66 face pairs checked")


def run():
    assert classify() == {rep(test_star(star(g))) for g in samples}
    hinge()


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    run()
