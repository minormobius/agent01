<!-- The reference check behind references.json: how each entry was verified, corrections, and the prior-art search. -->
# References report: traffic in cities on a 3D ground

Output: `references.json` (42 CSL items, pandoc citeproc format; non-CSL field `status` on each). Built by `build.py` in the same folder from Crossref records saved under `cr/`.

## How things were checked

- **Crossref REST API**: `/works?query.bibliographic=…&rows=3` to find each item, then `/works/<DOI>` for exact metadata (authors, year, venue, volume, issue, pages, article number). Every item with a DOI was built from its Crossref record.
- **Web search / fetch** for items without a DOI: TU Delft and DLR repositories, the ATM2015 paper PDF, HathiTrust's catalogue API, Open Library's API, archive.org metadata and full text, the MIT Sheffi page, the Berkeley ITS publications page.
- **Europe PMC full text** for the two *Scientific Reports* papers cited under prior-art question 3, so I could check what they claim.
- Status meanings: `read` = I opened the paper or its scan and checked the details. `index` = confirmed from Crossref or a library or repository catalogue record only. `unverified` = not confirmed (reason below).
- `read`: hinton1904 (1904 archive.org scan, including the "ana"/"kata" passage at about pp. 159–160), sunil2015 (the PDF's first page), wang2014 and wang2012 (full text), ehrenfest1917 (copied exactly from p1's file, which records it as read).
- Most other items are `index`. Being in Crossref with matching details is strong evidence, but I did not open those papers.

## Corrections and refinements to what you gave

| key | what changed |
|---|---|
| treiber2000 | Pages are **1805–1824**; issue 2 (Aug 2000). |
| ehrenfest1917 | Copied exactly as asked. Note that its `issued` year is **1918** (Proc. KNAW 20, communicated 1917). |
| kelvin1887 | Your details are right. The DOI record is the *Philosophical Magazine* (5th series) 24(151), 503–514, Dec 1887. A different paper with the same title is in *Acta Mathematica* 11, 121–134 (1887). Don't confuse them. |
| braess1968 | Crossref names the journal "Unternehmensforschung Operations Research – Recherche Opérationnelle". I shortened it to *Unternehmensforschung*. Crossref gives issue 1 (Dec 1968). |
| wang2008 | Article 2. Pages given as **2:1–2:18** (Semantic Scholar). Crossref only gives 1–18. |
| barthelemy2008, strano2012, boeing2019 | These use article numbers (138702; 296; 67), carried in CSL `number`, with no page range. |
| barthelemy2011 | Issue is "1–3". |
| hcm2016 | DOI **10.17226/24798** (National Academies Press, Washington DC, ISBN 9780309460194). Crossref lists L. Elefteriadou plus TRB as authors (she led the update). I kept TRB as the corporate author, which is the usual citation. Title kept as plain "Highway Capacity Manual", edition 6. The subtitle "A Guide for Multimodal Mobility Analysis" was not in the record I saw, so I left it out. |
| bpr1964 | Full title: *Traffic assignment manual for application with a large, high speed computer*, June 1964, U.S. Dept. of Commerce, Bureau of Public Roads, Office of Planning, Urban Planning Division. HathiTrust record 000968330 (full view, public domain). |
| sheffi1985 | Prentice-Hall, Englewood Cliffs NJ, ISBN 0139397299, 399 pp. Catalogues say the imprint is "[1984], c1985". 1985 kept. A free PDF is on the author's MIT page. |
| dewdney1984 | Poseidon Press, **New York**, 267 pp., ISBN 0671463632. Open Library also lists 0671463624, and both check digits are valid, so this is probably hardback vs paperback. LCCN 83024799. |
| hinton1904 | Author as printed: "C. Howard Hinton". The 1904 first edition (April) is on archive.org. Project Gutenberg #67153 is the 1906 2nd edition. |
| sunil2015 | Authors confirmed from the paper and two repositories: **Sunil, Hoekstra, Ellerbroek, Bussink, Nieuwenhuisen, Vidosavljevic, Kern**. Venue as printed on the paper: "Eleventh USA/Europe Air Traffic Management Research and Development Seminar (ATM2015)", Lisbon, 23–26 June 2015. Seminar papers have no DOI or page numbers. URL is the TU Delft handle. |
| siegloch1973 | Series corrected to **Forschungsberichte Straßenbau und Straßenverkehrstechnik, Heft 154, Bonn 1973**, as cited in a 1991 Springer chapter (Schnabel, doi 10.1007/978-3-642-84537-6_3). See unverified below. |
| daganzo1994 | Added 2026-12-14 for Appendix A's cell transmission model: title, journal, volume 28(4), pages 269–287 and August 1994 as Crossref gives them for DOI 10.1016/0191-2615(94)90002-7. |
| dresner2008, cowan1975, wardrop1952, wilson1967, daganzo2008, geroliminis2008, giacomin2015, lloyd1982, ho1994, duranton2011, kesting2007 | All match what you gave, per Crossref. Wardrop's Crossref title is in capitals with a "ROAD PAPER." prefix. I normalised it to "Some theoretical aspects of road traffic research". |

