"""Run the additional full-word upper branches independently of the lower bands."""

from pathlib import Path
import subprocess
import sys


def run(src, work, engine):
    codes = {}
    for line in (src / "star_span.plan").read_text().splitlines():
        i, *cc = map(int, line.split())
        codes[i] = cc
    rows = (work / "span-extra.in").read_text().splitlines()
    assert len(rows) - 1 == int(rows[0])
    groups = {1: [], 2: [], 3: [], 4: []}
    q = 10**12 // 4
    for line in rows[1:]:
        label, target, *vals = map(int, line.split())
        i, j = divmod(label, 7)
        assert target == 4764940 and len(vals) == 14 and vals[2 * j] == 15 * q // 4
        index = sum(n >= 3 * q for n in vals[: 2 * j : 2])
        groups[codes[i][index]].append(line)
    for k in [3, 2, 1, 4]:
        batch = groups[k]
        if not batch:
            continue
        nodes = (1800, 24000, 135000, 1000000)[k - 1]
        cells, passes = (48, 14) if k == 1 else (64, 16)
        data = str(len(batch)) + "\n" + "\n".join(batch) + "\n"
        out = subprocess.run(
            [str(engine.resolve()), str(nodes), str(cells), str(passes), "500", "14"],
            input=data,
            text=True,
            check=True,
            capture_output=True,
        )
        assert not out.stderr
        seen = set()
        for row in sorted(out.stdout.splitlines()):
            i, state, v, d = row.split()
            assert i not in seen and state == "proved" and 0 <= int(v) <= nodes
            seen.add(i)
            print(row, flush=True)
        assert seen == {r.split()[0] for r in batch}


def stages(n, r, t, work):
    def inputs(src, stem):
        lines = (src / "audit" / (stem + ".in")).read_text().splitlines()
        data = {int(line.split()[0]): line for line in lines[1:]}
        assert len(data) == len(lines) - 1 == int(lines[0])
        return data

    # Count a partial replay again as whole-word evidence only when the
    # actual integer product, target and label coincide.
    seen = {}
    for src, stem in [(n, "part"), (r, "part"), (r, "span-extra")]:
        for i, line in inputs(src, stem).items():
            assert seen.setdefault(i, line) == line
    last = inputs(t, "span-extra")
    part = inputs(t, "part")
    assert len(last) == 34 and len(part) == 4 and not (part.keys() & last.keys())
    fresh = {i: row for i, row in last.items() if i not in seen}
    assert len(fresh) == 5 and seen | fresh == last | part
    work.mkdir()
    (work / "span-extra.in").write_text(
        "5\n" + "".join(line + "\n" for i, line in sorted(fresh.items()))
    )
    print("Upper assignments match. 38 distinct labels across the incremental batches.")


if __name__ == "__main__":
    if sys.argv[1] == "stages":
        stages(*map(Path, sys.argv[2:]))
    else:
        run(*map(Path, sys.argv[1:]))
