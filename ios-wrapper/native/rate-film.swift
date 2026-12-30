
/// THE STAR BOX AS SOMEBODY MEETS IT: a medal, its button, then Apple's own box, filmed. Added to PopUps by rate-film.sh and to nothing else.
extension PopUps {
    var stars: Bool {
        let q = NSPredicate(format: "label CONTAINS[c] 'enjoying' OR label CONTAINS[c] 'tap a star'")
        return [app, phone, XCUIApplication(bundleIdentifier: "com.apple.ios.StoreKitUIService")].contains { ($0 == app || $0.state.rawValue > 1) && $0.descendants(matching: .any).matching(q).firstMatch.exists }
    }
    func medal(_ how: String, _ n: String) {
        press("You"); sleep(1); press("Settings"); sleep(2)
        print("FILM", n, "from", Date().timeIntervalSince1970); press("Rate Solva")
        XCTAssertTrue(web("Nice").waitForExistence(timeout: 40), "the medal never came"); sleep(6); shot("f-" + n + "-1-medal"); press(how)
        var up = false; for _ in 0..<20 where !up { usleep(400_000); up = stars }
        sleep(2); shot("f-" + n + "-2-box"); print("FILM", n, "to", Date().timeIntervalSince1970); print("RATE BOX", n, up); XCTAssertTrue(up, "Apple's star box never came up after " + how)
    }
    func test7Film() {
        start(); press("Not now"); sleep(1); medal("Nice", "nice")
        for a in [app, phone] { let b = a.buttons["Not Now"]; if b.exists { b.tap(); break } }
        sleep(2); medal("See shelf", "shelf")
    }
}
