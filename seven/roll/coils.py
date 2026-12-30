# How common are locking coils in rolled sheets?  python3 -I coils.py SHEET.bin...
# A coil is a zigzag strip of triangles v0v1v2, v1v2v3, ... whose folds all go the same way, each by more than a limit:
# six triangles beyond arccos(1/sqrt 3) = 54.74 degrees from flat, or four beyond 90. sleepy-pascal's note
# seven/lab/forever/screw/searches/08/winding.md (branch claude/sleepy-pascal-x7zwpx) argues that such a strip leaves no room, to first
# order, for a second layer over its middle, and asks if size is why they turn up in the larger sheets only.
import os, sys, math
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))
from disk import disk
KINDS = ((4, 90.), (6, math.degrees(math.acos(1 / math.sqrt(3))))); cache = {}

def strips(n, faces):                                                    # every zigzag strip of so many triangles in the disk of n layers, once
    if (n, faces) in cache: return cache[n, faces]
    T = disk(n)[1]; on = {}; S = []
    for t in T:
        for i in range(3): on.setdefault(frozenset((t[i], t[(i + 1) % 3])), []).append(t[(i + 2) % 3])
    for t in T:
        for i in range(3):
            for s in ([t[i], t[(i + 1) % 3], t[(i + 2) % 3]], [t[i], t[(i + 2) % 3], t[(i + 1) % 3]]):
                while len(s) < faces + 2:
                    o = [w for w in on[frozenset(s[-2:])] if w != s[-3]]
                    if not o: break
                    s.append(o[0])
                if len(s) == faces + 2 and tuple(s) < tuple(s[::-1]): S.append(s)
    cache[n, faces] = np.array(S); return cache[n, faces]

def coils(x, n, faces, limit):
    S = strips(n, faces); N = []
    for k in range(faces):                                               # normals all on one side of the strip: it turns the other way at every step
        m = np.cross(x[S[:, k + 1]] - x[S[:, k]], x[S[:, k + 2]] - x[S[:, k]]) * (-1) ** k; N.append(m / np.linalg.norm(m, axis=1)[:, None])
    fold = np.stack([np.degrees(np.arccos(np.clip((N[k] * N[k + 1]).sum(1), -1, 1))) * np.sign((N[k] * (x[S[:, k + 3]] - x[S[:, k + 1]])).sum(1)) for k in range(faces - 1)])
    return len(S), int(((fold > limit).all(0) | (fold < -limit).all(0)).sum())

if __name__ == '__main__':
    R = {}
    for p in sys.argv[1:]:
        n = int(np.fromfile(p, dtype=np.int32, count=1)[0]); x = np.fromfile(p, dtype=np.float64, offset=8).reshape(-1, 3)
        R.setdefault(n, []).append([coils(x, n, *k) for k in KINDS])
    for n in sorted(R):
        out = []
        for j, (faces, limit) in enumerate(KINDS):
            c = np.array([r[j][1] for r in R[n]]); m = R[n][0][j][0]
            out.append(f'{faces} in a row beyond {limit:.2f}: {c.mean():.2f} a sheet of {m} strips ({c.mean() / m:.2e}; least {c.min()}, most {c.max()}; none in {int((c == 0).sum())} sheets)')
        print(f'{n} layers, {len(R[n])} sheets | ' + ' | '.join(out))
