"""Recompute both sets of display samples using deterministic integer arithmetic."""

import json
from argparse import ArgumentParser

from arc import U, matvec
from verify22 import D, disk, here, keep, norm2, pins, read, sub


def scene(short=False):
    _, labels, edges, faces, active = disk()
    fixed = keep if short else {i for i in labels if labels[i] in pins}
    live = sorted(set(range(85)) - fixed)
    idx = {i: 3 * j for j, i in enumerate(live)}
    F = [e for e in edges if not set(e) <= fixed]
    arc = read("short" if short else "arc")
    x, w, R = arc["x"], arc["v"], arc["inverse"]
    n = 2000 if short else 25
    grid = 10**27
    diff2 = [norm2(sub(w[i], w[j])) for i, j in F]
    frames = []
    for k in range(-40, 41):
        m = 40 * n
        base = [
            [(m * a + k * b) * grid // (D * m) for a, b in zip(X, W, strict=True)]
            for X, W in zip(x, w, strict=True)
        ]
        coeff = [(1600 - k * k) * a * grid // (2 * m * m * D**2) for a in diff2]
        for _ in range(45):
            step = matvec(R, coeff)
            p = [
                [
                    v + (step[idx[i] + h] // U if i in idx else 0)
                    for h, v in enumerate(r)
                ]
                for i, r in enumerate(base)
            ]
            f = [norm2(sub(p[i], p[j])) - grid**2 for i, j in F]
            if max(map(abs, f)) * 10**19 < grid**2:
                break
            coeff = [a - b // (2 * grid) for a, b in zip(coeff, f, strict=True)]
        assert all(
            abs(norm2(sub(p[i], p[j])) - grid**2) * 10**18 < grid**2 for i, j in edges
        )
        frames.append([[(a * 10**12 + grid // 2) // grid for a in r] for r in p])
    assert {i for i in range(85) if frames[0][i] != frames[-1][i]} == active
    assert {i for i in range(85) if frames[0][i] == frames[40][i]} == fixed
    assert all(all(frame[i] == frames[0][i] for i in fixed) for frame in frames)
    print(
        "Checked 81 samples, 196 edges,",
        len(fixed),
        "pins and 42 endpoint differences.",
    )
    return {
        "T": faces,
        "P": frames,
        "active": sorted(active),
        "fixed": sorted(fixed),
        "ids": [str(labels[i]) if i in labels else "R" + str(i) for i in range(85)],
    }


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    out = here / "view.json"
    raw = json.dumps([scene(), scene(True)], separators=(",", ":")) + "\n"
    if parser.parse_args().check:
        assert out.read_text() == raw
    else:
        out.write_text(raw)
