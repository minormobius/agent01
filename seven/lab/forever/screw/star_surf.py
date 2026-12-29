"""Check the height interval [.99,.999] by marked positions."""

import argparse
from collections import defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory

import star_bounds
import star_chain
import star_orbits
import star_patterns
from star_roof import Q

HERE = Path(__file__).resolve().parent
BUDGETS = {
    1: (4500, 48, 14, 500, 14),
    2: (55000, 64, 16, 500, 14),
    3: (185000, 64, 16, 500, 14),
}


def product(key, marks, remaining):
    delta = Q // 100
    e = 128 * Q // 1000
    cap = 999 * Q // 1000
    assert 2 * e > delta and (2 * e - delta) ** 2 >= 6 * Q * delta
    assert Q // 4 < Q // 2 - e < Q // 2 + e < 3 * Q // 4
    # Recover the original quarters in both orders, including ties.
    d = tuple(map(int, str(key)))
    assert len(d) == 4 and marks
    images = set()
    for i, j in marks:
        v = remaining[i]
        found = False
        for sign in (-1, 1):
            u = tuple(v[(j + sign * k) % 7] for k in range(7))
            if u[2:6] != d:
                continue
            assert u[0] == 7 and u[1] in (5, 6) and u[6] in (5, 6)
            images.add(u)
            found = True
        assert found
    bounds = []
    for k in range(7):
        a = min((u[k] - 4) * Q // 4 for u in images)
        b = max((u[k] - 3) * Q // 4 for u in images)
        if k == 0:
            a = max(a, Q - delta)
        if k in (1, 6):
            a, b = max(a, Q // 2 - e), min(b, Q // 2 + e)
        b = min(b, cap)
        assert a <= b
        bounds.extend([a, b])
    return " ".join(map(str, bounds))


def check(remaining, plan):
    marks = star_patterns.polar(remaining)
    assert plan.keys() <= marks.keys()
    groups = defaultdict(dict)
    for key, code in plan.items():
        assert code in BUDGETS
        groups[code][key] = (4764940, product(key, marks[key], remaining))
    rest = [
        (key, i, j) for key, cases in marks.items() if key not in plan for i, j in cases
    ]
    assert len(rest) + sum(len(marks[k]) for k in plan) == 31
    print("Marked positions", 31 - len(rest), "of 31. Free words", len(plan), "of 20.")
    print("Remaining", sorted(marks.keys() - plan.keys()))
    triple = {i for key, i, j in rest if remaining[i].count(7) == 3}
    print("Possible triples", sorted(triple))
    assert all(sum(x >= 5 for x in remaining[i]) >= 6 for i in triple)
    return groups


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--inventory", action="store_true", help="skip payment tests")
    args = p.parse_args()
    star_bounds.verify()
    jobs, _ = star_orbits.roots()
    remaining, *_ = star_patterns.fixed(jobs)
    star_patterns.test(remaining)
    plan = {}
    for row in (HERE / "star_surf.plan").read_text().splitlines():
        key, code = map(int, row.split())
        assert key not in plan
        plan[key] = code
    groups = check(remaining, plan)
    if args.inventory:
        print("Checked assignments. No payment tests replayed.")
        return
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        for code, batch in sorted(groups.items()):
            star_chain.run(exe, batch, BUDGETS[code])


if __name__ == "__main__":
    main()
