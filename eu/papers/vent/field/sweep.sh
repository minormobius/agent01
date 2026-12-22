#!/bin/bash
set -euo pipefail
for a in 'shared independent passive' 'bare sealed cool' 'short fastSeal still' 'noSpall slowSeal passiveIsolated';do
  p=()
  for k in $a; do node study.mjs "$k" & p+=($!); done
  for pid in "${p[@]}";do wait "$pid"; done
  echo "$a"
done
