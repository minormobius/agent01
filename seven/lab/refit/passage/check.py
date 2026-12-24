"""Replay both extensions and the local exclusions with integer arithmetic."""

from passage import frames, stable_faces, links, changes, length
from stages import load, surface
from audit import edges
from verify import check_surface, check_geometry
from hinge import census, trial, step_test, exposure
from bounds import remaining
from motion import motion


def certify(z, target):
    T, E, fans, rim, seen = check_surface(z, load("before"))
    n = len(fans)
    assert len(seen) == target and len(T) == target + 635
    assert n - len(rim) == 501 and n == target - 2
    # This relabeling affects ties in the right-inverse computation. The
    # central star and the measured fold keep their original labels.
    order = list(range(8)) + list(range(n - 1, 7, -1))
    assert all(order[order[i]] == i for i in range(n))
    faces = [tuple(order[i] for i in f) for f in T]
    rays = surface(n, faces, True)[0]
    points = {k: [z[k][i] for i in order] for k in ("X", "V")}
    rate = check_geometry(dict(Q=z["Q"], **points), faces, edges(faces), rays)
    assert rate * 10**8 > 572 * z["Q"] ** 2
    print("Verified target count", target)
    return census(z)


def replay():
    old, step, new = frames()
    before = links(old)
    after = links(step)
    print("Added through 2103", stable_faces(step)[2720:])
    print("Next faces", stable_faces(new)[2738:])
    assert stable_faces(step)[-1] == (409, 1976, 410)
    assert len(old["ids"]) == 2084 and len(step["ids"]) == 2101
    assert set(new["ids"]) - set(step["ids"]) == {2014, 2015}
    assert stable_faces(new)[2738:] == [(410, 1976, 2014), (410, 2014, 2015)]
    sites = range(232, 617)
    closed = {i for i in sites if len(before[i]) == 8}
    assert len(closed) == 268 and {i for i in sites if len(after[i]) == 8} == closed | {409}
    assert [old["ids"][v] for v in before[409]] == [410, 152, 250, 1947, 2012, 2013, 1976]
    for z in (step, new):
        assert len(links(z)[409]) == 8
    print("Stable IDs of new vertices", sorted(set(new["ids"]) - set(old["ids"])))
    for pair in [(410, 1976), (409, 811), (814, 2066)]:
        print("Span in hundred-millionths", pair, [length(z, *pair) for z in (old, step, new)])
    for pair in [(409, 2014), (1976, 2015), (410, 1977), (2015, 1977)]:
        print("New span in hundred-millionths", pair, length(new, *pair))
    new_fans = links(new)
    assert [new["ids"][v] for v in new_fans[410]] == [251, 152, 409, 1976, 2014, 2015]
    assert [new["ids"][v] for v in new_fans[251]] == [1977, 1829, 662, 411, 153, 152, 410]
    assert [stable_faces(old)[k] for k in [686, 1516, 2487]] == [
        (193, 517, 317),
        (318, 1162, 814),
        (317, 811, 1918),
    ]
    moves = changes(old, step)
    assert moves[409] > 15_000_000 and moves[814] > 40_000_000
    print(
        "Displacements from 2085 to 2103 in hundred-millionths",
        {i: moves[i] for i in [409, 410, 193, 517, 317, 318, 1162, 814, 811, 1918]},
    )
    print("Geometry tie-break uses descending vertex IDs after the central star")
    assert certify(step, 2103) == {"acute": 718, "obtuse": 2589}
    assert certify(new, 2105) == {"acute": 720, "obtuse": 2589}
    trial()
    step_test(step, new)
    counts, examples = exposure(step)
    assert counts == {"acute excluded": 6, "one side only": 15}
    assert (410, 1976, 2014, 409) in examples
    assert exposure(new)[0] == {"acute excluded": 5, "one side only": 15}
    remaining(new)
    motion(new)
    print("PASS passage checks.")


if __name__ == "__main__":
    replay()
