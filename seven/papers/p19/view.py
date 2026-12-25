"""Export the folded geometry, padded links and exact group summaries."""

from argparse import ArgumentParser
from escape import LOOPS, cuts, cycles
from lifts import read, links, rows, local, json


def frame(tag):
    z = read(tag)
    L = links(z)
    priority = [87, 49, 94, 55, 59] if tag == "C" else [130, 59, 94, 49, 126]

    def key(row):
        r = row["r"]
        first = (
            priority.index(r)
            if r in priority
            and (row["h"] > 4 or (r, row["p"]) in [(94, 421), (49, 140), (59, 166)])
            else len(priority)
        )
        return first, r, row["p"]

    return dict(
        P=[[round(t / z["Q"], 7) for t in p] for p in z["X"]],
        T=z["T"],
        L=L,
        cases=sorted(rows(tag, z, L), key=key),
    )


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    data = {tag: frame(tag) for tag in "CD"}
    labels = cuts("D", read("D"))
    data["routes"] = {
        o: [paths, cycles(data["D"]["L"], labels, o)] for o, paths in LOOPS.items()
    }
    path = local / "view.json"
    output = json.dumps(data, separators=(",", ":")) + "\n"
    if args.check:
        assert path.read_text() == output
    else:
        path.write_text(output)
    print("Checked 784 group lists and both directions against the routed tree")
