"""Two fixed fans force an almost returning bridge and a unique root sign."""

from long_straight_137joint import gain, together, complete, repair, start
from long_straight_compat6 import read, partition
from long_straight_gates import valid, terms, edges, blocked
from long_straight_locks6 import paired
from long_straight_paths import complement, joint
from check import dot, cross, sub


def retained(p, f, centers):
    links = partition(f)
    keep = list(range(617))
    for t in centers:
        a, b = sorted(links[t])
        k, = {r[-1] for r in f[1232:] if r[0] == t}
        keep.extend((a, b, k))
    ids = {j: i for i, j in enumerate(keep)}
    assert len(ids) == 617 + 3*len(centers)
    faces = [tuple(sorted(ids[i] for i in r)) for r in f if all(i in ids for i in r)]
    assert len(faces) == 847 + 4*len(centers)
    return [p[i] for i in keep], faces


def tests(f, cases):
    es = edges(f)
    for case in cases:
        valid(case, f, es)
    return [terms(*c) for c in cases]


def filters(p, f, left, right):
    t, i, a = left[0]
    u, j, b = right[0]
    assert t == u and len({t, i, a, b, j}) == 5
    assert {r for r in f if t in r} == {
        tuple(sorted(r)) for r in [(t, i, a), (t, a, b), (t, b, j)]}
    for edge, cases, keep in (left, right):
        tests(f + [tuple(sorted((*edge[:2], len(p))))], cases)
        print("angle filter", edge, blocked(p, edge, cases, complement(keep), tip=len(p)))


def trial(f, t, i, j, a, cases):
    b, c = a+1, a+2
    new = [(t, i, a), (t, j, b), (t, a, c), (t, b, c)]
    return tests(f+[tuple(sorted(r)) for r in new], cases)


def force(q, g):
    p, f = retained(q, g, [291, 292])
    left, right, cases = read("force305")
    assert left[0] == [305, 413, 198] and right[0] == [305, 542, 199]
    assert left[2] == [[1, -1, 0, 153], [1, 1, 619, 633]]
    assert right[2] == [[-1, -1, 0, 497], [-1, 1, 0, 73], [1, -1, 0, 2], [1, 1, 789, 952]]
    filters(p, f, left, right)
    blocked(p, right[0], right[1], [(1, -1, 1, 2)], tip=len(p))

    # All further crossings involve only the fifth disk and the proposed fan.
    p, f = p[:617], f[:847]
    rows = trial(f, 305, 413, 542, len(p), cases)
    other = right[:2] + [[r for r in right[2] if r[:2] != [1, -1]]]
    near = right[:2] + [[[1, -1, 0, 1]]]
    broad = left[:2] + [[[1, -1, 0, 142], [1, 1, 619, 633]]]
    narrow = left[:2] + [[[1, -1, 142, 153]]]
    print("exclude other right charts", joint(p, left, other, rows, test=paired))
    print("exclude other left angles", joint(p, broad, near, rows, test=paired))

    def negative_or_crossing(w, rows):
        a, b, c = [sub(x, w[305]) for x in w[-3:]]
        return dot(cross(a, b), c).hi < 0 or paired(w, rows)

    print("force negative orientation", joint(p, narrow, near, rows, test=negative_or_crossing))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    force(*gain(*together(*complete(*repair(*start())))))
