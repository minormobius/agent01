"""Search from a seven-layer disk or keep adding fans to a partial eighth.
Run with OPENBLAS_NUM_THREADS=1. See THREE.md. Never overwrite a witness."""

import argparse
import io
import json
import subprocess
from collections import defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np

from collar import collar
from disk import disk
from geom import Mesh
from patch_exact import topology, verify
from solve import polish

v7, t7, _ = disk(7)
_, t8, _ = disk(8)
cut = len(t7) + v7 - disk(6)[0]
fans = defaultdict(list)
for t in t8[cut:]:
    fans[t[0]].append(t)


def relax(engine, x, tris, schedule, *, initial=None, chord_limit=None):
    mesh = Mesh(tris, len(x))
    stream = io.StringIO()
    print(len(x), len(tris), len(mesh.E), file=stream)
    np.savetxt(stream, x)
    np.savetxt(stream, tris, fmt="%d")
    np.savetxt(
        stream,
        np.c_[mesh.E, mesh.lengths(initial if initial is not None else x)],
        fmt="%d %d %.16g",
    )
    chords = []
    if chord_limit is not None:
        done = {t[0] for t in tris[cut:]}
        chords = [
            (f[0][1], f[1][2]) for v, f in fans.items() if v not in done and len(f) == 2
        ]
    print(len(chords), chord_limit or 0, file=stream)
    for a, b in chords:
        print(a, b, file=stream)
    print(schedule, file=stream)
    with TemporaryDirectory(dir=".") as work:
        path = Path(work) / "points.bin"
        subprocess.run(
            [engine.resolve(), path], input=stream.getvalue(), text=True, check=True
        )
        x = np.fromfile(path).reshape(len(x), 3)
    if initial is None:
        return x
    x = x[: max(map(max, tris)) + 1]
    mesh = Mesh(tris, len(x))
    if np.max(abs(mesh.lengths(x) - 1)) > 1e-4:
        raise ValueError("edge errors too large to polish")
    x = polish(mesh, x)
    if np.max(abs(mesh.lengths(x) - 1)) > 1e-12 or mesh.crossings(x):
        raise ValueError("numerical check failed")
    return {"P": x.tolist(), "T": tris}


def grow_apices(engine, path):
    # Keep the unconnected points of the collar as movable obstacles
    # during growth, then discard them before Newton polishing.
    short, _ = collar(path)
    tris = t8[:cut]
    if Mesh(tris, len(short)).crossings(short):
        raise ValueError("initial slivers cross")
    # tau start/end/increment, target separation, weight, iterations, skin
    midway = relax(
        engine,
        short,
        tris,
        """
.025 .8 .025 .052 .5 40 .12
.81 1 .01 .032 .5 45 .09
1 1 .01 .02 .5 1500 .06""",
    )
    return relax(
        engine,
        midway,
        tris,
        """
1 1 .01 .008 .6 3000 .045
1 1 .01 .004 .6 3000 .025""",
        initial=short,
    )


def add_fans(engine, sheet, trials, chord_limit=None):
    full = {t[0] for t in sheet["T"][cut:]}
    request = dict(
        **sheet, fans=[fans[i] for i in sorted(fans.keys() - full)], trials=trials
    )
    result = subprocess.run(
        ["node", Path(__file__).with_name("extend.mjs")],
        input=json.dumps(request),
        text=True,
        check=True,
        capture_output=True,
    )
    proposal = json.loads(result.stdout)
    # Match each new chain to its abstract vertices and compress gaps.
    index = {i: i for i in range(v7 + cut - len(t7))}
    seen = defaultdict(list)
    for t in proposal["T"][cut:]:
        seen[t[0]].append(t)
    extra = []
    for parent in sorted(seen):
        for t, actual in zip(fans[parent], seen[parent], strict=True):
            extra.append(t)
            for i, j in zip(t, actual):
                if index.setdefault(i, j) != j:
                    raise ValueError("inconsistent indices")
    renum = {i: j for j, i in enumerate(sorted(index))}
    tris = t8[:cut] + [tuple(renum[i] for i in t) for t in extra]
    x = np.array([proposal["P"][index[i]] for i in sorted(index)])
    topology(len(x), tris)
    return relax(
        engine,
        x,
        tris,
        """
1 1 .01 .022 .35 1500 .06
1 1 .01 .009 .5 1800 .04
1 1 .01 .003 .5 2000 .02""",
        initial=x,
        chord_limit=chord_limit,
    )


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("engine", type=Path)
    ap.add_argument("input", type=Path)
    ap.add_argument("output", type=Path)
    ap.add_argument(
        "--seven", action="store_true", help="input is a full disk of seven layers"
    )
    ap.add_argument("--trials", type=int, default=150)
    ap.add_argument(
        "--chord-limit",
        type=float,
        help="soft upper bound on open two-step chords before adding fans",
    )
    args = ap.parse_args()
    if args.output.exists():
        ap.error("choose an unused output path")
    if args.seven:
        sheet = grow_apices(args.engine, args.input)
    else:
        verify(args.input)
        sheet = json.loads(args.input.read_text())
    if args.chord_limit is not None:
        x = np.array(sheet["P"])
        sheet = relax(
            args.engine,
            x,
            sheet["T"],
            "1 1 .01 .020 .5 5000 .07",
            initial=x,
            chord_limit=args.chord_limit,
        )
    if args.trials > 0:
        sheet = add_fans(args.engine, sheet, args.trials, args.chord_limit)
    with args.output.open("x") as f:
        json.dump(sheet, f, separators=(",", ":"))
    verify(args.output)
