"""Force narrow and wide incident folds without a symmetry or balance hypothesis."""

from functools import cache

from long_straight_balance import buckets, members
from long_straight_five import check, load
from long_straight_sector import (
    certificates, disk, examples, expand, loop, more, prepare, read, restrict,
)


def forced(state):
    L, h, D = state
    narrow = {i for i, (_, b) in enumerate(D) if b <= 1}
    wide = {i for i, (a, _) in enumerate(D) if a >= 3}
    adj = [(i, d) for i in wide for d in (-1, 1) if (i + d) % 7 in narrow]
    close = False
    for i, d in adj:
        pair = tuple(sorted(((i - d) % 7, (i + 2 * d) % 7)))
        if pair not in L:
            assert h[i] == h[(i + d) % 7]
            close = True
    return bool(narrow and wide), bool(adj), close


def propagate(U, levels, supports):
    """Test all roots on just the inner three rings, at the indicated depths."""
    r = len(supports)
    assert r >= 3 and len(levels) == r + 1
    g = disk(3)
    assert len(g) == 85
    depth = [r] + [r-1] * 7 + [r-2] * 21 + [r-3] * 56
    edges = [[(v, i, g[v].index(u)) for i, v in enumerate(row) if v < len(g)]
             for u, row in enumerate(g)]
    assert sum(map(len, edges)) == 392
    R = {(d, d): Q for d, Q in enumerate(levels)}
    for d in range(r-2, r+1):
        S = supports[d-1]
        rev = [0] * len(U)
        for row, group in buckets(S).items():
            for j in members(row):
                rev[j] |= group
        R[d, d-1] = S
        R[d-1, d] = rev

    @cache
    def rotate(mask, j):
        return sum(1 << U[q][-j] for q in members(mask))

    @cache
    def grouped(i, a, b):
        return buckets([R[a, b][t[i]] for t in U])

    @cache
    def image(mask, i, j, a, b):
        m = 0
        if mask.bit_count() > 60:
            for row, sources in grouped(i, a, b).items():
                if mask & sources:
                    m |= row
        else:
            for k in members(mask):
                m |= R[a, b][U[k][i]]
        return rotate(m, j)

    masks = [(1 << len(U)) - 1] + [
        sum(1 << k for k, row in enumerate(S) if row) for S in supports
    ]
    for root in members(masks[r]):
        D = [1 << root] + [masks[d] for d in depth[1:]]
        pending = {0}
        while pending:
            u = min(pending, key=lambda x: (D[x].bit_count(), x))
            pending.remove(u)
            for v, i, j in edges[u]:
                y = D[v] & image(D[u], i, j, depth[u], depth[v])
                if not y:
                    break
                if y != D[v]:
                    D[v] = y
                    pending.add(v)
            else:
                continue
            break
        else:
            raise AssertionError(("surviving root", root))
    return masks[r].bit_count()


def count(Q):
    return sum(m.bit_count() for m in Q)


def run(states, k, size, pairs, expected, roots):
    keep = [i for i, w in enumerate(states) if not forced(w)[k]]
    T = [states[i] for i in keep]
    assert len(T) == size
    U, Q = prepare(T, allow_bb=True)
    Q = restrict(T, Q)
    print("test, states, directed pairs", k, len(T), count(Q))
    assert count(Q) == pairs
    if k < 2:
        ids = load("spread")[k]
        index = {s: i for i, s in enumerate(keep)}
        assert check(T, U, Q, [index[j] for j in ids], 2+k) == (63, 196)[k]
    levels, supports = [Q], []
    for d, result in enumerate(expected, 1):
        Q, S = loop(U, Q)
        levels.append(Q)
        supports.append(S)
        totals = count(S), count(Q)
        print("depth, supports, reciprocal pairs", d, *totals)
        assert totals == result
    if roots:
        assert propagate(U, levels, supports) == roots
        print("roots excluded by propagation", roots)
    else:
        assert not any(S)


def verify():
    hits = set.union(*examples(read()))
    C = certificates(hits)
    states = sorted(set(expand(C)) | more(C, hits))
    assert len(states) == 35602
    run(states, 0, 2296, 372696, [
        (134136, 106900), (38812, 17408), (444, 8)
    ], 84)
    run(states, 1, 5782, 2165348, [
        (578456, 440988), (233012, 153976), (28572, 10704), (0, 0)
    ], 0)
    run(states, 2, 8806, 4831560, [
        (1808348, 1546348), (1061680, 921540), (812720, 770832),
        (570060, 480524), (393164, 356852), (212384, 159760),
        (93936, 70456), (38660, 27952), (17188, 13368), (3868, 1832)
    ], 560)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
