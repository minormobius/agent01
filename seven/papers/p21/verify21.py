"""Exact checks for both new tips and all returns on the enlarged frame."""

from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / "p20"))
import verify20 as prev
from verify20 import (
    stars,
    tree,
    missing,
    json,
    norm2,
    sub,
    isqrt,
    m,
    geometry,
    clearance,
    margin,
    patch,
    order,
    Counter,
    follow,
    cycles,
    avoid,
)


def load():
    return json.loads((here / "frame.json").read_text())


def check():
    z = load()
    old = prev.load()
    assert z["T"][:3034] == old["T"]
    assert z["T"][3034:3040] == [
        [1494, 1493, 2252],
        [1494, 2252, 2224],
        [1493, 2223, 2252],
        [2163, 2241, 2253],
        [2158, 2163, 2253],
        [2158, 2253, 2236],
    ]
    assert z["T"][3040:] == [[2161, 2205, 2254], [2161, 2254, 2201]]
    T, E, L, fans, labels = prev.structure(z)
    assert len(T) == 3042 and len(E) == 5368 and len(L) == 2255
    assert all(None not in L[i] for i in [1493, 1494, 2163, 2158, 2161])
    assert z["Q"] == old["Q"] == 10**220
    for tip, ids in [
        (2252, [1493, 1494, 2223, 2224]),
        (2253, [2163, 2158, 2241, 2236]),
    ]:
        assert set(L[tip]) - {None} == set(ids)
        print(
            "Tip",
            tip,
            "old labels",
            ids,
            "movement floors in millionths",
            [isqrt(norm2(sub(z["X"][i], old["X"][i])) * 10**12) // z["Q"] for i in ids],
        )
    geometry(z, E, fans)
    print("Normal margin, millionths", margin(z, T))
    assert margin(z, T) >= 20999
    clearance(z, T, 27999, 27999, initial=2240)
    m.here = here
    W, _, _ = m.flex("W", z, T, E, fans)
    S = {i for i, w in enumerate(W) if any(w)}
    U = patch(L, labels)
    assert S == U.keys()
    print("Moving labels by word", Counter(U.values()))
    assert {i for i in order[130] if i not in S} == {45, 78}
    assert all(len(set(L[i]) - S - {None}) <= 2 for i in S)
    assert [len(set(L[i]) & S) for i in (214, 351, 573, 352, 215)] == [5, 7, 7, 7, 5]
    print("Fixed neighbors of the root", sorted(set(order[130]) - S))
    counts = []
    for o in [1, -1]:
        rows = tree(L, labels, o)
        assert list(map(len, rows)) == [1, 2, 5, 13, 34, 89, 205, 189]
        oldrows = tree(stars(len(old["X"]), old["T"])[0], labels, o)
        assert oldrows[:6] == rows[:6]
        assert [t for t in rows[6] if t[0] < 2252] == oldrows[6]
        assert sum(None not in L[i] for i, j, n in rows[5]) == 65
        prefix = [i for row in rows[:7] for i, _, _ in row]
        assert len(set(prefix)) == len(prefix)
        assert set(prefix[:144]) & S == {130} and set(prefix[144:]) & S == {1965, 1966}
        words = follow(L, 130, 573, o, 6, labels)
        assert words[1965] == words[1966] == ()
        assert set(words) - set(i for i, _, _ in oldrows[6]) == {2252, 2253, 2254}
        holes = missing(L, o, rows[5])
        assert sum(map(lambda t: len(t[2]), holes)) == 28
        assert len(holes) == 19
        counts.append(set(words))
        print(
            "Direction",
            o,
            "levels",
            list(map(len, rows)),
            "missing at",
            len(holes),
            "parents",
        )
        print("Tips reached from", [(i, j) for i, j, m0 in rows[6] if i >= 2252])
        print("Missing [site, incoming, slots]", holes)
        cycles(L, labels, o)
        avoid(L, labels, U, o)
    assert counts[0] == counts[1]


if __name__ == "__main__":
    check()
