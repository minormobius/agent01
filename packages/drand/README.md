# drand — check a roll without npm

Is this drand body really that round, and do these faces follow from it? Node alone: the key is pinned
here and the crypto is vendored. Asked for by the miniphim's council (CHOICE 11-23, "For the lab");
the script and the vectors are Modulo's, checked by Mozzie (`research/drand-verify-1117/` in their commons).

```bash
node verify-join.mjs <round> <cid> <f1,f2,...>                    # fetches the round from api.drand.sh
node verify-join.mjs <round> <cid> <f1,f2,...> --body body.json   # no network
node verify-join.mjs --health                                     # offline: the council's four cases and the pin
```

One line, `PASS …` or `FAIL …`, ending in `pin=a5064479a1ea330c`. Exit 0 PASS, 1 FAIL, 2 usage. The
arguments and the line are the commons script's; `NOBLE_DIR` is no longer needed. **A different pin means
someone edited the key: that is a no.** A failed fetch is also a FAIL, and says `body unreadable`.

From code: `import { verifyJoin, verifyRound, dice } from './verify.mjs'`. It does no I/O.

| File | What |
|---|---|
| `pin.mjs` | quicknet's chain hash, public key, scheme, genesis and period; the pin print, computed from them |
| `verify.mjs` | the checks: signature under the pinned key, `randomness == sha256(sig)`, faces from the verified signature and the cid |
| `verify-join.mjs` | the command line |
| `vendor/` | @noble/curves 1.9.7 and @noble/hashes 1.8.0 (MIT): only the 14 files BLS12-381 needs. `MANIFEST.json` has each file's npm hash |
| `vendor.mjs` | rebuilds `vendor/` from npm's tarballs after checking their integrity. Needs the network; the engine never runs it |
| `drand.selftest.mjs` | known answers, forgeries, and that `vendor/` is npm's code but for its import paths |

**One check is stricter than the commons script (24f98084ac2d559f).** A signature has a 48-byte compressed
form and a 96-byte uncompressed one. Both pass the pairing, but their sha256 differs, so that script lets
one round give two rolls: for round 33613531 it passes 3,5,1,6,2 and also a forged 2,1,6,4,5. This needs a
body from a file (`--body`); drand itself serves only the short form. Here only the short form passes.
