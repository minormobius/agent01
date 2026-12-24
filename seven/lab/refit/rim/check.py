"""Integer replay for the current rim and the position-only exclusions."""

from collections import Counter
from ledger import history, rim, stable_faces
from passage import links
from stages import load, surface
from audit import edges
from verify import check_surface, check_geometry
from hinge import census, exposure
from obstacle import obstruction, scan
from bounds import exclusions
from seal import S
from travel import travel


def check():
    old, _, previous, z = history()
    extra = stable_faces(z)[len(previous["T"]) :]
    print("Added since 2105", extra)
    assert extra == [
        (254, 2016, 670),
        (438, 2027, 1849),
        (301, 774, 2053),
        (526, 2069, 1842),
        (464, 1986, 2037),
        (350, 2091, 887),
        (262, 2023, 1981),
    ]
    assert set(z["ids"]) - set(previous["ids"]) == {2016, 2027, 2053, 2069, 1986, 2091, 1981}
    T, E, fans, boundary, seen = check_surface(z, load("before"))
    n = len(fans)
    assert (n, len(E), len(T), len(seen), n - len(boundary)) == (2110, 4925, 2747, 2112, 501)
    assert z["ids"][:617] == list(range(617))
    for prior in [old, previous]:
        before = links(prior)
        gains = [i for i in rim() if len(fans[i]) > len(before[i])]
        print("Growing fans after", len(prior["T"]) - 635, gains)
        assert len(gains) == (21 if prior is old else 7)
    order = list(range(8)) + list(range(n - 1, 7, -1))
    assert all(order[order[i]] == i for i in range(n))
    faces = [tuple(order[i] for i in f) for f in T]
    rays = surface(n, faces, True)[0]
    points = {k: [z[k][i] for i in order] for k in ("X", "V")}
    rate = check_geometry(dict(Q=z["Q"], **points), faces, edges(faces), rays)
    assert rate * 10**8 > 572 * z["Q"] ** 2
    assert census(z) == {"acute": 725, "obtuse": 2591}
    assert exposure(z)[0] == {"acute excluded": 2, "one side only": 8}
    counts, free, results = exclusions(z)
    assert counts == {"length": 106, "circle": 10, "unexposed length": 9, "unexposed": 3}
    assert free == 114 and results == {
        (1, "local"): 67,
        (1, "collision"): 4,
        (2, "local"): 4,
        (2, "collision"): 2,
    }
    print("251, position radius 0.016, hits on the minus and plus branches", obstruction(z))
    for r in [10000, 1000]:
        cases = scan(z, r * S // 10**6)
        counts = Counter("distance" if v == "distance" else "collision" for v in cases.values())
        assert counts == (
            {"distance": 11, "collision": 4} if r == 10000 else {"distance": 13, "collision": 20}
        )
        print("Position radius in millionths", r, dict(counts))
        print("Distance cases", [i for i, v in cases.items() if v == "distance"])
        for i, v in cases.items():
            if v != "distance":
                print(i, *v)
    travel(z)
    print("PASS rim checks.")


if __name__ == "__main__":
    check()
