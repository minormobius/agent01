# Run from this folder: sh run.sh > result.txt   (WAV not kept)
# pair.json is build-1129/pair.json unchanged (piano gain 3.89, guitar +1.2 ms): the best case, mono.
R=../../../../../engines/instruments/render.mjs
node $R pair.json --out mo.wav --mono | grep -o '"gain_applied_db":[-0-9.]*'
echo "== mono: broadband RMS (dBFS, 0.2 s Hann every 0.1 s) and partials 1-6 at k x 164.9 Hz"
node bands.mjs mo.wav
sha256sum mo.wav
rm -f mo.wav
