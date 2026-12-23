"""Write the comparison table, in cyclic order on the fifth rim."""

from audit import dot, geometric_exclusions, load, sub, surface
from math import isqrt
from verify import span
from pathlib import Path
import csv


def table():
    z = load("frame")
    b = load("before")
    X = z["X"]
    Q = z["Q"]
    new = surface(len(X), z["T"], True)[0]
    old = surface(len(b["X"]), b["T"], True)[0]
    blocked = set(geometric_exclusions(b))
    _, _, [boundary] = surface(617, z["T"][:847])
    with Path("rim.csv").open("w", newline="") as file:
        w = csv.writer(file, lineterminator="\n")
        w.writerow(
            [
                "position",
                "row",
                "column",
                "site",
                "previous_faces",
                "refit_faces",
                "newly_closed",
                "old_geometry_exclusion",
                "remaining_incident_faces",
                "moved_by_floor_1e-8",
                "first_endpoint",
                "second_endpoint",
                "six_face_span_floor_1e-8",
                "added_face_ids_zero_based",
            ]
        )
        for k, i in enumerate(boundary):
            f = new[i]
            u = len(old[i]) - 1
            v = len(f) - 1
            delta = sub(X[i], [y * (Q // b["Q"]) for y in b["X"][i]])
            length = isqrt(dot(delta, delta) * 10**16) // Q
            ends = [f[0], f[-1], span(X, Q, f[0], f[-1])] if v == 6 else ["", "", ""]
            w.writerow(
                [
                    k + 1,
                    1 + k // 55,
                    1 + k % 55,
                    i,
                    u,
                    v,
                    int(u < 7 and v == 7),
                    int(i in blocked),
                    7 - v,
                    length,
                    *ends,
                    " ".join(str(j) for j, q in enumerate(z["T"]) if j >= 2544 and i in q),
                ]
            )


if __name__ == "__main__":
    table()
