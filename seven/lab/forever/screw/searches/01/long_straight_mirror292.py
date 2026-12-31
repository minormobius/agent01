"""If 20 positions stay fixed, changing 292 prevents its own completion."""

from long_straight_after6 import reduce_sets, six, together, complete, repair, start
from long_straight_fiveofsix import root, refine, reflected, edges, norm2, sub, read
from long_straight_pair6 import tests
from long_straight_paths import pierces
from long_straight_locks6 import exclude
from long_straight_528 import factored


def guard(q, g):
    p, f = q[:617], g[:847]
    anchors = [106, 107, 434]
    es = edges(f)
    w = reflected(p, 292, anchors, es)
    w[292] = refine(w[292], *(p[j] for j in anchors))
    assert norm2(sub(w[292], p[292])).lo > 0
    assert {(106, 385), (291, 385), (292, 385), (106, 291)} <= es
    a = (w[106], w[292], w[291])
    w[385] = refine(root(*a, 1), *a)
    case = (45, 77, 106, 291, 385)
    assert pierces(w, tests(f, [case]))
    w[385] = refine(root(*a, -1), *a)
    t, used = exclude(w, f, read("mirror292"), cover=factored)
    assert t == 292
    fixed = (used | set(anchors) | set(case)) - {292, 385}
    assert fixed == {9, 10, 45, 77, 105, 106, 107, 130, 175, 198, 244,
                     291, 304, 305, 345, 393, 413, 434, 551, 566}
    print("fixed positions", len(fixed), sorted(fixed))
    return fixed


def include292(q, g, found):
    fixed = guard(q, g)
    survivors = [s for s in found if 292 not in s or not fixed.isdisjoint(s)]
    assert len(found) == 108 and len(survivors) == 92
    print("six-site candidates after requiring 292 too", len(survivors))
    return survivors


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    include292(q, g, reduce_sets(q, g, six(q, g)))
