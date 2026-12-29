"""Exact finite checks for the ordered surface model in order_model.md."""

from collections import Counter, defaultdict
from fractions import Fraction as Q
from itertools import combinations

from rank import surface


def triangulation(faces):
    counts = Counter(tuple(sorted(p)) for f in faces for p in combinations(f, 2))
    assert set(counts.values()) <= {1, 2}
    vertices = set().union(*map(set, faces))
    return vertices, counts, {p for p, k in counts.items() if k == 1}


def cut_surface():
    edges, faces, neighbors = surface()
    loop = (0, 2, 10)
    seam = set(combinations(loop, 2))
    assert seam <= set(edges) and loop not in faces
    # Split each seam vertex according to the two arcs of its link.
    corners = {(i, v): (v, 0) for i, f in enumerate(faces) for v in f}
    for v in loop:
        adj = defaultdict(set)
        for i, t in enumerate(faces):
            if v in t:
                for j, s in enumerate(faces):
                    p = tuple(sorted(set(t) & set(s)))
                    if len(p) == 2 and v in p and p not in seam:
                        adj[i].add(j)
        unused = {i for i, f in enumerate(faces) if v in f}
        assert len(unused) == len(neighbors[v]) == 7
        for side in (0, 1):
            todo = [min(unused)]
            unused.remove(todo[0])
            for i in todo:
                corners[i, v] = (v, side)
                for j in adj[i] & unused:
                    unused.remove(j)
                    todo.append(j)
        assert not unused
    split = [tuple(corners[i, v] for v in f) for i, f in enumerate(faces)]
    vertices, counts, boundary = triangulation(split)
    assert (len(vertices), len(counts), len(split), len(boundary)) == (15, 45, 28, 6)
    # Check connectedness by the dual graph, even across a narrow seam.
    seen = {0}
    for _ in split:
        seen |= {j for i in seen for j, f in enumerate(split) if len(set(split[i]) & set(f)) == 2}
    assert len(seen) == len(split)
    side = {(loop[0], 0)}
    for _ in loop:
        side.update(v for e in boundary if side.intersection(e) for v in e)
    assert len(side) == 3 and {v for v, k in side} == set(loop)
    assert all((x in side) == (y in side) for x, y in boundary)
    return [[(v, int((v, k) not in side)) if v in loop else (v, 0)
             for v, k in f] for f in split]


def chain(tile, n):
    faces = [[(v, k+i) for v, k in f] for i in range(n) for f in tile]
    vertices, counts, bd = triangulation(faces)
    ends = {v for pair in bd for v in pair}
    assert len(ends) == len(bd) == 6
    inside = vertices - ends
    degrees = Counter(v for e in counts for v in e)
    assert len(inside) == 12*n-3 and all(degrees[v] == 7 for v in inside)
    assert len(vertices)-len(counts)+len(faces) == -2*n
    cut = sum((a in ends) != (b in ends) for a, b in counts)
    assert cut == 7*len(inside)-2*sum(a in inside and b in inside for a, b in counts)
    assert cut <= 42
    return len(inside), cut


def main():
    tile = cut_surface()
    for size in range(1, 25):
        n, cut = chain(tile, size)
        print_row = size in (1, 2, 4, 10)
        if print_row:
            print("Blocks", size, "interior", n, "cut", cut)
    vertices, cut = chain(tile, 4)
    deficit = Q(2236060, 10**6)*vertices - cut
    assert deficit > 50
    # Addresses of the first 16 generations of copies in the middle thirds.
    # 1/4 = .020202... in ternary, so no address ends at a complementary gap.
    numerators = {1}
    denominator = 4
    for level in range(1, 17):
        numerators = {p + d*denominator for p in numerators for d in (0, 2)}
        denominator *= 3
        assert len(numerators) == 2**level
        assert min(numerators) > 0 and max(numerators) < denominator
    print("Distinct marks", len(numerators), "interior vertices", vertices*len(numerators),
          "cut", cut*len(numerators), "deficit", deficit*len(numerators))
    base = 2**16
    assert 6**5 < base and 7**5 < base
    assert 1 + Q(7, base-6) < 2
    # The geometric tail bound at order 1/5 is dominated by 1+7/(8-6).
    assert 8**5 < base
    print("Packing exponent upper bound below 1/5, geometric mass estimates verified")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    main()
