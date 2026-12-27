"""Project airport features from the southern OSM extract in vegas/assets/data.txt.

Run with Python 3, osmium, NumPy, SciPy and Shapely 2.1+. Supply a local .osm
file, or several overlapping extracts, in any order. No network requests.
"""

import argparse
import json
import math
from pathlib import Path

import numpy as np
import osmium
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
from shapely import LineString, Polygon, transform

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("extract", type=Path, nargs="+")
parser.add_argument(
    "--output",
    type=Path,
    default=Path(__file__).resolve().parents[1] / "vegas/assets/airfield.json",
)
args = parser.parse_args()
ways = {}


class Features(osmium.SimpleHandler):
    def way(self, way):
        if "building" not in way.tags and "aeroway" not in way.tags:
            return
        if not all(n.location.valid() for n in way.nodes):
            return
        points = [
            (round((n.lon + 115.17) * 90020, 1), round((n.lat - 36.08) * 110960, 1))
            for n in way.nodes
        ]
        ways[way.id] = (points, dict(way.tags))


for source in args.extract:
    Features().apply_file(str(source), locations=True)

# Smooth representation of LV Blvd median, from parallel OSM carriageways
spline = CubicSpline(
    [
        0,
        230,
        840,
        1600,
        2450,
        3200,
        3700,
        4100,
        4290,
        4480,
        4850,
        5200,
        5700,
        6300,
        6800,
        7440,
        7900,
    ],
    [
        -247,
        -250,
        -260,
        -262,
        -268,
        -270,
        -264,
        -260,
        -250,
        -204,
        -46,
        145,
        408,
        722,
        984,
        1320,
        1558,
    ],
)
Y = np.arange(120, 7611, 0.5)
X = spline(Y)
station = np.cumsum(np.r_[0, np.hypot(np.diff(X), 0.5)])
C = np.c_[X, Y]
tree = cKDTree(C)
tangent = np.c_[spline(Y, 1), np.ones(len(X))]
tangent /= np.linalg.norm(tangent, axis=1)[:, None]


def proj(x, y, z=None):
    a = np.c_[x, y]
    j = tree.query(a)[1]
    d = a - C[j]
    return np.sum(tangent[j, ::-1] * [1, -1] * d, 1), station[j] + np.sum(
        tangent[j] * d, 1
    )


L = round(station[-1])


def east(s):
    return 530 + 405 * np.exp(-(((s - 4810) / 544) ** 2))


def west(s):
    return -530 - 68 * np.exp(-(((s - 3400) / 1020) ** 2))


def coords(w):
    return np.round(w, 1).ravel().tolist()


def split(shape):
    if shape.is_empty:
        return
    if shape.geom_type in ("Polygon", "LineString"):
        yield shape
    elif hasattr(shape, "geoms"):
        for geom in shape.geoms:
            yield from split(geom)


def mapped(g):
    return transform(g, proj, interleaved=False)


ss = np.linspace(0, L, 1500)
eastExtra = 330 * np.sin(np.minimum(ss, 1700) * np.pi / 1700) ** 2
clip = Polygon(
    list(zip(west(ss), ss)) + list(zip((east(ss) + eastExtra)[::-1], ss[::-1]))
).buffer(-6)
field = {"pads": [], "lanes": [], "paving": [], "stands": [], "hangars": []}
for way_id in sorted(ways):
    w, t = ways[way_id]
    a = t.get("aeroway")
    if a == "helipad":
        p = mapped(Polygon(w))
        if clip.contains(p):
            ref = int(t.get("ref", "0"))
            field["pads"].append(
                [
                    ref,
                    *np.round(p.centroid.coords[0], 1),
                    round(math.sqrt(p.area) / 2, 1),
                ]
            )
    if a in ("runway", "taxiway", "taxilane", "parking_position"):
        for p in split(mapped(LineString(w)).intersection(clip)):
            if p.length < 7:
                continue
            field["lanes"].append(
                [
                    {"runway": 45, "taxiway": 17, "taxilane": 7, "parking_position": 2}[
                        a
                    ],
                    coords(p.simplify(0.55).coords),
                ]
            )
            if a == "parking_position":
                field["stands"].append(coords(p.coords)[0:2])
    if "building" in t and len(w) > 3 and w[0] == w[-1]:
        shape0 = mapped(Polygon(w).buffer(0))
        if shape0.centroid.x > 528 and shape0.centroid.y < 1690 and shape0.area > 80:
            for p in split(shape0.intersection(clip)):
                if p.area > 80:
                    field["hangars"].append(
                        [
                            round(float(t["height"]))
                            if str(t.get("height")).isdecimal()
                            else (14 if a == "hangar" else 8),
                            coords(p.simplify(0.55).exterior.coords)[:-2],
                        ]
                    )
    if a == "apron":
        for p in split(mapped(Polygon(w)).buffer(0).intersection(clip)):
            if p.area > 30:
                field["paving"].append(coords(p.simplify(0.5).exterior.coords))
field["pads"].sort()
args.output.write_text(json.dumps(field, separators=(",", ":")))
