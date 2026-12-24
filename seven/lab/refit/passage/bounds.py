"""Outward rounded exclusion checks for the remaining sixth-ring faces."""

from collections import Counter
from passage import stable_faces, links
from stages import load
from frontier import inputs, nearby, blocked, tipdata, test_circle
from verify import triangulation
from band import orientation
from seal import S, dot, sub


def exclusions(z):
    ids = {v: k for k, v in enumerate(z["ids"])}
    fans = links(z)
    X, U = inputs(z, S // 10**6)
    faces = stable_faces(z)
    missing = {orientation(t) for t in triangulation(load("before"))} - {
        orientation(t) for t in faces
    }
    old = {(a, b) for f in faces for a, b in zip(f, f[1:] + f[:1])}
    fixed = [tuple(X[v] for v in f) for f in z["T"]]
    counts = Counter()

    def wrong(a, b):
        d = sub(X[ids[a]], X[ids[b]])
        sq = dot(d, d)
        return sq.a > S or sq.b < S

    for f in sorted(missing):
        pairs = list(zip(f, f[1:] + f[:1]))
        assert old.isdisjoint(pairs)
        shared = [(ids[a], ids[b]) for a, b in pairs if (b, a) in old]
        if any(wrong(a, b) for a, b in pairs if a in ids and b in ids):
            counts["length" if shared else "unexposed length"] += 1
        elif not shared:
            counts["unexposed"] += 1
        else:
            ((i, j),) = shared
            assert sum(v in ids for v in f) == 2
            ok, _, _ = test_circle(i, j, X, U, fans, fixed, nearby(z, i))
            assert ok, f
            counts["circle"] += 1
    print("Missing faces at component radius 1e-6", len(missing), dict(counts))
    free = {k for k, f in enumerate(fans) if len(f) == 2}
    results = Counter()
    for i in range(232, 617):
        f = fans[i]
        if len(f) != 7:
            continue
        assert orientation((i, z["ids"][f[-1]], z["ids"][f[0]])) in missing
        _, loose = tipdata(fans, i)
        if blocked(X, U, z["T"], fans, i):
            results[len(loose), "local"] += 1
        else:
            obstacles = [fixed[k] for k in nearby(z, i) if free.isdisjoint(z["T"][k])]
            assert blocked(X, U, z["T"], fans, i, obstacles), i
            results[len(loose), "collision"] += 1
    print(
        "One-face gaps at radius 1e-6 with",
        len(free),
        "free tips",
        sum(results.values()),
        dict(results),
    )
    return counts, len(free), results


def remaining(z):
    counts, free_count, results = exclusions(z)
    assert sum(counts.values()) == 135 and counts == {
        "length": 100,
        "circle": 20,
        "unexposed length": 9,
        "unexposed": 6,
    }
    assert free_count == 111 and results == {
        (1, "local"): 63,
        (1, "collision"): 4,
        (2, "local"): 4,
        (2, "collision"): 2,
    }
