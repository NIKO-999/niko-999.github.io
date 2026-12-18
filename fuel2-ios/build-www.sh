#!/bin/sh
# Copies the app into www/ the way the wrapper expects it: the app in fuel2/,
# and the font it loads from ../arc/fonts beside it, with its licence. Run
# from this folder.
set -e
rm -rf www
mkdir -p www/fuel2 www/arc/fonts
cp -R ../fuel2/. www/fuel2/
cp ../arc/fonts/* www/arc/fonts/
# the font's licence asks to travel with every copy of the font
test -f www/arc/fonts/OFL.txt || { echo "The Inter licence (arc/fonts/OFL.txt) is missing; the font cannot ship without it."; exit 1; }
# the service worker is for the website; the app shell does not use one
rm -f www/fuel2/sw.js
# the marketing page is the website's too: it talks about the App Store
# and the beta from outside the app, and nothing in the app links to it
rm -rf www/fuel2/about
printf '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="refresh" content="0;url=fuel2/index.html"><body style="background:#000">' > www/index.html
echo "www/ is ready"
