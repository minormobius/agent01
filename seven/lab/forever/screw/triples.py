"""Replay section 2 of triples.md. Python 3.10+, standard library only."""

from itertools import combinations, product


def planar(pairs):
    """A matching in cyclic order is noncrossing iff adjacent pairs cancel."""
    stack = []
    for label in pairs:
        if stack and stack[-1] == label:
            stack.pop()
        else:
            stack.append(label)
    return not stack


def orders():
    # At A read AB, AC, AD counterclockwise. This fixes a reflection.
    # AC receives strand 3 and AD receives strand 0 of the same copy.
    # Try both possible orders at each exit, independently.
    for pos in combinations(range(8), 4):
        for p, q in product(((0, 1, 2, 3), (3, 2, 1, 0)), repeat=2):
            it = {"P": iter(p), "Q": iter(q)}
            word = "".join("P" if i in pos else "Q" for i in range(8))
            band = [(c, next(it[c])) for c in word]
            if not planar((c, i // 2) for c, i in band):
                continue  # B joins 0 to 1, and 2 to 3
            a = [(c, 1 if i == 2 else i) for c, i in band]  # A joins 1 to 2
            for ac, ad in product(("PQ", "QP"), repeat=2):
                if planar(a + [(c, 3) for c in ac] + [(c, 0) for c in ad]):
                    yield word, band


def check():
    result = {}
    for word, band in orders():
        assert all([i for c, i in band if c == d] == list(range(4)) for d in "PQ")
        if word[0] == "Q":
            continue  # swap the names of the copies
        signs = [
            (band.index(("P", i)) < band.index(("Q", i))) ^ bool(i % 2)
            for i in range(4)
        ]
        changes = tuple(i for i in range(1, 4) if signs[i] != signs[i - 1])
        assert not changes or 2 in changes
        result[word] = changes
    assert result == {"PPPQQQQP": (1, 2), "PQQPPQQP": (), "PQQQQPPP": (2, 3)}
    for word, changes in sorted(result.items()):
        print(word, changes)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
