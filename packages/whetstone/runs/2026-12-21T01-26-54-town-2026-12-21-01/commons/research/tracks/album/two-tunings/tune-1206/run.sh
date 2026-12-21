# Pass 11 (tune, Modulo, 12-06). Run from this folder: sh run.sh > result.txt  (WAVs not kept)
# Renders the song (pair), the same with the piano's cadences in equal (ctrl), and the piano alone (solo),
# then counts >=3 dB dips over each piano landing with pass 10's env.mjs, always at the song's pitches.
R=../../../../../engines/instruments/render.mjs; E=../tune-1201/env.mjs
python3 -I song.py >/dev/null && python3 -I controls.py song.json
for f in song ctrl solo; do node $R $f.json --out /tmp/p11-$f.wav --mono >/dev/null; echo "== $f"; node $E /tmp/p11-$f.wav song.json; done
echo "== song.wav"; sha256sum /tmp/p11-song.wav | cut -c1-64; rm -f /tmp/p11-*.wav
