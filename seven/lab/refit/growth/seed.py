"""Generate alternative seven-ray fans at a one-face gap. Exploratory only."""

import argparse
import numpy as np
from growth import here
from stages import surface


def norm(x):
    return np.linalg.norm(x, axis=-1)


def dot(a, b):
    return np.sum(a * b, axis=-1)


def normalize(x):
    return x / np.maximum(1.0e-12, norm(x))[..., None]


def samples(data, i, rng, n=7500):
    """Return stable IDs and (three proposed rays, central direction, cost)."""
    x, t, u, links = data
    if i not in links or len(links[i]) != 7:
        raise ValueError(f"{i} needs a six-face open fan")
    f = links[i]
    # Begin with a terminal tip and continue in oriented cyclic order.
    if (t == f[0]).sum() != 1:
        f = f[-1:] + f[:-1]
    assert (t == f[0]).sum() == 1
    fi = np.array(f)
    Y = x[fi] - x[i]
    axis = normalize(u[i])
    V = normalize(u[fi])

    def turn(a, b, theta):
        h = a - b * 0.5
        return b * 0.5 + np.outer(np.cos(theta), h) + np.outer(np.sin(theta), np.cross(b, h))

    # Rotate rays 1 and 6 about rays 2 and 5. The four central rays stay fixed.
    th = rng.uniform(-3.14, 3.14, (n, 2)) * rng.choice([0.12, 0.33, 0.63, 1.0], (n, 1))
    th[::4, 0] = 0.0
    th[1::4, 1] = 0.0
    a = turn(Y[1], Y[2], th[:, 0])
    b = turn(Y[-1], Y[-2], th[:, 1])
    c = dot(a, b)
    sel = (c > -0.4999999) & (c < 0.99999)
    a = a[sel]
    b = b[sel]
    c = c[sel]
    # Intersect the three unit spheres and keep both branches.
    m = (a + b) / ((2 * (1 + c))[:, None])
    w = np.cross(a, b) * np.sqrt((1 + 2 * c) / (2 * (1 + c) * (1 - c * c)))[:, None]
    q = np.tile(Y, (2 * len(m), 1, 1))
    q[:, 0] = np.vstack([m + w, m - w])
    q[:, 1] = np.vstack([a, a])
    q[:, -1] = np.vstack([b, b])
    near = np.minimum(norm(q - np.roll(q, 2, axis=1)), norm(q - np.roll(q, 3, axis=1))).min(1)
    q = q[near > 0.007]
    if not len(q):
        return fi, []
    N = normalize(np.cross(q, np.roll(q, -1, axis=1)))
    # cone of directions projecting all successive turns positively
    H = np.zeros_like(q[:, 0])
    score = np.zeros(len(q))

    def take(d):
        margin = (N * d[:, None]).sum(-1).min(1)
        w = np.maximum(margin, 0) ** 0.24 * (1.02 + np.maximum(-0.84, d @ axis) * 0.72)
        good = w > score
        score[good] = w[good]
        H[good] = d[good]

    take(np.tile(axis, (len(q), 1)))
    ss = np.zeros_like(H)
    for j in range(7):
        for k in range(j):
            d = normalize(np.cross(N[:, j], N[:, k]))
            z = (N * d[:, None]).sum(-1)
            ss += (
                d
                * ((z.min(1) > -1.0e-9).astype(float) - (z.max(1) < 1.0e-9).astype(float))[:, None]
            )
    take(normalize(ss))
    for a in [0.1, 0.35, 0.65, 0.9]:
        take(normalize(ss * (1 - a) + a * axis))
    # Discard extra windings of the projected rays.
    z = (np.cross(q[:, [0]], q) * H[:, None]).sum(-1)
    sel = (score > 0) & (~((z[:, 1:-1] < 0) & (z[:, 2:] > 0)).any(1))
    q = q[sel]
    H = H[sel]
    N = N[sel]
    score = score[sel]
    prices = (
        norm(q - Y) @ np.array([0.4, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0])
        + 0.4 * norm(H - axis)
        - 0.17 * score
    )
    if len(q) == 0:
        return fi, []
    # bias against flipped faces on the neighboring stars
    pen = np.maximum(-(N * V).sum(-1), 0) + np.maximum(-(N * np.roll(V, -1, axis=0)).sum(-1), 0)
    prices += 0.23 * pen.sum(1)
    # Keep diverse starts in increasing order of the heuristic cost.
    out = []
    for j in np.argsort(prices):
        a = q[j, [0, 1, 6]]
        if any(np.max(norm(a - v)) < 0.105 for v, d, p in out):
            continue
        out.append((a, H[j], prices[j]))
        if len(out) == 52:
            break
    return fi, out


def read(folder):
    with np.load(folder / "candidate.npz") as data:
        x, t, u = (data[k] for k in ("x", "t", "u"))
    ids = np.unique(t)
    fans = surface(len(ids), np.searchsorted(ids, t).tolist(), True)[0]
    return x, t, u, {int(v): ids[f].tolist() for v, f in zip(ids, fans)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sites", type=int, nargs="*", default=[323, 346, 447])
    parser.add_argument("--latest", action="store_true", help="start from the new fit")
    parser.add_argument("--samples", type=int, default=7500)
    parser.add_argument("--save", type=str, help="write all starts to a NumPy archive")
    args = parser.parse_args()
    data = read(here if args.latest else here.parent)
    output = {}
    for i in args.sites:
        ids, starts = samples(data, i, np.random.default_rng(i), args.samples)
        print("Site", i, "starts", len(starts), "moved rays", ids[[0, 1, 6]].tolist())
        if not starts:
            continue
        rays = np.tile(data[0][ids] - data[0][i], (len(starts), 1, 1))
        rays[:, [0, 1, 6]] = [s[0] for s in starts]
        axes = np.array([s[1] for s in starts])
        check_fans(rays, axes)
        output[f"ids_{i}"] = ids
        output[f"rays_{i}"] = rays
        output[f"axes_{i}"] = axes
        output[f"costs_{i}"] = np.array([s[2] for s in starts])
    if args.save:
        np.savez(args.save, **output)


def check_fans(rays, axes):
    """Numerically screen the local starts, including the turn of the last ray."""
    following = np.roll(rays, -1, axis=1)
    assert np.max(abs(norm(rays) - 1)) < 1.0e-9
    assert np.max(abs(norm(rays - following) - 1)) < 1.0e-9
    axis = axes[:, None]
    projected = rays - dot(rays, axis)[..., None] * axis
    next_ray = np.roll(projected, -1, axis=1)
    turn = np.arctan2(dot(np.cross(projected, next_ray), axis), dot(projected, next_ray))
    assert turn.min() > 0 and np.max(abs(turn.sum(1) - 2 * np.pi)) < 1.0e-9


if __name__ == "__main__":
    main()
