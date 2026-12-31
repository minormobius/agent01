"""Minimum changes for the complete radius-five discrete control."""

import json
from collections import Counter, defaultdict
from functools import cache
from pathlib import Path

from long_straight_surplus import (
    read, examples, certificates, expand, more, prepare, disk,
)


def load(name):
    return json.loads(Path(__file__).with_name(f"long_straight_{name}.json").read_text())


def catalogue():
    hits = set.union(*examples(read()))
    C = certificates(hits)
    states = sorted(set(expand(C)) | more(C, hits))
    assert len(states) == 35602
    U, Q = prepare(states, allow_bb=True)
    assert sum(m.bit_count() for m in Q) == 105345550
    return states, U, Q


def check(states, U, Q, ids, radius):
    t = disk(radius)
    assert len(ids) == len(t)
    assert all(type(i) is int and 0 <= i < len(states) for i in ids)
    edges = 0
    for i, row in enumerate(t):
        for j, v in enumerate(row):
            if v < i:
                assert Q[U[ids[i]][j]] >> U[ids[v]][t[v].index(i)] & 1
                edges += 1
    counts = Counter(len(states[z][0]) for z in ids)
    print("radius, centers, edges, chord histogram", radius, len(t), edges, counts)
    return edges


def compress(U, Q):
    # The relation is symmetric by construction. Equal rows therefore also
    # have equal columns. A bit in a row is a state rooted at the chosen edge.
    reps = list({q: i for i, q in enumerate(Q)}.values())
    assert len(reps) == 54
    idx = {Q[i]: j for j, i in enumerate(reps)}
    E = [[Q[i] >> j & 1 for j in reps] for i in reps]
    assert all(E[i][j] == E[j][i] for i in range(54) for j in range(54))
    labels = [idx[q] for q in Q]
    groups = [0] * 54
    for i, j in enumerate(labels):
        groups[j] |= 1 << i
    for i, row in zip(reps, E):
        assert Q[i] == sum(g for g, yes in zip(groups, row) if yes)
    W = [tuple(labels[i] for i in turn) for turn in U]
    return E, W


def tests(E, W):
    all_labels = (1 << len(E)) - 1

    @cache
    def choices(p):
        return [w for w in W if E[w[1]][p[0]] and
                (len(p) == 1 or E[w[2]][p[1]])]

    @cache
    def rows(p):
        # One outer site, one or two parents in slots 1,2.
        m = [0] * len(E)
        k = len(p) + 1
        for w in choices(p):
            for j, ok in enumerate(E[w[k]]):
                if ok:
                    m[j] |= 1 << w[0]
        return m

    def follow(p, mask):
        out = 0
        m = rows(p)
        while mask:
            out |= m[(mask & -mask).bit_length() - 1]
            mask &= mask - 1
        return out

    def incoming(i, y, t):
        return tuple(W[y[v]][t[v].index(i)] for v in t[i] if v < len(y))

    def gaps(y):
        t = disk(5)
        tips = [i for i in range(232, 617) if t[i][2] < 232]
        assert len(tips) == 147 and len(y) == 379
        outcomes = Counter()
        for j, start in enumerate(tips):
            end = tips[j + 1] if j + 1 < len(tips) else 617
            live = 1 << W[y[232 + j]][0]
            for i in range(start + 1, end):
                live = follow(incoming(i, y[:232], t), live)
            left = W[y[232 + (j + 1) % 147]][3]
            fits = any(ok and live >> b & 1 for b, ok in enumerate(E[left]))
            outcomes[end - start - 1, fits] += 1
        print("length, fits, frequency", outcomes)
        assert outcomes == {(2, False): 63, (1, False): 45, (2, True): 28, (1, True): 11}

    def advance(p, frontier):
        # Index the preceding middle star by its right edge and its last
        # outward edge. Keep the set of preceding outer right labels.
        valid = defaultdict(lambda: defaultdict(int))
        if frontier is not None:
            for (u, v), mask in frontier.items():
                for j, ok in enumerate(E[u]):
                    if ok:
                        valid[j][v] |= mask

        @cache
        def across(left, tip):
            # At the start, relax the incoming shared tip and its edges.
            if frontier is None:
                return all_labels
            out = 0
            for prev, mask in valid[left].items():
                out |= follow((tip, prev), mask)
            return out

        k = len(p) + 1
        nxt = defaultdict(int)
        for w in choices(p):
            m = across(w[k], w[k + 1])
            for z in w[k + 2:6]:
                if not m:
                    break
                m = follow((z,), m)
            if m:
                nxt[w[0], w[6]] |= m
        return nxt

    def obstruction(y, radius, a, b, left, right, *, report=True):
        # Check the actual incidence used by this path in both new rings.
        t = disk(radius + 2)
        n = len(disk(radius))
        h = len(disk(radius + 1))
        assert len(y) == n and n < a < b < h - 1
        parents = set()
        frontier = None
        sizes = []
        for i in range(a, b + 1):
            p = incoming(i, y, t)
            k = len(p) + 1
            assert k in (2, 3) and t[i][0] == i + 1 and t[i][k] == i - 1
            assert all(v < n for v in t[i][1:k])
            parents.update(t[i][1:k])
            outer = t[i][k + 1:]
            assert outer[0] == t[i - 1][6] and h <= outer[0] < outer[-1] < len(t)
            assert outer == list(range(outer[0], outer[-1] + 1))
            for j, v in enumerate(outer[:-1]):
                assert t[v][0] == v + 1 and t[v][1] == i
                if j == 0:
                    assert t[v][2:4] == [i - 1, v - 1]
                else:
                    assert t[v][2] == v - 1
            frontier = advance(p, frontier)
            sizes.append(sum(m.bit_count() for m in frontier.values()))
        if report:
            print("run", a, b, "live triples", sizes)
        assert parents == set(range(left, right + 1))
        assert sizes[-1] == 0
        if report:
            assert all(sizes[:-1])
        return parents

    return gaps, obstruction


FIVE = [(112, 117, 39, 41), (126, 129, 44, 46),
        (194, 202, 70, 73), (211, 213, 76, 78)]


def verify():
    states, U, Q = catalogue()
    old, partial, y = map(load, ("four_control", "refit", "five"))
    assert check(states, U, Q, old, 4) == 546
    assert check(states, U, Q, y, 5) == 1463
    assert [i for i in range(85) if y[i] != old[i]] == [39, 44, 70, 78]
    assert [i for i in range(85) if y[i] != partial[i]] == [39]
    gaps, obstruction = tests(*compress(U, Q))
    gaps(partial)
    used = set()
    for run in FIVE:
        parents = obstruction(old[:85], 3, *run)
        assert used.isdisjoint(parents)
        used.update(parents)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
