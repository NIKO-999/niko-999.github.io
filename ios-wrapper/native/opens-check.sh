#!/bin/bash
# Does the app open? The very project the TestFlight build makes (widgets, Watch app, icons and all), with a made-up ID, put on a simulated iPhone: opened from cold, opened by a link from cold, and come back to. No signing, no upload.
# bash ios-wrapper/native/opens-check.sh solva|food <out folder>. Needs a Mac with Xcode. An app that starts the way iOS no longer allows builds, uploads and then closes the moment it is opened, so this is the only thing that says so before a phone does.
set -eo pipefail
WHO="$1"; OUT="$2"; mkdir -p "$OUT"; cd "$(dirname "$0")/../.."; NEWEST="$PWD/ios-wrapper/native/newest-iphone.py"; LIT="$PWD/ios-wrapper/native/opens-lit.py"
case $WHO in
  solva) DIR=ios-wrapper; OLD=com.yourname.lift; PLUG=./capacitor-widget-bridge; YML=ios-widgets.yml; LINK=solvaworkout;;
  food) DIR=fuel2-ios; OLD=com.yourname.fuel2; PLUG=./capacitor-fuel-widgets; YML=fuel2-testflight.yml; LINK=fuel2;;
  *) echo "solva or food"; exit 1;;
esac
ID=solva.opens.$WHO; V=$(grep -m1 "MARKETING_VERSION:" .github/workflows/$YML | tr -dc '0-9.'); [ -n "$V" ]
xcodebuild -version; echo "iOS SDK $(xcrun --sdk iphonesimulator --show-sdk-version)"
cd $DIR; sed -i '' "s/$OLD/$ID/" capacitor.config.json
npm install --silent; npm install --silent $PLUG
sh build-www.sh
# TELL=1: the page says on the screen what it is doing, for when the app is running and there is nothing to see
if [ -n "$TELL" ]; then python3 ../ios-wrapper/native/opens-tell.py www; fi
npx cap add ios
npx @capacitor/assets generate --ios --iconBackgroundColor '#000000' --splashBackgroundColor '#000000' >/dev/null || true
npx cap sync ios
gem list xcodeproj -i >/dev/null 2>&1 || sudo gem install xcodeproj --no-document
BUNDLE_ID=$ID TEAM_ID=0000000000 BUILD_NUMBER=99999 MARKETING_VERSION=$V ruby native/add-widgets.rb
P=ios/App/App/Info.plist
# OLD_START=1: the way both apps started up before, to hold the new way against (the old tools only)
if [ -n "$OLD_START" ]; then /usr/libexec/PlistBuddy -c "Delete :UIApplicationSceneManifest" "$P"; fi
/usr/libexec/PlistBuddy -c "Add :UIUserInterfaceStyle string Dark" -c "Add :CFBundleURLTypes array" -c "Add :CFBundleURLTypes:0 dict" -c "Add :CFBundleURLTypes:0:CFBundleURLName string $LINK" -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes array" -c "Add :CFBundleURLTypes:0:CFBundleURLSchemes:0 string $LINK" "$P"
# IOS=26: an iPhone that has not been updated. A Mac with only the newest one fetches that system first
if [ -n "$IOS" ] && ! xcrun simctl list runtimes | grep -q "iOS $IOS\."; then
  for v in $IOS.5 $IOS.4 $IOS.3 $IOS.2; do echo "fetching iOS $v"; sudo xcodebuild -downloadPlatform iOS -buildVersion $v -quiet && break; done
  # just after a system is put on, the part of the Mac that answers this can go away for a moment, so it is asked again
  for i in $(seq 1 60); do R=$(xcrun simctl list runtimes 2>/dev/null | grep "iOS $IOS\." | grep -v unavailable | tail -1 | grep -o "com.apple.CoreSimulator.SimRuntime[^ ]*" || true); [ -n "$R" ] && break; sleep 10; done
  [ -n "$R" ] || { xcrun simctl list runtimes; echo "no iOS $IOS to be had"; exit 1; }
  for i in 1 2 3 4 5; do xcrun simctl create "iPhone 16 Pro" com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro "$R" && break; sleep 15; done
