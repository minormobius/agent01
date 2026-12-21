"""Spherical cell area. Sum is an upper bound because Conamara has two grids."""
import json
import numpy as np
from pathlib import Path

data = Path(__file__).resolve().parents[1] / 'public' / 'data'
radius = 1560.8
total = 0
for s in json.loads((data / 'sites.json').read_text()):
    valid = np.fromfile(data/(s['id']+'.bin'),'<f4').reshape(s['h'],s['w']) != -32768
    (b,w),(n,e) = np.radians(s['box'])
    strip = np.diff(np.sin(np.linspace(b,n,s['h']+1)))[::-1]
    area = radius**2 * (e-w) / s['w'] * np.dot(strip,valid.sum(axis=1))
    print(s['name'],round(area,2))
    total += area
print('Combined (km², percent of Europa)',total,100*total/(4*np.pi*radius**2))
