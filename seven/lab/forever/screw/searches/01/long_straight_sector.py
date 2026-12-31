"""Opposing cap paths along an arbitrary common edge of two unit stars."""

from collections import Counter, defaultdict
from functools import cache

from long_straight_orbits import tr, triple_sign
from long_straight_surplus import disk, prepare, expand, more, certificates, examples, read
from long_straight_balance3 import loop
from long_straight_five import load

# Pairs denote a*pi + b*omega. These are the exact azimuths at t =
# 0, 1/2, 1, 2, 4, 5, infinity respectively.
ANGLE = ((0, 0), (1, -2), (0, 1), (1, -1), (0, 2), (2, -3), (1, 0))


@cache
def path(L, h, d, tight):
    def short(i, j):
        return tuple(sorted((i * d % 7, j * d % 7))) not in L

    def sign(i, j):
        t = tr(0, i * d % 7, j * d % 7)
        return (1 if t > 0 else -1) * triple_sign(L, h, abs(t))

    if not short(0, 2):
        return None
    way = d * h[d]
    n = 1
    if short(0, 3):
        n = 2  # the second increment cannot reverse
        while n < 4 and short(0, n + 2) and sign(n + 1, n + 2) == way:
            n += 1
    # Every increment spans at least omega. A short enough first chord
    # improves each of the first two to at least 2*pi - 4*omega.
    k = min(n, 2) if tight else 0
    bounds = [(2 * k, n - 5 * k)]
    if n >= 2 and sign(1, 3) == -way:
        bounds.append((1, n - 2))
    return (h[d] == 1, tuple(bounds), n >= 2, n >= 2 and short(3, -1))


def signature(state):
    L, h, D = state
    h = tuple(s * h[0] for s in h)
    return (D[0][0],) + tuple(path(L, h, d, D[d][1] <= 1) for d in (1, -1))


@cache
def conflict(x, y, lb):
    if not x or not y or x[0] != y[0]:
        return None
    if x[2] and y[2] and (x[3] or y[3]):
        return "short terminal chord"
    # In the smaller sector compare to pi. In the larger sector add
    # the lower bound for phi and compare to 2*pi.
    a, b = (-1, 0) if x[0] else (ANGLE[lb][0] - 2, ANGLE[lb][1])
    for u, v in x[1]:
        for r, s in y[1]:
            p, q = a + u + r, b + v + s
            # Sufficient by 3/8 < omega/pi < 2/5.
            if 8 * p + 3 * q >= 0 and 5 * p + 2 * q >= 0:
                return "smaller sector" if x[0] else "larger sector"
    return None


def reason(x, y):
    # With consistent cyclic indexing, equal slot directions at the two
    # centers start at opposite ends of the same projected sector.
    # At the same start, the two cap edges must lie on opposite sides
    # of the plane through the centers and their common vertex.
    for p, q in ((x[1], y[2]), (x[2], y[1])):
        if p and q and p[0] == q[0]:
            return "common start"
    lb = max(x[0], y[0])
    return conflict(x[1], y[1], lb) or conflict(x[2], y[2], lb)


def restrict(states, Q):
    groups = defaultdict(int)
    keys = [(m, signature(w)) for w, m in zip(states, Q)]
    for i, k in enumerate(keys):
        groups[k] |= 1 << i
    allowed = {}
    for m, s in groups:
        mask = 0
        for (_, t), sites in groups.items():
            if m & sites and not reason(s, t):
                mask |= m & sites
        allowed[m, s] = mask
    return [allowed[k] for k in keys]


def audit(U, Q, states, y, r):
    graph = disk(r)
    assert len(y) == len(graph)
    hits = {}
    for i, row in enumerate(graph):
        for j, v in enumerate(row):
            if v >= i:
                continue
            a, b = U[y[i]][j], U[y[v]][graph[v].index(i)]
            assert Q[a] >> b & 1
            tag = reason(signature(states[a]), signature(states[b]))
            if tag:
                hits[i, v] = tag
    print("size, failed edges, reasons", len(y), len(hits), Counter(hits.values()))
    return hits


