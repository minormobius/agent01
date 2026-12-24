"""Replay the grown disks from integers. Run with assertions and Python 3.10+."""

from collections import Counter
from itertools import combinations
from math import isqrt
from pathlib import Path
import json
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from replay import (
    topology,
    surface,
    edges,
    band,
    lifted,
    location,
    rate,
    margin,
    clearance,
)
from verify import peel, sub, dot, cross, paths
from spans import limits


def collapse(t, n, initial):
    """Remove only extra face-edge pairs and then pendant edges, fixing the parent."""
    base = set(edges(t[:initial]))
    counts = Counter(e for f in t for e in edges([f]))
    rem = set(t[initial:])
    while rem:
        for f in sorted(rem):
            boundary = edges([f])
            e = next((a for a in boundary if a not in base and counts[a] == 1), None)
            if e is not None:
                rem.remove(f)
                counts.subtract(boundary)
                del counts[e]
                break
        else:
            raise AssertionError("No free edge")
    vertices = set(i for f in t for i in f)
    while set(counts) != base:
        degree = Counter(i for e in counts for i in e)
        e, v = next(
            (e, i)
            for e in sorted(set(counts) - base)
            for i in e
            if i >= n and degree[i] == 1
        )
        del counts[e]
        vertices.remove(v)
    assert vertices == set(range(n))


def patch(n, t):
    """Number the reference collar as in the search, before omitting unused vertices."""
    _, collar = band(n, t, surface(n, t)[1])
    disk = lifted(collar)
    labels = sorted(set(range(n)) | {i for f in disk for i in f})
    assert len(disk) == 2240
    return labels, disk


def check_mesh(z, parent, strips):
    n, t = topology(parent, strips)
    labels, disk = patch(n, t)
    ids, T = z["ids"], list(map(tuple, z["T"]))
    N = len(ids)
    assert ids == sorted(set(ids)) and ids[:n] == list(range(n))
    assert ids[-1] < len(labels) and T[: len(t)] == t
    fans, rim, rims = surface(N, T, True)
    paths(N, T)
    E = edges(T)
    assert N - len(E) + len(T) == 1 - len(strips)
    assert len(rims) == len(surface(n, t)[2])
    order = location(disk, T, [labels[i] for i in ids])
    hits = {i for i in order if i >= 0}
    assert order[:847] == list(range(847))
    assert all(i >= 847 for i in order[len(t) :])
    assert len(hits) == 847 + 4 * len(strips) + len(T) - len(t)
    collapse(T, n, len(t))
    # Each new face avoids the transverse cuts checked by topology().
    cut = set()
    first = 617
    for *_, length in strips:
        cut.update([(first, first + 2), (first + 1, first + 2), (first + 1, first + 3)])
        first += length
    assert not set(edges(T[len(t) :])) & cut
    count = Counter(len(fans[i]) - 1 for i in range(232, 617))
    print("Grown V E F", N, len(E), len(T), "rims", sorted(map(len, rims)))
    print("Parent retained by elementary collapse. Cuts intact. Free rank", len(strips))
    print(
        "Through six",
        len(hits),
        "in sixth",
        len(hits) - 847,
        "missing",
        2240 - len(hits),
    )
    print(
        "Fifth rim",
        dict(sorted(count.items())),
        "complete stars in frame",
        N - len(rim),
    )
    return T, E, fans, len(hits) - 847, count[7]


def geometry(z, E, fans):
    Q, X, V = z["Q"], z["X"], z["V"]
    assert Q == 10**220 and len(X) == len(V) == len(fans)
    assert all(
        len(p) == 3 and all(type(a) is int and abs(a) < 10**6 * Q for a in p)
        for p in X + V
    )
    assert peel(X, E, Q) < 10**40
    for i, j in E:
        y = sub(X[i], X[j])
        assert abs(dot(y, y) - Q * Q) * 10**180 < Q * Q
        assert abs(dot(y, sub(V[i], V[j]))) * 10**180 < Q * Q
    print("All squared length and tangency residuals below 1e-180")
    for i, f in enumerate(fans):

        def side(a, b):
            return dot(cross(sub(X[a], X[i]), sub(X[b], X[i])), V[i])

        assert all(side(a, b) > 0 for a, b in zip(f, f[1:]))
        assert all(abs(side(a, b)) * 10**30 > Q**3 for a, b in combinations(set(f), 2))
        signs = [side(f[0], b) > 0 for b in f[1:] if b != f[0]]
        assert signs == sorted(signs, reverse=True)
    chord = 2 * dot(sub(X[2], X[7]), sub(V[2], V[7]))
    assert abs(chord) * 10**10 > Q**2
    print(
        "Single turns. Squared chord derivative (2,7) in trillionths",
        chord * 10**12 // Q**2,
    )


