import UIKit
import WebKit
import Capacitor

/// WHERE THE CLOCK AND THE HOME BAR ARE, TOLD TO THE PAGE BY THE APP. The page asks WebKit for it (env(safe-area-inset-top)), and in an app built with Xcode 27 WebKit now and then answers 0 when the phone is slow to open it, and goes on answering 0: "Today" stands under the clock for as long as the app is open, and moving, hiding or taking the page off and putting it back changes nothing. The app always knows, so it says so.
/// Both pages keep the two figures in --safe-t and --safe-b on :root, and what is written on the page itself beats that. The storyboard's page is made one of these by scene.rb.
class EdgeBridge: CAPBridgeViewController {
    private var said = ""

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        let e = view.safeAreaInsets
        guard let web = webView, view.window != nil, e.top > 0 else { return }
        let js = "(function(s){s.setProperty('--safe-t','\(px(e.top))');s.setProperty('--safe-b','\(px(e.bottom))')})(document.documentElement.style)"
        guard js != said else { return }
        said = js
        // for the page still on its way, and for the one that may already be here: whichever comes first, it is told
        web.configuration.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web.evaluateJavaScript(js, completionHandler: nil)
    }
    private func px(_ v: CGFloat) -> String { String(format: "%.2fpx", locale: Locale(identifier: "en_US_POSIX"), Double(v)) }
}
