"""Reconcile the disjoint inventory with the saved proof logs. Does not run the solvers."""

from pathlib import Path
import re

here = Path(__file__).resolve().parent
basic = (here / "checks.txt").read_text()
inventory = {
    name: (int(n), int(m))
    for name, n, m in re.findall(r"^(\w+) (\d+) (\d+) [a-f0-9]{64}$", basic, re.M)
}
order = "chains 8 16 24 32 residual joined short 71".split()
assert len(inventory) == 9 and set(inventory) == set(order)
assert "All coordinates, multiplicities and method choices agree." in basic
direct = (here / "direct.txt").read_text()
full = (here / "grid.txt").read_text()
runs = {name: body for name, body in re.findall(r"^\[([a-z]+)\]\n([^\[]+)", full, re.M)}
assert set(runs) == {"residual", "joined", "short", "caps"}
assert not re.search(r"\b(OPEN|Traceback|error)\b", full + direct)


def total(rows):
    batches = re.findall(r"^(\d+) of (\d+) proved, (\d+) visits, max depth (\d+)\.$", rows, re.M)
    assert batches and all(a == b for a, b, _, _ in batches)
    return (
        sum(int(r[0]) for r in batches),
        sum(int(r[2]) for r in batches),
        max(int(r[3]) for r in batches),
    )


paid = {}
paid["chains"] = total(direct)
assert paid["chains"] == (9973, 342727, 70)
assert "Verified 9973 orbits covering 60475 original boxes." in direct
for code in ("8", "16", "24", "32"):
    n, m = inventory[code]
    assert f"Passed {code} {n} {m}\n" in direct
    assert f"Proved {n} representatives. Saved 0 sets of masks." in direct
    paid[code] = (0, 0, 0)
for part in ("residual", "joined", "short"):
    n, m = inventory[part]
    assert f"Passed {part} {n} {m}\n" in runs[part]
    paid[part] = total(runs[part])
assert paid["residual"][0] == inventory["residual"][0]
assert (
    paid["joined"][0] + 5 == inventory["joined"][0]
    and "5 excluded by disjoint closed masks." in runs["joined"]
)
assert "Verified 179 full products by height cuts." in runs["short"]
assert "179 words 431 starters, uncovered 0" in (here / "masks.txt").read_text()
caps = runs["caps"]
assert "Complete layer 71 replay passed." in caps
upper, lower = caps.split("Checked all 896 controls")
assert total(upper) == (222, 2154496, 82)
assert total(lower) == (15, 8929, 24)
paid["71"] = total(caps)
assert paid["71"] == (237, 2163425, 82)
final5 = [tuple(map(int, r)) for r in re.findall(r"^(\d+) proved (\d+) (\d+)$", upper, re.M)]
assert sorted(final5) == [
    (32108808, 118355, 78),
    (32108941, 147065, 82),
    (32108962, 159574, 77),
    (32109305, 239154, 60),
    (32145558, 298335, 56),
]
assert sum(r[1] for r in final5) == 962483
print("method words starters chain_jobs visits max_depth")
rows = []
for name in order:
    row = inventory[name] + paid[name]
    print(name, *row)
    rows.append(row)
totals = tuple(sum(col) for col in zip(*rows))[:4] + (max(r[-1] for r in rows),)
assert totals == (25629, 132665, 17444, 7170511, 128)
print("total", *totals)
