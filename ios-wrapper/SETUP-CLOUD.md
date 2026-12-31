# Build Lift for iPhone without a Mac

GitHub has Macs with the newest Xcode. The workflow `.github/workflows/ios-testflight.yml` builds the app on one and sends it to TestFlight. You set it up once, from a browser.

## 1. Choose the app's ID

Pick a name that is yours, like `com.nikorapullin.lift`. Lowercase, dots, no spaces. Use it everywhere below as the **Bundle ID**.

## 2. Register it and make the app (appstoreconnect.apple.com)

1. Go to **developer.apple.com/account > Certificates, IDs & Profiles > Identifiers > +** and register an **App ID** (type App). Put your Bundle ID in. Save.
2. Go to **appstoreconnect.apple.com > Apps > + > New App**. Platform iOS, name **Lift** (if it is taken, try "Lift Workout Log"), language English, pick your Bundle ID, any SKU (for example `lift1`). Create.

## 3. Make an API key

1. In App Store Connect: **Users and Access > Integrations > App Store Connect API > Team Keys > +**.
2. Name it `github`, access **Admin**. Create.
3. Download the `.p8` file. **You can download it once only.** Keep it.
4. Write down the **Key ID** (next to the key) and the **Issuer ID** (at the top of the page).

## 4. Find your Team ID

**developer.apple.com/account > Membership details > Team ID** (ten letters and numbers).

## 5. Put five secrets in GitHub

In the repo on github.com: **Settings > Secrets and variables > Actions > New repository secret**. Add these, one at a time:

| Name | Value |
|---|---|
| `BUNDLE_ID` | your Bundle ID |
| `APPLE_TEAM_ID` | your Team ID |
| `APPSTORE_KEY_ID` | the Key ID |
| `APPSTORE_ISSUER_ID` | the Issuer ID |
| `APPSTORE_KEY_P8` | open the `.p8` file in any text editor and paste **everything** in it, including the BEGIN and END lines |

## 6. Run it

**Actions** tab > **Lift for iPhone (TestFlight)** > **Run workflow**. It takes about 10 to 15 minutes. If it goes red, open the run, copy the red lines and send them to me.

## 7. Install it on your phone

When it finishes, App Store Connect > your app > **TestFlight** shows the build after a few minutes of processing. Add yourself under **Internal Testing**, install the **TestFlight** app from the App Store on your iPhone, and the build is there.

## Things to know

- Each run makes a new build number on its own.
- Your workouts live in Safari, not in this app: use Copy a backup there and Restore here.
- To send the app to everyone, submit a TestFlight build for review from App Store Connect, after adding screenshots and a privacy policy.

## The App Group and Health (once, by hand)

The widgets read the app's data through an App Group, and saving workouts to Health needs its own capability. Apple's build key cannot create an App Group, so it is made once in the Apple Developer account:

1. developer.apple.com/account, Certificates, Identifiers & Profiles, Identifiers, **+**, **App Groups**. Identifier: `group.` followed by the app's bundle ID, exactly.
2. Open the app's own ID, tick **App Groups** (Configure, pick that group) and **HealthKit**, Save.
3. Open the `.widgets` ID, tick **App Groups**, pick the same group, Save.

Then run the workflow with **capabilities** ticked. Left unticked (the default) the build is signed without them: the widgets show no data and Health is not offered, and nothing else changes.

## iCloud backup, and the iPhone's own safe

Nothing by hand: run the workflow with **capabilities** and **icloud** both ticked, and it turns iCloud on for the App ID itself, with the key it already has. Should Apple refuse that, it is one tick: developer.apple.com/account, Identifiers, the app's own ID, **iCloud**, Save (no container is needed: the backup uses the key-value store). Left unticked, the app is the same with no iCloud backup in it. Its section is in `lift/privacy.html`.

The safe needs no permission and is in every build: a copy in the iPhone's Keychain, which normally outlives the app being deleted (`safePut`, `safeGet` in `LiftWidgetsPlugin.swift`). `safe-check.yml` deletes the app and puts it back on, on a simulated iPhone. On a real one: open Solva, wait ten seconds, delete it, install it again and open it. It should open as it was left, with nothing asked. The safe gets there first on the same iPhone, so iCloud is tried on another one.

Test it on a real iPhone before a release: log a workout and wait for "Sent to iCloud" in Settings, Backup. On another iPhone with the same Apple Account it should offer the workouts back.

## Continue with Apple, and Google later

Apple's needs nothing by hand: run the workflow with **capabilities** and **signin** both ticked, and it turns Sign in with Apple on for the App ID itself, with the key it already has. The server half has to be live first (`worker/` on `main`).

Google's button stays hidden until the server has its ID:

1. console.cloud.google.com, a project, **OAuth consent screen**: External, the app's name and your email, then **Publish app**. Only `openid` is asked for, so there is nothing for Google to review.
2. **Credentials**, **Create credentials**, **OAuth client ID**, type **iOS**, with the app's bundle ID.
3. Put the client ID (it ends in `.apps.googleusercontent.com`; it is not a secret) in `GOOGLE_IOS` in `worker/wrangler.toml`. The button comes up by itself, in the version people already have.

Before the first App Store release with it on: a section on accounts in `lift/privacy.html`, the app's privacy answers in App Store Connect, and a **Sign in with Apple** key (Certificates, Identifiers & Profiles, Keys) saved on the worker as the secrets `APPLE_TEAM`, `APPLE_SI_KID` and `APPLE_SI_KEY`, so that deleting an account also tells Apple.
