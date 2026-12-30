"""Find a two-circle exclusion tree, then require exact interval replay."""

import argparse
import json
from collections import Counter
from pathlib import Path

import numpy as np

from long_rim import construct, classify, fans, boundary, Q


def det(x, y, z):
    return np.sum(x * np.cross(y, z), axis=-1)


def tests(M, N):
    a, b, c = N.transpose(1, 0, 2)
    u = b - a
    w = c - a
    for j in range(3):
        i = M[:, j, :]
        v = i - M[:, j - 1, :]
        r = i - a
        den = det(v, u, w)
        along = det(r, u, w)
        X = det(v, r, w)
        Y = det(v, u, r)
        yield np.stack([along, den - along, X, Y, den - X - Y], axis=1)


def domain(x, v, allf):
    # Offset truncation is for discovery only. Every saved old witness
    # must be an actual lifted face, checked again in the exact replay.
    def at(x, label):
        i, k = label
        theta = k * np.arccos(-(2 + np.sqrt(0.5)) / 3)
        height = np.sqrt((1 + np.sqrt(2)) / (10 + np.sqrt(2)))
        a, b, c = x[i]
        return [
            a * np.cos(theta) - b * np.sin(theta),
            a * np.sin(theta) + b * np.cos(theta),
            c + k * height,
        ]

    # Use oriented face representative, list plausible old faces for discovery.
    old = [tuple((a, b + k) for a, b in f) for f in allf for k in range(-12, 13)]
    A = np.array([[at(x, k) for k in f] for f in old])
    L = np.where(
        np.all(A.min(1) < x[v] + 1.0001, axis=1)
        & np.all(A.max(1) > x[v] - 1.0001, axis=1)
    )[0]
    return A[L], [old[k] for k in L]


def circle3(u):
    e = np.cross(u, [0, 0, 1.0])
    e *= np.sqrt(0.75) / np.linalg.norm(e)
    f = np.cross(u, e)
    c = u * 0.5
    return [np.array([c - s * f, c + s * (e - f), c + s * e]) for s in [-1, 1]] + [
        np.array([c + s * e, c + s * (e + f), c + s * f]) for s in [-1, 1]
    ]


def raw(x, v, F):
    A, old = domain(x, v, F)
    t, w, X, Y = fans[v]
    opening = [(v, t, X), (v, X, Y), (v, Y, w)]

    def make(p, q):
        z = {v: x[v], t: x[t], w: x[w], X: x[v] + p, Y: x[v] + q}
        return np.stack(
            [
                np.stack([*tests(A, B), *tests(B, A)])
                for B in [
                    np.broadcast_to([z[i] for i in ff], A.shape) for ff in opening
                ]
            ]
        )

    a = circle3(x[t] - x[v])
    b = circle3(x[w] - x[v])
    # Every determinant is affine separately in each of the two spokes.
    # Recover its 4 x 4 coefficient matrix from the affine basis.
    E = np.vstack([np.zeros(3), np.eye(3)])
    M = np.stack([np.stack([make(p, q) for q in E]) for p in E]).reshape(4, 4, -1, 5)
    labels = [(i, j, f) for i in range(3) for j in range(6) for f in old]
    M[1:] -= M[0:1]
    M[:, 1:] -= M[:, 0:1]
    M = M.transpose(2, 3, 0, 1)
    keep = ~np.any(np.max(np.abs(M), axis=(2, 3)) < 1.0e-12, axis=1)
    R = M[keep]
    codes = [labels[k] for k in np.where(keep)[0]]
    return a, b, R, codes


def halves(X):
    a, b, c = X
    p = (a + b) * 0.5
    q = (b + c) * 0.5
    return np.array([a, p, (p + q) * 0.5]), np.array([(p + q) * 0.5, q, c])


def solve(x, v, F):
    a, b, R, codes = raw(x, v, F)
    used = Counter()
    metrics = Counter()
    total = Counter()
    tree = []

    def visit(U, V, level):
        A = U[:, 1:] / U[:, :1]
        B = V[:, 1:] / V[:, :1]
        D = A @ B.T - 0.5
        if D.min() > 1e-12 or D.max() < -1e-12:
            total["dist"] += 1
            tree.append(-1)
            return
        if level > 18:
            total["miss"] += 1
            if total["miss"] == 1:
                print("first issue", A[1], B[1], flush=True)
            return
        if total["miss"] > 20:
            return
        # Estimate at average and test candidate(s) on all nine controls
        P = np.c_[np.ones(3), A]
        Q = np.c_[np.ones(3), B]
        ctr = (R @ Q.mean(0)) @ P.mean(0)
        scores = np.maximum(np.min(ctr, axis=1), -np.max(ctr, axis=1))
        winners = np.where(scores > 1.0e-12)[0]
        if len(winners):
            C = P @ R[winners] @ Q.T
            gap = np.maximum(C.min((1, 2, 3)), -C.max((1, 2, 3)))
            if np.max(gap) > 1.0e-12:
                k = winners[gap.argmax()]
                used[k] += 1
                metrics[level] += 1
                total["cut"] += 1
                tree.append(k)
                return
        tree.append(-2)
        for L in halves(U):
            for K in halves(V):
                visit(L, K, level + 1)

    def homogeneous(P):
        return np.c_[np.ones(3), P] * np.array([[1], [1], [2]])

    for P in a:
        for Q in b:
            visit(homogeneous(P), homogeneous(Q), 0)
    print("center", v, len(codes), len(used), total, metrics, flush=True)
    if total["miss"]:
        return None
    ix = {k: j for j, k in enumerate(used)}
    return [[codes[k] for k in used], [ix.get(t, t) for t in tree]]


def one(x, v, F):
    t, w, X = fans[v]
    o = x[v]
    u = x[t] - o
    b = x[w] - o
    if np.linalg.norm(u - b) > np.sqrt(3):
        return []
    n = np.cross(u, b)
    l2 = np.sum((u + b) ** 2)
    n *= np.sqrt((1 - 1 / l2) / np.sum(n * n))
    mid = o + (u + b) / l2
    A, old = domain(x, v, F)
    out = []
    for p in [mid - n, mid + n]:
        best = 0
        wit = None
        for k, f in enumerate([[o, x[t], p], [o, p, x[w]]]):
            B = np.broadcast_to(f, A.shape)
            for j, M in enumerate([*tests(A, B), *tests(B, A)]):
                S = np.maximum(np.min(M, 1), -np.max(M, 1))
                h = np.argmax(S)
                if S[h] > best:
                    best = S[h]
                    wit = [k, j, old[h]]
        print("one", v, best, flush=True)
        if best <= 0:
            return None
        out.append(wit)
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("source", type=Path)
    ap.add_argument("output", type=Path)
    ap.add_argument("--den", type=int, default=10**7)
    args = ap.parse_args()
    if args.output.exists() or args.den < 0:
        ap.error("choose a new output file and a nonnegative denominator")
    data = json.loads(args.source.read_text())
    X, full, move, _ = construct(data)
    x = {v: np.array([z.lo / Q for z in p]) for v, p in X.items()}
    result = {}
    for v in sorted(boundary.keys() - set(data["extra"])):
        result[str(v)] = (solve if len(fans[v]) == 4 else one)(x, v, full)
    missed = [v for v, r in result.items() if r is None]
    if missed:
        raise SystemExit(f"Unresolved gaps {missed}")
    classify(data, X, full, move, args.den, result)
    lines = [
        json.dumps(k) + ": " + json.dumps(r, separators=(",", ":"))
        for k, r in result.items()
    ]
    args.output.write_text("{\n  " + ",\n  ".join(lines) + "\n}\n")
