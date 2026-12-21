#!/usr/bin/env bash
# Build the Rattle reference toolchain, check the route model, compile to
# native Linux, then reuse the same compiler output for a browser module.
set -euo pipefail
project=$(cd "$(dirname "$0")/.." && pwd)
root=$(cd "$project/../../rattle" && pwd)
revision=3237c1496bb7566637d2bacf51c67d8c984d4e56
test "$(git -C "$root" rev-parse HEAD)" = "$revision" || {
  echo "This build expects anthropics/rattle at $revision" >&2; exit 1;
}
cd "$root/rattle"
export JOBS=${JOBS:-3} JOB_MEMORY=${JOB_MEMORY:-4}
if ! test -x build/cargo/release/antt; then
  (cd ../antt && rustup target add x86_64-unknown-linux-musl)
  (source bootstrap/steps.sh; build_antt; generate_sources)
fi
export ANTT="$PWD/build/cargo/release/antt"
out="$project/.rattle"
mkdir -p "$out"
export WORK

(cd "$project" && node rattle/maze.cjs)
(cd "$project/rattle/proof" && "$ANTT" check --no-cache src)
# The bootstrap path checks the backend theorem. It does not verify source
# contracts, so this explicit switch is mandatory in upstream stage0.sh.
compile_module(){
  local name=$1 crates=$2
  shift 2
  WORK=$(mktemp -d "$out/$name.XXXXXXXX")
  reference/stage0/stage0.sh --unproved "$project/rattle/$crates" "$WORK/$name"
  for report in skipped stubs; do
    test -f "$WORK/$report" && ! test -s "$WORK/$report" || {
      echo "Check the compiler report at $WORK/$report" >&2
      exit 1
    }
  done
  "$WORK/$name"
  printf 'Native smoke checks passed. Output in %s\n' "$WORK"
  node "$project/rattle/wasm.cjs" "$WORK" "$@"
}
if [[ ${1:-} != --song ]]; then compile_module heart crates; fi
compile_module song song-crates --song
cd "$project"
npm test
npm run build
