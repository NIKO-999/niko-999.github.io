import XCTest

/// THE CARD ON THE LOCK SCREEN, SEEN THERE. The real app with its widgets on a simulated iPhone: a workout is started, the phone is locked, and the screen is photographed as iOS draws it. A card iOS will not draw comes out blank, and nothing off a Mac can show that.
/// Run by ios-wrapper/native/live-check.sh, whose copy of the page has the four Demo buttons; the app people get has none.
final class LiveCheck: XCTestCase {
    let app = XCUIApplication(), phone = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    func shot(_ n: String) {
        let d = ProcessInfo.processInfo.environment["SHOTS"] ?? "/tmp/live"
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: d + "/" + n + ".png"))
    }
    /// a test's own picture leaves the Dynamic Island out, so live-check.sh is asked for the simulator's
    func whole(_ n: String) {
        let f = (ProcessInfo.processInfo.environment["SHOTS"] ?? "/tmp/live") + "/" + n + ".want"
        FileManager.default.createFile(atPath: f, contents: nil); for _ in 0..<30 where FileManager.default.fileExists(atPath: f) { usleep(500_000) }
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
        // started and finished within two seconds, a card can take iOS longer to put up than the first look allows: looked at once more
        if n == "four" { sleep(12); XCUIDevice.shared.perform(lock); sleep(2); XCUIDevice.shared.perform(lock); sleep(3); shot("four-late") }
        // the light over a rest has to move with the phone locked and nothing sent to it: one rest, photographed as it goes
        if n == "one" { for i in 1...4 { sleep(14); if i % 2 == 0 { XCUIDevice.shared.perform(lock); sleep(2); XCUIDevice.shared.perform(lock); sleep(3) }; shot("rest-\(i)") } }
        // off the Lock Screen it comes back to the app: once more for the Home Screen, where the Dynamic Island has it
        XCUIDevice.shared.press(.home); sleep(2); XCUIDevice.shared.press(.home); sleep(3); whole(n + "-home")
        phone.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.04)).press(forDuration: 1.4); sleep(1); whole(n + "-island"); XCUIDevice.shared.press(.home); sleep(1)
    }
    func testCard() {
        app.launch(); sleep(6); shot("0-open")
        for n in ["one", "two", "many", "three", "four"] { demo(n) }
        // the first card of all waits for iOS to start the widgets' own half, which a slow Mac takes a minute over. A second rest, with that running, shows how long the card itself takes: it has to be there at the first look
        app.activate(); let b = app.webViews.buttons["Demo one"].firstMatch; if b.waitForExistence(timeout: 20) { sleep(1); b.tap(); sleep(3) }
        XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); sleep(1); XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); usleep(900_000); shot("warm-1"); sleep(2); shot("warm-2"); sleep(45); XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); sleep(1); XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); sleep(2); shot("warm-3")
    }
}
