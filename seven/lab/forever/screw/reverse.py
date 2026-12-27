"""Exact mixed-sign fits. Only one guide changes in each standard record."""

import json

from check import Q, all_pairs, cross, dot, here, one, realize, sub
from order import twist

# Guide type, new integer guide, face orbit with negative sign, negative corners.
changes = {
    "width3.json": (19, [-183653340941906, 166407124539850, -62886011014640], 28, 3),
    "width4.json": (53, [-257257301042177, 122893107663100, -216270305398840], 75, 1),
    "partial.json": (87, [-395011459418362, 54178566458208, -74716593653721], 118, 1),
}


def reversed_fit(name):
    data = json.loads((here / name).read_text())
    t, guide, face, count = changes[name]
    assert isinstance(data["choices"][t - 1], list)
    data["choices"][t - 1] = guide
    X, D, B, move, h = realize(data)
    w = twist(h)
    ratio = None
    for i, f in enumerate(B[1:], 1):
        p, q, r = (move(X[t], j) for t, j in f)
        n = cross(sub(q, p), sub(r, p))
        values = [dot(n, (-w * y, w * x, one)) for x, y, _ in (p, q, r)]
        assert all(v.lo > 0 or v.hi < 0 for v in values)
        negative = [-v for v in values if v.hi < 0]
        assert len(negative) == (count if i == face else 0)
        if i == face:
            ratio = one
            if count == 1:
                b = negative[0]
                for v in values:
                    if v.lo > 0:
                        ratio = ratio * b * (b + v).inv()
    assert ratio is not None and ratio.lo > 0
    return (X, D, B, move, h), face, ratio


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    for name in changes:
        (X, D, B, move, h), i, f = reversed_fit(name)
        # Fractions of one triangle in parts per billion, rounded outward.
        print(
            name,
            "face",
            i,
            B[i],
            "negative area in ppb",
            f.lo * 10**9 // Q,
            -(-f.hi * 10**9 // Q),
            flush=True,
        )
        all_pairs(X, B, move, h)
        print("PASS", name, flush=True)
