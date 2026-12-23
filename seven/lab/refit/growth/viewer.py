"""Rebuild the offline 3D comparison from the two verified frames."""

import argparse
import json
from math import isqrt
from growth import changes, frames, here
from stages import paper, surface
from build import Frame, opening_view
from frontier import tipdata, S
from sweep import cover
from verify import span


def build():
    old, new = frames()
    delta = changes(old, new)
    a, b = Frame(old), Frame(new)
    links = surface(len(old["ids"]), old["T"], True)[0]
    after = surface(len(new["ids"]), new["T"], True)[0]
    cases = []
    for i in range(232, 617):
        if len(links[i]) != 7:
            continue
        (_, s, t), loose = tipdata(links, i)
        anchors = [old["ids"][v] for v in (s, t)]
        ends = [a.fans[i][j] for j in (0, -1)]
        if i in delta:
            record = delta[i]
            assert len(after[i]) == 8
        else:
            assert a.fans[i] == b.fans[i]
            (_, s, t), loose = tipdata(after, i)
            assert anchors == [new["ids"][j] for j in (s, t)]
            chord = span(new["X"], new["Q"], s, t)
            lower = max(0, (chord - isqrt(3 * 10**16) - 1) // 2) if len(loose) == 1 else 0
            record = dict(
                i=i, anchors=anchors, ends=ends, lower=lower, tips=[new["ids"][v] for v in loose]
            )
        assert record["ends"] == ends and record["anchors"] == anchors
        view = opening_view(b, i, anchors if record["lower"] else ends)
        cases.append(
            dict(
                **record,
                view=view,
                models=[w.patch(i, ends, len(a.faces), anchors) for w in (a, b)],
            )
        )
    assert len(cases) == 82
    # Site 409 grew on the other side of the new triangle at 250.
    assert a.fans[409] == [410, 152, 250] and b.fans[409] == [
        410,
        152,
        250,
        1947,
        2012,
        2013,
        1976,
    ]
    ends = [[410, 250], [410, 1976]]
    cases.append(
        dict(
            i=409,
            chain=True,
            ends=ends,
            view=opening_view(b, 409, ends[1]),
            models=[w.patch(409, ends[j], len(a.faces), []) for j, w in enumerate((a, b))],
        )
    )
    covered = {k for c in cases for k in b.incident[c["i"]] if k >= len(a.faces)}
    assert covered == set(range(len(a.faces), len(b.faces)))
    basis, obstacles, arcs = cover(new)
    trial = dict(
        basis=basis,
        obstacles=obstacles,
        arcs=[[a / S, c / S, k] for a, c, k in arcs],
        points=[b.positions[i] for i in [410, 409, *sum((list(f) for f in obstacles), [])]],
    )
    util = (paper / "lab.in").read_text().split("const data=@DATA@\n")[1].split("@DRAW@")[0]
    renderer = [util] + [(paper / p).read_text() for p in ("draw.js", "camera.js")]
    page = (here / "compare.in").read_text()
    for key, val in dict(
        TRIAL=json.dumps(trial, separators=(",", ":")),
        CASES=json.dumps(cases, separators=(",", ":")),
        RENDERER="\n".join(renderer),
        N=len(delta),
        FACES=f"{len(new['T']) - 635:,}",
        LEFT=2240 + 635 - len(new["T"]),
        FULL=251 + len(delta),
    ).items():
        page = page.replace(f"@{key}@", str(val))
    return page


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    dest = here / "compare.html"
    if parser.parse_args().check:
        assert dest.read_text() == build(), "Comparison needs rebuilding"
    else:
        dest.write_text(build())
