"""Check the ten-site groups and every endpoint of the charge assignment."""

if not __debug__:
    raise RuntimeError("Enable assertions")

from develop import develop, patterns
from field import Q, alpha
from pathlib import Path
from bisect import bisect_right


def grid(m):
    return sorted([(k * alpha).frac() for k in range(-m, m + 1)] + [Q(1)])


def pairs(g):
    return zip(g, g[1:])


def phases(word, i):
    left, right = Q(0), Q(1)
    count = 0
    for k, c in enumerate(word, 1):
        count += int(c == "B")
        pos = count - k * alpha
        left = max(left, pos)
        right = min(right, pos + 1)
    assert left < right
    shift = i * alpha - word[:i].count("B")
    assert Q(0) <= left + shift < right + shift <= Q(1)
    return left + shift, right + shift


small = grid(8)


def enumerate_rows():
    rows = [set() for a in small[:-1]]
    spans = []
    for base in patterns():
        for word, i, c, D, U in develop(base):
            a, b = phases(word, i)
            spans.append((a, b))
            for k, (x, y) in enumerate(pairs(small)):
                if max(x, a) < min(y, b):
                    rows[k].add((c, D, U))
    end = Q(0)
    for a, b in sorted(spans):
        assert a <= end
        end = max(end, b)
    assert end == Q(1) and len(spans) == 487 and len(patterns()) == 10
    assert all(len(r) == 1 for r in rows)
    return [next(iter(r)) for r in rows]


rows = enumerate_rows()


def row(p):
    return rows[bisect_right(small, p) - 1]


offsets = [0, 1, 5, 6, 7, 13, 14, 15, 19, 20]
width = 21 * alpha - 8
starts = sorted(((j - 21) * alpha).frac() for j in offsets)
selected = [p for a in starts for p in (a, a + width)]


def sel(x):
    return bisect_right(selected, x) % 2


target = Q(10304, -284) / 389


def lower():
    mean = Q(0)
    mass = Q(0)
    pay = Q(0)
    assert selected == sorted(selected) and selected[-1] == Q(1)
    assert all(width <= (j * alpha).frac() <= 1 - width for j in range(1, 31))
    counts = []
    for j in offsets:
        p = ((j - 21) * alpha).frac()
        assert p + width <= small[bisect_right(small, p)]
        c, D, _ = row(p)
        counts.append(
            ((c - len(D)) // 2, [j + step for step in D if j + step in offsets])
        )
    assert sum(d for d, _ in counts) == 118 and sum(len(q) for _, q in counts) == 32
    assert all(abs(j) <= 10 for c, D, U in rows for j in D)
    print("Lower neighbors and tied partners per group", counts)
    for x, y in pairs(grid(31)):
        c, D, U = row(x)
        mean += c * (y - x)
        if sel(x):
            mass += y - x
            pay += (c - sum(1 - sel((x + d * alpha).frac()) for d in D)) * (y - x)
    assert mean == Q(-84, 288)
    assert mass == Q(-80, 210)
    assert pay == Q(-2144, 5628)
    assert (pay + (1 - alpha) * mean) / (mass + 1 - alpha) == target
    print("Mean, selected density, outer charge", mean, mass, pay)
    print("Sharp constant", target, "approximately", float(target))


def layout(m=27, h=12):
    edges = {}
    for kind, g in [(0, grid(m)), (1, grid(h))]:
        for k, (a, b) in enumerate(pairs(g)):
            c, D, U = row(a)
            for j in U if kind else D:
                if kind == 0 and j < 0:
                    continue
                slope = alpha if kind else Q(1)
                p = (a * slope + j * alpha).frac()
                q = p + (b - a) * slope
                assert Q(0) <= p < q <= Q(1)
                edges[kind, k, j] = ((a, b), (p, q))
    knots = sorted(set(z for e in edges.values() for r in e for z in r))
    assert set(small) <= set(knots)
    eq = [{} for _ in range(2 * (len(knots) - 1))]
    rhs = []
    for x in knots[:-1]:
        rhs.extend([target - row(x)[0]] * 2)
    # Interpolate the same endpoint values on the two phase intervals.
    # Add both ends for each cell separately to handle jumps.
    for i, edge in enumerate(edges.values()):
        for sign, (a, b) in zip((-1, 1), edge):
            for r in range(bisect_right(knots, a) - 1, bisect_right(knots, b) - 1):
                for rr, v in enumerate(knots[r : r + 2]):
                    t = (v - a) / (b - a)
                    d = eq[2 * r + rr]
                    for j, f in enumerate((1 - t, t)):
                        if f != Q(0):
                            d[2 * i + j] = d.get(2 * i + j, Q(0)) + sign * f
    return edges, eq, rhs


def check():
    edges, eq, rhs = layout()
    table = {}
    for line in Path(__file__).with_name("transfers.txt").read_text().splitlines():
        kind, k, j, a, b, n, c, d, m = map(int, line.split())
        key = kind, k, j
        assert key in edges and key not in table and n > 0 and m > 0
        table[key] = (Q(a, b) / n, Q(c, d) / m)
    values = []
    for key in edges:
        for x in table.get(key, (Q(0), Q(0))):
            assert Q(-1 - key[0]) <= x <= Q(1 - key[0])
            values.append(x)
    for r, v in zip(eq, rhs):
        assert sum((c * values[k] for k, c in r.items()), Q(0)) == v
    assert len(edges) == 438 and len(eq) == 168
    print(
        "Possible transfer intervals",
        len(edges),
        "nonzero",
        len(table),
        "of which downward",
        sum(k[0] for k in table),
        "endpoint checks",
        len(eq),
    )


if __name__ == "__main__":
    lower()
    check()
