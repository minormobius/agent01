"""Conditional r01 dependency counts from the archived progress records."""

from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
from random import Random
import re
import sys

from bands import unpack
from grid import grid, ids, images, orbit, fmt


def tag(w):
    # Recreate the original label from the worker's grid code.
    h = 1469598103934665603
    mask = (1 << 64) - 1
    for d in w:
        h = ((h ^ (d + 17)) * 1099511628211) & mask
        h ^= h >> 29
    h = (h * 0xBF58476D1CE4E5B9) & mask
    h ^= h >> 32
    return format((h >> 11) * 2.0**-53, ".17g")


def records(starters):
    lut = {tag(w): w for w in starters}
    assert len(lut) == len(starters) == 132665
    labels = sorted(lut)
    Random(1).shuffle(labels)

    def line(k):
        return k + " 20 " + " ".join(format(y / 4, ".17g") for d in lut[k] for y in (d - 4, d - 3))

    digest = sha256("\n".join(map(line, labels)).encode()).hexdigest()[:16]
    assert digest == "91b23c6a4c4c729c"
    return labels, lut


def oriented(w):
    return w[0] >= max(max(w), 7 - min(w)) and w[1] >= w[6]


def owners(path, words):
    out = set()
    lines = path.read_text().splitlines()
    assert int(lines[0]) == len(lines) - 1
    for line in lines[1:]:
        label, b = unpack(line)
        i, j = divmod(label - 32000000, 7)
        w = words[i]
        assert w[j] == 7 and b[j][0] == 15 * 10**12 // 16
        for v in images(tuple(zip(w, b, strict=True))):
            digits, box = zip(*v, strict=True)
            # In the worker orientation the first coordinate is M, strictly
            # above 15/16. Include every possible reversal, even on a tie.
            if oriented(digits) and box[0][1] > 15 * 10**12 // 16:
                out.add(digits)
    return out


def load(data, labels):
    reports = {}
    for f in (data / "runs/out-17").glob("pool-*/*.log"):
        log = f.read_text()
        k = int(log.splitlines()[0].split()[6])
        assert k not in reports and 0 <= k < 48
        part = labels[k::48]
        (trailer,) = re.findall(
            r"WORK in (\d+) finished (\d+) left (\d+) open (\d+) visits (\d+)", log
        )
        n, finished, left, parked, visits = map(int, trailer)
        assert n == len(part)
        rows = (data / "tmp/corner12/r01" / f"part-{k:03d}-of-048.txt").read_text().splitlines()
        assert rows.pop() == f"END in {n} left {left}" and len(rows) == left
        depth = defaultdict(list)
        stops = Counter()
        for row in rows:
            key, d, *_ = row.removeprefix("O ").split()
            if row.startswith("O "):
                stops[key] += 1
            assert key in part and int(d) >= 20
            depth[key].append(int(d) - 20)
        assert n - len(depth) == finished and sum(stops.values()) == parked
        progress = [
            tuple(map(int, z))
            for z in re.findall(
                r"slice (\d+), (\d+) of (\d+), finished (\d+), visits (\d+), open (\d+)", log
            )
        ]
        assert progress and len(progress) == log.count("  slice ")
        reports[k] = (part, visits, depth, stops, progress)
    assert len(reports) == 48 and sum(v for p, v, d, o, t in reports.values()) == 128678565
    return reports


def minimum(depths):
    # At level i, an ancestor can carry at most one full subtree of Kraft mass.
    if not depths:
        return 1
    h = max(depths)
    slots = 1 << h
    occ = 0
    splits = 0
    freq = Counter(depths)
    for i in range(h, -1, -1):
        cap = slots >> i
        splits += (occ + cap - 1) // cap
        occ += freq[i] * cap
    assert occ <= slots
    return 1 + 2 * splits - len(depths)


def sliced(N, total, logs, positions):
    # One-based positions in the current todo list, then positions possible in
    # its surviving subsequence. A report at q incorporates the item at q.
    now = set(positions)
    later = set()
    start = 20
    n = N
    spent = q = s = charged = 0
    for stage, j, length, finished, visits, opens in logs:
        assert not opens and stage >= start and spent <= visits <= total
        hit = False
        if stage > start:
            assert length <= n and stage % start == 0
            tail = any(p > q for p in now)
            hit = tail
            if stage == 2 * start:
                assert 0 <= length - s <= n - q
                if tail:
                    later.update(range(s + 1, length + 1))
                now = later
            else:
                # A complete slice may have no log line at all.
                hit = tail or bool(later)
                now = set(range(1, length + 1)) if hit else set()
            start, n, q, s, later = stage, length, 0, 0, set()
        assert n == length and q < j <= n
        remaining = j - (finished - (N - n))
        assert 0 <= remaining - s <= j - q
        if any(q < p <= j for p in now):
            hit = True
            later.update(range(s + 1, remaining + 1))
        if hit:
            charged += visits - spent
        spent, q, s = visits, j, remaining
    # Conservatively include an unreported suffix whenever a candidate may remain.
    if later or any(p > q for p in now):
        charged += total - spent
    return charged


