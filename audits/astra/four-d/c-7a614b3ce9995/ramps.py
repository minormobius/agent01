"""Draft 2. Count shortest essential cycles in B independently of the circle data."""

import json
import math
from collections import Counter, defaultdict

import numpy as np
from draft import V, X, edges, faces, lab, links, q, root, sizes, tags
from exact import grow


def canonical(ids):
    # In the period quotient a vertex class and a neighbour class determine
    # the edge and its exact displacement. Quotient by reversal and rotation.
    return min(s[i:] + s[:i] for s in (ids, ids[::-1]) for i in range(len(ids)))


def enumerate_cycles():
    at_depth = Counter()
    classes = Counter()
    for start in range(24):
        labels, tri = grow(links, start, 6)
        # Count shortest paths to every lift above the initial vertex in B.
        prev = defaultdict(set)
        depth = [d for d in range(7) for _ in range(sizes[d] - (sizes[d - 1] if d else 0))]
        assert len(depth) == len(labels)
        for f in tri:
            for a, b in zip(f, f[1:] + f[:1]):
                if depth[a] != depth[b]:
                    prev[max(a, b)].add(min(a, b))

        def walks(i):
            if not i:
                yield (start,)
            for parent in prev[i]:
                for path in walks(parent):
                    yield (*path, labels[i])

        pos = [q[start]]
        for i in range(1, len(labels)):
            targets = {
                tuple(x + y for x, y in zip(pos[j], V[labels[j], labels[i]])) for j in prev[i]
            }
            assert len(targets) == 1
            pos.append(targets.pop())
            if pos[-1] == pos[0]:
                assert labels[i] == start
                for word in walks(i):
                    at_depth[depth[i]] += 1
                    classes[canonical(word[:-1])] += 1
    assert at_depth == {6: 1008} and set(classes.values()) == {12}
    return at_depth, sorted(classes)


def transport(m, t):
    c = math.cos(t)
    s = math.sin(t)
    x, y = m @ [c, s]
    return t + math.atan2(c * y - s * x, c * x + s * y)


def lap(M, ids, t):
    for i, j in zip(ids, ids[1:] + ids[:1]):
        t = transport(M[i, j], t)
    return t


def analyze(M, cycles):
    # Trace normalized by positive sqrt(det) for rounded SL2 entries.
    bins = defaultdict(list)
    fixed_error = 0.0
    det_error = 0.0
    for ids in cycles:
        p = np.eye(2)
        for i, j in zip(ids, ids[1:] + ids[:1]):
            p = M[i, j] @ p
        det_error = max(det_error, abs(np.linalg.det(p) - 1))
        p /= math.sqrt(np.linalg.det(p))
        tr = float(np.trace(p))
        if tr > 2:
            # A fixed direction downstairs need not be fixed in the real
            # lift. Test actual winding on each eigenline.
            for v in np.linalg.eig(p)[1].T:
                t = math.atan2(v[1], v[0])
                fixed_error = max(fixed_error, abs(lap(M, ids, t) - t))
        else:
            assert abs(tr) < 2
        bins[f"{tr:.3f}"].append(tr)
    assert fixed_error < 1e-9
    return dict(
        max_det_error=det_error,
        max_eigenline_lift_error=fixed_error,
        groups={k: [len(z), min(z), max(z)] for k, z in sorted(bins.items(), reverse=True)},
    )


page = json.loads(
    (root / "seven/circle/data-d4.js")
    .read_text()
    .split("export const CIRCLE = ")[1]
    .strip()
    .rstrip(";")
)
M = {(i, j): np.array(m).reshape(2, 2) for i, j, *m in page["M"]}
C = np.array(page["C"]).reshape(24, 4, -1)
K = page["K"]
eps = page["eps"]
modes = page["q"] * np.arange(1, K + 1)
page_tags = page["cls"]
for n in sizes[1:9]:
    assert Counter(tags[:n]) == Counter(page_tags[:n])
theta = [0.3]
for i, j in enumerate(page["par"][1:], 1):
    theta.append(transport(M[page_tags[j], page_tags[i]], theta[j]))


def correction(a, t):
    return (
        C[a, :, 0] + C[a, :, 1 : K + 1] @ np.cos(modes * t) + C[a, :, K + 1 :] @ np.sin(modes * t)
    )


def measurement(ids, cycles):
    assert canonical(ids) in cycles
    a = ids[0]
    home = page["cls"].index(a)
    t = theta[home]

    def walk(length):
        cur = t
        result = []
        for _ in range(8):
            cur = lap(M, length, cur)
            result.append(cur)
        return result

    ts = np.array(walk(ids[:1] + ids[:0:-1])[::-1] + [t] + walk(ids))
    dd = np.array([correction(a, u) for u in ts])
    rise = np.diff(ts) * eps
    heights = rise + np.diff(dd[:, 3])
    drift = np.linalg.norm(np.diff(dd[:, :3], axis=0), axis=1)
    p = np.eye(2)
    for i, j in zip(ids, ids[1:] + ids[:1]):
        p = M[i, j] @ p
    p /= math.sqrt(np.linalg.det(p))
    tr = np.trace(p)
    return dict(
        word=ids,
        home=home,
        angle=t,
        trace=tr,
        ratio=(2 / (tr + math.sqrt(tr * tr - 4))) ** 2 if tr > 2 else None,
        phase_steps=rise.tolist(),
        height_steps=heights.tolist(),
        max_horizontal_change=drift.max(),
        absolute_phase_range=[abs(rise).min(), abs(rise).max()],
        absolute_height_range=[abs(heights).min(), abs(heights).max()],
    )


def main():
    count, cycles = enumerate_cycles()
    z = np.load(lab / "sheets/circle_d4_128.npz")
    mm = {tuple(ij): m for ij, m in zip(z["edges"], z["M"])}
    mm.update({(b, a): np.linalg.inv(v) for (a, b), v in list(mm.items())})
    lengths = Counter(sum(i * i for i in V[e][:3]) for e in edges)
    off = max(np.max(abs(M[c, a] @ M[b, c] @ M[a, b] - np.eye(2))) for a, b, c in faces)
    out = dict(
        based_oriented=dict(count),
        unoriented=len(cycles),
        projected_squared_lengths_in_lattice_units=dict(lengths),
        maxima_by_layer=[max(Counter(map(tuple, X[:n])).values()) for n in sizes[1:9]],
        data_file=analyze(M, cycles),
        archive=analyze(mm, cycles),
        max_face_matrix_error=off,
        examples=[
            measurement(t, cycles)
            for t in [(6, 11, 8, 7, 9, 10), (0, 2, 21, 13, 20, 3), (1, 23, 15, 21, 4, 11)]
        ],
        cycles=cycles,
    )
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
