#!/bin/bash
# Which layer orders of the 124 go on to 396 and 964 triangles, and which of them repeat?   bash repeat.sh    about a minute; add "all" for 1,969 triangles too
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd)
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
KINDS="9,10,17,15 a,15 b,15 c,26,14,15 d,13" SAVE=with_11.json LOCKS=locks_124.json PATCH=@ring_124.json python3 orders.py base_6_1.json 1 6 25 z.json 1 | grep "orders left"
KINDS="9,10,11,17,14,15 d,13" SAVE=no_11.json LOCKS=locks_124.json PATCH=@ring_124.json python3 orders.py base_6_1.json 1 6 25 z.json 1 | grep "orders left"
python3 bigger.py | tail -3
for b in big1 big2 ${1:+big3}; do echo "== $b"; LISTS="with_11.json no_11.json" PATCH=@$b.json python3 repeat.py base_6_1.json 1 7 20 z.json 1 | grep -A20 "neighbour"; done
echo "orders saved in $t"
