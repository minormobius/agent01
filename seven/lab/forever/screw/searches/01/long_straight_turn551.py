"""The forced bridge at 291 survives an arbitrary turn of 551."""

from long_straight_turn534 import (finish, PAIRS, QUARTETS, together, complete,
                                   repair, start, read, scope, tests, trial, filters,
                                   reject, clash, adjacent, blocked, complement, ray, Q, add)
from long_straight_turn569 import turn


def force551(p, f, data):
    (edge, cases, keep), contacts, near, far, right, joint, _ = data
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    assert edge == [105, 291, 551] and tuple(edge) in f
    assert keep == [[-1, 1, 138, 225], [1, -1, 0, 51], [1, 1, 0, 540]]
    pool = [r for r in f if {550, 551}.isdisjoint(r)] + [(105, 291, 617)]
    tests(pool, cases)
    print("551 filter", blocked(p, edge, cases, complement(keep), tip=617))
    unit = Q//1000
    used = set(edge[:2]).union(*cases) - {617}
    for d, s, a, b, j in [(-1, 1, 138, 145, 0), (-1, 1, 179, 225, 0),
                          (1, -1, 2, 51, 1), (1, 1, 1, 540, 2)]:
        used.update(adjacent(p, f, edge, (d, s, a*unit, b*unit), [550, 290, contacts[j]]))

    def enclose(d, l, h):
        w = p.copy()
        w[551] = add(p[105], ray(p, edge, (d, 1, l*unit, h*unit)))
        return w

    assert near[0] == far[0] == [291, 551, 105] and right[0] == [291, 385, 106]
    assert right[2] == [[-1, -1, 322, 426], [-1, -1, 443, 518], [1, -1, 0, 49]]
    rows = trial(f, 291, 551, 385, 617, joint)
    # The distant arc cannot support a complete star at 291 at all.
    cuts = [145, 153, 162, 166, 170, 174, 176, 177, 179]
    for l, h in zip(cuts, cuts[1:]):
        filters(enclose(-1, l, h), f, far, right)
    for l, h in [(145, 162), (162, 179)]:
        reject(enclose(-1, l, h), far, right, rows, far[2], right[2])

    # The positive chart includes the original 551 at parameter zero.
    w = enclose(1, -2, 1)
    filters(w, f, near, right)
    reject(w, near, right, rows, near[2], [[-1, -1, 372, 426], *right[2][1:]])
    used |= (scope([near, right, joint]) | scope([far, right, joint])) - {551}
    assert used.isdisjoint({530, 531, 532, 533, 550, 551, 568, 569})
    print("projection with free 551", len(used), sorted(used))
    return used


def reduce551(q, g, groups):
    p, f = q[:617], g[:847]
    data = read("turn551")
    forced = force551(p, f, data)
    left = data[-1]
    _, right, rows = read("skip532")[1]
    assert left[0] == [345, 566, 175] and right[0] == [345, 569, 176]
    assert right[2] == [[-1, -1, 0, 24], [-1, 1, 0, 118], [1, 1, 0, 16]]
    rows = [r for r in rows if 551 not in r]
    filters(p, f, left, right)
    hits = trial(f, 345, 566, 569, 617, rows)
    reject(p, left, right, hits, left[2], [[-1, 1, 52, 118], right[2][2]])
    for sign, h in [(-1, 24), (1, 52)]:
        clash(p, f, ([291, 385, 106], (-1, -1, 322, 372)),
              (right[0], (-1, sign, 0, h)))
    fixed = forced | scope([left, right, rows])
    assert fixed.isdisjoint({530, 531, 532, 533, 550, 551})
    moving = turn(p, f, projection=forced, alternate_left=left)
    assert moving.isdisjoint({550, 551, 568, 569})
    print("required sets", len(fixed), len(moving))
    out = [[s for s in group if fixed.intersection(s) and moving.intersection(s)]
           for group in groups]
    quartets = [b for b in QUARTETS if {464, 534, 550}.isdisjoint(b)]
    expected = {tuple(sorted(a+b)) for a in PAIRS for b in quartets}
    assert len(quartets) == 8 and {tuple(sorted(s)) for s in out[1]} == expected
    assert list(map(len, out)) == [44, 32]
    assert all({566, 567} <= set(s) or {568, 569} <= set(s) for s in out[1])
    print("after the 551 turn", *map(len, out))
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    reduce551(q, g, finish(q, g))
