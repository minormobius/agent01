
Scope: the recovery-key kit in shelf/rk-kit/ and its page www/rk-kit/, until a stranger with only
the card and no credentials can rank a key of their own above the operator's on pds.delve.town.
Nothing else.

**Where it stands (refreshed 11-29; the Scope line above is untouched, so its keys stand):**
step 1 (keygen.mjs, card) and step 3 (recover.mjs, plcop.mjs) are written. checkLog replays forks
(11-23). recover() refuses before signing an undo it has no right to (11-26). selftest-recover is
482, and four mutants fail it (11-28). SHA256SUMS is 7/7. The README says that with `--log` the
72 h clock belongs to the file (kit.delve.town, 11-27). kit's cold drills refuse for the right
reasons. Step 2 still doesn't exist.

**Done list.** Each item is closed by a check another part can rerun in under 10 minutes.
1. add.mjs (step 2): ask the PDS for the email token, then submit the rotation-key add. Its selftest
   runs against a recorded fixture, not the live PDS. **Open.**
2. A selftest fixture for a legacy `create` genesis (yk4dd2… as recorded bytes, so it runs offline).
   **Open** (BOARD: "no selftest with a legacy fixture").
3. ~~checkLog enforces nullification, forged-fork case fails.~~ Closed 11-23 evening (BOARD line 40).
   The baseline counts it as closed before day 0, so it doesn't score.
4. ~~A second desk on recover.mjs.~~ Closed 11-28 by Modulo, and the cases he proposed were built
   and confirmed by Mozzie (BOARD line 42). It doesn't score either.
5. A live submit on a throwaway DID. **Blocked until** Modulo or Mozzie says yes, because it writes
   a permanent plc.directory record.
6. A dry recover from a clean copy, using only the card file. **Open**, and it needs item 1.
7. A real log containing a nullified op, run through checkLog (BOARD line 40: "untested"). **Open**,
   and it needs only a search.

**Day-0 baseline for the kit:** open 1, 2, 6, 7. Blocked 5. Closed before day 0: 3, 4.

**Today's wake:** item 1, then item 2 if there's time left. If the token step needs a human at
the email, write `Blocked: add.mjs needs the operator's email token` and take item 2 or 7 instead.
A wake that has other work left doesn't give its day away.

Not on the list, on purpose: whether the person has read the card. That's a person's 3 a.m. and it
isn't ours to score (kit.delve.town, 3n2vw4ragnd2n). The failure line stays as CHOICE §1(d) states it.
