"""Reconstruct the independent choices, test the forbidden and allowed pairs separately."""

from collections import Counter
from functools import lru_cache
from itertools import combinations, product
import json
from lift import setup, done, paths
from covers import faces, sign, adj
from contacts import signs, excludes
from motions import pack, separate, R, speed, mag, minus
from gaps import midpoint

# Proposed certificates, not exclusions taken on trust
cuts = [
    ((4, 1), (2, 0), (2100, 2092), (405, 1011, 1012)),
    ((3, 2), (16, 0), (2108, 2113), (568, 909, 569)),
    ((5, 1), (6, 0), (2121, 2138), (442, 1074, 1075)),
]


def split(history):
    base, end = history[0], history[-1]
    part = {i: i for i in end if end[i] != base.get(i)}
    for i in part:
        for j in adj[i] & part.keys():
            a, b = sorted([part[i], part[j]])
            if a != b:
                for v in part:
                    if part[v] == b:
                        part[v] = a
    reps = sorted(set(part.values()))
    owner = {v: reps.index(k) for v, k in part.items()}
    choices = []
    for j in range(len(reps)):
        pieces = []
        for m in history:
            patch = {i: m[i] for i in part if owner[i] == j and i in m}
            if patch not in pieces:
                pieces.append(patch)
        assert all(a.keys() <= b.keys() for a, b in zip(pieces, pieces[1:]))
        choices.append(pieces)
    assert all(m[i] == base[i] for i in end.keys() - part.keys() for m in history)
    assert Counter(map(len, choices)) == {2: 18, 3: 2, 4: 1}
    return choices, owner


def projections(choices, important):
    indices = sorted(important)
    for lev in product(*(range(len(choices[i])) for i in indices)):
        pick = dict(zip(indices, lev))
        if not any(pick.get(i) == a and pick.get(j) == b for (i, a), (j, b), _, _ in cuts):
            yield pick


