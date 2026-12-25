"""Three exact placements, a second-order motion and a third-order lock."""

import json
import sys
from itertools import combinations

from verify22 import (
    D,
    clearance,
    disk,
    dot,
    here,
    independent,
    keep,
    norm2,
    read,
    row,
    sub,
    transpose,
    wing,
)


def combine(*pieces):
    result = {}
    for factor, part in pieces:
        for k, a in part.items():
            result[k] = result.get(k, 0) + factor * a
    return result


def rank_columns(rows, scale):
    assert independent(list(transpose(rows).values()), scale, 1) == 102


def check_one(name, labels, edges, faces, S):
    data = read(name)
    x, v, w = (data[k] for k in ("x", "v", "w"))
    assert all(
        len(z) == 85
        and all(
            len(r) == 3 and all(type(a) is int and abs(a) < 1000 * D for a in r)
            for r in z
        )
        for z in (x, v, w)
    )
    assert {i for i in range(85) if any(v[i])} == S
    assert all(not any(w[i]) for i in range(85) if i not in S)
    assert min(norm2(v[i]) for i in S) * 10**10 > D**2
    T = set(range(85))
    C = S - wing
    core = [e for e in edges if C.intersection(e) and not wing.intersection(e)]
    assert len(core) == 111 and len(C) == 34 and 0 in C
    n = int(name == "triple")
    # The three coefficients are half the squared length error at zero,
    # the odd divided difference and the even second divided difference.
    rows = [combine((100, row(x, e, T))) for e in edges]
    odd = []
    even = []
    for e in edges:
        i, j = e
        a, b, c = [sub(z[i], z[j]) for z in (x, v, w)]
        assert abs(norm2(a) - D * D) * 10**94 < D**2
        if not S.intersection(e):
            continue
        assert abs(100 * dot(a, b) + n * dot(b, c)) * 10**94 < D**2
        assert abs(100 * (2 * dot(a, c) + norm2(b)) + n * norm2(c)) * 10**94 < D**2
        odd.append(
            combine(
                (100, row(v, e, T)),
                (100, row(x, e, S, 255)),
                (n, row(w, e, S, 255)),
                (n, row(v, e, S, 510)),
            )
        )
        even.append(
            combine(
                (100, row(w, e, T)),
                (100, row(v, e, S, 255)),
                (100, row(x, e, S, 510)),
                (n, row(w, e, S, 510)),
            )
        )
    rows += odd + even
    assert len(rows) == 458
    if name == "secondB":
        # Test 1000 times the Jacobian at threshold 5e-8.
        assert independent(rows, D // 10, 5) == 458
        clearance({"Q": D, "X": x}, faces, 59000, 59000)
        print(name, "458 independent rows at scaled threshold, gap above 0.059")
        return
    assert independent(rows, 100 * D, 2) == 458
    if name == "second":
        assert norm2(v[0]) * 10000 > D**2
        assert min(norm2(v[i]) for i in S) * 10**6 > D**2
        clearance({"Q": D, "X": x}, faces, 49000, 49000)
        extra = [row(x, e, T - keep) for e in edges if not set(e) <= keep]
        assert independent(extra, D, 20) == 156
        # If a smooth curve were to continue, its third coefficient
        # would have to cancel the cross term below.
        pivot = max(
            (3 * i + j for i in C for j in range(3)),
            key=lambda a: abs(v[a // 3][a % 3]),
        )
        assert abs(v[pivot // 3][pivot % 3]) * 100 > D
        aug = []
        for e in core:
            i, j = e
            r = combine((D, row(x, e, C)))
            r[pivot] = dot(sub(v[i], v[j]), sub(w[i], w[j]))
            aug.append(r)
        rank_columns(aug, D * D)
        print(
            name,
            "458 independent rows, gap above 0.049, 29 pins, cubic obstruction at column",
            pivot,
        )
        return
    poses = []
    for h in (-1, 0, 1):
        pose = [
            [100 * a + 10 * h * b + h * h * c for a, b, c in zip(*z, strict=True)]
            for z in zip(x, v, w, strict=True)
        ]
        clearance({"Q": 100 * D, "X": pose}, faces, 36000, 36000)
        rank_columns([row(pose, e, C) for e in core], 100 * D)
        poses.append(pose)
    for a, b in combinations(poses, 2):
        assert {i for i in T if a[i] != b[i]} == S
        assert min(norm2(sub(a[i], b[i])) for i in S) * 10**8 > 9 * (100 * D) ** 2
    delta = [norm2(sub(a, b)) for a, b in zip(poses[0], poses[2], strict=True)]
    assert delta[0] * 10**8 > 35**2 * (100 * D) ** 2
    assert delta[68] * 10**6 > 149**2 * (100 * D) ** 2
    print(
        name, "458 independent rows, three isolated cores, gap above 0.036 at each pose"
    )
    print(
        "All pairs differ on 42 sites, first to third displacement above 0.0035 at the root and 0.149 at local 68."
    )
    ids = [str(labels[i]) if i in labels else "R" + str(i) for i in range(85)]
    display = {
        "ids": ids,
        "T": faces,
        "fixed": sorted(T - S),
        "active": sorted(S),
        "P": [
            [[(a * 10**12 + 50 * D) // (100 * D) for a in r] for r in p] for p in poses
        ],
    }
    out = here / "poses.json"
    source = json.dumps(display, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        out.write_text(source)
    else:
        assert out.read_text() == source


if __name__ == "__main__":
    _, labels, edges, faces, S = disk()
    for name in ["second", "secondB", "triple"]:
        check_one(name, labels, edges, faces, S)
