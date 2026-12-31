"""An eight-long star is forced within two steps. Integer sign and sector replay."""

from collections import defaultdict
from functools import cache
from itertools import product
from long_straight_words import V, tr, forbid, sat, catalogue, marks
from long_straight_thirteen import flags, rooted

symbols = "abcABC"
cuts = list(product(symbols, repeat=3))
index = {q: i for i, q in enumerate(cuts)}


def extensions(L):
    """All surviving sign words up to simultaneous sign reversal."""
    constraints = list(forbid(L))
    triple = [tr((i - 1) % 7, i, (i + 1) % 7) for i in V]
    unsigned = "".join(
        "c" if flags(rooted(L, i)) else "b" if i in marks(L) else "a" for i in V
    )

    def dfs(s):
        if len(s) == 7:
            yield "".join(
                letter.upper() if y > 0 else letter for letter, y in zip(unsigned, s)
            )
            return
        for v in (-1, 1):
            t = s + [v]
            fix = [("sign", (triple[0], -triple[i] * t[i])) for i in range(1, len(t))]
            if sat(constraints + fix):
                yield from dfs(t)

    yield from dfs([1])


def variants(word):
    for w in (word, word[::-1], word.swapcase(), word[::-1].swapcase()):
        for j in V:
            yield w[j:] + w[:j]


def agree(a, b):
    return a.isupper() == b.isupper() and (a + b).lower() in ("aa", "bb", "bc", "cb")


def population(bound):
    reps = []
    for L in catalogue():
        if len(L) > bound:
            break
        reps.extend(extensions(L))
    return reps, sorted({w for q in reps for w in variants(q)})


def transfer(W):
    """Edges from the preceding sector enter at positions 2,2,3 of F,D,D.
    Edges into the following sector leave at positions 0,6,0 of F,F,H.
    """
    matrices = {s: [0] * len(cuts) for s in symbols}
    compat = {s: [t for t in symbols if agree(s, t)] for s in symbols}

    def prefix(n):
        # Prefix of D has four entries. Prefixes of E,H have three.
        result = defaultdict(set)
        for w in {u[:n] for u in W}:
            for q in product(*(compat[x] for x in w[1:])):
                result[q].add(w[0])
        return result

    double = prefix(4)
    single = prefix(3)

    @cache
    def chain(b, c, i, j, k):
        # Choose the three second-ring vertices in order, from left to right.
        return {h for d in double[i, b, c] for e in single[j, d] for h in single[k, e]}

    for w in W:
        for b, c in product(symbols, repeat=2):
            ends = chain(b, c, *w[3:6])
            bitset = sum(1 << index[w[0], w[6], h] for h in ends)
            if bitset:
                for s, a in product(compat[w[1]], compat[w[2]]):
                    matrices[s][index[a, b, c]] |= bitset
    return matrices


def compose(A, B):
    def reach(bits):
        result = 0
        while bits:
            mask = bits & -bits
            result |= B[mask.bit_length() - 1]
            bits ^= mask
        return result

    return [reach(row) for row in A]


def closed(M, w):
    P = M[w[0]]
    for s in w[1:]:
        P = compose(P, M[s])
    return sum((row >> i) & 1 for i, row in enumerate(P))


def run():
    reps, W = population(7)
    assert (len(reps), len(W)) == (27, 616)
    print("representatives and labeled words", len(reps), len(W))
    M = transfer(W)
    counts = [sum(r.bit_count() for r in M[s]) for s in symbols]
    assert counts == [3392, 2889, 531] * 2
    print("transfer counts", counts)
    assert all(closed(M, w) == 0 for w in W)
    print("closed central words", 0)
    # A direct control with every sign free, preserving the same marked and
    # selected edge letters. Erase case and make each entry positive.
    relaxed = transfer(sorted({w.upper() for w in W}))
    assert any(closed(relaxed, w.upper()) for w in reps)
    print("without fold signs, closure possible")
    # A positive control for the same transfer with a larger local alphabet.
    r8, W8 = population(8)
    assert (len(r8), len(W8)) == (105, 2184)
    assert closed(transfer(W8), "ACaACAa") == 119
    print("allowing eight, 119 returning states at control word")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    run()
