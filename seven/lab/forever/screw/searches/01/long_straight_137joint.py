"""One more than the locally maximal 136-fan assignment on the same disk."""

from long_straight_switch6 import (exchange, grow, together, complete, repair, start,
                                   read, choose, third, identify6, check_pairs)
from long_straight_19 import circle
from check import Q, rat, add, sub, norm2


def gain(q, g):
    p, f = exchange(q, g, *grow(q, g), read("switch6")[0])
    assert [tri for tri in f if 292 in tri and max(tri) >= 1002] == [
        (292, 628, 1057), (292, 692, 1057)]
    # Set the 292 bridge tips on the unit circles about their old edges.
    for i, j, a, x in [(385, 106, 628, 617), (434, 107, 692, -3)]:
        assert tuple(sorted((292, i, j))) in f[:847] and (292, i, a) in f
        u, v = sub(p[i], p[292]), sub(p[j], p[292])
        p[a] = add(p[292], circle(u, v, 1, rat(abs(x), 1000), 1 if x > 0 else -1))
    p[1057] = third(p[292], p[628], p[692], 1)

    # Fit 305 with the opposite root. The guide at 542 nearly returns
    # the tip to 199. Both old and new triangles stay in the pair tests.
    for i, a, guide in [(413, 677, [7812683426, 7249074870, -20662215176]),
                        (542, 894, [18058948967, 2236885003, -16851193887])]:
        assert (305, i, a) in f and sum(a in t for t in f) == 1
        p[a] = choose([p[305], p[i]], guide, 10**10)
    dist = norm2(sub(p[894], p[199]))
    assert 54**2*Q < 10**10*dist.lo <= 10**10*dist.hi < 61**2*Q
    print("squared distance 894 to 199", dist.lo/Q, dist.hi/Q)
    k = len(p)
    p.append(third(p[305], p[677], p[894], -1))
    f.extend([(305, 677, k), (305, 894, k)])
    counts = identify6(p, f)
    missing = {234, 235, 247, 311, 334, 338, 345, 354, 366, 375}
    assert {i for i, n in counts.items() if n == 7} == set(range(379))-missing
    check_pairs(p, f, {628, 692, 1057, 677, 894, k})
    return p, f


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    gain(*together(*complete(*repair(*start()))))
