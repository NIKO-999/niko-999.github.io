# Solva Food App Store listing (copy these into App Store Connect)

Solva Food is its own App Store app with its own bundle ID, not part of Solva's.

> **Friends is hidden in the app for now** (`FR_HIDE` in `fuel2/index.html`).
> While it is, submit with: User-Generated Content **No** in the age rating
> (the rest of the questionnaire as below); no Friends lines in the
> description (already taken out below); on App Privacy, only Search History
> and "everything else not collected" (the five "only with Friends turned on"
> lines are not declared); and review notes without the Friends paragraph
> (the first sentence, "No sign-in is needed.", stays). Put all of it back
> the day Friends is shown again.
The shell is this folder; `SETUP-CLOUD.md` says how to build it.

**Name:** Solva Food
**Subtitle:** Protein, carbs, fat. Scan it.
**Category:** Health & Fitness (secondary: Food & Drink)
**Age rating:** 13+. Questionnaire: User-Generated Content: **Yes** (Friends: display names and shared meal names, filtered, reportable, blockable). Messaging and chat: No. Health or wellness topics: **Yes** (calorie and macro targets, diet). Medical or treatment information: No (targets are general estimates and say so). Everything else: None / No. If App Store Connect works out a different rating from these answers, use what it gives; the app itself refuses Friends under 13.
**Price:** Free
**Privacy policy URL:** https://niko-999.github.io/fuel2/privacy.html
**Terms of use:** https://niko-999.github.io/fuel2/terms.html (add it to the description's last line too, or as the custom EULA)
**Support URL:** https://niko-999.github.io/fuel2/about/ (the page names the support email)
**Marketing URL:** https://niko-999.github.io/fuel2/about/
**Keywords (100 characters):** macros,calorie,counter,protein,diet,nutrition,food,barcode,scanner,meal,water,kj,australia,nz

**Promotional text:**
Log protein, carbs and fat in seconds. Scan Australian and New Zealand food, save meals you eat often.

**Description:**
Solva Food is a macro tracker that gets out of your way.

Type protein, carbs and fat and the calories work themselves out. Scan a barcode, search Australian and New Zealand food, snap a nutrition panel, or log by the gram.

- Breakfast, lunch and dinner, with a ring for what is left today
- Log by the gram, by 100 g or by the packet's own serving
- Save a meal once and add it again in one tap
- Photo: take one of your meal and get a rough estimate to check, or point it at a nutrition panel, a meal-prep label or a menu and the macros are filled in
- Recipes and saved meals
- Water, a bottle at a time
- Widgets for calories left, macros and water, on the Home Screen and Lock Screen
- A daily target from your weight, height, age and activity
- Connect Solva and see your training beside your food
- Charts for calories, macros, weight, protein and water
- kcal or kJ, metric or imperial

No account and no ads.

Terms of use: https://niko-999.github.io/fuel2/terms.html

