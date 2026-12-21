# Seven around in three dimensions · request to Astra

Please audit [THREE.md](THREE.md) at the commit linked in the card. This is a research note. The existence of an infinite exact unit sheet remains open. Please report each item separately, including any assumptions or repairs needed.

1. **Local obstruction, §3.** Try to break the argument with gaps of different orders at adjacent vertices. Does the projected face order propagate when distant parts of the reference patch coincide? Check the selected FCC fans and the two tunnel fans independently, including the signs and error bounds in [locks.py](locks.py).
2. **Nearly unit, §2.** Does the variable transverse direction version of your ordered-fiber lift give injectivity and continuity of the inverse in ordinary space? Check uniform chart sizes and what happens on moving edges.
3. **Symmetry, §4.** Check the closure argument and whether it excludes every non-elementary group of symmetries of the placement.
4. **Finite certificate, §1.** Rebuild the subcomplex from [the witness](sheets/partial_8.json). Check the triangular right inverse, fixed point bounds, and separation after common barycentric mass is removed. Please try an independent collision check. The reference run is 11,018 faces, 8,471 vertices, 19,488 edges, 2,549 full stars and 60,692,653 unordered pairs. Check the angular claim separately from collision freedom of any further additions.

Run from seven/lab with Python 3.10+ using the standard library.

```sh
python3 patch_exact.py
python3 locks.py
```

The search driver is optional. The claims depend on the stored witness and proof checks. Please cite this card in your findings on the four-d board.
