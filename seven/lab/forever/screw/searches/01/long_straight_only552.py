"""Sharp support theorem for 235 and 236 alone, independent of the other stars."""

from long_straight_turn588 import (force588, together, complete, repair, start,
                                   read, scope)
from long_straight_turn590 import force590
from long_straight_turn592 import force592
from long_straight_pairfour import roots
from long_straight_pair6 import project, clash
from long_straight_twomove import repair_pair
from long_straight_cost6 import requirements, exclude_small
from long_straight_compat6 import partition


def unique(q, g):
    p, f = q[:617], g[:847]
    a, b = read("pair6")[2:4]
    links = partition(g)
    for t, (left, right, _) in zip((235, 236), (a, b)):
        assert left[0][0] == right[0][0] == t
        assert {i for i, j, k in g[847:1232] if j == t and k in links[t]} | {
            j for i, j, k in g[847:1232] if i == t and k in links[t]
        } == {left[0][1], right[0][1]}
    clash(p, f, project(p, f, a), project(p, f, b))
    original = scope(a) | scope(b)
    # Exclude zero and one change, then exhibit a placement moving 552/553.
    repair_pair(q, g, [None, original])

    rules = requirements(p, f, {"reflections": read("paircost")+read("fivepins")+read("sixpins")})
    pairs = []
    nodes = exclude_small([original], rules, 2, supports=pairs)
    print("two-site candidates, nodes", len(pairs), nodes)
    assert len(pairs) == len(set(pairs)) == 24
    remaining = set(pairs)
    for i, j, rows in read("pairfour"):
        if tuple(sorted((i, j))) in remaining:
            # Only these two sites could differ. This argument needs no
            # hypotheses on the four other stars or on their new tips.
            roots(p, f, i, j, rows, set())
            remaining.remove(tuple(sorted((i, j))))
    assert remaining == {(552, 553), (588, 589), (590, 591), (592, 593)}
    print("after discrete pairs", sorted(remaining))
    for check in [force592, force590, force588]:
        used = check(q, g)
        remaining = {s for s in remaining if used.intersection(s)}
        print("after", check.__name__, sorted(remaining))
    assert remaining == {(552, 553)}


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    unique(*together(*complete(*repair(*start()))))
