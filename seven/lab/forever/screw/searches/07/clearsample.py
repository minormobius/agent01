"""Check a four-disk stack including every segment. Run python3 -BS clearsample.py."""

from fractions import Fraction as Q
from itertools import combinations, product

import ratesample as sample
from clear334 import DROP_END, DROP_Y, END
from finite334 import PATCH
from motion import add, scale
from sample334 import separate, sphere, vertex
from shut import Box, box
from slide334 import faces
from splitsample import seg
from unit334 import frame

CRITICAL = list(
    map(
        Q,
        [
            "23.10617149349846",
            "-3.875905451399889",
            "0",
            "-43.837432972900146",
            "1",
            "3.458096046342774",
            "-4.082874542919015",
            "0",
            "-22.60647181211883",
            "1",
            "2.028831547118709",
        ],
    )
)
DROP = Q("51.42170022916002")


def example():
    h, ref = frame()
    s = box(sample.ETA * Q("85.80272621"))
    c = (1 - s * s).sqrt()
    ref["N"] = ref["j"] = (box(0), -h * (1 + c), h * s)
    z = 2 * box(2).sqrt()
    ref["x"] = (box(0), -h * (3 + c + z * s) * Q(1, 3), h * (s - z * c) * Q(1, 3))
    ref["M"] = sphere(ref["A"], ref["z"], ref["j"], ref["M"])
    # The common disk solver checks the 33 bars, 16 balls and 136
    # internal face pairs. Check the remaining 17 pairs here.
    family = [sample.disk(ref, h, i)[1] for i in range(4)]
    for i, x in enumerate(family):
        for f in faces:
            sh = set(f) & set("xj")
            assert len(sh) <= 1
            if sh:
                assert vertex(x, f, "xj", next(iter(sh))), (i, f)
            else:
                assert seg(x, f), (i, f)
    for (i, x), (j, y) in combinations(enumerate(family), 2):
        for f, g in product(PATCH, repeat=2):
            assert separate(x, y, f, g, sample.GRID // 10**46), (i, j, f, g)
    print(
        "4 disks, sin(q)/eta =",
        float(s.lo / sample.ETA),
        "ratio",
        float(sample.RATIO),
        "gap > 1e-46",
    )
    print(
        "612 internal and 1944 cross comparisons including the extra segments passed."
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**130
        sample.STEP = add(scale(1 - sample.EPS, CRITICAL), scale(sample.EPS, END))
        sample.RATIO = sample.STEP[-1]
        sample.END = END
        sample.DROP = DROP * (1 - sample.EPS) + DROP_END * sample.EPS
        sample.DROP_Y = DROP_Y
        example()
    finally:
        Box.scale = old
