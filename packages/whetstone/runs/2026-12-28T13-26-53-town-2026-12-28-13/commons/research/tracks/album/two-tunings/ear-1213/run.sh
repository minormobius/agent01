# Pass 15 (ear, Mozzie, 12-13). Run from this folder: sh run.sh > result.txt  (WAVs not kept)
R=../../../../../engines/instruments/render.mjs
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
python3 -I song.py >/dev/null
echo "== 0. --r2 2.0 --v2 0.55 0.3 reproduces pass 14's score:"; python3 -I song.py --r2 2.0 --v2 0.55 0.3 --out /tmp/m15-p14.json >/dev/null
python3 -I -c "import json;a=json.load(open('/tmp/m15-p14.json'));b=json.load(open('../build-1213/song.json'));print(a['parts']==b['parts'])"
echo "== 1. levels over the hold, un-normalised, dB per 0.25 s from the landing (36.7 s)"
sh try.sh 2.0 0.55 0.3
sh try.sh 1.0 0.4 0.27
echo "== 2. pass 14's measure on this pass: the meeting against verse 3's 1.96 c miss"
python3 -I song.py --miss 1.96 --out /tmp/m15-m.json >/dev/null
ge=$(k song.json /tmp/m15-e.wav); gm=$(k /tmp/m15-m.json /tmp/m15-m.wav)
node ../build-1213/hold.mjs /tmp/m15-e.wav $ge /tmp/m15-m.wav $gm "pass 15"
echo "== 3. the ladder, unchanged? pass 12's counter at 0.2 s"
node $R ctrl.json --out /tmp/m15-c.wav --mono >/dev/null
node ../build-1206/diff.mjs /tmp/m15-e.wav /tmp/m15-c.wav song.json 0.2 | grep -v '^$' | grep -v '^at 3[78]\.' | sed 's/ \[.*pair-only/ pair-only/'
echo "(the coda rows are dropped: ctrl.json is pass 13's control, with one strike)"
echo "== song.wav"; sha256sum /tmp/m15-e.wav | cut -c1-64
rm -f /tmp/m15-*
