import UIKit
import StoreKit

/// APPLE'S STAR BOX, and the App Store's page for writing a review. The page decides when it is a good moment; Apple decides whether the box is shown at all (three times a year at most, never on TestFlight) and tells nobody. So yes here means it was asked for.
enum SolvaRate {
    static let page = "https://apps.apple.com/app/id6833453418?action=write-review"

    static func ask() -> Bool {
        guard let scene = UIApplication.shared.connectedScenes.first(where: { $0.activationState == .foregroundActive && $0 is UIWindowScene }) as? UIWindowScene else { return false }
        if #available(iOS 16.0, *) { Task { @MainActor in AppStore.requestReview(in: scene) } } else { SKStoreReviewController.requestReview(in: scene) }
        return true
    }

    static func write(_ then: @escaping (Bool) -> Void) {
        guard let u = URL(string: page) else { then(false); return }
        UIApplication.shared.open(u, options: [:], completionHandler: then)
    }
}
