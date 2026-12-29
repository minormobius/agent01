"""Independently check the first-high cuts, ties, symmetries and outstanding jobs."""

from collections import Counter
from hashlib import sha256
from pathlib import Path
import sys
from grid import grid, plan, ids, images, fmt

U = 10**12
q = U // 4
r = U // 32
levels = {28: (111 * U // 128, 28 * r), 29: (28 * r, 29 * r), 30: (29 * r, 30 * r), 32: (30 * r, U)}


def cells(w, level):
    low, high = levels[level]
    assert min(w) >= 3 and w.count(7) > 0
    for j, d in enumerate(w):
        if d == 7:
            yield (
                j,
                tuple(
                    (
                        max((a - 4) * q, low if k == j else -U),
                        min((a - 3) * q, low if k < j else high),
                    )
                    for k, a in enumerate(w)
                ),
            )


def fits(inner, outer):
    return any(
        all(a <= x <= y <= b for (a, b), (x, y) in zip(outer, v, strict=True))
        for v in images(inner)
    )


def unpack(row):
    label, cost, *v = map(int, row.split())
    assert cost == 4764940 and len(v) == 14
    return label, tuple(zip(v[::2], v[1::2], strict=True))


def compact(b):
    return " ".join(str(x) for pair in b for x in pair)


def emit(path, table):
    out = (
        str(len(table))
        + "\n"
        + "".join(f"{i} 4764940 {compact(b)}\n" for i, b in sorted(table.items()))
    )
    path.write_text(out)
    print(path.name, len(table), sha256(out.encode()).hexdigest())


def covered(i, w, level, codes):
    prior = []
    for (j, b), c in zip(cells(w, level), codes, strict=True):
        if c == 0:
            assert any(fits(b, a) for a in prior)
            continue
        if c == 5:
            assert level == 30 and i in (22029, 22041, 22043)
            t = (
                (29 * r, 30 * r),
                (2 * q, 3 * q),
                (3 * q, 30 * r),
                (0, q),
                (-q, q),
                (-q, q),
                (0, q),
            )
            assert fits(b, t)
            b = t
        prior.append(b)
        yield j, b


def pairs(words):
    # Separate both orderings and equality at 7/8. Remote signs are
    # joined only on the high-high square.
    ids = [22029, 22041, 22043]
    t = (28 * r, 29 * r)
    high = (t, (2 * q, 3 * q), t, (0, q), (-q, q), (-q, q), (0, q))
    actual = [dict(cells(words[i], 29))[2] for i in ids]
    mixed = actual[1]
    actual += [(mixed[2], mixed[1], mixed[0], *mixed[3:]), high]
    for i in ids:
        w = words[i]
        assert fmt(w) in ("7674334", "7674434", "7674444")
        for a, b in ((0, 1), (1, 0), (1, 1)):
            inner = tuple(
                (t if (a if k == 0 else b) else (3 * q, 28 * r))
                if d == 7
                else ((d - 4) * q, (d - 3) * q)
                for k, d in enumerate(w)
            )
            assert any(fits(inner, outer) for outer in actual)
    return actual


def check(front, words, weights, export, work):
    left = set(range(len(words))) - ids(front, "orbits") - ids(front, "strip")
    print(
        "latest",
        len(left),
        sum(weights[words[i]] for i in left),
        sorted(Counter(words[i].count(7) for i in left).items()),
    )
    fixed = ids(front, "arch") - {12716, 12844, 15612, 22890}
    multi = {i for i in fixed if words[i].count(7) > 1}
    assert len(multi) == 26 and left <= multi
    levels_paid = {
        lev: {i: list(cc) for level, i, *cc in plan(front, "range") if level == lev}
        for lev in (29, 30)
    }
    special = {22029, 22041, 22043}
    assert multi - levels_paid[29].keys() == special and multi == levels_paid[30].keys()
    span = {i: cc for i, *cc in plan(front, "span")}
    assert set(span) <= multi - left
    assert len(span) + len(left) == 25
    inventory = {28: set(), 29: set(pairs(words)), 30: set(), 32: set()}
    extra = {}
    for i in multi:
        w = words[i]
        inventory[28].update(b for j, b in cells(w, 28))
        for lv in (29, 30, 32):
            codes = (span if lv == 32 else levels_paid[lv]).get(i)
            if codes is None:
                continue
            for j, b in covered(i, w, lv, codes):
                inventory[lv].add(b)
                if lv == 32 and i not in (15457, 15471, 23102, 23116):
                    extra[7 * i + j] = b
                if lv == 30 and i in special:
                    assert extra.setdefault(1, b) == b
    print(
        "unique assigned products per band on fixed multiple words",
        [(k, len(v)) for k, v in inventory.items()],
    )
    # The extra whole word can be proved by an earlier method.
    print("whole by another method", sorted(multi - left - set(span)))
    paid = dict(plan(front, "frontier"))
    outstanding = {}
    used = {}
    copied = []
    for i in sorted(left):
        w = words[i]
        prior = {}
        for j, b in cells(w, 32):
            label = 7 * i + j
            reuse = next((k for k, t in prior.items() if fits(b, t)), None)
            if reuse is not None:
                copied.append((label, reuse))
                continue
            prior[label] = b
            if label in paid:
                used[label] = b
            else:
                outstanding[32000000 + label] = b
        for u in images(w):
            if u[0] == 7 and u[2] == 7:
                assert 4 <= u[1] <= 5
                if u.count(7) == 2:
                    assert u[1] == 5
                    assert max(u[3], u[6]) >= 5 and min(u[3], u[6]) >= 4
                    assert min(u[3], u[6]) >= 5 or min(u[4:6]) >= 4
                    assert all(d in (3, 4) for d in u[4:6])
                else:
                    assert min(u) >= 4 and (u[4] == 7 or u[5] == 7)
    print("copied to earlier", copied)
    assert set(paid) == set(used)
    assert len(used) + len(outstanding) + len(copied) == sum(words[i].count(7) for i in left)
    if len(left) == 14:
        assert (len(used), len(outstanding), len(copied)) == (9, 23, 3)
    if len(left) == 9:
        assert (len(used), len(outstanding), len(copied)) == (8, 10, 3)
    emit(work / "independent.in", outstanding)
    assert export.read_bytes() == (work / "independent.in").read_bytes()
    print("byte-identical to --emit")
    emit(work / "common.in", {1: extra.pop(1)})
    emit(work / "span-extra.in", extra)
    emit(work / "part.in", used)
    # Check both choices of every incident face, in every orientation.
    allowed = {v for i in left for v in images(words[i])}
    flips = Counter()
    for v in allowed:
        for j, d in enumerate(v):
            if d < 7 and v[:j] + (d + 1,) + v[j + 1 :] in allowed:
                flips[d] += 1
    print("incident pairs in remaining words", sorted(flips.items()))
    assert flips[6] == 0
    if len(left) == 5:
        assert (len(used), len(outstanding), len(copied)) == (4, 5, 3)
        assert all((label - 32000000) % 7 == 0 for label in outstanding)
        assert flips[4] == 0
        for v in allowed:
            assert v.count(6) <= 1
            if v[0] == 7 and v[2] == 7:
                assert v[1] == 5
            if v.count(7) == 3:
                assert min(v) >= 5
            elif v[0] == 7 and v[2] == 7:
                assert v[1] == v[3] == v[6] == 5
                assert max(v[4:6]) <= 4
    return inventory, used


def owner(source, inventory, used, words):
    # Optional cross-check against actual inputs to the owner's drivers.
    # Grid and independent products above do not call any of those drivers.
    sys.path.insert(0, str(source.resolve()))
    import star_frontier
    import star_span

    jobs = {i: compact(tuple(((a - 4) * q, (a - 3) * q) for a in w)) for i, w in enumerate(words)}
    todo = star_frontier.remaining(jobs)

    def recover(batches):
        sets = {28: set(), 29: set(), 30: set(), 32: set()}
        for batch in batches.values():
            for label, (target, v) in batch.items():
                k = label // 1000000
                lev = {0: 28, 4: 29, 5: 29, 6: 29}.get(k, k)
                _, b = unpack(f"{label} {target} {v}")
                sets[lev].add(b)
        return sets

    multi = {i for i in ids(source, "arch") - {12716, 12844, 15612, 22890} if words[i].count(7) > 1}
    tested = recover(star_span.lower(jobs, multi, multi)[1])
    tested[32] = recover(star_span.requests(jobs, {i for i, *_ in plan(source, "span")})[1])[32]
    assert tested == inventory
    _, batches, _ = star_frontier.divide(todo, dict(plan(source, "frontier")))
    assert used == dict(
        unpack(f"{key} {target} {v}") for a in batches.values() for key, (target, v) in a.items()
    )
    print("all band and partial assignments match the generated boxes")


if __name__ == "__main__":
    front, export, work = map(Path, sys.argv[1:4])
    words, weights = grid()
    inv, paid = check(front, words, weights, export, work)
    if "--compare" in sys.argv:
        owner(front, inv, paid, words)
