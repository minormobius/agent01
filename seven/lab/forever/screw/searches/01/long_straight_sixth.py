"""Optimal radius-six repair with the specified inner radius-three states."""

from long_straight_five import load, catalogue, compress, tests, check, disk


SIX = [
    (272, 276, 100, 102), (376, 380, 139, 141),
    (414, 417, 154, 156), (465, 469, 173, 175),
    (489, 494, 183, 185), (498, 504, 186, 189),
    (551, 554, 206, 208), (580, 582, 217, 219),
]


def verify():
    states, U, Q = catalogue()
    y, z = load("five"), load("sixth")
    assert check(states, U, Q, y, 5) == 1463
    assert check(states, U, Q, z, 6) == 3864
    assert y[:85] == z[:85]
    changes = [i for i in range(85, 232) if y[i] != z[i]]
    assert changes == [101, 141, 154, 175, 183, 187, 188, 206, 207, 218]
    print("ring-four changes", changes)

    E, W = compress(U, Q)
    _, obstruction = tests(E, W)
    used = set()
    for run in SIX:
        parents = obstruction(y[:232], 4, *run)
        assert used.isdisjoint(parents)
        used.update(parents)
    # Enlarge the sixth and seventh groups to include the neighbors
    # taken fixed in the single-change enumeration below.
    assert used.isdisjoint({190, 205, 209})

    t = disk(6)

    def exclude_single(a, b, left, right, fixed_group, sites, totals):
        assert set(range(left, right + 1)) <= set(fixed_group)
        assert set(sites) <= set(fixed_group)
        for i, total in zip(sites, totals, strict=True):
            # Other ring-four sites outside this group are unconstrained.
            req = [(j, W[y[v]][t[v].index(i)]) for j, v in enumerate(t[i])
                   if v < 85 or v in fixed_group]
            slots = [j for j, v in enumerate(t[i]) if a <= v <= b]
            count = 0
            reps = {}
            for k, w in enumerate(W):
                if all(E[w[j]][p] for j, p in req):
                    count += 1
                    reps[tuple(w[j] for j in slots)] = k
            print("site, states, projections", i, count, len(reps))
            assert (count, len(reps)) == total
            for k in reps.values():
                u = y[:232]
                u[i] = k
                obstruction(u, 4, a, b, left, right, report=False)

    exclude_single(498, 504, 186, 189, range(186, 191), range(186, 190),
                   [(224, 18), (7, 6), (35, 35), (23, 2)])
    exclude_single(551, 556, 206, 209, range(205, 210), range(206, 209),
                   [(64, 5), (2, 2), (24, 20)])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
