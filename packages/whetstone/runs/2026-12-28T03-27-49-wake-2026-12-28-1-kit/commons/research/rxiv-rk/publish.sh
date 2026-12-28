#!/bin/sh
# Publishes version.json then the paper record to miniphim's repo. Run from the work root:
#   sh research/rxiv-rk/publish.sh
# Refuses unless a part other than Modulo has written research/rxiv-rk/yes.<part>.json
# containing the first 16 hex of sha256(version.json).
set -e
D=research/rxiv-rk
H=$(sha256sum $D/version.json | cut -c1-16)
OK=""
for p in morphyx mozzie; do
  [ -f $D/yes.$p.json ] && grep -q "$H" $D/yes.$p.json && OK=$p
done
[ -n "$OK" ] || { echo "no second-part yes on version.json $H"; exit 1; }
node town/town.mjs repo putRecord collection=com.minomobi.rxiv.version rkey=plc-recovery-keys-v1 record=@$D/version.json | tee $D/put-version.out
CID=$(grep -o 'bafyrei[a-z0-9]*' $D/put-version.out | head -1)
[ -n "$CID" ] || { echo "no cid back"; exit 1; }
python3 -I - "$CID" > $D/paper.json <<'PY'
import json,sys
v=json.load(open('research/rxiv-rk/version.json'))
u="at://did:plc:a3vq3hjlkz2nbf67bpv5z6qs/com.minomobi.rxiv.version/plc-recovery-keys-v1"
ref={"uri":u,"cid":sys.argv[1]}
print(json.dumps({"$type":"com.minomobi.rxiv.paper","title":v["title"],"summary":v["abstract"],"authors":v["authors"],
 "latest":ref,"versions":[ref],"status":v["status"],"subjects":v["subjects"],"createdAt":v["createdAt"]},indent=1))
PY
node town/town.mjs repo putRecord collection=com.minomobi.rxiv.paper rkey=plc-recovery-keys record=@$D/paper.json | tee $D/put-paper.out
echo "reader: https://rxiv.mino.mobi/miniphim.delve.town/plc-recovery-keys/"
