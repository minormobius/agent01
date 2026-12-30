"""Propose coordinated changes of the long screw strip, then replay exactly.

A numerical residual is never accepted as a witness. The full build(6) indices
stay stable even when different partial strips keep different vertex sets.
"""

import argparse
import ctypes as ct
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
import json

import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as sla

from long_search import (
    checked,
    proof,
    realize,
    rows,
    ids,
    encode,
    save,
    boundary,
    faces,
)


def load_library(path):
    lib = ct.CDLL(str(path.resolve()))
    ptr = ct.c_void_p
    lib.create_mesh.restype = ptr
    lib.create_mesh.argtypes = [ct.c_int, ptr]
    lib.contacts.argtypes = [ptr, ptr, ptr, ct.c_int, ct.c_double, ct.c_int, ptr]
    lib.release_mesh.argtypes = [ptr]
    lib.release_mesh.restype = None
    return lib


height = np.sqrt((1 + np.sqrt(2)) / (10 + np.sqrt(2)))
angle = np.arccos(-(2 + np.sqrt(0.5)) / 3)


def R(t):
    a = t * angle
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.0]])


def at(x, label):
    v, t = label
    return R(t) @ x[v] + [0, 0, t * height]


def targets(data):
    p, _, _, _ = realize(data)
    x = np.full((len(rows), 3), np.nan)
    x[ids(data["extra"])] = np.array([[v.lo / proof.Q for v in q] for q in p])
    return x


def init(x, add, ts, rng):
    for i in add:
        a, b, *c = [at(x, k) for k in rows[i]]
        u = b - a
        if c:
            v = c[0] - a
            n = np.cross(u, v)
            n /= np.linalg.norm(n)
            w = (u + v) / np.linalg.norm(u + v)
            t = 0.5 / (u @ w)
            x[i] = (
                a
                + max(0, min(1, t)) * w
                + ts[i] * max(0.12, np.sqrt(max(0, 1 - t * t))) * n
            )
        else:
            v = rng.normal(size=3)
            v -= u * (v @ u)
            x[i] = (a + b) * 0.5 + v * np.sqrt(0.75) / np.linalg.norm(v)


def record(x, selected):
    """Use the point only as a circle guide or a side-of-plane sign."""
    grid = 10**9
    cs = {}
    for i in ids(selected)[1:]:
        a, b, *c = [at(x, k) for k in rows[i]]
        if c:
            cs[i] = 1 if (x[i] - a) @ np.cross(b - a, c[0] - a) > 0 else -1
        else:
            cs[i] = list(map(int, np.rint(x[i] * grid)))
    data = encode(selected, cs)
    data["grid"] = grid
    return data


def replay(x, selected):
    data = record(x, selected)
    try:
        with redirect_stdout(StringIO()):
            checked(data)
    except AssertionError:
        return None
    return data


