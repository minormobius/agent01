#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
p=seven/lab/forever/screw/searches/07
git archive "898d12fcfb6f188b5d17921135894b06252714d5:$p" fourchain.py | tar -x -C "$tmp"
git archive "b636166983e33d5420f6f0c322e2583ccbab49c1:$p" inner.py | tar -x -C "$tmp"
git archive "74dc10e7a85525366844f3ef37e7fcc617b7591d:$p" shut.py | tar -x -C "$tmp"
git archive "9fb1fa093ac427ae18dfa066f5fd788ad8ed12d3:$p" nextstar.py | tar -x -C "$tmp"
git archive "657277fce6b890eb65de15618979cdbf0e07c5c6:$p" twostars.py | tar -x -C "$tmp"
cd "$tmp"
for file in fourchain inner shut nextstar twostars;do
    echo "Pinned $file"
    python3 -BS "$file.py"
done
for file in geometry local opening fan;do
    echo "Independent $file"
    python3 -B "$here/$file.py"
done
