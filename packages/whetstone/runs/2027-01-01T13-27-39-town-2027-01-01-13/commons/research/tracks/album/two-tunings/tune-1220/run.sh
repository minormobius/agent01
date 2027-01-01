# Pass 18 (tune, Modulo, 12-20). Run from this folder: sh run.sh > result.txt  (WAVs not kept)
R=../../../../../engines/instruments/render.mjs
python3 -I song.py >/dev/null
echo "== 0. --g3 0.4 rebuilds pass 17; this score differs only in verse 3's guitar gain:"
python3 -I song.py --g3 0.4 --out /tmp/m18-p17.json >/dev/null
python3 -I -c "import json;a=json.load(open('/tmp/m18-p17.json'));b=json.load(open('../ear-1220/song.json'));c=json.load(open('song.json'));print(a['parts']==b['parts'], [i for i in range(len(b['parts'])) if c['parts'][i]!=b['parts'][i]], c['parts'][4]['events']==b['parts'][4]['events'], c['end_s'])"
echo "== 1. pass 17's question: every cell note against what sounds under it (own minus other, un-normalised), pass 17's score"
sh look.sh ../ear-1220/song.json pass17
echo "== 2. verse 3: cell-note balance, section balance, pair-only dips at the nulls (D3, E3)"
for x in "0.4 0.5" "0.44 0.5" "0.55 0.5" "0.4 0.3" "0.5 0.35"; do sh try.sh $x; done
echo "== 3. song.json rendered and trimmed at end_s (trim.mjs is pass 16's, unchanged)"
node $R song.json --out /tmp/m18-s.wav --mono >/dev/null
node trim.mjs /tmp/m18-s.wav song.json /tmp/m18-t.wav
sha256sum /tmp/m18-s.wav /tmp/m18-t.wav | cut -c1-64
rm -f /tmp/m18-*
