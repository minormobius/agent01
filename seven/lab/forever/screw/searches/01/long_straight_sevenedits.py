"""Direct four- and six-star lower bounds. No earlier support lists are inputs."""

from long_straight_turn344 import force344, together, complete, repair, start
from long_straight_turn345 import conflict568, constrain345
from long_straight_turn568 import project311
from long_straight_drop346 import force346
from long_straight_turn531 import force531
from long_straight_both568 import force_both
from long_straight_turn532 import force532
from long_straight_turn534 import projection
from long_straight_turn569 import turn
from long_straight_pairsix import projections
from long_straight_pairfour import roots, without532
from long_straight_pair6 import (read, scope, filters, trial, reject, clash,
                                 rescaled, partition, project)
from long_straight_cost6 import requirements, exclude_small
from long_straight_repair6 import implies, edges
from long_straight_mirror534 import mirror534, mirror313
from long_straight_mirror292 import guard
from long_straight_drop567 import force567
from long_straight_boundary7 import verify


def omit465(p, f):
    l, used, _ = project311(p, f)
    a, b, contacts = read("pair6")[5]
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    assert a[2] == [[-1, 1, 820, 905], [1, -1, 0, 24]]
    assert b[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    filters(p, f, a, b)
    contacts = [r for r in contacts if 465 not in r]
    rows = trial(f, 344, 568, 407, 617, contacts)
    far = [[-1, -1, 700, 1000], [1, -1, 0, 90]]
    reject(p, a, b, rows, a[2][:1], far+[[1, 1, 638, 1000]])
    reject(p, a, b, rows, a[2][1:], far+[[1, 1, 638, 680], [1, 1, 740, 1000]])
    print("corner", rescaled(p, rows, 24, 680, 740, 60))
    for arc in (l[2][0], l[2][-1]):
        clash(p, f, (l[0], tuple(arc)), (b[0], (-1, -1, 166, 700)))
    return used | scope([a, b, contacts])


def initial(q, g):
    p, f = q[:617], g[:847]
    data = read("pair6")
    links = partition(g)
    for (a, b, _), t in zip(data, (291, 345, 235, 236, 311, 344)):
        assert a[0][0] == b[0][0] == t
        assert {a[0][1], b[0][1]} == {
            j if i == t else i for i, j, k in g[847:1232] if t in (i, j) and k in links[t]}
    a, b = data[2:4]
    clash(p, f, project(p, f, a), project(p, f, b))
    pair = scope(a) | scope(b)
    assert project(p, f, data[0]) == ([291, 385, 106], (-1, -1, 322, 372))
    no464 = turn(p, f, projection=scope(data[0]))
    assert no464.isdisjoint({464, 465})
    _, skip346 = projections(p, f)
    return pair, [skip346, without532(p, f), no464, omit465(p, f), projection(q, g)]


def rules(p, f):
    r = requirements(p, f, {"reflections": read("paircost")+read("fivepins")+read("sixpins")})
    extra = [[313, 534, []], [342, 408, []],
             [244, 393, [[245, 393, 80, 128, 129], [130, 393, 131, 245, 498]]],
             [250, 395, [[135, 395, 105, 290, 550], [249, 505, 135, 250, 395]]],
             [305, 413, [[305, 413, 197, 303, 540], [304, 413, 95, 197, 198]]],
             [308, 572, [[201, 308, 208, 314, 536]]*2],
             [309, 573, [[203, 310, 202, 309, 573], [206, 207, 202, 309, 573]]]]
    for i, j, rows in read("pairfour")+extra:
        # Use only old-face exclusions. The remaining pair 234/386
        # depends on a new star, so omit its implication here.
        if None not in rows:
            r[i].append(roots(p, f, i, j, rows, set()))
    es = edges(f)
    for i, row in [(536, [314, 536, 180, 470, 471]), (573, [208, 314, 202, 309, 573]),
                   (582, [582, 583, 179, 341, 408]), (583, [184, 337, 181, 340, 583])]:
        anchors = sorted(a if b == i else b for a, b in es if i in (a, b))
        r[i].append(implies(p, f, es, i, [anchors, row]))
    return r


def lower(scopes, pair, r):
    # Use implications only when every label in the implication is local.
    # This allows every old position outside the chosen set to move freely.
    a = set.union(*scopes)
    assert len(a) == 91 and len(pair) == 43 and a.isdisjoint(pair)
    four = a | {27, 82, 90, 96, 108, 127, 129, 132, 134, 170, 172, 174, 184, 208, 230,
                241, 245, 250, 304, 306, 347, 405, 435, 505, 535, 543, 550, 587, 600}
    two = pair | {126, 130, 162, 237, 424, 463, 478, 479, 497, 500, 501, 557}
    six = a | pair | {27, 90, 96, 108, 129, 132, 134, 162, 170, 172, 174, 184, 208, 230,
                      237, 241, 245, 250, 304, 306, 347, 405, 424, 435, 463, 478, 479,
                      497, 500, 501, 505, 535, 543, 550, 557, 587, 600}
    assert (len(four), len(two), len(six)) == (120, 55, 171)
    for tests, subset, budget in [(scopes, four, 4), ([pair], two, 1), (scopes+[pair], six, 6)]:
        assert set.union(*tests) <= subset <= set(range(617))
        local = {i: [row for row in entries if row <= subset]
                 for i, entries in r.items() if i in subset}
        nodes = exclude_small(tests, local, budget)
        print("budget, labels, nodes", budget, len(subset), nodes, sorted(subset))


def enumerate_sets(scopes, r, budget):
    result = []
    nodes = exclude_small(scopes, r, budget, supports=result)
    assert len(set(result)) == len(result)
    print("budget, nodes, sets", budget, nodes, len(result))
    return set(result)


def by_size(required, implications, budget):
    """Independent breadth-first check, with sets instead of bit masks."""
    layer = {frozenset()}
    counts = []
    for n in range(budget+1):
        counts.append(len(layer))
        answer = set()
        larger = set()
        for marked in layer:
            pending = [r for r in required if marked.isdisjoint(r)]
            for i in marked:
                pending.extend(r for r in implications.get(i, ()) if marked.isdisjoint(r))
            if not pending:
                assert n == budget
                answer.add(tuple(sorted(marked)))
            elif n < budget:
                row = min(pending, key=lambda r: (len(r), sorted(r)))
                larger.update(marked | {v} for v in row)
        layer = larger
    print("distinct sets by size", counts, "survivors", len(answer))
    return answer


def frontier(scopes, pair, r, q, g, extra):
    # Use the implications for the entire fifth disk again. Keep the
    # 235/236-dependent rule out of the four-star problem.
    five = enumerate_sets(scopes, r, 5)
    assert len(five) == 57
    all_six = scopes + [pair]
    assert len(enumerate_sets(all_six, r, 7)) == 294
    four_rules = {i: list(rows) for i, rows in r.items()}
    for i, j, rows in read("pairfour"):
        if None in rows:
            assert (i, j) == (234, 386)
            r[i].append(roots(q[:617], g[:847], i, j, rows, set()))
    old = enumerate_sets(all_six+extra[:3], r, 7)
    assert len(old) == 66
    new = {s for s in old if extra[3].intersection(s)}
    expected = {tuple(sorted(t+(552, 553))) for t in five}
    assert new == expected and len(new) == 57
    assert all({240, 593, 600, 601} <= set(s) for s in old-new)
    print("after projecting 593", len(new))
    contact = mirror534(q[:617], g[:847])
    five = {t for t in five if 534 not in t or contact.intersection(t)}
    new = {t for t in new if 534 not in t or contact.intersection(t)}
    assert sorted(five) == [tuple(s) for s in read("sevenedits")]
    assert len(five) == 53 and new == {tuple(sorted(t+(552, 553))) for t in five}
    print("after reflecting 534", len(five), len(new))
    four_rules[534].append(contact)
    r[534].append(contact)
    assert by_size(scopes, four_rules, 5) == five
    assert by_size(all_six+extra, r, 7) == new
    return boundary(q, g, five, new)


def boundary(q, g, five, new):
    p, f = q[:617], g[:847]
    es = edges(f)
    for i, anchors, row in [
            (175, [60, 171, 176], [175, 176, 49, 60, 61]),
            (176, [60, 175, 177], [566, 567, 60, 175, 176]),
            (204, [93, 203, 205], [206, 312, 93, 203, 204]),
            (205, [93, 204, 206], [203, 204, 93, 205, 206]),
            (311, [204, 205, 532], [345, 569, 204, 205, 311]),
            (313, None, None)]:
        used = mirror313(p, f) if i == 313 else implies(p, f, es, i, [anchors, row])
        five = {t for t in five if i not in t or used.intersection(t)}
        new = {t for t in new if i not in t or used.intersection(t)}
        assert new == {tuple(sorted(t+(552, 553))) for t in five}
        print("after reflection", i, len(new))
    fixed = guard(q, g)
    extra = {t for t in new if 292 not in t or fixed.intersection(t)}
    assert len(extra) == 37 and all(292 not in t for t in extra)
    verify(f, five, new, extra)
    print("with star 292", len(extra))
    return new, extra


def clauses(q, g):
    pair, scopes = initial(q, g)
    scopes += [force531(q, g, omit543=True), force532(q, g), force_both(q, g, omit405=True),
               force344(q, g), conflict568(q, g, constrain345, omit405=True),
               force346(q, g, omit535=True)]
    scopes.append(force567(q, g))
    return pair, scopes


def check(q, g, *, candidates=False):
    pair, scopes = clauses(q, g)
    r = rules(q[:617], g[:847])
    lower(scopes, pair, r)
    if candidates:
        from long_straight_turn588 import force588
        from long_straight_turn590 import force590
        from long_straight_turn592 import force592
        from long_straight_turn593 import force593
        extra = [step(q, g) for step in (force588, force590, force592, force593)]
        return frontier(scopes, pair, r, q, g, extra)


if __name__ == "__main__":
    import argparse
    if not __debug__:
        raise RuntimeError("Run without -O")
    parser = argparse.ArgumentParser()
    parser.add_argument("--candidates", action="store_true")
    args = parser.parse_args()
    check(*together(*complete(*repair(*start()))), candidates=args.candidates)
