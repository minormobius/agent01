"""Check the binary mass estimate and the named cycles in five.md."""

from itertools import product

# Bits are (V, E, W on the left, W on the right).
# A zero entry is implicit. Inactive V always has zero potential.
potential = {(1, 0, 0, 1): -2, (1, 0, 1, 0): -3, (1, 1, 0, 1): -2, (1, 1, 1, 1): -1}


def active_triple(site):
    return all(site[1:])


def allowed(x, y):
    """Moving two spine steps. The right W of x is the left W of y."""
    v, e, l, w = x
    q, f, u, r = y
    if u != w:
        return False
    if v and not (e and l) and not (q and f and r):
        return False
    if q and not (f and r) and not (v and e and l):
        return False
    return True


def mark(x, y):
    return active_triple(x) and not active_triple(y)


def transitions():
    sites = [x for x in product(range(2), repeat=4) if not x[0] or x[2] or x[3]]
    count = 0
    for x, y in product(sites, repeat=2):
        if allowed(x, y):
            count += 1
            v, e, _, w = y
            cost = e + w + mark(x, y)
            assert 3 * cost - 5 * v >= potential.get(y, 0) - potential.get(x, 0)
    assert (len(sites), count) == (14, 58)
    print(len(sites), "site types,", count, "transitions. Off-spine fraction >= 5/8.")


def cycle(e_bits, w_bits, expected):
    """Indices in spine order. Each rim step adds two."""
    e, w = list(map(int, e_bits)), list(map(int, w_bits))
    n = len(e)
    assert len(w) == n and n % 2 == 1
    sites = [(1, e[i], w[i - 2], w[i]) for i in range(n)]
    rim = [(t, i % n) for i in range(0, 2 * n, 2) for t in "EW"]
    assert len(set(rim)) == 2 * n
    bit = {("E", i): a for i, a in enumerate(e)}
    bit.update({("W", i): a for i, a in enumerate(w)})
    counts = {}
    for i, y in enumerate(sites):
        x = sites[i - 2]
        assert y[2] or y[3]
        assert allowed(x, y)
        # Also check the unused opposite projections on length-one edges.
        assert not (not all(sites[i - 1][1:4:2]) and not all(y[1:3]))
        if mark(x, y):
            end = rim.index(("W" if e[i] else "E", i))
            length = 0
            while bit[rim[end - length - 1]]:
                length += 1
            counts[rim[end - length]] = length
    assert counts == expected
    total = sum(e) + sum(w) + len(counts)
    print(n, "spine sites,", sum(e), "E,", sum(w), "W. Runs by start:", counts)
    return total


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    transitions()
    assert cycle("110111101", "110110110", {("E", 4): 5, ("E", 1): 5, ("W", 7): 3}) == 16
    assert cycle("011", "101", {("W", 0): 4}) == 5
