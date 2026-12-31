# DELETED AND PUT BACK ON: does Solva come back as it was left? On a simulated iPhone, with the real app.
# Read in by opens-check.sh once the app is made and on the phone:  TRY_RUN="$PWD/ios-wrapper/native/safe-check.sh" bash ios-wrapper/native/opens-check.sh solva <out folder>
# 1 the app with forty workouts put in it, 2 deleted, 3 the untouched app put on, which has to find them in the iPhone's Keychain, 4 the rules about writing over that copy, asked of the plugin itself, 5 all of it deleted, and a new phone again.
# What is on the phone is read off the app's own copy (SolvaSpare), never off the picture alone.
S="$DD/seeded/App.app"; T="$DD/asked/App.app"; mkdir -p "$DD/seeded" "$DD/asked"; cp -R "$A" "$S"; cp -R "$A" "$T"
python3 "${TRY_RUN%.sh}.py" "$S" "$T"
for x in "$S" "$T"; do codesign -f -s - --preserve-metadata=identifier,entitlements,flags "$x"; done
again() { local i; for i in 1 2 3 4 5; do xcrun simctl "$@" && return 0; echo "asked again: $1 ($i)"; sleep 15; xcrun simctl boot "$D" 2>/dev/null || true; xcrun simctl bootstatus "$D" -b >/dev/null 2>&1 || true; done; return 1; }
# the app's own copy, once it holds what is asked for ($1), looked for until it does or $2 seconds have gone
kept() { local i c; for i in $(seq 1 $(($2 / 3))); do sleep 3; c=$(xcrun simctl get_app_container "$D" $ID data 2>/dev/null)/Library/Application\ Support/SolvaSpare/0.json; if [ -f "$c" ] && grep -q "$1" "$c"; then cp "$c" "$OUT/copy.json"; return 0; fi; done; return 1; }
fresh() { xcrun simctl terminate "$D" $ID 2>/dev/null || true; sleep 2; again uninstall "$D" $ID; sleep 3; if xcrun simctl get_app_container "$D" $ID data >/dev/null 2>&1; then echo "✗ it is still on the phone"; exit 1; fi; again install "$D" "$1"; again launch "$D" $ID; }
shot() { xcrun simctl io "$D" screenshot "$OUT/$1.png" >/dev/null 2>&1 || true; }
said() { xcrun simctl spawn "$D" log show --last 6m --style compact --predicate 'process == "App" AND eventMessage CONTAINS "Solva: the safe"' 2>/dev/null | tail -5 | cut -c1-200; }
OK=0
fresh "$S"; if kept '"n":40' 150; then echo "✓ forty workouts are on it, and it has its own copy"; else echo "✗ the forty workouts never got there"; shot 1-seeded; said; exit 1; fi; sleep 6; shot 1-seeded; said
fresh "$A"; for i in 1 2 3; do sleep 1.2; shot "2-back-$i"; done
if kept '"n":40' 150; then echo "✓ DELETED AND PUT BACK ON: all forty are there, and nothing was pressed"; else echo "✗ deleted and put back on, they are gone"; said; OK=1; fi; sleep 8; shot 3-back
fresh "$T"; if kept '"res"' 120; then python3 "${TRY_RUN%.sh}.py" "$OUT/copy.json" || OK=1; else echo "✗ the plugin never answered"; shot 4-asked; said; OK=1; fi
fresh "$A"; sleep 25; shot 5-new; if kept '"n":' 9; then echo "✗ something came back on a new phone"; OK=1; else echo "✓ with nothing of anybody's in it, it is a new phone again"; fi
exit $OK
