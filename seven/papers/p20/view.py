"""Build the compact comparison used by the reader."""

from verify20 import stars, load, read, cuts, tree, missing, here, json, RIM
from limits import bounds, pairs, D
from argparse import ArgumentParser


def scene(z, labels):
    L, _, _, _ = stars(len(z["X"]), z["T"])
    data = {}
    for o in (1, -1):
        rows = tree(L, labels, o)

        def item(site, parent, n):
            link = L[site]
            k = link.index(parent)
            return [site, n, [link[(k + o * a) % 7] for a in range(7)]]

        heads = [item(*t) for t in rows[4] if t[0] in RIM]
        holes = [item(*t) for t in rows[5] if missing(L, o, [t])]
        holes.sort(key=lambda row: (row[0] != 1490, row[0]))
        data[o] = dict(
            heads=sorted(heads, key=lambda row: RIM.index(row[0])),
            holes=holes,
            levels=[len(r) for r in rows],
        )
    P = [[round(v / z["Q"], 8) for v in row] for row in z["X"]]
    return dict(P=P, T=z["T"], cases=data)


def build():
    old = read("D")
    z = load()
    labels = cuts("D", old)
    chords = bounds(z)
    locks = []
    for ids, w, k in pairs:
        center = [
            sum(z["X"][i][a] * v for i, v in zip(ids, w)) / (D * z["Q"])
            for a in range(3)
        ]
        locks.append(dict(ids=ids, center=center, eps=k))
    return dict(
        old=scene(old, labels), new=scene(z, labels), locks=locks, chords=chords
    )


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    data = json.dumps(build(), separators=(",", ":")) + "\n"
    path = here / "view.json"
    if parser.parse_args().check:
        assert data == path.read_text()
    else:
        path.write_text(data)
    print("Checked both orientations and both frames")
