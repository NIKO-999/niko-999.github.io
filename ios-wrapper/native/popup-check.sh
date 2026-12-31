#!/bin/bash
# Apple's sign-in box and Apple's Allow box, seen coming up on a simulated iPhone: bash ios-wrapper/native/popup-check.sh <out folder>. Needs a Mac with Xcode. The app is the real one, with a made-up ID; no signing, no upload.
set -eo pipefail
OUT="$1"; mkdir -p "$OUT"; cd "$(dirname "$0")/.."; NEWEST="$PWD/native/newest-iphone.py"; ID=solva.popups
sed -i '' "s/com.yourname.lift/$ID/" capacitor.config.json
npm install --silent; npm install --silent ./capacitor-widget-bridge
sh build-www.sh
# in this copy alone Rate us asks for Apple's star box, not for the App Store, which a simulated iPhone does not have
grep -q "askRate({ page: true })" www/lift/index.html; sed -i '' "s/askRate({ page: true })/askRate({})/" www/lift/index.html
npx cap add ios; npx cap sync ios
grep -q LiftWidgetsPlugin ios/App/App/capacitor.config.json
gem list xcodeproj -i >/dev/null 2>&1 || sudo gem install xcodeproj --no-document
ruby native/popup-check.rb
P=ios/App/App/Info.plist
# the version the next build has: an old one is met by the app's own Update card and nothing else
V=$(grep -m1 MARKETING_VERSION: ../.github/workflows/ios-widgets.yml | tr -dc '0-9.'); [ -n "$V" ]
/usr/libexec/PlistBuddy -c "Add :LiftApple bool true" "$P"; /usr/libexec/PlistBuddy -c "Add :LiftCaps bool true" "$P"
# Apple's Health sheet, with the very words the build has: without them an app that asks is closed on the spot
for K in NSHealthShareUsageDescription NSHealthUpdateUsageDescription; do W=$(sed -n "s/.*Add :$K string \(.*\)\" ios.*/\1/p" ../.github/workflows/ios-widgets.yml); [ -n "$W" ]; /usr/libexec/PlistBuddy -c "Add :$K string $W" "$P"; done
/usr/libexec/PlistBuddy -c "Add :UIUserInterfaceStyle string Dark" "$P"
D=$(xcrun simctl list devices available -j | python3 "$NEWEST"); [ -n "$D" ]
xcrun simctl boot "$D" || true; xcrun simctl bootstatus "$D" -b >/dev/null
cd ios/App; DD="$(mktemp -d)"
xcodebuild build-for-testing -workspace App.xcworkspace -scheme PopUps -configuration Debug -destination "id=$D" -derivedDataPath "$DD" CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO MARKETING_VERSION="$V" CURRENT_PROJECT_VERSION=1 > "$DD/build.log" 2>&1 || { grep -E "error:|BUILD" "$DD/build.log" | head -40; tail -30 "$DD/build.log"; exit 1; }
echo "--- what the app is allowed"; codesign -d --entitlements :- "$DD"/Build/Products/Debug-iphonesimulator/App.app 2>&1 | head -20 || true
BAD=0
for T in test1Apple test4Health test5HealthNo test2Allow test3Refused test6Rate; do
  # and the iPhone's safe emptied: deleting the app no longer makes it a new phone (safePut), and every one of these starts as one
  xcrun simctl uninstall "$D" $ID || true; xcrun simctl keychain "$D" reset || true
  TEST_RUNNER_SHOTS="$OUT" xcodebuild test-without-building -workspace App.xcworkspace -scheme PopUps -destination "id=$D" -derivedDataPath "$DD" -only-testing:PopUps/PopUps/$T > "$DD/$T.log" 2>&1 || BAD=1
  echo "=== $T"; grep -E "error:|passed|failed|APPLE ALERT|ALLOW BOX|SECOND PRESS|HEALTH|RATE|label:" "$DD/$T.log" | sort -u | head -40 || true
  case $T in *Health*) xcrun simctl spawn "$D" log show --last 6m --style compact --predicate 'eventMessage CONTAINS "SolvaHealth" OR ((subsystem == "com.apple.HealthKit" OR process == "healthd") AND messageType == error)' 2>/dev/null | grep -v "^Timestamp" | cut -c1-420 | tail -30 || true;; esac
done
ls "$OUT"; exit $BAD
