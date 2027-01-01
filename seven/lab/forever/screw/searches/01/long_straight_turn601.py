"""Force a crossing even when 434, 532 and 601 no longer obstruct the tips."""

from long_straight_mirror292 import guard, reduce_sets, six, together, complete, repair, start
from long_straight_pair6 import (read, filters, trial, reject, scope, clash, tests, paired,
                                 ray, add, Q)
from long_straight_swing import adjacent
from long_straight_gates import blocked
from long_straight_paths import complement
from long_straight_fiveofsix import root


def old_cases():
    far = [(56, 58, 126, 240, 600), (126, 600, 45, 80, 81),
           (600, 601, 45, 80, 81), (600, 601, 126, 127, 241)]
    near = [(49, 60, 126, 600, 601), (240, 600, 30, 44, 45),
            (240, 600, 30, 45, 46), (291, 385, 126, 600, 601),
            (600, 601, 45, 79, 80), (600, 601, 106, 291, 385)]
    hits = near + [(600, 601, 291, 385, 617), (126, 600, 291, 385, 617),
                   (291, 617, 126, 600, 601), (385, 617, 126, 600, 601)]
    return far, near, hits


def close_extra(p, f, turn, bridge):
    # 601 is an old site. Its reference is only the origin of a circle
    # parameter. Relabel the actual site as 617 for the first filter.
    edge, cases, keep = turn
    assert edge == [126, 241, 601] and tuple(edge) in f
    assert bridge == [291, 385, 106]
    pool = [t for t in f if {600, 601}.isdisjoint(t)] + [(126, 241, 617)]
    tests(pool, cases)
    print("601 filter", blocked(p, edge, cases, complement(keep), tip=617))
    assert keep == [[-1, -1, 371, 418], [-1, 1, 195, 1000],
                    [1, -1, 0, 67], [1, -1, 330, 1000], [1, 1, 0, 106]]
    used = set(edge[:2]+bridge).union(*cases) - {617}
    arc = (1, -1, 382, 522)
    for side, end in [(-1, 67), (1, 106)]:
        clash(p, f, (bridge, arc), (edge, (1, side, 0, end)))

    assert 240 not in used
    far, near, hits = old_cases()
    unit = Q//1000
    assert unit*1000 == Q
    for d, s, l, h in [(-1, -1, 371, 418), (-1, 1, 195, 1000),
                       (1, -1, 330, 418), (1, -1, 450, 1000)]:
        used.update(adjacent(p, f, edge, (d, s, l*unit, h*unit),
                             [600, 240, far if d < 0 else near]))

    # On the remaining arc use both triangles of the old turn and the
    # trial bridge at once. Test both possible positions of 600.
    rows = tests(f+[(291, 385, 617)], hits)
    used.update(set().union(*hits)-{600, 601, 617})
    for l, h in [(418, 434), (434, 450)]:
        w = p.copy()
        w[601] = add(p[126], ray(p, edge, (1, -1, l*unit, h*unit)))
        w.append(add(p[291], ray(p, bridge, (1, -1, 382*unit, 522*unit))))
        for sign in (1, -1):
            w[600] = root(w[126], w[240], w[601], sign)
            assert paired(w, rows)
    return used


def broad(p, f, *, details=False):
    assert len(p) == 617 and len(f) == 847
    a, b = read("skip532")
    right, turn, extra = read("turn601")
    left = a[0]
    assert left[0] == [291, 551, 105] and right[0] == [291, 385, 106]
    assert left[2] == [[-1, -1, 0, 471], [-1, 1, 0, 358], [1, -1, 0, 53],
                       [1, 1, 0, 69], [1, 1, 212, 344]]
    assert right[2] == [[-1, -1, 322, 426], [-1, -1, 443, 518],
                        [1, -1, 0, 83], [1, -1, 382, 522]]
    filters(p, f, left, right)
    cases = read("pair6")[0][2]
    rows = trial(f, 291, 551, 385, 617, cases)
    reject(p, left, right, rows, left[2][:-1], [right[2][0], [1, -1, 0, 49]])
    reject(p, left, right, rows, left[2][-1:], [[1, -1, 0, 49], [-1, -1, 372, 426]])
    rows = trial(f, 291, 551, 385, 617, extra)
    reject(p, left, right, rows, left[2], [right[2][1], [1, -1, 49, 83]])
    used = scope([left, right, cases+extra])
    assert 240 not in used
    used |= close_extra(p, f, turn, right[0])
    forced = used.copy()
    x = right[0], (-1, -1, 322, 372)

    left, right, cases = b
    cases = [r for r in cases if 434 not in r]
    assert left[0] == [345, 566, 175] and right[0] == [345, 569, 176]
    assert right[2] == [[-1, -1, 0, 24], [-1, 1, 0, 118], [1, 1, 0, 16]]
    filters(p, f, left, right)
    rows = trial(f, 345, 566, 569, 617, cases)
    reject(p, left, right, rows, left[2], [[-1, 1, 52, 118]])
    reject(p, left, right, rows, left[2], right[2][2:])
    for s, h in ((-1, 24), (1, 52)):
        clash(p, f, x, (right[0], (-1, s, 0, h)))
    assert 240 not in scope([left, right, cases])
    used |= scope([left, right, cases])
    assert used.isdisjoint({434, 435, 532, 533, 600, 601})
    print("required change among", len(used), sorted(used))
    return (used, forced) if details else used


def update(q, g, found, *, details=False):
    used, forced = broad(q[:617], g[:847], details=True)
    fixed = guard(q, g)
    remain = [s for s in found if not used.isdisjoint(s)]
    seven = [s for s in remain if 292 not in s or not fixed.isdisjoint(s)]
    print("six centers and seven centers", len(remain), len(seven))
    assert (len(found), len(remain), len(seven)) == (108, 84, 68)
    if details:
        return remain, seven, used, forced
    return remain, seven


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    update(q, g, reduce_sets(q, g, six(q, g)))
