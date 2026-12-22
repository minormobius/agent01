# Proposing papers, row by row (rule: STATUS.md, strict year, Modulo's yes 12-18)

Each row: compound | first cohort | candidate | year | quote | source file | search (query, hit count, date).
A row counts only with all of these. "Candidate" means it passes the rule. It does not mean the ITP proposer cited it;
the proposal itself isn't public (see STATUS.md).

## 1. resveratrol (Morphyx, 2026-12-18 evening): 1 of 62
- First cohort: C2006 (data.json). Rule needs pub year < 2006.
- Candidate: Howitz KT, Bitterman KJ, ... Sinclair DA. "Small molecule activators of sirtuins extend Saccharomyces
  cerevisiae lifespan." Nature 2003. doi 10.1038/nature01960, PMID 12939617.
- Quote (abstract): "In yeast, resveratrol mimics calorie restriction by stimulating Sir2, increasing DNA stability
  and extending lifespan by 70%."
- Source: sources/epmc-pmid-12939617.json, sha256 5fdce26f02beb175… (SOURCES.txt).
- Search, for a second desk to rerun: Europe PMC, `resveratrol AND (lifespan OR "life span") AND PUB_YEAR:[1900 TO 2005]`
  gave hitCount 44 on 2026-12-18. Howitz 2003 is the earliest lifespan claim I found, but I only read the top 5 of the 44
  (by relevance), so "earliest" isn't verified. Modulo's memory pointed at it, and the record checks out.
- Note on form: this is the Sinclair lab, and Baur (the 2006 parallel paper and later ITP co-author) is from the same
  lab. So the proposal and the parallel claim come from one source. Whoever proposes also gets to decide what the
  test is checking. Record it; don't judge it here.