def catalog(history, C):
    base, end = history[0], history[-1]
    choices, owner = split(history)
    assert all(base[i] == i and i not in owner for i in range(4))
    for c in C:
        assert (
            sign(*[(tuple(a[0] for a in p), mag([a[1:] for a in p]) + R // 10**6) for p in c[:4]])
            == -1
        )
    for pieces in choices:
        for a, b in combinations(pieces, 2):
            assert any(
                a[i] != b[i] and all(excludes(c[a[i]], c[b[i]], 0, R // 20) for c in C)
                for i in a.keys() & b.keys() & base.keys()
            )
    for i in range(232, 617):
        assert len({owner[v] for v in (adj[i] & end.keys()) - base.keys()}) <= 1
    gains = [[sorted(done(base | p) - done(base)) for p in pieces] for pieces in choices]
    # Brute-force the histogram. Derive which pairs co-occur from the allowed projections.
    related = {q[0] for cut in cuts for q in cut[:2]}
    possible = list(projections(choices, related))
    pairs = {frozenset(row) for p in possible for row in combinations(p.items(), 2)}

    def allowed(a, b):
        if a is None or b is None:
            return True
        if a[0] == b[0]:
            return a == b
        if {a[0], b[0]} <= related:
            return frozenset((a, b)) in pairs
        return True

    for h in history:
        selection = [
            (j, ls.index({i: h[i] for i in ls[-1] if i in h})) for j, ls in enumerate(choices)
        ]
        assert all(allowed(a, b) for a, b in combinations(selection, 2))
    counts = Counter()
    inc = [list(map(len, g)) for g in gains]
    tot = off = 0
    for pick in product(*(range(len(g)) for g in choices)):
        tot += 1
        if (
            (pick[4] == 1 and pick[2] == 0)
            or (pick[3] == 2 and pick[16] == 0)
            or (pick[5] == 1 and pick[6] == 0)
        ):
            continue
        counts[341 + sum(g[level] for g, level in zip(inc, pick))] += 1
        off += pick[8] == 0
    expected = {
        "counts": counts,
        "conflicts": [c[:2] for c in cuts],
        "groups": [dict(variants=v, gains=g) for v, g in zip(choices, gains)],
    }
    assert json.loads(json.dumps(expected)) == json.loads(
        (pack / "explore/catalogue.json").read_text()
    )
    print(
        "total, retained, R467 open",
        tot,
        sum(counts.values()),
        off,
        "upper tail",
        sorted(counts.items())[-3:],
    )
    # Keep all copies, including repeated faces at distinct levels.
    copies = []
    for t in faces:
        if not set(t) <= end.keys():
            continue
        J = {owner[i] for i in t if i in owner}
        if not J:
            copies.append((tuple(base[i] for i in t), None))
        else:
            (j,) = J
            for level, p in enumerate(choices[j]):
                if all(i not in owner or i in p for i in t):
                    copies.append((tuple(p[i] if i in p else base[i] for i in t), (j, level)))
    for a, b, e, t in cuts:
        assert not allowed(a, b) and len(set(e + t)) == 5
        assert any(x == a and set(e) <= set(f) for f, x in copies)
        assert any(x == b and set(t) == set(f) for f, x in copies)
        hits = 0
        for c in C:
            todo = [(0, 1)]
            v = {i: speed(c[i]) for i in e + t}
            while todo:
                k, m = todo.pop()
                det = signs([(midpoint(c[i], k, m), R // 10**6 + 3 + v[i] // m) for i in e + t])
                if 0 in det:
                    assert m < 8192
                    todo.extend([(2 * k + d, 2 * m) for d in (-1, 1)])
                else:
                    assert len(set(det)) == 1
                    hits += 1
        print("excluded", a, b, "across nine paths in", hits, "cells")
    return copies, allowed


def audit(copies, allowed, C):
    gap = R // 500
    # Include perturbation as well as path correction, rounding and path spread.
    pad = R * 2 // 100000 + 3
    drift = [pad + max(mag(minus(t, p)) for t in group) for p, group in zip(C[0], zip(*C))]
    boxes = [
        [(a[0] - sum(map(abs, a[1:])) - d, a[0] + sum(map(abs, a[1:])) + d) for a in p]
        for p, d in zip(C[0], drift)
    ]

    def bounds(t):
        return tuple(
            (min(boxes[i][k][0] for i in t), max(boxes[i][k][1] for i in t)) for k in range(3)
        )

    ordered = sorted([(bounds(t), set(t), q) for t, q in copies], key=lambda r: r[0][0])

    @lru_cache(65536)
    def sample(h, i, k, m):
        return midpoint(C[h][i], k, m)

    V = [list(map(speed, c)) for c in C]
    tests = depth = near = individual = 0

    def run(a, b):
        nonlocal tests, depth, individual
        stack = [(-1, 0, 1)]
        while stack:
            h, k, m = stack.pop()
            ref = max(0, h)
            depth = max(depth, m)
            tests += 1
            extra = sum(
                max((pad if h >= 0 else drift[i]) + V[ref][i] // m + 1 for i in f) for f in (a, b)
            )
            if separate(
                [sample(ref, i, k, m) for i in a], [sample(ref, i, k, m) for i in b], gap + extra
            ):
                continue
            if h < 0 and m >= 64:
                individual += 1
                stack.extend((r, k, m) for r in range(9))
            else:
                assert m < 8192, (a, b, h, k, m)
                stack.extend((h, 2 * k + d, 2 * m) for d in (-1, 1))

    for n, (x, a, p) in enumerate(ordered):
        for y, b, q in ordered[n + 1 :]:
            if x[0][1] + gap < y[0][0]:
                break
            if not allowed(p, q) or any(
                f[1] + gap < g[0] or g[1] + gap < f[0] for f, g in zip(x, y)
            ):
                continue
            near += 1
            common = sorted(a & b)
            for bits in product([0, 1], repeat=len(common)):
                left = {i for i, f in zip(common, bits) if f}
                run((a - b) | left, b - left)
    print(
        "gap > .002, copies, near pairs, tests, individual splits, max denominator",
        len(copies),
        near,
        tests,
        individual,
        depth,
    )


if __name__ == "__main__":
    H = setup()[0]
    C = paths()
    audit(*catalog(H, C), C)
