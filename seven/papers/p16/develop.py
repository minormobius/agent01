"""Exhaust all height types for ordinary charge to the higher end at distance four."""

from itertools import chain


def expand(w):
    return "".join("AAB" if c == "A" else "AB" for c in w)


def patterns():
    rows = set()
    for word in ("AA", "AB", "BA"):
        for _ in range(3):
            word = expand(word)
        rows.update(word[j : j + 9] for j in range(len(word) - 8))
    return sorted(rows)


def develop(word):
    # Only the nine base sites at height -4 and their descendants are needed.
    graph = []

    def site():
        graph.append(set())
        return len(graph) - 1

    def join(a, b):
        graph[a].add(b)
        graph[b].add(a)

    line = [site() for c in word]
    root = list(range(9))
    height = []
    for level in range(-4, 5):
        for a, b in zip(line, line[1:]):
            join(a, b)
        height.extend([level] * len(line))
        if level == 0:
            offset = line[0]
            slot = word
            centers = [i for i, j in zip(line, root) if j == 4]
        if level == 4:
            break
        children, indices = [], []
        if level == 0:
            starts = {}
        for k, parent in enumerate(line):
            if level == 0:
                starts[parent] = len(graph)
            for kind in expand(word[k]):
                c = site()
                join(c, parent)
                if kind == "B" and k + 1 < len(line):
                    join(c, line[k + 1])
                children.append(c)
                indices.append(root[k])
        line, root, word = children, indices, expand(word)
    for i in centers:
        seen = {i}
        front = {i}
        for count in (7, 21, 56, 147):
            assert all(len(graph[j]) == 7 for j in front)
            front = set(chain.from_iterable(graph[j] for j in front)) - seen
            assert len(front) == count
            seen.update(front)
        # Equal level indices are relative to the center. On the next
        # level, count from the first private child of the center.
        yield (
            slot,
            i - offset,
            len(front)
            + sum(1 if height[j] < 0 else -1 if height[j] > 0 else 0 for j in front),
            tuple(sorted(j - i for j in front if height[j] == 0)),
            tuple(sorted(j - starts[i] for j in front if height[j] == 1)),
        )
