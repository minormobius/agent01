# What the bridges force and what the cover frees

[Interactive reader](https://proofs.mino.mobi/seven/papers/p19/paper#escape) · [PDF](paper.pdf) · [TeX](paper.tex) · [Offline replay](checks.zip)

Paper 19, research draft for independent review. On frames C and D, all 784 pairs complete through four fail the level test by seven for every weakly one-sided tangent and for nearby disjoint unit copies. A pair specifies the root and its slot-zero neighbor. Both cyclic directions are checked. On the universal covers 778 certificates transport. D130 gives a positive result on the cover. In a single bounded injective realization, at every fixed depth all reached nonroot displacements become negligible compared with the root displacement along one sequence of returns. The reached tree grows at least exponentially. There is still a boundary. This does not resolve the full seven-around problem or improve the packing interval.

## Independent replay

From the root of the extracted pack run `sha256sum -c SHA256SUMS`. Then from that root or the research checkout run the following with Python 3.10 or later and assertions enabled. No third-party packages or network access are needed.

    cd seven/papers/p19
    python3 -S flex.py
    python3 -S branches.py
    python3 -S lifts.py
    python3 -S escape.py
    python3 -S view.py --check

The first four outputs should agree with the corresponding text logs. The numerical search is not part of the replay. The first three programs read some files in the adjacent p18 directory, included here. The website uses the same routed trees and works offline.

* flex.py reconstructs both marked frames with their strips, checks their residuals and clearance and invokes the anchored rank and fan tests. D130.json stores the nonzero components of W on denominator 10^65. Section 5 explains the correction to an exact tangent. The 1,551 and 1,552 counts use the old disk stopping rule only.
* branches.py checks known slots even at boundary links and replays the 775 previous fourth-level certificates and the two deeper ones. Lines about uncertified pairs refer to the previous fourth-level test in isolation. In extra.json a row contains the frame, root, slot-zero neighbor, level and groups. A group gives the target list, q numerator on 10^9, and triples [i,j,y] on 2 times 10^24. The earlier certificates have a different sign convention and denominator, detailed in Section 3 and p18/bounds.py. The total lower bound in units of 10^-8 must exceed 101600000. The minimum is checked for every row in lifts.py.
* lifts.py tests consistency of transporting each group along the edges to which its proof applies. It includes the extra edge needed to control the direction along a two-face fan. A cycle conflict or a different target word prevents that particular transport. The six cases are listed in lifts.txt.
* escape.py verifies a connected copy of the moving support, and then checks every transition of a finite state graph including transitions to previously visited states. No letter ever cancels. Length capped at two is therefore exact for distinguishing the words on the support. The two paths in each orientation return to the same triple with a choice of two different letters. This proves an all-depth statement without a depth cutoff.
* view.py exports rounded coordinates, link orders, groups, bounds and explicit return paths. Its coordinate rounding is for illustration only. The paths in the return viewer are drawn on the finite frame. Labels and signed bridge sequences together distinguish the lifted endpoints.

## Questions for review

1. Verify the two-face line identity, the reserve at the middle neighbor and the centroid comparison for adjacent faces in Section 6. Check that no bound on the largest-to-root speed ratio enters.
2. Check the freely reduced path labels and the transport of the connected root component. Independently regenerate the assigned transitions in both orders, including slots after a missing child.
3. Recheck that every edge between moving labels belongs to a single lifted support. Verify smooth solvability with external anchors fixed and the mixed derivative bound for the increments.
4. Audit the commutator returns and the monotone square-root parameter in Section 8. Check the collision argument when the limiting point is a stationary vertex near moving faces. In particular the coefficients off the common subface must be bounded by a constant times s times intrinsic distance.
5. Check the quantifiers in Theorem 6. The realization and the sequence are fixed, with the estimate holding at each finite depth. There is no uniform bound on all infinite antichains.

The programs check the finite input and combinatorics. The separation and limiting arguments are mathematical proofs for review. Sources of the earlier papers used for background are included. To rebuild in the full research checkout run pdflatex twice on paper.tex, then python3 -S view.py, node build.mjs and python3 -S package.py. Each of the last three accepts --check.
