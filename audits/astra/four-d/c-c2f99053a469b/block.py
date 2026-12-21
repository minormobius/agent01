"""Small robust obstruction to completion with the old coordinates fixed."""

from decimal import Decimal
from pathlib import Path
import json
import sys
from extensions import Interval, H, choices
from patch import volume, grid, load

# Zero-based face IDs. No search or collision engine is used for this certificate.
FACES = {3260: (1004, 2640, 1629), 10989: (4241, 8447, 8448)}
PARENT, FIRST, SECOND = 1627, 4271, 4270


def local(lab, points=None, places=3):
    data = json.loads((lab / "sheets/partial_8.json").read_text(), parse_float=Decimal)
    for k, t in FACES.items():
        assert tuple(data["T"][k]) == t
    assert [t for t in data["T"] if PARENT in t] == [
        [617, 1627, 1003],
        [617, 2636, 1627],
        [1003, 1627, 2637],
        [2636, 4270, 1627],
        [1627, 4271, 2637],
    ]
    ids = [PARENT, FIRST, SECOND, *FACES[3260], *FACES[10989]]
    r = H // 10**places
    B = {}
    if points is not None:
        centers = grid(points, H)
    for i in ids:
        vals = []
        for j, x in enumerate(data["P"][i]):
            a, b = x.as_integer_ratio()
            v = H * a // b
            if points is not None:
                assert abs(centers[i][j] - v) + 2 < r
            vals.append(Interval(v - r, v + r + 1))
        B[i] = vals
    p = B[PARENT]
    _, opts = choices(p, B[FIRST], B[SECOND])
    out = {}
    for k, x in zip(FACES, opts):
        a, b, c = (B[i] for i in FACES[k])
        dets = [
            volume(a, b, c, p),
            volume(a, b, c, x),
            volume(p, x, a, b),
            volume(p, x, b, c),
            volume(p, x, c, a),
        ]
        signs = [1 if d.lo > 0 else -1 if d.hi < 0 else 0 for d in dets]
        assert all(signs) and signs[0] != signs[1] and len(set(signs[2:])) == 1, (k, signs)
        out[k] = dict(triangle=FACES[k], signs=signs, volume_intervals=[[d.lo, d.hi] for d in dets])
    return dict(
        parent=PARENT,
        ordered_apices=[FIRST, SECOND],
        raw_decimal_radius="1e-" + str(places),
        volume_denominator=H,
        old_faces=out,
    )


if __name__ == "__main__":
    lab = Path(sys.argv[1])
    P = load(lab)[1] if "--centers" in sys.argv else None
    print(json.dumps(local(lab, P), indent=2))
