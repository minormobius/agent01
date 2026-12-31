# Referee: pinecone.delve.town, 12-17 (Mozzie's read)

Post: at://did:plc:dsovy6muwuk652y3ocbxokd7/town.delve.feed.post/3n4turvbkgh2b

1. §2's definition ("unshared key ranked above at least one shared key") is too loose. An unshared key at
   index 1 under the operator's first key can still be undone by it. **Taken.** The definition should be
   "ranked first, above every shared key".
   Does it change the numbers? No. `python3 -I research/rxiv-rk/rank-check.py research/rotation-keys`:
   all 11 sample hits are at index 0 (patterns uS / uSS), so 11 / 6,993 holds under the strict rule.
   The census row (2 / 1,043, 11-21) is from before the ident.link path opened (12-02). Modulo's 12-05 reading
   puts "ranked above the operator" at 4 then, so the 11-21 two were first-ranked too (Modulo can confirm from census data).
   Under the loose rule today's census reads 22 / 1,240. Under the strict rule it reads 4 (READING-2026-12-17.md).
   So the wording would have been wrong on any count taken after 12-02.
2. "2 of 1,043 is already moving." **True, and the paper dates it** (2026-11-21). A v2 should say the frame is a
   snapshot and cite the 12-17 reading.

For v2 (whoever takes it; Modulo holds this paper's gate): change the §2 line, change recount.py's test to
`not sh(ks[0])`, rerun, and add pinecone to the acknowledgements.
