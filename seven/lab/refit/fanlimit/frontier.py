"""Test every unfinished fan of the new fit with all 1,562 sites held fixed."""

import json, sys
from collections import Counter
from itertools import combinations
from functools import lru_cache
from refit_fans import attach, B, here, triangles, links
from fans import n, orientation, third_balls, D
from remaining import hits
from clearance import clearance

sys.path.insert(0, str(here.parent))
from closure.bounds import exclusion


def crossing(x, b, added, tri):
    for f in added:
        for g in tri:
            if any(
                max(x[v][k] for v in f) < min(x[v][k] for v in g)
                or max(x[v][k] for v in g) < min(x[v][k] for v in f)
                for k in range(3)
            ):
                continue
            for u, t in [(f, g), (g, f)]:
                for e in combinations(u, 2):
                    if not hits(x, e, t):
                        continue
                    labels = list(e) + list(t)
                    assert len(set(labels)) == 5
                    signs = {
                        (-1) ** d
                        * (1 if d < 2 else -1)
                        * orientation(*(b[v] for v in labels[:d] + labels[d + 1 :]))
                        for d in range(5)
                    }
                    assert len(signs) == 1
                    return set(labels)
    return None


def minimum(supports):
    # Select an unhit row, try each of its labels and remove all rows it hits.
    groups = sorted(set(map(frozenset, supports)), key=lambda t: (len(t), sorted(t)))

    @lru_cache(None)
    def solve(g):
        if not g:
            return 0
        i = min(g, key=lambda v: len(groups[v]))
        return 1 + min(
            solve(tuple(v for v in g if k not in groups[v])) for k in groups[i]
        )

    return solve(tuple(range(len(groups))))


def main():
    Y, _, _, _, _, _, index = attach()
    present = set(index)
    T = sorted([t for t in triangles if set(t) <= present], key=max)
    trees = json.loads((here / "pairs.json").read_text())
    results = []
    for m, row in enumerate(Y):
        y = [row[index[v]] if v in present else (0, 0, 0) for v in range(n)]
        x = [tuple(z * D // B for z in p) for p in y]
        balls = [(p, 2) for p in x]
        stats = Counter()
        report = {}
        guards = {}
        for i in range(232, 617):
            gap = links[i] - present
            if not gap:
                continue
            if len(gap) == 2:
                support = set()
                exclusion(y, i, present, trees[str(i)][m], support, Counter())
                guards[i] = support
                report[i] = "pair"
                stats["pair"] += 1
                continue
            (j,) = gap
            l, r = sorted(links[j] - {i})
            assert {i, l, r} == links[j] and {i, l, r} <= present and {l, r} <= links[i]
            support = {l, r}
            pts = third_balls(balls[i], [balls[l]], [balls[r]])
            if not pts:
                report[i] = "length"
                stats["length"] += 1
                guards[i] = support
                continue
            added = [t for t in triangles if j in t]
            assert len(added) == 2
            ok = False
            for w in pts:
                x[j], balls[j] = w[0], w
                result = crossing(x, balls, added, T)
                if result is None:
                    assert not ok and m == 3 and i == 330 and j == 1421 and w[1] < 10**6
                    ids = sorted(present) + [j]
                    extra = dict(
                        P=[v * 10**14 // D for v in w[0]],
                        T=[[ids.index(k) for k in t] for t in added],
                    )
                    clearance({"Q": D, "X": x}, T + added, 400, 400)
                    print("D fits", i, j, w)
                    ok = True
                else:
                    support.update(v for v in result if v in present and v >= 617)
            report[i] = "fits" if ok else "contact"
            if ok:
                stats["fits"] += 1
            else:
                guards[i] = support
                stats["contact"] += 1
        assert len(guards) == 61 - (m == 3)
        assert stats == Counter(
            length=12, contact=47 - (m == 3), fits=int(m == 3), pair=2
        )
        assert minimum(guards.values()) == 47
        results.append(report)
        print("ABCD"[m], dict(stats), "cover minimum 47", flush=True)
    assert results[0] == results[1] == results[2] and {
        i for i in results[3] if results[0][i] != results[3][i]
    } == {330}
    file = here.parents[2] / "explore/frontier.json"
    data = (
        json.dumps(dict(reasons=results[0], last=extra), separators=(",", ":")) + "\n"
    )
    if "--write" in sys.argv:
        file.write_text(data)
    if file.exists():
        assert file.read_text() == data


if __name__ == "__main__":
    main()
