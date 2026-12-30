"""Propose an exclusion on the first five rings, then check it exactly.

NumPy is needed for discovery only. No conclusion follows from a failed
search. Inputs describe the long-branch screw strip in long_five.py.
"""

import argparse
from collections import Counter
from functools import cached_property
from pathlib import Path
import json
import time
import numpy as np

from long_cover import domain, tests
from long_edge import polynomials, find, dual, bisect, volumes, key
from long_free import base_faces, Q, fans, rows
from long_link_replay import inner, replay, split_domain

tol = 1.0e-9


def at(x, label):
    i, k = label
    angle = k * np.arccos(-(2 + np.sqrt(0.5)) / 3)
    h = k * np.sqrt((1 + np.sqrt(2)) / (10 + np.sqrt(2)))
    a, b, c = x[i]
    return np.array(
        [
            a * np.cos(angle) - b * np.sin(angle),
            a * np.sin(angle) + b * np.cos(angle),
            c + h,
        ]
    )


def angular_cover(x, point, v, tip, *, depths=(8, 8), extra_angles=(), focus=None):
    """Use sampled scores only to select witnesses for exact subdivision."""
    A, old = domain(x, v, base_faces)
    e = rows[tip]
    f = next(f for f in old if set(e) <= set(f))
    top = next(t for t in f if t not in e)
    p, q = [at(x, k) for k in e]
    m = (p + q) * 0.5
    l = at(x, top) - m
    r = np.cross(q - p, l)

    def eval_at(t):
        B = np.broadcast_to([p, q, t], A.shape)
        return np.stack([*tests(A, B), *tests(B, A)])

    H = eval_at(m)
    G = eval_at(m + l) - H
    R = eval_at(m + r) - H
    valid = np.all(abs(H) + abs(G) + abs(R) > 1.0e-11, axis=2)
    used = np.zeros(H.shape[:2], dtype=bool)
    for t in np.r_[
        np.arange(256) * np.pi / 128, np.asarray(extra_angles), 0.00001, -0.00001
    ]:
        F = H + np.cos(t) * G + np.sin(t) * R
        used |= (F.min(2) > 1.0e-12) | (F.max(2) < -1.0e-12)
    labels = [(old[k], int(j)) for j, k in zip(*np.where(valid & used))]
    P = list(polynomials(point, e, top, labels))
    hits = set()
    keep = []

    depth = max(depths)

    def visit(P, j, n):
        cut = find(P, j == 0)
        if cut is not None:
            hits.add(cut)
            return
        pair = dual(P, j == 0, labels, e)
        if pair is not None:
            hits.update(pair)
            return
        # Optional refinement of just one 1/256 cell. Retain all other
        # depth-eight leaves, scaled to the common denominator.
        coarse = focus is not None and n >= 8 and (sign, j >> (n - 8)) != focus
        if n == stop or coarse:
            scale = 2 ** (depth - n)
            lo, hi = scale * j, scale * (j + 1)
            if keep and keep[-1][0] == sign and keep[-1][2] == lo:
                keep[-1][2] = hi
            else:
                keep.append([sign, lo, hi])
            return
        for t, Y in enumerate(bisect(P)):
            visit(Y, 2 * j + t, n + 1)

    for sign, stop in zip((1, -1), depths, strict=True):
        visit(
            [[(a, b if sign == 1 else -b, c) for a, b, c in poly] for poly in P], 0, 0
        )
    record = [top, [labels[k] for k in sorted(hits)], keep]
    if depth != 8:
        record.append(depth)
    return record


def halves(A, i):
    A = np.moveaxis(A, i, 0)
    a, b, c = A
    p, q = 0.5 * (a + b), 0.5 * (b + c)
    r = 0.5 * (p + q)
    return [np.moveaxis(np.stack(l), 0, i) for l in [(a, p, r), (r, q, c)]]


def rawA(x, i, rec):
    z = at(x, tuple(rec[0]))
    p, q = [at(x, t) for t in rows[i]]
    w = p + q - z
    g = np.cross(q - p, z - 0.5 * (p + q))
    for b, l, h in rec[2]:

        def coeff(j, k):
            D = 256 if len(rec) == 3 else 2 ** rec[3]
            a = (D - j) * (D - k)
            c = j * k
            s = b * ((D - j) * k + (D - k) * j)
            return np.r_[a + c, a * z + c * w + s * g] / (D * D)

        yield np.stack([coeff(l, l), coeff(l, h), coeff(h, h)])


