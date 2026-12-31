import XCTest

/// APPLE'S OWN TWO BOXES, SEEN COMING UP. The real app on a simulated iPhone, pressed the way a person would: Continue with Apple, then Turn on in the notifications card. Nothing off a Mac can show either, since neither is drawn by the app.
/// Run by ios-wrapper/native/popup-check.sh, each test on a phone that has never had Solva on it: iPhone asks about notifications once and never again.
final class PopUps: XCTestCase {
    let app = XCUIApplication(), phone = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    /// the word writes itself first, and the buttons are there before they can be seen
    override func setUp() { continueAfterFailure = false; app.resetAuthorizationStatus(for: .health); app.launch(); _ = web("Continue with Apple").waitForExistence(timeout: 60); sleep(8) }

    func shot(_ n: String) {
        let d = ProcessInfo.processInfo.environment["SHOTS"] ?? "/tmp/popups"
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: d + "/" + n + ".png"))
    }
    /// by the name a screen reader says, on or off switches as well
    func web(_ t: String) -> XCUIElement { app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@ AND (elementType == %d OR elementType == %d)", t, XCUIElement.ElementType.button.rawValue, XCUIElement.ElementType.switch.rawValue)).firstMatch }
    func press(_ t: String, _ wait: TimeInterval = 20) {
        let b = web(t)
        guard b.waitForExistence(timeout: wait) else { shot("missing-" + t.replacingOccurrences(of: " ", with: "-")); XCTFail("no button called " + t); return }
        // a page still sliding in is there before it can be pressed
        for _ in 0..<20 where !b.isHittable { usleep(200_000) }
        b.tap()
    }
    /// a tap on a box that is still arriving can be lost, and then the next press meets the box and XCTest answers it for itself: so press until it has gone
    func gone(_ box: XCUIElement, _ b: XCUIElement) { for _ in 0..<4 where box.exists { if b.exists { b.tap() }; for _ in 0..<10 where box.exists { usleep(500_000) } }; XCTAssertFalse(box.exists, "Apple's box would not go away") }
    func says(_ t: String, _ wait: TimeInterval) -> Bool { app.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", t)).firstMatch.waitForExistence(timeout: wait) }
    /// past every question, the way somebody in a hurry goes, to Home and the card
    func start() {
        press("Skip", 45)
        for _ in 0..<7 where !web("Later").exists { sleep(1); if !web("Later").exists { press("Skip") } }
        sleep(1); press("Later")
        // a press can be lost on a slow machine, and then this is still the start: the picture says so, and one more goes where it was meant to
        if !web("Turn on").waitForExistence(timeout: 20) { shot("late-card"); print("SECOND PRESS NEEDED before the card. Skip is", web("Skip").exists, "Later is", web("Later").exists); for t in ["Skip", "Later"] where web(t).exists { press(t); sleep(1) } }
        XCTAssertTrue(web("Turn on").waitForExistence(timeout: 20), "the notifications card never came up")
        sleep(1)
    }

    func test1Apple() {
        let b = web("Continue with Apple")
        XCTAssertTrue(b.waitForExistence(timeout: 45), "no Continue with Apple on the first page")
        shot("1-first-page"); press("Continue with Apple")
        // the simulated phone has no Apple Account on it, so what Apple brings up is its own words about that. An app that is not allowed to ask gets nothing at all, and the page says it could not
        var up = false
        // greyed out means the press got there and it is Apple that is being waited for
        print("SECOND PRESS? Continue with Apple can be pressed:", b.exists && b.isEnabled)
        for i in 0..<130 where !up {
            if i == 10 && b.exists && b.isEnabled { print("SECOND PRESS NEEDED for Continue with Apple"); b.tap() }
            sleep(1)
            up = phone.alerts.count > 0 || phone.sheets.count > 0 || app.alerts.count > 0 || app.sheets.count > 0 || XCUIApplication(bundleIdentifier: "com.apple.AuthKitUIService").state == .runningForeground
            if i == 3 || up { shot("2-apple") }
        }
        print("APPLE ALERT:", phone.alerts.firstMatch.exists ? phone.alerts.firstMatch.debugDescription : "none on the phone", app.alerts.firstMatch.exists ? app.alerts.firstMatch.debugDescription : "none in the app")
        shot("3-apple-late")
        XCTAssertFalse(says("could not sign you in", 1), "Apple turned the app away")
        XCTAssertTrue(up, "nothing of Apple's came up")
    }

    // ── Apple's Health sheet. It is another app's page shown inside this one, so it is looked for in both. Its button for everything is Turn On All up to iOS 26 and Select All 2 Topics on iOS 27, where Allow can stand below the bottom of the screen
    func health(_ how: String, _ t: String) -> XCUIElement? {
        for a in [app, XCUIApplication(bundleIdentifier: "com.apple.HealthPrivacyService")] where a == app || a.state.rawValue > 1 {
            let e = a.descendants(matching: .any).matching(NSPredicate(format: "label " + how + " %@", t)).firstMatch
            if e.exists { return e }
        }
        return nil
    }
    func healthSheet() -> XCUIElement? {
        press("Skip", 45)
        for _ in 0..<7 where !web("Link it").exists { sleep(1); if !web("Link it").exists { press("Skip") } }
        sleep(4); shot("h0-page"); press("Link it"); usleep(900_000); shot("h0b-pressed"); print("HEALTH SAID not available:", says("not available here", 1))
        for i in 0..<110 { if let e = health("==", "Turn On All") ?? health("BEGINSWITH", "Select All") { sleep(1); return e }; if (i == 40 || i == 66) && web("Link it").isEnabled && web("Link it").isHittable { print("SECOND PRESS NEEDED for Link it"); web("Link it").tap() }; sleep(1) }
        shot("h1-nothing"); print("HEALTH TREE:", app.debugDescription.prefix(5000)); XCTFail("Apple's Health sheet never came up"); return nil
    }
    /// the sheet closes on an answer. A slow Mac can lose the press, so it is pressed again while the sheet is still there, and it is said that it was
    func answered(_ t: String, _ n: String) {
        for i in 0..<5 {
            for _ in 0..<8 { if health("==", "Health Access") == nil { shot(n); return }; sleep(1) }
            print("PRESSED AGAIN", t, i); shot(n + "-still"); if let e = health(t == "Don" ? "BEGINSWITH" : "==", t), e.isHittable { e.tap() }
        }
    }
    /// what the switch in Settings says once the start is over
    func healthSwitch() -> XCUIElement {
        sleep(1); press("Later"); if web("Not now").waitForExistence(timeout: 25) { sleep(1); press("Not now") }
        sleep(1); press("You"); sleep(1); press("Settings"); sleep(2)
        return web("Save workouts to Apple Health")
    }
    func test4Health() {
        guard let all = healthSheet() else { return }
        shot("h1-sheet"); print("HEALTH SHEET:", app.staticTexts.allElementsBoundByIndex.prefix(40).map { $0.label }.filter { !$0.isEmpty })
        all.tap(); sleep(1); shot("h2-all-on")
        guard let yes = health("==", "Allow") else { XCTFail("no Allow on the Health sheet"); return }
        yes.tap(); answered("Allow", "h2b-after-allow")
        let on = web("Describe it").waitForExistence(timeout: 25); shot("h3-goes-on")
        if !on { print("AFTER ALLOW:", app.debugDescription.prefix(6000)) }
        XCTAssertTrue(on, "allowed, and the start did not go on")
        let q = healthSwitch(); shot("h4-switch"); print("HEALTH SWITCH after Allow:", q.exists ? "\(q.value ?? "nothing")" : "not there")
        XCTAssertEqual("\(q.value ?? "")", "1", "allowed, and Save to Health is not on")
    }
    func test5HealthNo() {
        guard healthSheet() != nil, let no = health("BEGINSWITH", "Don") else { XCTFail("no Don't Allow on the Health sheet"); return }
        no.tap(); sleep(2)
        // Apple says where to change your mind, and its OK is part of saying no
        if let ok = health("==", "OK") { shot("h2c-apple-says"); ok.tap(); sleep(1) }
        answered("Don", "h2c-after-no")
        let on = web("Describe it").waitForExistence(timeout: 25); shot("h3-goes-on-no")
        if !on { print("AFTER DON'T ALLOW:", app.debugDescription.prefix(6000)) }
        XCTAssertTrue(on, "turned down, and the start did not go on")
        let q = healthSwitch(); print("HEALTH SWITCH after Don't Allow:", q.exists ? "\(q.value ?? "nothing")" : "not there")
        XCTAssertEqual("\(q.value ?? "")", "0", "turned down, and it says it is on"); q.tap(); sleep(1); shot("h5-turned-down")
        XCTAssertTrue(says("Privacy & Security", 6), "turned down before, and it does not say where to undo it")
    }

    /// Apple's star box. Run on a copy whose Rate Solva icon asks for the box and not for the App Store's page (popup-check.sh): a build off a Mac always shows it, where TestFlight never does
    func test6Rate() {
        start(); press("Not now"); sleep(1); press("You"); sleep(1); press("Settings"); sleep(2); shot("r0-settings"); press("Rate Solva")
        let all = [app, phone, XCUIApplication(bundleIdentifier: "com.apple.ios.StoreKitUIService")], q = NSPredicate(format: "label CONTAINS[c] 'enjoying' OR label CONTAINS[c] 'tap a star' OR label CONTAINS[c] 'rate it'")
        var up = false
        for i in 0..<130 where !up { sleep(1); up = all.contains { ($0 == app || $0.state.rawValue > 1) && $0.descendants(matching: .any).matching(q).firstMatch.exists }; if i == 4 { shot("r1-early") } }
        sleep(1); shot("r2-stars"); if !up { print("RATE TREE:", app.debugDescription.prefix(5000)) }
        print("RATE BOX:", up); XCTAssertTrue(up, "Apple's star box never came up")
    }

    func test2Allow() {
        start(); shot("4-card"); press("Turn on")
        let a = phone.alerts.firstMatch
        XCTAssertTrue(a.waitForExistence(timeout: 20), "Apple's Allow box never came up")
        sleep(1); shot("5-allow"); print("ALLOW BOX:", a.label, a.buttons.allElementsBoundByIndex.map { $0.label })
        gone(a, a.buttons["Allow"])
        // it is said for a few seconds, and a slow machine can look too late: then the switch in Settings says it for good
        if !says("Notifications are on", 8) {
            shot("6-late"); print("SECOND PRESS? the words were gone before they were looked for")
            press("You"); sleep(1); press("Settings"); sleep(1); press("Notifications"); sleep(2); let q = web("When your rest is over")
            print("the switch says:", q.exists ? "\(q.value ?? "nothing")" : "it is not there")
            XCTAssertEqual("\(q.value ?? "")", "1", "allowed, and it is not on")
        }
        shot("6-on")
    }

    func test3Refused() {
        start(); press("Turn on")
        let a = phone.alerts.firstMatch
        XCTAssertTrue(a.waitForExistence(timeout: 20), "Apple's Allow box never came up")
        sleep(1); gone(a, a.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Don'")).firstMatch); sleep(2); shot("7-refused")
        // later, from Settings: Apple never asks twice, so the app has to say where
        press("You"); sleep(1); press("Settings"); sleep(1); press("Notifications"); sleep(1); shot("7b-before-the-press"); press("When your rest is over"); sleep(2); shot("7c-after-the-press")
        XCTAssertEqual(phone.alerts.count, 0)
        // a slow machine can lose a press on a card still sliding in: only a second one that brings nothing up is a fault, and the pictures say which it was
        if !web("Open Settings").waitForExistence(timeout: 12) { print("SECOND PRESS NEEDED, the switch says:", web("When your rest is over").debugDescription.prefix(400)); press("When your rest is over") }
        XCTAssertTrue(web("Open Settings").waitForExistence(timeout: 12), "refused before, and no way back was offered"); shot("8-way-back")
        press("Open Settings")
        let set = XCUIApplication(bundleIdentifier: "com.apple.Preferences")
        if !set.wait(for: .runningForeground, timeout: 15) { shot("8-late-settings"); if web("Open Settings").exists { print("SECOND PRESS NEEDED for Open Settings"); web("Open Settings").tap() } }
        XCTAssertTrue(set.wait(for: .runningForeground, timeout: 20), "the iPhone's Settings never opened")
        sleep(2); shot("9-iphone-settings")
    }
}
