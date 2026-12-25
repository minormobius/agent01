"""Independent lifts of D130. Exact finite-state proof through all depths."""

from lifts import cuts, read, links, step, local, json

# A prefix and two return paths per orientation. Each path lists the vertices
# visited AFTER the starting vertex, including the last.
LOOPS = {
    1: (
        [78, 26, 13, 47, 81],
        [224, 598, 1576, 1909, 1911, 1913, 1915, 1530, 580, 217, 79, 46, 80, 47, 81],
        [136, 599, 974, 2156, 2154, 2152, 2150, 1535, 946, 357, 132, 46, 80, 47, 81],
    ),
    -1: (
        [45, 25, 12, 43, 124],
        [336, 891, 1446, 1803, 1801, 1799, 1464, 555, 208, 75, 43, 124],
        [205, 335, 1442, 1701, 1699, 1697, 1475, 559, 209, 126, 75, 43, 124],
    ),
}
START = (130, 573, 2)


def patch(L, labels):
    data = json.loads((local / "D130.json").read_text())
    S = set(map(int, data["U"]))
    assert (data["r"], data["p"]) == START[:2] and len(S) == 77
    U = {130: ()}
    todo = [130]
    for i in todo:
        for j in L[i]:
            if j not in S:
                continue
            w = step(i, j, U[i], labels)
            if j not in U:
                todo.append(j)
                U[j] = w
            assert U[j] == w
    assert U.keys() == S and max(map(len, U.values())) == 1
    assert U[1965] == U[1966] == (-49,)
    return U


def choices(L, labels, o, state):
    i, j, m = state
    link = L[i]
    for a in range(m):
        k = link[(link.index(j) + o * (3 + a)) % 7]
        if k is not None:
            yield (k, i, 2 if a == m - 1 else 3), labels.get((i, k), 0)


def cycles(L, labels, o):
    def walk(state, path):
        letters = []
        for v in path:
            ((state, letter),) = [
                x for x in choices(L, labels, o, state) if x[0][0] == v
            ]
            if letter:
                letters.append(letter)
        return state, letters

    prefix, a, b = LOOPS[o]
    t, c = walk(START, prefix)
    assert not c and len(prefix) == 5
    loops = []
    for arm in [a, b]:
        u, c = walk(t, arm)
        assert u == t and len(c) == 1 and len(arm) <= 15
        loops.append(c[0])
    assert abs(loops[0]) != abs(loops[1])
    print("Direction", o, "returns", t, "letters", loops, "lengths", len(a), len(b))

    return loops


def avoid(L, labels, U, o):
    # A nonempty word of length at least two needs only its last letter.
    # A negative test on every transition rules out any future cancellation.
    todo = [(START, 0, 0)]
    seen = set(todo)
    count = 0
    adj = {}
    for state, last, d in todo:
        if state not in adj:
            adj[state] = list(choices(L, labels, o, state))
        for nxt, letter in adj[state]:
            assert not letter or last != -letter
            count += 1
            end = letter or last
            depth = min(2, d + bool(letter))
            if depth < 2:
                assert U.get(nxt[0]) != ((end,) if depth else ())
            entry = (nxt, end, depth)
            if entry not in seen:
                todo.append(entry)
                seen.add(entry)
    print(
        "Direction",
        o,
        "states",
        len(todo),
        "transitions",
        count,
        "no cancellation or support hit",
    )


def run():
    z = read("D")
    L = links(z)
    labels = cuts("D", z)
    U = patch(L, labels)
    print(
        "Moving vertices by transport",
        [(w, sum(x == w for x in U.values())) for w in sorted(set(U.values()))],
    )
    for o in (1, -1):
        cycles(L, labels, o)
        avoid(L, labels, U, o)


if __name__ == "__main__":
    run()
