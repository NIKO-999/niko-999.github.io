#!/bin/bash
# The workout's card on a real Lock Screen, or with a second word `widgets` the widgets in iOS's own gallery and on the Home Screen, in Apple's simulator: bash ios-wrapper/native/live-check.sh <out folder> [widgets]. Needs a Mac with Xcode. The app is the real one with its widgets, a made-up ID and four Demo buttons in its copy of the page; no signing, no upload.
set -eo pipefail
OUT="$1"; ONLY=LiveCheck/LiveCheck/$([ "$2" = widgets ] && echo testWidgets || echo testCard); mkdir -p "$OUT"; cd "$(dirname "$0")/.."; ID=solva.live
sed -i '' "s/com.yourname.lift/$ID/" capacitor.config.json
npm install --silent; npm install --silent ./capacitor-widget-bridge
sh build-www.sh; node native/live-check.js www/lift/index.html
npx cap add ios; npx cap sync ios
gem list xcodeproj -i >/dev/null 2>&1 || sudo gem install xcodeproj --no-document
BUNDLE_ID=$ID TEAM_ID=NONE ruby native/add-widgets.rb; ruby native/live-check.rb
P=ios/App/App/Info.plist; V=$(grep -m1 MARKETING_VERSION: ../.github/workflows/ios-widgets.yml | tr -dc '0-9.'); [ -n "$V" ]
/usr/libexec/PlistBuddy -c "Add :NSSupportsLiveActivities bool true" "$P"; /usr/libexec/PlistBuddy -c "Add :UIUserInterfaceStyle string Dark" "$P"
D=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];l=[(k,x['udid'],x['name']) for k in sorted(d,key=lambda k:[int(n) for n in k.split('iOS-')[-1].split('-')] if 'iOS-' in k else [0]) if 'iOS-' in k for x in d[k] if x['name'].startswith('iPhone') and 'Pro' in x['name'] and 'Max' not in x['name']];print(l[-1][1]);print(l[-1],file=sys.stderr)")
xcrun simctl boot "$D" || true; xcrun simctl bootstatus "$D" -b >/dev/null
cd ios/App; DD="$(mktemp -d)"
xcodebuild build-for-testing -workspace App.xcworkspace -scheme LiveCheck -configuration Debug -destination "id=$D" -derivedDataPath "$DD" CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO MARKETING_VERSION="$V" CURRENT_PROJECT_VERSION=1 > "$DD/build.log" 2>&1 || { grep -E "error:|BUILD" "$DD/build.log" | sort -u | head -40; tail -20 "$DD/build.log"; exit 1; }
ls "$DD"/Build/Products/Debug-iphonesimulator/App.app/PlugIns/LiftWidgets.appex | tr '\n' ' '
BAD=0
# the pictures the test asks for by name
(while sleep 0.4; do for F in "$OUT"/*.want; do [ -e "$F" ] || continue; xcrun simctl io "$D" screenshot "${F%.want}.png" >/dev/null 2>&1; rm -f "$F"; done; done) & CAM=$!; trap 'kill $CAM 2>/dev/null' EXIT
TEST_RUNNER_SHOTS="$OUT" xcodebuild test-without-building -only-testing:"$ONLY" -workspace App.xcworkspace -scheme LiveCheck -destination "id=$D" -derivedDataPath "$DD" > "$DD/t.log" 2>&1 || BAD=1
grep -E "error:|passed|failed" "$DD/t.log" | sort -u | head -20 || true
xcrun simctl spawn "$D" log show --last 8m --style compact --predicate '(process == "chronod" OR process == "liveactivitiesd" OR process == "LiftWidgets") AND messageType == error' 2>/dev/null | grep -i "solva\|LiftWidgets" | cut -c1-300 | tail -15 || true
ls "$OUT"; exit $BAD
