#!/bin/bash
# The star box as somebody meets it, filmed on a simulated iPhone with Solva's own icon: bash ios-wrapper/native/rate-film.sh <out folder>. Needs a Mac with Xcode. No signing, no upload; what it changes is changed in this copy alone.
set -eo pipefail
OUT="$1"; mkdir -p "$OUT"; cd "$(dirname "$0")/.."; ID=solva.popups
sed -i '' "s/com.yourname.lift/$ID/" capacitor.config.json
npm install --silent; npm install --silent ./capacitor-widget-bridge
sh build-www.sh
python3 - <<'P'
p = 'www/lift/index.html'; t = open(p).read()
for a, b in [('function lfRtDue() {', open('native/rate-film.js').read() + 'function lfRtDue() {'), ('LF_WGT.askRate({ page: true })', 'window.__film()')]:
    assert t.count(a) == 1, a
    t = t.replace(a, b)
open(p, 'w').write(t)
P
npx cap add ios
npx @capacitor/assets generate --ios --iconBackgroundColor '#0b0b0d' --splashBackgroundColor '#000000'
npx cap sync ios
gem list xcodeproj -i >/dev/null 2>&1 || sudo gem install xcodeproj --no-document
cat native/rate-film.swift >> native/PopUps/PopUps.swift; ruby native/popup-check.rb
P=ios/App/App/Info.plist; V=$(grep -m1 MARKETING_VERSION: ../.github/workflows/ios-widgets.yml | tr -dc '0-9.'); [ -n "$V" ]
/usr/libexec/PlistBuddy -c "Add :LiftApple bool true" "$P"; /usr/libexec/PlistBuddy -c "Add :UIUserInterfaceStyle string Dark" "$P"
D=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];l=[(k,x['udid'],x['name']) for k in sorted(d,key=lambda k:[int(n) for n in k.split('iOS-')[-1].split('-')] if 'iOS-' in k else [0]) if 'iOS-' in k for x in d[k] if x['name'].startswith('iPhone') and 'Pro' in x['name'] and 'Max' not in x['name']];print(l[-1][1]);print(l[-1],file=sys.stderr)")
xcrun simctl boot "$D" || true; xcrun simctl bootstatus "$D" -b >/dev/null
xcrun simctl status_bar "$D" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 --cellularBars 4 || true
cd ios/App; DD="$(mktemp -d)"
xcodebuild build-for-testing -workspace App.xcworkspace -scheme PopUps -configuration Debug -destination "id=$D" -derivedDataPath "$DD" CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO MARKETING_VERSION="$V" CURRENT_PROJECT_VERSION=1 > "$DD/build.log" 2>&1 || { grep -E "error:|BUILD" "$DD/build.log" | head -40; tail -30 "$DD/build.log"; exit 1; }
xcrun simctl io "$D" recordVideo --codec h264 --force "$DD/all.mov" > "$DD/rec.log" 2>&1 & R=$!
for _ in $(seq 60); do grep -q "Recording started" "$DD/rec.log" && break; sleep .5; done; T0=$(python3 -c "import time;print(time.time())")
BAD=0; TEST_RUNNER_SHOTS="$OUT" xcodebuild test-without-building -workspace App.xcworkspace -scheme PopUps -destination "id=$D" -derivedDataPath "$DD" -only-testing:PopUps/PopUps/test7Film > "$DD/t.log" 2>&1 || BAD=1
kill -INT $R; wait $R || true
grep -E "error:|passed|failed|RATE BOX|SECOND PRESS|^FILM|THE BUTTONS|label:" "$DD/t.log" | cut -c1-220 | awk '!s[$0]++' | head -120 || true
ls -la "$DD/all.mov"
for N in nice shelf; do
  A=$(sed -n "s/^FILM $N from \([0-9.]*\).*/\1/p" "$DD/t.log" | head -1); B=$(sed -n "s/^FILM $N to \([0-9.]*\).*/\1/p" "$DD/t.log" | head -1)
  if [ -n "$A" ] && [ -n "$B" ]; then avconvert --source "$DD/all.mov" --output "$OUT/film-$N.mp4" --preset Preset1280x720 --start "$(python3 -c "print(round($A-$T0,2))")" --duration "$(python3 -c "print(round($B-$A,2))")" --replace || echo "no film of $N"; fi
done
ls -la "$OUT"; exit $BAD
