"""Allow unselected marked edges. A positive local excess is still necessary."""

from collections import Counter
from functools import cache
from pathlib import Path
import json

from long_straight_balance3 import loop
from long_straight_balance import (
    V,
    GRID,
    certificates,
    expand,
    boxes,
    check,
    prepare,
    examples,
    read,
    key,
    letters,
    spin,
    members,
)
from long_straight_control import disk


def more(C, hits):
    balanced = {key(l, h) for l, words in C.items() for h in words}
    needed = {z for z in hits if len(z[0]) <= 8} - balanced
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    result = set()
    count = 0
    for l, w, records in data:
        L, h = tuple(map(tuple, l)), tuple(w)
        needed.remove(key(L, h))
        f = letters(L)
        assert h[0] == 1 and f.count("c") > f.count("b")
        # Start directly with the marked and unmarked domains.
        limits = tuple((0, 2) if v == "a" else (2, len(GRID) - 1) for v in f)
        for D, p in boxes(h, limits, records):
            if p is not None:
                assert check(L, h, D, {"real": p}) == 2
                count += 1
                continue
            for d in (-1, 1):
                a = tuple(sorted(tuple(sorted((d * i % 7, d * j % 7))) for i, j in L))
                t = tuple(D[d * i % 7] for i in V)
                for g in (-1, 1):
                    b = tuple(g * h[d * i % 7] for i in V)
                    for i in V:
                        result.add((*spin(a, b, i), t[i:] + t[:i]))
    print("positive-excess classes, exclusions, states", len(data), count, len(result))
    assert not needed and (len(data), count, len(result)) == (15, 1224, 25886)
    return result


def control(U, Q, states, y, radius):
    t = disk(radius)
    assert len(y) == len(t)
    assert all(0 <= i < len(U) for i in y)
    w = [letters(states[i][0]) for i in y]
    bb = pairs = 0
    for u, row in enumerate(t):
        for i, v in enumerate(row):
            if v >= u:
                continue
            j = t[v].index(u)
            assert Q[U[y[u]][i]] >> U[y[v]][j] & 1
            pairs += 1
            if w[u][i] == w[v][j] == "b":
                bb += 1

    @cache
    def partners(m, j):
        return sum(1 << U[k][-j] for k in members(m))

    outside = disk(radius + 1)
    empty = []
    for v in range(len(t), len(outside)):
        mask = (1 << len(states)) - 1
        for j, u in enumerate(outside[v]):
            if u >= len(t):
                continue
            i = t[u].index(v)
            mask &= partners(Q[U[y[u]][i]], j)
        if not mask:
            empty.append(v)
    print("control", radius, "edge pairs", pairs, "bb", bb, "empty outer sites", empty)
    return pairs, bb, empty