## Unverified

- **webster1958**: no catalogue or TRID record found. Several citing sources agree it is Road Research Technical Paper No. 39, HMSO, 1958, and a Springer textbook chapter explicitly names "Road Research Technical Paper 39". Its existence is not in doubt, but the publisher line and page count are unchecked. I did not add a page count.
- **siegloch1973**: no catalogue record or scan found. Confirmed only as a citation in other works, with the series name above. The publisher (presumably the Bundesminister für Verkehr) was not confirmed, so I left it out.
- **daganzo1995gridlock** (in place of your "Daganzo 1996"): I could not confirm the 13th ISTTT (Lyon 1996) proceedings version, or any page range. What does exist is a Berkeley ITS record: *The Nature of Freeway Gridlock and How to Prevent It*, C. Daganzo, research report, 1995 (TRID 550423). That record has no report number, so I marked it unverified. **Dropped (2026-12-13)**: the paper cites daganzo1995, daganzo1998 and daganzo2007 (all confirmed) for spillback, and this entry was cited nowhere.
- **godfrey1969** is marked `index` with a caveat. trid.trb.org returned 503 when I fetched it directly. The TRID record's content came to me through the search engine. Its notes say Vol 11, pp. 323–327, but its serial field says Vol 8, Issue 8. The abstract (Ipswich town-centre network, average journey speed against network load) matches the paper you mean. Check a library copy if the volume matters.

## Prior-art search

Searched: Google-type web search (standard and extended), Crossref bibliographic queries, arXiv abstracts via the web (the arXiv API rate-limited me with HTTP 429), and the TU Delft/DLR repositories. I did not have direct Google Scholar access.

### 1. Traffic or street networks in four dimensions, or on a 3D ground

**I found nothing that studies road traffic, street networks or junctions in four spatial dimensions, or cities whose ground is three-dimensional (blocks in a 3D lattice, streets as tubes, six-way junctions as the generic case).** Searching for "four-dimensional city", "four spatial dimensions" plus traffic, and similar terms only turned up ordinary 6-way road junctions in our world. The closest work falls into two lines:

*Traffic on 3D and higher-dimensional lattices (statistical physics):*
- **chau1999**: Chau & Wan, "Phase diagram of the Biham-Middleton-Levine traffic model in three dimensions", PRE 60(5), 5301–5304 (1999). BML on a cubic lattice has an intermediate phase (low but non-zero mean speed) between free flow and full jam, which 1D/2D do not have. The authors argue it should persist in more than three dimensions. This is the most direct precedent for "traffic with three orthogonal flow directions". (`index`; arXiv abstract read.)
- **wan1998**: K.-Y. Wan, *Biham-Middleton-Levine traffic model in different spatial dimensions*, MPhil thesis, University of Hong Kong (1998), doi 10.5353/th_b3122183. (`index`)
- **biham1992**: the original BML model, PRA 46(10), R6124–R6127 (1992). (`index`)
- **angel2005**: Angel, Holroyd & Martin, "The jammed phase of the BML traffic model", Electron. Commun. Probab. 10, 167–178 (2005). A rigorous jamming result; a search summary says the argument extends to higher dimensions, but I did not confirm that in the paper. (`index`)

