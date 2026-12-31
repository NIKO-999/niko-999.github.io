import XCTest

/// THE CARD ON THE LOCK SCREEN, SEEN THERE. The real app with its widgets on a simulated iPhone: a workout is started, the phone is locked, and the screen is photographed as iOS draws it. A card iOS will not draw comes out blank, and nothing off a Mac can show that.
/// Run by ios-wrapper/native/live-check.sh, whose copy of the page has the four Demo buttons; the app people get has none.
final class LiveCheck: XCTestCase {
    let app = XCUIApplication(), phone = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    func shot(_ n: String) {
        let d = ProcessInfo.processInfo.environment["SHOTS"] ?? "/tmp/live"
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: d + "/" + n + ".png"))
    }
    func demo(_ n: String) {
        app.activate()
        let b = app.webViews.buttons["Demo " + n].firstMatch
        XCTAssertTrue(b.waitForExistence(timeout: 60), "no Demo " + n); sleep(1); b.tap(); sleep(4); shot(n + "-app")
        // the first set of all brings up Apple's box about notifications, and the card has to come up once it has been answered
        let a = phone.alerts.buttons["Allow"].firstMatch; if a.exists { a.tap(); sleep(8) }
        let lock = NSSelectorFromString("pressLockButton")
        XCUIDevice.shared.perform(lock); sleep(3); shot(n + "-dim"); XCUIDevice.shared.perform(lock); sleep(3)
        for t in ["Allow", "Always Allow"] { let a = phone.buttons[t].firstMatch; if a.exists && a.isHittable { shot(n + "-asks"); a.tap(); sleep(2) } }
        shot(n + "-lock")
        // off the Lock Screen it comes back to the app: once more for the Home Screen, where the Dynamic Island has it
        XCUIDevice.shared.press(.home); sleep(2); XCUIDevice.shared.press(.home); sleep(3); shot(n + "-home")
        phone.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.03)).press(forDuration: 1.4); sleep(1); shot(n + "-island"); XCUIDevice.shared.press(.home); sleep(1)
    }
    func testCard() {
        app.launch(); sleep(6); shot("0-open")
        for n in ["one", "two", "three", "four"] { demo(n) }
    }
}
