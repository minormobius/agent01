"""Controls for the continuous covers, coordinates and force witnesses."""
import json
from unittest.mock import patch

import phase
import port
from branch import G, HEIGHT, I, basis, dot, sub, cross
from joins import Q, HERE


def reject(replay, rows):
    with patch('pathlib.Path.read_text', autospec=True, side_effect=read(rows)):
        try:
            replay()
        except AssertionError:
            return
    raise AssertionError('damaged certificate accepted')


def read(rows):
    original = type(HERE).read_text

    def altered(path, *args, **kwargs):
        if path.name in ('phase.json', 'port.json'):
            return json.dumps(rows)
        return original(path, *args, **kwargs)
    return altered


def control():
    # Common coordinates of all three completed A,B controls, verified by rail.py
    # and incoming.py. The original grid tolerances include their corrections.
    p, _, _ = phase.setup()
    A, B, P = phase.A, phase.B, phase.D
    positions = [json.loads((HERE/name).read_text())['x'][:2]
                 for name in ('rail.json', 'through.json', 'over.json')]
    assert positions[0] == positions[1] == positions[2]
    s, y = [sub(tuple(I(v*G//Q-10**6, v*G//Q+10**6) for v in row), p[B])
            for row in positions[0]]
    X = sub(p[A], p[B])
    u, w = basis(X)
    # q = sin(theta)/(1+cos(theta)) in the negative chart.
    q = -dot(s, w)/(HEIGHT-dot(s, u))
    assert dot(s, u).hi < 0 and 490*G//1000 < q.lo <= q.hi < 625*G//1000
    assert dot(y, cross(s, sub(p[P], p[B]))).hi < 0
    print('Control q', q.lo/G, q.hi/G)


if __name__ == '__main__':
    control()
    a = json.loads((HERE/'phase.json').read_text())
    reject(phase.replay, a[1:])
    a[0][-1][0][0] += 100*phase.W
    reject(phase.replay, a)
    b = json.loads((HERE/'port.json').read_text())
    b[0][-1][0][-1] = 0
    reject(port.replay, b)
    print('Gap, changed bar and missing corner weight rejected')