def path_cost(N, total, logs, position, final):
    """Maximum visits along one root's possible sequence of ranks, using final order."""
    # At each log line the root is either in the unprocessed suffix of the
    # current pass (now), in its retained subsequence (later), or done.
    # State values are upper bounds on cumulative visits to this root.
    # Roots with output are never finished. These input neighbours must
    # bracket the tracked root in the starting list of every pass it reaches.
    left = sum(p < position for p in final)
    right = sum(p > position for p in final)
    required = position in final
    now, later = {position: 0}, {}
    n, stage, q, s, spent, done = N, 20, 0, 0, 0, 0
    for step, j, length, finished, visits, opens in logs:
        delta = visits - spent
        assert not opens and delta >= 0 and stage <= step
        # First ordinal already charged for this log interval, if any.
        charged = n + 1
        if step > stage:
            # The increment may span the unreported tail of one pass and
            # the beginning of the next. Count it only once on each path.
            if step == 2 * stage:
                assert 0 <= length - s <= n - q
                if now:
                    done = max(done, max(now.values()) + delta)
                for p, value in now.items():
                    for k in range(max(s + 1, length - (n - p)), min(length, s + p - q) + 1):
                        later[k] = max(later.get(k, 0), value + delta)
                charged = s + 1
                now = later
            else:
                # A missing pass. Keep all ranks reachable, at the full charge.
                assert step % stage == 0
                if now or later:
                    top = max([*now.values(), *later.values()]) + delta
                    done = max(done, top)
                    now = dict.fromkeys(range(1, length + 1), top)
                charged = 1
            n, stage, q, s, later = length, step, 0, 0, {}
        now = {p: v for p, v in now.items() if left < p <= n - right}
        assert length == n and q < j <= n
        remaining = j - (finished - (N - n))
        assert 0 <= remaining - s <= j - q
        for p in list(now):
            if p > j:
                continue
            value = now.pop(p) + (delta if p < charged else 0)
            if (j - q) > (remaining - s):
                done = max(done, value)
            # Rank in the new subsequence. At most p-q-1 earlier survivors
            # and j-p later survivors from this block can bracket the root.
            for k in range(max(s + 1, remaining - (j - p)), min(remaining, s + p - q) + 1):
                later[k] = max(later.get(k, 0), value)
        q, s, spent = j, remaining, visits
    assert spent <= total
    return max(
        ([] if required else [done]) + [v + total - spent for v in (*now.values(), *later.values())]
    )


def account(active, reports, lut):
    stats = Counter()
    for k, (part, total, depth, stops, logs) in sorted(reports.items()):
        pos = {j for j, key in enumerate(part, 1) if lut[key] in active}
        if not pos:
            continue
        stats["parts"] += 1
        stats["inputs"] += len(pos)
        leaves = sum(len(depth.get(part[j - 1], ())) for j in pos)
        stats["outputs"] += leaves
        parked = sum(stops[part[j - 1]] for j in pos)
        mandatory = sum(
            stops[key] + minimum(depth.get(key, ()))
            for j, key in enumerate(part, 1)
            if j not in pos
        )
        # A depth stop may remove an unfinished root from the next pass.
        # Drop the log refinement entirely for any such part.
        budget = total if stops else sliced(len(part), total, logs, pos)
        final = {j for j, key in enumerate(part, 1) if key in depth}
        paths = total if stops else sum(path_cost(len(part), total, logs, p, final) for p in pos)
        cap = min(total - mandatory, budget)
        for label, n in [("plan", total - mandatory), ("log", cap), ("path", min(cap, paths))]:
            # Recover exact parity for the subset, even
            # if the printed chunk includes extra visits to inactive roots.
            drops = (n + len(pos) - leaves - parked) // 2
            visits = 2 * drops + leaves - len(pos) + parked
            assert visits >= sum(minimum(depth.get(part[j - 1], ())) for j in pos)
            stats[label + " visits"] += visits
            stats[label + " drops"] += drops
    assert stats["inputs"] == len(active)
    return dict(stats)


def main(src, archive, export):
    starters = []
    words, _ = grid(starters)
    labels, lut = records(starters)
    reports = load(archive, labels)
    print("progress lines", sum(len(v[-1]) for v in reports.values()))
    for part, total, depth, stops, logs in reports.values():
        if stops:
            continue
        assert sliced(len(part), total, logs, range(1, len(part) + 1)) == total
        assert sliced(len(part), total, logs, []) == 0
    legal = {w for w in starters if oriented(w)}
    assert len(legal) == 53502
    left = set(range(len(words))) - ids(src, "strip") - ids(src, "orbits")
    a = {v for i in left for v in images(words[i]) if oriented(v)}
    assert a <= legal and all(orbit(v) in {words[i] for i in left} for v in a)
    b = owners(export, words)
    assert b <= a
    print("whole", account(a, reports, lut))
    print("partial", account(b, reports, lut))
    print("removed", " ".join(map(fmt, sorted(a - b))))


if __name__ == "__main__":
    main(*map(Path, sys.argv[1:]))
