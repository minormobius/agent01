"""No internally balanced radius-five patch of unit seven-stars in R^3."""

from collections import defaultdict
from functools import cache
from itertools import product
import json
from pathlib import Path

from long_straight_thresholds import (
    V,
    arm,
    certificates,
    check,
    examples,
    key,
    letters,
    long_arc,
    members,
    read,
    spin,
)

# Unsigned projective endpoints for t, from zero to infinity.
GRID = ((1, 0), (2, 1), (1, 1), (1, 2), (1, 4), (1, 5), (0, 1))
CODES = (0, 1, 2, 3, 5, 6)  # convert the previous five intervals to the new grid


def boxes(h, limits, records):
    # Check a cover by replaying the bisection from its full domain. Stop at
    # a verified exclusion or at a box of seven individual grid intervals.
    omitted = {}
    for box, p in records:
        D = tuple(map(tuple, box))
        assert D not in omitted
        omitted[D] = p

    def descend(D):
        if D in omitted:
            cut = tuple(
                tuple((GRID[j][0], s * GRID[j][1]) for j in iv) for s, iv in zip(h, D)
            )
            yield cut, omitted.pop(D)
            return
        width, i = max((b - a, i) for i, (a, b) in enumerate(D))
        if width == 1:
            yield D, None
            return
        a, b = D[i]
        c = (a + b) // 2
        for part in ((a, c), (c, b)):
            yield from descend(D[:i] + (part,) + D[i + 1 :])

    yield from descend(limits)
    assert not omitted


def expand(C):
    refined = set()
    states = set()
    total = 0

    def include(L, h, D):
        for d, g in product((-1, 1), repeat=2):
            a = tuple(sorted(tuple(sorted((d * j % 7, d * k % 7))) for j, k in L))
            w = tuple(g * h[d * i % 7] for i in V)
            v = tuple(D[d * i % 7] for i in V)
            for j in V:
                states.add((*spin(a, w, j), v[j:] + v[:j]))

    def domain(L, h):
        return tuple((CODES[a], CODES[b]) for a, b in C[L][h])

    for l, w, p in json.loads(Path(__file__).with_suffix(".json").read_text()):
        L, h = tuple(map(tuple, l)), tuple(w)
        z = key(L, h)
        assert h[0] == 1 and z not in refined
        refined.add(z)
        for D, cert in boxes(h, domain(L, h), p):
            if cert is None:
                include(L, h, D)
            else:
                assert check(L, h, D, {"real": cert}) == 2
                total += 1
    # The three remaining classes keep their full individual bounds.
    coarse = {key(l, w) for l, opts in C.items() for w in opts} - refined
    for L, h in sorted(coarse):
        include(L, h, domain(L, h))
    assert len(coarse) == 3 and len(refined) == 9
    print("additional excluded boxes, oriented states", total, len(states))
    return sorted(states)


def prepare(states, caps=True, allow_bb=False):
    index = {w: i for i, w in enumerate(states)}
    turn = [[index[(*spin(L, h, i), D[i:] + D[:i])] for i in V] for L, h, D in states]

    @cache
    def token(L, h, iv):
        return (
            letters(L)[0],
            h[0],
            iv,
            tuple(arm(L, 0, d) for d in (-1, 1)),
            tuple(long_arc(L, h, 0, d) for d in (-1, 1)),
        )

    letters_allowed = ("aa", "bc", "cb", "bb") if allow_bb else ("aa", "bc", "cb")

    def fits(x, y):
        w, s, (a, b), p, r = x
        v, t, (c, d), q, z = y
        if w + v not in letters_allowed or s != t or b <= c or d <= a:
            return False
        if caps:
            if any(i + j >= 3 for i, j in zip(p, q)):
                return False
            if any(i and j for i, j in zip(r, z)):
                return False
        return True

    tokens = [token(l, h, D[0]) for l, h, D in states]
    pool = defaultdict(int)
    for i, t in enumerate(tokens):
        pool[t] |= 1 << i
    rows = {s: sum(m for t, m in pool.items() if fits(s, t)) for s in pool}
    return turn, [rows[s] for s in tokens]


def buckets(Q):
    out = defaultdict(int)
    for i, m in enumerate(Q):
        if m:
            out[m] |= 1 << i
    return out


def revise(Q, U):
    # Root each neighbor toward the center. Its slot -1 leads to the
    # following neighbor, whose reciprocal slot is +1.
    @cache
    def back(mask):
        return sum(1 << U[j][-1] for j in members(mask))

    following = [back(Q[t[-1]]) for t in U]

    @cache
    def step(mask, target):
        z = 0
        for j in members(mask):
            z |= following[j]
            if not target & ~z:
                break
        return z & target

    def sweep(t):
        p = Q[t[0]]
        for i in (*t[1:], t[0]):
            if not p:
                break
            p = step(p, Q[i])
        return p

    S = list(map(sweep, U))
    # Retain i -> j only when j -> i also passed.
    reverse = [0] * len(S)
    for m, g in buckets(S).items():
        for j in members(m):
            reverse[j] |= g
    return [p & q for p, q in zip(S, reverse)]


def verify():
    C = certificates(set.union(*examples(read())))
    states = expand(C)
    assert len(states) == 9716
    for caps, counts in [
        (True, [6443556, 1502880, 673888, 20012, 0]),
        (
            False,
            [
                6688120,
                1853394,
                1285284,
                653966,
                563490,
                542848,
                537208,
                535074,
                533956,
                533936,
            ],
        ),
    ]:
        U, Q = prepare(states, caps)
        print("cap tests", caps)
        for r, a in enumerate(counts):
            n = sum(m.bit_count() for m in Q)
            print(r, n, sum(map(bool, Q)))
            assert n == a
            if n == 0:
                break
            Q0 = Q
            Q = revise(Q, U)
            assert all(not (m & ~v) for m, v in zip(Q, Q0))
        if caps:
            assert not any(Q)
        else:
            assert Q == Q0


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
