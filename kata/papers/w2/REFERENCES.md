# W2 — sources, and how far each was checked

Read on 2026-12-15 unless said. "Read" means the statement was read in the paper's own text, not that a proof was
followed. Numbers quoted from other people's work are literals in `text.md`.

| key | source | what we take from it | how far checked |
|---|---|---|---|
| G | R. K. Getoor, First passage times for symmetric stable processes in space, Trans. Amer. Math. Soc. 101 (1961) 75–90 | the fractional Laplacian of (1 − \|x\|²)^(α/2) on a ball is constant (Theorem 5.2) | **not obtained** (the AMS site refused the request). Known through Dyda and through Ryznar, arXiv:2503.12272, who cite the theorem by number |
| D | B. Dyda, Fractional calculus for power functions and eigenvalues of the fractional Laplacian, Fract. Calc. Appl. Anal. 15 (2012) 536–555, arXiv:1103.3387 | Theorem 1, Table 3 row 1: the constant is 2^α Γ(α/2 + 1) Γ((d + α)/2)/Γ(d/2), with the Fourier-symbol normalisation \|ξ\|^α | read. At α = 1 it is √π Γ((d + 1)/2)/Γ(d/2): 1, π/2, 2 for d = 1, 2, 3, the paper's K. Also checked numerically (`wing4/ndim4.py`, m = 1 to 4) |
| GNR | M. Goldman, M. Novaga and B. Ruffini, Second variation of the fractional torsion energy and linear stability of the ball, arXiv:2610.40240 | eq. (4.1): the ball's torsion function at order ½ is A_n √(1 − \|y\|²), A_n = 1/K | read. It only recalls the Saint-Venant inequality (citing BCV and GNR2); its own theorems are about the second variation, for n ≥ 2 and smooth sets. Not a source for the inequality |
| GNR2 | M. Goldman, M. Novaga and B. Ruffini, The fractional Faber–Krahn inequality in sharp quantitative form, arXiv:2610.40232 | Theorem 1.2: asymmetry² ≤ C (T(ball) − T(Ω)), n ≥ 2, every order in (0, 1) | read (statement only); implies the inequality and its equality case for n ≥ 2 |
| BCV | L. Brasco, E. Cinti and S. Vita, A quantitative stability estimate for the fractional Faber–Krahn inequality, J. Funct. Anal. 279 (2020) 108560, arXiv:1901.10845 | Corollary 1.5: quantitative fractional Saint-Venant, N ≥ 2 | read (statement only). The plain inequality is not stated separately there; it attributes the rearrangement step to Almgren–Lieb (Theorem 9.2) and the equality case to Frank–Seiringer (Theorem A.1) |
| BFPV | B. Brandolini, I. de Bonis, V. Ferone, G. Piscitelli and B. Volzone, First eigenvalue and torsional rigidity: isoperimetric inequalities for the fractional Laplacian, arXiv:2512.17400 | Proposition 3.4: T(Ω) ≤ T(ball of the same measure) for bounded open Lipschitz Ω, equality only for a ball, every order in (0, 1) | read (statement only). The most explicit statement found; they say it had not been stated explicitly before. A preprint |
| — | R. L. Frank and R. Seiringer, J. Funct. Anal. 255 (2008) 3407–3430, arXiv:0803.0503 | Theorem A.1, the equality case of the fractional Pólya–Szegő inequality | statement read: it needs p < N/s, so for p = 2, s = ½ it covers N ≥ 2 and **not N = 1**. The paper's 4D wing has N = 2. For our own world (N = 1) the uniqueness of the interval rests on BFPV alone |
| — | F. J. Almgren and E. H. Lieb, J. Amer. Math. Soc. 2 (1989) 683–773 | the rearrangement inequality (Theorem 9.2) | not opened |
| KK | A. L. Karakhanyan and Y. Katgi, On the weak formulation of Prandtl's minimum drag problem, arXiv:2606.12757 | Proposition 3.7: Prandtl's drag functional is π times the half-Laplacian's quadratic form | read (abstract and the proposition). On the periodic circle, then carried to an interval |
| L | H. Lamb, *Hydrodynamics*, 6th ed. (1932), arts. 102 (20), 108 (5) | the disc's added mass, (8/3)ρa³ | read in the text of a scanned copy (archive.org). The fraction is garbled there; the sentence "2/π (= .6366) times the mass of a spherical portion of the fluid, of the same radius" fixes it: (2/π)(4/3)πρa³ = (8/3)ρa³ |
| M1 | M. M. Munk, The minimum induced drag of aerofoils, NACA Report 121 (1921) | the least-drag theorem: at given lift the induced drag is least when the wake moves as a rigid body | read (opened; the passage on distributed lift over the front view), as recorded in `PRIOR-ART.md` |
| M2 | M. M. Munk, Elements of the wing section theory and of the wing theory, NACA Report 191 (1924) | the same in its apparent-mass form, D = L²/(2U²M′) | read (opened; the sentence quoted in `PRIOR-ART.md` gives D = L²/(4(ρV²/2)K), our form with M′ = ρK) |
| CYZ | Cui and others, arXiv:1901.08766, section 3.5 | NACA 0012 at Re 500 and zero incidence: drag coefficient 0.178, with two earlier values within 1% | read (the section and its table); see the comparison table below |
| P | Peerzada, MSc thesis, Middle East Technical University (2023), Table 3.2 | NACA 0012 at Re 1000 and zero incidence: drag coefficient 0.120, with two other methods at 0.119 | read (the table); see the comparison table below |
| W | wxyhly, 4D World (IX): Aircraft Design (2023), wxyhly-en.github.io/archives/aircraft4d | a qualitative essay on 4D aircraft design; prior art for the aeroplane, not for the wing theory | read; see `PRIOR-ART.md` |

## Section data: what a search for a comparison found

No published table of lift and drag for a 5% or 10% ellipse at chord Reynolds numbers of 50 to 2000 and small
incidence was found. Neighbours:

| source | shape | Re, incidence | value | ours, nearest |
|---|---|---|---|---|
| Cui and others, arXiv:1901.08766, §3.5 (and Lockard 0.1762, Wu 0.1759, quoted there) | NACA 0012 | 500, 0° | C_D 0.178 | 10% ellipse: 0.193 at 400, 0.134 at 800; scaled by Re^−½ from 400, 0.173 at 500 |
| Peerzada, METU MSc thesis (2023), Table 3.2 (lattice Boltzmann 0.119, XFOIL 0.119) | NACA 0012 | 1000, 0° | C_D 0.120 | scaled from 800, 0.120 at 1000 |
| Kurtulus, Int. J. Micro Air Vehicles 7 (2015) 301 | NACA 0012 | 1000 | unsteady above about 7° to 8° (from a search result, not the paper) | our steady branch's lift peaks near 8° at 1600 |

These are a different section (12% thick, a sharp trailing edge), so agreement to a few percent in drag at zero
incidence says the solver is not grossly wrong and nothing finer. **Not obtained:** Park, Park and Hyun (an ellipse of
axis ratio 14.89, 6.7% thick, Re 25 to 600, incidence in steps of 2.5°), the closest same-family data we know of;
Kunz and Kroo; Sunada and others; Srinath and Mittal's tables.
