"""Replay the additional faces with the verifier from the accompanying draft."""

from collections import Counter
import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[1] / "papers" / "p3"))
from audit import edges, geometric_exclusions, load, surface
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
        4766,
        2657,
        2022,
        480,
    )
    assert Counter(len(fans[i]) - 1 for i in range(232, 617)) == {
        2: 4,
        3: 6,
        4: 26,
        5: 39,
        6: 62,
        7: 248,
    }
    old = surface(len(fans), base["T"], True)[0]
    closed = [i for i in range(len(fans)) if len(fans[i]) == 8 and len(old[i]) < 8]
    assert closed == [266, 267, 327, 342, 343, 345, 349, 352, 356, 382, 448, 463, 472, 516, 557]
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
    formerly_blocked = set(geometric_exclusions(load("before")))
    cleared = sorted(i for i in formerly_blocked if len(fans[i]) == 8)
    assert cleared == [241, 270, 297, 340, 345, 360, 370]
    print("Former geometric exclusions now closed", cleared)
    # Tie-breaking in the peel changes the inverse bound. Reverse the order of
    # IDs beyond the central star only during geometry verification. This
    # involution fixes vertices 2 and 7 of the measured fold. The face order
    # and all incidences, rays and coordinates are transported together.
    order = list(range(8)) + list(range(len(fans) - 1, 7, -1))
    assert all(order[order[i]] == i for i in range(len(fans)))
    faces = [tuple(order[i] for i in t) for t in T]
    points = {k: [z[k][i] for i in order] for k in ("X", "V")}
    rays = surface(len(fans), faces, True)[0]
    print("Geometry tie-break uses descending vertex IDs after the central star")
    h = check_geometry(dict(Q=z["Q"], **points), faces, edges(faces), rays)
    assert h * 10**8 > 572 * z["Q"] ** 2
    assert retip.check(z, fans)[0] == {(1, True): 56, (2, True): 6}
    print("PASS all integer checks.")


if __name__ == "__main__":
    replay()
