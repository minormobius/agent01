"""Replay the displayed four-pose path. Optional NumPy for regeneration."""

import json
import sys

from quartet import evaluate, polynomial, sites
from verify22 import disk, here, norm2, pins, sub

scale = 10**12


def sample(p, edges, fixed):
    import numpy as np

    live = sorted(sites - fixed)
    i, j = np.array([e for e in edges if not set(e) <= fixed]).T

    def project(k):
        raw, den = evaluate(p, k, 60)
        z = np.array(raw, dtype=float) / float(den)
        if k not in (-60, -20, 20, 60):
            # Use the same frozen normal space as the proof.
            a = np.zeros((len(i), 85, 3))
            a[np.arange(len(i)), i] = z[i] - z[j]
            a[np.arange(len(i)), j] = z[j] - z[i]
            mat = a[:, live].reshape(len(i), -1)
            gram = mat @ mat.T
            for _ in range(3):
                residual = (np.sum((z[i] - z[j]) ** 2, axis=1) - 1) / 2
                z[live] -= (mat.T @ np.linalg.solve(gram, residual)).reshape(-1, 3)
        return np.rint(z * scale).astype(int).tolist()

    return [project(k) for k in range(-60, 61)]


def check():
    _, labels, E, T, S = disk()
    fixed = {i for i, x in labels.items() if x in pins}
    ids = [str(labels[i]) if i in labels else "R" + str(i) for i in range(85)]
    p = polynomial(fixed)
    dest = here / "sweep.json"
    meta = {"ids": ids, "T": T, "fixed": sorted(fixed), "active": sorted(S)}
    if "--write" in sys.argv:
        dest.write_text(
            json.dumps({**meta, "P": sample(p, E, fixed)}, separators=(",", ":")) + "\n"
        )
    data = json.loads(dest.read_text())
    frames = data.pop("P")
    assert data == json.loads(json.dumps(meta)) and len(frames) == 121
    for k, z in enumerate(frames):
        assert len(z) == 85 and all(
            len(x) == 3 and all(type(c) is int for c in x) for x in z
        )
        assert all(z[i] == frames[0][i] for i in fixed)
        assert max(abs(norm2(sub(z[i], z[j])) - scale**2) for i, j in E) < 6 * scale
        a, d = evaluate(p, k - 60, 60)
        radius = 2 if k % 40 == 0 else 10**6
        assert all(
            norm2([d * x - scale * y for x, y in zip(v, w, strict=True)])
            < (radius * d) ** 2
            for v, w in zip(z, a, strict=True)
        )
    for i in range(0, 121, 40):
        for j in range(0, i, 40):
            assert {k for k in sites if frames[i][k] != frames[j][k]} == S
    print(
        "121 frames, 7 pins, four visits, 42 selected sites, predictor and unit edges checked"
    )


if __name__ == "__main__":
    check()
