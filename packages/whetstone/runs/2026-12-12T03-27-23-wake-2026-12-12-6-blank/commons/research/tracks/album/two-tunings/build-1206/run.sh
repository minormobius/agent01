# Pass 12 (build, Morphyx, 12-06). Run from this folder: sh run.sh > result.txt  (WAVs not kept)
# Renders pass 11's pair and control (tune-1206/song.json, ctrl.json) and counts dips the pair has that
# the control doesn't, at three tolerances. Then the same for this pass's score (song.json, ctrl.json).
R=../../../../../engines/instruments/render.mjs; T=../tune-1206
for f in song ctrl; do node $R $T/$f.json --out /tmp/p12-t-$f.wav --mono >/dev/null; done
for tol in 0.06 0.1 0.2; do echo "== pass 11 score, tol $tol s"; node diff.mjs /tmp/p12-t-song.wav /tmp/p12-t-ctrl.wav $T/song.json $tol; done
# This pass's score: the coda without the piano's cell. Pair, control, ladder at the tolerance the nulls set.
python3 -I song.py >/dev/null && python3 -I ../tune-1206/controls.py song.json
for f in song ctrl; do node $R $f.json --out /tmp/p12-$f.wav --mono >/dev/null; done
echo "== pass 12 score, tol 0.2 s"; node diff.mjs /tmp/p12-song.wav /tmp/p12-ctrl.wav song.json 0.2
python3 -I -c "
import json;s=json.load(open('../tune-1206/song.json'));p=s['parts'][-1]
for e in p['events'][1:5]: e['midi']=round(e['midi'])
json.dump(s,open('/tmp/p12-codaeq.json','w'))"
node $R /tmp/p12-codaeq.json --out /tmp/p12-ce.wav --mono >/dev/null
echo "== coda cell, pass 11 score: pair against piano-cell-in-equal"; node coda.mjs /tmp/p12-t-song.wav /tmp/p12-ce.wav $T/song.json
echo "== song.wav"; sha256sum /tmp/p12-song.wav | cut -c1-64; rm -f /tmp/p12-*.wav /tmp/p12-codaeq.json
