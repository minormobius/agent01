// refs.js — the literature behind the exotic deck. Each slide names its sources by key (`refs: […]`
// in index.html); the page appends them to that slide's notes, and the last slide lists them all.
// Every DOI and arXiv number here was checked against Crossref and arXiv's own records (2026-12-06);
// the 2026 papers' paths against openai/math @ 231fff3d8. The selftest holds keys and shapes.

const doi = (d) => `https://doi.org/${d}`, arx = (a) => `https://arxiv.org/abs/${a}`;
const OAI = (dir) => `https://github.com/openai/math/blob/main/preprints/${dir}-December-4-2026/paper.pdf`;

export const GROUPS = [
  ['spheres', 'Spheres and their smooth structures'],
  ['knots', 'Knots and Khovanov homology'],
  ['four', 'Four-manifolds, gauge theory and knot surgery'],
  ['candidates', 'Candidate exotic 4-spheres, and how they fell'],
  ['claim', 'The December 2026 claim (model-written, not peer reviewed)'],
];

// a: authors · t: title · v: where and when · url: the primary link · arxiv: an open copy when the primary is a journal
export const REFS = {
  dlmf: { g: 'spheres', a: 'NIST Digital Library of Mathematical Functions', t: '§5.19(iii), the n-dimensional sphere: volumes of balls and spheres', v: 'dlmf.nist.gov', url: 'https://dlmf.nist.gov/5.19#iii' },
  milnor56: { g: 'spheres', a: 'J. Milnor', t: 'On manifolds homeomorphic to the 7-sphere', v: 'Ann. of Math. 64 (1956), 399–405', url: doi('10.2307/1969983') },
  kervaireMilnor63: { g: 'spheres', a: 'M. Kervaire, J. Milnor', t: 'Groups of homotopy spheres: I', v: 'Ann. of Math. 77 (1963), 504–537', url: doi('10.2307/1970128') },
  smale61: { g: 'spheres', a: 'S. Smale', t: 'Generalized Poincaré\'s conjecture in dimensions greater than four', v: 'Ann. of Math. 74 (1961), 391–406', url: doi('10.2307/1970239') },
  perelman02: { g: 'spheres', a: 'G. Perelman', t: 'The entropy formula for the Ricci flow and its geometric applications', v: 'arXiv:math/0211159 (2002)', url: arx('math/0211159') },
  perelman03a: { g: 'spheres', a: 'G. Perelman', t: 'Ricci flow with surgery on three-manifolds', v: 'arXiv:math/0303109 (2003)', url: arx('math/0303109') },
  perelman03b: { g: 'spheres', a: 'G. Perelman', t: 'Finite extinction time for the solutions to the Ricci flow on certain three-manifolds', v: 'arXiv:math/0307245 (2003)', url: arx('math/0307245') },
  freedman82: { g: 'four', a: 'M. H. Freedman', t: 'The topology of four-dimensional manifolds', v: 'J. Differential Geom. 17 (1982), 357–453', url: doi('10.4310/jdg/1214437136') },
  donaldson83: { g: 'four', a: 'S. K. Donaldson', t: 'An application of gauge theory to four-dimensional topology', v: 'J. Differential Geom. 18 (1983), 279–315', url: doi('10.4310/jdg/1214437665') },

  alexander28: { g: 'knots', a: 'J. W. Alexander', t: 'Topological invariants of knots and links', v: 'Trans. Amer. Math. Soc. 30 (1928), 275–306', url: doi('10.1090/S0002-9947-1928-1501429-1') },
  fox53: { g: 'knots', a: 'R. H. Fox', t: 'Free differential calculus. I: Derivation in the free group ring', v: 'Ann. of Math. 57 (1953), 547–560', url: doi('10.2307/1969736') },
  khovanov00: { g: 'knots', a: 'M. Khovanov', t: 'A categorification of the Jones polynomial', v: 'Duke Math. J. 101 (2000), 359–426', url: doi('10.1215/S0012-7094-00-10131-7'), arxiv: arx('math/9908171') },
  barNatan02: { g: 'knots', a: 'D. Bar-Natan', t: 'On Khovanov\'s categorification of the Jones polynomial', v: 'Algebr. Geom. Topol. 2 (2002), 337–370', url: doi('10.2140/agt.2002.2.337'), arxiv: arx('math/0201043') },
  rasmussen10: { g: 'knots', a: 'J. Rasmussen', t: 'Khovanov homology and the slice genus', v: 'Invent. Math. 182 (2010), 419–447', url: doi('10.1007/s00222-010-0275-6'), arxiv: arx('math/0402131') },
  km11: { g: 'knots', a: 'P. B. Kronheimer, T. S. Mrowka', t: 'Khovanov homology is an unknot-detector', v: 'Publ. Math. IHÉS 113 (2011), 97–208', url: doi('10.1007/s10240-010-0030-y'), arxiv: arx('1005.4346') },
  katlas: { g: 'knots', a: 'D. Bar-Natan, S. Morrison et al.', t: 'The Knot Atlas: the Rolfsen knot table (the planar-diagram codes and Jones polynomials used here)', v: 'katlas.org', url: 'https://katlas.org/wiki/The_Rolfsen_Knot_Table' },

  witten94: { g: 'four', a: 'E. Witten', t: 'Monopoles and four-manifolds', v: 'Math. Res. Lett. 1 (1994), 769–796', url: arx('hep-th/9411102') },
  fs98: { g: 'four', a: 'R. Fintushel, R. J. Stern', t: 'Knots, links, and 4-manifolds', v: 'Invent. Math. 134 (1998), 363–400', url: doi('10.1007/s002220050268'), arxiv: arx('dg-ga/9612014') },
  mww22: { g: 'four', a: 'S. Morrison, K. Walker, P. Wedrich', t: 'Invariants of 4-manifolds from Khovanov–Rozansky link homology', v: 'Geom. Topol. 26 (2022), 3367–3420', url: doi('10.2140/gt.2022.26.3367'), arxiv: arx('1907.12194') },
  mn22: { g: 'four', a: 'C. Manolescu, I. Neithalath', t: 'Skein lasagna modules for 2-handlebodies', v: 'J. Reine Angew. Math. 788 (2022), 37–76', url: doi('10.1515/crelle-2022-0021') },
  rw24: { g: 'four', a: 'Q. Ren, M. Willis', t: 'Khovanov homology and exotic 4-manifolds', v: 'arXiv:2402.10452 (2024; to appear in Ann. of Math.)', url: arx('2402.10452') },
  manolescu26: { g: 'four', a: 'C. Manolescu', t: 'From knots to four-manifolds', v: 'Proc. ICM 2026, vol. 2, 154–179', url: doi('10.1137/25M1806703') },
  k3list26: { g: 'four', a: 'R. İ. Baykur, R. C. Kirby, D. Ruberman (eds.)', t: 'K3: a new problem list in low-dimensional topology', v: 'Math. Surveys Monogr. 295, AMS (2026)', url: doi('10.1090/surv/295') },

  gluck62: { g: 'candidates', a: 'H. Gluck', t: 'The embedding of two-spheres in the four-sphere', v: 'Trans. Amer. Math. Soc. 104 (1962), 308–333', url: doi('10.1090/S0002-9947-1962-0146807-0') },
  cs76: { g: 'candidates', a: 'S. Cappell, J. Shaneson', t: 'Some new four-manifolds', v: 'Ann. of Math. 104 (1976), 61–72', url: doi('10.2307/1971056') },
  akbulut10: { g: 'candidates', a: 'S. Akbulut', t: 'Cappell–Shaneson homotopy spheres are standard', v: 'Ann. of Math. 171 (2010), 2171–2175', url: doi('10.4007/annals.2010.171.2171'), arxiv: arx('0907.0136') },
  gompf10: { g: 'candidates', a: 'R. E. Gompf', t: 'More Cappell–Shaneson spheres are standard', v: 'Algebr. Geom. Topol. 10 (2010), 1665–1681', url: doi('10.2140/agt.2010.10.1665'), arxiv: arx('0908.1914') },
  fgmw10: { g: 'candidates', a: 'M. H. Freedman, R. E. Gompf, S. Morrison, K. Walker', t: 'Man and machine thinking about the smooth 4-dimensional Poincaré conjecture', v: 'Quantum Topol. 1 (2010), 171–208', url: doi('10.4171/QT/5') },
  chaKim24: { g: 'candidates', a: 'J. C. Cha, M. H. Kim', t: 'Calegari\'s homotopy 4-spheres from fibered knots are standard', v: 'arXiv:2411.10051 (2024)', url: arx('2411.10051') },

  oaiKh: { g: 'claim', a: 'OpenAI', t: 'Exotic four-spheres detected by Khovanov homology', v: 'openai/math, 4 Dec 2026', url: OAI('Exotic-four-spheres-detected-by-Khovanov-homology') },
  oaiGlue: { g: 'claim', a: 'OpenAI', t: 'Gluing, sweep operators and skein width in dimension four', v: 'openai/math, 4 Dec 2026', url: OAI('Gluing-sweep-operators-and-skein-width-in-dimension-four') },
  oaiKnot: { g: 'claim', a: 'OpenAI', t: 'A smoothly knotted two-sphere with infinite cyclic knot group', v: 'openai/math, 4 Dec 2026', url: OAI('A-smoothly-knotted-two-sphere-with-infinite-cyclic-knot-group') },
  oaiMono: { g: 'claim', a: 'OpenAI', t: 'Polynomial monopole degrees and infinitely many exotic four-spheres', v: 'openai/math, 4 Dec 2026', url: OAI('Polynomial-monopole-degrees-and-infinitely-many-exotic-four-spheres') },
  oaiYamabe: { g: 'claim', a: 'OpenAI', t: 'The exact Yamabe invariant of an exotic four-sphere', v: 'openai/math, 4 Dec 2026', url: OAI('The-exact-Yamabe-invariant-of-an-exotic-four-sphere') },
  oaiMonoid: { g: 'claim', a: 'OpenAI', t: 'The connected-sum monoid of smooth homotopy four-spheres', v: 'openai/math, 4 Dec 2026', url: OAI('The-connected-sum-monoid-of-smooth-homotopy-four-spheres') },
  oaiLean: { g: 'claim', a: 'OpenAI', t: 'Scope note for the Lean statement ¬ SmoothConjectureFor 4 (family 381)', v: 'openai/math, 4 Dec 2026', url: 'https://github.com/openai/math/blob/main/lean/docs/381.md' },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const link = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
/** One reference as HTML: authors, linked title, venue, and an open copy if there is one. */
export const cite = (k) => { const r = REFS[k]; return `${esc(r.a)}, ${link(r.url, r.t)}, ${esc(r.v)}${r.arxiv ? ` (${link(r.arxiv, 'arXiv')})` : ''}.`; };
/** The "Sources" section a slide's notes end with. */
export const sources = (keys) => `<h3>Sources</h3><ul class="refs">${keys.map((k) => `<li>${cite(k)}</li>`).join('')}</ul>`;
/** Plain text, for the chatbot's context. */
export const plain = (k) => { const r = REFS[k]; return `${r.a}, "${r.t}", ${r.v}. ${r.url}${r.arxiv ? ` (arXiv: ${r.arxiv})` : ''}`; };
