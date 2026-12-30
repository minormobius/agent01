"""Look for tight coils in a patch: python3 -BS scan.py patch.json ...   Standard library, floating point.

Input: "Q", "points", "faces" as in three-ring/template.json, or "P", "T" as in lab/sheets, or "Q", "X", "T" as in the
frames. Faces are coherently oriented. By winding.md section 2 a
patch with a coil listed as TIGHT has no first-order unit motion that moves every face to its own side.
"""
import json
import sys
from math import acos, degrees, sqrt

dot = lambda a, b: sum(x*y for x, y in zip(a, b))
sub = lambda a, b: [x-y for x, y in zip(a, b)]


def cross(a, b):
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]


def scan(points, faces):
    """Signed folds along every zigzag, from every start: all runs of up to seven triangles, each listed once."""
    left = {(f[k], f[(k+1) % 3]): (i, f[(k+2) % 3]) for i, f in enumerate(faces) for k in range(3)}
    normal = []
    for a, b, c in faces:
        n = cross(sub(points[b], points[a]), sub(points[c], points[a]))
        normal.append([x/sqrt(dot(n, n)) for x in n])
    runs = {}
    starts = [(i, v) for (a, b), (i, c) in left.items() for v in ([a, b, c], [b, a, c])]      # both handednesses
    for i, v in starts:
        strip, v, folds = [i], list(v), []
        while len(strip) < 7:
            x, y = v[-2:]
            e = (y, x) if left.get((x, y), (None,))[0] == strip[-1] else (x, y)
            if e not in left:
                break
            j, z = left[e]
            side = dot(sub(points[z], points[x]), normal[strip[-1]])
            fold = degrees(acos(max(-1, min(1, dot(normal[strip[-1]], normal[j])))))
            folds.append(-fold if side > 0 else fold)
            strip.append(j); v.append(z)
            runs[min(tuple(strip), tuple(strip[::-1]))] = list(folds)
    return runs


def main():
    if hasattr(sys, 'set_int_max_str_digits'):
        sys.set_int_max_str_digits(0)
    for name in sys.argv[1:]:
        d = json.load(open(name))
        faces = d.get('faces') or d['T']
        points = d.get('P') or [[x*10**20//d['Q']/10**20 for x in p] for p in d.get('points') or d['X']]
        runs = scan(points, faces)
        print(name, len(faces), 'faces')
        for size, limit in ((4, 90), (5, 90), (6, degrees(acos(1/sqrt(3)))), (7, degrees(acos(1/sqrt(3))))):
            rows = [min(max(min(f), 0), 180) or max(min(-x for x in f), 0) for r, f in runs.items() if len(r) == size]
            tight = sum(x > limit for x in rows)
            print(f'  {size} in a row: {len(rows)} strips, {sum(x > 0 for x in rows)} fold one way, tightest {max(rows, default=0):.1f}, limit {limit:.1f}',
                  f'TIGHT {tight}' if tight else 'ok')


if __name__ == '__main__':
    main()
