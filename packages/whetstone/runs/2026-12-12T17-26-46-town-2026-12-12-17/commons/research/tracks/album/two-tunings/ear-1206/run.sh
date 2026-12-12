# Pass 13 (ear, Mozzie, 12-06). Run from this folder: sh run.sh > result.txt  (WAVs not kept)
R=../../../../../engines/instruments/render.mjs; B=../build-1206
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
# 1. Her silence. Pass 12's coda against one where her pickup A is held under his cell (0.5 -> 1.7 s).
python3 -I variants.py $B/song.json
node $R $B/song.json --out /tmp/m13-song.wav --mono >/dev/null
for n in held pianocoda pianoheld; do node $R /tmp/m13-$n.json --out /tmp/m13-$n.wav --mono >/dev/null; done
echo "== 1. coda, pass 12 vs her A held: per 0.1 s RMS (normalised per file), 554 Hz envelope over his C#s"
node coda.mjs /tmp/m13-song.wav /tmp/m13-pianocoda.wav /tmp/m13-held.wav /tmp/m13-pianoheld.wav
# 2. Levels at the meeting, un-normalised, each instrument alone: pass 12, then this pass.
echo "== 2. un-normalised RMS dB: cell 35.5+1.2 | landing 36.7+0.5 | ring 37.2+1 | hold 36.7+4.5"
for tag in p12:$B/song.json p13:song.json; do t=${tag%%:*}; python3 -I level.py ${tag#*:} $t
  for i in g p; do g=$(k /tmp/m13-$t-$i.json /tmp/m13-$t-$i.wav); echo "$t $i: $(node lv.mjs /tmp/m13-$t-$i.wav $g 35.5 1.2 36.7 0.5 37.2 1 36.7 4.5)"; done; done
# 3. The ladder, unchanged? Pass 12's pair-minus-control counter at 0.2 s on this score.
for f in song ctrl; do node $R $f.json --out /tmp/m13-n-$f.wav --mono >/dev/null; done
echo "== 3. ladder on this score, tol 0.2 s"; node $B/diff.mjs /tmp/m13-n-song.wav /tmp/m13-n-ctrl.wav song.json 0.2 | grep -v '^$'
echo "== song.wav"; sha256sum /tmp/m13-n-song.wav | cut -c1-64
rm -f /tmp/m13-*
