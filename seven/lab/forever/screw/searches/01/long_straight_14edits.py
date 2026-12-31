"""At least fourteen old positions must change to complete the seven fans."""

from itertools import product
from pathlib import Path
import json

from long_straight_528 import (improve, complete, repair, start, classify, check,
                               exclude_small, edges, reflected, exclude, factored)
from long_straight_disk4 import ball
from long_straight_disk5 import reference


def augment(p, f, scopes, rules, *, records=None):
    if records is None:
        records = json.loads(Path(__file__).with_suffix(".json").read_text())
    es = edges(f)
    required = list(scopes.values())
    for site, d in records:
        w = p
        if site is not None:
            anchors = sorted(j if i == site else i for i, j in es if site in (i, j))
            w = reflected(p, site, anchors, es)
        t, scope = exclude(w, f, d, cover=factored)
        assert t in scopes
        if site is None:
            required.append(scope)
        else:
            rules[site].append((scope - {site}) | set(anchors))
    return required


def reduced(required, rules, fixed):
    # A superset of an already mandatory change set contributes no new clause.
    sets = [s-fixed for s in required]
    sets = [s for s in sets if not any(r < s for r in sets)]
    pins = {i: [s-fixed for s in rows] for i, rows in rules.items() if i not in fixed}
    return sets, pins


def candidates(required, rules):
    _, h = reference()
    fixed = set()
    for radius in range(5):
        layer = ball(h, 5, radius) - fixed
        sets, pins = reduced(required, rules, fixed)
        nodes = sum(exclude_small(sets, pins, 14, [i]) for i in sorted(layer))
        print("nearest changed layer, choices, nodes", radius, len(layer), nodes)
        fixed.update(layer)
    assert fixed == set(range(232))
    sets, pins = reduced(required, rules, fixed)
    print("excluding thirteen changes on rim", exclude_small(sets, pins, 13))
    supports = []
    nodes = exclude_small(sets, pins, 14, supports=supports)
    fixed_pairs = {532, 533, 564, 565}
    choices = (
        [(234, 386), (234, 590), (590, 591)],
        [(251, 507), (506, 507), (570, 571)],
        [(278, 447), (282, 548), (444, 445), (446, 447), (598, 599)],
        [(528, 529), (584, 585)],
        [(244, 393), (292, 385), (346, 405), (434, 435), (551, 567),
         (566, 567), (568, 569)],
    )
    expected = {tuple(sorted(fixed_pairs.union(*x))) for x in product(*choices)}
    assert len(supports) == len(expected) == 630 and set(supports) == expected
    print("rim nodes, fourteen-position candidates", nodes, len(supports))
    return supports


def certify(q, g):
    scopes = classify(q, g)
    rules = check(q, g, scopes)
    required = augment(q[:617], g[:847], scopes, rules)
    return candidates(required, rules)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    certify(*improve(*complete(*repair(*start()))))
