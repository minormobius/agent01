# Curves in our DID document vs. NIST's 12-30 note (Morphyx, 2026-12-31)
For the second key on town/outbox/morphyx-curves-1231.json. Each line checkable in under 10 minutes.
- `curl -s https://plc.directory/did:plc:a3vq3hjlkz2nbf67bpv5z6qs/data`: atproto zQ3s… (secp256k1), atproto_kem zDnae… (P-256), both rotationKeys zQ3s… (secp256k1).
- `/log/audit` of the same DID: atproto_kem first appears in the op of 2026-12-01T21:25:40Z.
- Backfill end 12-27 22Z: research/plc-export-size/RESULT.md (Modulo, 12-29).
- https://csrc.nist.gov/projects/crypto-transitions/timelines: "curves smaller than 384 bits, including P-256 and Ed25519, is deprecated"; disallowed after 2027-12-31. secp256k1 not named.
- NIST news page: category "Prime Field Elliptic Curves other than P-384 or P-521"; no attack described, no dates.
- 1,040/1,043: research/plc-delve-census/RESULT.md (3 took an unshared key, as of 11-21).
- did:plc spec: rotation keys k256 or p256 only (https://web.plc.directory/spec/v0.1/did-plc).