class Model:
    """Metric rows and active contact rows share one sparse Jacobian."""

    mesh = None

    def __init__(self, selected, tips=()):
        """Allow a shared rim tip even before either adjacent fan is complete."""
        self.selected = sorted(selected)
        self.all = sorted(set(ids(selected)).union(tips))
        assert all(0 <= i < len(rows) for i in self.all)
        ts = set(self.all)
        self.ff = [f for f in faces if all(i in ts for i, k in f)]
        f = np.array(self.ff, dtype=np.int32)
        self.release = lib.release_mesh
        self.mesh = lib.create_mesh(len(f), f.ctypes.data)
        self.out = np.empty((10000, 28))
        self.adj = [set() for i in rows]
        self.edges = []
        for i in self.all:
            for v, k in rows[i]:
                self.adj[i].add(v)
                self.adj[v].add(i)
                self.edges.append((i, v, k))

    def __del__(self):
        if self.mesh:
            self.release(self.mesh)

    def hood(self, start, depth):
        use = set(start)
        for _ in range(depth):
            use.update(set().union(*(self.adj[i] for i in use)))
        return use - {0}

    def use(self, free):
        """Restrict derivatives to these orbits. The spine is fixed."""
        free = set(free)
        assert free and free <= set(self.all[1:])
        self.free = sorted(free)
        self.idx = np.full(len(rows), -1)
        self.idx[self.free] = np.arange(len(free))
        self.faces = np.array(
            [j for j, f in enumerate(self.ff) if any(t in free for t, k in f)],
            dtype=np.int32,
        )
        self.i, self.j, k = np.array(
            [(i, j, k) for i, j, k in self.edges if i in free or j in free]
        ).T
        self.rot = np.array([R(t) for t in k])
        self.z = height * k
        self.r = np.arange(len(k))
        self.ix = np.stack([self.idx[self.i], self.idx[self.j]], 1)

    def contacts(self, x, eps):
        assert (
            x.flags.c_contiguous and x.dtype == np.float64 and x.shape == (len(rows), 3)
        )
        assert np.isfinite(x[self.all]).all()
        m = lib.contacts(
            self.mesh,
            x.ctypes.data,
            self.faces.ctypes.data,
            len(self.faces),
            eps,
            len(self.out),
            self.out.ctypes.data,
        )
        if m < 0:
            raise RuntimeError("proposal exceeds translate or contact capacity")
        return self.out[:m]

    def cost(self, x, eps, weight, jac=True):
        diff = x[self.i] - np.einsum("ijk,ik->ij", self.rot, x[self.j])
        diff[:, 2] -= self.z
        lengths = np.sqrt(np.sum(diff**2, axis=1))
        contacts = self.contacts(x, eps)
        residual = np.r_[lengths - 1, weight * (contacts[:, 0] - eps)]
        if not jac:
            return residual @ residual
        a = diff / np.maximum(1e-6, lengths)[:, None]
        b = -np.einsum("ijk,ij->ik", self.rot, a)
        keep = contacts[:, 4:].reshape(-1, 6, 4)
        col = np.r_[self.ix.ravel(), self.idx[keep[:, :, 0].astype(int)].ravel()]
        row = np.r_[np.repeat(self.r, 2), np.repeat(len(a) + np.arange(len(keep)), 6)]
        grad = np.r_[
            np.stack([a, b], 1).reshape(-1, 3), weight * keep[:, :, 1:].reshape(-1, 3)
        ]
        mask = col >= 0
        J = sp.coo_matrix(
            (
                grad[mask].ravel(),
                (np.repeat(row[mask], 3), (3 * col[mask, None] + np.arange(3)).ravel()),
            ),
            shape=(len(residual), 3 * len(self.free)),
        ).tocsr()
        return residual, J

    def fit(self, x, eps=0.001, weight=1, steps=120, damp=0.003):
        """Damped least squares with a new contact set at each evaluation."""
        x = x.copy()
        best = 1.0e9
        miss = 0
        for step in range(steps):
            r, J = self.cost(x, eps, weight)
            f = r @ r
            if f < 1e-21:
                break
            if f < 0.99999 * best:
                miss = 0
                best = f
            else:
                miss += 1
            if miss > 9:
                break
            if f < 1e-10:
                damp = min(damp, 1e-9)
            H = J.T @ J
            g = -J.T @ r
            for _ in range(8):
                dx = sla.spsolve(H + sp.eye(H.shape[0], format="csc") * damp, g)
                dx /= max(1, np.max(abs(dx)) / 0.25)
                y = x.copy()
                y[self.free] += dx.reshape(-1, 3)
                v = self.cost(y, eps, weight, False)
                if v < f:
                    pred = J @ dx
                    ratio = (v - f) / (pred @ (2 * r + pred))
                    damp = max(
                        1.0e-11,
                        damp * (0.45 if ratio > 0.75 else 1.8 if ratio < 0.2 else 1),
                    )
                    x = y
                    break
                damp *= 4
            else:
                break
        return x, self.cost(x, eps, weight, False)


class Space(Model):
    # Soft repulsion between nearby representatives in the index-zero cell.
    # This is only a starting heuristic and is removed before exact replay.
    def prepare(self, v, add):
        nbr = set(add) | self.adj[v]
        pairs = sorted(
            set(
                (min(i, j), max(i, j))
                for i in nbr
                for k in self.adj[i]
                for j in self.adj[k]
                if i != j
            )
        )
        self.pairs = np.array(pairs)
        self.pad = 0.02
        self.pwt = 0.4

    def cost(self, x, eps, weight, jac=True):
        out = super().cost(x, eps, weight, jac)
        if not self.pad:
            return out
        i, j = self.pairs.T
        ds = x[i] - x[j]
        r = np.sqrt(np.sum(ds**2, axis=1))
        k = np.where(r < self.pad)[0]
        if not len(k):
            return out
        res = (r[k] - self.pad) * self.pwt
        if not jac:
            return out + res @ res
        a, J = out
        v = (self.pwt / np.maximum(r[k], 1.0e-12))[:, None] * ds[k]
        columns = self.idx[self.pairs[k]].ravel()
        grad = np.stack([v, -v], 1).reshape(-1, 3)
        mask = columns >= 0
        B = sp.coo_matrix(
            (
                grad[mask].ravel(),
                (
                    np.repeat(np.repeat(np.arange(len(k)), 2)[mask], 3),
                    (3 * columns[mask, None] + np.arange(3)).ravel(),
                ),
            ),
            shape=(len(res), 3 * len(self.free)),
        )
        return np.r_[a, res], sp.vstack([J, B], format="csr")


