"""Potential on the two interleaved first rims. See forced.md."""

from itertools import product


def symbols():
    for v, e, left, right in product(range(2), repeat=4):
        if v and not (left or right):
            continue
        a = v and not (e and left)
        b = v and not (e and right)
        yield v, e, left, right, a, b


def compatible(v, forward, w, backward):
    # A forced projection needs an active target and cannot meet its opposite.
    return not (forward and (not w or backward) or backward and not v)


def graph():
    alphabet = list(symbols())
    # Each symbol ends on its right W. r is the length of the active
    # suffix on that parity of the rim, clipped at seven.
    letters = [
        (x, r) for x in alphabet for r in range(8) if bool(r) == bool(x[3])
    ]
    states = [
        (p, q)
        for p, q in product(letters, repeat=2)
        if compatible(p[0][0], p[0][5], q[0][0], q[0][4])
    ]
    index = {state: i for i, state in enumerate(states)}
    edges = []
    for i, ((x, r), q) in enumerate(states):
        y, _ = q
        for z in alphabet:
            v, e, left, right, a, b = z
            if x[3] != left or not compatible(x[0], x[4], v, b):
                continue
            if not compatible(y[0], y[5], v, a):
                continue
            # Append E, then W. An inactive E ends a run on W.
            t = min(7, r + 1) if e else 0
            length = min(7, t + 1) if right else 0
            j = index[q, (z, length)]
            for phase in range(3):
                end_w = (not e) and r >= 3
                end_e = (not right) and (t == 4 or (t == 6 and phase != 0))
                assert not (end_w and end_e)
                cost = e + right + end_w + end_e
                edges.append((3 * i + phase, 3 * j + (phase + 1) % 3, v, cost))
    return states, edges


def tight_word(states, edges):
    # A periodic word for the finite count. No geometry is assumed here.
    e = list(map(int, "110111101"))
    w = list(map(int, "110110110"))

    def letter(i):
        i %= 9
        left = w[i - 2]
        x = (1, e[i], left, w[i], not (e[i] and left), not (e[i] and w[i]))
        suffix = 0
        while suffix < 7:
            value = (w if suffix % 2 == 0 else e)[(i - 2 * (suffix // 2)) % 9]
            if not value:
                break
            suffix += 1
        return x, suffix

    path = [
        3 * states.index((letter(i - 2), letter(i - 1))) + i % 3 for i in range(10)
    ]
    total = 0
    for i, (source, target) in enumerate(zip(path, path[1:])):
        assert source % 3 == i % 3
        ((v, cost),) = [(v, c) for a, b, v, c in edges if a == source and b == target]
        assert v == 1 and cost == e[i] + w[i] + (i == 2)
        total += cost
    assert total == 14 and path[0] == path[-1]
    print("Nine-step cycle with 14 counted sites off the spine")


def check():
    states, edges = graph()
    n = 3 * len(states)
    d = [0] * n
    for it in range(n):
        changed = False
        for i, j, v, cost in edges:
            candidate = d[i] + 9 * cost - 14 * v
            if d[j] > candidate:
                d[j] = candidate
                changed = True
        if not changed:
            break
    # This last pass alone checks the potential on every transition.
    for i, j, v, cost in edges:
        assert 9 * cost - 14 * v >= d[j] - d[i]
    print(n, "states,", len(edges), "transitions,", it + 1, "passes")
    print("potential range", min(d), max(d))
    tight_word(states, edges)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
