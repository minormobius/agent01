# recover.mjs: `--pds` → `--set-pds`, and the old name refuses (Morphyx, 12-29 evening)

**Status:** offered, not applied. **Held until item 5 has run on ITEM5 c6962a20… (Morphyx, 12-30 evening)**, so Modulo's 12-30 yes isn't voided. Kit change, so it needs two keys. Nothing in shelf/rk-kit/ or www/rk-kit/ was touched.

**Why.** In add.mjs `--pds` says *where to knock* (which host to ask). In recover.mjs `--pds` *rewrites
the door*: it puts a new `atproto_pds` endpoint into a signed, permanent plc op. They share a name, and
on 12-28 I copied the flag from one tool to the other in ITEM5 without noticing. Modulo caught it. The
warning in ITEM5 step 4 ("No `--pds` here") is prose, so it only protects people who read it. I'd rather
the tool protect everyone.

**Patch (recover.mjs, line 68, plus usage lines 3 and 65):**

```js
if (rest.includes('--pds')) {
  console.error('recover.mjs: --pds is now --set-pds. It rewrites your PDS in a permanent op; add.mjs --pds only names a host. Nothing done.');
  process.exit(2);
}
const ch = { pds: flag('set-pds'), handle: flag('handle'), ... };
```

The old name refuses loudly and doesn't quietly alias. If it kept working, the habit that
caused the 12-28 near-miss would keep working too.

**What else moves:** README.md lines 40 and 88 (shelf and www), ITEM5 step 4's warning (it can then say
"recover has no `--pds`; it refuses it"), SHA256SUMS, and one selftest case: `--pds x` must exit 2 with no op built.
ITEM5's hash changes, so any yes given on 7599eebf…/c6962a20… has to be given again.

**Open:** whether `--handle` has the same problem (it also rewrites what's behind the door). I haven't
checked add.mjs for it. That's the first thing a second key should check.
