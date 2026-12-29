"""Exhaustive small cases for the progress-log argument."""

from itertools import product
from route import minimum, sliced, path_cost


def trees(depth):
    yield [], 1  # immediate discard
    yield [0], 0  # unvisited leaf
    if depth:
        small = list(trees(depth - 1))
        for (a, x), (b, y) in product(small, repeat=2):
            yield [j + 1 for j in a + b], 1 + x + y


def simulate(lifetimes):
    completed = visits = 0
    records = []
    units = []
    for i in range(1, max(lifetimes) + 1):
        todo = [j for j, t in enumerate(lifetimes, 1) if t >= i]
        for pos, root in enumerate(todo, 1):
            dv = i**2 + 2 * root
            visits += dv
            completed += int(lifetimes[root - 1] == i)
            records.append((20 * 2 ** (i - 1), pos, len(todo), completed, visits, 0))
            units.append((root, dv))
    return records, units


def main():
    trees_tested = 0
    for leaves, budget in trees(3):
        assert minimum(leaves) <= budget
        trees_tested += 1
    checks = 0
    for lifetimes in product(range(1, 5), repeat=3):
        logs, units = simulate(lifetimes)
        # Truncate at any item. Allow every possible subset of progress lines.
        for size in range(1, len(logs) + 1):
            total = logs[size - 1][4]
            exact = [sum(v for r, v in units[:size] if r == i) for i in (1, 2, 3)]
            final = {r for r, _ in units[size:]}
            last = units[size - 1][0]
            # Also halt inside the last job (before it can finish).
            halted = list(logs[:size])
            step, j, n, count, visits, opened = halted[-1]
            halted[-1] = (step, j, n, count - int(last not in final), visits, opened)
            for mask in range(1 << size):
                kept = [row for j, row in enumerate(logs[:size]) if mask >> j & 1]
                interrupted = [row for j, row in enumerate(halted) if mask >> j & 1]
                for i, v in enumerate(exact, 1):
                    assert v <= sliced(3, total, kept, {i}) <= total
                    assert v <= path_cost(3, total, kept, i, final) <= total
                    assert v <= path_cost(3, total, interrupted, i, final | {last}) <= total
                    checks += 1
    print(trees_tested, "binary trees,", checks, "single-root progress tests")


if __name__ == "__main__":
    main()
