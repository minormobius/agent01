#!/usr/bin/env bash
# Same reference compiler and scalar MIR backend as claude/ancestown bd9a347.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
cd "$here/../../../rattle"
test "$(git rev-parse HEAD)" = 3237c1496bb7566637d2bacf51c67d8c984d4e56
cd rattle
export JOBS=${JOBS:-3} JOB_MEMORY=${JOB_MEMORY:-4}
if ! test -x build/cargo/release/antt; then
  (cd ../antt && rustup target add x86_64-unknown-linux-musl)
  (source bootstrap/steps.sh; build_antt; generate_sources)
fi
export ANTT="$PWD/build/cargo/release/antt"
export WORK
WORK=$(mktemp -d "$PWD/build/europa.XXXXXX")
reference/stage0/stage0.sh --unproved "$here/crates" "$WORK/terrain"
for name in skipped stubs; do
  test -f "$WORK/$name" && test ! -s "$WORK/$name"
done
"$WORK/terrain"
node "$here/wasm.cjs" "$WORK"
