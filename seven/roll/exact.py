# A proof, in whole numbers, that a sheet or patch exists with every edge exactly 1 and nothing crossing: python3 -I exact.py FILE.bin...
# The proof is Codex's (../lab/patch_exact.py, THREE.md on claude/seven-three-codex): Newton steps with 100 digits and a bound on a right inverse give an exact
# solution within 1e-30 of the improved numbers, and a separating plane is found for every pair of triangles whose boxes meet. That file wants every flap of the eighth layer
# to be there; here any set of corners is allowed, so only its count of faces is replaced: the triangles are those of disk(n) whose corners are all present.
import os, sys
from collections import Counter
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))
from disk import disk
from patch_exact import certify_lengths, certify_pairs, check

for path in sys.argv[1:]:
    n = int(np.fromfile(path, np.int32, 1)[0]); x = np.fromfile(path, np.float64, offset=8).reshape(-1, 3); V, T = disk(n)[:2]; check(len(x) == V, "wrong number of corners")
    on = np.isfinite(x).all(1); ids = np.nonzero(on)[0]; new = {int(v): i for i, v in enumerate(ids)}; tris = [tuple(new[int(v)] for v in t) for t in T if on[list(t)].all()]
    full = Counter(int(v) for t in T if on[list(t)].all() for v in t); layers = 0; C = [disk(k)[0] for k in range(1, n + 1)]     # corners up to ring k
    while layers < n and all(full[v] == 7 for v in range(C[layers - 1] if layers else 1)): layers += 1
    prev = [set() for _ in ids]
    for t in tris:
        for i in t: prev[i].update(j for j in t if j < i)
    check(all(1 <= len(a) <= 3 for a in prev[1:]), "a corner with no or more than three earlier neighbours")
    edges = sum(map(len, prev)); check(len(ids) - edges + len(tris) == 1, "Euler number is not 1")
    rim = range(C[n - 3] if n > 2 else 1, C[n - 2]) if n > 2 else range(1, C[0]); print(f"{path}: {len(ids)} corners, {edges} edges, {len(tris)} triangles; {layers} full layers; on ring {n - 1}, {sum(full[v] < 7 for v in rim)} of {len(rim)} corners unfinished")
    points = certify_lengths([tuple(map(float, x[v])) for v in ids], [sorted(a) for a in prev]); certify_pairs(points, tris)
