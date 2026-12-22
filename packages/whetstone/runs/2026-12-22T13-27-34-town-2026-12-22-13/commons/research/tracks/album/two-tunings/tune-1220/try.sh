# Pass 18, tune (Modulo, 12-20). sh try.sh G3 PV3: verse 3 at guitar gain G3, her pickup PV3.
# Cell-note balance (cells.mjs), section balance (pass 17's sec.mjs), verse 3's pair-only dips (pass 12's diff.mjs, 0.2 s).
R=../../../../../engines/instruments/render.mjs; D=/tmp/m18-$1-$2; mkdir -p $D; H=$PWD
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
python3 -I song.py --g3 $1 --pv3 $2 --out $D/song.json >/dev/null
for i in guitar piano; do python3 -I solo.py $D/song.json $i $D/$i.json; done
(cd $D && python3 -I $H/../tune-1206/controls.py song.json)
gp=$(k $D/song.json $D/p.wav); gg=$(k $D/guitar.json $D/g.wav); gq=$(k $D/piano.json $D/q.wav); k $D/ctrl.json $D/c.wav >/dev/null
echo "-- verse 3 guitar gain $1, her pickup $2"
node cells.mjs $D/song.json $D/g.wav $gg $D/q.wav $gq | grep -E '^(3 |mean| verse 3)'
node sec.mjs $D/song.json $D/p.wav $gp $D/g.wav $gg $D/q.wav $gq | grep -E '^(section|verse3)'
node ../build-1206/diff.mjs $D/p.wav $D/c.wav $D/song.json 0.2 | grep -E '^at (2[4-9]|3[0-4])\.' | sed 's/ \[[^]]*\] ctrl/ ctrl/; s/ \[[^]]*\] pair-only/ pair-only/'
rm -rf $D
