"""Display-only quantization and diagnostics. The byte stream is not part of the proof."""

import json
import sys
from collections import Counter
from pathlib import Path

from advance import boundary, cut, jobs, rebuild, seed_path
from record import unpack


def census(path, data, stats):
    import numpy as np
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import breadth_first_order

    seed = json.loads(seed_path.read_text())
    P = seed["P"]
    T = seed["T"]
    root = P[0]
    degree = Counter(v for f in T for v in f)
    stars = sum(n == 7 for n in degree.values())
    summary = []
    start = cut

    def row(i, n, won, fail, k):
        # A path along the newest ring is a consecutive run of link edges.
        L, R = boundary(T[start:])
        sizes = []
        for u in R.keys() - L.keys():
            steps = 0
            while u in R:
                u = R[u]
                steps += 1
            sizes.append(steps)
        assert sum(sizes) == len(R)
        out = {
            "layer": i,
            "vertices": len(P),
            "faces": len(T),
            "stars": stars,
            "eligible": n,
            "won": won,
            "fail": fail,
            "tips": k,
            "arcs": len(sizes),
            "longest": max(sizes),
            "next": len(L.keys() & R.keys()),
        }
        summary.append(out)
        print(
            i,
            n,
            won,
            len(T),
            stars,
            out["arcs"],
            out["longest"],
            out["next"],
            flush=True,
        )

    def writepts(f, pts):
        rounded = np.rint((np.asarray(pts) - root) * 700)
        assert np.abs(rounded).max() < 32767
        f.write(rounded.astype("<i2").tobytes())

    with data.open("wb") as f:
        f.write(b"FANVIEW1")
        writepts(f, P)
        f.write(np.asarray(T, dtype="<u2").tobytes())
        row(8, 2639, 1813, [], 2639)
        for record in unpack(path):
            tab, _ = jobs(T, start, len(P))
            chosen = record["closed"]
            fs, k, _ = rebuild(tab, chosen, len(P))
            P.extend(record["new"])
            start = len(T) + k
            T.extend(fs)
            stars += len(chosen)
            row(record["layer"], len(tab), len(chosen), record["fail"], k)
            f.write(np.asarray(chosen, dtype="<u4").tobytes())
            writepts(f, record["new"])
    stats.write_text(json.dumps(summary, indent=1) + "\n")
    # Boundary distance: join every unfinished vertex to one temporary source.
    size = len(P)
    t = np.asarray(T, dtype=np.int32)
    fringe = np.flatnonzero(np.bincount(t.ravel()) < 7)
    a = np.concatenate((t.ravel(), fringe))
    b = np.concatenate(
        (np.roll(t, -1, axis=1).ravel(), np.full(len(fringe), size, dtype=np.int32))
    )
    graph = coo_matrix(
        (np.ones(len(a), np.int8), (a, b)), shape=(size + 1, size + 1)
    ).tocsr()
    order, pred = breadth_first_order(graph, size, directed=False)
    dist = np.zeros(size + 1, np.int32)
    for i in order[1:]:
        dist[i] = dist[pred[i]] + 1
    assert len(order) == size + 1
    print("boundary distances", np.bincount(dist[:-1] - 1), flush=True)
    print("centers", np.flatnonzero(dist == max(dist))[:8])
    print("max radius", np.linalg.norm(np.array(P) - root, axis=1).max())


if __name__ == "__main__":
    census(*map(Path, sys.argv[1:]))
