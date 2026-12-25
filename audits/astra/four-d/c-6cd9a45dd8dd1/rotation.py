"""Parse the printed tables and independently check radius three and four in Q(sqrt(5))."""

from bisect import bisect_right
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-d87318ab2769b"))
from lines import K, root, alpha, base, phase, step, windows, layers  # noqa: E402

assert __debug__
here = Path(sys.argv[1]) / "seven/papers/p15"
rows = []
coeff = {}
for line in (here / "paper.tex").read_text().splitlines():
    line = line.strip()
    if not re.match(r"^\d+ *&", line):
        continue
    data = [p.strip() for p in line.rstrip("\\").split("&")]
    k = int(data[0])
    if len(data) == 4:
        assert k == len(rows)
        phase_text = data[1].replace(r"\alpha", "x")

        def parse(text):
            x = K()
            terms = re.findall(r"[+-]?(?:\d*x|\d+)", text)
            assert "".join(terms) == text
            for term in terms:
                if "x" in term:
                    x += (
                        (-1 if term.startswith("-") else 1)
                        * int(term[:-1].lstrip("+-") or 1)
                        * alpha
                    )
                else:
                    x += int(term)
            return x

        rows.append((parse(phase_text), int(data[2]), tuple(map(int, data[3].split(",")))))
    elif len(data) == 5 and "(" in line:
        for j, p in enumerate(data[1:], 3):
            if p != "-":
                coeff[k, j] = tuple(map(int, p.strip("()").split(",")))
assert len(rows) == 13 and len(coeff) == 28
text_file = [
    list(map(int, row.split())) for row in (here / "transfers.txt").read_text().splitlines()
]
assert [[*k, *v] for k, v in sorted(coeff.items())] == text_file
cuts = [r[0] for r in rows] + [K(1)]
assert cuts == sorted(phase(h) for h in range(-6, 7)) + [K(1)]
charges = set()
for r in (3, 4):
    spans = []
    count = 0
    for lo, h in windows(r):
        # Intersection of phase bounds for every prefix of the full
        # descendant interval. Translate to each center without sampling.
        a, b = step(lo, r), step(h, r)
        if r == 3:
            shifts = [base(i) - base(a) - (i - a) * alpha for i in range(a, b + 1)]
            left, right = max(shifts), min(shifts) + 1
            assert left <= phase(a) < right
        for i in range(step(lo + r, r), step(lo + r + 1, r)):
            last = list(layers(i, r, (lo, h)))[-1]
            inventory = tuple(sum(j == k for j, w in last) for k in range(-r, 1))
            c = 2 * sum(inventory) - inventory[-1]
            count += 1
            if r == 4:
                charges.add((inventory, c))
                continue
            offsets = tuple(sorted(w - i for j, w in last if j == 0))
            u, v = left - shifts[i - a], right - shifts[i - a]
            assert 0 <= u <= phase(i) < v <= 1
            spans.append((u, v))
            for k in range(13):
                if max(u, cuts[k]) < min(v, cuts[k + 1]):
                    assert rows[k][1:] == (c, offsets)
    print("radius", r, "windows", len(list(windows(r))), "centers", count)
    if r == 3:
        assert count == 144
        reach = K()
        for u, v in sorted(spans):
            assert u <= reach
            reach = max(reach, v)
        assert reach == 1
    else:
        assert count == 487
assert max(c for _, c in charges) == 31
print("ring four rows", len(charges), "maximum 31 at", sorted(t for t, c in charges if c == 31))
mean = sum((cuts[k + 1] - cuts[k]) * c for k, (_, c, _) in enumerate(rows))
assert mean == 92 - 34 * root
print("mean a+b sqrt(5)", mean)
assert set(coeff) == {(k, j) for k, (_, _, offsets) in enumerate(rows) for j in offsets if j > 0}


def frac(z):
    while z >= 1:
        z -= 1
    while z < 0:
        z += 1
    return z


grid = sorted(phase(h) for h in range(-12, 13)) + [K(1)]
tight = 0
for u, v in zip(grid, grid[1:]):
    idx = bisect_right(cuts, u) - 1
    _, amount, offsets = rows[idx]
    total = [K(amount), K(amount)]
    for j in range(-6, 7):
        w = frac(u + j * alpha)
        target = bisect_right(cuts, w) - 1
        assert w + v - u <= cuts[target + 1]
        assert (j in offsets) == (-j in rows[target][2])
        if j not in offsets:
            continue
        k, z, sign = (idx, u, -1) if j > 0 else (target, w, 1)
        a, b, g, h = coeff[k, abs(j)]
        for end, arg in enumerate((z, z + v - u)):
            f = a + b * alpha + (g + h * alpha) * arg
            assert -1 <= f <= 1
            tight += int(f == 1 or f == -1)
            total[end] += sign * f
    assert total == [mean, mean]
    # First-ring row computed with its own right-hand branch.
    digit = int(u >= 1 - alpha)
    for z in (u, v):
        outgoing = 1 - 2 * (z + alpha - digit)
        incoming = 1 - 2 * z
        assert 4 + 2 * digit - outgoing + incoming == 7 - root
print(
    "28 printed transfers, 25 affine intervals, 50 balance checks, saturated directed entries",
    tight,
)
