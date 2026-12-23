"""Replay the additional faces with the verifier from the accompanying draft."""

from collections import Counter
import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[1] / "papers" / "p3"))
from audit import load, surface
from verify import check_surface, check_geometry, span
import retip

if not __debug__:
    raise RuntimeError("Assertions required")


def replay():
    base = load("frame")
    z = json.loads((here / "frame.json").read_text())
    assert z["ids"] == base["ids"]
    assert z["T"][:2642] == base["T"]
    T, E, fans, rim, seen = check_surface(z, load("before"))
    assert (len(fans), len(E), len(T), len(seen), len(fans) - len(rim)) == (
        2041,
        4761,
        2652,
        2017,
        475,
    )
    assert Counter(len(fans[i]) - 1 for i in range(232, 617)) == {
        2: 5,
        3: 5,
        4: 27,
        5: 38,
        6: 67,
        7: 243,
    }
    old = surface(len(fans), base["T"], True)[0]
    closed = [i for i in range(len(fans)) if len(fans[i]) == 8 and len(old[i]) < 8]
    assert closed == [266, 267, 327, 342, 352, 356, 448, 463, 472, 557]
    print("Newly closed", closed)
    print("Additional faces", T[2642:])
    gaps = []
    for i in range(232, 617):
        f = fans[i]
        if len(f) == 7:
            d = span(z["X"], z["Q"], f[0], f[-1])
            gaps.append((abs(d - 10**8), i, d))
    # The next gap is much farther away than the rounding unit.
    first, second = sorted(gaps)[:2]
    assert first[0] + 1 < second[0] and first[1] == 403
    print("Nearest one-face gap at", first[1], "span in hundred-millionths", first[2])
    h = check_geometry(z, T, E, fans)
    assert h * 10**8 > 572 * z["Q"] ** 2
    assert retip.check(z, fans)[0] == {(1, True): 59, (2, True): 8}
    print("PASS all integer checks.")


if __name__ == "__main__":
    replay()