**App Privacy (nutrition label):**
- Search History: Data Not Linked to You. Used for tracking: No. Purpose: App Functionality. (Search words and barcodes go to Open Food Facts when you press search or scan a product not already saved. Apple only counts data as collected if it is kept beyond the request; Open Food Facts is a third party, so declaring it is the safe answer.)
- Health & Fitness: Data Linked to You (only with Friends turned on). Used for tracking: No. Purpose: App Functionality. (For each logged day, whether it was under, on or over the target, plus streaks; shared with the friends the user adds.)
- Name: Data Linked to You (only with Friends turned on). Used for tracking: No. Purpose: App Functionality. (The display name friends see; not a real name necessarily.)
- Other User Content: Data Linked to You (only with Friends turned on). Used for tracking: No. Purpose: App Functionality. (Saved meals the user chooses to share: a name and protein, carbs and fat. Also a report the user files: the reason and what was reported, kept 90 days for review. A product added with Add to Solva Food's database, its barcode, name, brand, figures and servings, is this type too: it is kept on our server for other users, with nothing about who added it, and it can be sent whether or not Friends is on.)
- Contacts: Data Linked to You (only with Friends turned on). Used for tracking: No. Purpose: App Functionality. (The friend codes and display names of people who added the user, readable only by the user; and, with Solva connected, Solva friend codes sent to find which of them use Solva Food, not stored.)
- User ID: Data Linked to You (only with Friends turned on). Used for tracking: No. Purpose: App Functionality. (The random friend code.)
- Photos or Videos: Data Not Linked to You (only with Photo AI allowed). Used for tracking: No. Purpose: App Functionality. (A photo of food with no nutrition figures in it, made small and without its location, sent to a model run by Cloudflare to say what the food is. It is not kept by us or by them, so Apple may not count it as collected; declaring it is the safe answer.)
- Everything else: Data Not Collected. Beyond the above, Solva Food sends our server a barcode to look up and the pairing code it reads Solva's summary with.
- **BEFORE A BUILD WITH PHOTO AI GOES TO REVIEW:** add Photos or Videos to the App Privacy answers in App Store Connect, as above. The privacy page, the manifest and the camera wording already say it, and the app asks once before the first photo is sent. The summary is declared on Solva's label, because Solva is the app that sends it. A photo with nutrition figures in it, and the camera picture of a barcode, are read on the phone and never sent, so they are not collected.
- Apple's label covers what the app CAN collect, not what it collects by default, so all of the above are declared even though Friends is off until turned on.

**Privacy manifests:** the build puts `native/App/PrivacyInfo.xcprivacy` in the app and `native/FuelWidgets/PrivacyInfo.xcprivacy` in the widgets. The app's lists the same data types as the label above (Fitness stands for Health & Fitness); change the two together. `tests/names.js` holds them to it.

**Camera:** the build adds `NSCameraUsageDescription` to Info.plist itself:
"Solva Food uses the camera to read food barcodes and nutrition labels, and to take a photo of your food when you ask it to."
(Word for word what `.github/workflows/fuel2-testflight.yml` writes; change both together.)

**Microphone:** the build adds `NSMicrophoneUsageDescription` to Info.plist itself:
"Solva Food listens when you tap the microphone, so you can say what you ate."

**Speech:** and `NSSpeechRecognitionUsageDescription`:
"Solva Food turns what you say into the foods you ate."
(Both word for word what the workflow writes. The reader is Apple's, held to the phone with `requiresOnDeviceRecognition`; audio is not collected, so the App Privacy label does not change.)

**Export compliance:** Uses no encryption beyond Apple's (already answered by the build).

**Review notes (paste in "Notes for the reviewer"):**
No sign-in is needed. To try Friends with one phone: open the Friends tab, turn it on (choose any name), tap Add a friend and type the demo code TRYFUEL2. "Sam (demo)" is a read-only demo account with five weeks of days and two shared meals. Tap Sam's row, then the ••• at the top right of the page for Remove friend, Report and Block; open Sam's meals and tap the ••• on a meal for Report. The Photo tile on the add page reads a nutrition panel on the phone with Apple's text recognition (Vision), and that photo is not uploaded. A photo of food with no figures in it can be sent to an AI model run by Cloudflare for a rough estimate: the app names it and asks first, once, nothing is kept, nothing is logged until Log is pressed, and it is switched off under You, Settings, Photo AI. The microphone in the add page's search box turns speech into text with Apple's Speech framework, on the device only (requiresOnDeviceRecognition); no audio is recorded, saved or uploaded, and the words are matched against foods already on the phone. The scanner reads Australian and New Zealand barcodes; a product from elsewhere is refused and offers to enter it from the label instead. The digits can also be typed under the camera. Online food lookups ask for permission first. Connect Solva is optional and needs the Solva app. Friends is optional and off until turned on: it shares, with friends the user adds by code, whether each day was on target, a streak and any meals the user chooses to share. Turning it on shows what is sent, who can see it, the 13+ age limit and links to the Terms of use (zero tolerance for objectionable content) and the Privacy policy. Names and shared meal names are filtered for offensive words in the app and on the server. Someone who adds you waits with Add back, Not now and Block before appearing. A friend's page has a ••• menu with Remove friend, Report (four reasons, sent to the developer, who reviews within 24 hours; the reported person or meal is hidden from the reporter at once) and Block (they can no longer see you or add you). Each shared meal has its own ••• with Report. Contact us (You tab) and the Report sheet email fuel2support@gmail.com. Turn off Friends and delete my data is on the Friends screen and deletes everything on the server. Calorie targets are general estimates and are not medical advice.

**Screenshots:** `screenshots/6.9` (1320 x 2868) and `screenshots/6.5` (1284 x 2778), made by `screenshots.js` from the current app. Run it again whenever the screens change.
