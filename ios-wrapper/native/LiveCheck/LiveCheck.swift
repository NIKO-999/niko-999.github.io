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
    /// THE WIDGETS AS iOS DRAWS THEM: each page of Solva's own gallery is photographed, two are put on the Home Screen, and Start is pressed. The gallery is given the app's real snapshot
    func testWidgets() {
        app.launch(); sleep(6); shot("w-open")
        let f = app.webViews.buttons["Demo friends"].firstMatch; XCTAssertTrue(f.waitForExistence(timeout: 60), "no Demo friends"); f.tap(); sleep(4)
        XCUIDevice.shared.press(.home); sleep(3)
        func gallery() -> Bool {
            phone.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.7)).press(forDuration: 2); sleep(2)
            let e = phone.buttons["Edit"].firstMatch; if e.waitForExistence(timeout: 6) { e.tap(); sleep(1) }
            let a = phone.buttons["Add Widget"].firstMatch; guard a.waitForExistence(timeout: 6) else { shot("w-no-add"); print("RATE no Add Widget", phone.buttons.allElementsBoundByIndex.map { $0.label }); return false }
            a.tap(); sleep(3)
            let s = phone.searchFields.firstMatch; if s.waitForExistence(timeout: 8) { s.tap(); sleep(1); s.typeText("Solva"); sleep(3) }
            shot("w-search")
            for q in [phone.collectionViews.cells.containing(.staticText, identifier: "Solva").firstMatch, phone.cells["Solva"].firstMatch, phone.staticTexts["Solva"].firstMatch, phone.buttons["Solva"].firstMatch] where q.exists && q.isHittable { q.tap(); sleep(3); if phone.buttons.matching(NSPredicate(format: "label CONTAINS 'Add Widget'")).firstMatch.exists { return true } }
            shot("w-no-solva"); return false
        }
        XCTAssertTrue(gallery(), "the gallery did not open on Solva")
        for i in 1...13 { shot("w-page-" + (i < 10 ? "0" : "") + "\(i)"); phone.swipeLeft(); usleep(1_500_000) }
        // the first page is Today, small: that one goes on the Home Screen
        for _ in 1...13 { phone.swipeRight(); usleep(500_000) }
        phone.buttons.matching(NSPredicate(format: "label CONTAINS 'Add Widget'")).firstMatch.tap(); sleep(3)
        XCUIDevice.shared.press(.home); sleep(4); shot("w-home")
        let w = phone.icons.matching(NSPredicate(format: "label CONTAINS 'Solva' OR label CONTAINS 'Today'")).firstMatch
        if w.exists { w.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.75)).tap() } else { phone.coordinate(withNormalizedOffset: CGVector(dx: 0.27, dy: 0.24)).tap() }
        sleep(3); shot("w-start-3"); sleep(5); shot("w-start-8")
        XCUIDevice.shared.press(.home); sleep(3); shot("w-home-on")
    }
    func testCard() {
        app.launch(); sleep(6); shot("0-open")
        for n in ["one", "two", "many", "three", "four"] { demo(n) }
        // the first card of all waits for iOS to start the widgets' own half, which a slow Mac takes a minute over. A second rest, with that running, shows how long the card itself takes: it has to be there at the first look
        app.activate(); let b = app.webViews.buttons["Demo one"].firstMatch; if b.waitForExistence(timeout: 20) { sleep(1); b.tap(); sleep(3) }
        XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); sleep(1); XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); usleep(900_000); shot("warm-1"); sleep(2); shot("warm-2"); sleep(45); XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); sleep(1); XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); sleep(2); shot("warm-3")
    }
}
