"""Seed the next ring with a thin collar. Choose the new link at each
rim vertex on its own unit sphere, rejecting arcs that cut the old fan."""

import json
import sys

import numpy as np

from disk import disk
from geom import Mesh
from grow import bud


def unit(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def score(link):
    """Smaller angles are worse. An intersection of non-neighbouring
    minor arcs (positive multiples of their endpoints) disqualifies."""
    a = link
    b = np.roll(a, -1, axis=1)
    cross = np.cross(a, b)
    sin = np.linalg.norm(cross, axis=-1)
    n = unit(cross)

    def dot(x, y):
        return (x * y).sum(axis=-1)

    quality = sin.min(axis=1)
    for i in range(2, link.shape[1] - 1):
        p = np.roll(a, i, axis=1)
        q = np.roll(b, i, axis=1)
        r = dot(n, p)
        s = dot(n, q)
        # Candidate intersection with the plane of arc ab
        h = np.abs(s[:, :, None]) * p + np.abs(r[:, :, None]) * q
        inside = (dot(np.cross(a, h), n) > 0) & (dot(np.cross(h, b), n) > 0)
        bad = ((r * s <= 0) & inside).any(axis=1)
        quality[bad] = -1
    return quality


def collar(path, layers=7, width=0.04, seed=0):
    rng = np.random.default_rng(seed)
    with open(path) as f:
        old = np.array(json.load(f)["P"])
    x, tris, v0 = bud(old, layers, width)
    start = len(disk(layers)[1])
    m = v0 - disk(layers - 1)[0]
    nxt = {(o, a): b for t in tris for o, a, b in (t, t[1:] + t[:1], t[2:] + t[:2])}
    for i in range(m):
        v = tris[start + i][0]
        left = v0 + (i - 1) % m
        right = v0 + i
        # Follow link from left round the old side to right.
        ring = [left]
        for _ in range(6):
            ring.append(nxt[v, ring[-1]])
        if ring[1] >= v0:
            ring = ring[:1] + ring[:0:-1]
        k = ring.index(right) + 1
        d = unit(x[ring] - x[v])
        # The slivers by the two old edges have small prescribed angles.
        # Compare the remaining arcs, omitting the slivers in the score.
        best = d.copy()
        value = -1
        for _ in range(5):
            trial = np.tile(d, (64, 1, 1))
            trial[1:, k:] = unit(trial[1:, k:] + rng.normal(size=(63, 7 - k, 3)))
            scores = score(trial)
            angles = np.linalg.norm(
                np.cross(trial[:, k - 1 :], np.roll(trial, -1, axis=1)[:, k - 1 :]),
                axis=2,
            )
            good = (scores > 0) * angles.min(axis=1) - 0.12 * np.linalg.norm(
                trial[:, k:] - d[k:], axis=2
            ).sum(axis=1)
            good[scores <= 0] = -2
            j = good.argmax()
            if good[j] > value:
                best, value = trial[j], good[j]
            if value > 0:
                break
        if value == -1:
            raise ValueError(f"no arc at {v}")
        x[ring[k:]] = x[v] + width * best[k:]
    return x, Mesh(tris, len(x))


if __name__ == "__main__":
    x, mesh = collar(sys.argv[1], width=float(sys.argv[3]))
    cr, gap = mesh.crossings(x), mesh.gap(x, 0.1)
    print(cr, gap)
    if cr or gap < 1e-8:
        raise ValueError("invalid seed")
    with open(sys.argv[2], "xb") as f:
        np.savez(f, x=x, L0=mesh.lengths(x), tau=0.0, dtau=0.002, moves=0, backs=0)
