"""A substitution matching the active set on two complete rings about D130."""

from fractions import Fraction

from verify21 import here, json, load, prev, stars

words = {
    "S": "AAAAA",
    "T": "AABAABAABAABAA",
    "U": "AB",
    "V": "AAB",
    "W": "AAB",
    "X": "AABA",
    "Y": "ABA",
}
# Lower case reflects a rule, dots are single inactive children.
rules = {
    "S": "T",
    "T": "V.U..X...u.u...u.u...u.v",
    "U": "X",
    "V": "W..u",
    "W": "V.Y",
    "X": "V.U.v",
    "Y": "V.v",
}


def expand(symbol):
    code = rules[symbol.upper()]
    if symbol.islower():
        code = code[::-1].swapcase()
    return code


def word(symbol):
    text = words[symbol.upper()]
    return text[::-1] if symbol.islower() else text


def check_rules():
    for symbol in "STUVWXY":
        w = word(symbol)
        out = "".join(word(c) if c != "." else "." for c in expand(symbol))
        types = "B".join("AA" if c == "A" else "A" for c in w)
        assert len(types) == len(out)
        assert all(x == y or y == "." for x, y in zip(types, out))
        bits = [int(c != ".") for c in "." + out + "."]
        i, degrees = 0, []
        for k, c in enumerate(w):
            d = 1 + (c == "B")
            degrees.append(d + (k > 0) + (k + 1 < len(w)) + sum(bits[i : i + 5 - d]))
            i += 4 - d
        assert min(degrees) >= 5
        if symbol not in "UV":
            assert all(max(degrees[max(0, j - 1) : j + 2]) >= 6 for j in range(len(w)))
        print(symbol, w, "->", out, "degrees", degrees)
    matrix = [[rules[s].upper().count(c) for c in "UVWXY"] for s in "UVWXY"]
    assert matrix == [
        [0, 0, 0, 1, 0],
        [1, 0, 1, 0, 0],
        [0, 1, 0, 0, 1],
        [1, 2, 0, 0, 0],
        [0, 2, 0, 0, 0],
    ]
    print("Matrix", matrix)
    for t in [Fraction(1882269, 10**6), Fraction(1882270, 10**6)]:
        a = (t * t - 1) / 2
        v = [1, a, t * a - 1, t, 2 * a / t]
        assert min(v) > 0
        residual = [
            sum(u * b for u, b in zip(row, v)) - t * r for row, r in zip(matrix, v)
        ]
        assert all(r == 0 for i, r in enumerate(residual) if i != 2)
        assert -2 * t * residual[2] == t**5 - 2 * t**3 - 4 * t**2 + t + 2
        assert (residual[2] > 0) == (t == Fraction(1882269, 10**6))


def span(link, left, right):
    k = link.index(left)
    return [link[(k + j) % 7] for j in range(1, (link.index(right) - k) % 7)]


def seed():
    z = load()
    L = stars(len(z["X"]), z["T"])[0]
    motion = json.loads((here / "W.json").read_text())["U"]
    active = {int(i) for i, w in motion.items() if any(w)}
    ring = [214, 351, 573, 352, 215, 78, 45]
    assert L[130] == ring[-1:] + ring[:-1]
    ring2 = []
    for j, i in enumerate(ring):
        part = span(L[i], ring[j - 1], ring[(j + 1) % 7])
        assert len(part) == 4 and None not in part
        ring2.extend(part[:-1])
    assert len(set(ring2)) == 21
    assert active.intersection(ring) == set(ring[:5])
    assert active.intersection(ring2) == set(ring2[1:15])
    print("D130 first two rings", ring, ring2)
    # Keep each inner velocity and set only the proposed quiet child
    # to zero. This tests the old field, not all possible fields.
    mask = "." + "".join(word(c) if c != "." else "." for c in expand("T")) + "."
    assert z["Q"] == 10**220
    assert max(abs(a) for v in motion.values() for a in v) < 2 * 10**65
    conflicts = set()
    cursor = 0
    for k, i in enumerate(ring2[1:15], 1):
        row = span(L[i], ring2[k - 1], ring2[k + 1])
        assert len(row) == (4 if word("T")[k - 1] == "A" else 3)
        for j, c in zip(row, mask[cursor : cursor + len(row)], strict=True):
            if j is None or j not in active or c != ".":
                continue
            conflicts.add(j)
            dot = sum(
                a * (b - d) for a, b, d in zip(motion[str(i)], z["X"][j], z["X"][i])
            )
            if i == 571 and j == 1506:
                assert 89577 * 10**276 < -dot < 89578 * 10**276
            assert abs(dot) > 7 * 10**280
            print(
                "Freeze",
                j,
                "parent",
                i,
                "length derivative floor in billionths",
                dot // 10**276,
            )
        cursor += len(row) - 1
    assert cursor + 1 == len(mask)
    assert conflicts == {576, 1506, 1508, 1509, 1514, 1515, 1517}


def example(depth=8):
    n, T, h = prev.disk(depth)
    L = stars(n, T)[0]
    runs = [("S", L[0][:5])]
    active = {0}
    for d in range(1, depth + 1):
        nxt = []
        for symbol, row in runs:
            assert len(row) == len(word(symbol))
            assert all(h[i] == d for i in row)
            assert not active.intersection(row)
            active.update(row)
            if d == depth:
                continue
            out = []
            for k, i in enumerate(row):
                child = [j for j in L[i] if h[j] > d]
                (start,) = [j for j in child if L[i][L[i].index(j) - 1] not in child]
                s = L[i].index(start)
                child = [L[i][(s + j) % 7] for j in range(len(child))]
                assert len(child) == (4 if word(symbol)[k] == "A" else 3)
                if out:
                    assert out[-1] == child[0]
                out.extend(child[1:] if out else child)
            out = out[1:-1]
            for c in expand(symbol):
                if c == ".":
                    out = out[1:]
                else:
                    m = len(word(c))
                    nxt.append((c, out[:m]))
                    out = out[m:]
            assert not out
        runs = nxt
    degree = {i: len(active.intersection(L[i])) for i in active if h[i] < depth}
    assert min(degree.values()) >= 5
    assert [degree[i] for i in L[0][:5]] == [5, 7, 7, 7, 5]
    count = 0
    for i in active:
        if h[i] > depth - 3:
            continue
        link = L[i]
        sites = {i, *link}
        for a, b in zip(link, link[1:] + link[:1]):
            sites.update(set(L[a]) & set(L[b]))
        assert len(sites) == 15
        assert max(degree.get(j, 0) for j in sites) >= 6
        count += 1
    for o in [1, -1]:
        layer = [(0, L[0][2], 2)]
        for d in range(1, depth + 1):
            layer = [v for state in layer for v, _ in prev.choices(L, {}, o, state)]
            assert all(i not in active and h[i] == d for i, j, m in layer)
            assert len({i for i, j, m in layer}) == len(layer)
        print("Order", o, "quiet at depth", depth, len(layer))
    print("Sites checked against Theorem 4", count)
    print("Active by ring", [sum(h[i] == k for i in active) for k in range(depth + 1)])
    return sorted(active), sorted(i for i in degree if degree[i] >= 6)


if __name__ == "__main__":
    check_rules()
    seed()
    example()