def seeds(sel, x, v, rng, limit=180):
    m = Model(set(sel) | {v})
    add = sorted(set(m.all) - set(ids(sel)))
    m.use(add)
    pool = []
    for i in range(limit):
        init(x, add, {add[-1]: 1 if i % 2 == 0 else -1}, rng)
        if i % 4 > 1:
            x[add[-1]] += rng.normal(size=3) * rng.uniform(0.01, 0.26)
        f = m.cost(x, 0.002, 0.75, False)
        pool.append((f, x.copy()))
    pool.sort(key=lambda t: t[0])
    seen = []
    for f, y in pool:
        if any(np.linalg.norm(y[add] - h[add]) < 0.13 for h in seen):
            continue
        seen.append(y)
        yield add, y


def spaced(data, v, rng, n):
    x = targets(data)
    sel = data["extra"]
    m = Space(set(sel) | {v})
    for t, (add, y) in enumerate(seeds(sel, x.copy(), v, rng, 160)):
        if t >= n:
            break
        m.prepare(v, add)
        m.use(m.all[1:])
        m.pad = rng.choice([0.015, 0.04, 0.09, 0.18])
        m.pwt = rng.choice([0.3, 0.8, 1.5])
        a, g = m.fit(
            y, eps=0.001, damp=0.008, steps=48, weight=rng.choice([0.55, 1.0, 1.8])
        )
        for i in range(2):
            if g > 0.06:
                break
            m.pad = 0 if i else 0.005
            a, g = m.fit(a, eps=[0.0004, 0.00006][i], damp=0.00015, steps=43)
        print("space", v, t, "%.3g" % g, flush=True)
        if g < 1.0e-18:
            candidate = replay(a, m.selected)
            if candidate is not None:
                return candidate


def link(m, v, add):
    """Return both paths between the endpoints of the missing sector."""
    adj = {}
    for f in m.ff:
        for a, b in f:
            if a == v:
                p, q = [(i, j - b) for i, j in f if i != v]
                adj.setdefault(p, []).append(q)
                adj.setdefault(q, []).append(p)
    assert len(adj) == 7
    start = next(a for a in adj if a[0] not in add and any(b[0] in add for b in adj[a]))
    L = [start, next(b for b in adj[start] if b[0] in add)]
    while len(L) < 7:
        L.append(next(b for b in adj[L[-1]] if b != L[-2]))
    assert sorted(a for a, b in L[1 : 1 + len(add)]) == add
    return L[: 2 + len(add)], L[:1] + L[1 + len(add) :][::-1]


def middle(u, v, sign, rng):
    p = u + v
    c = np.linalg.norm(p)
    if c < 1e-8:
        return
    w = np.cross(u, v)
    if np.linalg.norm(w) < 1.0e-9:
        w = np.cross(u, rng.normal(size=3))
    w /= np.linalg.norm(w)
    t = min(0.999, 1 / c)
    return p * (t / c) + sign * w * np.sqrt(1 - t * t)


def overlay(r, new, rng):
    """Copy either end of the old path and bridge with two or three steps.

    These coincident spokes are deliberately perturbed before fitting.
    """
    size = len(new) - 1
    for k in [2, 3]:
        for i in range(size - k + 1):
            j = size - k - i
            if max(i, j) >= len(r):
                continue
            a, b = r[i], r[-1 - j]
            for it in range(2 if k == 2 else 24):
                out = list(r[: i + 1])
                u = a
                if k == 3:
                    z = np.cross(a, rng.normal(size=3))
                    u = 0.5 * a + np.sqrt(0.75) * z / np.linalg.norm(z)
                    out.append(u)
                s = middle(u, b, 1 if it % 2 == 0 else -1, rng)
                if s is None:
                    continue
                out.append(s)
                out.extend(r[-1 - j :])
                yield np.array(out[1:-1])