def tensor(x, v, i, rec, ff=base_faces):
    """Homogeneous side controls for both semicircles about the moving edge tip."""
    A, old = domain(x, v, ff)
    labels = [(f, j) for j in range(6) for f in old]
    c = (v, 0)
    O = x[v]
    a = next(t for t in rows[i] if t != c)
    D = at(x, a) - O

    def vals(u):
        n = np.cross(u, D)

        def atq(q):
            B = np.broadcast_to([O, O + u, O + q], A.shape)
            return np.vstack([*tests(A, B), *tests(B, A)])

        base = atq(D)
        final = atq(u - D)
        mid = atq(u / 2 + n) - 0.5 * (base + final)
        return np.stack([base, mid, final], axis=2)

    for edge in rawA(x, i, rec):
        L, M, R = edge
        G = (L + 2 * M + R) * 0.25
        l, r, s = (t[0] * vals(t[1:] / t[0] - O) for t in [L, R, G])
        p = np.stack([l, 2 * s - 0.5 * (l + r), r], 2)

        ok = np.all(np.max(np.abs(p), axis=(2, 3)) > 1e-10, 1)
        idx = np.flatnonzero(ok)
        F = p[idx]
        lab = [labels[j] for j in idx]
        for sign in [1, -1]:
            H = F.copy()
            H[:, :, :, 1] *= sign
            mask = np.all(H.max((2, 3)) > 1.0e-11, axis=1) | np.all(
                H.min((2, 3)) < -1.0e-11, axis=1
            )
            P = H[mask]
            S = [lab[j] for j in np.flatnonzero(mask)]

            def spoke(E):
                b = E[0]
                u = E[1:] - b * O
                return np.stack(
                    [
                        np.r_[b, b * D],
                        np.r_[0, sign * np.cross(u, D)],
                        np.r_[b, u - b * D],
                    ]
                )

            Z = np.stack(list(map(spoke, edge)))
            yield P, S, Z


def span(Z):
    V = Z[:, :, 1:] / Z[:, :, :1]
    return np.max(np.linalg.norm(V[-1] - V[0], axis=1)), np.max(
        np.linalg.norm(V[:, -1] - V[:, 0], axis=1)
    )


class Rectangle:
    """An outer-arc and private-angle rectangle with candidate Cramer tests."""

    def __init__(self, P, S, Z, U, origin, first=True, ld=0, rd=0, path=""):
        self.path = path
        self.U = U
        self.origin = origin
        self.Z = Z
        self.ld = ld
        self.rd = rd
        self.first = first
        if len(P):
            k = np.all(P.max((2, 3)) > tol, axis=1) | np.all(
                P.min((2, 3)) < -tol, axis=1
            )
            self.P = P[k]
            self.S = [S[j] for j in np.flatnonzero(k)]
        else:
            self.P = P
            self.S = S

    @cached_property
    def flat(self):
        Z = self.Z.reshape(-1, 4)
        return Z / Z[:, :1]

    @cached_property
    def label(self):
        P = self.P
        if not len(P):
            return None
        if self.first:
            bad = np.any(abs(P[:, :, :, 0]) > 1e-11, axis=2)
            A = P.copy()
            A[:, :, :, 0] = np.where(bad[:, :, None], A[:, :, :, 0], A[:, :, :, 1])
        else:
            A = P
        if np.linalg.norm(self.U[0, 1:] / self.U[0, 0] - self.origin) < 1.0e-10:
            bad = np.any(abs(A[:, :, 0, :]) > 1.0e-11, axis=2)
            A = A.copy()
            A[:, :, 0, :] = np.where(bad[:, :, None], A[:, :, 0, :], A[:, :, 1, :])
        sc = np.maximum(np.min(A, (1, 2, 3)), -np.max(A, (1, 2, 3)))
        if sc.max() > tol:
            return self.S[sc.argmax()]

    @cached_property
    def span(self):
        return span(self.Z) if self.rd else (0, 10)

    @cached_property
    def j(self):
        return int(self.span[1] >= self.span[0])

    @cached_property
    def children(self):
        return self.split(self.j)

    @cached_property
    def other(self):
        return self.split(1 - self.j)

    def split(self, j):
        return [
            Rectangle(
                p,
                self.S,
                z,
                self.U if j else halves(self.U, 0)[t],
                self.origin,
                self.first and (j == 0 or not t),
                self.ld + (j == 0),
                self.rd + (j == 1),
                self.path + str(2 * j + t),
            )
            for t, (p, z) in enumerate(zip(halves(self.P, j + 2), halves(self.Z, j)))
        ]


