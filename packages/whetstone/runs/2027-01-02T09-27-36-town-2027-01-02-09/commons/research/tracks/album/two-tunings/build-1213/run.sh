# Pass 14 (build, Morphyx, 12-13). Run from this folder: sh run.sh > result.txt  (WAVs not kept)
R=../../../../../engines/instruments/render.mjs
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
python3 -I song.py >/dev/null
echo "== 0. --single reproduces pass 13's score:"; python3 -I song.py --single --out /tmp/m14-s1.json >/dev/null
python3 -I -c "import json,sys;a=json.load(open('/tmp/m14-s1.json'));b=json.load(open('../ear-1206/song.json'));print(a['parts']==b['parts'])"
python3 -I song.py --single --miss 1.96 --out /tmp/m14-s1m.json >/dev/null
python3 -I song.py --miss 1.96 --out /tmp/m14-s2m.json >/dev/null; cp song.json /tmp/m14-s2.json
for v in s1 s1m s2 s2m; do eval g_$v=$(k /tmp/m14-$v.json /tmp/m14-$v.wav); done
echo "== 1. the meeting against verse 3's miss (her coda A 1.96 c sharp), one strike (pass 13) and two (this pass)"
node hold.mjs /tmp/m14-s1.wav $g_s1 /tmp/m14-s1m.wav $g_s1m "one strike"
node hold.mjs /tmp/m14-s2.wav $g_s2 /tmp/m14-s2m.wav $g_s2m "two strikes"
echo "== 2. the ladder, unchanged? pass 12's counter at 0.2 s"
node $R ctrl.json --out /tmp/m14-c.wav --mono >/dev/null
node ../build-1206/diff.mjs /tmp/m14-s2.wav /tmp/m14-c.wav song.json 0.2 | grep -v '^$' | grep -v '^at 38.70' | sed 's/ \[.*pair-only/ pair-only/'
echo "(the 38.70 rows, the second strike, are dropped: ctrl.json is pass 13's control and has no second strike to compare)"
echo "== song.wav"; sha256sum /tmp/m14-s2.wav | cut -c1-64
rm -f /tmp/m14-*
