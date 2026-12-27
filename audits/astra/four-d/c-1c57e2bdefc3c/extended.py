"""Extend the Astra 371-star assembly. Never infer a physical label from slot order."""

from itertools import combinations
from math import isqrt
from pathlib import Path
import json
import sys

# ruff: noqa: E402
# Load adjacent, versioned Astra checks from the same checkout.
base = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(base / "c-366696fd51776"), str(base / "c-d37346e180ddc")]
from extend import (
    extend,
    done,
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
    check,
    induced,
)
from residual import audit


def build():
    assert "waves" in sys.argv
    stop = int(sys.argv[3])
    history, Y, Z, N, plan = extend()
    H = {len(done(m)): m for m in history}
    changing = {i for i in range(len(Y[0])) if len({tuple(y[i]) for y in Y}) > 1}
    depth = dict.fromkeys(range(85), 0)
    for i, b in plan:
        depth[i] = 1 + max(depth[k] for k in b)
    limit = len(Y[0])
    len_base = None
    for n, name, roots, tips in [
        (372, "r560", {560}, {1478}),
        (373, "r415", {415}, {1097}),
        (374, "r469", {469}, {1240}),
        (375, "r566", {566}, {1493}),
        (377, "r657", {247, 403}, {1067, 1068}),
        (379, "r561", {561, 562}, {1481, 1483}),
        (380, "r534", {534}, {1410}),
        (381, "r295", {295}, {1272}),
        (382, "r535", {535}, {1412}),
        (383, "r582", {582}, {1534}),
        (384, "r483", {483}, {1276}),
        (567, "open567", {565}, {1490}),
        (566, "open566", {565}, {1490}),
    ]:
        if n > stop and stop != 384:
            break
        swap = n > 384
        prior_map = H[384 if swap else max(H)]
        m = prior_map.copy()
        if swap:
            del m[{567: 1496, 566: 1494}[n]]
        folder = "corners" if name in {"r657", "r561", "r534", "r295", "r535"} else "refit/fanlimit"
        doc = json.loads((pack / "lab" / folder / (name + ".json")).read_text())
        labels = [i for i, _ in doc["order"]]
        assert (
            set(labels) - m.keys() == tips and len(set(labels)) == len(labels) and min(labels) >= 85
        )
        if swap:
            assert len(labels) == {567: 97, 566: 123}[n]
        before = len(Y[0])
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

        target = (done(prior_map) - ({n} if swap else set())) | roots
        assert done(m) == target and len(target) == min(n, 384)
        assert len(set(m.values())) == len(m) == 1240 + len(target) and max(depth.values()) == 13
        assert all(m[i] == i for i in range(85))
        if n in [379, 383, 384, 566, 567]:
            assert changing.isdisjoint(m[i] for i in labels)
        if swap:
            assert len_base is not None
            # No predecessor in one exchange can point into the other exchange.
            assert all(k < len_base or k >= before for _, ps in plan[-len(labels) :] for k in ps)
            assert all(s < len_base or s >= before for s in m.values())
        if n == 384:
            len_base = len(Y[0])
        if n <= 381:
            limit = len(Y[0])
        H[n] = m
        if n <= 375:
            threshold = B // (1000 if n <= 373 else 100000)
            assert all(
                max(norm(sub(y[m[i]], y[prior_map[i]])) for y in Y) > threshold**2
                for i in set(labels) - tips
            )
        print(
            name,
            "complete, sites, triangles, changing, slots",
            len(target),
            len(m),
            len(induced(m)),
            len(set(m.values()) & changing),
            len(Y[0]),
        )
    assert stop in H
    return H, Y, Z, N, plan, limit


def paths():
    return [load(work, k) for k in range(1, 10)]


if __name__ == "__main__":
    H, Y, Z, N, plan, limit = build()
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
        result = audit(k, C, Y, Z, N, plan, limit)
        print("path", k, *result, flush=True)
