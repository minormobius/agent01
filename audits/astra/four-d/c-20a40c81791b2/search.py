"""Find new supports and strict velocities directly from the two frames.
Optional floating point step. Only verify.py decides whether a witness passes.
"""

import json
import sys
from pathlib import Path

import numpy as np
from scipy.optimize import linprog


def strict(A):
    # Maximize the common slack with every variable in [-1,1].
    M = np.column_stack((-A, np.ones(len(A))))
    result = linprog(
        [0.0] * A.shape[1] + [-1.0],
        A_ub=M,
        b_ub=np.zeros(len(A)),
        bounds=(-1, 1),
        method="highs-ds",
    )
    assert result.success
    if result.x[-1] < 1e-8:
        return None
    for scale in [8192, 65536, 10**6]:
        motion = np.rint(result.x[:-1] * scale).astype(int)
        if min(A @ motion) > 1e-5:
            return motion.tolist()
    raise ArithmeticError("No integer motion found")


def circuit(A, codes, random):
    # Expose a random extreme point of the convex combinations giving zero.
    # Prefer a support that leaves generous strict determinant margins.
    k = A.shape[1] + 1
    E = np.vstack((A.T, np.ones(len(A))))
    target = [0.0] * (k - 1) + [1.0]
    best = 0
    answer = None
    for _ in range(32):
        sol = linprog(random.standard_normal(len(A)), A_eq=E, b_eq=target, method="highs-ds")
        assert sol.success
        subset = np.flatnonzero(sol.x > 1e-9)
        if len(subset) != k:
            continue
        margin = min(abs(np.linalg.det(np.delete(A[subset], i, axis=0))) for i in range(k))
        if margin > best:
            best = margin
            answer = [int(codes[i]) for i in subset]
        if best > 0.0001:
            break
    assert answer is not None
    return answer


def bound_supports(A, codes):
    # Seek six generators for each half-space normal h. The exact test
    # requires a nonsingular basis and STRICTLY positive Cramer coefficients.
    result = []
    intervals = [(-8, -5), (-4, 0), (-8, -4), (90, 100), (-60, -55)]
    for j, (lo, hi) in enumerate(intervals):
        for sign, n in ((1, lo), (-1, hi)):
            h = np.zeros(6)
            h[j] = sign
            h[5] = -sign * n / 100
            sol = linprog(np.ones(len(A)), A_eq=A.T, b_eq=h, method="highs-ds")
            assert sol.success
            subset = np.flatnonzero(sol.x > 1e-7)
            assert len(subset) == 6
            result.append(codes[subset].tolist())
    return result


def discover(folder, random):
    data = json.loads((folder / "frame.json").read_bytes())
    X = np.array([[x / data["Q"] for x in p] for p in data["X"]])
    F = np.array(data["T"][:2240])
    a, b, c = X[F].transpose(1, 0, 2)
    N = np.cross(b - a, c - a)
    face_centers = np.flatnonzero(np.bincount(F.ravel()) == 7)
    witnesses = {}
    for i in face_centers:
        indices = np.flatnonzero((F == i).any(axis=1))
        if not np.isin(F[indices], face_centers).all():
            continue
        record = {}
        for radius in [2, 3]:
            indices = np.flatnonzero(np.isin(F, F[indices]).any(axis=1))
            norm = np.repeat(N[indices], 3, axis=0)
            arm = X[F[indices].ravel()] - X[i]
            A = np.hstack((np.cross(arm, norm), norm))
            codes = (3 * indices[:, None] + np.arange(3)).ravel()
            v = strict(A)
            if v is not None:
                assert radius == 2
                record["positive"] = v
                # Test the restricted class of pure translations separately.
                u = strict(N[indices])
                if u is not None:
                    record["translation"] = u
                else:
                    record["no_translation"] = circuit(N[indices], indices, random)
                    record["box"] = bound_supports(A, codes)
            else:
                record["radius"] = radius
                record["support"] = circuit(A, codes, random)
                break
        assert "support" in record
        witnesses[str(i)] = record
    return witnesses


if __name__ == "__main__":
    rng = np.random.default_rng(20261224)
    base = Path(sys.argv[1]) / "lab/refit/bridges/complete"
    found = {name: discover(base / name, rng) for name in ("side_6", "side_6b")}
    for name, rows in found.items():
        print(name, len(rows), {i: w for i, w in rows.items() if "positive" in w}, file=sys.stderr)
    print(json.dumps(found, separators=(",", ":")).replace('},"', '},\n"'))
