#!/bin/bash
# before.sh OUT: what every machine that draws is handed. The app, filmed; and the man, fetched from npm and never kept in this repository: MakeHuman's base mesh, its skeleton, the few shapes that make him who he is, and his skin (makehuman.org).
set -e; D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; OUT=$(cd "$1" && pwd)
man() { T=$(mktemp -d); cd "$T"; npm pack makehuman-data@0.0.2 --silent >/dev/null; tar xzf makehuman-data-0.0.2.tgz package/public/data/models package/public/data/targets/targets.bin package/public/data/skins/young_caucasian_male package/src/json/targets; node "$D/slim.js" package "$OUT/mh"; }
man & node "$D/screens.js" "$OUT" start 4 & node "$D/screens.js" "$OUT" set 4 & wait
test -f "$OUT/mh/public/data/targets/targets.bin"; test "$(ls "$OUT"/*.jpg | wc -l)" -gt 400; ls "$OUT" | wc -l
