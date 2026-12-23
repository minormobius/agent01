"""Replay the five additional faces with the verifier from the accompanying draft."""

from collections import Counter
import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[1] / "papers" / "p3"))
from audit import load, surface
from verify import check_surface, check_geometry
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
        4756,
        2647,
        2012,
        470,
    )
    assert Counter(len(fans[i]) - 1 for i in range(232, 617)) == {
        2: 6,
        3: 5,
        4: 26,
        5: 38,
        6: 72,
        7: 238,
    }
    old = surface(len(fans), base["T"], True)[0]
    closed = [i for i in range(len(fans)) if len(fans[i]) == 8 and len(old[i]) < 8]
    assert closed == [267, 327, 342, 463, 557]
    print("Newly closed", closed)
    print("Additional faces", T[2642:])
    h = check_geometry(z, T, E, fans)
    assert h * 10**8 > 572 * z["Q"] ** 2
    assert retip.check(z, fans)[0] == {(1, True): 63, (2, True): 9}
    print("PASS all integer checks.")


if __name__ == "__main__":
    replay()
