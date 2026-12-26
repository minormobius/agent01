"""Test the prescribed local spoke and the two local complexes independently."""

from pathlib import Path
import sys
from fractions import Fraction
from itertools import product

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-50b1e0f9ea2a8"))
from covers import build, shape, sign, turn, solve, faces, size, sub, D, inner, enclosures, allpaths
from contacts import balls, signs
from covers import speed, R
from motions import separate

maps, Y, *_ = build(False)
paths = allpaths(maps, 338)
anchors = (297, 484, 485, 109, 181)
assert all(len({tuple(y[maps[338][i]]) for y in Y}) == 1 for i in anchors)
assert shape(297) == (788, 789, 1280, 484, 485, 109, 181)


def attach(x):
    for a, left_label, u, n in ((788, 484, 109, 19250146753), (789, 485, 181, 30540702787)):
        d = 10**10
        x[a] = turn(x[297], x[left_label], x[u], d * d + n * n, d * d - n * n, 2 * d * n)
    p, e = x[788]
    q, f = x[789]
    assert size(sub(p, q)) + e + f < 17 * D // 10
    x[1280] = solve(x[297], [x[788]], [x[789]])[0]


for row, path in enumerate(paths, 1):
    get = balls(path, anchors + (185, 303, 495))
    # Test adjacent closed intervals separately, so both endpoints are included.
    total = depth = 0
    for first, last, value in [(0, 591, 1), (591, 592, 0), (592, 1000, -1)]:
        left = Fraction(first, 1000)
        stack = [(first + last - 1000, 1000, last - first)]
        while stack:
            k, m, width = stack.pop()
            assert left == Fraction(m + k - width, 2 * m)
            # Extend the base radius to half-width width/m. q is diagnostic.
            q = max(1, m // width)
            x = get(k, m)
            if width != 1:
                x = {
                    i: (p, e + (D // R) * ((speed(path[i]) * (width - 1) + m - 1) // m))
                    for i, (p, e) in x.items()
                }
            attach(x)
            w = signs([x[i] for i in (297, 1280, 185, 303, 495)])
            if min(w[:2] + w[3:]) == 1 and (value == 0 or w[2] == value):
                left += Fraction(width, m)
                total += 1
                depth = max(depth, q)
            else:
                assert m < 10**9, (k, m, w)
                stack.extend([(2 * k + width, 2 * m, width), (2 * k - width, 2 * m, width)])
        assert left == Fraction(last, 1000)
    print("path", row, "segments", total, "max inverse half-width floor", depth)


def local(flip):
    labels = inner | {788, 789, 1280}
    mesh = [f for f in faces if set(f) <= labels]
    assert len(mesh) == 851
    fresh = [f for f in mesh if max(f) >= 617 or (flip and 495 in f)]
    assert len(fresh) == (6 if flip else 4)
    reference = enclosures(paths, 10**12)
    g = D // 500

    def test(k, m):
        x = reference(k, m)
        attach(x)
        if flip:
            a, b, c = (x[i] for i in (185, 303, 496))
            assert sign(a, b, c, x[495]) == 1
            x[495] = solve(a, [b], [c])[1]
            assert sign(a, b, c, x[495]) == -1
        prior = [f for f in mesh if f not in fresh]
        for f in fresh:
            for h in prior:
                common = sorted(set(h) & set(f))
                if not common and any(
                    max(x[i][0][d] + x[i][1] for i in p) + g < min(x[j][0][d] - x[j][1] for j in q)
                    for p, q in [(f, h), (h, f)]
                    for d in range(3)
                ):
                    continue
                for choices in product((0, 1), repeat=len(common)):
                    toF = {i for i, j in zip(common, choices) if j}
                    P = (set(f) - set(h)) | toF
                    Q = set(h) - toF
                    margin = g + max(x[i][1] for i in P) + max(x[i][1] for i in Q)
                    if not separate([x[i][0] for i in P], [x[i][0] for i in Q], margin):
                        assert m < 8192
                        return test(2 * k - 1, 2 * m) + test(2 * k + 1, 2 * m)
            prior.append(f)
        return 1

    print(
        "local",
        flip,
        "gap > .002 segments",
        sum(test(k, 32) for k in range(-31, 32, 2)) if flip else test(2, 3),
    )


local(False)
local(True)
