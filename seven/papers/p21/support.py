"""Sharp exponential growth of a set inducing minimum degree five in {3,7}.

All weights doubled. Work in Z[r], where r^3=r+1 and r>1. A triple
represents a+b r+c r^2. The only comparisons use an isolating interval.
"""

from itertools import product

if not __debug__:
    raise RuntimeError("Run with assertions enabled")
D = 10**15
LO = 1324717957244746
HI = LO + 1
assert D < LO and LO**3 - LO * D**2 - D**3 < 0 < HI**3 - HI * D**2 - D**3
Z = (0, 0, 0)


def positive(v):
    a, b, c = v
    if v == Z:
        return False
    lower = a * D * D + b * D * (LO if b >= 0 else HI) + c * (LO if c >= 0 else HI) ** 2
    upper = a * D * D + b * D * (HI if b >= 0 else LO) + c * (HI if c >= 0 else LO) ** 2
    assert lower > 0 or upper < 0
    return lower > 0


def plus(*terms):
    return tuple(map(sum, zip(*terms)))


def neg(t):
    return tuple(-v for v in t)


def scale(t):
    a, b, c = t
    return (b, b + c, a + c)


# Index by total inward neighbors, active inward neighbors, then
# active lateral neighbors (0, 1, 2). The two-inward type is B.
weights = {
    (1, 0): [(2, 0, 0)] * 3,
    (1, 1): [(0, 0, 2), (0, 1, 2), (0, 2, 0)],
    (2, 0): [(2, 0, 0)] * 3,
    (2, 1): [(0, 0, 2), (1, 0, 1), (2, 0, 0)],
    (2, 2): [(2, 2, 0), (2, 1, 0), (2, 0, 0)],
}


def weight(deg, p, k, active):
    return weights[deg, p][k] if active else Z


def transitions():
    # Left and right states straddle the current parent y.
    # a,b are the preceding and current B flags. x,y,z are the
    # activity bits of three consecutive sites on the current ring.
    # u is the last private child of the preceding parent.
    for a, b, x, y, z, u, left, right in product((0, 1), repeat=8):
        if a and b:
            continue
        for private in product((0, 1), repeat=2 - b):
            row = (left, *private, right)
            # Count left shared child and each private child. The next
            # block counts the shared child on the right.
            new = weight(2, x + y, u + private[0], left)
            for k, v in enumerate(private, 1):
                new = plus(new, weight(1, y, row[k - 1] + row[k + 1], v))
            for p in range(2 + b) if y else [0]:
                if y and p + x + z + sum(row) < 5:
                    continue
                old = weight(1 + b, p, x + z, y)
                yield (
                    (a, x, y, u, left),
                    (b, y, z, private[-1], right),
                    plus(new, neg(scale(old))),
                )


def certificate():
    arcs = list(transitions())
    states = {v for a, b, _ in arcs for v in (a, b)}
    assert (len(states), len(arcs)) == (32, 482)
    for row in weights.values():
        for v in row:
            assert not positive(plus((2, 0, 0), neg(v)))
            assert not positive(plus(v, (-5, 0, 0)))
    # Construct potentials and check each inequality separately.
    h = dict.fromkeys(states, Z)
    for _ in states:
        for a, b, c in arcs:
            if positive(plus(h[b], neg(h[a]), neg(c))):
                h[b] = plus(h[a], c)
    slack = [plus(c, h[a], neg(h[b])) for a, b, c in arcs]
    assert all(not positive(neg(t)) for t in slack)
    print(
        len(states),
        "states,",
        len(arcs),
        "transitions,",
        slack.count(Z),
        "tight. No negative slack.",
    )
    print("Lambda in trillionths", LO**2 * 10**12 // D**2, HI**2 * 10**12 // D**2 + 1)
    print("Potential triples in lexicographic bit order")
    for state in sorted(states):
        print("".join(map(str, state)), *h[state])


rules = {"AB": "1111", "AABA": "1111000111", "BAA": "1100111"}


def runweight(w):
    return plus(
        *(
            weight(1 + (c == "B"), 1 + (c == "B"), (k > 0) + (k < len(w) - 1), 1)
            for k, c in enumerate(w)
        )
    )


def sharp():
    # Five consecutive active A sites in ring one. At the root these
    # are the complement of the two selected children in either order.
    # Every active child has all inward neighbors active.
    assert len("AAAAA") == 5
    M = []
    for w, mask in [("AAAAA", "11110001100111"), *rules.items()]:
        child = "B".join("A" * (1 + (v == "A")) for v in w)
        assert len(child) == len(mask)
        bits = list(map(int, "0" + mask + "0"))
        cursor = 0
        for k, c in enumerate(w):
            d = 1 + (c == "B")
            l = (k > 0) + (k < len(w) - 1)
            assert d + l + sum(bits[cursor : cursor + 5 - d]) == 5
            cursor += 4 - d
        assert cursor == len(bits) - 1
        active = "".join(c if m == "1" else "." for c, m in zip(child, mask))
        runs = active.replace(".", " ").split()
        assert set(runs) <= rules.keys()
        print(w, "->", active)
        if w == "AAAAA":
            assert runs == ["AABA", "AB", "BAA"]
            continue
        assert plus(*(runweight(u) for u in runs)) == scale(runweight(w))
        M.append([runs.count(k) for k in rules])
    assert M == [[0, 1, 0], [0, 1, 1], [1, 0, 1]]
    print("Run substitution matrix", M)
    count = [1, 1, 1]
    for n in range(2, 16):
        print(
            "Ring",
            n,
            "runs",
            count,
            "active",
            sum(k * len(w) for k, w in zip(count, rules)),
        )
        count = [sum(k * x for k, x in zip(count, col)) for col in zip(*M)]


if __name__ == "__main__":
    certificate()
    sharp()
