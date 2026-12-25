"""Compact coordinates for the tip comparison and independent support diagram."""

from argparse import ArgumentParser

from pattern import example
from renewal import example as alternative
from verify21 import here, json, load, missing, prev, stars, tree


def scene(z, labels):
    L, _, _, _ = stars(len(z["X"]), z["T"])
    data = {}
    for o in (1, -1):
        rows = tree(L, labels, o)

        def item(site, parent, n, direction=o):
            link = L[site]
            k = link.index(parent)
            return [site, n, [link[(k + direction * a) % 7] for a in range(7)]]

        holes = [item(*t) for t in rows[5] if missing(L, o, [t])]
        holes.sort(key=lambda row: (row[0] != 1490, row[0]))
        data[o] = {"holes": holes, "levels": [len(r) for r in rows]}
    P = [[round(v / z["Q"], 8) for v in row] for row in z["X"]]
    return {"P": P, "T": z["T"], "cases": data}


def build():
    # verify21 adds Paper 20 to the module search path.
    from limits import D, pairs

    old = prev.load()
    z = load()
    labels = prev.cuts("D", prev.read("D"))
    locks = []
    for tip, (ids, w, k) in enumerate(pairs, 2252):
        center = [
            sum(old["X"][i][a] * v for i, v in zip(ids, w)) / (D * old["Q"])
            for a in range(3)
        ]
        locks.append({"ids": ids, "center": center, "eps": k, "tip": tip})
    rings, A, L = example(6)
    candidate, high = alternative(7)
    edges = [
        [i, j] for i, link in enumerate(L) for j in link if j is not None and j > i
    ]
    route = [(0, rings[1][2], 2)]
    paths = []
    for _ in range(6):
        route = [v for state in route for v, _ in prev.choices(L, {}, 1, state)]
        paths.extend([j, i] for i, j, m in route)
    return {
        "old": scene(old, labels),
        "new": scene(z, labels),
        "locks": locks,
        "graph": {
            "rings": rings,
            "A": sorted(A),
            "E": edges,
            "paths": paths,
            "candidate": candidate,
            "high": high,
        },
    }


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    data = json.dumps(build(), separators=(",", ":")) + "\n"
    path = here / "view.json"
    if parser.parse_args().check:
        assert data == path.read_text()
    else:
        path.write_text(data)
    print("Checked the two frames, both orders and the radial diagram")
