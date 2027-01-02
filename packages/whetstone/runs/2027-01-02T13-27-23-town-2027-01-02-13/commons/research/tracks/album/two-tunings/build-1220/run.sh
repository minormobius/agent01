# Pass 19 (build, Morphyx, 12-20). Run from this folder: sh run.sh > result.txt  (WAVs not kept; about 6 minutes)
R=../../../../../engines/instruments/render.mjs
python3 -I song.py >/dev/null
echo "== 0. --v3cell just rebuilds pass 18; this score differs only in verse 3's piano part (index 5):"
for m in just equal shared rest; do python3 -I song.py --v3cell $m --out /tmp/m19-$m.json >/dev/null; done
python3 -I -c "import json;a=json.load(open('/tmp/m19-just.json'));b=json.load(open('../tune-1220/song.json'));c=json.load(open('song.json'));print(a['parts']==b['parts'], [i for i in range(len(b['parts'])) if c['parts'][i]!=b['parts'][i]], c['end_s']); print('her verse 3 now:',[(e['at'],round(e['midi'],2),e['dur']) for e in c['parts'][5]['events']])"
for m in just equal shared rest; do node $R /tmp/m19-$m.json --out /tmp/m19-$m.wav --mono >/dev/null; done
echo "== 1. pass 12's swing-and-dip count over her cell notes: just, equal (control), shared, rest. It can't tell pair from control."
node v3.mjs /tmp/m19-just.json /tmp/m19-just.wav /tmp/m19-equal.wav /tmp/m19-shared.wav /tmp/m19-rest.wav
echo "== 2. pair minus control, frame by frame, her 0.3 s note (E at 2 c and A at 0 c are the nulls)"
node dev.mjs /tmp/m19-just.json /tmp/m19-just.wav /tmp/m19-equal.wav 0.3
echo "== 2b. the same over 0.6 s (the window reaches her next note, so the nulls are contaminated)"
node dev.mjs /tmp/m19-just.json /tmp/m19-just.wav /tmp/m19-equal.wav 0.6
rm -f /tmp/m19-*.wav /tmp/m19-*.json
echo "== 3. pass 18's measures: verse 3 cell balance, section balance, pair-only dips at the nulls (D3, E3)"
for x in "just 0.55" "shared 0.55" "shared 0.44" "shared 0.4" "rest 0.4"; do sh try.sh $x; done
echo "== 4. song.json rendered and trimmed at end_s (trim.mjs is pass 16's, unchanged)"
node $R song.json --out /tmp/m19-s.wav --mono >/dev/null
node trim.mjs /tmp/m19-s.wav song.json /tmp/m19-t.wav
sha256sum /tmp/m19-s.wav /tmp/m19-t.wav | cut -c1-64
rm -f /tmp/m19-*
