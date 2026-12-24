/* conjectures — claimed resolutions since the dataset was written · window.CONJECTURE_CLAIMS
   HAND-EDITED. data.js was written on 2026-07-24 and lists open problems only. This file
   records what has been CLAIMED since then. Claims are not accepted results, so nothing
   here changes an entry's `status` or `hardness`. The pages show each claim beside the entry,
   labelled as a claim.

   Move an entry out of the open list only once its result is accepted (refereed, or checked
   independently). Until then it stays here.

   Shape:
     asOf, since              ISO dates: last review, and the date data.js was written. A claim
                              may predate `since` when the entry was written without it
     release                  the openai/math commit the openai-math claims were mapped against; the
                              selftest cross-checks them only against a proofs/data.js built from it
     sources[key]             { label, url, note }: who made the claims, and how far they have been checked
     claims[conjectureId] = [ {
       kind      'proof' | 'disproof' | 'partial'
       verdict   short label shown as the badge, e.g. "claimed disproof"
       scope     one or two sentences: exactly what is claimed, set against the index's statement
       date      ISO date of the earliest paper
       source    key into sources
       family    openai/math result-family id (for proofs.mino.mobi/#r<id>), if any
       page      a page on proofs.mino.mobi that works through it, if any
       papers    [ { t, dir } ]   (dir = openai/math preprints/<dir>/paper.pdf)
               | [ { t, url } ]   (any other source)
                 First comes where the claim itself lives (the paper, or the announcement when
                 there is no paper). Optional `role` says what a link is when it is not the claim's
                 own paper: 'Lean', 'exposition', 'digest', 'second proof', 'follow-up', 'critique',
                 'announcement', 'formal check', 'background', 'our audit'.
       lean      openai/math: true when the first cited paper is in the release's own catalogue of
                 Lean-formalized main results (lean/formalization.yaml). Other sources: true when the
                 authors publish a Lean formalization of the main result. We ran none of them.
       caveat    optional: what the claim does not cover
     } ]

   Every openai/math mapping was made by reading the family summary and each paper's abstract
   (the release at 231fff3d8, 2026-12-04) against the statement in data.js. Every other claim was
   resolved at its primary link on 2026-12-10: arXiv ids through arXiv's API, repositories by
   cloning, web pages by fetching. A claim we could not trace to a primary source (abc,
   Bombieri–Lang and Skolem, announced 2026-12-07 with Lean statements ending in `sorry`, and no
   proofs) is left out until one appears.
*/
window.CONJECTURE_CLAIMS = {
  asOf: '2026-12-10',
  since: '2026-07-24',
  release: '231fff3d8',   // the openai/math commit the openai-math claims were mapped against
  sources: {
    'openai-math': {
      label: 'openai/math',
      url: 'https://github.com/openai/math',
      note: 'A release of 736 model-written papers in 376 result families (2026-10-06, updated 2026-12-04). The release itself says its results are at "different stages of verification" and that unformalized ones "could have issues". None of it had been refereed when this list was made. Some papers have Lean proofs in the release; we did not run them.',
    },
    'alpo-ge': {
      label: 'alpo.ge remark (2026-11-20)',
      url: 'https://alpo.ge/remark.pdf',
      note: 'A claimed proof of RH and GRH, made "working with Claude", with a large Lean archive. A static read found no axioms or sorry, but nobody has reported an independent build. Unverified.',
    },
    'preprint': {
      label: 'arXiv preprints',
      url: 'https://arxiv.org/',
      note: 'Preprints and expositions by named mathematicians, several reporting that an AI model found the proof. Not refereed when listed. An exposition by a third party is a strong sign that experts have read the argument, but it is not acceptance.',
    },
    'openai-other': {
      label: 'OpenAI (outside the release)',
      url: 'https://openai.com/index/navier-stokes-solution/',
      note: 'Results OpenAI announced separately from the openai/math release, some with Lean formalizations. Expositions by outside mathematicians are cited where they exist.',
    },
    'anthropic': {
      label: 'Anthropic formal-math',
      url: 'https://github.com/anthropics/formal-math',
      note: 'Papers written by an internal Claude research model, with Lean formalizations whose statement files are meant to be read against the paper. The repository calls them research artifacts. Not refereed.',
    },
    'announcement': {
      label: 'announcement with outside checks',
      url: 'https://terrytao.wordpress.com/2026/07/21/a-digestion-of-the-jacobian-conjecture-counterexample/',
      note: 'Announced by its finders without a paper. Outside mathematicians have checked the result and written it up; those write-ups are cited.',
    },
    'repository': {
      label: 'authors\' repository',
      url: 'https://github.com/',
      note: 'Papers published in the authors\' own GitHub repositories rather than on arXiv, with their verification code or Lean. We ran none of it.',
    },
  },
  claims: {
    // ── claimed proofs ────────────────────────────────────────────────
    'crouzeix-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-07-27', source: 'preprint', lean: false,
      scope: 'The constant 2: the numerical range is a 2-spectral set. Posted on Preprints.org.',
      papers: [{ t: 'The numerical range is a 2-spectral set (Jin)', url: 'https://doi.org/10.20944/preprints202607.1919.v1' }],
      caveat: 'Preprints.org refused our fetcher. We resolved the DOI through Crossref but did not read the paper.',
    }, {
      kind: 'proof', verdict: 'claimed proof', date: '2026-08-04', source: 'preprint', lean: false,
      scope: 'An independent proof, combining the tools of earlier weaker estimates with a perturbation lemma for 2-dilations.',
      papers: [{ t: 'A solution to Crouzeix\'s conjecture (Lorist, Schwenninger)', url: 'https://arxiv.org/abs/2608.03841' }],
    }, {
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-23', source: 'openai-math', family: '325', lean: true,
      scope: 'The full conjecture with the sharp constant 2: ‖p(A)‖ ≤ 2·sup over W(A) of |p|, for every bounded operator on a Hilbert space, and even for matrix-valued polynomials.',
      papers: [{ t: 'The complete Crouzeix theorem', dir: 'The-complete-Crouzeix-theorem-September-23-2026' },
               { t: 'A direct proof of the complete Crouzeix inequality', dir: 'A-direct-proof-of-the-complete-Crouzeix-inequality-September-26-2026' }],
    }],
    'falconer-distance-set': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-23', source: 'openai-math', family: '073', lean: true,
      scope: 'Every dimension d ≥ 2: a compact set of Hausdorff dimension greater than d/2 has a distance set of positive Lebesgue measure.',
      papers: [{ t: 'The Falconer distance conjecture in all dimensions', dir: 'The-Falconer-distance-conjecture-in-all-dimensions-September-23-2026' }],
    }],
    'local-smoothing-conjecture-sogge': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-10-25', source: 'openai-math', family: '079', lean: true,
      scope: 'Sogge\'s conjecture for the Euclidean wave equation in every spatial dimension n ≥ 2, with arbitrarily small loss above the sharp Sobolev threshold.',
      papers: [{ t: 'Local smoothing for the Euclidean wave equation', dir: 'Local-smoothing-for-the-Euclidean-wave-equation-October-25-2026' },
               { t: 'Critical local smoothing for the three-dimensional wave equation', dir: 'Critical-local-smoothing-for-the-three-dimensional-wave-equation-September-24-2026' }],
    }],
    'bochner-riesz-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-24', source: 'openai-math', family: '079', lean: true,
      scope: 'Every dimension, deduced from the local-smoothing theorem. A separate paper (family 078) proves the three-dimensional case directly.',
      papers: [{ t: 'Local smoothing for the Euclidean wave equation', dir: 'Local-smoothing-for-the-Euclidean-wave-equation-October-25-2026' },
               { t: 'Bochner–Riesz multipliers in three dimensions', dir: 'Bochner-Riesz-Multipliers-in-Three-Dimensions-September-24-2026' }],
      caveat: 'The Lean catalogue lists the local-smoothing paper. We have not checked whether its formal statement includes the Bochner–Riesz corollary.',
    }],
    'kakeya-conjecture-higher-dim': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-23', source: 'openai-math', family: '079', lean: true,
      scope: 'Every Kakeya set in ℝⁿ has full Hausdorff dimension, so full Minkowski dimension too, deduced from the local-smoothing theorem. A separate paper (family 074) proves n = 4 directly.',
      papers: [{ t: 'Local smoothing for the Euclidean wave equation', dir: 'Local-smoothing-for-the-Euclidean-wave-equation-October-25-2026' },
               { t: 'Every four-dimensional Kakeya set has full Hausdorff dimension', dir: 'Every-four-dimensional-Kakeya-set-has-full-Hausdorff-dimension-September-24-2026' }],
      caveat: 'The Lean catalogue lists the local-smoothing paper. We have not checked whether its formal statement includes the Kakeya corollary.',
    }],
    'kakeya-maximal-function-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-23', source: 'openai-math', family: '079', lean: true,
      scope: 'The Kakeya and Nikodym maximal conjectures in every dimension, from the local-smoothing paper. A separate paper (family 074) proves n = 3 directly.',
      papers: [{ t: 'Local smoothing for the Euclidean wave equation', dir: 'Local-smoothing-for-the-Euclidean-wave-equation-October-25-2026' },
               { t: 'The Kakeya maximal conjecture in three dimensions', dir: 'The-Kakeya-maximal-conjecture-in-three-dimensions-September-23-2026' }],
      caveat: 'The Lean catalogue lists the local-smoothing paper. We have not checked whether its formal statement includes the maximal corollary.',
    }],
    'restriction-conjecture-stein': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-24', source: 'openai-math', family: '079', lean: true,
      scope: 'Restriction for the sphere, compact paraboloid and truncated cone throughout the interior of the conjectured range, in every dimension. That covers the L^∞ form stated here: for q > 2n/(n−1), a bound from L^p with p large enough implies it. In ℝ³ a separate paper (family 077) gives the L^∞ → L^q bound for every q > 3 directly.',
      papers: [{ t: 'Local smoothing for the Euclidean wave equation', dir: 'Local-smoothing-for-the-Euclidean-wave-equation-October-25-2026' },
               { t: 'Elliptic capacity propagation and Fourier restriction to the sphere', dir: 'Elliptic-capacity-propagation-and-Fourier-restriction-to-the-sphere-September-24-2026' }],
      caveat: 'Endpoint cases on the boundary of the conjectured range are not claimed.',
    }],
    'mahler-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-22', source: 'openai-math', family: '087', lean: true,
      scope: 'Both forms in every dimension, with every equality case classified: Hanner polytopes (cube and cross-polytope among them) minimise the symmetric volume product, and simplices the general one.',
      papers: [{ t: 'The symmetric Mahler conjecture and its equality cases', dir: 'The-symmetric-Mahler-conjecture-and-its-equality-cases-September-22-2026' },
               { t: 'The Mahler conjecture for general convex bodies', dir: 'The-Mahler-Conjecture-for-General-Convex-Bodies-September-22-2026' }],
      caveat: 'Only the symmetric paper is in the Lean catalogue.',
    }],
    'barnette-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-24', source: 'openai-math', family: '180', lean: false,
      scope: 'Every cubic, bipartite, planar, 3-connected graph is Hamiltonian.',
      papers: [{ t: 'Paired states and Hamiltonian cycles in cubic bipartite planar graphs', dir: 'Paired-states-and-Hamiltonian-cycles-in-cubic-bipartite-planar-graphs-September-24-2026' }],
    }],
    'seymour-second-neighborhood-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-23', source: 'openai-math', family: '173', lean: true, page: 'seymour/',
      scope: 'Every finite oriented graph has a vertex with at least as many vertices at distance two as at distance one.',
      papers: [{ t: 'A proof of Seymour\'s second-neighborhood conjecture', dir: 'A-proof-of-Seymours-second-neighborhood-conjecture-September-23-2026' },
               { t: 'A short proof of Seymour\'s Second Neighborhood Conjecture (Bourneuf, Charbit, Coulomb, Thomassé), which keeps the release\'s reduction', url: 'https://arxiv.org/abs/2611.32872', role: 'second proof' }],
    }],
    'sunflower-erdos-rado': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-11-24', source: 'openai-math', family: '379', lean: true,
      scope: 'The fixed-petal conjecture: for every r ≥ 3, more than B_r^k distinct sets of size at most k contain an r-petal sunflower, with log B_r = O((log r)⁴ (log log 2r)^(5/2)).',
      papers: [{ t: 'An exponential bound for sunflowers', dir: 'An-exponential-bound-for-sunflowers-November-24-2026' }],
    }],
    'irrationality-catalan': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-24', source: 'openai-math', family: '005', lean: false, page: 'catalan/',
      scope: 'Catalan\'s constant G = 1 − 1/9 + 1/25 − … is irrational.',
      papers: [{ t: 'Catalan\'s constant is irrational', dir: 'Catalans-constant-is-irrational-September-24-2026' }],
      caveat: 'The release has a complete Lean development for this paper, but does not list it in its catalogue.',
    }],
    'unique-games-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-23', source: 'openai-math', family: '102', lean: true,
      scope: 'Khot\'s conjecture as stated: for every ε > 0, Unique Games with gap (1−ε, ε) is NP-hard. Separate papers prove its best-known consequences directly (Max-Cut beyond Goemans–Williamson, Vertex Cover below 2).',
      papers: [{ t: 'The Unique Games Theorem', dir: 'The-Unique-Games-Theorem-September-23-2026' }],
    }],
    'hilbert-smith-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-23', source: 'openai-math', family: '304', lean: false,
      scope: 'Every dimension: a locally compact group acting faithfully and continuously on a connected finite-dimensional manifold (without boundary) is a Lie group.',
      papers: [{ t: 'The Hilbert–Smith conjecture in every finite dimension', dir: 'The-Hilbert-Smith-conjecture-in-every-finite-dimension-September-23-2026' }],
    }],
    'hilbert-tenth-over-q': [{
      kind: 'proof', verdict: 'claimed answer: no', date: '2026-10-06', source: 'openai-math', family: '004', lean: false,
      scope: 'No algorithm decides whether an integer polynomial in arbitrarily many variables has a rational zero.',
      papers: [{ t: 'Hilbert\'s tenth problem over the rational numbers', dir: 'Hilberts-tenth-problem-over-the-rational-numbers-October-6-2026' }],
    }],

    // ── claimed disproofs ─────────────────────────────────────────────
    'sidorenko': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-09-23', source: 'openai-math', family: '161', lean: false, page: 'sidorenko/',
      scope: 'A connected bipartite graph on 35 vertices and 66 edges whose homomorphism density falls below p^66 in a suitable host. The same graph refutes the Skokan–Thoma forcing conjecture.',
      papers: [{ t: 'A counterexample to Sidorenko\'s conjecture', dir: 'A-counterexample-to-Sidorenkos-conjecture-September-23-2026' }],
      caveat: 'The release\'s Lean library proves the existence statement, but the paper is not in its catalogue.',
    }],
    'hadwiger-conjecture': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-09-23', source: 'openai-math', family: '157', lean: true,
      scope: 'Graphs with independence number at most 2 and fractional chromatic number above their largest clique-minor order. Since χ ≥ χ_f, they need more colours than the conjecture allows.',
      papers: [{ t: 'A counterexample to Hadwiger\'s conjecture', dir: 'A-counterexample-to-Hadwigers-conjecture-September-23-2026' }],
    }, {
      kind: 'partial', verdict: 'claimed partial (linear bound)', date: '2026-10-04', source: 'preprint', lean: false,
      scope: 'K_t-minor-free graphs are Ct-colourable for an absolute C (the "linear Hadwiger conjecture"), a proof the authors say GPT-6 Astra found following their directions.',
      papers: [{ t: 'A proof of the Linear Hadwiger Conjecture (Norin, Steiner)', url: 'https://arxiv.org/abs/2610.05291' }],
      caveat: 'A bound of the right order, compatible with the counterexample above.',
    }],
    'ryser-conjecture-hypergraph': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-09-23', source: 'openai-math', family: '162', lean: true,
      scope: 'For every large enough prime q: intersecting (q+1)-partite (q+1)-uniform hypergraphs with cover number q+1, where the conjecture allows only q.',
      papers: [{ t: 'A counterexample to Ryser\'s covering conjecture', dir: 'A-Counterexample-to-Rysers-Covering-Conjecture-September-23-2026' },
               { t: 'Balanced counterexamples to Ryser\'s conjecture at prime orders', dir: 'Balanced-Counterexamples-to-Rysers-Conjecture-at-Prime-Orders-September-27-2026' }],
    }],
    'kaplansky-zero-divisor': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-09-23', source: 'openai-math', family: '196', lean: true,
      scope: 'A finitely presented torsion-free group G with a finite 2-dimensional classifying space, whose group algebra 𝔽₂[G] has nonzero zero divisors.',
      papers: [{ t: 'A torsion-free group algebra with zero divisors', dir: 'A-Torsion-Free-Group-Algebra-with-Zero-Divisors-September-23-2026' }],
    }, {
      kind: 'disproof', verdict: 'claimed disproof (every p)', date: '2026-10-13', source: 'preprint', lean: false,
      scope: 'The same for every odd prime p, so the conjecture fails over every field of positive characteristic. Mghirbi and Douglas found the odd case independently, with a Lean formalization.',
      papers: [{ t: 'Zero divisors in group algebras of torsion-free groups in odd characteristic (Ivanov)', url: 'https://arxiv.org/abs/2610.17662' },
               { t: 'Kaplansky\'s conjectures fail for torsion-free hyperbolic groups in positive characteristic (Mghirbi, Douglas)', url: 'https://arxiv.org/abs/2611.04599' }],
      caveat: 'Characteristic 0 remains open.',
    }],
    'zariski-cancellation-char0': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-09-23', source: 'openai-math', family: '047', lean: true,
      scope: 'An explicit complex affine fourfold X, not isomorphic to 𝔸⁴, with X × 𝔸¹ ≅ 𝔸⁵. So cancellation fails over ℂ in dimension 4.',
      papers: [{ t: 'An explicit failure of complex affine-space cancellation', dir: 'An-explicit-failure-of-complex-affine-space-cancellation-September-23-2026' },
               { t: 'Counterexamples in every dimension at least four, over every field of characteristic zero (Chitayat)', url: 'https://arxiv.org/abs/2611.38340', role: 'follow-up' }],
      caveat: 'Dimension 3 is not addressed, by the release or by the follow-up.',
    }],
    'borel-conjecture': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-10-04', source: 'openai-math', family: '320', lean: false,
      scope: 'Closed aspherical topological 4-manifolds, with a common word-hyperbolic fundamental group, that are homotopy equivalent but not homeomorphic.',
      papers: [{ t: 'Nonhomeomorphic closed aspherical four-manifolds with the same homotopy type', dir: 'Nonhomeomorphic-closed-aspherical-four-manifolds-with-the-same-homotopy-type-October-4-2026' }],
      caveat: 'Dimension 4 only. In dimensions ≥ 5 the conjecture is known for large classes of groups, and those results are untouched.',
    }],
    'smooth-4d-poincare': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-12-04', source: 'openai-math', family: '381', lean: false, page: 'exotic/',
      scope: 'Exotic smooth four-spheres, detected by Khovanov homology. A companion paper claims infinitely many, told apart by monopole invariants.',
      papers: [{ t: 'Exotic four-spheres detected by Khovanov homology', dir: 'Exotic-four-spheres-detected-by-Khovanov-homology-December-4-2026' },
               { t: 'Polynomial monopole degrees and infinitely many exotic four-spheres', dir: 'Polynomial-monopole-degrees-and-infinitely-many-exotic-four-spheres-December-4-2026' }],
      caveat: 'The release\'s Lean library has a comparator statement (¬ SmoothConjectureFor 4), but the paper is not in its catalogue. Of this family, only the Yamabe-invariant paper is.',
    }],
    'exponential-time-hypothesis': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-10-25', source: 'openai-math', family: '378', lean: true,
      scope: 'A deterministic algorithm counting satisfying assignments of any k-CNF in time (n+m)^(O_k(1)) · 2^(O_k(n·log log n/√log n)). That exponent is o(n), so 3-SAT would be subexponential.',
      papers: [{ t: 'The Exponential Time Hypothesis is False', dir: 'The-Exponential-Time-Hypothesis-is-False-October-25-2026' }],
      caveat: 'The paper notes that 2^(o(n)) does not transfer through general polynomial reductions, so it claims nothing about NP as a whole. It refutes ETH, not P ≠ NP.',
    }, {
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-10-27', source: 'anthropic', lean: true,
      scope: 'A second, independent claim: a deterministic Turing machine counts the satisfying assignments of a k-CNF in 2^(O(n log log n/√log n)) steps, so 3-SAT is solvable in time 2^(o(n)).',
      papers: [{ t: 'A 2^(o(n)) time algorithm for 3-SAT (Claude, Anthropic; Hexagon 2610.00577)', url: 'https://hexagonmath.org/2610.00577v1' },
               { t: 'anthropics/formal-math eth: the Lean formalization (ETHIsFalse)', url: 'https://github.com/anthropics/formal-math/tree/main/eth', role: 'Lean' }],
      caveat: 'Asymptotic only, as the authors stress.',
    }],

    // ── claims outside the openai/math release (resolved 2026-12-10) ──
    'jacobian-conjecture': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-07-20', source: 'announcement', lean: false,
      scope: 'An explicit cubic polynomial map ℂ³ → ℂ³ with constant Jacobian determinant that is not injective, found by Levent Alpöge working with Claude. So the conjecture fails for every n ≥ 3. The map can be checked by hand; Tao digested it, and van den Essen rederived it by elementary means.',
      papers: [{ t: 'Jacobian_Counterexample: an independent Isabelle/HOL check of the map', url: 'https://www.isa-afp.org/entries/Jacobian_Counterexample.html', role: 'formal check' },
               { t: 'A digestion of the Jacobian conjecture counterexample (Tao)', url: 'https://terrytao.wordpress.com/2026/07/21/a-digestion-of-the-jacobian-conjecture-counterexample/', role: 'digest' },
               { t: 'An elementary way to find a counterexample to the Jacobian Conjecture (van den Essen)', url: 'https://arxiv.org/abs/2609.17795', role: 'exposition' }],
      caveat: 'n = 2 is still open. The announcement was a post on X, and no paper by the finders has appeared, so the links are to independent checks of the map. It predates the index entry (written 2026-07-24), which still says no counterexample is known.',
    }],
    'dixmier-conjecture': [{
      kind: 'disproof', verdict: 'claimed disproof (as a consequence)', date: '2026-07-20', source: 'announcement', lean: false,
      scope: 'Dixmier in rank n implies Jacobian in dimension n (the classical direction of the Tsuchimoto / Belov-Kanel–Kontsevich equivalence). The Jacobian counterexample in dimension 3 would therefore give a non-invertible endomorphism of the Weyl algebra Aₙ for every n ≥ 3. This is our inference; we know of no paper writing it out.',
      papers: [{ t: 'The Jacobian conjecture is stably equivalent to the Dixmier conjecture (Belov-Kanel, Kontsevich)', url: 'https://arxiv.org/abs/math/0512171', role: 'background' },
               { t: 'Jacobian_Counterexample: an independent Isabelle/HOL check of the map', url: 'https://www.isa-afp.org/entries/Jacobian_Counterexample.html', role: 'formal check' }],
      caveat: 'Says nothing about A₁ and A₂. The counterexample predates the index entry (written 2026-07-24), which did not draw this consequence.',
    }, {
      kind: 'partial', verdict: 'claimed proof (A₁)', date: '2024-10-09', source: 'preprint', lean: false,
      scope: 'A claimed proof that every endomorphism of the first Weyl algebra A₁ is an automorphism (fifth version January 2026).',
      papers: [{ t: 'The Conjecture of Dixmier for the first Weyl algebra is true (Zheglov)', url: 'https://arxiv.org/abs/2410.06959' }],
      caveat: 'Not accepted; the index entry, written later, still calls A₁ open.',
    }],
    'sendov-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-08-05', source: 'announcement', lean: true,
      scope: 'Every degree n ≥ 2, with the Phelps–Rodriguez strengthening, found by Lech Mazur with GPT-5.6 Pro. Tao wrote a digest and his own Lean proof.',
      papers: [{ t: 'A proof of Sendov\'s conjecture (Mazur, on ProofAtlas)', url: 'https://proofatlas.ai/papers/sendov-conjecture/' },
               { t: 'A digestion of the proof of Sendov\'s conjecture (Tao)', url: 'https://terrytao.wordpress.com/2026/08/12/a-digestion-of-the-proof-of-sendovs-conjecture/', role: 'digest' }],
      caveat: 'ProofAtlas refused our fetcher, so we read Tao\'s digest, not the paper.',
    }],
    'kothe-conjecture': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-09-07', source: 'preprint', lean: false,
      scope: 'A counterexample to Köthe\'s conjecture, which also answers a question of Rowen.',
      papers: [{ t: 'A counterexample to Köthe\'s conjecture and a question of Rowen (Adamczewski, Böhmler, Marczinzik)', url: 'https://arxiv.org/abs/2609.07996' },
               { t: 'The Köthe conjecture via point modules (Greenfeld, King, Vendramin): a short, separate refutation', url: 'https://arxiv.org/abs/2609.15080', role: 'second proof' },
               { t: 'Understanding the counterexample to Köthe\'s conjecture (Nielsen, Reyes)', url: 'https://arxiv.org/abs/2612.04921', role: 'exposition' }],
    }],
    'petersen-coloring-conjecture': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-08-08', source: 'preprint', lean: false,
      scope: 'Bridgeless cubic graphs with no Petersen colouring, found by two groups independently: one 112-vertex graph with a SAT certificate, and 52-vertex graphs with a theoretical proof plus an infinite family.',
      papers: [{ t: 'A 112-vertex counterexample to the Petersen Coloring Conjecture (Putman)', url: 'https://arxiv.org/abs/2608.10012' },
               { t: 'Disproving the Petersen Coloring Conjecture (Goedgebeur, Jooken, Máčajová, Mattiolo et al.)', url: 'https://arxiv.org/abs/2608.10028' }],
      caveat: 'Petersen colouring implied cycle double cover and Berge–Fulkerson; its failure refutes neither.',
    }],
    'cycle-double-cover-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-07-16', source: 'openai-other', lean: false,
      scope: 'A three-page proof by an OpenAI model, released in July 2026 (the claim the index entry mentions). Geelen and Oum have each published an exposition of it.',
      papers: [{ t: 'Proof of the cycle double cover conjecture (OpenAI)', url: 'https://cdn.openai.com/pdf/04d1d1e4-bc75-476a-97cf-49055cd98d31/cdc_proof.pdf' },
               { t: 'OpenAI\'s proof of the Cycle Double Cover Theorem (Geelen)', url: 'https://arxiv.org/abs/2607.15399', role: 'exposition' },
               { t: 'A proof of the cycle double cover conjecture by OpenAI: an exposition (Oum)', url: 'https://arxiv.org/abs/2607.16356', role: 'exposition' }],
      caveat: 'This predates the index entry (written 2026-07-24), which mentions the claim but not the expositions.',
    }],
    'chvatal-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-16', source: 'preprint', lean: false,
      scope: 'Every downset has a largest intersecting subfamily that is a star, via a sharp correlation inequality. Ellis, Filmus and Friedgut gave a short second proof a week later.',
      papers: [{ t: 'A proof of Chvátal\'s conjecture via a sharp correlation inequality (Chang, Liu, Liu)', url: 'https://arxiv.org/abs/2609.19123' },
               { t: 'Chvátal\'s conjecture: a proof from The Book (Ellis, Filmus, Friedgut)', url: 'https://arxiv.org/abs/2609.28404', role: 'second proof' }],
    }],
    'komlos-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-10', source: 'preprint', lean: false,
      scope: 'An absolute constant, 3√(2π): every family of vectors of norm at most one has a signing with ℓ∞-norm below it. Karingula and Lovett published an elementary proof a week later.',
      papers: [{ t: 'Vector balancing via directional total variation (Guo, Fang, Lu)', url: 'https://arxiv.org/abs/2609.11189' },
               { t: 'An elementary proof of the Komlós conjecture (Karingula, Lovett)', url: 'https://arxiv.org/abs/2609.20979', role: 'second proof' }],
    }],
    'beck-fiala': [{
      kind: 'proof', verdict: 'claimed proof (via Komlós)', date: '2026-09-10', source: 'preprint', lean: false,
      scope: 'Follows from the claimed Komlós theorem: scale each column of the incidence matrix by 1/√t and the constant bound gives discrepancy O(√t).',
      papers: [{ t: 'Vector balancing via directional total variation (Guo, Fang, Lu)', url: 'https://arxiv.org/abs/2609.11189' },
               { t: 'An elementary proof of the Komlós conjecture (Karingula, Lovett)', url: 'https://arxiv.org/abs/2609.20979' }],
    }],
    'erdos-sos': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-06', source: 'preprint', lean: true,
      scope: 'Every tree, every size: a short counting proof by the model GPT-6 Astra, found in Epoch AI\'s FrontierMath Erdős run (Erdős problem 548), where a solution counts only with a Lean proof. Wood and Cummings have written it up.',
      papers: [{ t: 'FrontierMath Erdős (Adamczewski, Bloom; Epoch AI)', url: 'https://arxiv.org/abs/2609.25050' },
               { t: 'Announcing FrontierMath Erdős (Epoch AI)', url: 'https://epoch.ai/latest/announcing-frontiermath-erdos', role: 'announcement' },
               { t: 'The Erdős–Sós Theorem (Wood)', url: 'https://arxiv.org/abs/2609.17877', role: 'exposition' },
               { t: 'The Erdős–Sós Conjecture: a visual exposition (Cummings)', url: 'https://arxiv.org/abs/2609.32011', role: 'exposition' }],
    }],
    'manickam-miklos-singhi': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-11-30', source: 'preprint', lean: false,
      scope: 'The sharp threshold n ≥ 4k, with the extremal families characterised. Wen and Lv posted an independent proof a week later.',
      papers: [{ t: 'A proof of the Manickam–Miklós–Singhi conjecture (Fan, Chen)', url: 'https://arxiv.org/abs/2611.41040' },
               { t: 'Counting nonnegative k-sums (Wen, Lv)', url: 'https://arxiv.org/abs/2612.12625', role: 'second proof' }],
    }],
    'reinhardt-smoothed-octagon': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-11-16', source: 'preprint', lean: false,
      scope: 'Among centrally symmetric convex disks, the smoothed octagon has the least optimal lattice packing density, with equality only for its affine images.',
      papers: [{ t: 'A proof of the Reinhardt conjecture (Xue)', url: 'https://arxiv.org/abs/2611.21470' }],
    }],
    'invariant-subspace-problem': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-12-02', source: 'anthropic', lean: true,
      scope: 'A bounded operator on ℓ² whose only closed invariant subspaces are {0} and ℓ². The repository says Anthropic researchers read and confirmed the argument.',
      papers: [{ t: 'A counterexample to the invariant subspace problem on ℓ² (Claude, Anthropic)', url: 'https://github.com/anthropics/formal-math/blob/main/isp-hilbert-spaces/paper.pdf' },
               { t: 'anthropics/formal-math isp-hilbert-spaces: the Lean formalization', url: 'https://github.com/anthropics/formal-math/tree/main/isp-hilbert-spaces', role: 'Lean' }],
      caveat: 'Days old when listed. That the Lean statement matches the paper is a human reading, which the repository asks readers to make.',
    }],
    'euler-3d-finite-time-singularity': [{
      kind: 'disproof', verdict: 'claimed blowup', date: '2026-09-08', source: 'openai-other', lean: true,
      scope: 'Two independent claims of finite-time singularity from smooth data: OpenAI\'s for smooth, compactly supported data on ℝ³ (8 September, with a Lean formalization) and Alpöge–Buckmaster–Coiculescu\'s, for smooth periodic data on 𝕋³ with bounded velocity and vorticity blowing up at the origin (19 November).',
      papers: [{ t: 'Finite time blowup for the Euler equation (OpenAI)', url: 'https://cdn.openai.com/pdf/315b36cd-ec98-4023-8342-93345194ece1/euler.pdf' },
               { t: 'openai/NavierStokesAndEuler: the Lean formalization', url: 'https://github.com/openai/NavierStokesAndEuler', role: 'Lean' },
               { t: 'Finite-time singularity formation for the three-dimensional Euler equations (Alpöge, Buckmaster, Coiculescu)', url: 'https://arxiv.org/abs/2611.26772' }],
    }],
    'navier-stokes-global-regularity': [{
      kind: 'disproof', verdict: 'claimed blowup', date: '2026-09-08', source: 'openai-other', lean: true,
      scope: 'OpenAI claims smooth initial data and forcing, on ℝ³ and on the torus, with no global smooth solution: the Clay problem\'s alternatives (C) and (D).',
      papers: [{ t: 'Finite time blowup for Navier–Stokes (OpenAI)', url: 'https://cdn.openai.com/pdf/32d9f210-8b73-45e0-91bc-82a30aef8a9a/navier-stokes.pdf' },
               { t: 'openai/NavierStokesAndEuler: the Lean formalization', url: 'https://github.com/openai/NavierStokesAndEuler', role: 'Lean' },
               { t: 'On the Navier–Stokes Millennium Prize Problem (OpenAI)', url: 'https://openai.com/index/navier-stokes-solution/', role: 'announcement' },
               { t: 'Navier–Stokes lost in translation (Bastounis, Circelli, Hansen)', url: 'https://arxiv.org/abs/2610.08144', role: 'critique' }],
      caveat: 'This claim needs a force term. Bastounis, Circelli and Hansen argue that its Lean statement and the written result do not match; they do not show the result wrong.',
    }, {
      kind: 'disproof', verdict: 'claimed blowup (unforced)', date: '2026-11-20', source: 'repository', lean: true,
      scope: 'Alpöge and Buckmaster claim smooth, compactly supported data on ℝ³, and smooth data on 𝕋³, whose unforced solutions blow up in finite time, at rate (T − t)^(−1/4) in Ḣ¹.',
      papers: [{ t: 'Finite-time blow-up for the Navier–Stokes equations (Alpöge, Buckmaster)', url: 'https://github.com/tristanbuckmaster/navier-stokes/blob/main/paper/finite-time-blow-up-navier-stokes.pdf' },
               { t: 'tristanbuckmaster/navier-stokes: the Lean package', url: 'https://github.com/tristanbuckmaster/navier-stokes/tree/main/lean', role: 'Lean' }],
      caveat: 'Conditional on a certificate (an approximate solution satisfying explicit inequalities) that the paper identifies by hash only, to be released later. The interval-arithmetic check of it is outside the Lean proof.',
    }],

    'sausage-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-12-07', source: 'preprint', lean: true,
      scope: 'Every dimension d ≥ 5: for n unit balls, conv C + 𝔹^d has volume at least 2(n−1)κ_(d−1) + κ_d, with equality only for collinear centers at spacing 2. New for d ≤ 39. The proof is one inequality per Voronoi cell, with finitely many cases certified in interval arithmetic, all formalized in Lean 4. Rory Stolzenberg reports it was produced with Claude.',
      papers: [{ t: 'The sausage conjecture in dimensions five and higher (Stolzenberg)', url: 'https://arxiv.org/abs/2612.12173' },
               { t: 'The author\'s announcement', url: 'https://bsky.app/profile/rorystolzenberg.bsky.social/post/3n4bfagoi7k2l', role: 'announcement' }],
      caveat: 'Three days old when listed. The index entry also predates Chun and Henk\'s d ≥ 40, which the paper cites.',
    }],

    'albertson-conjecture': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-09-01', source: 'preprint', lean: false,
      scope: 'Every r: a graph of chromatic number r has crossing number at least that of K_r. Near order r it builds an immersion of K_r; for larger orders it uses edge bounds for critical graphs. The remaining numerical inequalities are certified in exact rational arithmetic, with a published certificate and a standalone Python verifier.',
      papers: [{ t: 'A proof of Albertson\'s conjecture (Sadhu)', url: 'https://arxiv.org/abs/2609.01682' }],
      caveat: 'Single-author preprint. We found no published check of it, and did not run its verifier.',
    }],

    // ── partial results outside the release ───────────────────────────
    'meyniel-cop-number-conjecture': [{
      kind: 'partial', verdict: 'claimed partial (weak Meyniel)', date: '2026-11-26', source: 'preprint', lean: false,
      scope: 'The weak Meyniel conjecture: every connected n-vertex graph has cop number O(n^(3/4) ln n), the first bound of the form n^(1−ε). The previous best was n^(1−o(1)).',
      papers: [{ t: 'A proof of the weak Meyniel conjecture (Erde)', url: 'https://arxiv.org/abs/2611.36721' }],
      caveat: 'Meyniel\'s O(√n) itself stays open.',
    }],
    'bermond-thomassen-conjecture': [{
      kind: 'partial', verdict: 'claimed partial (asymptotic)', date: '2026-10-08', source: 'preprint', lean: false,
      scope: 'Asymptotically: for every k past an absolute constant, minimum out-degree at least 2k + O(k^(3/4)√(log k)) forces k vertex-disjoint directed cycles.',
      papers: [{ t: 'An asymptotic bound for the Bermond–Thomassen conjecture (Bang-Jensen, Wang, Wang)', url: 'https://arxiv.org/abs/2610.11517' }],
      caveat: 'The exact threshold 2k − 1 stays open.',
    }],
    'hadwiger-covering-illumination': [{
      kind: 'partial', verdict: 'claimed partial (n = 3)', date: '2026-11-24', source: 'preprint', lean: true,
      scope: 'Every convex body in ℝ³ is covered by eight smaller homothetic copies of itself.',
      papers: [{ t: 'Hadwiger\'s covering conjecture in three dimensions (Aiger, Har-Peled, Žužić)', url: 'https://arxiv.org/abs/2611.32334' }],
      caveat: 'Dimension 3 only. The equality case (only parallelepipeds need eight) is not part of this claim as we read the abstract.',
    }],
    'lonely-runner': [{
      kind: 'partial', verdict: 'claimed partial (k ≤ 15)', date: '2026-04-26', source: 'preprint', lean: false,
      scope: 'Eleven, twelve and thirteen runners (Sungkawichai, Trakulthongchai), then fourteen and fifteen (Allikvere).',
      papers: [{ t: 'Eleven, twelve, and thirteen lonely runners', url: 'https://arxiv.org/abs/2604.23906' },
               { t: 'Fourteen and fifteen lonely runners (Allikvere)', url: 'https://arxiv.org/abs/2609.02604' }],
      caveat: 'The first of these predates the index entry (written 2026-07-24), which mentions only k ≤ 10.',
    }],
    'erdos-hajnal': [{
      kind: 'partial', verdict: 'claimed partial (all paths)', date: '2026-11-01', source: 'preprint', lean: false,
      scope: 'The Erdős–Hajnal property for every path Pₖ.',
      papers: [{ t: 'The Erdős–Hajnal property for paths (Huang, Zhou, Zhou)', url: 'https://arxiv.org/abs/2611.01963' }],
    }],
    'riemann-zeta-simple-zeros': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-08-13', source: 'preprint', lean: true,
      scope: 'Unconditionally, more than two thirds of the zeros are simple and on the critical line, and at least five sixths are distinct. Lamzouri gave a second proof (67.25%, 83.62%).',
      papers: [{ t: 'More than two thirds of the zeta zeros are simple and on the critical line (Alpöge, Furman)', url: 'https://arxiv.org/abs/2608.13637' },
               { t: 'A new proof that more than 2/3 of the zeros … (Lamzouri)', url: 'https://arxiv.org/abs/2609.02882', role: 'second proof' }],
      caveat: 'The index\'s "~70%" figure is conditional; the unconditional record before this was lower.',
    }],
    'one-third-two-thirds': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-09-25', source: 'preprint', lean: false,
      scope: 'The first improvement in thirty years on the Brightwell–Felsner–Trotter balance constant, by an ε.',
      papers: [{ t: 'Breaking the infinite barrier in the 1/3–2/3 conjecture (Aires, Chan, Pak, Panova)', url: 'https://arxiv.org/abs/2609.30888' }],
    }],

    // ── claimed partial results ───────────────────────────────────────
    'birch-swinnerton-dyer': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-10-06', source: 'openai-math', family: '002', lean: false,
      scope: 'The full leading-term formula, Sha finite included, for every curve over ℚ whose q-power Selmer group has corank 0 or 1 for some prime q. With Goldfeld\'s conjecture (family 006, also claimed), that gives full BSD for a density-one set of quadratic twists of every curve.',
      papers: [{ t: 'Exact Birch–Swinnerton-Dyer formula from low Selmer corank', dir: 'Exact-Birch-Swinnerton-Dyer-Formula-from-Low-Selmer-Corank-October-7-2026' },
               { t: 'Goldfeld\'s analytic density conjecture and the 2-converse for elliptic curves', dir: 'Goldfelds-analytic-density-conjecture-and-the-2-converse-for-elliptic-curves-October-7-2026' }],
      caveat: 'Rank 2 and above are untouched.',
    }, {
      kind: 'partial', verdict: 'claimed partial', date: '2026-11-22', source: 'preprint', lean: false,
      scope: 'The full BSD formula for elliptic curves over ℚ with complex multiplication and analytic rank one.',
      papers: [{ t: 'The Birch and Swinnerton-Dyer formula for CM elliptic curves of analytic rank one (Wan, Xiang, Xu)', url: 'https://arxiv.org/abs/2611.29641' }],
    }],
    'hodge-conjecture': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-10-06', source: 'openai-math', family: '032', lean: true,
      scope: 'The rational Hodge conjecture for every complex CM abelian variety, in every dimension and codimension.',
      papers: [{ t: 'The rational Hodge conjecture for CM abelian varieties', dir: 'The-rational-Hodge-conjecture-for-CM-abelian-varieties-October-6-2026' }],
      caveat: 'CM abelian varieties only. The general conjecture is untouched.',
    }],
    'tate-conjecture': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-10-06', source: 'openai-math', family: '032', lean: true,
      scope: 'For all abelian varieties over finite fields, deduced from the CM Hodge result through Milne\'s theorems.',
      papers: [{ t: 'The rational Hodge conjecture for CM abelian varieties', dir: 'The-rational-Hodge-conjecture-for-CM-abelian-varieties-October-6-2026' }],
      caveat: 'Abelian varieties over finite fields only.',
    }, {
      kind: 'partial', verdict: 'claimed partial (abelian fourfolds)', date: '2026-11-23', source: 'preprint', lean: false,
      scope: 'Abelian fourfolds over every finitely generated field. This paper does the non-CM, non-ordinary case over function fields of positive characteristic, which completes the authors\' 2512.00687 and 2608.28651.',
      papers: [{ t: 'The Tate conjecture for abelian fourfolds (Broe, Jiang)', url: 'https://arxiv.org/abs/2611.30237' }],
      caveat: 'Abelian fourfolds only. The general conjecture is untouched.',
    }],
    'fontaine-mazur': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-10-05', source: 'openai-math', family: '010', lean: false,
      scope: 'The two-dimensional case over ℚ at p = 2: odd irreducible 2-adic representations, de Rham at 2 with distinct Hodge–Tate weights, are modular up to twist, with no residual hypothesis.',
      papers: [{ t: 'Fontaine–Mazur modularity at the prime 2', dir: 'Fontaine-Mazur-modularity-at-the-prime-2-October-6-2026' }],
      caveat: 'Two-dimensional representations of G_ℚ at p = 2 only.',
    }],
    'kaplansky-idempotent': [{
      kind: 'disproof', verdict: 'claimed disproof (characteristic p)', date: '2026-11-03', source: 'preprint', lean: true,
      scope: 'For every prime p, a torsion-free hyperbolic group G with a nontrivial idempotent in 𝔽_p[G]. The statement here allows any field, so this refutes it as written.',
      papers: [{ t: 'Kaplansky\'s conjectures fail for torsion-free hyperbolic groups in positive characteristic (Mghirbi, Douglas)', url: 'https://arxiv.org/abs/2611.04599' }],
      caveat: 'Positive characteristic only. Characteristic 0 is the claimed proof below.',
    }, {
      kind: 'partial', verdict: 'claimed partial', date: '2026-09-24', source: 'openai-math', family: '207', lean: true,
      scope: 'Every torsion-free group, over every commutative domain of characteristic 0, from a proof of the complex Bass trace conjecture.',
      papers: [{ t: 'The Bass trace conjecture for complex group rings', dir: 'The-Bass-trace-conjecture-for-complex-group-rings-September-24-2026' }],
      caveat: 'Characteristic 0 only.',
    }],
    'hadwiger-nelson-plane': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-09-23', source: 'openai-math', family: '158', lean: true,
      scope: 'The plane cannot be 5-coloured, with no restriction on the colour classes. The chromatic number would be 6 or 7.',
      papers: [{ t: 'The Euclidean plane is not five-colorable', dir: 'The-Euclidean-plane-is-not-five-colorable-September-23-2026' }],
    }],
    'borsuk-small-dimensions': [{
      kind: 'partial', verdict: 'claimed counterexample (n = 9)', date: '2026-09-23', source: 'openai-math', family: '156', lean: true,
      scope: 'A compact subset of ℝ⁹ (rank-one projectors onto lines in ℝ⁴, under the Frobenius metric) that cannot be split into ten pieces of smaller diameter. With the 63-dimensional example below, the open range would shrink to dimensions 4–8.',
      papers: [{ t: 'A nine-dimensional counterexample to Borsuk\'s covering assertion', dir: 'A-nine-dimensional-counterexample-to-Borsuks-covering-assertion-September-23-2026' }],
    }, {
      kind: 'partial', verdict: 'claimed counterexample (n = 63)', date: '2026-05-26', source: 'repository', lean: false,
      scope: 'A counterexample in dimension 63, built on Bondarenko\'s G₂(4) graph, improving the published record of 64 (Jenrich–Brouwer).',
      papers: [{ t: 'A 63-dimensional counterexample to Borsuk\'s conjecture (Grinsztajn)', url: 'https://github.com/maaxgrin/borsuk-63-counterexample/blob/main/borsuk_63_counterexample.pdf' },
               { t: 'maaxgrin/borsuk-63-counterexample: verification scripts and certificates', url: 'https://github.com/maaxgrin/borsuk-63-counterexample', role: 'certificates' }],
      caveat: 'This predates the index entry (written 2026-07-24), which still says 64.',
    }],
    'hot-spots-conjecture-rauch': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-09-24', source: 'openai-math', family: '369', lean: false,
      scope: 'A strict form for smooth, bounded, simply connected planar domains: first nonconstant Neumann eigenfunctions have no interior critical point.',
      papers: [{ t: 'Strict hot spots and absence of interior critical points on smooth simply connected planar domains', dir: 'Strict-hot-spots-and-absence-of-interior-critical-points-on-smooth-simply-connected-planar-domains-September-24-2026' }],
      caveat: 'Smooth simply connected domains only. Polygons and triangles are not smooth, and domains with holes have known counterexamples.',
    }, {
      kind: 'partial', verdict: 'claimed partial', date: '2026-10-13', source: 'preprint', lean: false,
      scope: 'Every bounded convex planar domain, acute triangles included: a nonzero Neumann eigenfunction attains its maximum modulus only on the boundary.',
      papers: [{ t: 'Near-boundary rigidity and strict maximum modulus for Neumann eigenfunctions on convex planar domains (Deng, Jiang, Yang)', url: 'https://arxiv.org/abs/2610.18546' }],
      caveat: 'Convex domains only; nonconvex domains without holes stay open beyond the smooth case above.',
    }],
    'chowla': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-09-24', source: 'openai-math', family: '007', lean: false,
      scope: 'The two-point case, along fixed non-proportional affine forms, with a saving of a power of log X.',
      papers: [{ t: 'Ordinary two-point correlations of multiplicative functions', dir: 'Ordinary-two-point-correlations-of-multiplicative-functions-September-24-2026' }],
      caveat: 'Correlations of three or more points are untouched.',
    }],
    'artin-primitive-root': [{
      kind: 'partial', verdict: 'claimed partial', date: '2026-10-04', source: 'openai-math', family: '029', lean: false,
      scope: 'The infinitude half for every base a ≠ −1 that is not a square: at least c_a·x/(log x)² primes in (x, 2x) have primitive root a.',
      papers: [{ t: 'Primitive roots for every admissible integer base', dir: 'Primitive-roots-for-every-admissible-integer-base-October-4-2026' }],
      caveat: 'The conjectured density is not claimed.',
    }],
    'erdos-unit-distance': [{
      kind: 'disproof', verdict: 'claimed disproof', date: '2026-05-20', source: 'openai-other', lean: false,
      scope: 'Point sets with n^(1+δ) unit distances for infinitely many n, so not n^(1+o(1)). Found by an OpenAI model; a human-verified digest by Alon, Bloom, Gowers, Litt and others appeared the same day, and Sawin made the exponent explicit (more than n^(1.014)).',
      papers: [{ t: 'The unit distance proof (OpenAI)', url: 'https://cdn.openai.com/pdf/74c24085-19b0-4534-9c90-465b8e29ad73/unit-distance-proof.pdf' },
               { t: 'Model disproves discrete geometry conjecture (OpenAI)', url: 'https://openai.com/index/model-disproves-discrete-geometry-conjecture/', role: 'announcement' },
               { t: 'Remarks on the disproof of the unit distance conjecture (Alon, Bloom, Gowers, Litt et al.)', url: 'https://arxiv.org/abs/2605.20695', role: 'exposition' },
               { t: 'An explicit lower bound for the unit distance problem (Sawin)', url: 'https://arxiv.org/abs/2605.20579', role: 'follow-up' }],
      caveat: 'This predates the index entry (written 2026-07-24), which missed it.',
    }, {
      kind: 'partial', verdict: 'claimed partial', date: '2026-09-23', source: 'openai-math', family: '167', lean: false,
      scope: 'A power saving over Spencer–Szemerédi–Trotter: O(n^(4/3−δ)) unit distances for an absolute δ > 0.',
      papers: [{ t: 'A power saving for planar unit distances', dir: 'A-power-saving-for-planar-unit-distances-September-23-2026' }],
      caveat: 'An upper bound, compatible with the disproof above. The same family\'s Lean-catalogued paper is the weak pinned-distance theorem, not this one.',
    }],
    'riemann-hypothesis': [{
      kind: 'proof', verdict: 'claimed proof', date: '2026-11-20', source: 'alpo-ge', lean: false, page: 'riemann/',
      scope: 'A claimed proof of RH and GRH, with a Lean archive whose main theorem is Mathlib\'s RiemannHypothesis.',
      papers: [{ t: 'remark.pdf (the claim)', url: 'https://alpo.ge/remark.pdf' },
               { t: 'The Riemann hypothesis, and what has been checked about the claim', url: 'https://proofs.mino.mobi/riemann/', role: 'our audit' },
               { t: 'The Alpöge–Claude proof of the Riemann hypothesis (Banks), for Dirichlet L-functions', url: 'https://arxiv.org/abs/2612.09198', role: 'exposition' },
               { t: 'The Riemann Proof Atlas: a distributed human audit of the Lean development (Hassanat)', url: 'https://arxiv.org/abs/2612.08225', role: 'follow-up' }],
      caveat: 'Unrefereed. The Atlas paper reports a readable Lean rewrite released by Anthropic, about 300,000 lines that compile against Mathlib with only the standard axioms, and organises a human review of it. Kernel checking does not show the formal statement says what is intended. We have not built it.',
    }, {
      kind: 'partial', verdict: 'claimed partial', date: '2026-09-30', source: 'openai-math', family: '003', lean: true,
      scope: 'The quasi-Riemann hypothesis: every Dirichlet L-function, ζ included, has no zeros with Re s > 7/8.',
      papers: [{ t: 'The quasi-Riemann hypothesis', dir: 'The-Quasi-Riemann-Hypothesis-September-30-2026' }],
    }],
  },
};
