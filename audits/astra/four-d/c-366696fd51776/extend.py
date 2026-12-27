"""Check the installed rows, then certify the extended polynomial proposals."""

from itertools import combinations
from math import isqrt
from pathlib import Path
import json
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-17d0bf1a4f1e2"))
from lift import (
    setup,
    done,
    audit,
    predictor,
    z,
    work,
    pack,
    load,
    adj,
    B,
    cross,
    sub,
    norm,
    read,
    check,
    induced,
)


def extend():
    history, Y, Z, N, plan = setup()
    m = history[-1]
    changing = {i for i in range(len(Y[0])) if len({tuple(y[i]) for y in Y}) > 1}
    depth = dict.fromkeys(range(85), 0)
    for i, b in plan:
        depth[i] = 1 + max(depth[k] for k in b)
    for n, parent, tip in [(369, 326, 1403), (370, 468, 1237), (371, 450, 1190)]:
        if parent != 326 and "waves" not in sys.argv:
            break
        doc = read("r" + str(parent))
        labels = [i for i, _ in doc["order"]]
        assert set(labels) - m.keys() == {tip}
        assert min(labels) >= (617 if parent != 450 else 232) and len(set(labels)) == len(labels)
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
        assert (
            m.keys() >= history[-1].keys()
            and done(m) == done(history[-1]) | {parent}
            and len(done(m)) == n
        )
        assert len(set(m.values())) == len(m) and max(depth.values()) == 13
        print(
            n,
            "physical sites, slots, triangles, changing",
            len(m),
            len(Y[0]),
            len(induced(m)),
            len(changing & set(m.values())),
        )
        # Distinguish changing a trajectory from paying a 1e-5 repair cost.
        replaced = [v for v in history[-1] if m[v] != history[-1][v]]
        for k, y in enumerate(Y):
            gaps = {v: isqrt(norm(sub(y[m[v]], y[history[-1][v]]))) for v in replaced}
            assert min(gaps.values()) > 2 * (B // 10**33)
            assert all(
                e + 1 + 2 * (B // 10**33) < B // 10**5 or e - 2 * (B // 10**33) > B // 10**5
                for e in gaps.values()
            )
            small = {i: "%.8g" % (e / B) for i, e in gaps.items() if e < B // 10**5}
            print(parent, "ABCD"[k], "replaced", len(replaced), "under 1e-5", small)
        history.append(m)
    assert len(history) == (7 if "waves" in sys.argv else 5)
    return history, Y, Z, N, plan


if __name__ == "__main__":
    history, Y, Z, N, plan = extend()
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
