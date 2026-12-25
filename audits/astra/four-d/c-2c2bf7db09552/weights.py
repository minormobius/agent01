"""Check the factor in Lemma 3 on the finite inner annulus and enclose the constants."""

import json
import sys
from collections import defaultdict
from fractions import Fraction as Q
from math import isqrt
from pathlib import Path

assert __debug__
# Represent a + b*rho by (a,b) with rho^2 = 1-rho.
zero, one, rho, lam = (0, 0), (1, 0), (0, 1), (2, 1)
inv = {one: one, rho: (1, 1), lam: (1, -1)}


def add(x, y):
    return x[0] + y[0], x[1] + y[1]


def mul(x, y):
    a, b = x
    c, d = y
    return a * c + b * d, a * d + b * c - b * d


def total(terms):
    out = zero
    for term in terms:
        out = add(out, term)
    return out


assert all(mul(x, y) == one for x, y in inv.items())
M = 10**20
lo = Q(isqrt(5 * M * M), M)
hi = lo + Q(1, M)
assert lo * lo < 5 < hi * hi
# Both exact formulas are decreasing in sqrt(5), using rho sqrt(5)=(5-sqrt(5))/2.
for z in (lo, hi):
    assert Q(".02128623625220818") < (47 - 21 * z) / 2 < Q(".02128623625220819")
    assert Q(".19544947873394343") < Q(".99") * (5 - z) / 14 < Q(".19544947873394345")
assert ((3 + lo) / 2) ** 10000 > 40**2608
assert ((3 + hi) / 2) ** 10000 < 40**2609
print("lambda^-4 in (.02128623625220818, .02128623625220819)")
print("ring fraction > .19544947873394343, log(lambda)/log(40) in (.2608,.2609)")

# Build the transition on vertices, marginalizing the seven marks. Use
# the actual disk incidence to check every column against the eigenmeasure.
data = Path(sys.argv[1]) / "seven/lab/refit/bridges/complete/side_6/frame.json"
graph = defaultdict(set)
for i, j, k in json.loads(data.read_bytes())["T"][:2240]:
    graph[i].update([j, k])
    graph[j].update([i, k])
    graph[k].update([i, j])
shell = [{0}]
seen = {0}
for n in range(6):
    shell.append(set.union(*(graph[i] for i in shell[-1])) - seen)
    seen |= shell[-1]
L = {}
P = {}
weighted = (7, 0)
for n in range(1, 7):
    for j in shell[n]:
        parents = graph[j] & shell[n - 1]
        assert len(parents) in (1, 2)
        L[j] = one if len(parents) == 1 else rho
        if n > 1:
            for i in parents:
                # child weight / (# parents * lambda * parent weight)
                P[i, j] = mul(mul(mul(L[j], inv[L[i]]), inv[lam]), (Q(1, len(parents)), 0))
            incoming = total(mul(L[i], P[i, j]) for i in parents)
            assert mul(lam, incoming) == L[j] and incoming != L[j]
    assert total(L[j] for j in shell[n]) == weighted
    weighted = mul(lam, weighted)
print("one-step columns from ring 1 outward", len(seen) - 8, "all L/lambda, none L")
for start in range(1, 6):
    prob = {i: {i: one} for i in shell[start]}
    scale = one
    for dest in range(start + 1, 7):
        scale = mul(scale, lam)
        incoming = defaultdict(lambda: zero)
        for i, row in prob.items():
            new = defaultdict(lambda: zero)
            for a, m in row.items():
                for b in graph[a] & shell[dest]:
                    new[b] = add(new[b], mul(m, P[a, b]))
            assert total(new.values()) == one
            prob[i] = new
            for j, m in new.items():
                term = mul(m, mul(scale, L[i]))
                # Numerical ordering in the exact quadratic field using a rational bracket.
                for z in (lo, hi):
                    assert 0 <= term[0] + term[1] * (z - 1) / 2 <= 1
                incoming[j] = add(incoming[j], term)
        assert all(incoming[j] == L[j] for j in shell[dest])
print("15 annuli: probability rows 1, rescaled columns L, each vertex entry <= 1")
