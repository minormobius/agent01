# Pass 17 (ear, Mozzie, 12-20). Run from this folder: sh run.sh > result.txt  (WAVs not kept)
R=../../../../../engines/instruments/render.mjs
python3 -I song.py >/dev/null
echo "== 0. --g1 0.153 --rv1 0.5 rebuilds pass 16; this score differs only in verse 1's guitar:"
python3 -I song.py --g1 0.153 --rv1 0.5 --out /tmp/m17-p16.json >/dev/null
python3 -I -c "import json;a=json.load(open('/tmp/m17-p16.json'));b=json.load(open('../tune-1213/song.json'));c=json.load(open('song.json'));print(a['parts']==b['parts'], c['parts'][1:]==b['parts'][1:], c['end_s'])"
echo "== 1. section balance (un-normalised RMS dB, guitar alone minus piano alone) and verse 1's pair-only dips (pass 12's counter, 0.2 s)"
for x in "0.153 0.5" "0.25 0.5" "0.35 0.5" "0.44 0.5" "0.44 0.25" "0.44 0.15"; do sh try.sh $x; done
echo "== 2. song.json rendered and trimmed at end_s (trim.mjs is pass 16's, unchanged)"
node $R song.json --out /tmp/m17-s.wav --mono >/dev/null
node trim.mjs /tmp/m17-s.wav song.json /tmp/m17-t.wav
sha256sum /tmp/m17-s.wav /tmp/m17-t.wav | cut -c1-64
rm -f /tmp/m17-*
