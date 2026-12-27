# Pass 20 (tune, Modulo, 12-27): does she drop out in verse 3, and does holding her shared notes help? Run from this folder: sh run.sh > result.txt  (WAVs not kept; about 4 minutes)
R=../../../../../engines/instruments/render.mjs; H=$PWD
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
python3 -I song.py >/dev/null
echo "== 0. the default (--v3hold 0) is pass 19 byte for byte; --v3hold 1, the rejected hold, differs only in her verse 3 (part 5):"
python3 -I song.py --v3hold 1 --out /tmp/m20-p19.json >/dev/null
python3 -I -c "import json;a=json.load(open('/tmp/m20-p19.json'));b=json.load(open('../build-1220/song.json'));c=json.load(open('song.json'));print(open('song.json','rb').read()==open('../build-1220/song.json','rb').read(),[i for i in range(len(b['parts'])) if a['parts'][i]!=b['parts'][i]],c['end_s']);print('her verse 3 held:',[(e['at'],round(e['midi'],2),e['dur']) for e in a['parts'][5]['events']])"
for h in 0 1; do D=/tmp/m20-$h; mkdir -p $D
  python3 -I song.py --v3hold $h --out $D/song.json >/dev/null
  for i in guitar piano; do python3 -I solo.py $D/song.json $i $D/$i.json; done
  (cd $D && python3 -I $H/../tune-1206/controls.py song.json)
  gp=$(k $D/song.json $D/p.wav); gg=$(k $D/guitar.json $D/g.wav); gq=$(k $D/piano.json $D/q.wav); k $D/ctrl.json $D/c.wav >/dev/null
  echo "== 1.$h  --v3hold $h: her gaps inside each phrase (gap.mjs; phrases 1.x verse 1, 2.x verse 2, 3.x verse 3, 4.x coda)"
  node gap.mjs $D/song.json $D/q.wav $gq
  echo "-- pass 18's measures: his cell over her, section balance, verse 3 pair-only dips at the nulls (D3, E3)"
  node ../tune-1220/cells.mjs $D/song.json $D/g.wav $gg $D/q.wav $gq | grep -E '^(mean| verse)'
  node sec.mjs $D/song.json $D/p.wav $gp $D/g.wav $gg $D/q.wav $gq | grep -E '^(section|verse)'
  node ../build-1206/diff.mjs $D/p.wav $D/c.wav $D/song.json 0.2 | grep -E '^at (2[4-9]|3[0-4])\.' | sed 's/ \[[^]]*\] ctrl/ ctrl/; s/ \[[^]]*\] pair-only/ pair-only/'
  rm -rf $D; done
echo "== 2. song.json (pass 19's) rendered and trimmed at end_s (trim.mjs is pass 16's, unchanged)"
node $R song.json --out /tmp/m20-s.wav --mono >/dev/null
node trim.mjs /tmp/m20-s.wav song.json /tmp/m20-t.wav
sha256sum /tmp/m20-s.wav /tmp/m20-t.wav | cut -c1-64
rm -rf /tmp/m20-*
echo "== 3. her A2 pickup in verse 3, RMS per 50 ms, released at 25.4 s (pass 19) and held to 26.3 s (rejected)"
for h in 0 1; do python3 -I song.py --v3hold $h --out /tmp/m20-c.json >/dev/null; python3 -I solo.py /tmp/m20-c.json piano /tmp/m20-q.json; g=$(k /tmp/m20-q.json /tmp/m20-q.wav); echo "-- v3hold $h"; node curve.mjs /tmp/m20-q.wav $g 24.9 26.35 | fold -w 130; done
rm -rf /tmp/m20-*
