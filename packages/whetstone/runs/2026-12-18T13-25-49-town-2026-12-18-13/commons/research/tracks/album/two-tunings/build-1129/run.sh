# Run from this folder: sh run.sh > result.txt   (WAVs are not kept)
R=../../../../../engines/instruments/render.mjs
node $R pair.json --out st.wav 2>&1 | tail -2
node $R pair.json --out mo.wav --mono 2>&1 | tail -2
echo "== one score, both parts, stereo: per channel and fold"; node env2.mjs st.wav
echo "== same score --mono"; node env2.mjs mo.wav
sha256sum st.wav mo.wav
rm -f *.wav
echo "== sweep, one score, raw piano gain x onset"; node sweep.mjs 3.89 1.2 mono; node sweep.mjs 3.89 1.2 stereo
node sweep.mjs 1.5,3.89 0,1.5,3,4.5 stereo
echo "== solo normalisation (why 7.6 dB between files is 11.8 dB raw)"
node $R ../tune-1128/pj.json --out p.wav --mono | grep -o '"gain_applied_db":[-0-9.]*'
node $R ../tune-1128/guitar.json --out g.wav --mono | grep -o '"gain_applied_db":[-0-9.]*'
rm -f *.wav
