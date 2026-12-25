"""Classify every optimal 14-site choice on the four-visit disks."""

from itertools import combinations

from inverse import G, inverse
from minimum import blocks
from verify22 import (
    D,
    disk,
    dot,
    independent,
    norm2,
    pins,
    read,
    row,
    sub,
    transpose,
    wing,
)

common = {12, 25, 29, 34, 37, 44, 45, 69, 75, 76, 77}
options = [
    (59, 60, 65),
    (59, 62, 65),
    (59, 64, 65),
    (59, 64, 67),
    (59, 65, 67),
    (60, 62, 65),
    (60, 64, 65),
    (60, 64, 67),
    (60, 65, 67),
]


def choices(E, S, labels):
    pinned = {i for i, v in labels.items() if v in pins}
    survivors = []
    tests = blocks(E, S, pinned, survivors)
    assert len(tests) == 549
    mixed = [w for w, q in tests if set(w) & S]
    assert len(mixed) == 203 and all(set(w) & (S - wing) for w in mixed)
    x = read("third")["x"]
    count = 0
    for i in set(range(85)) - S - pinned:
        quiet = {v for e in E if i in e for v in e} - S - {i}
        for tri in combinations(sorted(quiet), 3):
            a, b, c = [sub(x[j], x[i]) for j in tri]
            det = dot(a, [b[k - 2] * c[k - 1] - b[k - 1] * c[k - 2] for k in range(3)])
            assert abs(det) * 10**5 > 4 * D**3
            count += 1
    assert count == 250
    print("203 mixed blocks meet the core, 250 quiet triples transverse")
    left = [tuple(sorted(common | set(o))) for o in options]
    assert sorted(survivors) == left
    assert [tuple(r["moves"]) for r in read("nine")["paths"]] == left
    return tests, left


def exclusion(E, S, tests, x, q, fields=None):
    for free, anchors in tests:
        W = set(free)
        F = [e for e in E if set(e) & W and set(e) <= W | set(anchors)]
        M = [row(x, e, W) for e in F]
        scale = q
        if fields and W & S:
            v = fields[0]
            c = max(
                (3 * i + k for i in free for k in range(3)),
                key=lambda j: abs(v[j // 3][j % 3]),
            )
            assert abs(v[c // 3][c % 3]) * 100 > D
            for r, (i, j) in zip(M, F, strict=True):
                a, b, d = [sub(p[i], p[j]) for p in fields]
                for k in r:
                    r[k] *= 2 * D
                r[c] = 2 * dot(a, d) + norm2(b)
            scale *= 2 * D
        # Scale the matrix by 1,000 for the ordinary threshold test.
        assert scale % 1000 == 0
        assert independent(list(transpose(M).values()), scale // 1000, 2) == 3 * len(
            free
        )


def attainable(E, S, moves, x, q, limit):
    live = S | set(moves)
    F = [e for e in E if set(e) & live]
    M = [row(x, e, live) for e in F]
    assert len(F) == 156 and len(live) == 56
    assert independent(M, q, 500) == 156
    if limit:
        return
    idx = [3 * i + k for i in sorted(live) for k in range(3)]
    A = [{idx.index(i): v * G // q for i, v in r.items()} for r in M]
    B = inverse(A, len(idx))
    b = [((31 * i + 7) % 97 - 48) * G // 48 for i in idx]
    d = [sum(u * b[i] for i, u in r.items()) // G for r in A]
    y = [v - dot(r, d) // G for r, v in zip(B, b, strict=True)]
    # Recheck the projected vector against the original integer rows.
    h = dict(zip(idx, y, strict=True))
    assert norm2(y) < 100**2 * G**2
    assert min(norm2([h[3 * i + k] for k in range(3)]) for i in S) * 10**16 > G**2
    assert (
        norm2([sum(h[i] * u for i, u in r.items()) for r in M]) * 10**30 < (q * G) ** 2
    )


def supports():
    _, labels, E, _, S = disk()
    tests, left = choices(E, S, labels)
    for name, n in [("third", 0), ("four", 30), ("nine", 200)]:
        data = read(name)
        x, v, w, u = [data[k] for k in "xvwu"]
        for m in [-3, -1, 1, 3] if n else [0]:
            z = (
                x
                if not n
                else [
                    [
                        sum(m**k * n ** (3 - k) * a for k, a in enumerate(tup))
                        for tup in zip(*t, strict=True)
                    ]
                    for t in zip(x, v, w, u, strict=True)
                ]
            )
            q = D * (n**3 if n else 1)
            exclusion(E, S, tests, z, q, None if n else [v, w, u])
            if n != 200:
                for r in left:
                    attainable(E, S, r, z, q, n == 0)
            print(name, m, "549 blocks passed, 9 choices left")
    print(
        "All nine supports have 156 independent rows at the limit and local tangents at the four large marks."
    )


if __name__ == "__main__":
    supports()
