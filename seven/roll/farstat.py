# What far.cpp's growth looks like, ring by ring: python3 -I farstat.py FAR.bin   (the last one of a run holds all rings)
# stopped: corners of the ring that are there without their seven triangles. births: corners of the next ring for each closed one. in, out: share stopped among the
# fifth of the ring nearest to the middle and the fifth furthest out. r: mean distance from the middle. level: the share at which the next ring would be as large as this one.
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from farcheck import read, star
for path in sys.argv[1:]:
    last, ring, addr, x, T = read(path); num = {a: i for i, a in enumerate(addr)}; full = np.array([all(b in num for b in star(a)) for a in addr]); r = np.linalg.norm(x - x[0], axis=1); n = np.bincount(ring)
    print(f"{path}\nring   there stopped  share  births  level     in    out      r   corners so far")
    for k in range(6, last + 1):
        i = np.where(ring == k)[0]; i = i[np.argsort(r[i])]; s = ~full[i]; z = max(1, len(i) // 5); c = max(1, (~s).sum()); b = n[k + 1] / c if k + 1 < len(n) else np.nan
        print(f"{k:4d} {len(i):7d} {s.sum():7d}  {s.mean():.3f}   {b:.2f}   {1 - 1 / b:.3f}  {s[:z].mean():.3f}  {s[-z:].mean():.3f}  {r[i].mean():5.2f}   {(ring <= k).sum()}")
    c = x[T].mean(1); d = np.linalg.norm(c - x[0], axis=1); h = np.histogram(d, np.arange(0, d.max() + 1))[0]; print("triangles in a unit of volume, shell by shell: " + " ".join(f"{q / (4 / 3 * np.pi * ((j + 1) ** 3 - j ** 3)):.1f}" for j, q in enumerate(h)))