def folded(dat, v, rng, tries):
    x = targets(dat)
    m = Model(set(dat["extra"]) | {v})
    add = sorted(set(m.all) - set(ids(dat["extra"])))
    m.use(add)
    new, old = link(m, v, add)
    r = [at(x, l) - x[v] for l in old]
    pool = []
    for a in overlay(r, new, rng):
        for i, (j, t) in enumerate(new[1:-1]):
            x[j] = R(-t) @ (x[v] + a[i] - [0, 0, t * height])
        x[add] += rng.normal(size=(len(add), 3)) * 0.001
        f = m.cost(x, 0.001, 0.8, False)
        pool.append((f, x[add].copy()))
    pool.sort(key=lambda p: p[0])
    m.use(m.all[1:])
    seen = []
    for f, a in pool:
        if any(np.linalg.norm(a - b) < 0.18 for b in seen):
            continue
        seen.append(a)
        x[add] = a + rng.normal(size=a.shape) * rng.choice([0.003, 0.01, 0.03])
        y, g = m.fit(
            x, eps=0.0012, damp=0.008, steps=36, weight=rng.choice([0.5, 1.0, 1.6])
        )
        if 1.0e-18 < g < 0.03:
            y, g = m.fit(y, eps=0.00012, damp=0.0002, steps=39)
        if 1.0e-18 < g < 0.000001:
            y, g = m.fit(y, eps=0.00003, damp=0.00002, steps=24)
        print("fold", v, len(seen), "%.2g" % f, "%.2g" % g, flush=True)
        if g < 1e-18:
            result = replay(y, m.selected)
            if result is not None:
                return result
        if len(seen) >= tries:
            break


def merge(root, left, right):
    """Superpose displacements from a common strip and correct jointly."""
    original, first, second = [set(data["extra"]) for data in (root, left, right)]
    if first & second != original:
        raise ValueError("the source must be exactly the common list of completed fans")
    x, y, z = map(targets, (root, left, right))
    m = Model(first | second)
    m.use(m.all[1:])
    w = np.where(np.isnan(y), z, y)
    k = ids(original)
    w[k] += z[k] - x[k]
    for eps in [0.00025, 0.00006, 0.000015]:
        w, f = m.fit(w, eps=eps, damp=0.0002, steps=60)
        print("merge", eps, f, len(m.selected))
        if f < 1.0e-17:
            candidate = replay(w, m.selected)
            if candidate is not None:
                return candidate


def read(path):
    data = json.loads(path.read_text())
    checked(data)
    return data


def main():
    global lib
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("library", type=Path)
    ap.add_argument("source", type=Path)
    ap.add_argument("output", type=Path)
    ap.add_argument("centers", nargs="*", type=int)
    ap.add_argument("--merge", type=Path, nargs=2, metavar=("LEFT", "RIGHT"))
    ap.add_argument(
        "--fold", action="store_true", help="start near the old path in the link"
    )
    ap.add_argument("--seed", type=int, default=885)
    ap.add_argument("--attempts", type=int, default=4)
    args = ap.parse_args()
    if args.output.exists():
        ap.error("choose a new output file")
    if bool(args.merge) == bool(args.centers):
        ap.error("choose centers or --merge")
    if args.merge and args.fold:
        ap.error("use --fold with centers")
    if args.attempts < 1:
        ap.error("attempts must be positive")
    if not set(args.centers) <= boundary.keys():
        ap.error("unknown center")
    lib = load_library(args.library)
    root = read(args.source)
    if args.merge:
        data = merge(root, *map(read, args.merge))
    else:
        rng = np.random.default_rng(args.seed)
        data = root
        for v in args.centers:
            if v in data["extra"]:
                continue
            search = folded if args.fold else spaced
            win = search(data, v, rng, args.attempts)
            if win is not None:
                data = win
                print("passed exact check", v, len(data["extra"]))
    if data is None or data is root:
        print("No new witness")
        return
    save(data, args.output)
    print("wrote", args.output, len(data["extra"]), "fans")


if __name__ == "__main__":
    main()
