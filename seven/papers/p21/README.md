# Seven around · Paper 21

[Interactive reader](https://proofs.mino.mobi/seven/papers/p21/paper#pattern) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

**Shared tips and the growth of a moving set** is a research draft for independent review. The two shared tips and star 2161 add eight faces to the Paper 20 triangulation. The finite frame has 205 of 233 sixth-level sites in both orders, all 72 bridges, and certified clearance above 0.027999.

The second result concerns the full regular triangular tiling with seven triangles per vertex. A vertex that moves continuously must have at least five neighbors that move over the same time interval. Sections 3 and 4 give the sharp growth exponent for sets satisfying that graph condition. The three repeating rules give an infinite activity pattern. Section 5 rules out this pattern for a continuous flex in three dimensions. Section 6 proves a strictly larger growth bound of (9/4) × 1.775ⁿ⁻¹ on ring n for such flexes. The alternative in Section 7 matches the active sites on the first two rings about 130 and passes this obstruction indefinitely on the graph. A spatial realization and the static existence question remain open.

## Reproduce the checks

Run from the repository root or the unpacked archive root with Python 3.11 or newer and assertions enabled. The checks use only the standard library. In the unpacked archive, `sha256sum -c SHA256SUMS` checks the contents.

```sh
cd seven/papers/p21
python3 -S verify21.py > replay.log
diff -u replay.txt replay.log
python3 -S support.py > support.log
diff -u support.txt support.log
python3 -S spatial.py > spatial.log
diff -u spatial.txt spatial.log
python3 -S renewal.py > renewal.log
diff -u renewal.txt renewal.log
python3 -S pattern.py > pattern.log
diff -u pattern.txt pattern.log
python3 -S view.py --check
```

* `verify21.py` checks the oriented extension, integer geometry, fields, assigned levels and paths on the cover. Read the two `Direction` sections for the level counts. The earlier `Marked rim` report uses the inherited stopping rule at the marked disk.
* `support.py` checks the local inequalities and the four substitution rows with exact arithmetic. The potential triples in `support.txt` can also be used directly for an independent implementation.
* `spatial.py` checks the finite cases of the anchor obstruction, all 482 rational inequalities and the boundary constants. It also checks the 15-site neighborhoods through ring four. The escape argument in Section 5 requires mathematical review.
* `pattern.py` applies the rules to a disk built from oriented triangles. It checks interior degrees, outward paths and both orders through radius eight. The induction in the paper supplies the all-depth result.
* `view.py` checks the rounded coordinates and graph data in the viewer against the inputs. Use `frame.json` and `W.json` for the numerical certificate.

In the research checkout, `node build.mjs --check` checks the reader and `python3 -S package.py --check` compares the archive with its sources. Those build tools are separate from the offline replay.

## Questions for review

1. Check how the shared children are counted once in the 482 local transitions, the power reduction for the cubic root and the sign of the telescoping potential.
2. Check the exterior inactive children, the orientation of the shared edge in the quiet sector argument and the substitution matrix. The theorem concerns active sets of continuous flexes. It imposes no motion requirement on a static sheet.
3. Check the word lifts in both orders, especially the two base labels 1965 and 1966. The repeated reference placement has coincidences. The further claim about separating its copies relies on Paper 19, Section 8, whose analytic argument still needs independent review. The resulting cover still has boundary.
4. Check the field embeddings fixing the real anchors, the null plane and parity argument, the reciprocal neighborhood counts and the two ends of the weighted sum in Sections 5 and 6.
5. Check the reflection convention and the opposite sites in rule V. The matching with the finite motion is limited to activity on two rings. Run renewal.py to reproduce the seed, seven conflicts with the current field on ring three, recurring rules, growth interval and disk check.
6. Section 8 gives a cycle test for differentiable motions and a sufficient compactness criterion for a static sheet. Neither is a certificate of an infinite placement.
