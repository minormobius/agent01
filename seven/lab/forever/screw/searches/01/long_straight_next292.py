"""What two further changes can repair 291/345 without losing 292?"""

from long_straight_keep292 import together, complete, repair, start, read, scope
from long_straight_optimal import build
from long_straight_pairfour import roots
from long_straight_mirror292 import guard
from long_straight_cost6 import requirements
from long_straight_sevenedits import enumerate_sets, by_size


def next_pairs(q, g, cost):
    # Rebuild just the old positions and the main fans. Discard all
    # sixth-ring vertices. The unconditional clause is proved separately
    # by conflict() on these very same old positions.
    assert cost in (4, 6)
    w, h = build(q, g, cost, alternate=cost == 6)
    p, f = w[:617], h[:847]
    a, b = read('keep292')
    required = [scope(a) | scope(b)]
    assert len(required[0]) == 47 and required[0].isdisjoint({552, 553})

    # Old reflection witnesses involving edited coordinates cannot just
    # be assumed to transfer. Skip these entries and recheck all others.
    omit = {(11, 0), (11, 1), (11, 2), (11, 3), (12, 2), (39, 0), (39, 4)}
    data = read('paircost') + read('fivepins') + read('sixpins')
    selected = [(i, [v for j, v in enumerate(row) if (k, j) not in omit])
                for k, (i, row) in enumerate(data)]
    r = requirements(p, f, {"reflections": selected})
    extra = [[244, 393, [[245, 393, 80, 128, 129], [130, 393, 131, 245, 498]]],
             [250, 395, [[135, 395, 105, 290, 550], [249, 505, 135, 250, 395]]]]
    for i, j, rows in read('pairfour') + extra:
        if None not in rows:
            r[i].append(roots(p, f, i, j, rows, set()))
    assert not enumerate_sets(required, r, 1)
    pairs = enumerate_sets(required, r, 2)
    assert pairs == by_size(required, r, 2)
    print('before requiring 292', sorted(pairs))
    fixed = guard(p, f)
    pairs = {v for v in pairs if 292 not in v or fixed.intersection(v)}
    print('with 292', sorted(pairs))
    assert pairs == {(434, 435), (532, 533), (550, 551), (566, 567),
                     (568, 569), (600, 601)}
    return pairs


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    for cost in (4, 6):
        next_pairs(q, g, cost)
