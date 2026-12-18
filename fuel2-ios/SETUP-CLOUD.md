# Build FUEL2 for iPhone without a Mac

The workflow `.github/workflows/fuel2-testflight.yml` builds FUEL2 on one of
GitHub's Macs and sends it to TestFlight. If Lift's build already works,
FUEL2 needs only steps 1, 2 and 3: the team, the API key and four of the
secrets are shared.

## 1. Choose the app's ID

Something like `com.nikorapullin.fuel2`: lowercase, dots, no spaces. It
must be different from Lift's. This is the **Bundle ID** below.

## 2. Register it and make the app

1. developer.apple.com/account > **Certificates, IDs & Profiles** >
   **Identifiers** > **+** > **App IDs** > **App**. Put the Bundle ID in.
   No capabilities are needed. Save.
2. appstoreconnect.apple.com > **Apps** > **+** > **New App**. Platform
   iOS, name **FUEL2: Macro Tracker** (if taken, "FUEL2 Macros"), language
   English (Australia), your Bundle ID, any SKU (for example `fuel2`).

## 3. Add one secret in GitHub

In the repo on github.com: **Settings** > **Secrets and variables** >
**Actions** > **New repository secret**. Name `FUEL2_BUNDLE_ID`, value your
Bundle ID.

If Lift has never been built, also add the four shared ones exactly as
`ios-wrapper/SETUP-CLOUD.md` steps 3 to 5 describe: `APPLE_TEAM_ID`,
`APPSTORE_KEY_ID`, `APPSTORE_ISSUER_ID` and `APPSTORE_KEY_P8`.

## 4. Run it

**Actions** > **FUEL2 for iPhone (TestFlight)** > **Run workflow**. About
10 to 15 minutes. If it goes red, copy the red lines and send them over.

## 5. Try it, then send it for review

1. App Store Connect > FUEL2 > **TestFlight**: after a few minutes the
   build appears. Add yourself under **Internal Testing** and install it
   with the TestFlight app.
2. On the phone, check the three things that could not be checked here:
   the camera scanner on a real barcode, a food search, and Connect Lift.
3. App Store Connect > FUEL2 > the version page: paste everything from
   `APP-STORE-LISTING.md`, upload the screenshots from
   `fuel2-ios/screenshots`, fill **App Privacy** as the listing says, pick
   the TestFlight build and press **Add for Review**.

## Widgets: the App Group (once, by hand)

The app has three widgets: Calories (what is left today), Macros and
Water, on the Home Screen and the Lock Screen. They read today's figures
through an App Group. Apple's build key cannot create one, so make it once:

1. developer.apple.com/account > **Certificates, Identifiers & Profiles** >
   **Identifiers** > **+** > **App Groups** > Continue.
   Description `FUEL2`, Identifier `group.com.nikorapullin.fuel2` (exactly
   `group.` and the app's Bundle ID). Continue, Register.
2. Identifiers > open `com.nikorapullin.fuel2` > tick **App Groups** >
   **Configure** > pick `group.com.nikorapullin.fuel2` > Continue > **Save**.
3. Run the workflow once (step 4) so the build makes the widgets' own ID,
   `com.nikorapullin.fuel2.widgets`. Then open that ID too, tick
   **App Groups**, pick the same group and Save.
4. Run the workflow with **capabilities** ticked.

Unticked (the default) the widgets are still in the app, and say
"Open FUEL2" because nothing can hand them the figures. Nothing else changes,
and the run says so in a yellow warning and on its summary page. **Never send
a build made unticked for review**: the listing sells widgets that show your
day, and those would only ever say "Open FUEL2".

To check a build before sending it: install it from TestFlight, log a food,
add the Calories widget to the Home Screen, and see the figure.

## Friends: reading reports (every day while Friends is live)

Apple expects a report about another person's name or shared meal to be
acted on within 24 hours. Reports go to the worker, which keeps each one
for 90 days under `fuelrep:<time>:<their code>:<random>`, with the name or
meal as it read when it was reported, the reason, and the reporter's code.
From the `worker/` folder (Wrangler signed in to the account that runs it):

    npx wrangler kv key list --binding SCHED --remote --prefix fuelrep:
    npx wrangler kv key get --binding SCHED --remote "fuelrep:<key from the list>"

To take a profile down, so it reads as nobody to everyone and cannot be
written or add anybody again:

    npx wrangler kv key put --binding SCHED --remote "fuelban:<their code>" 1

To lift that, `kv key delete` the same key. Email reports arrive at the
support address the app and the privacy page name (`support@fuel2.invalid`
until a real one is chosen: search and replace that string everywhere).

The worker has to be redeployed for Report, Block and the authenticated
reads to work. An app built before them still reads friends' records the
old way and is refused until it is updated.

## Before you press Add for Review

1. **Support email.** `support@fuel2.invalid` is a placeholder. Make a real
   address, then replace that exact string everywhere it appears:
   `grep -rl support@fuel2.invalid fuel2 fuel2-ios worker`.
2. **Redeploy the worker** (`worker/`). Report, Block, deleting your data and
   the reviewer's demo friend `TRYFUEL2` all live there.
3. **App Store Connect > App Privacy:** enter the answers in
   `APP-STORE-LISTING.md` exactly.
4. **Age rating:** answer the questionnaire as the listing says (13+).
5. **Terms of use:** paste the terms URL from the listing as the custom
   EULA, or leave it in the description's last line.
6. **Screenshots:** upload the sets in `fuel2-ios/screenshots`. If the
   screens have changed since, run `node fuel2-ios/screenshots.js` first.
7. **Review notes:** paste them from the listing. They tell the reviewer
   to add `TRYFUEL2` to try Friends, Report and Block.
8. **Build:** the App Group is made (above) and the TestFlight build was run
   with **capabilities** ticked, so the widgets show your day.