def upper(z, T, sites, weights, bound):
    # Positive and negative parts specify convex combinations on disjoint subfaces.
    assert len(sites) == len(weights) == len(set(sites)) == 4
    assert sum(weights) == 0 and sum(max(a, 0) for a in weights) == 10**9
    for sign in (-1, 1):
        part = {i for i, w in zip(sites, weights) if sign * w > 0}
        assert any(part <= set(f) for f in T)
    delta = [sum(w * z["X"][i][k] for i, w in zip(sites, weights)) for k in range(3)]
    assert dot(delta, delta) < (z["Q"] * (bound * 1000 - 1)) ** 2
    print("Gap below", bound, "millionths at", sites, "with signed billionths", weights)


def check(name, folder):
    root = folder / name
    parent = json.loads((here.parent / name / "frame.json").read_text())
    strips = json.loads((here.parent / name / "strips.json").read_text())["strips"]
    z = json.loads((root / "frame.json").read_text())
    meta = json.loads((root / "bounds.json").read_text())
    T, E, fans, sixth, closed = check_mesh(z, parent, strips)
    assert [sixth, closed] == [meta["sixth"], meta["closed"]]
    p = 1378 if name == "side_5" else 1388
    assert rate(T[:847], strips, p) > 10**9
    print("Growth base", p, "/ 1000")
    geometry(z, E, fans)
    n = len(parent["X"])
    assert parent["Q"] == z["Q"]
    displacement = [sub(a, b) for a, b in zip(parent["X"], z["X"])]

    def movement(lo, hi):
        d = max(dot(y, y) for y in displacement[lo:hi])
        return isqrt(d * 10**12) // z["Q"] + 1

    print(
        "Max displacement up to rounding, disk and bridge interiors in millionths",
        movement(0, 617),
        movement(617, n),
    )
    assert margin(z, T) > meta["margin"]
    print("Normal margin above", meta["margin"], "millionths")
    gap = meta["gap"]
    if folder == here:
        assert gap > (53063 if name == "side_5" else 50312)
        assert meta["margin"] > (98386 if name == "side_5" else 102277)
    elif folder.name == "reach":
        full = json.loads((here / name / "bounds.json").read_text())
        assert sixth > full["sixth"] and meta["margin"] < full["margin"]
        assert gap > (53063 if name == "side_5" else 50312)
    else:
        previous = json.loads((here / "reach" / name / "bounds.json").read_text())
        assert sixth > previous["sixth"] and gap > 0
        labels, disk = patch(len(parent["X"]), list(map(tuple, parent["T"])))
        rows = limits(parent, z, labels, disk)
        assert meta["margin"] > 10000
        if folder.name == "advance":
            prior = here / "frontier" / name
            before = json.loads((prior / "frame.json").read_text())
            prev_bounds = json.loads((prior / "bounds.json").read_text())
            # Stable collar labels, including the old bridge interiors.
            ids = z["ids"]
            assert [ids[i] for f in T[: len(before["T"])] for i in f] == [
                before["ids"][i] for f in before["T"] for i in f
            ]
            assert gap > prev_bounds["gap"] + 2
            assert rows[0][:3] == (
                (707379, 903, 1518) if name == "side_5" else (737429, 968, 1676)
            )
            assert sum(r[0] >= 100000 for r in rows) == (67 if name == "side_5" else 77)
            assert (sixth, closed, gap) == (
                (1236, 245, 48299) if name == "side_5" else (1210, 222, 46998)
            )
        elif name == "side_5":
            assert sixth == 1231 and closed == 241 and gap >= 44999
            assert rows[0][:3] == (682070, 903, 1517)
            assert sum(row[0] >= 100000 for row in rows) >= 71
            assert len(fans[248]) == len(fans[312]) == 8
        else:
            assert sixth == 1206 and closed == 219 and gap >= 41997
            assert rows[0][:3] == (739097, 968, 1675)
            assert sum(row[0] >= 100000 for row in rows) >= 79
            assert len(fans[293]) == 8
    upper(z, T, meta["sites"], meta["weights"], gap + 2)
    clearance(z, T, gap, gap)
    print(folder.name, name, "PASS")


if __name__ == "__main__":
    for folder in (here, here / "reach", here / "frontier", here / "advance"):
        for name in ("side_5", "side_5b"):
            check(name, folder)
