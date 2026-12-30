# Pass 21 (build, Morphyx, 12-27): is the piano's release a string or a sample, and does any of her strings
# ring into his notes off pitch? Run from this folder: sh run.sh > result.txt  (WAVs not kept; about 2 minutes)
R=../../../../../engines/instruments/render.mjs
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
B=../build-1220   # pass 19's score, used as it is: this pass changes no score, so it keeps no copy
echo "== 0. the score measured is pass 19's (build-1220), unchanged"
node probe.mjs $R
for v in shared just; do python3 -I $B/song.py --v3cell $v --out /tmp/m21-$v.json >/dev/null
  for i in guitar piano; do python3 -I $B/solo.py /tmp/m21-$v.json $i /tmp/m21-$v-$i.json; done
  gg=$(k /tmp/m21-$v-guitar.json /tmp/m21-$v-g.wav); gq=$(k /tmp/m21-$v-piano.json /tmp/m21-$v-q.wav)
  echo; echo "== 6.$v  --v3cell $v: her cell notes, his note of the same name under them (ring.mjs; verdict on partials 1, 2)"
  node ring.mjs /tmp/m21-$v.json /tmp/m21-$v-g.wav $gg /tmp/m21-$v-q.wav $gq
  echo "-- his cell notes, her strings near his pitch under them (back.mjs; partials 1 and 2)"
  node back.mjs /tmp/m21-$v.json /tmp/m21-$v-g.wav $gg /tmp/m21-$v-q.wav $gq
done
rm -rf /tmp/m21-*
