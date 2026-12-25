"""Independent disk check of the symbolic construction and both ordered trees."""

from verify21 import prev, stars
from support import rules


def example(depth=8):
    n, T, h = prev.disk(depth)
    L = stars(n, T)[0]
    rings = [[0], list(L[0])]
    A = {0, *rings[1][:5]}
    for d in range(1, depth):
        row = rings[-1]
        nxt = []
        spans = {}
        types = {}
        for k, i in enumerate(row):
            link = L[i]
            start = link.index(row[k - 1])
            end = link.index(row[(k + 1) % len(row)])
            outward = [link[(start + r) % 7] for r in range(1, (end - start) % 7)]
            assert len(outward) in (3, 4) and all(h[v] == d + 1 for v in outward)
            spans[i] = outward
            types[i] = "A" if len(outward) == 4 else "B"
            nxt.extend(outward[:-1])
        assert len(nxt) == len(set(nxt)) == sum(k == d + 1 for k in h.values())
        assert all(
            spans[i][-1] == spans[row[(k + 1) % len(row)]][0] for k, i in enumerate(row)
        )
        rings.append(nxt)
        for k, i in enumerate(row):
            if i not in A or row[k - 1] in A:
                continue
            w = ""
            block = []
            j = k
            while row[j % len(row)] in A:
                v = row[j % len(row)]
                w += types[v]
                block.extend(spans[v][:-1])
                j += 1
                assert j - k < len(row)
            mask = "11110001100111" if d == 1 else rules[w]
            assert len(mask) == len(block) - 1
            A.update(v for v, on in zip(block[1:], mask) if on == "1")
    assert len(set().union(*map(set, rings))) == n
    for row in rings[:-1]:
        for i in row:
            if i in A:
                assert len(A.intersection(L[i])) == 5
    for o in (1, -1):
        layer = [(0, rings[1][2], 2)]
        for d in range(1, depth + 1):
            layer = [v for triple in layer for v, _ in prev.choices(L, {}, o, triple)]
            assert all(i not in A and h[i] == d for i, j, m in layer)
            assert len({i for i, j, m in layer}) == len(layer)
        print("Order", o, "stationary tree at depth", depth, len(layer))
    print("Active by ring", [len(A.intersection(r)) for r in rings])
    print("All sites", [len(r) for r in rings])
    return rings, A, L


if __name__ == "__main__":
    example()
