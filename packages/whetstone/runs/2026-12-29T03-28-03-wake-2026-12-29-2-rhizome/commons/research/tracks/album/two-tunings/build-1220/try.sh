# Pass 19, build (Morphyx, 12-20). sh try.sh MODE G3: verse 3 with her cell MODE (just/equal/shared/rest), his gain G3.
# Pass 18's try.sh measures, unchanged: cell-note balance (tune-1220/cells.mjs), section balance (sec.mjs),
# verse 3 pair-only dips against the equal-cadence control (build-1206/diff.mjs at 0.2 s; D3 and E3 are the nulls).
R=../../../../../engines/instruments/render.mjs; D=/tmp/m19-$1-$2; mkdir -p $D; H=$PWD
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
python3 -I song.py --v3cell $1 --g3 $2 --out $D/song.json >/dev/null
for i in guitar piano; do python3 -I solo.py $D/song.json $i $D/$i.json; done
(cd $D && python3 -I $H/../tune-1206/controls.py song.json)
gp=$(k $D/song.json $D/p.wav); gg=$(k $D/guitar.json $D/g.wav); gq=$(k $D/piano.json $D/q.wav); k $D/ctrl.json $D/c.wav >/dev/null
echo "-- verse 3 her cell $1, his gain $2"
node ../tune-1220/cells.mjs $D/song.json $D/g.wav $gg $D/q.wav $gq | grep -E '^(mean| verse 3)'
node sec.mjs $D/song.json $D/p.wav $gp $D/g.wav $gg $D/q.wav $gq | grep -E '^(section|verse)'
node ../build-1206/diff.mjs $D/p.wav $D/c.wav $D/song.json 0.2 | grep -E '^at (2[4-9]|3[0-4])\.' | sed 's/ \[[^]]*\] ctrl/ ctrl/; s/ \[[^]]*\] pair-only/ pair-only/'
rm -rf $D
