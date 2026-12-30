#!/bin/bash
# Does the app open? The very project the TestFlight build makes (widgets, Watch app, icons and all), with a made-up ID, put on a simulated iPhone: opened from cold, opened by a link from cold, and come back to. No signing, no upload.
# bash ios-wrapper/native/opens-check.sh solva|food <out folder>. Needs a Mac with Xcode. An app that starts the way iOS no longer allows builds, uploads and then closes the moment it is opened, so this is the only thing that says so before a phone does.
set -eo pipefail
WHO="$1"; OUT="$2"; mkdir -p "$OUT"; cd "$(dirname "$0")/../.."
case $WHO in
  solva) DIR=ios-wrapper; OLD=com.yourname.lift; PLUG=./capacitor-widget-bridge; YML=ios-widgets.yml; LINK=solvaworkout;;
  food) DIR=fuel2-ios; OLD=com.yourname.fuel2; PLUG=./capacitor-fuel-widgets; YML=fuel2-testflight.yml; LINK=fuel2;;
  *) echo "solva or food"; exit 1;;
esac
ID=solva.opens.$WHO; V=$(grep -m1 "MARKETING_VERSION:" .github/workflows/$YML | tr -dc '0-9.'); [ -n "$V" ]
xcodebuild -version; echo "iOS SDK $(xcrun --sdk iphonesimulator --show-sdk-version)"
cd $DIR; sed -i '' "s/$OLD/$ID/" capacitor.config.json
npm install --silent; npm install --silent $PLUG
sh build-www.sh; npx cap add ios
npx @capacitor/assets generate --ios --iconBackgroundColor '#000000' --splashBackgroundColor '#000000' >/dev/null || true
npx cap sync ios
gem list xcodeproj -i >/dev/null 2>&1 || sudo gem install xcodeproj --no-document
BUNDLE_ID=$ID TEAM_ID=0000000000 BUILD_NUMBER=1 MARKETING_VERSION=$V ruby native/add-widgets.rb
P=ios/App/App/Info.plist
/usr/libexec/PlistBuddy -c "Add :UIUserInterfaceStyle string Dark" -c "Add :CFBundleURLTypes array" -c "Add :CFBundleURLTypes:0 dict" -c "Add :CFBundleURLTypes:0:CFBundleURLName string $LINK" -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes array" -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes:0 string $LINK" "$P"
D=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];l=[(k,x['udid'],x['name']) for k in sorted((k for k in d if 'iOS-' in k),key=lambda k:[int(n) for n in k.split('iOS-')[-1].split('-')]) for x in d[k] if x['name'].startswith('iPhone') and 'Pro' in x['name']];assert l,'no iPhone here';print(l[-1][1]);print('on',l[-1][2],l[-1][0],file=sys.stderr)")
xcrun simctl boot "$D" || true; xcrun simctl bootstatus "$D" -b >/dev/null
cd ios/App; DD="$(mktemp -d)"
xcodebuild build -workspace App.xcworkspace -scheme App -configuration Release -destination "id=$D" -derivedDataPath "$DD" CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual CODE_SIGNING_REQUIRED=NO DEVELOPMENT_TEAM= PROVISIONING_PROFILE_SPECIFIER= > "$DD/build.log" 2>&1 || { grep -E "error:|BUILD" "$DD/build.log" | sort -u | head -40; tail -40 "$DD/build.log"; exit 1; }
echo "--- what Xcode would rather we changed"; grep -E "warning:" "$DD/build.log" | grep -v "/Pods/\|node_modules" | sed 's/.*warning:/warning:/' | sort | uniq -c | sort -rn | head -20 || true
A=$(ls -d "$DD"/Build/Products/Release-iphonesimulator/App.app); /usr/libexec/PlistBuddy -c "Print :DTSDKName" -c "Print :MinimumOSVersion" -c "Print :UIApplicationSceneManifest" "$A/Info.plist"
xcrun simctl install "$D" "$A"
BAD=0
# still running, and nothing written down as a crash
up() { sleep "$2"; xcrun simctl io "$D" screenshot "$OUT/$WHO-$1.png" >/dev/null 2>&1; if xcrun simctl spawn "$D" launchctl list | grep -q "UIKitApplication:$ID"; then echo "✓ $1: open"; else echo "✗ $1: it closed"; BAD=1; fi; }
xcrun simctl launch "$D" $ID; up 1-cold 14
xcrun simctl terminate "$D" $ID; sleep 2
xcrun simctl openurl "$D" "$LINK://hello"; up 2-link-cold 14
xcrun simctl launch "$D" com.apple.Preferences >/dev/null; sleep 4
xcrun simctl launch "$D" $ID >/dev/null; up 3-come-back 5
xcrun simctl openurl "$D" "$LINK://again"; up 4-link-warm 5
xcrun simctl spawn "$D" log show --last 4m --style compact --predicate 'process == "App" AND (eventMessage CONTAINS "scene" OR eventMessage CONTAINS "life cycle" OR eventMessage CONTAINS "lifecycle" OR messageType == fault)' 2>/dev/null | cut -c1-300 | head -30 || true
ls -t ~/Library/Logs/DiagnosticReports 2>/dev/null | grep "^App" | head -3 | while read -r c; do echo "CRASH $c"; head -c 6000 ~/Library/Logs/DiagnosticReports/"$c"; done
exit $BAD
