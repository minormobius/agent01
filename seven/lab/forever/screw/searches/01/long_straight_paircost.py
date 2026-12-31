"""Any extension through these six centers must change four old positions."""

from long_straight_pair6 import verify, read, together, complete, repair, start
from long_straight_cost6 import requirements, exclude_small
from long_straight_all147 import classify


def cost(q, g, scopes):
    assert list(map(len, scopes)) == [47, 43, 37]
    assert not scopes[1] & (scopes[0] | scopes[2])
    data = {"reflections": read("paircost")}
    rules = requirements(q[:617], g[:847], data)
    print("excluded three changes, nodes", exclude_small(scopes, rules, 3))
    supports = []
    nodes = exclude_small(scopes, rules, 4, supports=supports)
    assert len(supports) == len(set(supports)) == 350
    print("four-change supports, nodes", len(supports), nodes)
    return supports


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    classify(q, g)
    cost(q, g, verify(q, g))
