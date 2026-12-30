import UIKit
import Capacitor

/// HOW THE APP STARTS UP, the way Apple asks for it now. An app built with Xcode 27 that starts the old way is closed the moment it opens, and Apple takes nothing built with anything older from April 2027.
/// Capacitor 7 starts the old way, so this is added to both apps by scene.rb. The window comes out of Main.storyboard by itself, since the Info.plist names it, so nothing is made here.
/// Links come here now and no longer to the AppDelegate, so they are handed on to Capacitor as before.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        opened(options.urlContexts)
        options.userActivities.forEach(carry)
    }
    func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) { opened(contexts) }
    func scene(_ scene: UIScene, continue activity: NSUserActivity) { carry(activity) }

    private func opened(_ contexts: Set<UIOpenURLContext>) {
        for c in contexts { _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, open: c.url, options: [.openInPlace: c.options.openInPlace]) }
    }
    private func carry(_ activity: NSUserActivity) {
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, continue: activity) { _ in }
    }
}
