"""Exactly 25 of the 56 one-point gaps close with these bridges fixed."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_sprout import (
    attach, build, choose, edges, faces, I, Q, rat, refit, separated, sub,
)
from long_straight_gates import terms, valid, volume


def check(p, f, g, data):
    degree = Counter(i for face in f for i in face)
    todo = {i for i, n in degree.items() if n == 3}
    assert len(todo) == 56
    result = Counter()
    chosen = []
    q = list(p)
    for t, pos, neg in data:
        todo.remove(t)
        a, b = [v[-1] for v in g[len(f):] if t in v]
        k = len(q)
        pair = [(t, a, k), (t, b, k)]
        accepted = []
        for sign, case in ((1, pos), (-1, neg)):
            tip = choose([q[j] for j in (t, a, b)], sign, 1)
            w = q + [tip]
            if case:
                assert 379 in case
                test = [k if i == 379 else i for i in case]
                valid(test, g+pair, edges(g+pair))
                z = [volume(*(w[j] for j in key))*rat(s) for key, s in terms(*test)]
                assert all(all(x.lo > 0 for x in group) or all(x.hi < 0 for x in group)
                           for group in (z[:2], z[2:]))
                continue
            # Check every surviving sign against the original bridge patch.
            # Also check one selection per site against all earlier selections.
            for n, u in enumerate(pair):
                pool = g + pair[:n] + ([] if accepted else chosen)
                for v in pool:
                    common = sorted(set(u) & set(v))
                    for mask in range(1 << len(common)):
                        drop = {j for i, j in enumerate(common) if mask >> i & 1}
                        left, right = set(u)-drop, set(v)-(set(common)-drop)
                        assert separated([sub(w[i], w[j]) for i in left for j in right]), (t, sign, u, v)
            accepted.append(tip)
        result[len(accepted)] += 1
        if accepted:
            q.append(accepted[0])
            chosen.extend(pair)
    assert not todo and result == {0: 31, 1: 19, 2: 6}
    print("zero, one, two signs / vertices, edges, faces",
          result[0], result[1], result[2], len(q), len(edges(g+chosen)), len(g+chosen))
    assert (len(q), len(edges(g+chosen)), len(g+chosen)) == (404, 915, 512)


def verify():
    here = Path(__file__)
    base = json.loads(here.with_name("long_straight_sprout.json").read_text())
    data = json.loads(here.with_suffix(".json").read_text())
    for k, e in ((rat(1, 10**6), 0), (rat(0), 5*Q//10**6)):
        p, h, _ = build(k)
        f = faces(h)
        q = refit(p, f, base["changes"])
        w, g = attach([[I(x.lo-e, x.hi+e) for x in v] for v in q], f, base["tips"])
        check(w, f, g, data)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
