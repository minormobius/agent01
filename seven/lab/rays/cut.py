"""Separate the seven-ray inequalities on a finite table of weighted sectors.

A row (left_key, right_key, weight) represents a sector between two outgoing
rays at one vertex. None forbids a mark. All other keys must imply an absolute
normalized projection at most 1/4. Use a single function on directed rays to
obtain the keys, independent of which incident face is being evaluated.
"""
from collections import defaultdict, deque
from fractions import Fraction


def score(rows, marked):
    """Return twice the weighted sum in Paper 9, Lemma 4."""
    total = 0
    for left, right, weight in rows:
        a, b = int(left in marked), int(right in marked)
        total += weight * (a + b - 6*abs(a-b))
    return total


def separate(rows):
    """Maximize twice the sum and return (optimal value, set of marked keys).

    Exact for nonnegative Python int and Fraction weights. For numerical
    search, quantize each weight to an integer before calling.
    """
    source, sink = object(), None
    graph = defaultdict(lambda: defaultdict(int))
    table = []
    reward = 0
    for a,b,w in rows:
        if not isinstance(w, (int, Fraction)) or w < 0:
            raise ValueError('Supply nonnegative int or Fraction weights')
        table.append((a,b,w))
        for key in (a,b):
            if key is not sink:
                graph[source][key] += w
                graph[key][source] += 0
                reward += w
        if a != b:
            graph[a][b] += 6*w
            graph[b][a] += 6*w

    flow = 0
    while True:
        prev = {source: source}
        queue = deque([source])
        while queue and sink not in prev:
            a = queue.popleft()
            for b, cap in graph[a].items():
                if cap > 0 and b not in prev:
                    prev[b] = a
                    queue.append(b)
        if sink not in prev:
            marked = set(prev) - {source}
            value = score(table, marked)
            assert value == reward - flow
            return value, marked
        path = []
        b = sink
        while b is not source:
            a = prev[b]
            path.append((a,b))
            b = a
        inc = min(graph[a][b] for a,b in path)
        for a,b in path:
            graph[a][b] -= inc
            graph[b][a] += inc
        flow += inc


def ray_key(t2, root2, far2):
    """A small example partition. Inputs are the squared edge projection
    and squared speeds at the two ends of a directed edge."""
    if root2 <= 0 or far2 <= 0 or 16*t2 > root2:
        return None
    speed = 'tiny' if 1600*far2 < root2 else 'slower' if far2 <= root2 else 'faster'
    return (speed, 'low' if 16*t2 <= far2 else 'high')


def face_keys(projections, speeds, key=ray_key):
    """Return three pairs of outgoing keys in cyclic face order.

    projections[i] is the signed projection on edge i -> i+1 and speeds[i]
    is the speed at vertex i. The edge equations are assumed. For numerical
    data, compute shared edge data once for both incident triangles.
    """
    if len(projections) != 3 or len(speeds) != 3 or min(speeds) < 0:
        raise ValueError('Expected three projections and three nonnegative speeds')
    t2 = [t*t for t in projections]
    r2 = [r*r for r in speeds]
    return [(key(t2[i-1], r2[i], r2[i-1]), key(t2[i], r2[i], r2[(i+1)%3]))
            for i in range(3)]


def column(pairs, marked):
    """Three W values in cyclic order, before applying the corner weights."""
    return [Fraction(score([(a,b,1)], marked), 2) for a,b in pairs]
