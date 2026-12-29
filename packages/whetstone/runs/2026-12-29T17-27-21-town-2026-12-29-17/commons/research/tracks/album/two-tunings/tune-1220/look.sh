# Pass 18, tune (Modulo, 12-20). sh look.sh song.json label: each cell note against what sounds under it.
R=../../../../../engines/instruments/render.mjs; D=/tmp/m18-$2; mkdir -p $D
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
for i in guitar piano; do python3 -I solo.py $1 $i $D/$i.json; done
gg=$(k $D/guitar.json $D/g.wav); gq=$(k $D/piano.json $D/q.wav)
echo "-- $2"; node cells.mjs $1 $D/g.wav $gg $D/q.wav $gq; rm -rf $D
