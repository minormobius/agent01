"""Individual fan exclusions on the new refit after dropping the outer triangles."""

from collections import Counter
import json
from pathlib import Path
from long_relay_n import changed
from long_relay_turn import X
from long_relay_free import arguments, inflated, verify


def run():
    template = changed()
    # Even N still has the six faces of the original obstruction.
    pts, data = template
    assert len(data[0][8:14]) == 6
    for f in data[0][8:14]:
        for t, m in f:
            assert pts[m % 2][t] is X[t]
    cells = json.loads(Path(__file__).with_suffix(".json").read_text())
    assert set(cells) == {"T0", "T1", "L0", "L1", "M1", "I0", "I1", "J0", "J1"}
    counts = Counter()
    starts = 0
    for label, cert in sorted(cells.items()):
        raw, kw = arguments(label[0], int(label[1]), template=template)
        l, r, stats = verify(0, inflated(raw, 1, 10**8), cert, **kw)
        print(label, l, r, dict(stats))
        counts.update(stats)
        starts += l * r
    assert starts == 1674 and counts["split"] == 854
    assert counts["strict"] + counts["dual"] == 340 and counts["pre"] == 211
    print("total", starts, dict(counts))


if __name__ == "__main__":
    run()
