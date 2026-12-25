"""Numerical swap diagnostic for a paired extension of the 78 + 48 columns.
No optimizer or owner functions. See the README for the algebra and limits.
"""

import json
import sys
from pathlib import Path
from math import atan2, cosh, log, pi, sqrt, tanh

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-d87318ab2769b"))
from geometry import dot, cross, sub, Q  # noqa: E402

assert __debug__
z = json.loads((Path(sys.argv[1]) / "seven/papers/p15/disk4.json").read_bytes())
X = [[a / Q for a in v] for v in z["X"]]
speed = []
direction = []
normal = {}
corners = {}
for a, b in zip(z["V"], z["W"], strict=True):
    u = [v / Q + 1e-16 * w / Q for v, w in zip(a, b, strict=True)]
    s = sqrt(dot(u, u))
    speed.append(s)
    direction.append([x / s for x in u])
for face in z["T"]:
    for k, i in enumerate(face):
        j, other = face[k - 2], face[k - 1]
        e, f = sub(X[j], X[i]), sub(X[other], X[i])
        n = cross(e, f)
        normal[i, j] = n
        w = direction[i]
        x, y, L = dot(w, e), dot(w, f), max(0, dot(n, w))
        p = atan2(L, 0.5 - x * y)
        T, ang = atan2(y - x / 2, L), atan2(x - y / 2, L)
        corners[i, j, other] = corners[i, other, j] = (
            p,
            p * p,
            L,
            x * y,
            x * x + y * y,
            T * T + ang * ang,
            T * ang,
            x * T + y * ang,
        )


def pair(i, j):
    e = sub(X[j], X[i])
    # At equal projections, using the smaller end avoids dividing a
    # noisy dot product by a tiny speed. Reversal uses that same end.
    a = min((i, j), key=lambda v: (speed[v], v))
    tau = dot(e, direction[a])
    rho = log(speed[j] / speed[i])
    return tau, rho


def edge(i, j, s):
    t, rho = pair(i, j)
    e = sub(X[j], X[i])
    left, r = normal[j, i], normal[i, j]
    theta = atan2(dot(cross(left, r), e) / sqrt(dot(e, e)), dot(left, r))
    sign = (t > 0) - (t < 0)
    u = abs(t)
    decay = min(speed[i], speed[j]) / max(speed[i], speed[j])
    for a in (1, 19 / 12, 2.5, 4):
        yield -theta * sign * u**a * decay ** ((a - s) / 2)
    for a in (1, 3):
        yield -theta * sign * u**a
    for c in (0.5, 1, 3):
        for f in (1, abs(theta), -theta, theta**2):
            yield f * tanh(c * rho)
    for power in range(4):
        f = (theta / pi) ** power
        for a in (0.5, 1, 2):
            for b in (0, 1, 0.25):
                yield f * sign * u**a / cosh(b * rho)
        for c in (0.25, 1, 3):
            for a in (1, 2):
                yield f * tanh(c * rho) * u**a


def face_pair(i, j, k):
    t, rho = pair(i, j)
    ta, ts = tanh(rho), tanh(rho / 4)
    third = tanh((log(speed[k]) - (log(speed[i]) + log(speed[j])) / 2) / 3)
    a, b, c = corners[i, j, k], corners[j, k, i], corners[k, i, j]
    for x, y, z0 in zip(a, b, c, strict=True):
        yield x - y
        yield (x - y) / cosh(rho / 2)
        yield (x - y) * third
        yield ts * (x + y)
        yield ta * z0
    for odd in (ta, ts):
        yield odd
        yield odd * third
        yield odd * min(1, abs(t))
        yield odd * a[0] * b[0]


# Distinct spatial discounts, and caps that catch different endpoint classes.
for s in (0.05, 0.25):
    for cap in (1e-20, 1e-18, 1.0, 10.0):
        b = [min(1, (u / cap) ** s) for u in speed]
        m = [b[i] * 0.99 ** sqrt(dot(x, x)) for i, x in enumerate(X)]

        def test(i, j, f, n):
            def at(i, j):
                # A local k applies after taking the smaller endpoint weight.
                k = max(1, (speed[i] / cap) ** s)
                w = min(1, k * min(1, speed[j] / speed[i]) ** s)
                assert abs(w - min(1, b[j] / b[i])) < 2e-14
                return [m[i] * min(1, m[j] / m[i]) * v for v in f(i, j)]

            a, c = at(i, j), at(j, i)
            assert len(a) == len(c) == n
            return max(abs(x + y) for x, y in zip(a, c, strict=True))

        edges = [
            test(i, j, lambda x, y: edge(x, y, s), 78)
            for i, j in normal
            if i < j and (j, i) in normal
        ]
        faces = [
            test(i, f[h - 2], lambda x, y: face_pair(x, y, f[h - 1]), 48)
            for f in z["T"]
            for h, i in enumerate(f)
        ]
        assert len(edges) == 399 and len(faces) == 945
        assert max(edges + faces) < 1e-12
        print(s, cap, "399 interior edges and 945 face pairs below 1e-12")
