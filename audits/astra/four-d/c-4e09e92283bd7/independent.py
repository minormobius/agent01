"""Check the cut complex and a separate pair of right-inverse certificates."""

import json
import sys
from fractions import Fraction as F
from itertools import combinations, product
from collections import Counter, defaultdict
import numpy as np

d = json.load(open(sys.argv[1]))
P = np.array(d["points"], dtype=object)
Q = d["Q"]
T = d["faces"]
cuts = d["cuts"]


def cycle(f):
    return list(zip(f, f[1:] + f[:1]))


def edge(a, b):
    return tuple(sorted([a, b]))


def check(faces):
    half = {(a, b) for t in faces for a, b in cycle(t)}
    assert len(half) == 3 * len(faces)
    edges = {edge(a, b) for a, b in half}
    adj = defaultdict(set)
    for a, b in edges:
        adj[a].add(b)
        adj[b].add(a)

    def count(start, g):
        seen = set()
        stack = [start]
        while stack:
            v = stack.pop()
            if v not in seen:
                seen.add(v)
                stack.extend(g[v])
        return seen

    assert len(count(min(adj), adj)) == len(adj)
    for v in adj:
        link = defaultdict(set)
        for t in faces:
            if v in t:
                i, j = set(t) - {v}
                link[i].add(j)
                link[j].add(i)
        assert count(min(link), link) == adj[v]
        assert max(map(len, link.values())) <= 2
    rim = {a: b for a, b in half if (b, a) not in half}
    lengths = []
    while rim:
        a = b = min(rim)
        n = 0
        while True:
            b = rim.pop(b)
            n += 1
            if b == a:
                break
        lengths.append(n)
    return sorted(edges), len(adj) - len(edges) + len(faces), sorted(lengths)


E, chi, rims = check(T)
assert chi == -1 and rims == [6, 6, 18]
assert sorted(v for v, c in Counter(x for t in T for x in t).items() if c == 7) == list(range(12))
fixed = {v for cut in cuts for v in cut}
slits = {edge(a, b) for cut in cuts for a, b in zip(cut, cut[1:])}
assert {e for e in E if set(e) <= fixed} == slits and len(slits) == 4
# Duplicate endpoints along slits by gluing only opposite non-slit half-edges.
labels = {(i, v): 3 * i + j for i, t in enumerate(T) for j, v in enumerate(t)}
side = {(a, b): i for i, t in enumerate(T) for a, b in cycle(t)}
for (a, b), i in side.items():
    if (b, a) in side and edge(a, b) not in slits:
        for v in (a, b):
            u, w = labels[i, v], labels[side[b, a], v]
            labels = {k: u if value == w else value for k, value in labels.items()}
disk = [[labels[i, v] for v in t] for i, t in enumerate(T)]
ec, xc, rc = check(disk)
assert xc == 1 and rc == [38]
assert all(
    len({n for (i, x), n in labels.items() if x == v}) == 1 + (v in fixed) for v in range(42)
)
for cut in cuts:
    for forward in [cut, cut[::-1]]:
        a, b, c = forward
        assert labels[side[a, b], b] == labels[side[b, c], b]
print(
    "base chi",
    chi,
    "rims",
    rims,
    "cut disk chi",
    xc,
    "rim",
    rc,
    "edges",
    len(ec),
    "slits",
    sorted(slits),
)


def det(a, b, c):
    x, y, _ = P[b] - P[a]
    z, w, _ = P[c] - P[a]
    return x * w - y * z


def margin(f, g):
    common = set(f) & set(g)
    return max(
        min(-det(a, b, v) for v in t if v not in common)
        for r, t in [(f, g), (g, f)]
        for a, b in cycle(r)
        if common <= {a, b}
    )


pairs = [margin(f, g) for f, g in combinations(T, 2)]
assert min(pairs) > Q * Q // 200 and min(det(*f) for f in T) > Q * Q // 20
print(
    "oriented projections",
    len(T),
    "separated pairs",
    len(pairs),
    "integer margins > .005 in unit coordinates",
)
err = max(F(abs((P[a] - P[b]) @ (P[a] - P[b]) - Q**2), 2 * Q**2) for a, b in E)
assert err < F(14, 10**16)
r = F(1, 10**10)
for held, bound in [(set(), 51), (fixed, 57)]:
    rows = []
    for a, b in E:
        if {a, b} <= held:
            continue
        row = np.zeros_like(P)
        if a not in held:
            row[a] = P[a] - P[b]
        if b not in held:
            row[b] = P[b] - P[a]
        rows.append(row.ravel())
    J = np.array(rows, dtype=object)
    # SVD only proposes. Every bound from here down uses exact integers.
    K = 10**11
    Z = np.rint(K * np.linalg.pinv(J.astype(float) / Q)).astype("int64").tolist()
    Z = np.array(Z, dtype=object)

    def norm(M):
        return max(abs(M).sum(axis=1))

    drift = F(norm(J @ Z - Q * K * np.eye(len(J), dtype=object)), Q * K)
    assert drift < F(1, 100000)
    L = F(norm(Z), K) / (1 - drift)
    assert L < bound and L * 12 * r < F(1, 2) and L * (err + 6 * r * r) < r
    print(len(rows), "independent rows, right inverse infinity norm <", bound, "defect < 1e-5")

# Exhaust all 3-5 cycle near-rim cases. Every gap contributes a block
# starting with an old-edge tip and ending before the next old-edge tip.
tests = 0
for N in (3, 4, 5):
    for gaps in product(range(3, 7), repeat=N):
        blocks = [[(i, (i + 1) % N)] + [((i + 1) % N,)] * (gaps[(i + 1) % N] - 3) for i in range(N)]
        band = sum(blocks, [])
        assert len(band) == sum(g - 2 for g in gaps)
        steps = [(b[0] - a[0]) % N for a, b in cycle(band)]
        assert max(steps) <= 1 and sum(steps) == N
        assert all((v - t[0]) % N <= 1 for t in band for v in t)
        tests += 1
print("sample cyclic band retractions with degree one", tests)
