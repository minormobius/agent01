"""Free the entire sixth band of long_rim65 and bound simultaneous completions."""

import argparse
from collections import Counter
from long_joined import here, checked, boundary, geometry, longest, load
from long_link_replay import inner, verify, base_rows


def regenerate(source):
    """Optional floating point discovery. Always check with integer intervals."""
    from long_link import np, Q, angular_cover, search

    pts, point = inner(source, 10**12)
    x = np.array([[a.lo / Q for a in vec] for vec in pts])
    front = {
        "215": angular_cover(x, point, 127, 215),
        "216": angular_cover(x, point, 127, 216, depths=(16, 8)),
    }
    result = search(x, 127, front, paired=True, cutoff=90)
    assert result is not None
    return result


def run(rebuild=False):
    rim = load("rim65")
    record = load("capacity65")
    active = set(rim["extra"])
    assert len(active) == 65 and len(boundary) == 89
    source = here / "long_rim65.json"
    points, point = inner(source, 10**9)
    assert len(points) == len(base_rows) == 144

    def same_prefix(X):
        for i, vec in enumerate(points):
            for a, b in zip(X[i], vec, strict=True):
                assert (a.lo, a.hi) == (b.lo, b.hi)

    X, _, _ = geometry(rim, 10**7)
    same_prefix(X)
    possible = active.copy()
    parent = dict(rim)
    parent.pop("wings")
    prefix = parent["choices"][:143]

    def pairs(centers):
        return {a for a, (b, k) in boundary.items() if a in centers and b in centers}

    compatible = pairs(active)
    assert len(compatible) == 55
    for centers, choices in record["positive"] + record["pairs"]:
        assert centers == sorted(set(centers)) and set(centers) <= boundary.keys()
        print("positive", centers)
        X, _ = checked(dict(parent, extra=centers, choices=prefix + choices))
        same_prefix(X)
        possible.update(centers)
        compatible.update(pairs(centers))
    assert [65, 84, 99] in [s for s, _ in record["positive"]]

    _, tight = inner(source, 10**12)
    if rebuild:
        import json

        assert json.loads(json.dumps(regenerate(source))) == record["negative"]["127"]
        print("reproduced center 127")
    excluded = set()
    stats = Counter()
    cells = 0
    for k, cert in record["negative"].items():
        v = int(k)
        assert v in boundary.keys() - possible - excluded
        l, r, counts = verify(v, tight if v == 127 else point, cert)
        print("excluded", v, l, r, dict(counts))
        cells += l * r
        stats.update(counts)
        excluded.add(v)
    print("initial", cells, "terminal", cells + stats["split"], dict(stats))
    unknown = boundary.keys() - possible - excluded
    print(
        "possible individually",
        len(possible),
        "excluded",
        len(excluded),
        "open",
        sorted(unknown),
    )
    assert (
        len(possible) == 75
        and excluded == {55, 57, 62, 77, 85, 89, 91, 100, 107, 108, 109, 127, 138, 139}
        and not unknown
    )
    assert (
        cells == 2203 and cells + stats["split"] == 8411 and stats["middle_pair"] == 82
    )

    assert compatible == pairs(possible) and len(compatible) == 66
    print(
        "neighboring pairs",
        len(compatible),
        "realized",
        len(boundary) - len(compatible),
        "excluded",
    )

    # No completed run crosses the only change in screw index.
    assert [(v, k) for v, (_, k) in boundary.items() if k] == [(55, -2)]
    assert 55 in excluded
    low = longest(rim)
    high = longest(dict(extra=sorted(boundary.keys() - excluded)))
    assert len(low) == 41 and high == low + [99, 65]
    assert boundary[100] == (low[0], 0) and boundary[65] == (108, 0)
    assert {100, 108} <= excluded
    print("longest run bounds", len(low), len(high), high)
    print("simultaneous bounds", len(active), len(boundary) - len(excluded))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--regenerate",
        action="store_true",
        help="rediscover the paired exclusions at 127",
    )
    run(ap.parse_args().regenerate)
