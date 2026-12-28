"""Replay saved two-turn scores using the pay directory at caa408db.

python3 -B capped_corner.py /path/to/seven/lab/forever/pay
Optional --rounds N tries N further generations from the stored vectors.
"""

import argparse
import json
import sys
from pathlib import Path

import numpy as np


def score(owner, X):
    # Keep the upstream edge terms, indexing and admissibility checks.
    raw, rows, b, speed = owner.local(X)
    P, _, _, _ = owner.full(X)
    mask = (raw < 1000) & (b[:, :, 3:] >= 0).all((1, 2))
    for i in range(3):
        rays = P[:, owner.ST[i]] - P[:, i : i + 1]
        mask &= (np.cross(rays, np.roll(rays, -1, 1))[:, :, 2] >= -1e-7).all(1)
    # Compute in units of the target spine weight using actual donor turns.
    total = b[:, :, :3].copy()
    check = total.copy()
    for v, contacts in owner.PAY.items():
        for i, offset in contacts:
            for turn in (0, 1):
                src = (turn - offset) % 2
                ratio = (speed[:, src, v] / speed[:, turn, i]) ** 0.25
                credit = b[:, src, v] / len(contacts)
                check[:, turn, i] += ratio * credit
                total[:, turn, i] += np.minimum(1, ratio) * credit
    assert np.allclose(check[mask], rows[mask], atol=1e-9, rtol=1e-10)
    return np.where(mask, total.min((1, 2)), np.inf), b[:, :, 3:].min((1, 2)), raw


def residuals(owner, X):
    # Check the stored examples with actual turn indices on shared edges.
    P, Q, u, ok = owner.full(X)
    assert ok.all() and np.isfinite(u).all() and u.min() > 0
    T = owner.TA
    normals = (
        np.cross(P[:, T[:, 1]] - P[:, T[:, 0]], P[:, T[:, 2]] - P[:, T[:, 0]]) / owner.H
    )
    support = min(
        ((normals[:, None] * Q[:, :, T[:, j]]).sum(3) / u[:, :, T[:, j]]).min()
        for j in range(3)
    )
    err = 0.0
    edges = [(i, j, k) for (i, j), k in owner.d.items()]
    edges.extend((i, j, k) for i, pair in enumerate(owner.ZIG) for j, k in pair)
    for i, j, k in edges:
        edge = P[:, j] - P[:, i]
        assert abs(np.linalg.norm(edge, axis=1) - 1).max() < 1e-11
        change = np.roll(Q[:, :, j], -k, axis=1) - Q[:, :, i]
        norm = u[:, :, i] + np.roll(u[:, :, j], -k, axis=1)
        err = max(err, (np.abs((edge[:, None] * change).sum(2)) / norm).max())
    assert err < 1e-11 and support >= -1e-6
    assert (P[:, 3:9, 2] * P[:, 3:4, 2] > 0).all()
    print(
        f"Maximum normalized edge residual {err:.4g}, minimum normal product {support:.4g}."
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("pay", type=Path)
    p.add_argument("--rounds", type=int, default=0)
    p.add_argument("--seed", type=int, default=606)
    p.add_argument("--save", type=Path)
    args = p.parse_args()
    sys.path.insert(0, str(args.pay.resolve()))
    sys.argv = ["local.py", "1", "0", "2", "1"]
    import local as owner

    tests = json.loads(Path(__file__).with_name("capped_corner.json").read_text())
    pts = np.array([a["point"] for a in tests])
    residuals(owner, pts)
    y, minb, raw = score(owner, pts)
    for k, a in enumerate(tests):
        assert abs(y[k] - a["score"]) < 1e-8
        print(
            a["run"],
            f"conservative {y[k]:.8f} raw {raw[k]:.8f} smallest donor {minb[k]:.8f}",
            flush=True,
        )
    # Start each refinement from the same three original points.
    pts = pts[:3]
    if not args.rounds:
        return
    rng = np.random.default_rng(args.seed)
    n = 18
    X = pts[np.arange(n) % len(pts)].copy()
    y = score(owner, X)[0]
    m = 48
    for j in range(args.rounds):
        z = np.repeat(X, m, axis=0)
        gate = rng.random(z.shape) < rng.choice([0.02, 0.07, 0.18], (len(z), 1))
        gate[:, -owner.nr :] = False
        scale = 0.3 * np.exp(-3 * j / args.rounds + rng.uniform(-6, 1, (len(z), 1)))
        z += gate * scale * rng.standard_normal(z.shape)
        cand = score(owner, z)[0].reshape(n, m)
        best = cand.argmin(1)
        keep = cand.min(1) < y
        y[keep] = cand.min(1)[keep]
        X[keep] = z[(m * np.arange(n) + best)[keep]]
        if (j + 1) % 50 == 0 or j + 1 == args.rounds:
            print(j + 1, f"best {y.min():.10f}", flush=True)
            if args.save:
                args.save.write_text(
                    json.dumps(
                        {
                            "run": f"refine-{args.seed}-{j + 1}",
                            "point": X[y.argmin()].tolist(),
                            "score": float(y.min()),
                        }
                    )
                    + "\n"
                )


if __name__ == "__main__":
    main()
