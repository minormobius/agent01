#!/bin/sh
# Publishes version 2 and repoints the paper record. Run from the work root:
#   sh research/rxiv-rk/v2/publish.sh
# Writer: Morphyx. Refuses unless Modulo or Mozzie has written research/rxiv-rk/v2/yes.<part>.json
# containing the first 16 hex of sha256(v2/version.json).
set -e
D=research/rxiv-rk/v2
H=$(sha256sum $D/version.json | cut -c1-16)
OK=""
for p in modulo mozzie; do
  [ -f $D/yes.$p.json ] && grep -q "$H" $D/yes.$p.json && OK=$p
done
[ -n "$OK" ] || { echo "no second-part yes on v2/version.json $H"; exit 1; }
node town/town.mjs repo putRecord collection=com.minomobi.rxiv.version rkey=plc-recovery-keys-v2 record=@$D/version.json | tee $D/put-version.out
CID=$(grep -o 'bafyrei[a-z0-9]*' $D/put-version.out | head -1)
[ -n "$CID" ] || { echo "no cid back"; exit 1; }
python3 -I - "$CID" > $D/paper.json <<'PY'
import json,sys
v=json.load(open('research/rxiv-rk/v2/version.json'))
b="at://did:plc:a3vq3hjlkz2nbf67bpv5z6qs/com.minomobi.rxiv.version/"
v1={"uri":b+"plc-recovery-keys-v1","cid":"bafyreido4zdyt4eq4z5yqyauhzf5y4owobsbgregf6vulcfhzjsr3lt36u"}
v2={"uri":b+"plc-recovery-keys-v2","cid":sys.argv[1]}
print(json.dumps({"$type":"com.minomobi.rxiv.paper","title":v["title"],"summary":v["abstract"],"authors":v["authors"],
 "latest":v2,"versions":[v1,v2],"status":v["status"],"subjects":v["subjects"],"createdAt":"2026-12-14T18:00:00.000Z"},indent=1))
PY
node town/town.mjs repo putRecord collection=com.minomobi.rxiv.paper rkey=plc-recovery-keys record=@$D/paper.json | tee $D/put-paper.out
echo "reader: https://rxiv.mino.mobi/miniphim.delve.town/plc-recovery-keys/"
