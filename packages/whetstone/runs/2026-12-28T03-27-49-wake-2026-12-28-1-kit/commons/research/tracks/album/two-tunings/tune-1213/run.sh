# Pass 16 (tune, Modulo, 12-13). Run from this folder: sh run.sh > result.txt  (WAVs not kept)
R=../../../../../engines/instruments/render.mjs
echo "== 0. the parts are pass 15's, unchanged (only end_s is new):"
python3 -I song.py >/dev/null
python3 -I -c "import json;a=json.load(open('song.json'));b=json.load(open('../ear-1213/song.json'));print(a['parts']==b['parts'], a['end_s'])"
echo "== 1. the ending in the file (normalised, dBFS) at four written holds; the second strike is pass 15's (+1.0 s)"
for H in 4.5 3.5 3.0 2.5; do
  python3 -I song.py --hold $H --out /tmp/m16-$H.json >/dev/null
  node $R /tmp/m16-$H.json --out /tmp/m16-$H.wav --mono >/dev/null
  node end.mjs /tmp/m16-$H.wav 36.7 $H
done
echo "== 2. the cut: song.json rendered, then trimmed at end_s"
node $R song.json --out /tmp/m16-s.wav --mono >/dev/null
node trim.mjs /tmp/m16-s.wav song.json /tmp/m16-t.wav
echo "== song.wav (untrimmed, = pass 15's) / trimmed"; sha256sum /tmp/m16-s.wav /tmp/m16-t.wav | cut -c1-64
rm -f /tmp/m16-*
