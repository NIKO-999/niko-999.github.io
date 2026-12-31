#!/bin/bash
# before.sh OUT: what every machine that draws is handed: the app, filmed, nine short pieces of it
set -e; D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; for o in train,week,ring steps,lift log ring5,live; do (ONLY=$o DPR=4 node "$D/screens.js" "$1" || ONLY=$o DPR=4 node "$D/screens.js" "$1") & done; wait
for w in train/0059 week/0000 ring/0000 log/0043 lift/0014 steps/0069 ring5/0074 live/0059 join/0044; do test -f "$1/$w.jpg" || { echo "no $w"; exit 1; }; done; find "$1" -name '*.jpg' | wc -l
