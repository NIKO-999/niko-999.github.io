# Solva Food App Store listing (copy these into App Store Connect)

Solva Food is its own App Store app with its own bundle ID, not part of Solva's.
The shell is this folder; `SETUP-CLOUD.md` says how to build it. Everything here is for the version
with **Friends hidden** (`FR_HIDE` in `fuel2/index.html`); what Friends needs is at the foot, to put back the day it is shown.

**Name:** Solva Food
**Subtitle:** Say it, scan it, log it
**Category:** Health & Fitness (secondary: Food & Drink)
**Age rating:** 13+. Questionnaire: User-Generated Content: **No**. Messaging and chat: No. Health or wellness topics: **Yes** (calorie and macro targets, diet). Medical or treatment information: No (targets are general estimates and say so). Everything else: None / No. If App Store Connect works out a different rating from these answers, use what it gives.
**Price:** Free
**Privacy policy URL:** https://niko-999.github.io/fuel2/privacy.html
**Terms of use:** https://niko-999.github.io/fuel2/terms.html (it is the description's last line too)
**Support URL:** https://niko-999.github.io/fuel2/about/ (the page names the support email)
**Marketing URL:** https://niko-999.github.io/fuel2/about/
**Keywords (100 characters):** macros,calorie,counter,protein,carbs,diet,nutrition,barcode,tracker,voice,meal,water,kilojoule,fat

**Copyright:** 2026 and your name or your business's (App Store Connect adds the © itself)
**Content Rights:** Yes, it shows third-party content, and you have the rights to it (Open Food Facts under the Open Database Licence, Food Standards Australia New Zealand under CC BY 4.0, both credited in the app under You, Settings)
**Regulated medical device** (App Compliance in the sidebar; asked of every Health & Fitness app): No
**Digital Services Act** (the same page): your own answer. "This is not a trader account" needs no contact details; a trader's address, phone and email are shown on the App Store in the EU. It has to be answered even if the app is not sold there.
**App Review contact:** your name, email, and a phone number that starts with + and the country code

**Promotional text (170 characters):**
Say what you ate and log it in one tap. Or scan it, search it, or weigh it to the gram.

**Description (4,000 characters):**
Solva Food is the quick way to keep track of what you eat.

Tap the microphone and say it: "two eggs on toast and a flat white". Solva Food finds the foods and the amounts, you check the list, and one tap logs it. If it heard a word wrong, tap the word and type the right one.

Rather not talk? Scan a barcode, type a whole meal, or pick something you had before.

- Say or type a whole meal and log it in one tap
- Barcode scanner, with everyday foods, places to eat and packets sold in Australia built in
- Photo: point it at a nutrition panel, a meal-prep label or a screenshot of a menu and the macros are filled in
- Log by the gram, by 100 g or by the packet's own serving
- Calories left today, with protein, carbs and fat against your targets
- A daily target from your weight, height, age and activity, or your own
- Saved meals and recipes
- Water, a bottle at a time
- Charts for calories, macros, protein, weight and water, over a week, a month or three months
- Ask for your own figures: "how much protein did I average last month"
- A calendar and a streak of the days you logged
- Widgets for calories left, macros and water, on the Home Screen and Lock Screen
- Connect Solva, our workout tracker, and see your training beside your food
- kcal or kJ, metric or imperial

Targets are general estimates and not medical advice.

Terms of use: https://niko-999.github.io/fuel2/terms.html

**Before pasting:** the widgets line, here and in the review notes, is true only of a build made with **capabilities** ticked (`SETUP-CLOUD.md`, Widgets). In any other build they say "Open Solva Food" and nothing else: take both lines out, or do not send that build.

