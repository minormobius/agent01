"""Enclose both supplementary tests on every full-root depth-six viewer hit."""

from math import isqrt
import csv
import io
import sys
from balls import F, cases, graph, here, json, levels, source, scores

den = 10**12
err = 10**380


def term(a, b):
    # Enclose the eighth root of the squared-speed ratio in units of 1/den.
    def lower(x, y):
        return min(den, isqrt(isqrt(isqrt((x * den**8) // y))))

    return lower(a - err, b + err), min(den, lower(a + err, b - err) + 1)


def link_orders(data, adj):
    after = [{} for _ in adj]
    for a, b, c in data["T"][:2240]:
        for i, j, k in ((a, b, c), (b, c, a), (c, a, b)):
            assert j not in after[i]
            after[i][j] = k
    links = {}
    for i, neighbors in enumerate(adj):
        if len(neighbors) != 7:
            continue
        row = [min(neighbors)]
        for _ in range(6):
            row.append(after[i][row[-1]])
        assert after[i][row[-1]] == row[0] and set(row) == neighbors
        links[i] = row
    return links


def rows(tag, folder, center, parent, show=None):
    data = json.loads((source / folder / "frame.json").read_text())
    adj = graph(data)
    v = json.loads((here / (tag + ".json")).read_text())
    s = [sum(a * a for a in p) for p in v]
    assert all(a > 10**412 for a in s)
    hits = [
        [j, r]
        for n, full, j, r, lo, hi in scores(adj, v)
        if n == 6 and full and hi < F(7, 2) ** 8
    ]
    hits.remove([center, parent])
    hits.insert(0, [center, parent])
    assert len(hits) == (56 if tag == "C" else 83)
    links = link_orders(data, adj)
    for idx, (c, r) in enumerate(hits, 1):
        shell = {i for i, h in levels(adj, c, 2).items() if h == 2}
        arms = []
        for direction in (1, -1):
            for p in links[r]:
                for count in (2, 3):
                    # p represents the parent for A or left parent for B.
                    step = [(r, p, count)]
                    for _ in range(4):
                        children = []
                        for i, left, size in step:
                            if i not in links:
                                continue
                            order = links[i]
                            slot = order.index(left)
                            for k in range(size):
                                j = order[(slot + (k + 3) * direction) % 7]
                                children.append((j, i, 2 if k == size - 1 else 3))
                        step = children
                    outer = {j for j, _, _ in step}
                    assert len(outer) == len(step)
                    if outer & shell:
                        arms.append(outer)

        def cost(indices):
            terms = [term(s[i], s[r]) for i in indices]
            return tuple(sum(values) for values in zip(*terms))

        a, b = cost(adj[r])
        assert 0 < a <= b < 7 * den
        # 7 - sqrt(5) compared with both endpoints, by squaring.
        passed = (7 * den - b) ** 2 > 5 * den**2
        assert passed or (7 * den - a) ** 2 < 5 * den**2
        assert arms
        trial = [cost(row) for row in arms]
        low = min(t[0] for t in trial)
        high = min(t[1] for t in trial)
        assert low * 100 > den * (129 if tag == "C" else 204)
        if show is not None:
            i = min(range(len(trial)), key=lambda i: trial[i][1])
            show.append(
                dict(
                    first=a / den,
                    passes=passed,
                    cost=low / den,
                    vertices=sorted(arms[i]),
                    root=r,
                    center=c,
                )
            )
        yield (tag, idx, r, c, "yes" if passed else "no", a, b, len(arms), low, high)


def run():
    out = io.StringIO()
    w = csv.writer(out, lineterminator="\n")
    w.writerow(
        (
            "frame",
            "viewer_index",
            "root",
            "center",
            "first_ring_pass",
            "T1_lower",
            "T1_upper",
            "orientations",
            "level4_lower",
            "level4_upper",
        )
    )

    def decimal(x):
        return f"{x // den}.{x % den:012d}"

    for tag, folder, c, p, *_ in cases:
        table = list(rows(tag, folder, c, p))
        winners = [t[1] for t in table if t[4] == "yes"]
        print(
            tag,
            len(table),
            "first ring passes",
            len(winners),
            "viewer indices",
            winners,
        )
        best = min(table, key=lambda t: t[-2])
        print(
            "Smallest level-four sum between",
            decimal(best[-2]),
            "and",
            decimal(min(t[-1] for t in table)),
            "at index",
            best[1],
        )
        for row in table:
            w.writerow(
                [decimal(v) if j in (5, 6, 8, 9) else v for j, v in enumerate(row)]
            )
    target = here / "sectors.csv"
    if "--check" in sys.argv:
        assert target.read_text() == out.getvalue()
    else:
        target.write_text(out.getvalue())


if __name__ == "__main__":
    run()
