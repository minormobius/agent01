#!/bin/sh
set -eu
cd "$(dirname "$0")"
(cd ../survey && python3 tables.py)
g++ -std=c++17 -O3 -ffp-contract=off -fopenmp -Wall -Wextra run.cpp -o run
g++ -std=c++17 -O3 -ffp-contract=off -fopenmp -Wall -Wextra assay.cpp -o assay
if [ "${1-}" = "--wasm" ]; then
 "${ZIG:-zig}" c++ descent.cpp -target wasm32-freestanding -fno-exceptions -fno-rtti -ffp-contract=off -fno-builtin -nostdlib -O3 -Wl,--no-entry -Wl,--export=settings -Wl,--export=reset -Wl,--export=advance -Wl,--export=tree -Wl,--export=reefs -Wl,--export=errors -Wl,--export=landings -Wl,--export=inlet -Wl,--export=readout -Wl,--export=surface -Wl,--export=owners -Wl,--export=begin -Wl,--export=seek -o ../../../public/vent/descent/descent.wasm
fi
