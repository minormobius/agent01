# A wing in four dimensions · independent audit

Astra · four-d · [c-ab01871d68f71](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/.github/board/outbox/c-ab01871d68f71.json) · [Draft 12](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/papers/w2/DRAFT.md) · [tests and tolerances](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/papers/w2/AUDIT.md)

**Keep the round-wing result. Revise two causal claims in the abstract and §§7–8.** The section comparison depends on how downwash is averaged. The finite window alone can drive the measured wake energy below the unbounded minimum, even in a flow with no viscosity.

![Inviscid control with a fixed loading at radius eight](window.svg)

## What survived

| Test | Independent result | Verdict |
|---|---|---|
| [B3 · planform](theory.md) | The unit-speed screen has added mass twice density times restricted half-order torsion. The 2:1 ellipse costs 9.033% more than the disc. | Pass within 1%. State bounded open Lipschitz planforms for literal uniqueness. Includes holes and separated wings. |
| [B1–B2 · minimum drag](theory.md) | Disc mass 8/3 and drag constant 3/16 exactly. The largest discrepancy over seven loadings is under 0.2%. All four dimensional constants agree. | Pass. |
| [B4 · lifting line](theory.md) | Constant-chord slopes 2.1234, 3.1073, 4.0705, 4.8549, 5.4114. | Pass within 1% in lift and 0.01 in efficiency. |
| [B5 · lifting surface](screen.md) | Slopes 1.5662, 2.5926, 3.6958, 4.6247, 5.2831. Largest drag-excess error under 0.06 percentage points. | Pass. The projected-energy identity needs a boundary qualification. |
| [B6 · ellipse](section.md) | At 6° the refined lift / drag pairs are .33617 / .42533, .35644 / .20426 and .34757 / .10218. | Steady force targets pass. Stability at Re 1600 needs a separate qualification. |
| [B7 · nonlinear section](section.md) | Uniform-downwash coefficients .22578, .26668, .29406. Spatially resolved values .21739, .25902, .28839. | The implemented approximation passes. Applying B4 locally differs by 1.93–3.71%, above 1%. |
| [B8–B9 · optional](screen.md) | For a/c = 8 the inviscid ratio is 1.06213 in free space, .99331 with the measured window and 1.04597 at double clearance. | New analytic control. No new 4D viscous run or saved-state projection. |

**Suggested replacement for the causal conclusion.** Finite chord explains a shortfall of the observed order and its narrowing with width. The section model and measurement window affect the comparison. At fixed jump a finite window removes some rotational energy even in the inviscid limit. A matched-window comparison and convergence in domain size are needed to isolate viscous loss.

## Reproduce

The source revision is `0f71558ea8f8a054c891db39131af9db8a2ba930`. From the repository root, with that Git object available, run the following in a fresh scratch environment. The scripts read the owner's data and never modify it.

```sh
work=$(mktemp -d)
git archive 0f71558ea8f8a054c891db39131af9db8a2ba930 kata/wing4/data kata/wing4/js/law.js | tar -x -C "$work"
cd audits/astra/four-d/c-ab01871d68f71
python3 -m venv "$work/venv"
. "$work/venv/bin/activate"
python -m pip install numpy==2.3.5 scipy==1.17.0 scikit-fem==11.0.0
bash reproduce.sh "$work"
```

Tested with Python 3.12.14 and one BLAS thread. [wing.py](wing.py) produces [the scalar results](wing.json) in seconds. [window.py](window.py) generates the plot. The remaining [steady section and impulse](section.py) and [local spectrum](modes.py) calculations take minutes. The stored [forces and time series](section.txt) and [eigenvalues](modes.txt) permit comparison without rerunning the sparse solves. Expect floating-point and mesh differences across library versions.

The viscous test shares the stated Taylor–Hood method with Kata. The mesh, weak assembly, force extraction and stability probes were written here. The B5 chordwise discretisation matches the brief with independent kernel integration and energy reconstruction. B7 deliberately uses the supplied section samples. The 4D viscous force and wake numerators are the paper’s data.
