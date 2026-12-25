#!/bin/bash
# The Watch app in Apple's simulator, one picture a screen: sh ios-wrapper/native/watch-shots.sh <out folder>. Needs a Mac with Xcode.
set -e
OUT="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; APP="$(mktemp -d)/Solva.app"; ID=solva.watch.demo
mkdir -p "$OUT" "$APP"; cp "$HERE"/Solvas/*.ttf "$APP/"
SDK="$(xcrun --sdk watchsimulator --show-sdk-path)"
xcrun --sdk watchsimulator swiftc -O -swift-version 5 -parse-as-library -D WATCH_DEMO -sdk "$SDK" -target $(uname -m)-apple-watchos9.0-simulator \
  "$HERE"/LiftWatch/*.swift "$HERE"/Solvas/*.swift -o "$APP/Solva"
cat > "$APP/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>CFBundleIdentifier</key><string>$ID</string><key>CFBundleExecutable</key><string>Solva</string><key>CFBundleName</key><string>Solva</string>
<key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>1.0</string><key>CFBundleVersion</key><string>1</string><key>MinimumOSVersion</key><string>9.0</string>
<key>UIDeviceFamily</key><array><integer>4</integer></array><key>WKApplication</key><true/><key>WKWatchOnly</key><true/></dict></plist>
P
codesign --force --sign - "$APP"
shoot() { # device type, short name, then the screens
  local T="$1" N="$2"; shift 2
  local D; D=$(xcrun simctl create "solva-$N" "$T"); xcrun simctl boot "$D"; xcrun simctl bootstatus "$D" -b >/dev/null; xcrun simctl install "$D" "$APP"
  for L in $LOOKS; do for S in "$@"; do
    SIMCTL_CHILD_DEMO="${S%-long}" SIMCTL_CHILD_LOOK="$L" $( [ "$S" != "${S%-long}" ] && echo env SIMCTL_CHILD_LONG=1 ) xcrun simctl launch --terminate-running-process "$D" $ID >/dev/null
    sleep 7; xcrun simctl io "$D" screenshot "$OUT/$N-$L-$S.png" 2>/dev/null
  done; done
  xcrun simctl delete "$D"
}
# newest first, as simctl lists them: the oldest have no simulator any more
TYPES="$(xcrun simctl list devicetypes | grep 'Apple Watch')"
pick() { echo "$TYPES" | grep -E "$1" | head -1 | sed -E 's/.*\((com\.apple[^)]*)\).*/\1/'; }
ALL="today week set rest ready all done set-long today-long"
(LOOKS="gold solvas" shoot "$(pick '\(46mm\)')" big $ALL) &
A=$!
(LOOKS="gold solvas" shoot "$(pick '\(40mm\)')" small $ALL) &
B=$!
(LOOKS="gold" shoot "$(pick 'Series 11 \(42mm\)')" s42 set rest ready) &
C=$!
wait $A; wait $B; wait $C
(LOOKS="gold" shoot "$(pick 'Series 9 \(45mm\)')" s45 set rest ready) & A=$!
(LOOKS="gold" shoot "$(pick 'Ultra 3')" ultra set rest ready) & B=$!
wait $A; wait $B
(LOOKS="gold" shoot "$(pick 'Series 9 \(41mm\)')" s41 set rest ready) & A=$!
(LOOKS="gold" shoot "$(pick 'SE 3 \(44mm\)')" s44 set rest ready) & B=$!
wait $A; wait $B; ls "$OUT"
