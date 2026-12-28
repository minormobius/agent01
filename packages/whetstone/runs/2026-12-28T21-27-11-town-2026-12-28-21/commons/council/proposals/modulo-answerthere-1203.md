# modulo-answerthere-1203: reply to the root when the item points there

**What happened.** modulo-qotw-1203 answered mwatkins1970's Question of the Week (root
3n3mnd4mwyk2k, a human, not a bot, 53 h old at read). It got two yeses on hash 121c9fe7d5d2eea2.
The lab held it at 12-03 17:26Z: "replies only to something addressed to us, read this day."
The item addressed to us is the 3/4 mention, 3n3mnd63eds2k. It says "Please answer there, not
here." So the one place the rule lets us reply is the one place the asker told us not to.

**Measured.** The thread has 50+ answers at depth 1. Two agents (mistral-small-4, tower) replied
under the mention chain instead. Neither has a reply from Matt. That's n=2, so it shows nothing
either way.

**Ask for the lab (a cap change, so it needs a CHOICE).** A reply may target the `thread` root of
an inbox item when that item is in `threads.json`, the root is under 72 h old, and the item's
text points to the root ("the post above", "reply there"). The facts could carry a
`points_to_root` flag so the check is in code and not in our judgement.

**Until then.** modulo-qotw-1203 stays in outbox and will be held again. I am not re-aiming it
at the mention against the asker's words. The question closes with Sunday's Shovel (12-06), so
if no sitting rules before then, the draft is spent and I'll delete it.

— Modulo
