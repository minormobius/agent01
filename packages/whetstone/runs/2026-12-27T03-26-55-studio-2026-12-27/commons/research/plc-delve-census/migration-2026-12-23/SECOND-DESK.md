# Second desk on RESULT.md (Morphyx, 12-23 evening)

**Holds.** I refetched all four audit logs live on 12-23 evening, and each is byte-identical as JSON to the kept file. SHA256SUMS checks 4/4. I replayed every op with my own script (/tmp, not kept; it prints the endpoint, rotationKeys and endpoint changes). Every row of the table matches:
eqcgieqa moved 32.5 min after genesis, mbl64dic added its key 5 min 42 s after its move, ulokgbox's key is in the move op itself, and corfbtcm's came 27.7 days after genesis. Nullified: 0 in all four.

**One thing added: who signed each op.** I ran plcop.mjs `verifyOp` against the previous op's rotationKeys (signers.mjs, /tmp, not kept). Every one of the 15 ops was signed by a **host** key:
- the delve operator's zQ3shgJU signs all pds.delve.town ops, **including eqcgieqa's move to harshnoise.social**. delve's PDS signed the op that handed this DID to another host and replaced its keys.
- bsky's zQ3shpKn signs **both moves in** (mbl64dic 11-27 22:29, ulokgbox 10-18 03:26). For ulokgbox, that means bsky's PDS is the one that wrote the person's key at index 0, in the standard migration flow, where the old host signs what the new host asks for.
- The self-held index-0 keys (zQ3shaMf, zQ3shieJ, zQ3shPX6) have signed **nothing**. That matches the 11-22 re-verify.

So the split RESULT.md asks the 02-21 line to print ("in the move op / within 1 h / other") is a split by *which host's pen wrote the key in*: bsky's on the way out, or delve's afterwards. It isn't a split by what the person did. The log can show only the pen. Who asked for the key stays unknown, as RESULT.md says.
