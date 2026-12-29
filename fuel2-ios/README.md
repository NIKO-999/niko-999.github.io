# Solva Food for iPhone

A shell around the app so it can sit in the App Store. The app is
`../fuel2` and is not changed by anything here: `build-www.sh` copies it in.
It is Solva's wrapper (`../ios-wrapper`) with widgets of its own, and without
the watch and Health, because Solva Food has neither.

## The easy way: no Mac

Follow `SETUP-CLOUD.md`. GitHub builds it on one of its Macs and sends it
to TestFlight.

## With a Mac, Xcode and Node

    cd fuel2-ios
    npm install
    sh build-www.sh
    npx cap add ios
    npx @capacitor/assets generate --ios --iconBackgroundColor '#000000' --splashBackgroundColor '#000000'
    npx cap sync ios
    npx cap open ios

Then in Xcode: the **App** target, **Signing & Capabilities**, pick your
**Team**, set the **Bundle Identifier** to your own (it must match `appId`
in `capacitor.config.json`). Under **Info**, add **Privacy - Camera Usage
Description** with: *Solva Food uses the camera to read food barcodes and
nutrition labels.* Plug in your iPhone and press **Run**.

Every time the app changes: `sh build-www.sh && npx cap sync ios`, then Run.

## What is in here

- `assets/icon-only.png`: the 1024 x 1024 App Store icon, square and with
  no transparency, which is what Apple wants. It is the
  flame of `../fuel2/icon.svg`, in Ember.
- `screenshots/6.9`, `6.5` and `6.3`: the App Store photos, eight at each
  size. Remake them with `node fuel2-ios/store-shots.js` (instructions at
  the top of that file). `screenshots.js` is the invented month
  they are taken over. The food in them is invented.
- `APP-STORE-LISTING.md`: everything to paste into App Store Connect.

## Things to know

- The App Store app keeps its own copy of your diary, separate from Solva Food
  in Safari or on the Home Screen. Move it with **Copy a backup** there and
  **Restore** here, under You, Settings, Backup.
- The server already accepts this app's origin, `capacitor://localhost`,
  so Connect Solva works from it.
- Apple rejects apps that are "a website in a box" (guideline 4.2). Solva Food
  is bundled and works offline, which is the usual answer, but it is a
  judgment call by the reviewer. If it is rejected for 4.2, reply in
  Resolution Center that the app runs entirely on the phone, scans barcodes
  with the camera and works with no connection.