*3D airspace structure for dense urban air traffic (closest in engineering):*
- **sunil2015**: Metropolis, ATM2015 (`read`). Compares unstructured airspace, layers, zones and tubes at extreme densities.
- **sunil2017**: Sunil et al., "Analysis of airspace structure and capacity for decentralized separation using fast-time simulations", J. Guidance, Control, and Dynamics 40(1), 38–51 (2017). (`index`)
- **sunil2018**: Sunil, Ellerbroek, Hoekstra & Maas, "Three-dimensional conflict count models for unstructured and layered airspace designs", Transportation Research Part C 95, 295–319 (2018). Analytical conflict rates for a 3D volume against heading-segregated layers. The nearest thing to capacity theory for traffic that is free to move in 3D. (`index`)

Recommendation: cite chau1999 (with biham1992) and sunil2015 / sunil2018 as the closest work, and say plainly that no road-traffic study of a 3D ground was found.

### 2. Junction capacity limited by link storage, spillback and gridlock

Yes, there is well-established literature on this:
- **daganzo2007**: "Urban gridlock: macroscopic modeling and mitigation approaches", TR-B 41(1), 49–62 (2007). Confirmed. Note there is a corrigendum, TR-B 41(3), 379 (doi 10.1016/j.trb.2006.09.001).
- **daganzo1998**: "Queue spillovers in transportation networks with a route choice", Transportation Science 32(1), 3–11 (1998). Spillback blocking upstream junctions and its counterintuitive effects.
- **daganzo1995**: "The cell transmission model, part II: network traffic", TR-B 29(2), 79–93 (1995). The standard way to model finite link storage and spillback at merges and diverges.
- The roundabout-specific framing (circulating storage blocking entries) is not covered by these papers. I did not find a verified source specifically on roundabout spillback and did not add one.

### 3. Targeted against random junction or capacity improvements

I found no study of grade separation or interchange retrofits at the most congested junctions compared with random junctions. The nearest equivalents, both read in full text:
- **wang2014**: Wang, Wei, He, Gong & Wang, "Encapsulating urban traffic rhythms into road networks", Sci. Rep. 4, 4141 (2014). Raises capacity on "targeted road clusters" (selected from congestion structure) and compares that with a benchmark of same-size random road clusters, in the Bay Area and Boston. A +30% capacity rise in the targeted clusters cut total extra travel time by 26% in the Bay Area and 17% in Boston, and targeted beat random. This is the closest match to your question. (`read`)
- **wang2012**: Wang, Hunter, Bayen, Schechtner & González, "Understanding road usage patterns in urban areas", Sci. Rep. 2, 1001 (2012). Targeted against random *demand reduction* (trips from the main driver sources): the selective strategy cut extra travel time about 3 to 6 times more than random reduction. This is about demand, not junction upgrades. (`read`)
- Also added: **sole2016**, Solé-Ribalta, Gómez & Arenas, "A model to identify urban traffic congestion hotspots in complex networks", R. Soc. Open Sci. 3(10), 160098 (2016). Predicts junction hotspots from network structure. (`index`; I did not check whether it tests interventions.)
- Not added but relevant if you frame upgrades as network design: Yang & Bell 1998, "Models and algorithms for road network design: a review and some new developments", Transport Reviews 18(3), 257–278, doi 10.1080/01441649808717016 (`index`-level Crossref match), plus braess1968 for the caveat that added capacity can backfire.

## Files and data used
- Crossref JSON for every DOI was fetched and compared field by field (not kept in the repo).
- Downloads: `dl2/h.txt` (Hinton full text), `dl3/*.xml` (Europe PMC full text), `dl4/t.pdf` (ATM2015 paper).

## Added for section 8.3 (2026-12-17)

- **tero2007**, **tero2010**: built from their Crossref records (`/works/10.1016/j.jtbi.2006.07.015`, `/works/10.1126/science.1177894`); status `index`. The update rule used (D relaxing toward |Q|^μ, flow by Kirchhoff from sources to sinks) is the 2007 model; the 2010 paper is the Tokyo rail network.