def exclude(states, U, levels, supports):
    """Refute every remaining root on the full radius-four disk."""
    from long_straight_balance import members, buckets

    g = disk(4)
    n = len(g)
    assert n == 232
    depth = [4] + [3] * 7 + [2] * 21 + [1] * 56 + [0] * 147
    relations = {r: Q for r, Q in enumerate(levels)}
    for r, S in enumerate(supports, 1):
        reverse = [0] * len(states)
        for row, group in buckets(S).items():
            for i in members(row):
                reverse[i] |= group
        relations[4 + r] = S
        relations[8 + r] = reverse

    def rule(u, v):
        a, b = depth[u], depth[v]
        assert abs(a - b) <= 1
        return a if a == b else 4 + a if a > b else 8 + b

    adj = [[(v, k, g[v].index(i), rule(i, v)) for k, v in enumerate(row) if v < n]
           for i, row in enumerate(g)]
    assert sum(map(len, adj)) == 1092

    @cache
    def target(m, j):
        return sum(1 << U[q][-j] for q in members(m))

    @cache
    def groups(i, key):
        return list(buckets([relations[key][t[i]] for t in U]).items())

    @cache
    def image(m, i, j, key):
        union = 0
        if m.bit_count() > 60 and m.bit_count() * 2 > len(groups(i, key)):
            for row, src in groups(i, key):
                if m & src:
                    union |= row
        else:
            for s in members(m):
                union |= relations[key][U[s][i]]
        return target(union, j)

    def refute(dom, pending):
        while pending:
            u = min(pending, key=lambda x: (dom[x].bit_count(), x))
            pending.remove(u)
            for v, i, j, key in adj[u]:
                m = dom[v] & image(dom[u], i, j, key)
                if not m:
                    return 1
                if m != dom[v]:
                    dom[v] = m
                    pending.add(v)
        widths = [(m.bit_count(), i) for i, m in enumerate(dom) if m.bit_count() > 1]
        assert widths, "surviving singleton assignment"
        _, i = min(widths)
        size = 1
        for s in members(dom[i]):
            nxt = dom[:]
            nxt[i] = 1 << s
            size += refute(nxt, {i})
        return size

    # Rotation and reversal of the tiling about its center, with either
    # overall sign. Verify invariance of the edge relation under each
    # simultaneous reindexing that fixes the slot facing the other end.
    index = {w: i for i, w in enumerate(states)}
    table = levels[0]
    roots = set(i for i, m in enumerate(supports[3]) if m)
    reps = {min(U[i]) for i in roots}
    for d, f in [(-1, 1), (1, -1), (-1, -1)]:
        perm = []
        for l, h, t in states:
            p = tuple(sorted(tuple(sorted((d * a % 7, d * b % 7))) for a, b in l))
            w = tuple(f * h[d * i % 7] for i in range(7))
            a = tuple(t[d * i % 7] for i in range(7))
            perm.append(index[p, w, a])
        assert len(set(perm)) == len(states)
        assert {perm[i] for i in roots} == roots
        for row, group in buckets(table).items():
            mapped = sum(1 << perm[i] for i in members(row))
            assert all(table[perm[i]] == mapped for i in members(group))
        reps = {i for i in reps if i <= min(U[perm[i]])}
    assert all(set(U[i]) <= roots for i in roots)
    masks = [(1 << len(U)) - 1] + [
        sum(1 << i for i, z in enumerate(S) if z) for S in supports
    ]
    dom = [masks[d] for d in depth]
    hist = Counter(refute([1 << i] + dom[1:], {0}) for i in sorted(reps))
    print("roots, representatives, search nodes per representative", len(roots), len(reps), hist)
    return len(roots), len(reps), hist


def verify():
    from long_straight_opposite import inspect, hits
    from long_straight_five import check

    catalogue = set.union(*examples(read()))
    C = certificates(catalogue)
    balanced = expand(C)
    controls = load("sector")
    for bb, y, r, pairs, counts in [
        (False, controls[0], 2, 4959836,
         [(591276, 231556), (34748, 9376), (0, 0)]),
        (True, controls[1], 3, 5875296,
         [(1998784, 1614344), (763020, 504904),
          (165324, 92264), (14512, 4932)]),
    ]:
        U, Q = prepare(balanced, allow_bb=bb)
        Q = restrict(balanced, Q)
        assert sum(m.bit_count() for m in Q) == pairs
        assert check(balanced, U, Q, y, r) == (196 if bb else 63)
        assert not hits([balanced[i][0] for i in y], r)
        limits, directed = [Q], []
        for k, target in enumerate(counts, 1):
            Q, S = loop(U, Q)
            limits.append(Q)
            directed.append(S)
            result = sum(m.bit_count() for m in S), sum(m.bit_count() for m in Q)
            print("allow bb, round, supports", bb, k, result)
            assert result == target
        if bb:
            assert exclude(balanced, U, limits, directed) == (
                1848, 66, {1: 62, 130: 2, 8: 2}
            )
        else:
            assert not any(directed[-1])

    states = sorted(set(balanced) | more(C, catalogue))
    assert len(states) == 35602
    U, Q = prepare(states, allow_bb=True)
    inspect(states)
    for name, r, count in [
        ("surplus_control", 3, 24), ("four_control", 4, 46),
        ("five", 5, 129), ("sixth", 6, 269)
    ]:
        bad = audit(U, Q, states, load(name), r)
        assert len(bad) == count and (4, 3) in bad
    R = restrict(states, Q)
    assert sum(m.bit_count() for m in R) == 71764468 and len(set(R)) == 172


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
