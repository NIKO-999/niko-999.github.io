import XCTest

/// APPLE'S OWN TWO BOXES, SEEN COMING UP. The real app on a simulated iPhone, pressed the way a person would: Continue with Apple, then Turn on in the notifications card. Nothing off a Mac can show either, since neither is drawn by the app.
/// Run by ios-wrapper/native/popup-check.sh, each test on a phone that has never had Solva on it: iPhone asks about notifications once and never again.
final class PopUps: XCTestCase {
    let app = XCUIApplication(), phone = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    /// the word writes itself first, and the buttons are there before they can be seen
    override func setUp() { continueAfterFailure = false; app.launch(); _ = web("Continue with Apple").waitForExistence(timeout: 60); sleep(8) }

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
        for _ in 0..<4 { sleep(1); press("Skip") }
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
        for i in 0..<30 where !up {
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