def mid(x, v, *, paired=False):
    """Build the 4 by 4 bilinear forms for the middle-triangle tests."""
    A, old = domain(x, v, base_faces)
    labels = [(f, j) for j in range(6) for f in old]
    o = x[v]

    def eval(a, b):
        B = np.broadcast_to([o, o + a, o + b], A.shape)
        return np.vstack([*tests(A, B), *tests(B, A)])

    E = np.vstack((np.zeros(3), np.eye(3)))
    C = np.stack([np.stack([eval(a, b) for b in E]) for a in E]).transpose(2, 3, 0, 1)
    C[:, :, 1:, :] -= C[:, :, :1, :]
    C[:, :, :, 1:] -= C[:, :, :, :1]
    mask = np.all(np.max(abs(C), axis=(2, 3)) > 1.0e-11, axis=1)
    R = C[mask]
    T = [labels[i] for i in np.flatnonzero(mask)]

    def test(L, U):
        ctr = (R @ U.mean(0)) @ L.mean(0)
        scores = np.maximum(ctr.min(1), -ctr.max(1))
        winners = np.where(scores > tol)[0]
        if len(winners):
            Z = L @ R[winners] @ U.T
            gap = np.maximum(Z.min((1, 2, 3)), -Z.max((1, 2, 3)))
            if gap.max() > tol:
                return T[winners[gap.argmax()]]

        if not paired:
            return
        # A pair can meet at a barycentric zero. Keep the segment conditions
        # strict and match the undecided determinants by their actual labels.
        signs = np.sign(ctr[:, 0])
        good = ctr * signs[:, None] > tol
        idx = np.flatnonzero(good[:, 0] & good[:, 1] & (good.sum(1) >= 4))
        if not len(idx):
            return
        vals = L @ R[idx] @ U.T
        ok = (vals * signs[idx, None, None, None]).min(axis=(2, 3)) > tol
        seen = {}
        for a in np.flatnonzero(ok[:, 0] & ok[:, 1] & (ok.sum(1) == 4)):
            j = int(np.argmin(ok[a]))
            label = T[idx[a]]
            f, code = label
            w = volumes(f, ((v, 0), (-2, 0), (-3, 0)), code)[j]
            if len(set(w[:4])) < 4:
                continue
            h, g = key(w)
            sign = int(signs[idx[a]]) * g
            if (h, -sign) in seen:
                return (label, j, *seen[h, -sign])
            seen[h, sign] = (label, j)

    return test


def edges(U):
    return U.U[:, 1:] / U.U[:, :1]


def oriented(h, i, j):
    C = np.cross(i[:, None, :], j[None, :, :]).reshape(-1, 3)
    return h @ C.T


Pairs = [(i, j) for i in range(5) for j in range(i + 2, 7) if (i, j) != (0, 6)]


def minors(i, j):
    a, b, c, d = i, i + 1, j, (j + 1) % 7
    return [(-1, b, c, d), (1, a, c, d), (1, a, b, d), (-1, a, b, c)]


def unpack(s):
    t, *k = s
    return t * (-1) ** sum(i > j for a, i in enumerate(k) for j in k[a + 1 :]), tuple(
        sorted(k)
    )


Labels = {(i, j): [unpack(k) for k in minors(i, j)] for i, j in Pairs}


def alternate(V, bare):
    M = np.array([g.mean(0) for g in V])
    D = np.einsum("ijk,lk->ijl", np.cross(M[:, None, :], M[None, :, :]), M)
    vals = {}
    seen = {}
    for i, j in Pairs:
        K = Labels[i, j]
        cnt = sum(t * D[z] > 0 for t, z in K)
        if cnt == 2:
            continue
        direction = 1 if cnt > 2 else -1
        weak = []
        for h, (factor, key) in enumerate(K):
            if factor * direction * D[key] <= tol:
                weak.append(h)
            else:
                if key not in vals:
                    a, b, c = key
                    Q = oriented(V[a], V[b], V[c])
                    if (
                        (6 in key and 1 in key)
                        or (2 in key and 0 in key)
                        or (not bare and 3 in key and 5 in key)
                        or (
                            5 in key and 3 in key
                            if bare
                            else 4 in key and (6 in key or 1 in key)
                        )
                    ):
                        Q = Q[abs(Q) > 1.0e-13]
                    vals[key] = (
                        1
                        if len(Q) and Q.min() > tol
                        else -1 if len(Q) and Q.max() < -tol else 0
                    )
                if factor * direction * vals[key] <= 0:
                    weak.append(h)
            if len(weak) > 1:
                break
        if not weak:
            return [-10 - 7 * i - j]
        if len(weak) != 1:
            continue
        h = weak[0]
        factor, key = K[h]
        s = direction * factor
        code = 8 * (7 * i + j) + 4 * int(direction < 0) + h
        if (key, -s) in seen:
            return [-6, seen[key, -s], code]
        seen[key, s] = code


