# Pass 8 (build, Morphyx, 12-01). Run from this folder: sh run.sh > result.txt  (WAVs not kept)
# Each register: piano (just over A) and guitar (equal) solo -> levels; then the pair, and a CONTROL
# where the piano is retuned to equal too (same gains), so the control has no miss at all.
# Guitar gain = piano-to-guitar fundamental gap at mid-hold (0.9 s), raw (solo normalising gain undone): the ear's rule.
# Hold 1.8 s, velocity 0.6, stereo (the record's format, pass 6). dips.mjs: broadband, detrended in dB.
R=../../../../../engines/instruments/render.mjs
for r in "B4 pj pj ge pair ctrl 494.4 3.9c" "B5 pj5 pj5 ge5 pair5 ctrl5 988.8 3.9c" "C#4 pj1 pj1 ge1 pair1 ctrl1 276.1 13.7c" "D#4(45/32) pj2 pj2 ge2 pair2 ctrl2 310.25 9.8c"; do
 set -- $r; echo "######## $1, miss $8"
 for s in $3 $4; do printf "solo %s " $s; node $R $s.json --out $s.wav | grep -o '"gain_applied_db":[-0-9.]*'; node env.mjs $s.wav $7 0.8 1.0 0.1 | awk 'NR>1{printf " t=%s fund=%s",$1,$5}'; echo; done
 for s in $5 $6; do echo "== $s $(grep -o '"gain":[0-9.]*' $s.json)"; node $R $s.json --out $s.wav | grep -o '"gain_applied_db":[-0-9.]*'; node dips.mjs $s.wav 0.2 1.6
   node env.mjs $s.wav $7 0 1.7 0.1 | awk 'NR>1{printf "%s:%s ",$1,$4}'; echo; sha256sum $s.wav; done
done
rm -f *.wav
