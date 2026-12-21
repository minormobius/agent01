"""Second input. Test fixed two-step fans over the entire coarse box, using signed circuits."""

from decimal import Decimal
from pathlib import Path
import json
import sys
import hashlib
from patch import G, H, recover, centers, grid, certify, Circuits, sweep, box
from extensions import Interval, exact, choices


def block(tri, pts, gaps, output):
    # Unlike the first test, enclose every old point in the author's larger 2/G boxes.
    stride = H // G
    width = 2 * stride
    C = [tuple(x * stride for x in p) for p in grid(pts, G)]
    old = [tuple(Interval(x - width, x + width) for x in p) for p in C]
    tested = {}
    opts, faces, feasible, too_far = [], [], [], []
    r = width
    for i, (a, b, k) in sorted(gaps.items()):
        if k != 2:
            continue
        d = sum(((x - y) * (x - y) for x, y in zip(old[a], old[b])), exact(0))
        tested[i] = [a, b, d.lo, d.hi]
        if d.lo > 3 * H:
            too_far.append((d.lo, i))
            continue
        assert 0 < d.lo <= d.hi < 3 * H
        feasible.append((d.hi, i))
        _, pair = choices(old[i], old[a], old[b])
        for pt in pair:
            j = len(C)
            m = tuple((x.lo + x.hi) // 2 for x in pt)
            r = max(r, *(x.hi - y for x, y in zip(pt, m)))
            C.append(m)
            faces.extend(((i, b, j), (i, j, a)))
            opts.append(i)
    assert len(too_far) == 72 and len(feasible) == 237
    check = Circuits(C, r)
    hits = [[] for _ in opts]
    oldboxes = [box(t, C, width) for t in tri]
    newboxes = [box(t, C, r) for t in faces]
    count = 0
    for k, j in sweep(oldboxes, newboxes):
        count += 1
        dep = check.compare(faces[k], tri[j])
        if dep:
            hits[k // 2].append((k % 2, j, dep))
    for i, bad in zip(opts, hits):
        assert bad, i
        tested[i].append(bad[0])
    assert len(tested) == 309 and sum(len(t) == 6 for t in tested.values()) == 237
    if output:
        with open(output, "x") as f:
            for i, row in tested.items():
                print(json.dumps([i, *row], separators=(",", ":")), file=f)
    return dict(
        angle=len(too_far),
        crossing=len(feasible),
        other=sum(c == 3 for a, b, c in gaps.values()),
        smallest_blocked_d2_lower_and_parent=min(too_far),
        largest_feasible_d2_upper_and_parent=max(feasible),
        radius=r,
        overlaps=count,
        all_pairs=len(tri) * len(faces),
        crossing_pairs=sum(map(len, hits)),
        minimum_meetings_per_option=min(map(len, hits)),
        **check.stats(),
    )


def main(lab, out):
    raw = (lab / "sheets/hinged_8.json").read_bytes()
    assert (
        hashlib.sha256(raw).hexdigest()
        == "2fb5b37248ecd43799f0f3b29dd4f8a1a3775c17c6222f7c116c34eea38f8f7d"
    )
    data = json.loads(raw, parse_float=Decimal)
    t = list(map(tuple, data["T"]))
    prev, gaps, info = recover(t, len(data["P"]))
    p, bounds = centers(data["P"], prev)
    fans = block(t, p, gaps, out)
    return dict(topology=info, lengths=bounds, blockage=fans, pairs=certify(t, p))


if __name__ == "__main__":
    print(json.dumps(main(Path(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else None), indent=2))
