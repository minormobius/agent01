"""Fold bounds and compatible neighbors of balanced eight-chord stars."""

from collections import defaultdict
from itertools import product
import json
from pathlib import Path

from long_straight_caps import arm
from long_straight_orbits import letters, long_arc
from long_straight_signed import (
    V,
    read,
    examples,
    edge,
    marks,
    initial,
    key,
    orbit_signed,
    check,
)


def balanced(hits):
    for L, h in hits:
        if len(L) > 8:
            continue
        w = letters(L)
        assert 0 < len(marks(L)) < 7 and w.count("c") >= w.count("b")
        if w.count("c") == w.count("b"):
            assert len(L) == 8
            yield L, h


def certificates(hits):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    classes = set()
    out = defaultdict(dict)
    n = 0
    for L, h, proofs in data:
        L, h = tuple(map(tuple, L)), tuple(h)
        assert h[0] == 1 and key(L, h) not in classes
        classes.add(key(L, h))
        D = initial(L, h)
        # Codes for 0, 1/2, 1, 2, 5 and infinity. Intervals open left, closed right.
        lo = [2 if j in marks(L) else 0 for j in V]
        hi = [5 if j in marks(L) else 2 for j in V]
        for j, c, s, side, p in proofs:
            assert j in V and side in (0, 1)
            code = {(2, 1): 1, (1, 2): 3, (1, 5): 4}[c, s]
            assert (j in marks(L)) == (code > 2)
            m = c, s * h[j]
            a, b = D[j]
            if side == 0:
                iv = (a, m)
                lo[j] = max(lo[j], code)
            else:
                iv = (m, b)
                hi[j] = min(hi[j], code)
            assert check(L, h, D[:j] + (iv,) + D[j + 1 :], {"real": p}) == 2
            n += 1
        assert all(i < j for i, j in zip(lo, hi))
        for k, d in product(V, (-1, 1)):
            l = tuple(sorted(edge((d * (a - k)) % 7, (d * (b - k)) % 7) for a, b in L))
            ids = [(k + d * j) % 7 for j in V]
            for g in (-1, 1):
                word = tuple(g * h[j] for j in ids)
                bounds = tuple((lo[j], hi[j]) for j in ids)
                assert out[l].setdefault(word, bounds) == bounds
    assert classes == set(balanced(hits))
    print(
        "balanced classes, labeled lists, signed words, cuts",
        len(classes),
        len(out),
        sum(map(len, out.values())),
        n,
    )
    return out


def members(mask):
    while mask:
        bit = mask & -mask
        yield bit.bit_length() - 1
        mask ^= bit


def spin(L, h, i):
    return tuple(sorted(edge((a - i) % 7, (b - i) % 7) for a, b in L)), h[i:] + h[:i]


def relation(B):
    words = sorted((L, h) for L in B for h in B[L])
    index = {w: i for i, w in enumerate(words)}
    turn = [[index[spin(L, h, k)] for k in V] for L, h in words]

    def features(L, h):
        return (
            letters(L)[0],
            h[0],
            B[L][h][0],
            tuple(arm(L, 0, d) for d in (-1, 1)),
            tuple(long_arc(L, h, 0, d) for d in (-1, 1)),
        )

    def fits(a, b):
        w, s, (l, r), p, x = a
        v, t, (u, f), q, y = b
        return (
            w + v in ("aa", "cb", "bc")
            and s == t
            and l < f
            and u < r
            and all(i + j <= 2 for i, j in zip(p, q))
            and not any(i and j for i, j in zip(x, y))
        )

    c = [features(*w) for w in words]
    R = [sum(1 << j for j, b in enumerate(c) if fits(a, b)) for a in c]
    reps = [i for i in range(len(words)) if min(turn[i]) == i]
    steps = 0
    while True:
        # A[i] lists possible next neighbors in a positively ordered link
        # when i is the current neighbor rooted toward the center.
        A = [sum(1 << turn[j][-1] for j in members(R[row[-1]])) for row in turn]
        S = R[:]
        for i in reps:
            for k, u in enumerate(turn[i]):
                p = R[u]
                for j in range(1, 8):
                    target = R[turn[i][(k + j) % 7]]
                    nxt = 0
                    for m in members(p):
                        nxt |= A[m]
                        if not (target & ~nxt):
                            break
                    p = nxt & target
                S[u] = p
        Q = [sum(1 << j for j in members(v) if S[j] >> i & 1) for i, v in enumerate(S)]
        if Q == R:
            break
        R = Q
        steps += 1
    print("strict pruning rounds", steps)
    print(
        "supported words and ordered pairs",
        sum(bool(v) for v in R),
        sum(v.bit_count() for v in R),
    )
    return words, index, turn, R


def neighborhoods(words, turn, R):
    from long_straight_control import disk

    t = disk(4)
    samples = json.loads(
        Path(__file__).with_name("long_straight_neighborhoods.json").read_text()
    )
    assert len(samples) == 9 and len(t) == 232
    roots = set()
    for y in samples:
        assert len(y) == len(t) and all(0 <= z < len(words) and R[z] for z in y)
        roots.add(key(*words[y[0]]))
        pairs = 0
        for u, row in enumerate(t):
            for i, v in enumerate(row):
                if v >= len(t):
                    continue
                j = t[v].index(u)
                assert row[i - 1] == t[v][(j + 1) % 7]
                assert R[turn[y[u]][i]] >> turn[y[v]][j] & 1
                pairs += 1
        assert pairs % 2 == 0
    assert roots == {key(*w) for w, r in zip(words, R) if r}
    print(
        "radius four controls, centers, internal edges",
        len(samples),
        len(t),
        pairs // 2,
    )


def verify():
    B = certificates(set.union(*examples(read())))
    words, _, turn, R = relation(B)
    neighborhoods(words, turn, R)
    lost = {key(L, h) for (L, h), m in zip(words, R) if not m}
    print("lost signed classes")
    for L, h in sorted(lost):
        print(
            letters(L),
            "".join("+" if a > 0 else "-" for a in h),
            *[f"{a}{b}" for a, b in L],
        )
    assert len(lost) == 3 and sum(bool(m) for m in R) == 252
    assert sum(m.bit_count() for m in R) == 3928
    assert len({L for (L, h), m in zip(words, R) if m}) == 84


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
