"""At the four marks, test every gap of the 341-star sheet."""

import json
from ripple import joined, here, apply, B, triangles, links
from frontier import crossing, exclusion, minimum
from fans import D, n, third_balls
from collections import Counter


def main():
    Y, _, plan, _, _, change, index, _ = joined()
    for data, stage in [("ripple", 338), ("lever", 339), ("twins", 341)]:
        Y, _, plan, _, T, change, index = apply(
            Y,
            plan,
            change,
            index,
            json.loads((here / (data + ".json")).read_text()),
            stage=stage,
        )
    present = set(index)
    T = sorted([t for t in triangles if set(t) <= present], key=max)
    for m, row in enumerate(Y):
        x = [
            tuple(z * D // B for z in row[index[v]]) if v in present else (0, 0, 0)
            for v in range(n)
        ]
        balls = [(p, 3) for p in x]
        stats = Counter()
        guards = {}
        for i in range(232, 617):
            gap = links[i] - present
            if not gap:
                continue
            if len(gap) == 2:
                assert i == 404
                y = [row[index[v]] if v in present else (0, 0, 0) for v in range(n)]
                guards[i] = set()
                exclusion(
                    y,
                    i,
                    present,
                    json.loads((here / "pairs.json").read_text())[str(i)][m],
                    guards[i],
                    Counter(),
                )
                stats["pair"] += 1
                continue
            (j,) = gap
            l, r = sorted(links[j] - {i})
            assert {i, l, r} == links[j] and {i, l, r} <= present and {l, r} <= links[i]
            guards[i] = {l, r}
            pts = third_balls(balls[i], [balls[l]], [balls[r]])
            if not pts:
                stats["length"] += 1
                continue
            added = [t for t in triangles if j in t]
            assert len(added) == 2
            for w in pts:
                x[j], balls[j] = w[0], w
                result = crossing(x, balls, added, T)
                assert result is not None
                guards[i].update(v for v in result if v in present and v >= 617)
            stats["piercing"] += 1
        assert stats == Counter(pair=1, length=13, piercing=30)
        assert len(guards) == 44
        assert all(k in present and k >= 617 for g in guards.values() for k in g)
        cost = minimum(guards.values())
        assert cost == 37
        print("mark", "ABCD"[m], stats, "cover", cost)


if __name__ == "__main__":
    main()
