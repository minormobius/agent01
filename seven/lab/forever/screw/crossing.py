"""Certify a strict crossing in a discarded five-ring trial."""

import json

from check import cross, dot, here, realize, sub


def sign(a, b, c, d):
    v = dot(sub(b, a), cross(sub(c, a), sub(d, a)))
    if v.lo > 0:
        return 1
    if v.hi < 0:
        return -1
    raise ArithmeticError("orientation not resolved")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    data = json.loads((here / "crossing.json").read_text())
    points, levels, block, _, _ = realize(data)
    assert data["extra"] == list(range(21, 55)) and levels.count(5) == 89
    assert len(block) == 199
    assert ((14, 0), (41, 0), (42, 0)) in block
    assert ((19, 0), (32, 0), (20, 0)) in block
    a, b, c, p, q = (points[i] for i in (14, 41, 42, 32, 20))
    assert [sign(a, b, c, t) for t in (p, q)] == [1, -1]
    assert [sign(p, q, i, j) for i, j in ((a, b), (b, c), (c, a))] == [-1, -1, -1]
    print("REJECTED: edge 32–20 pierces face 14,41,42 in the same block")
