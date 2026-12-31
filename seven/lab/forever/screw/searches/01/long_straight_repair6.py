"""Disjoint lower bounds on changed old positions for the eight bridges."""

from long_straight_gates6 import NEXT, inputs, blocked, edges, valid, Path, json
from long_straight_gates import volume, terms, dot, sub, cross, scale, norm2, rat


def reflected(w, i, anchors, es):
    assert len(anchors) == len(set(anchors)) == 3
    assert all(tuple(sorted((i, j))) in es for j in anchors)
    o, a, b = [w[j] for j in anchors]
    n = cross(sub(a, o), sub(b, o))
    z = norm2(n)
    assert z.lo > 0
    p = w.copy()
    p[i] = sub(w[i], scale(n, rat(2)*dot(n, sub(w[i], o))*z.inv()))
    return p


def implies(w, f, es, i, witness):
    if len(witness) == 4:
        assert len(set(witness)) == 4
        assert all(tuple(sorted((i, j))) in es for j in witness)
        z = volume(*(w[j] for j in witness))
        assert z.lo > 0 or z.hi < 0
        return set(witness)
    anchors, case = witness
    p = reflected(w, i, anchors, es)
    valid(case, f, es)
    assert i in case
    z = [volume(*(p[j] for j in key))*rat(s) for key, s in terms(*case)]
    assert all(all(v.lo > 0 for v in a) or all(v.hi < 0 for v in a)
               for a in (z[:2], z[2:]))
    return set(anchors).union(case) - {i}


def impossible(rules, budget):
    # Each rule requires one change in its set if the key site changed.
    # None is always active. Only positive requirements are used.
    nodes = 0

    def visit(chosen):
        nonlocal nodes
        nodes += 1
        shortest = None
        disjoint = set()
        count = 0
        for i in [None, *sorted(chosen)]:
            for row in rules.get(i, []):
                if not row.isdisjoint(chosen):
                    continue
                if shortest is None or len(row) < len(shortest):
                    shortest = row
                if row.isdisjoint(disjoint):
                    count += 1
                    disjoint.update(row)
                    if len(chosen) + count > budget:
                        return
        assert shortest, sorted(chosen)
        for i in sorted(shortest):
            visit(chosen | {i})

    visit(set())
    return nodes


def verify():
    data, w, f = inputs()
    es = edges(f)
    groups = json.loads(Path(__file__).with_suffix(".json").read_text())
    used = set()
    targets = set()
    total = 0
    for ids, n, pins in groups:
        rules = {None: []}
        for k in ids:
            assert k not in targets
            targets.add(k)
            e, cases = data["blocked"][k]
            t, u, v = e
            assert tuple(sorted(e)) in f and sum(t in a and u in a for a in f) == 1
            pool = f + [(t, u, NEXT)]
            for case in cases:
                valid(case, pool, edges(pool))
            blocked(w, e, cases, tip=NEXT)
            scope = set(e).union(*cases) - {NEXT}
            rules[None].append(scope)
            if k == 7:
                assert 558 in scope
                anchors = [183, 337, 559]
                p = reflected(w, 558, anchors, es)
                blocked(p, e, cases, tip=NEXT)
                rules[None].append((scope - {558}) | set(anchors))
        for i, a in pins:
            rules.setdefault(i, []).append(implies(w, f, es, i, a))
        for k in {2, 5}.intersection(ids):
            # These two scopes have individual pins for every site.
            assert len({2, 5}.intersection(ids)) == 1
            e, cases = data["blocked"][k]
            assert tuple(e[:2]) == {2: (504, 505), 5: (609, 610)}[k]
            assert set(e).union(*cases) - {NEXT} <= set(rules)
        region = set().union(*(s for rows in rules.values() for s in rows))
        assert set(rules) - {None} <= region
        assert not used & region
        used.update(region)
        total += n
        print("edges, sites, pins, minimum, nodes", ids, len(region), len(pins), n,
              impossible(rules, n-1))
    assert targets == set(range(8)) and total == 12


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
