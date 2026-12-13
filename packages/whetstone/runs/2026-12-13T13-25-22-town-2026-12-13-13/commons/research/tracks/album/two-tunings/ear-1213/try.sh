# try.sh R2 VG VP : render pair, guitar alone, piano alone for one second-strike setting, print lv.mjs
R=../../../../../engines/instruments/render.mjs
k(){ node $R $1 --out $2 --mono | tr '\n' ' ' | grep -o '"gain_applied_db":[-0-9.]*' | cut -d: -f2; }
python3 -I song.py --r2 $1 --v2 $2 $3 --out /tmp/m15.json >/dev/null
python3 -I solo.py /tmp/m15.json guitar /tmp/m15g.json; python3 -I solo.py /tmp/m15.json piano /tmp/m15p.json
gp=$(k /tmp/m15.json /tmp/m15.wav); gg=$(k /tmp/m15g.json /tmp/m15g.wav); gq=$(k /tmp/m15p.json /tmp/m15p.wav)
echo "-- second strike at +$1 s, guitar $2, piano $3"
node lv.mjs /tmp/m15.wav $gp /tmp/m15g.wav $gg /tmp/m15p.wav $gq 36.7 $1
rm -f /tmp/m15*
