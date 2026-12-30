"""Every way a second accordion can run through a K-ring strip.   python3 accordion.py K OUTPREFIX
An accordion is a straight strip of triangles (each new corner is across the last edge) that misses the central corners. Faces on the far side
of it are reversed, its own faces alternate. Writes one sign per face, in the order of strip.build(K)."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[5] / "balanced"))
from strip import build
K = int(sys.argv[1]); B, P = build(K); n = 1 + max(t for f in B for t, _ in f)
edge, star = {}, {t: 0 for t in range(n)}
for i, f in enumerate(B):
    for a in range(3):
        star[f[a][0]] += i > 0
        u, v, w = f[a], f[(a + 1) % 3], f[(a + 2) % 3]
        for x, y in ((u, v), (v, u)):
            edge.setdefault((x[0], y[0], y[1] - x[1]), []).append((w[0], w[1] - x[1], i))
def across(x, y, z):
    "the corner across edge xy from z, and that face"
    r = [(t, s + x[1], i) for t, s, i in edge.get((x[0], y[0], y[1] - x[1]), []) if (t, s + x[1]) != z]
    return r[0] if r else None
closed = {t for t in range(1, n) if star[t] == 7}
found = {}
for i, f in enumerate(B[1:], 1):
    for r in range(3):
        for fl in (0, 1):
            a = [f[r], f[(r + 1) % 3], f[(r + 2) % 3]]
            if fl: a = a[::-1]
            path, faces = list(a), [i]
            while (q := across(path[-2], path[-1], path[-3])) and q[2]: path.append(q[:2]); faces.append(q[2])
            while (q := across(path[0], path[1], path[2])) and q[2]: path.insert(0, q[:2]); faces.insert(0, q[2])
            if any(t == 0 for t, _ in path) or len(set(faces)) < len(faces): continue
            folds = {(x[0], y[0], y[1] - x[1]) for u, v in zip(path[1:-2], path[2:-1]) for x, y in ((u, v), (v, u))}
            sign = {1: 1}; todo = [1]; ok = True
            while todo:
                j = todo.pop()
                for k in range(3):
                    u, v, w = B[j][k], B[j][(k + 1) % 3], B[j][(k + 2) % 3]
                    q = across(u, v, w)
                    if not q or not q[2]: continue
                    s = -sign[j] if (u[0], v[0], v[1] - u[1]) in folds else sign[j]
                    if q[2] not in sign: sign[q[2]] = s; todo.append(q[2])
                    elif sign[q[2]] != s: ok = False
            if not ok: continue
            bad = 0; turned = []
            for t in closed:
                m = sum(sign[j] < 0 for j, g in enumerate(B) if j for u, _ in g if u == t)
                bad += min(m, 7 - m) > 1; turned += [t] * (m == 6)
            key = tuple(sign[j] for j in range(1, len(B)))
            if turned and not bad and -1 in key: found[key] = (turned, [t for t, _ in path])
for c, (k, (turned, path)) in enumerate(sorted(found.items(), key=lambda x: (len(x[1][0]), x[1][1]))):
    open(f"{sys.argv[2]}{c}", "w").write(" ".join(map(str, (0,) + k)) + "\n")
    print(c, "corners", path, "turned stars", turned, "reversed", k.count(-1), "of", len(k))
