"""Count each unordered edge once in an independently built concentric disk."""

from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-d87318ab2769b"))
from lines import alpha, phase, finite  # noqa: E402

assert __debug__
cases = Path(sys.argv[1]) / "seven/papers/p16/balls.txt"
levels, adj = finite(11)
# A path with endpoints of height <=10 may be kept in that ball.
# Include a spare layer even for the last comparison.
heights = [n for n, layer in enumerate(levels) for i in layer]
indices = (0, 1, 5, 6, 7, 13, 14, 15, 19, 20)
selected = [False] * len(adj)
full = [0] * 11
partial = [0] * 11
sizes = [0] * 11
for n in range(1, 11):
    row = levels[n]
    width = len(row) // 7
    assert len(row) == 7 * width
    for k in range(width - 20):
        if phase(k) >= 9 - 21 * alpha:
            for j in indices:
                for r in range(7):
                    i = row[k + j + width * r]
                    assert not selected[i]
                    selected[i] = True
                    sizes[n] += 1

for i in range(levels[11][0]):
    a = {i}
    seen = a.copy()
    for _ in range(4):
        a = set.union(*(adj[v] for v in a)) - seen
        seen.update(a)
    for j in a:
        if j >= i:
            continue
        h = heights[i]
        full[h] += 2
        if selected[i] and (heights[j] < h or selected[j]):
            partial[h] += 2

for n, line in zip(range(1, 11), cases.read_text().splitlines(), strict=True):
    r, N, E, _, p, e, _ = line.split()
    inside = levels[n][0]
    data = (
        n,
        inside + len(levels[n]),
        sum(full[: n + 1]),
        inside + sizes[n],
        sum(full[:n]) + partial[n],
    )
    assert data == tuple(map(int, (r, N, E, p, e)))
    print("radius ball ordered selected ordered", *data)
