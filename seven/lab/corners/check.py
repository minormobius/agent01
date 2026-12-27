"""Install five patches on Codex's 375-star sheet and certify 382 stars on all nine paths.

    python seven/lab/corners/check.py [folder of Codex's fanlimit code]

The exact work is Codex's own: append_rows checks the marks, verify bounds the
path error, check_tubes proves the clearance. The last lines are a separate
floating-point look at the same paths, sharing none of that code.
"""

import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

here = Path(__file__).resolve().parent
code = Path(sys.argv[1] if len(sys.argv) > 1 else here.parent / "refit/fanlimit").resolve()
if not (code / "double_pass.py").exists():
    sys.exit("Needs seven/lab/refit/fanlimit from branch claude/seven-frame-refit.")
sys.path.insert(0, str(code))
os.chdir(code)

import double_pass
import mix
import numpy as np
from ripple import (
    R,
    append_rows,
    check_tubes,
    links,
    make,
    polynomial,
    read,
    triangles,
    verify,
)

ROWS = [
    ("r657.json", {247, 403}, {1067, 1068}, 23),
    ("r561.json", {561, 562}, {1481, 1483}, 23),
    ("r534.json", {534}, {1410}, 19),
    ("r295.json", {295}, {1272}, 19),
    ("r535.json", {535}, {1412}, 20),
]


def lift(args):
    """mix.lift with a wider limit. check_tubes pads every point by 2e-5, so a
    path correction below 1e-5 is safely covered. R535 needs 4.5e-6."""
    nine, row, Y, Z, plan, normals, active = args
    p = polynomial(nine, row, (set(range(85)) & active) | set(row["moves"]))
    c = make(p, Z, plan, normals)
    error = verify(c, Y, Z, normals, plan, speed_limit=70, error_limit=10**13, edge_bounds=True)
    print("Path error in units of 1e-18", error, flush=True)
    return c


def look(paths, index, T):
    """Edges against faces, sampled. Counts piercings and the worst edge length."""
    C = np.array([[[[float(x) / R for x in a] for a in q] for q in p] for p in paths])
    T = np.array(T)
    E = np.array(sorted({tuple(sorted((t[i], t[j]))) for t in T for i, j in ((0, 1), (0, 2), (1, 2))}))
    hits, worst, times = 0, 0.0, np.linspace(-1, 1, 17)
    for c in C:
        for x in times:
            P = c @ np.polynomial.chebyshev.chebvander([x], 31)[0]
            worst = max(worst, abs(np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1) - 1).max())
            mid, cen = P[E].mean(1), P[T].mean(1)
            for s in range(0, len(E), 400):
                i, j = np.nonzero(((mid[s : s + 400, None] - cen[None]) ** 2).sum(-1) < 1.17)
                e, t = E[s + i], T[j]
                k = ~(e[:, :, None] == t[:, None, :]).any((1, 2))
                e, t = e[k], t[k]
                p, q, a, b, d = (P[v] for v in (e[:, 0], e[:, 1], t[:, 0], t[:, 1], t[:, 2]))
                n = np.cross(b - a, d - a)
                u, v = ((p - a) * n).sum(1), ((q - a) * n).sum(1)
                z = u * v < 0
                y = p[z] + (u[z] / (u[z] - v[z]))[:, None] * (q - p)[z]
                a, b, d, n = a[z], b[z], d[z], n[z]
                inside = np.ones(len(y), bool)
                for f, g in ((a, b), (b, d), (d, a)):
                    inside &= (np.cross(g - f, y - f) * n).sum(1) > 0
                hits += int(inside.sum())
    print(f"Separate look at {len(times)} times on {len(C)} paths: {hits} piercings, worst edge error {worst:.0e}")
    assert hits == 0 and worst < 1e-6


def main():
    Y, Z, plan, normals, _, active, index, *_ = double_pass.build()
    for name, gained, tips, count in ROWS:
        data = json.loads((here / name).read_text())
        base = index
        Y, Z, plan, normals, active, index, depth = append_rows(
            Y, plan, active, base, data, distance_scale=10**16
        )
        assert mix.complete(index) == mix.complete(base) | gained and depth == 13
        assert index.keys() - base.keys() == tips
        moved = {v for v, _ in data["order"]} & base.keys()
        assert len(moved) == count and min(moved) >= 232
    after = mix.complete(index)
    T = [[index[v] for v in t] for t in triangles if set(t) <= index.keys()]
    assert len(after) == 382 and len(T) == 2234 and len(index) == 1622
    nine = read("nine")
    with ProcessPoolExecutor(max_workers=3) as pool:
        paths = list(
            pool.map(lift, [(nine, r, Y, Z, plan, normals, active) for r in nine["paths"]])
        )
    assert len(paths) == 9
    check_tubes(paths, T, radius_limit=R // 100, individual=True)
    print("R247, R403, R561, R562, R534, R295 and R535 closed.", len(after), "stars,", len(index), "vertices,", len(T), "faces.")
    print("Still open:", sorted(set(range(232, 617)) - after))
    look(paths, index, T)


if __name__ == "__main__":
    main()