fi
D=$(xcrun simctl list devices available -j | python3 "$NEWEST"); [ -n "$D" ]
# iPhone asks "Open in Solva?" the first time a link is used, and nobody is here to press it: the answer is written down before the phone is switched on
xcrun simctl shutdown "$D" 2>/dev/null || true
Y="$HOME/Library/Developer/CoreSimulator/Devices/$D/data/Library/Preferences"; mkdir -p "$Y"; /usr/libexec/PlistBuddy -c "Add :com.apple.CoreSimulator.CoreSimulatorBridge-->$LINK string $ID" "$Y/com.apple.launchservices.schemeapproval.plist" || true
xcrun simctl boot "$D" || true; xcrun simctl bootstatus "$D" -b >/dev/null
cd ios/App; DD="$(mktemp -d)"
if [ -n "$TRY_SCENE" ]; then cp "$TRY_SCENE" App/SceneDelegate.swift; fi
# the version goes in here, as the TestFlight build does it: without it the app says 1.0, and Solva shows nothing but its Update screen
# a system fetched a minute ago is one Xcode has not heard of yet ("Unable to find a device matching"), so for that phone the app is made for any simulated iPhone and put on it below
FOR=(-destination "id=$D"); if [ -n "$IOS" ]; then FOR=(-destination "generic/platform=iOS Simulator" ARCHS=arm64); fi
build() { xcodebuild build -workspace App.xcworkspace -scheme App -configuration Release "${FOR[@]}" -derivedDataPath "$DD" CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual CODE_SIGNING_REQUIRED=NO DEVELOPMENT_TEAM= PROVISIONING_PROFILE_SPECIFIER= MARKETING_VERSION=$V CURRENT_PROJECT_VERSION=99999 > "$DD/build.log" 2>&1 || { grep -E "error:|BUILD" "$DD/build.log" | sort -u | head -40; tail -40 "$DD/build.log"; exit 1; }; }
build
echo "--- what Xcode would rather we changed"; grep -E "warning:" "$DD/build.log" | grep -v "/Pods/\|node_modules" | sed 's/.*warning:/warning:/' | sort | uniq -c | sort -rn | head -20 || true
A=$(ls -d "$DD"/Build/Products/Release-iphonesimulator/App.app); /usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" -c "Print :DTSDKName" -c "Print :MinimumOSVersion" -c "Print :UIApplicationSceneManifest" "$A/Info.plist" || true
# twice, just after the older system was fetched, the Mac's own simulator service fell over here ("Connection interrupted"). It comes back by itself, so the phone is switched on again and the app is put on it again
for i in 1 2 3 4 5 6; do xcrun simctl install "$D" "$A" && break; [ $i = 6 ] && { echo "the app could not be put on it"; exit 1; }; echo "the simulator went away, and is asked again ($i)"; sleep 25; xcrun simctl boot "$D" 2>/dev/null || true; xcrun simctl bootstatus "$D" -b >/dev/null 2>&1 || true; done
if [ -n "$TRY_RUN" ]; then . "$TRY_RUN"; exit 0; fi
BAD=0
# running is not enough: opened by a link it once ran with nothing on the screen but black. So the picture is read as well, below the clock
up() {
  # SLOW=6: a Mac that takes minutes over what takes this one seconds. It is looked at again until something is on the screen, that many times as long
  sleep "$2"; for i in $(seq 1 $((4 * (${SLOW:-1} - 1) + 1))); do xcrun simctl io "$D" screenshot "$OUT/$WHO-$1.png" >/dev/null 2>&1; sips -Z 400 -s format bmp "$OUT/$WHO-$1.png" --out "$DD/s.bmp" >/dev/null 2>&1; python3 "$LIT" "$DD/s.bmp" >/dev/null 2>&1 && break; [ $i -gt 1 ] && echo "$1: not yet ($i)"; [ ${SLOW:-1} = 1 ] || sleep "$2"; done; L=$(xcrun simctl spawn "$D" launchctl list)
  case "$L" in *"UIKitApplication:$ID"*) ;; *) echo "✗ $1: it closed"; BAD=1; return;; esac
  sips -Z 400 -s format bmp "$OUT/$WHO-$1.png" --out "$DD/s.bmp" >/dev/null
  if python3 "$LIT" "$DD/s.bmp"; then echo "✓ $1: open"; else echo "✗ $1: running, and nothing on the screen"; BAD=1; fi
}
# the Mac's own simulator service falls over now and then ("server died", "Connection interrupted"), and that is not the app: the phone is switched on again and asked again. Closing an app that is not open is no fault either
sim() { local i; for i in 1 2 3 4; do xcrun simctl "$@" && return 0; [ "$1" = terminate ] && ! xcrun simctl spawn "$D" launchctl list 2>/dev/null | grep -q "UIKitApplication:$ID" && return 0; echo "the simulator went away, and is asked again: $1 ($i)"; sleep 20; xcrun simctl boot "$D" 2>/dev/null || true; xcrun simctl bootstatus "$D" -b >/dev/null 2>&1 || true; done; return 1; }
sim launch "$D" $ID; up 1-cold 14
sim launch "$D" com.apple.Preferences >/dev/null; sleep 4
sim launch "$D" $ID >/dev/null; up 2-come-back 5
sim terminate "$D" $ID || true; sleep 2
sim openurl "$D" "$LINK://hello"; up 3-link-cold 14
sim openurl "$D" "$LINK://again"; up 4-link-warm 8
sim terminate "$D" $ID || true; sleep 2
sim launch "$D" $ID; up 5-cold-again 14
sim terminate "$D" $ID || true; sleep 2
sim openurl "$D" "$LINK://hello"; up 6-link-cold-again 20
xcrun simctl spawn "$D" log show --last 4m --style compact --predicate 'process == "App" AND (eventMessage CONTAINS "life cycle" OR messageType == fault)' 2>/dev/null | cut -c1-300 | head -30 || true
ls -t ~/Library/Logs/DiagnosticReports 2>/dev/null | grep "^App" | head -3 | while read -r c; do echo "CRASH $c"; head -c 6000 ~/Library/Logs/DiagnosticReports/"$c"; done || true
exit $BAD