def extension(states, y):
    # A=211, B=212, C=213 in ring four, D=567 in ring five.
    t = disk(5)
    for u, i, v, j in [
        (211, 0, 212, 2),
        (212, 0, 213, 3),
        (212, 6, 567, 2),
        (213, 4, 567, 1),
    ]:
        assert t[u][i] == v and t[v][j] == u

    @cache
    def symbols(L):
        return letters(L)

    def row(st):
        l, w, D = st
        return tuple((symbols(l)[i], w[i], *D[i]) for i in V)

    A, B, C, D = [
        {tuple(z[i] for i in slots) for z in map(row, states)}
        for slots in [(1, 2, 0), (1, 2, 0, 6), (1, 2, 3, 4), (1, 2)]
    ]
    # A_1 is unselected marked, with either sign. The remaining
    # entries are nonflat. Sign zero here denotes a wildcard.
    pattern = (
        ("b", 0, 2, 6),
        ("a", -1, 0, 2),
        ("a", 1, 0, 1),
        ("b", -1, 2, 5),
        ("a", -1, 0, 2),
    )
    incoming = [
        (211, 1, 77, 4),
        (211, 2, 76, 6),
        (212, 1, 77, 5),
        (213, 1, 78, 3),
        (213, 2, 77, 6),
    ]
    for (u, i, v, j), (letter, sign, a, b) in zip(incoming, pattern):
        assert t[v][j] == u and t[u][i] == v
        c, h, l, r = row(states[y[v]])[j]
        assert c == ("c" if letter == "b" else "a")
        assert (not sign or h == sign) and a <= l < r <= b

    @cache
    def meet(p, q):
        return (
            p[0] + q[0] in ("aa", "bc", "cb", "bb")
            and p[1] == q[1]
            and p[2] < q[3]
            and q[2] < p[3]
        )

    @cache
    def bridge(p, q):
        return any(meet(p, v) and meet(q, u) for u, v in D)

    def fits(p, q):
        return q is None or (
            p[0] == q[0] and (not q[1] or p[1] == q[1]) and p[2] < q[3] and q[2] < p[3]
        )

    def count(p, with_bridge=True):
        f, g, h, k, m = p
        left = {z for x, y, z in A if fits(x, f) and fits(y, g)}
        mid = {
            (u, v) for x, z, u, v in B if fits(x, h) and any(meet(z, l) for l in left)
        }
        right = {
            w
            for w in C
            if fits(w[0], k)
            and fits(w[1], m)
            and any(
                meet(w[2], u) and (not with_bridge or bridge(v, w[3])) for u, v in mid
            )
        }
        return len(left), len(mid), len(right)

    assert count(pattern) == (13, 97, 0)
    assert count(pattern, False) == (13, 97, 2)
    controls = [count(pattern[:j] + (None,) + pattern[j + 1 :])[2] for j in range(5)]
    print("final projected choices after deleting each input", controls)
    assert controls == [2, 2, 4, 574, 242]

    # Refit each run of ring four from scratch. Use only its ring-three
    # inputs and one new bridge across each consecutive pair in the run.
    rows = [row(st) for st in states]

    @cache
    def options(parents):
        j = len(parents) + 1
        return {
            ((w[j], w[j + 1]), (w[0], w[6]))
            for w in rows
            if all(meet(w[i], p) for i, p in enumerate(parents, 1))
        }

    def run(first, last):
        inputs, tips = set(), set()
        live = None
        counts = []
        for i in range(first, last + 1):
            parents = [v for v in t[i] if v < 85]
            inputs.update(parents)
            j = len(parents) + 1
            assert t[i][1:j] == parents
            if live is not None:
                assert t[i][j] == i - 1 and t[i - 1][0] == i
                tip = t[i][j + 1]
                assert tip >= 232 and t[i - 1][6] == tip
                assert t[tip][1:3] == [i, i - 1]
                tips.add(tip)
            P = tuple(rows[y[v]][t[v].index(i)] for v in parents)
            pairs = options(P)
            left = {u for u, v in pairs}
            if live is not None:
                left = {
                    (a, b) for a, b in left
                    if any(meet(p, a) and bridge(q, b) for p, q in live)
                }
            live = {v for u, v in pairs if u in left}
            counts.append(len(live))
        return counts, inputs | tips | set(range(first, last + 1))

    seen = set()
    for a, b, c, d in [(126, 129, 44, 46), (194, 202, 70, 73), (211, 213, 76, 78)]:
        counts, used = run(a, b)
        assert {v for v in used if v < 85} == set(range(c, d + 1))
        assert seen.isdisjoint(used)
        seen.update(used)
        assert counts[-1] == 0 and counts[-2] > 0 and run(a + 1, b)[0][-1] > 0
        print("ring four", a, b, "live pairs", counts)


def verify():
    hits = set.union(*examples(read()))
    C = certificates(hits)
    balanced = expand(C)
    U, Q = prepare(balanced, allow_bb=True)
    assert sum(m.bit_count() for m in Q) == 7560916
    for r, (s, b) in enumerate(
        [
            (3364192, 3168988),
            (2414396, 2104392),
            (1586260, 1455028),
            (1149508, 1038568),
            (10228, 1800),
            (0, 0),
        ],
        1,
    ):
        Q, S = loop(U, Q)
        a = sum(z.bit_count() for z in S)
        m = sum(z.bit_count() for z in Q)
        print("round, directed and reciprocal supports", r, a, m, flush=True)
        assert (a, m) == (s, b)
    assert not any(S)
    states = sorted(set(balanced) | more(C, hits))
    assert len(states) == 35602
    U, Q = prepare(states, allow_bb=True)
    assert sum(m.bit_count() for m in Q) == 105345550
    index = {x: i for i, x in enumerate(states)}
    read_ids = lambda f: json.loads(Path(__file__).with_name(f).read_text())
    y = [index[balanced[i]] for i in read_ids("long_straight_balance3.json")]
    z = read_ids("long_straight_surplus_control.json")
    assert y[:8] == z[:8]
    p, b, g = control(U, Q, states, y, 2)
    assert (p, b, g) == (63, 0, [31, 45, 50, 58, 63, 74])
    p, b, g = control(U, Q, states, z, 3)
    assert (p, b, len(g)) == (196, 7, 22)
    counts = Counter(len(states[j][0]) for j in z)
    assert counts == {6: 8, 7: 22, 8: 55}
    print("long chord counts", sorted(counts.items()))
    w = read_ids("long_straight_four_control.json")
    assert w[:8] == y[:8]
    p, b, g = control(U, Q, states, w, 4)
    assert (p, b, len(g)) == (546, 10, 67)
    assert Counter(len(states[j][0]) for j in w) == {6: 24, 7: 76, 8: 132}
    extension(states, w)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
