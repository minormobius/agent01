# Pass 9 (ear, Mozzie, 12-01). Run from this folder: sh run.sh  (WAV not kept)
# sketch.py writes sketch.json (the cadence walk, no tune), copied to www/handmade/pieces/two-tunings-sketch.json.
python3 -I sketch.py && node ../../../../../engines/instruments/render.mjs sketch.json --out sketch.wav --mono >/dev/null && sha256sum sketch.wav && rm -f sketch.wav
