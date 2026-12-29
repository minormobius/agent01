"""Cross-check the old run's bookkeeping. Does not replay the numerical filters."""

import json
import re
import sys
from collections import defaultdict
from hashlib import sha256
from math import ceil, floor, log2, prod
from pathlib import Path

from star_grid import digest, grid, shuffled


def widened(lines):
    # The r02 -> r03 job generator widens thin sides and merges by inclusion.
    groups = defaultdict(list)
    for line in lines:
        tag, _depth, *values = line.split()
        x = tuple(map(float, values))
        step = 2.0 ** ceil(log2(max(b - a for a, b in zip(x[::2], x[1::2])) / 32))
        y = []
        for a, b in zip(x[::2], x[1::2]):
            y.extend(
                (max(-1.0, floor(a / step) * step), min(1.0, ceil(b / step) * step))
                if b - a < step
                else (a, b)
            )
        groups[tag].append((x, tuple(y)))

    def contains(box, small):
        return all(
            box[j] <= small[j] and box[j + 1] >= small[j + 1] for j in range(0, 14, 2)
        )

    def order(z):
        return -prod(b - a for a, b in zip(z[::2], z[1::2])), z

    for tag, pairs in groups.items():
        keep = []
        for y in sorted({wide for x, wide in pairs}, key=order):
            if not any(contains(z, y) for z in keep):
                keep.append(y)
        assert all(any(contains(z, x) for z in keep) for x, _ in pairs)
        for z in keep:
            yield tag + " 60 " + " ".join(format(v, ".17g") for v in z)


def run(root):
    jobs = list(grid())
    assert len({v.split()[0] for v in jobs}) == len(jobs) == 132665
    assert digest(jobs, 1) == "91b23c6a4c4c729c"
    for r in range(1, 8):
        if r == 3:
            jobs = list(widened(jobs))
        code = digest(jobs, r)
        ordered = shuffled(jobs, r)
        total = 0
        work = root / "runs" / f"out-{r + 16:02d}"
        outputs = root / "tmp" / "corner12" / f"r{r:02d}"
        files = {}
        for logfile in sorted(work.glob("*/*.log")):
            log = logfile.read_text()
            cmd = log.splitlines()[0].removeprefix("$ ")
            args = cmd.split()
            assert args[2:5] == ["0.25", "0.001", str(r)]
            part = int(args[5])
            assert args[6] == "48" and args[8:10] == [
                "seven/lab/sheets/corner_box.rule",
                "corner12",
            ]
            status = json.loads(logfile.with_name("status.json").read_text())["status"][
                int(logfile.stem)
            ]
            assert status["cmd"] == cmd and status["code"] == 0 and not status["cut"]
            assert part not in files and 0 <= part < 48
            source = ordered[part::48]
            count = len(source)
            assert (
                args[1]
                == "seven/lab/corner_"
                + ("pool" if r <= 2 else "guard" if r <= 6 else "fine")
                + ".py"
            )
            if r >= 3:
                assert (
                    "cuts " + ("70bcccfb6b41be1c" if r < 7 else "d1b7bc7e647538d0")
                    in log
                )
            assert f"{len(jobs)} boxes in the list ({code}), {count} here;" in log
            assert "e6fbd2f4229dd2c1" in log and "rule b038cac2cce5e51a" in log
            assert "UNSOUND" not in log and "SOUND " in log
            match = re.search(
                r"WORK in (\d+) finished (\d+) left (\d+) open (\d+) visits (\d+)", log
            )
            assert match is not None, logfile
            inp, finished, left, opened, visits = map(int, match.groups())
            total += visits
            assert inp == count and finished <= count and opened <= left
            lines = (outputs / f"part-{part:03d}-of-048.txt").read_text().splitlines()
            assert lines.pop() == f"END in {count} left {left}" and len(lines) == left
            files[part] = [s.removeprefix("O ") for s in lines]
            assigned = {job.split()[0] for job in source}
            assert all(job.split()[0] in assigned for job in files[part])
        assert len(files) == 48
        nxt = [s for part in range(48) for s in files[part]]
        print(
            "round",
            r,
            code,
            len(jobs),
            "in",
            total,
            "visits",
            len(nxt),
            "out",
            len({x.split()[0] for x in nxt}),
            "grid ids",
            flush=True,
        )
        jobs = nxt
    data = b"".join(p.read_bytes() for p in sorted(outputs.glob("part*.txt")))
    assert (
        sha256(data).hexdigest()
        == "eb23bf22889d9d1e0387778db3230ca71a6b97a7c301ff4b234135cb9f2c2093"
    )
    assert len(jobs) == 4148


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    run(Path(sys.argv[1]))
