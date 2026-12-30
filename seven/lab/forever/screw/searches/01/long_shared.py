"""Two additional incompatibilities between individually feasible fans."""

from long_free import (
    here,
    json,
    realize,
    base_faces,
    base_rows,
    locate,
    Q,
    verify,
    fans,
    rows,
)


from long_search import boundary, checked


def available(original, base):
    # Use with the independent replays in long_28 and long_free for the
    # individual decisions, including full replay of the parent strip.
    initial = set(original["extra"])
    one = set(json.loads((here / "long_28.json").read_text())["extra"])
    two = set(map(int, json.loads((here / "long_free_fits.json").read_text())))
    possible = initial | one | two
    assert len(initial) == 64 and len(possible) == 76
    pairs = {(v, b) for v, (b, k) in boundary.items()}
    blocked = {e for e in pairs if not set(e) <= possible}
    present = {e for e in pairs if set(e) <= initial}
    fits = json.loads((here / "long_shared_fits.json").read_text())
    assert len(blocked) == 22 and len(present) == 53 and len(fits) == 12
    for k, (b, choices) in fits.items():
        a = int(k)
        assert boundary[a] == (b, 0) and (a, b) not in present | blocked
        print("joint fit", a, b)
        checked(dict(base, extra=sorted([a, b]), choices=base["choices"] + choices))
        present.add((a, b))
    assert pairs - present - blocked == {(99, 65), (127, 80)}
    print(
        len(present),
        "possible adjacent pairs and",
        len(blocked),
        "with an impossible endpoint",
    )


def run():
    den = 10**9
    data = json.loads((here / "long_pair.json").read_text())
    assert data["rings"] == 5 and data["grid"] == 10**9
    original = data.copy()
    data.pop("extra")
    data.pop("wings")
    data["choices"] = data["choices"][: len(base_rows) - 1]
    available(original, data)
    pts, block, move, _ = realize(data)
    assert block == base_faces
    point = locate(pts, move, (Q + den - 1) // den)
    cells = json.loads((here / "long_shared_cells.json").read_text())
    for a, b, t, sign, lo, hi in [
        (65, 99, 188, 1, 139, 154),
        (80, 127, 216, -1, 0, 60),
    ]:
        assert set(fans[a]) & set(fans[b]) == {t}
        assert rows[t] == [(b, 0), (a, 0)]
        # Both charts use the identical directed edge and old apex.
        assert fans[a][0] == fans[b][1] == t
        assert cells[str(a)][0][0][0][0] == cells[str(b)][0][1][0][0]
        # For every closed parameter cell one center has no exemption.
        skip = [(sign, lo, hi)]
        rest = [(-sign, 0, 256), (sign, 0, lo), (sign, hi, 256)]
        for s in (1, -1):
            for j in range(256):
                assert (
                    sum(
                        any(k == s and u <= j < z for k, u, z in domain)
                        for domain in [skip, rest]
                    )
                    == 1
                )
        for v, exempt in [(a, skip), (b, rest)]:
            result = verify(v, point, cells[str(v)], {t: exempt})
            print("restricted", v, t, result, flush=True)
        print("incompatible neighbors", a, b)
    print("65 of 89 adjacent pairs feasible, simultaneous count at most 74")


if __name__ == "__main__":
    run()
