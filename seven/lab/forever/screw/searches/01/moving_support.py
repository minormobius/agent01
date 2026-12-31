"""Every moving vertex of a unit family forces exponential spread.

Only the five-neighbor rule is used here. Check the transfer for
all possible cyclic boundary words via a finite graph potential.
"""

from itertools import product

BITS = (0, 1)
TYPES = (1, 2)
# For a private vertex the sorted lateral symbols are 00,01,02,11,12,22.
# For a shared vertex they are 00,01,11. Row index = moving parents.
PRIVATE = ((140, 140, 140, 120, 98, 76),
           (140, 140, 118, 80, 56, 32))
SHARED = ((140, 140, 121), (140, 140, 121), (140, 119, 101))


def weight(k, parents, left, right):
    a, b = sorted((left, right))
    if k == 1:
        return PRIVATE[parents][(0, 2, 3)[a]+b]
    assert k == 2 and b <= 1
    return SHARED[parents][a+b]


def transfers():
    letters = tuple(product(TYPES, BITS))
    for (l, u), (k, v), (r, w) in product(letters, repeat=3):
        if k == 2 and 2 in (l, r):
            continue
        for j in range(k+1) if v else (0,):
            old = v*weight(k, j, l*u, r*w)
            # The last private child of the left neighbor, followed
            # by our full child list, including both shared endpoints.
            for bits in product(BITS, repeat=6-k):
                y = bits[1:]
                if v and j + u + w + sum(y) < 5:
                    continue
                new = y[0]*weight(2, u+v, bits[0], y[1])
                for i in range(1, len(y)-1):
                    left = (2 if i == 1 else 1)*y[i-1]
                    right = (2 if i == len(y)-2 else 1)*y[i+1]
                    new += y[i]*weight(1, v, left, right)
                yield (l, u, k, v, *bits[:2]), (k, v, r, w, *bits[-2:]), 4*new-7*old


def potential(edges):
    nodes = {x for a, b, _ in edges for x in (a, b)}
    h = dict.fromkeys(nodes, 0)
    for _ in nodes:
        for a, b, cost in edges:
            h[b] = min(h[b], h[a]+cost)
    # Discard the derivation. This check suffices by telescoping.
    assert all(cost+h[a]-h[b] >= 0 for a, b, cost in edges)
    return h


def verify():
    assert min(map(min, PRIVATE+SHARED)) == 32
    assert max(map(max, PRIVATE+SHARED)) == 140
    initial = [sum(weight(1, 1, bits[j-1], bits[(j+1) % 7])
                   for j in range(7) if bits[j])
               for bits in product(BITS, repeat=7) if sum(bits) >= 5]
    assert len(initial) == 29 and min(initial) == 520
    edges = list(transfers())
    h = potential(edges)
    print("initial masks, minimum weight, states, arcs", len(initial), min(initial), len(h), len(edges))
    assert (len(h), len(edges)) == (48, 854)
    for n in (1, 2, 3, 4, 5, 6, 9, 12, 20, 30):
        d = 140*4**(n-1)
        print(n, max(5, (520*7**(n-1)+d-1)//d))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
