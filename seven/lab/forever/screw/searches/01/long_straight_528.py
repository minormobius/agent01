"""At 319 the reflected position of 528 still excludes the entire fan."""

import json
from pathlib import Path
from itertools import product

from long_straight_140 import complete, repair, start, improve, classify
from long_straight_cost6 import requirements, exclude_small
from long_straight_locks6 import exclude, joint, edges, collision
from long_straight_repair6 import reflected
from check import I, rat, add, sub, scale, cross, dot


def factored(p, left, right, rows, *, test, depth_limit):
    def retry(w, tests, l, r):
        # On chart +1, x=0 would identify the tip with its old opposite.
        # When both labels are in a volume, subtract the old column and
        # divide by the strictly positive x/(1+x*x).
        delta = {}
        for tip, (t, j, k), (chart, s, a, b) in (
                (617, left[0], l), (618, right[0], r)):
            if chart == 1:
                u, v = sub(w[j], w[t]), sub(w[k], w[t])
                z = add(scale(sub(u, scale(v, rat(2))), I(a, b)),
                        scale(cross(u, v), rat(2*s)))
                delta[tip] = k, z
        signs = {}
        for row in tests:
            for key, _ in row:
                if key in signs:
                    continue
                columns = []
                for i in key[1:]:
                    if i in delta and delta[i][0] in key:
                        columns.append(delta[i][1])
                    else:
                        columns.append(sub(w[i], w[key[0]]))
                u, v, z = columns
                d = dot(u, cross(v, z))
                signs[key] = 1 if d.lo > 0 else -1 if d.hi < 0 else 0
        return bool(collision(tests, signs))

    return joint(p, left, right, rows, test=test, depth_limit=depth_limit, retry=retry)


def reflected_rule(p, f):
    anchors = [213, 319, 529]
    w = reflected(p, 528, anchors, edges(f))
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    t, scope = exclude(w, f, data, cover=factored)
    assert t == 319 and 528 in scope
    # If 528 changes and all anchors stay fixed, reflection is forced.
    # Agreement on the rest of this scope would then give a contradiction.
    return (scope - {528}) | set(anchors)


def check(q, g, scopes):
    p, f = q[:617], g[:847]
    data = json.loads(Path(__file__).with_name("long_straight_140.json").read_text())
    rules = requirements(p, f, data)
    rules[528].append(reflected_rule(p, f))
    supports = []
    nodes = exclude_small(scopes.values(), rules, 11, supports=supports)
    common = {252, 396, 532, 533, 571}
    groups = ([(234, 386), (234, 590), (590, 591)],
              [(278, 447), (282, 548), (444, 445), (446, 447), (598, 599)],
              [(528, 529), (318, 584), (584, 585)])
    expected = {tuple(sorted(common.union(*choices))) for choices in product(*groups)}
    assert len(supports) == len(expected) == 45 and set(supports) == expected
    print("nodes and eleven-position candidates", nodes, len(expected))
    return rules


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = improve(*complete(*repair(*start())))
    check(q, g, classify(q, g))
