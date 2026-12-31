"""Joint single-gap placement with every bridge on the all147 disk."""

from long_straight_all147 import together, complete, repair, start, read
from long_straight_193 import choose, identify6, structure, third, check_pairs


def partition(g):
    links = structure(g)
    singles = {t: (a, b) for t, (n, a, b) in links.items() if n == 1}
    assert set(singles) == set(range(232, 379))
    tips = {i for pair in singles.values() for i in pair}
    assert len(tips) == 294
    assert {i for _, _, i in g[847:1232]} == set(range(617, 1002))
    return singles


def grow(q, g):
    assert (len(q), len(g)) == (1025, 1278)
    p, f = q[:1002], g[:1232]
    singles = partition(g)
    edges = {i: (a, b) for a, b, i in f[847:]}
    lookup = {e: i for i, e in edges.items()}
    data = read("compat6")
    used = set()

    def turn(i, guide):
        assert i not in used
        assert len(guide) == 3 and all(type(x) is int for x in guide)
        used.add(i)
        a, b = edges[i]
        p[i] = choose([p[a], p[b]], guide, 10**10)

    for t, sign, arms in data["fans"]:
        a, b = [lookup[i, j] for i, j, r in arms]
        assert {a, b} == set(singles.pop(t))
        for i, j, r in arms:
            turn(lookup[i, j], r)
        k = len(p)
        p.append(third(p[t], p[a], p[b], sign))
        f.extend([(t, a, k), (t, b, k)])
    for i, r in data["turns"]:
        turn(i, r)
    assert len(singles) == 12 and len(used) == 270+43
    # Preserve the original completed star at 304. Neither tip was turned.
    assert singles.pop(304) == (675, 676) and used.isdisjoint({675, 676})
    assert g[1256:1258] == [(304, 675, 1014), (304, 676, 1014)]
    k = len(p)
    p.append(q[1014])
    f.extend([(304, 675, k), (304, 676, k)])
    counts = identify6(p, f)
    assert {i for i, n in counts.items() if n == 7} == set(range(379))-singles.keys()
    print("remaining singles", sorted(singles))
    check_pairs(p, f, used | set(range(1002, len(p))))
    return p, f


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    grow(*together(*complete(*repair(*start()))))
