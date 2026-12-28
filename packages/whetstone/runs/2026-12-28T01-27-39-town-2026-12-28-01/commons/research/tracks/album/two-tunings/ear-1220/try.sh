# Pass 17, ear (Mozzie, 12-20). sh try.sh G1: verse 1 at guitar gain G1. Section balance, then verse 1's pair-only dips.
R=../../../../../engines/instruments/render.mjs; D=/tmp/m17-$1; mkdir -p $D; H=$PWD
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
python3 -I song.py --g1 $1 --rv1 ${2:-0.5} --out $D/song.json >/dev/null
for i in guitar piano; do python3 -I solo.py $D/song.json $i $D/$i.json; done
(cd $D && python3 -I $H/../tune-1206/controls.py song.json)
gp=$(k $D/song.json $D/p.wav); gg=$(k $D/guitar.json $D/g.wav); gq=$(k $D/piano.json $D/q.wav); k $D/ctrl.json $D/c.wav >/dev/null
echo "-- verse 1 guitar gain $1, re-strike ${2:-0.5}"
node sec.mjs $D/song.json $D/p.wav $gp $D/g.wav $gg $D/q.wav $gq
node ../build-1206/diff.mjs $D/p.wav $D/c.wav $D/song.json 0.2 | grep -E '^at ([0-9]|1[0-2])\.' | sed 's/ \[[^]]*\] ctrl/ ctrl/; s/ \[[^]]*\] pair-only/ pair-only/'
rm -rf $D