**App Privacy (nutrition label):**
- Search History: Data Not Linked to You. Used for tracking: No. Purpose: App Functionality. (Search words and barcodes go to Open Food Facts when you press search or scan a product not already saved. Apple only counts data as collected if it is kept beyond the request; Open Food Facts is a third party, so declaring it is the safe answer.)
- Other User Content: Data Not Linked to You. Used for tracking: No. Purpose: App Functionality. (A product added with Add to Solva Food's database: its barcode, name, brand, figures and servings, kept on our server for other users with nothing about who added it. And, only once AI is allowed, the words of a meal the phone could not work out: they go to a model run by Cloudflare and are not kept. They are declared all the same, as the safe answer.)
- Everything else: Data Not Collected. Beyond the above, Solva Food sends our server a barcode to look up and the pairing code it reads Solva's summary with. That summary is declared on Solva's label, because Solva is the app that sends it. Photos read with Photo, the camera picture of a barcode, and the voice itself are read on the phone and never sent, so they are not collected.

**Privacy manifests:** the build puts `native/App/PrivacyInfo.xcprivacy` in the app and `native/FuelWidgets/PrivacyInfo.xcprivacy` in the widgets. The app's lists the same data types as the label above; change the two together. `tests/names.js` holds them to it.

**Camera:** the build adds `NSCameraUsageDescription` to Info.plist itself:
"Solva Food uses the camera to read food barcodes and nutrition labels."
(Word for word what `.github/workflows/fuel2-testflight.yml` writes; change both together.)

**Microphone:** the build adds `NSMicrophoneUsageDescription` to Info.plist itself:
"Solva Food listens when you tap the microphone, so you can say what you ate."

**Speech:** and `NSSpeechRecognitionUsageDescription`:
"Solva Food turns what you say into the foods you ate."
(Both word for word what the workflow writes. The reader is Apple's, held to the phone with `requiresOnDeviceRecognition`; audio is not collected.)

**Export compliance:** Uses no encryption beyond Apple's (already answered by the build).

**Review notes (paste in "Notes for the reviewer"):**
No sign-in is needed. The app works fully on the phone, and with no connection.
Voice: tap +, then the microphone in the search box, and say "two eggs and a banana". Speech becomes text with Apple's Speech framework, on the device only (requiresOnDeviceRecognition); no audio is recorded or sent. Nothing is logged until the list is checked and Log is pressed; tapping a word at the top of that list corrects it.
AI: off until allowed. If the app cannot work out a sentence it offers "Have an AI read this", which first asks permission and names Cloudflare as the provider. Only the words are sent, never the diary, and they are not kept. It can be turned off under You, Settings.
Photo: the Photo tile on the add page reads a nutrition panel on the phone with Apple's text recognition (Vision); nothing is uploaded.
Widgets: log a food, then add a Solva Food widget; it shows today's totals.
Solva: connecting our workout app, under You, is optional, and nothing else needs it.

**Screenshots:** `screenshots/6.9` (1320 x 2868), `screenshots/6.5` (1284 x 2778) and `screenshots/6.3` (1179 x 2556), eight each, in order. Ten is the most Apple takes at a size, and none may be see-through; these are neither. Upload all three sets: App Store Connect fills a missing size from the next one up. Made by `store-shots.js` from the real app over an invented diary; run it again whenever the screens change.

## The day Friends is shown again

Put all of this back, here and in `native/App/PrivacyInfo.xcprivacy`, and take "Friends is hidden" out of both.

* Age rating: User-Generated Content **Yes** (display names and shared meal names, filtered, reportable, blockable); 13+, and the app itself refuses Friends under 13.
* App Privacy, each Linked to You, App Functionality, not for tracking: Health & Fitness (whether each logged day was under, on or over the target, and streaks); Name (the display name friends see); Contacts (codes and names of people who added you, and Solva friend codes looked up); User ID (the random friend code). Other User Content becomes Linked (shared meals, and a report you file, kept 90 days).
* Review notes: To try Friends with one phone, open the Friends tab, turn it on (choose any name), tap Add a friend and type the demo code TRYFUEL2. "Sam (demo)" is a read-only demo account with five weeks of days and two shared meals. Tap Sam's row, then the menu at the top right of the page for Remove friend, Report and Block; open Sam's meals and tap the menu on a meal for Report.
