"""A local forbidden configuration on 43 old labels with interval coordinates."""

from long_straight_pair6 import (read, scope, project, filters, trial, reject, clash,
                                 together, complete, repair, start)
from long_straight_disk5 import reference, faces
from check import I, Q


def boxes():
    p = [None]*617
    unit = Q//10**10
    assert unit*10**10 == Q
    for i, row in read("box43"):
        assert 0 <= i < 617 and p[i] is None and len(row) == 3
        assert all(isinstance(a, int) and isinstance(b, int) and a <= b for a, b in row)
        p[i] = [I(a*unit, b*unit) for a, b in row]
    return p


def forbidden():
    _, h = reference()
    f = faces(h)
    p = boxes()
    a, b = read("pair6")[2:4]
    ids = {i for i, v in enumerate(p) if v is not None}
    assert ids == scope(a) | scope(b) and len(ids) == 43
    assert a[0][0][0] == 235
    x = project(p, f, a)
    left, right, cases = b
    assert left[0] == [236, 589, 116] and right[0] == [236, 388, 117]
    # Give the first filter extra room at both ends of this arc.
    left[2] = [[-1, 1, 511, 616], [1, -1, 690, 890], [1, 1, 0, 108]]
    filters(p, f, left, right)
    rows = trial(f, 236, 589, 388, 617, cases)
    reject(p, left, right, rows, left[2][::2], right[2])
    reject(p, left, right, rows, [[1, -1, 690, 755]], right[2])
    clash(p, f, x, (left[0], (1, -1, 755, 890)))
    print("excluded pair on 43 interval boxes")


def contains(q):
    radius = Q//200000
    assert 200000*radius == Q
    for i, row in enumerate(boxes()):
        if row is None:
            continue
        for bound, value in zip(row, q[i]):
            assert bound.lo <= value.lo-radius and value.hi+radius <= bound.hi
    print("reference plus radius 1/200000 included")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    forbidden()
    contains(together(*complete(*repair(*start())))[0])
