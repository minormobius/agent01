"""Rotate free apices, fill more fans, and certify the result. See CONTINUATION.md."""

import argparse
import ctypes
import json
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from scipy.spatial import cKDTree

from geom import Mesh
from patch_exact import verify
from search8 import cut, fans, relax, t7, t8, v7
from solve import polish


def subset(full):
    faces = t8[:cut] + [t for v in sorted(full) for t in fans[v]]
    ids = np.unique(faces)
    return np.ascontiguousarray(faces, dtype=np.int32), ids


def propose(args, x, old):
    faces, _ = subset(old)
    # Fill the less flexible two-triangle gaps first. Within each group
    # the order matters, since a fan may take away its neighbor's hinge.
    order = sorted(fans.keys() - old)
    np.random.default_rng(args.seed).shuffle(order)
    order.sort(key=lambda v: len(fans[v]))
    if not order:
        raise ValueError("eighth layer already complete")
    jobs = []
    for v in order:
        f = fans[v]
        a, b = f[0][1], f[-1][2]
        ia, ib = [len(t7) + i - v7 for i in (a, b)]
        if faces[ia, 2] != v or faces[ib, 0] != v:
            raise ValueError("unexpected apex order")
        jobs.append(
            [
                v,
                a,
                b,
                f[0][2],
                f[-1][1],
                ia,
                ib,
                int(faces[ia, 0] not in old),
                int(faces[ib, 2] not in old),
                0,
            ]
        )
    jobs = np.ascontiguousarray(jobs, dtype=np.int32)
    spin = ctypes.CDLL(str(args.library.resolve())).spin
    ptr = ctypes.c_void_p
    integer = ctypes.c_int
    spin.argtypes = [
        ptr,
        ptr,
        integer,
        ptr,
        integer,
        integer,
        integer,
        integer,
        integer,
        ctypes.c_double,
    ]
    spin.restype = integer
    count = spin(
        x.ctypes.data,
        faces.ctypes.data,
        len(faces),
        jobs.ctypes.data,
        len(jobs),
        args.angles,
        args.samples,
        args.pairs,
        args.seed,
        args.tolerance,
    )
    new = set(jobs[jobs[:, -1] > 0, 0].tolist())
    if len(new) != count:
        raise ValueError("incorrect proposal count")
    print(count, "proposals", flush=True)
    return old | new


def drop_strained(x, ids, edges, errors, new, distance):
    # Remove only recently added fans, near the worst residuals.
    bad = edges[errors > max(4e-4, 0.15 * max(errors))]
    if not len(bad):
        bad = edges[[errors.argmax()]]
    near = cKDTree(x[ids[bad.ravel()]])
    dropped = set()
    for v in new:
        idx = [v, fans[v][0][1]] + [t[2] for t in fans[v]]
        if min(near.query(x[idx])[0]) < distance:
            dropped.add(v)
    return dropped


def certify(output, points, tris):
    with TemporaryDirectory() as work:
        path = Path(work) / "proposal.json"
        path.write_text(
            json.dumps(
                {"P": points.tolist(), "T": tris.tolist()}, separators=(",", ":")
            )
        )
        verify(path)
        with output.open("xb") as out:
            out.write(path.read_bytes())


def run(args):
    verify(args.input)
    sheet = json.loads(args.input.read_text())
    old = {t[0] for t in sheet["T"][cut:]}
    _, ids = subset(old)
    x = np.zeros((1 + max(map(max, t8)), 3), dtype=np.float64)
    x[ids] = sheet["P"]
    full = propose(args, x, old)
    if args.skip_relaxation and full != old:
        faces, ids = subset(full)
        certify(args.output, x[ids], np.searchsorted(ids, faces))
        return
    seed = x.copy()
    for j in range(6):
        if full == old:
            break
        faces, ids = subset(full)
        tris = np.searchsorted(ids, faces)
        mesh = Mesh(tris, len(ids))
        if j:
            schedule = "1 1 .01 .005 .5 1400 .03\n1 1 .01 .0025 .5 2400 .022"
        elif args.tolerance == 0:
            schedule = "1 1 .01 .016 .4 1400 .05\n1 1 .01 .006 .45 1700 .04"
        else:
            schedule = "1 1 .01 .008 .45 1800 .055\n1 1 .01 .004 .5 1600 .03"
        x[ids] = relax(args.engine, x[ids], tris, schedule)
        errors = np.abs(mesh.lengths(x[ids]) - 1)
        print(len(full - old), "new fans, peak length error", errors.max(), flush=True)
        if errors.max() < 5e-6:
            y = polish(mesh, x[ids])
            if mesh.crossings(y):
                raise ValueError("crossing after polishing, try a different seed")
            certify(args.output, y, tris)
            return
        full -= drop_strained(x, ids, mesh.E, errors, full - old, args.prune + 0.22 * j)
        if j % 3 == 2:
            x = seed.copy()
    raise ValueError("no improvement certified, try different parameters")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", type=Path)
    parser.add_argument("library", type=Path)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument(
        "--skip-relaxation",
        action="store_true",
        help="test the proposed coordinates directly without numerical optimization",
    )
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--angles", type=int, default=128)
    parser.add_argument("--samples", type=int, default=24)
    parser.add_argument("--pairs", type=int, default=500)
    parser.add_argument(
        "--tolerance",
        type=float,
        default=0,
        help="maximum Euclidean norm of new edge length errors per proposal",
    )
    parser.add_argument("--prune", type=float, default=0.38)
    args = parser.parse_args()
    if args.output.exists():
        parser.error("choose an unused output path")
    if not (
        0 <= args.tolerance <= 1
        and args.prune > 0
        and 0 <= args.seed < 2**31
        and 1 <= args.angles <= 4096
        and 1 <= args.pairs < 2**31
        and 1 <= args.samples < 2**27
    ):
        parser.error("invalid search parameters")
    run(args)
