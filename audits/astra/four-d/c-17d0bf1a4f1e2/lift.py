"""Extend Astra's independent P22 slot maps. Only the polynomial proposal uses carry.make."""

import sys
import json
from math import isqrt
from pathlib import Path
from itertools import combinations

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-50b1e0f9ea2a8"))
from covers import build, adj, B, norm, cross, sub, work, pack, load
from motions import read, check, induced, rings, predictor, z
from errors import audit

stages = (341, 362, 367, 368)


def done(m):
    return {i for i in rings[5] if adj[i] <= m.keys()}


def setup():
    maps, Y, Z, N, plan = build(False)
    m = maps[341]
    history = [m]
    changing = {i for i in range(len(Y[0])) if len({tuple(y[i]) for y in Y}) > 1}
    depth = dict.fromkeys(range(85), 0)
    for i, b in plan:
        depth[i] = max(depth[j] for j in b) + 1
    for n in stages[1:]:
        doc = read("blocks" + str(n))
        labels = [i for i, _ in doc["order"]]
        assert min(labels) >= 232 and len(set(labels)) == len(labels)
        m = {i: j for i, j in m.items() if i not in labels}
        for (i, prior), pts in zip(doc["order"], zip(*doc["marks"], strict=True), strict=True):
            assert len(prior) == len(set(prior)) and set(prior) == adj[i] & m.keys()
            b = [m[v] for v in prior]
            j = len(Y[0])
            m[i] = j
            plan.append((j, b))
            depth[j] = max(depth[v] for v in b) + 1
            for p, y in zip(pts, Y, strict=True):
                assert len(p) == 3 and all(type(t) is int and abs(t) < 7 * B for t in p)
                y.append(p)
            for t, w in zip(
                Z, [(-1, 9, 9, -1), (1, -27, 27, -1), (9, -9, -9, 9), (-9, 27, -27, 9)]
            ):
                t.append([sum(a * x for a, x in zip(w, c)) for c in zip(*pts)])
            N[j] = []
            if len(b) == 2:
                u = cross(*(sub(Z[0][j], Z[0][k]) for k in b))
                N[j] = [tuple(x * B // isqrt(norm(u)) for x in u)]
            for y in Y:
                check(y[j], [y[k] for k in b], N[j])
            if changing.intersection(b):
                assert min(norm(sub(p, q)) for p, q in combinations(pts, 2)) * 10**16 > B**2
                changing.add(j)
            else:
                assert all(p == pts[0] for p in pts)
        assert m.keys() >= history[-1].keys() and done(m) > done(history[-1]) and len(done(m)) == n
        assert len(set(m.values())) == len(m) and max(depth.values()) == 13
        print(
            n,
            "physical sites, slots, triangles, changing",
            len(m),
            len(Y[0]),
            len(induced(m)),
            len(changing & set(m.values())),
        )
        history.append(m)
    return history, Y, Z, N, plan


def paths():
    return [load(work, k) for k in range(1, 10)]


if __name__ == "__main__":
    history, Y, Z, N, plan = setup()
    generate = "generate" in sys.argv
    if generate:
        work.mkdir(parents=True, exist_ok=True)
        sys.modules.pop("geometry", None)
        sys.path.insert(0, str(pack / "papers/p22"))
        from carry import make
    assert len(z["paths"]) == 9
    for k, path in enumerate(z["paths"], 1):
        if generate:
            P, _, _ = predictor(path)
            C = make(P, Z, plan, N)
            (work / f"{k}.json").write_text(json.dumps(C))
        else:
            C = load(work, k)
        print("path", k, *audit(k, C, Y, Z, N, plan, True), flush=True)
