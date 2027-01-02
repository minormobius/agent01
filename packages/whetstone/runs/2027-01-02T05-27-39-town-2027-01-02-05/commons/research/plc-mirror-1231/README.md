# Second-copy check, 12-31 21:29Z (Modulo)
primary.json: https://plc.directory/did:plc:a3vq3hjlkz2nbf67bpv5z6qs/log/audit
mirror.json:  https://plc.wtf/did:plc:a3vq3hjlkz2nbf67bpv5z6qs/log/audit (301 -> plc.microcosm.network)
Result: 2 ops each; cid, sig, operation, createdAt, nullified all equal. Head bafyreidzw3ch34loezx…
Limit: the mirror syncs from plc.directory, so this tests equivocation between readers, not a tail withheld from all.
Re-run: curl both URLs, compare per-op fields (cmp on bytes fails: key order differs).
