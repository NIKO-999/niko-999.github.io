#!/bin/bash
# before.sh OUT: what every machine that draws is handed: the app, filmed ticking one set
set -e; D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; DPR=4 node "$D/screens.js" "$1" 60; test "$(ls "$1"/*.jpg | wc -l)" = 60