class Bare:
    label = None
    S = []
    j = rd = 0

    def __init__(self, U, path=""):
        self.path = path
        self.ld = len(path)
        self.U = U
        self.flat = U / U[:, :1]
        self.span = (np.linalg.norm(self.flat[0] - self.flat[-1]), 0)

    @cached_property
    def children(self):
        return [Bare(t, self.path + str(j)) for j, t in enumerate(halves(self.U, 0))]


def search(
    x,
    v,
    front,
    depth=3,
    cutoff=52,
    *,
    defer=None,
    remote=None,
    paired=False,
    edge_weight=0.0
):
    """Prune both sides separately, then bisect the widest remaining parameter."""
    bare = len(fans[v]) == 3
    origin = at(x, tuple(front[str(fans[v][0])][0])) - x[v]
    c = Counter()
    tic = time.time()
    sides = []
    keep = []
    table = []
    tree = []

    def use(t):
        if t not in table:
            table.append(t)
        return table.index(t)

    for i in fans[v][:2]:
        record = front[str(i)]
        stack = []
        save = []
        if bare and i == fans[v][1]:
            for U in rawA(x, i, record):
                U[:, 1:] -= U[:, :1] * x[v]
                save.append(Bare(U))
            sides.append([record, []])
            keep.append(save)
            continue

        def init(R):
            decision = defer(i, R) if defer else None
            if decision == "defer":
                stack.append(-4)
                c["deferred"] += 1
                return
            if R.label:
                stack.append(use(R.label))
                c["pre"] += 1
                return
            if decision != "split" and R.rd and (R.ld + R.rd >= depth or not len(R.S)):
                save.append(R)
                stack.append(-1)
                return
            stack.append(-2 - R.j)
            for Z in R.children:
                init(Z)

        for j, (P, S, Z) in enumerate(tensor(x, v, i, record)):
            U = list(rawA(x, i, record))[j // 2]
            U[:, 1:] -= U[:, :1] * x[v]
            init(Rectangle(P, S, Z, U, origin, path=str(j) + "-"))
        sides.append([record, stack])
        keep.append(save)
    sep = mid(x, v, paired=paired)
    print(
        "base",
        v,
        c,
        "saved",
        list(map(len, keep)),
        "time",
        time.time() - tic,
        flush=True,
    )
    l, r = fans[v][:2]
    ls, rs = [
        (at(x, next(t for t in rows[i] if t[0] != v)) - x[v])[None, :] for i in [l, r]
    ]

    def join(A, B, k):
        L = A.flat
        R = B.flat
        D = L[:, 1:] @ R[:, 1:].T - 0.5
        if D.min() > tol or D.max() < -tol:
            tree.append(-1)
            c["distance"] += 1
            return True
        for j, S in enumerate((A, B)):
            if S.label:
                tree.append(3 * use(S.label) + j)
                c["side"] += 1
                return True
        if remote and remote(A, B):
            tree.append(-7)
            c["remote"] += 1
            return True
        wit = sep(L, R)
        if wit and len(wit) == 4:
            p, i, q, j = wit
            tree.extend([-9, 5 * use(p) + i, 5 * use(q) + j])
            c["middle_pair"] += 1
            return True
        if wit:
            tree.append(3 * use(wit) + 2)
            c["middle"] += 1
            return True
        t = front[str(l)][0]
        t1 = (at(x, tuple(front[str(r)][0])) - x[v])[None]
        z = (at(x, tuple(t)) - x[v])[None]
        rays = (
            [ls, edges(A), L[:, 1:], R[:, 1:], rs, t1, z]
            if bare
            else [ls, edges(A), L[:, 1:], R[:, 1:], edges(B), rs, z]
        )
        w = alternate(rays, bare)
        if w:
            tree.extend(w)
            c["dual" if len(w) > 1 else "self"] += 1
            return True
        if k >= cutoff or len(tree) > 150000:
            print(
                "failed",
                v,
                k,
                A.ld,
                A.rd,
                B.ld,
                B.rd,
                L.mean(0),
                R.mean(0),
                len(A.S),
                len(B.S),
            )
            print("paths", A.path, B.path)
            return False
        if paired and not bare:
            # Along the first private circle, x.y-1/2 = x.(y-u).
            # Near y=u the angular derivative is suppressed. Avoid spending
            # most subdivisions on x while the edge tips are still uncertain.
            delta = R[:, None, 1:] - edges(A)[None, :, :]
            size = min(1, 2.01 * np.linalg.norm(delta, axis=2).max())
            scores = [A.span[0], A.span[1] * size, *B.span]
            if edge_weight:
                # A private spoke near its start can stay still while
                # its incoming edge tip rotates through a long arc.
                for i, g in enumerate((A, B)):
                    U = edges(g)
                    scores[2 * i] = max(
                        scores[2 * i], edge_weight * np.linalg.norm(U[-1] - U[0])
                    )
            axis = int(np.argmax(scores))
            tree.append(-2 - axis)
            side, j = divmod(axis, 2)
            obj = (A, B)[side]
            children = obj.children if obj.j == j else obj.other
            if side == 0:
                return all(join(Y, B, k + 1) for Y in children)
            return all(join(A, Y, k + 1) for Y in children)
        if max(A.span) > max(B.span):
            tree.append(-2 - A.j)
            return all(join(Y, B, k + 1) for Y in A.children)
        else:
            tree.append(-4 - B.j)
            return all(join(A, Y, k + 1) for Y in B.children)

    good = all(join(a, b, 0) for a in keep[0] for b in keep[1])
    print(
        "result",
        v,
        good,
        c,
        "size",
        len(tree),
        "wit",
        len(table),
        "time",
        round(time.time() - tic, 2),
        flush=True,
    )
    if good:
        return [sides, table, tree]


def propose(source, v, den, joint=None, radial=None):
    pts, point = inner(source, den)
    x = np.array([[a.lo / Q for a in vec] for vec in pts])
    item = dict(center=v, den=den)
    if joint is None:
        queries = [(v, None, None)]
    else:
        b, sign, lo, hi = joint
        t, skip, rest = split_domain(v, b, sign, lo, hi)
        item["joint"] = joint
        if radial is not None:
            assert lo == 0 and hi < radial <= 256
            item["radial"] = radial
            skip = [(s, 0, radial) for s in (-1, 1)]
        queries = [(v, t, rest), (b, t, skip)]
    results = []
    for center, tip, required in queries:
        front = {str(i): angular_cover(x, point, center, i) for i in fans[center][:2]}
        if tip is not None:
            entry = front[str(tip)]
            entry[2] = [
                [s, max(l, a), min(r, b)]
                for s, l, r in entry[2]
                for h, a, b in required
                if s == h and max(l, a) < min(r, b)
            ]
        for i, r in front.items():
            print("tip", i, "outer arcs", r[2], flush=True)
        result = search(x, center, front)
        if result is None:
            return None
        results.append(result)
    item["certificate"] = results[0] if joint is None else results
    # Search heuristics never enter the proof. Write only after exact replay.
    replay(point, item)
    return item


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("strip", type=Path)
    ap.add_argument("center", type=int, choices=sorted(fans), metavar="CENTER")
    ap.add_argument("output", type=Path)
    ap.add_argument("--den", type=int, default=10**9)
    ap.add_argument(
        "--joint",
        metavar=("NEIGHBOR", "SIGN", "LO", "HI"),
        nargs=4,
        type=int,
        help="Assign cells [LO,HI]/256 of one semicircle to a neighboring center",
    )
    ap.add_argument(
        "--radial",
        type=int,
        metavar="FAR",
        help="With LO=0, exclude both semicircles through FAR/256 at the neighbor",
    )
    args = ap.parse_args()
    if args.radial is not None and (
        not args.joint or args.joint[2] != 0 or not args.joint[3] < args.radial <= 256
    ):
        ap.error("--radial requires --joint with LO=0 and HI < FAR <= 256")
    if args.output.exists() or args.den < 1:
        ap.error("use a fresh path and a positive denominator")
    result = propose(args.strip, args.center, args.den, args.joint, args.radial)
    if result is None:
        raise SystemExit("Unresolved. No certificate issued.")
    with args.output.open("x") as f:
        json.dump(
            result,
            f,
            separators=(",", ":"),
        )
        f.write("\n")
