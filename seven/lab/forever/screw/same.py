"""Check witnesses for the 78 exclusions in turn.md §§5–6. Requires python-sat."""

from collections import Counter
from itertools import combinations

from placement import Collar
from turn import patterns


def conflict(c, a, b):
    # Both orders matter. The source supplies the turns, the target
    # supplies the other visit to Q. These may be far apart.
    extreme = None
    for source, target in ((a, b), (b, a)):
        for x, d, j in ((13, 1, 44), (20, -1, 49)):
            p, q, r = [(2, x + k*d) for k in range(3)]
            k, o = c.parents[p][::d]
            k2, o2 = c.parents[2, j-d][::d]
            assert k in c.on and (1, k[1]-d) not in c.on
            assert o2 in c.on and k2 not in c.on
            assert (k2[1]-k[1]) % 6 == (o2[1]-o[1]) % 6 == (j-q[1]) % 15 == 0
            before = [(2, x-i*d) for i in (1, 2, 3)]
            assert c.children[k][::d] == before[::-1] + [p]
            assert c.children[o][::d] == [p, q, r]
            assert c.children[o2][1] == (2, j)
            if not {p, q} <= source or source.intersection(before + c.children[p] + c.children[q]):
                continue
            if (2, j) not in target:
                return 'missing middle', j
            if r not in source or source.intersection(c.children[r] + [(2, x+3*d)]):
                continue
            if (2, j-1) in target or (2, j+1) in target:
                continue
            children = c.children[2, j]
            if children[0] not in target or children[-1] not in target:
                extreme = 'missing extreme', j

    if extreme:
        return extreme

    for i in (303, 337):
        center = (4, i)
        if center not in a or center not in b:
            continue
        children = c.children[center]
        assert len(children) == 3
        if a.intersection(children) or b.intersection(children):
            continue
        left, right = (4, i-1), (4, i+1)
        if (left not in a and right not in b) or (right not in a and left not in b):
            return 'opposite ends', i
    return None


def check_reversal(c, blocks):
    # A different choice of indexing of the whole comparison. Do not
    # reflect an open block in isolation. Its ends need not be preserved.
    period = {1: 18, 2: 45, 3: 117, 4: 306}
    offset = {1: 0, 2: 3, 3: 10, 4: 28}

    def reverse(d, i):
        return d, (offset[d] - i) % period[d]

    for j in range(period[1]):
        assert ((1, j) in c.on) == (reverse(1, j) in c.on)
    for d in range(1, 4):
        assert c.children[d, period[d] - 1][-1] == (d + 1, period[d + 1])
        for j in range(period[d]):
            image = [reverse(*q) for q in c.children[d, j]]
            other = c.children[reverse(d, j)]
            assert image == [(h, k % period[h]) for h, k in reversed(other)]
    pairs = [('A00', 'A11'), ('A01', 'A01'), ('A10', 'A10'),
             ('B0', 'C1'), ('B1', 'C0'), ('D0', 'E1'), ('D1', 'E0')]
    assert {k for pair in pairs for k in pair} == set(blocks) - {'F'}
    for x, y in pairs:
        assert {reverse(*q) for q in blocks[x]} == {
            (d, i % period[d]) for d, i in blocks[y]
        }
    print("All child links reverse. Twelve repeating placements give seven cases.")


def check():
    c = Collar("110111101", "110110110")
    blocks = dict(patterns())
    stats = Counter()
    for a in blocks.values():
        assert conflict(c, a, a) is None
    for x, y in combinations(blocks, 2):
        witness = conflict(c, blocks[x], blocks[y])
        assert witness, (x, y)
        stats[witness[0]] += 1
    assert len(blocks) == 13
    assert stats == {'missing middle': 60, 'missing extreme': 8, 'opposite ends': 10}
    print("All 78 different pairs excluded.", dict(stats))
    check_reversal(c, blocks)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
