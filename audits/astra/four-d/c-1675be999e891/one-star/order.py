"""Necessary tests on the equality partition of a seven-link. Neither angles nor coordinates sampled."""

from collections import Counter
from itertools import combinations, product
from fractions import Fraction


def unlinked(pairs):
    # No two disjoint joins have alternating endpoints.
    return all((a < c < b) == (a < d < b) for (a, b), (c, d) in combinations(pairs, 2))


def triple():
    changes = Counter()
    for p in combinations(range(8), 4):
        q = tuple(j for j in range(8) if j not in p)
        # Order the two initial strands before the final two at the common end.
        if max(p[0], q[0]) > min(p[3], q[3]):
            continue
        if not unlinked([p[:2], p[2:], q[:2], q[2:]]):
            continue
        if not unlinked([p[1:3], q[1:3]]):
            continue
        if any(a[1] < b[i] < a[2] for a, b in [(p, q), (q, p)] for i in [0, 3]):
            continue
        # Face normals alternate along the four passes.
        signs = [(p[i] < q[i]) ^ (i % 2) for i in range(4)]
        changes[tuple(i for i in range(1, 4) if signs[i - 1] != signs[i])] += 1
    return changes


def partitions(w=()):
    if len(w) == 7:
        if w[0] != w[-1]:
            yield w
        return
    for a in range(2 + max(w, default=-1)):
        if not w or a != w[-1]:
            yield from partitions(w + (a,))


def classify(w, c):
    x = w * 3
    adj = {frozenset((x[i], x[i + 1])) for i in range(7)}
    for i in c:
        j = i + 7
        if x[j - 1] != x[j + 1]:
            return "open"
    for i in c:
        left, _, tip, _, right = x[i + 5 : i + 10]
        if len({left, tip, right}) == 3:
            return "spike"
    for j in range(7, 14):
        for k in range(2, 6):
            a, b = x[j : j + 2]
            if x[j : j + k + 1] != (x[j : j + 2] * 4)[: k + 1]:
                continue
            u = x[j - 1]
            v = x[j + k + 1]
            if u == v and u not in {a, b} and frozenset((a, u)) in adj and frozenset((b, u)) in adj:
                return "acute"
    for j in range(7):
        a, b, d, e, f, g, h = x[j : j + 7]
        if a == d == f and b == e and len({a, b, g, h}) == 4:
            if tuple(i for i in (1, 2, 3) if (j + i) % 7 in c) not in allowed:
                return "triple"
    return "survivor"


def orbit(s):
    return {
        t[j:] + t[:j]
        for t in (s, s[::-1], s.translate(swap), s[::-1].translate(swap))
        for j in range(7)
    }


cos_angle = (Fraction(1, 2) - Fraction(1, 4)) / Fraction(3, 4)
assert cos_angle == Fraction(1, 3) > 0
allowed = triple()
assert allowed == {(1, 2): 2, (): 2, (2, 3): 2}
print("four traversals, interleavings by internal changes", sorted(allowed.items()))
swap = str.maketrans("+-", "-+")
P = list(partitions())
assert len(P) == len(set(P)) == 162
words = [
    "-+-+-++",
    "--+-+++",
    "--++-++",
    "---++++",
    "++++-+-",
    "+++-++-",
    "--+++++",
    "-++++++",
    "+++++++",
]
seen = set()
print("representative  orbit  open spike acute triple survive")
for s in words:
    variants = orbit(s)
    assert not seen.intersection(variants)
    seen.update(variants)
    for t in sorted(variants):
        changes = {i for i in range(7) if t[i - 1] != t[i]}
        counts = Counter(classify(w, changes) for w in P)
        assert bool(counts["survivor"]) == (min(t.count("-"), t.count("+")) <= 1)
        if t == s:
            print(
                s,
                len(variants),
                *[counts[x] for x in ["open", "spike", "acute", "triple", "survivor"]],
            )
assert seen == {"".join(s) for s in product("+-", repeat=7)}
print(len(P) * len(seen), "cases. No survivor with minority >= 2. Both controls retain candidates.")
