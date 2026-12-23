"""Replay the additional faces with the verifier from the accompanying draft."""

from collections import Counter
from stages import compare, stable_faces, prefix
from audit import edges, geometric_exclusions, load, surface
from verify import check_surface, check_geometry, span
import retip

if not __debug__:
    raise RuntimeError("Assertions required")


def replay():
    base, z = compare()
    stable = stable_faces(z)
    offset = len(base["T"])
    ids, full = prefix(stable[:offset])
    assert (offset, len(ids), len(full)) == (2642, 2041, 233)
    for count, new_vertices, sites in [
        (2012, 0, [267, 327, 342, 463, 557]),
        (2017, 0, [266, 352, 356, 448, 472]),
        (2022, 0, [343, 345, 349, 382, 516]),
        (2046, 22, [332, 538]),
        (2058, 12, []),
        (2065, 6, [371]),
    ]:
        stop = count + 635
        current, closed = prefix(stable[:stop])
        assert ids <= current and len(current - ids) == new_vertices
        assert full <= closed and sorted(closed - full) == sites
        print("Target", count, "fresh vertices", new_vertices, "newly closed", sites)
        print("Additional faces (stable IDs)", stable[offset:stop])
        offset, ids, full = stop, current, closed
    assert offset == len(stable) and ids == set(z["ids"])
    T, E, fans, rim, seen = check_surface(z, load("before"))
    assert (len(fans), len(E), len(T), len(seen), len(fans) - len(rim)) == (
        2081,
        4849,
        2700,
        2065,
        483,
    )
    assert Counter(len(fans[i]) - 1 for i in range(232, 617)) == {
        2: 4,
        3: 3,
        4: 13,
        5: 32,
        6: 82,
        7: 251,
    }
    gaps = []
    for i in range(232, 617):
        f = fans[i]
        if len(f) == 7:
            d = span(z["X"], z["Q"], f[0], f[-1])
            gaps.append((abs(d - 10**8), i, d))
    # The next gap is much farther away than the rounding unit.
    first, second = sorted(gaps)[:2]
    assert first[0] + 1 < second[0] and first[1:] == (403, 100792796)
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
    assert retip.check(z, fans)[0] == {(1, True): 74, (2, True): 8}
    print("PASS all integer checks.")


if __name__ == "__main__":
    replay()
