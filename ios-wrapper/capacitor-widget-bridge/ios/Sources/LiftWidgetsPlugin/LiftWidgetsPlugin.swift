import Foundation
import Capacitor
import UIKit
import UserNotifications
import AVFoundation
import AudioToolbox
import CoreHaptics
import Vision
import ImageIO
import PDFKit
import Photos
import UniformTypeIdentifiers
import Security
#if canImport(WidgetKit)
import WidgetKit
#endif
#if canImport(ActivityKit)
import ActivityKit
#endif
#if canImport(HealthKit)
import HealthKit
#endif
#if canImport(WatchConnectivity)
import WatchConnectivity
#endif

/// Two jobs. setSnapshot writes the little JSON the widgets read into the App Group and asks them to
/// redraw. startRest / endRest hold the rest for the Rest widget, the Watch and its alert. live is the workout as a Live Activity on the Lock Screen.
/// Nothing here reads a set, a weight or a note: the page decides what goes, and it sends counts and names.
@objc(LiftWidgetsPlugin)
public class LiftWidgetsPlugin: CAPPlugin, CAPBridgedPlugin, UIImagePickerControllerDelegate, UINavigationControllerDelegate, UIDocumentPickerDelegate, WCSessionDelegate {
    public let identifier = "LiftWidgetsPlugin"
    public let jsName = "LiftWidgets"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setSnapshot", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startRest", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "endRest", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "live", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "idleSet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "idleClear", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remindSet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "notesSet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthAuth", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthSave", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthWeight", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthReadAuth", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthDay", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "healthWorkouts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readPlan", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "duck", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "haptic", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "keepAwake", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setIcon", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ground", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "watchAct", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shareStory", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shareSticker", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cloudGet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cloudPut", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cloudDrop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openNotes", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "askRate", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "sparePut", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "spareGet", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "spareDrop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "caps", returnType: CAPPluginReturnPromise)
    ]

    // The Watch gets the same snapshot and the rest end time, over WatchConnectivity.
    private var watchCtx: [String: Any] = [:]
    override public func load() {
        // THE REST TONES MUST NOT STOP THE MUSIC: the page's sounds play on top of whatever is playing.
        mixAudio()
        // A TAB CANNOT BE PULLED PAST ITS TOP: the page says so itself from iOS 16, and this is for the one before
        DispatchQueue.main.async { [weak self] in self?.bridge?.webView?.scrollView.bounces = false }
        if let last = UserDefaults.standard.string(forKey: "lift.ground") { DispatchQueue.main.async { [weak self] in self?.paintGround(last) } }
        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in self?.mixAudio() }
        cloudStart()
        // a widget was pressed: what it asked for goes to the page, which may not have been there yet when iOS opened the app for it
        if let u = ApplicationDelegateProxy.shared.lastURL { openTo(u) }
        NotificationCenter.default.addObserver(forName: .capacitorOpenURL, object: nil, queue: .main) { [weak self] n in
            if let o = n.object as? [String: Any], let u = o["url"] as? URL ?? (o["url"] as? NSURL) as URL? { self?.openTo(u) }
        }
        #if canImport(WatchConnectivity)
        if WCSession.isSupported() { WCSession.default.delegate = self; WCSession.default.activate() }
        #endif
    }
    private func openTo(_ u: URL) {
        guard u.scheme == "solvaworkout", let to = u.host, !to.isEmpty else { return }
        notifyListeners("openTo", data: ["to": to], retainUntilConsumed: true)
    }
    private func mixAudio() {
        // set, but not switched on: the page's own sounds never take the music over
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
    }


    // ── The watch: the set you are on goes over, a set done or a workout started comes back.
    @objc func watchAct(_ call: CAPPluginCall) {
        let j = call.getString("json") ?? ""
        toWatch("act", j)
        call.resolve()
    }

    #if canImport(WatchConnectivity)
    public func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {}
    public func sessionDidBecomeInactive(_ session: WCSession) {}
    public func sessionDidDeactivate(_ session: WCSession) { session.activate() }
    public func session(_ session: WCSession, didReceiveMessage message: [String: Any]) {
        DispatchQueue.main.async { self.notifyListeners("watchMsg", data: message, retainUntilConsumed: true) }
    }
    public func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any]) {
        DispatchQueue.main.async { self.notifyListeners("watchMsg", data: userInfo, retainUntilConsumed: true) }
    }
    #endif

    // ── Haptics: a real tap for a tick, a success for a finish, two for a rest that is ready, three hard ones for a rest gone over.
    @objc func haptic(_ call: CAPPluginCall) {
        let kind = call.getString("kind") ?? "tick"
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            switch kind {
            case "success": self.feelDone.notificationOccurred(.success)
            case "ready":
                let g = self.feelMedium; g.impactOccurred()
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.14) { g.impactOccurred() }
            case "over":
                let g = UIImpactFeedbackGenerator(style: .heavy)
                for i in 0..<3 { DispatchQueue.main.asyncAfter(deadline: .now() + Double(i) * 0.16) { g.impactOccurred() } }
            case "medium": self.feelMedium.impactOccurred(); self.feelMedium.prepare()
            case "count": self.shake(0.34)
            case "go": self.shake(0.8)
            // a slide's own tick, the one the wheels in iOS give: a press repeated twenty times a second is a rattle
            case "notch": self.feelNotch.selectionChanged(); self.feelNotch.prepare()
            default: self.feelLight.impactOccurred(); self.feelLight.prepare()
            }
        }
        call.resolve()
    }
    // The whole phone, not a tap: the motor held at full strength, low and deep, with a hard knock at the front of it. A phone that cannot do that gets the buzz it gives for a call.
    private var shaker: CHHapticEngine?
    private func shake(_ secs: TimeInterval) {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { AudioServicesPlaySystemSound(kSystemSoundID_Vibrate); return }
        do {
            let e = try shaker ?? CHHapticEngine()
            if shaker == nil { e.playsHapticsOnly = true; e.isAutoShutdownEnabled = true; shaker = e }
            try e.start()
            let full = CHHapticEventParameter(parameterID: .hapticIntensity, value: 1)
            let knock = CHHapticEvent(eventType: .hapticTransient, parameters: [full, CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.6)], relativeTime: 0)
            let hum = CHHapticEvent(eventType: .hapticContinuous, parameters: [full, CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.2)], relativeTime: 0, duration: secs)
            try e.makePlayer(with: CHHapticPattern(events: [knock, hum], parameters: [])).start(atTime: CHHapticTimeImmediate)
        } catch {
            shaker = nil
            AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
        }
    }
    // Kept, and got ready again after each one: a new one made for every tick comes late, and some never come.
    private lazy var feelLight = UIImpactFeedbackGenerator(style: .light)
    private lazy var feelMedium = UIImpactFeedbackGenerator(style: .medium)
    private lazy var feelNotch = UISelectionFeedbackGenerator()
    private lazy var feelDone = UINotificationFeedbackGenerator()

    // ── The screen stays on while a workout is going.
    @objc func keepAwake(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async { UIApplication.shared.isIdleTimerDisabled = on }
        call.resolve()
    }

    // ── The colour behind the page, which is what shows around the keyboard. Capacitor paints it once from its config, the same in every look; the page says which look is on, and it is kept so the next open starts in it.
    @objc func ground(_ call: CAPPluginCall) {
        let hex = call.getString("color") ?? ""
        guard hex.count == 7, hex.hasPrefix("#"), UInt32(hex.dropFirst(), radix: 16) != nil else { call.resolve(["ok": false]); return }
        UserDefaults.standard.set(hex, forKey: "lift.ground")
        DispatchQueue.main.async { [weak self] in self?.paintGround(hex); call.resolve(["ok": true]) }
    }
    private func paintGround(_ hex: String) {
        guard let v = UInt32(hex.dropFirst(), radix: 16) else { return }
        let c = UIColor(red: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1)
        bridge?.webView?.backgroundColor = c
        bridge?.webView?.scrollView.backgroundColor = c
        if #available(iOS 15.0, *) { bridge?.webView?.underPageBackgroundColor = c }
        bridge?.viewController?.view.backgroundColor = c
        bridge?.viewController?.view.window?.backgroundColor = c
    }

    // ── The Home Screen icon follows the app's colour. An empty name is the one the app ships with. iOS shows its own note each time it changes, so it is only asked when it would really change.
    @objc func setIcon(_ call: CAPPluginCall) {
        let asked = call.getString("name") ?? ""
        let known = ["AppIcon-Violet", "AppIcon-Gold", "AppIcon-Graphite", "AppIcon-Ember", "AppIcon-Green", "AppIcon-Teal", "AppIcon-Pink", "AppIcon-Chocolate", "AppIcon-Solvas"]
        let name: String? = known.contains(asked) ? asked : nil
        DispatchQueue.main.async {
            guard UIApplication.shared.supportsAlternateIcons else { call.resolve(["ok": false]); return }
            if UIApplication.shared.alternateIconName == name { call.resolve(["ok": true]); return }
            UIApplication.shared.setAlternateIconName(name) { err in call.resolve(["ok": err == nil]) }
        }
    }

    // THE REST IS OVER, on a phone that is locked or in another app, and only when the page sends the words for it, which it does only once somebody has said yes to notifications. iOS does not show it while the app is open. Every rest replaces the one before, and the end of a rest or of the workout takes it back.
    // EVERYTHING ABOUT NOTICES IS DONE ON A LINE OF ITS OWN, in the order it was asked for. iOS makes whoever asks wait for its notice service, and every call the page makes comes in on one line: with the service slow to answer, one reminder being booked held the whole app at a black page (seen on a simulated iPhone, never on a real one).
    private static let notes = DispatchQueue(label: "app.solva.notes", qos: .utility)
    private func cancelRestNote() {
        Self.notes.async {
            let center = UNUserNotificationCenter.current()
            center.removePendingNotificationRequests(withIdentifiers: ["lift.rest.over"])
            center.removeDeliveredNotifications(withIdentifiers: ["lift.rest.over"])
        }
    }
    private func bookRestNote(_ endMs: Double, _ body: String) {
        cancelRestNote()
        let wait = endMs / 1000 - Date().timeIntervalSince1970
        guard !body.isEmpty, wait > 1 else { return }
        let content = UNMutableNotificationContent()
        content.title = "Rest is over"
        content.body = body
        content.sound = .default
        Self.notes.async {
            let left = endMs / 1000 - Date().timeIntervalSince1970
            guard left > 1 else { return }
            UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "lift.rest.over", content: content, trigger: UNTimeIntervalNotificationTrigger(timeInterval: left, repeats: false)))
        }
    }


    // ── A story: the card's video goes straight into Instagram's or Facebook's story editor as the background, or into the share sheet.
    @objc func shareStory(_ call: CAPPluginCall) {
        guard let b64 = call.getString("data"), let data = Data(base64Encoded: b64) else { call.reject("no video"); return }
        let kind = call.getString("kind") ?? "sheet"
        let ext = call.getString("ext") ?? "mp4"
        let appId = (call.getString("appId") ?? "").isEmpty ? (Bundle.main.bundleIdentifier ?? "") : (call.getString("appId") ?? "")
        // SAVE: the video goes into Photos (add only: the app can put a video there and cannot read anything back)
        // TIKTOK has no way in for an app that is not registered with it, so the closest thing there is: the video goes into Photos and TikTok opens, ready to pick it.
        if kind == "save" || kind == "tiktok" {
            let tmp = FileManager.default.temporaryDirectory.appendingPathComponent("solva-story-\(Int(Date().timeIntervalSince1970))." + ext)
            do { try data.write(to: tmp) } catch { call.resolve(["ok": false]); return }
            PHPhotoLibrary.requestAuthorization(for: .addOnly) { st in
                guard st == .authorized || st == .limited else { call.resolve(["ok": false, "denied": true]); return }
                PHPhotoLibrary.shared().performChanges({ PHAssetChangeRequest.creationRequestForAssetFromVideo(atFileURL: tmp) }) { ok, _ in
                    try? FileManager.default.removeItem(at: tmp)
                    if kind == "tiktok" && ok {
                        DispatchQueue.main.async {
                            if let u = URL(string: "tiktok://"), UIApplication.shared.canOpenURL(u) { UIApplication.shared.open(u, options: [:]) { o in call.resolve(["ok": true, "opened": o]) } }
                            else { call.resolve(["ok": true, "opened": false]) }
                        }
                    } else { call.resolve(["ok": ok]) }
                }
            }
            return
        }
        DispatchQueue.main.async {
            if kind == "instagram" || kind == "facebook" {
                let scheme = kind == "instagram" ? "instagram-stories" : "facebook-stories"
                let key = kind == "instagram" ? "com.instagram.sharedSticker.backgroundVideo" : "com.facebook.sharedSticker.backgroundVideo"
                if let url = URL(string: scheme + "://share?source_application=" + appId), UIApplication.shared.canOpenURL(url) {
                    var item: [String: Any] = [key: data]
                    if kind == "facebook" { item["com.facebook.sharedSticker.appID"] = appId }
                    UIPasteboard.general.setItems([item], options: [.expirationDate: Date().addingTimeInterval(300)])
                    UIApplication.shared.open(url, options: [:]) { _ in call.resolve(["ok": true, "via": kind]) }
                    return
                }
            }
            // the other app is not there (or this is the share sheet): the phone's own sheet, with the video as a file
            let tmp = FileManager.default.temporaryDirectory.appendingPathComponent("solva-story." + ext)
            try? data.write(to: tmp)
            guard let vc = self.bridge?.viewController else { call.resolve(["ok": false]); return }
            let sheet = UIActivityViewController(activityItems: [tmp], applicationActivities: nil)
            if let pop = sheet.popoverPresentationController { pop.sourceView = vc.view; pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.maxY - 40, width: 1, height: 1) }
            sheet.completionWithItemsHandler = { _, done, _, _ in call.resolve(["ok": done, "via": "sheet"]) }
            vc.present(sheet, animated: true)
        }
    }

    // ── A sticker: a see-through picture that goes on top of a story, into Instagram's own editor to be moved and resized there, or on to the clipboard to paste.
    @objc func shareSticker(_ call: CAPPluginCall) {
        guard let b64 = call.getString("data"), let data = Data(base64Encoded: b64) else { call.reject("no picture"); return }
        let kind = call.getString("kind") ?? "sheet"
        let appId = (call.getString("appId") ?? "").isEmpty ? (Bundle.main.bundleIdentifier ?? "") : (call.getString("appId") ?? "")
        DispatchQueue.main.async {
            if kind == "copy" {
                UIPasteboard.general.setItems([["public.png": data]])
                call.resolve(["ok": true, "via": "copy"])
                return
            }
            if kind == "instagram", let url = URL(string: "instagram-stories://share?source_application=" + appId), UIApplication.shared.canOpenURL(url) {
                // The same item is an ordinary picture as well, so if Instagram opens without the sticker it can still be pasted.
                let item: [String: Any] = [
                    "com.instagram.sharedSticker.stickerImage": data,
                    "com.instagram.sharedSticker.backgroundTopColor": "#1C1C20",
                    "com.instagram.sharedSticker.backgroundBottomColor": "#0B0B0D",
                    "public.png": data
                ]
                UIPasteboard.general.setItems([item], options: [.expirationDate: Date().addingTimeInterval(600)])
                UIApplication.shared.open(url, options: [:]) { ok in call.resolve(["ok": ok, "via": "instagram"]) }
                return
            }
            // no Instagram on this phone: the phone's own sheet, with the picture as a file
            let tmp = FileManager.default.temporaryDirectory.appendingPathComponent("solva-sticker.png")
            try? data.write(to: tmp)
            guard let vc = self.bridge?.viewController else { call.resolve(["ok": false]); return }
            let sheet = UIActivityViewController(activityItems: [tmp], applicationActivities: nil)
            if let pop = sheet.popoverPresentationController { pop.sourceView = vc.view; pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.maxY - 40, width: 1, height: 1) }
            sheet.completionWithItemsHandler = { _, done, _, _ in call.resolve(["ok": done, "via": "sheet"]) }
            vc.present(sheet, animated: true)
        }
    }

    /// The music dips while a rest tone plays and comes back on its own: it is lowered, never stopped.
    @objc func duck(_ call: CAPPluginCall) {
        let ms = min(max(call.getDouble("ms") ?? 1200, 200), 4000)
        let s = AVAudioSession.sharedInstance()
        try? s.setCategory(.playback, mode: .default, options: [.mixWithOthers, .duckOthers])
        try? s.setActive(true, options: [])
        DispatchQueue.main.asyncAfter(deadline: .now() + ms / 1000) {
            try? s.setActive(false, options: .notifyOthersOnDeactivation)
            try? s.setCategory(.playback, mode: .default, options: [.mixWithOthers])
        }
        call.resolve()
    }

    private func toWatch(_ k: String, _ v: Any?) {
        #if canImport(WatchConnectivity)
        guard WCSession.isSupported() else { return }
        if let v = v { watchCtx[k] = v } else { watchCtx.removeValue(forKey: k) }
        let s = WCSession.default
        if s.activationState == .activated && s.isWatchAppInstalled { try? s.updateApplicationContext(watchCtx) }
        #endif
    }

    private var groupId: String { "group." + (Bundle.main.bundleIdentifier ?? "") }

    /// WHAT THIS BUILD HAS BEEN SIGNED FOR. Health needs its capability on the app and a Health call without it does not fail, it crashes the app, so the build says (LiftCaps in its Info.plist) and the page offers Health only when it is true. The App Group is asked of the system itself: if the shared container opens, the widgets can be handed their data.
    @objc func caps(_ call: CAPPluginCall) {
        let health = (Bundle.main.object(forInfoDictionaryKey: "LiftCaps") as? Bool) ?? false
        let group = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: groupId) != nil
        let version = (Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String) ?? ""
        // Continue with Apple, only in a build signed for it (LiftApple in its Info.plist), as Health and iCloud are: without it Apple's box says the app cannot
        let apple = (Bundle.main.object(forInfoDictionaryKey: "LiftApple") as? Bool) ?? false
        call.resolve(["health": health, "group": group, "cloud": cloudOn, "apple": apple, "version": version])
    }

    // ── THE SPARE. The page keeps everything in its own storage, which iPhone may clear when it is short of room. So a copy is kept here as well, in a file of the app's own that it never clears: today's, and the last of each of the two days before. It stays on this phone: not in iCloud and not in a backup, since the cycle and body weight are in it.
    private let spareLine = DispatchQueue(label: "solva.spare")
    private func spareFile(_ i: Int) -> URL? {
        guard let up = try? FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true) else { return nil }
        let dir = up.appendingPathComponent("SolvaSpare", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("\(i).json")
    }
    /// less: this one has fewer workouts in it than the last, so the last is put by even on the same day
    @objc func sparePut(_ call: CAPPluginCall) {
        guard let json = call.getString("json"), json.utf8.count > 2 else { call.resolve(["ok": false]); return }
        let less = call.getBool("less") ?? false, n = call.getInt("n") ?? 0, take = call.getBool("take") ?? false
        // often asked for as the app is put away: a few seconds are asked for so that both are finished
        let hold = UIApplication.shared.beginBackgroundTask(withName: "solva.spare")
        spareLine.async { [weak self] in
            defer { UIApplication.shared.endBackgroundTask(hold) }
            let left = self?.safePut(json, n, take) ?? false
            guard let self = self, var a = self.spareFile(0), let b = self.spareFile(1), let c = self.spareFile(2) else { call.resolve(["ok": false]); return }
            let fm = FileManager.default
            if let d = (try? fm.attributesOfItem(atPath: a.path))?[.modificationDate] as? Date, less || !Calendar.current.isDateInToday(d) {
                try? fm.removeItem(at: c); try? fm.moveItem(at: b, to: c); try? fm.copyItem(at: a, to: b)
            }
            do {
                try Data(json.utf8).write(to: a, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
                var v = URLResourceValues(); v.isExcludedFromBackup = true
                try? a.setResourceValues(v)
                call.resolve(["ok": true, "left": left])
            } catch { call.resolve(["ok": false, "left": left]) }
        }
    }
    @objc func spareGet(_ call: CAPPluginCall) {
        let i = max(0, min(3, call.getInt("i") ?? 0))
        spareLine.async { [weak self] in
            if i == 3 {
                let (json, why) = self?.safeGet() ?? (nil, "busy")
                if let t = json { call.resolve(["ok": true, "json": t]) } else { call.resolve(["ok": false, "why": why]) }
                return
            }
            guard let f = self?.spareFile(i), let d = try? Data(contentsOf: f), let t = String(data: d, encoding: .utf8) else { call.resolve(["ok": false]); return }
            call.resolve(["ok": true, "json": t])
        }
    }
    /// Delete everything, pressed and answered: the three files and the safe. ok only once the safe is really empty.
    @objc func spareDrop(_ call: CAPPluginCall) {
        spareLine.async { [weak self] in
            guard let self = self else { call.resolve(["ok": false]); return }
            for i in 0..<3 { if let f = self.spareFile(i) { try? FileManager.default.removeItem(at: f) } }
            let st = SecItemDelete(self.safeItem as CFDictionary)
            let gone = st == errSecSuccess || st == errSecItemNotFound
            if gone { UserDefaults.standard.set(true, forKey: Self.safeMine) }
            call.resolve(["ok": gone])
        }
    }

    // ── THE SAFE. The files above go when the app is deleted. The iPhone's Keychain normally keeps what is in it, so the same copy, packed small, is kept there too: put back on the same iPhone, Solva opens as it was left. It never leaves the phone (ThisDeviceOnly: not in iCloud Keychain, and not to a new phone from a backup).
    // Apple has never promised that it outlives the app, so nothing here depends on it: no copy is a new phone, and starts as one.
    // A COPY NOBODY HAS BROUGHT BACK YET IS NEVER WRITTEN OVER BY A SMALLER ONE. Read a moment too early the Keychain can say no, and somebody would then begin again on top of years of workouts. So until this install has written once, a copy with more workouts in it stays, and the page is told (left) and fetches it.
    private static let safeMine = "solva.safe.mine"
    private var safeItem: [String: Any] { [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "solva.safe", kSecAttrAccount as String: "all"] }
    /// true: there is a copy here with more in it than this one, and it was left alone
    private func safePut(_ json: String, _ n: Int, _ take: Bool) -> Bool {
        let own = UserDefaults.standard.bool(forKey: Self.safeMine)
        if !own && !take {
            var q = safeItem, out: CFTypeRef?
            q[kSecReturnAttributes as String] = true
            switch SecItemCopyMatching(q as CFDictionary, &out) {
            case errSecItemNotFound: break
            case errSecSuccess:
                let had = Int((out as? [String: Any])?[kSecAttrComment as String] as? String ?? "") ?? 0
                if had > n { return true }
            default: return false // it cannot be looked at just now, so it is not touched either
            }
        }
        guard let packed = try? (Data(json.utf8) as NSData).compressed(using: .lzma), packed.length < 4_000_000 else { return false }
        let what: [String: Any] = [kSecValueData as String: packed as Data, kSecAttrComment as String: "\(n)", kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly]
        var st = SecItemUpdate(safeItem as CFDictionary, what as CFDictionary)
        if st == errSecItemNotFound { st = SecItemAdd(safeItem.merging(what) { $1 } as CFDictionary, nil) }
        if st == errSecSuccess { UserDefaults.standard.set(true, forKey: Self.safeMine) } else { NSLog("Solva: the safe said %d", Int(st)) }
        return false
    }
    /// The copy, or why there is none: "none", or "busy" when the Keychain would not say. Handed out, it is not this install's to write over until the page has as many workouts as it had
    private func safeGet() -> (String?, String) {
        var q = safeItem
        q[kSecReturnData as String] = true
        for go in 0..<4 {
            var out: CFTypeRef?
            let st = SecItemCopyMatching(q as CFDictionary, &out)
            if st == errSecItemNotFound { return (nil, "none") }
            if st == errSecSuccess {
                UserDefaults.standard.set(false, forKey: Self.safeMine)
                guard let d = out as? Data, let raw = try? (d as NSData).decompressed(using: .lzma) else { return (nil, "spoiled") }
                return (String(data: raw as Data, encoding: .utf8), "spoiled")
            }
            NSLog("Solva: the safe said %d", Int(st))
            if go < 3 { usleep(180_000) }
        }
        UserDefaults.standard.set(false, forKey: Self.safeMine)
        return (nil, "busy")
    }

    // ── SIGNING IN: Apple's box or Google's page, one at a time (SolvaSignIn.swift). The page is given what they signed and takes it to the server.
    private var signer: SolvaSignIn?
    @objc func signIn(_ call: CAPPluginCall) {
        let apple = (call.getString("p") ?? "") == "a", client = call.getString("client") ?? ""
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let w = self.bridge?.viewController?.view.window, self.signer == nil else { call.resolve(["ok": false, "why": "fail"]); return }
            let s = SolvaSignIn(window: w)
            self.signer = s
            let then: ([String: Any]) -> Void = { [weak self] r in self?.signer = nil; call.resolve(r) }
            if apple { s.apple(then) } else { s.google(client, then) }
        }
    }
    // iPhone asks about notifications ONCE. After a no, the only way back is Solva's own page in the iPhone's Settings, and this opens it.
    @objc func openNotes(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            var at = UIApplication.openSettingsURLString
            if #available(iOS 16.0, *) { at = UIApplication.openNotificationSettingsURLString }
            guard let u = URL(string: at) else { call.resolve(["ok": false]); return }
            UIApplication.shared.open(u, options: [:]) { ok in call.resolve(["ok": ok]) }
        }
    }

    // A rating: Apple's own box, or with page: true the App Store's page for writing one (SolvaRate.swift)
    @objc func askRate(_ call: CAPPluginCall) {
        let page = call.getBool("page") ?? false
        DispatchQueue.main.async {
            if page { SolvaRate.write { ok in call.resolve(["ok": ok]) } } else { call.resolve(["ok": SolvaRate.ask()]) }
        }
    }

    // ── iCloud backup: one entry in the person's own iCloud key-value store, which outlives the app being deleted. The page decides what goes (never health data); here it is only packed small and kept.
    // Only in a build signed for it: the build says so (LiftCloud in its Info.plist), as it does for Health.
    private var cloudOn: Bool { (Bundle.main.object(forInfoDictionaryKey: "LiftCloud") as? Bool) ?? false }
    private let cloudKey = "lift.backup"
    private func cloudStart() {
        guard cloudOn else { return }
        let store = NSUbiquitousKeyValueStore.default
        NotificationCenter.default.addObserver(forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: store, queue: .main) { [weak self] note in
            let why = (note.userInfo?[NSUbiquitousKeyValueStoreChangeReasonKey] as? Int) ?? -1
            self?.notifyListeners("cloudChange", data: ["why": why == NSUbiquitousKeyValueStoreQuotaViolationChange ? "full" : "new"], retainUntilConsumed: true)
        }
        NotificationCenter.default.addObserver(forName: UIApplication.willEnterForegroundNotification, object: nil, queue: .main) { _ in NSUbiquitousKeyValueStore.default.synchronize() }
        store.synchronize()
    }

    /// What the copy says about itself, and with all: true the copy too.
    @objc func cloudGet(_ call: CAPPluginCall) {
        guard cloudOn else { call.resolve(["ok": false]); return }
        let kept = NSUbiquitousKeyValueStore.default.dictionary(forKey: cloudKey)
        var out: [String: Any] = ["ok": true, "meta": (kept?["meta"] as? String) ?? ""]
        if call.getBool("all") ?? false, let packed = kept?["z"] as? Data,
           let raw = try? (packed as NSData).decompressed(using: .lzma), let json = String(data: raw as Data, encoding: .utf8) {
            out["json"] = json
        }
        call.resolve(out)
    }

    /// Keeps the copy, unless the one there came from another install and nobody has said to replace it. iCloud gives an app 1 MB in all, so anything near it is refused here rather than dropped there.
    @objc func cloudPut(_ call: CAPPluginCall) {
        guard cloudOn, let json = call.getString("json"), let meta = call.getString("meta"), let dev = call.getString("dev") else { call.resolve(["ok": false, "why": "off"]); return }
        let store = NSUbiquitousKeyValueStore.default
        if !(call.getBool("take") ?? false), let kept = store.dictionary(forKey: cloudKey), let owner = kept["dev"] as? String, owner != dev {
            call.resolve(["ok": false, "why": "held", "meta": (kept["meta"] as? String) ?? ""]); return
        }
        guard let packed = try? (Data(json.utf8) as NSData).compressed(using: .lzma) else { call.resolve(["ok": false, "why": "pack"]); return }
        guard packed.length < 900_000 else { call.resolve(["ok": false, "why": "big"]); return }
        store.set(["dev": dev, "meta": meta, "z": packed as Data] as [String: Any], forKey: cloudKey)
        call.resolve(["ok": store.synchronize(), "size": packed.length])
    }

    @objc func cloudDrop(_ call: CAPPluginCall) {
        guard cloudOn else { call.resolve(["ok": false]); return }
        NSUbiquitousKeyValueStore.default.removeObject(forKey: cloudKey)
        NSUbiquitousKeyValueStore.default.synchronize()
        call.resolve(["ok": true])
    }

    @objc func setSnapshot(_ call: CAPPluginCall) {
        guard let json = call.getString("json") else { call.reject("no snapshot"); return }
        UserDefaults(suiteName: groupId)?.set(json, forKey: "lift.snapshot")
        toWatch("snap", json)
        #if canImport(WidgetKit)
        if #available(iOS 14.0, *) { WidgetCenter.shared.reloadAllTimelines() }
        #endif
        call.resolve()
    }

    /// The rest between sets, written where the Rest widget reads it (an end time, what is next, the colour), and cleared when it is over.
    private func saveRest(_ ms: Double, _ next: String, _ accent: String) {
        let d = UserDefaults(suiteName: groupId)
        if ms > 0, let data = try? JSONSerialization.data(withJSONObject: ["end": ms, "next": next, "accent": accent]), let s = String(data: data, encoding: .utf8) {
            d?.set(s, forKey: "lift.rest")
        } else { d?.removeObject(forKey: "lift.rest") }
        #if canImport(WidgetKit)
        if #available(iOS 14.0, *) { WidgetCenter.shared.reloadAllTimelines() }
        #endif
    }

    @objc func startRest(_ call: CAPPluginCall) {
        saveRest(call.getDouble("end") ?? 0, call.getString("next") ?? "", call.getString("accent") ?? "#e1d4c2")
        bookRestNote(call.getDouble("end") ?? 0, call.getString("note") ?? "")
        let ms = call.getDouble("end") ?? 0, startMs = call.getDouble("start") ?? 0
        if ms > Date().timeIntervalSince1970 * 1000 {
            toWatch("next", call.getString("next") ?? "")
            toWatch("restStart", startMs > 0 && startMs < ms ? startMs : Date().timeIntervalSince1970 * 1000); toWatch("restEnd", ms)
        }
        call.resolve()
    }

    // A FORGOTTEN WORKOUT: ten minutes after the last set a notice asks if it was forgotten. It is scheduled with the phone, because a page that is closed runs nothing, and it is replaced by the next set and taken back when the workout ends. The page says what it reads; nothing is kept here. The first time, the phone asks for permission to show it.
    @objc func idleSet(_ call: CAPPluginCall) {
        guard let at = call.getDouble("at"), let title = call.getString("title"), let body = call.getString("body") else { call.reject("bad notice"); return }
        Self.notes.async { self.bookIdle(at, title, body) }
        call.resolve()
    }

    private func bookIdle(_ at: Double, _ title: String, _ body: String) {
        let center = UNUserNotificationCenter.current()
        let schedule = {
            center.removePendingNotificationRequests(withIdentifiers: ["lift.idle"])
            let wait = at / 1000 - Date().timeIntervalSince1970
            guard wait > 1 else { return }
            let content = UNMutableNotificationContent()
            content.title = title
            content.body = body
            content.sound = .default
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval: wait, repeats: false)
            center.add(UNNotificationRequest(identifier: "lift.idle", content: content, trigger: trigger))
        }
        center.getNotificationSettings { s in
            switch s.authorizationStatus {
            case .notDetermined:
                center.requestAuthorization(options: [.alert, .sound]) { ok, _ in if ok { schedule() } }
            case .authorized, .provisional, .ephemeral:
                schedule()
            default:
                break
            }
        }
    }

    @objc func idleClear(_ call: CAPPluginCall) {
        Self.notes.async {
            let center = UNUserNotificationCenter.current()
            center.removePendingNotificationRequests(withIdentifiers: ["lift.idle"])
            center.removeDeliveredNotifications(withIdentifiers: ["lift.idle"])
        }
        call.resolve()
    }

    // THE CYCLE REMINDER: up to two dated notices, booked with the phone and worded by the page. Every call replaces the ones before it, so an empty list takes them all back. Permission is asked only when the switch is pressed ("ask"), and ok says whether they can be shown.
    @objc func remindSet(_ call: CAPPluginCall) { bookNotes(call, ["lift.cycle.0", "lift.cycle.1"]) }

    // THE TWO ALERTS ABOUT YOUR TRAINING (a workout day, the week closing on Sunday), booked and worded the same way and kept apart from the cycle's, so neither list takes the other's back.
    @objc func notesSet(_ call: CAPPluginCall) { bookNotes(call, (0..<12).map { "lift.note.\($0)" }) }

    private func bookNotes(_ call: CAPPluginCall, _ ids: [String]) {
        let items = (call.getArray("items") ?? []).compactMap { $0 as? [String: Any] }
        let ask = call.getBool("ask") ?? false
        Self.notes.async { self.bookNotes(call, ids, items, ask) }
    }

    private func bookNotes(_ call: CAPPluginCall, _ ids: [String], _ items: [[String: Any]], _ ask: Bool) {
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: ids)
        if items.isEmpty { center.removeDeliveredNotifications(withIdentifiers: ids) }
        let book = {
            for (i, it) in items.prefix(ids.count).enumerated() {
                guard let at = (it["at"] as? NSNumber)?.doubleValue, let title = it["title"] as? String, let body = it["body"] as? String else { continue }
                let day = Date(timeIntervalSince1970: at / 1000)
                guard day.timeIntervalSinceNow > 1 else { continue }
                let content = UNMutableNotificationContent()
                content.title = title
                content.body = body
                content.sound = .default
                let when = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: day)
                center.add(UNNotificationRequest(identifier: ids[i], content: content, trigger: UNCalendarNotificationTrigger(dateMatching: when, repeats: false)))
            }
        }
        center.getNotificationSettings { s in
            switch s.authorizationStatus {
            case .notDetermined:
                guard ask else { call.resolve(["ok": false]); return }
                center.requestAuthorization(options: [.alert, .sound]) { ok, _ in
                    if ok { book() }
                    call.resolve(["ok": ok])
                }
            case .authorized, .provisional, .ephemeral:
                book()
                call.resolve(["ok": true])
            default:
                // said no before: iPhone will not show its box again
                call.resolve(["ok": false, "why": "off"])
            }
        }
    }

    @objc func endRest(_ call: CAPPluginCall) {
        saveRest(0, "", "")
        toWatch("restEnd", 0.0)
        cancelRestNote()
        call.resolve()
    }

    // ── THE WORKOUT ON THE LOCK SCREEN (native/LiftWidgets/WorkoutCard.swift draws it). One card from the first set to the last: the page hands over what it says, all of it worded, and this puts it up, changes it, or leaves how it went there for an hour.
    // Done one after another: two at once could put up two cards, or bring back one that had just been taken away.
    private var liveLast: Task<Void, Never>?
    @objc func live(_ call: CAPPluginCall) {
        #if canImport(ActivityKit)
        if #available(iOS 16.2, *) {
            let k = call.getString("k") ?? "", began = Date(timeIntervalSince1970: (call.getDouble("began") ?? 0) / 1000)
            let rs = call.getDouble("rs") ?? 0, re = call.getDouble("re") ?? 0, rest = re > rs && rs > 0 && re > Date().timeIntervalSince1970 * 1000
            var s = LiftRestAttributes.ContentState(end: rest ? Date(timeIntervalSince1970: re / 1000) : began, next: call.getString("next") ?? "", start: rest ? Date(timeIntervalSince1970: rs / 1000) : began)
            s.began = began; s.k = k; s.look = call.getString("look"); s.name = call.getString("name")
            s.sets = (call.getArray("sets") ?? []).compactMap { ($0 as? NSNumber)?.intValue }; s.hs = (call.getArray("hs") ?? []).compactMap { ($0 as? NSNumber)?.intValue }; s.at = call.getInt("at"); s.now = call.getString("now")
            s.time = call.getString("time"); s.sum = call.getString("sum"); s.prs = call.getInt("prs"); s.done = call.getInt("done"); s.of = call.getInt("of")
            let content = ActivityContent(state: s, staleDate: rest ? s.end : nil), before = liveLast
            liveLast = Task {
                await before?.value
                var ok = true
                // one that is over is still in the list for as long as it can be seen
                let all = Activity<LiftRestAttributes>.activities, up = all.filter { $0.activityState == .active || $0.activityState == .stale }
                if k == "set" {
                    if let a = up.first {
                        await a.update(content)
                        for b in up.dropFirst() { await b.end(nil, dismissalPolicy: .immediate) }
                    } else if ActivityAuthorizationInfo().areActivitiesEnabled {
                        // only an app that is open may put one up; from the Watch with the phone away it waits for the app to be opened
                        // iOS also turns it away while one of its own boxes is over the app. The page is told, and asks again
                        ok = (try? Activity.request(attributes: LiftRestAttributes(title: "Workout", accent: ""), content: content, pushType: nil)) != nil
                        for b in all { await b.end(nil, dismissalPolicy: .immediate) }
                    }
                } else if k == "fin" || k == "cut" {
                    for (i, a) in up.enumerated() { await a.end(content, dismissalPolicy: i == 0 ? .after(Date().addingTimeInterval(3600)) : .immediate) }
                } else {
                    for a in up { await a.end(nil, dismissalPolicy: .immediate) }
                }
                call.resolve(["up": ok])
            }
            return
        }
        #endif
        call.resolve()
    }

    // ── Apple Health: a strength workout goes in (start, end, name) and the latest body weight comes out.
    #if canImport(HealthKit)
    private let hs = HKHealthStore()
    #endif

    @objc func healthAuth(_ call: CAPPluginCall) {
        #if canImport(HealthKit)
        guard HKHealthStore.isHealthDataAvailable(), let mass = HKObjectType.quantityType(forIdentifier: .bodyMass) else { NSLog("SolvaHealth: there is no Health on this device"); call.resolve(["ok": false]); return }
        hs.requestAuthorization(toShare: [HKObjectType.workoutType()], read: [mass]) { ok, err in
            // why Apple would not ask, in the phone's own log and nowhere else
            if let e = err as NSError? { NSLog("SolvaHealth: %@ %d %@", e.domain, e.code, e.localizedDescription) }
            // Apple gives its own sheet a few seconds to come up and then calls it off (100, "Authorization session timed out"): nobody has been asked anything, so the page is told that and asks again if it is still there to
            if !ok, (err as NSError?)?.code == 100 { call.resolve(["ok": false, "why": "slow"]); return }
            // `ok` is only that Apple asked, whatever was answered: Don't Allow came back as yes, and the app said Health was on while nothing was ever saved. Whether a workout may be written is asked for by itself. (Reading is never told, by Apple's rule.)
            let may = self.hs.authorizationStatus(for: HKObjectType.workoutType()) == .sharingAuthorized
            NSLog("SolvaHealth: asked %d, may save %d", ok ? 1 : 0, may ? 1 : 0)
            call.resolve(["ok": ok && may, "why": ok && !may ? "off" : ""])
        }
        #else
        call.resolve(["ok": false])
        #endif
    }

    @objc func healthSave(_ call: CAPPluginCall) {
        #if canImport(HealthKit)
        guard HKHealthStore.isHealthDataAvailable() else { call.resolve(["ok": false]); return }
        let s = Date(timeIntervalSince1970: (call.getDouble("start") ?? 0) / 1000)
        var e = Date(timeIntervalSince1970: (call.getDouble("end") ?? 0) / 1000)
        if e <= s { e = s.addingTimeInterval(60) }
        let cfg = HKWorkoutConfiguration()
        cfg.activityType = .traditionalStrengthTraining
        let b = HKWorkoutBuilder(healthStore: hs, configuration: cfg, device: .local())
        b.beginCollection(withStart: s) { ok, _ in
            guard ok else { call.resolve(["ok": false]); return }
            b.endCollection(withEnd: e) { ok2, _ in
                guard ok2 else { call.resolve(["ok": false]); return }
                b.finishWorkout { w, _ in call.resolve(["ok": w != nil]) }
            }
        }
        #else
        call.resolve(["ok": false])
        #endif
    }

    @objc func healthWeight(_ call: CAPPluginCall) {
        #if canImport(HealthKit)
        guard HKHealthStore.isHealthDataAvailable(), let mass = HKObjectType.quantityType(forIdentifier: .bodyMass) else { call.resolve([:]); return }
        let q = HKSampleQuery(sampleType: mass, predicate: nil, limit: 1, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)]) { _, r, _ in
            guard let m = r?.first as? HKQuantitySample else { call.resolve([:]); return }
            call.resolve(["kg": m.quantity.doubleValue(for: .gramUnit(with: .kilo)), "t": m.endDate.timeIntervalSince1970 * 1000])
        }
        hs.execute(q)
        #else
        call.resolve([:])
        #endif
    }

    // ── Health insights: today against your own thirty days. Read only, kept in memory by the page and never stored or sent.
    @objc func healthReadAuth(_ call: CAPPluginCall) {
        #if canImport(HealthKit)
        guard HKHealthStore.isHealthDataAvailable() else { call.resolve(["ok": false]); return }
        var read = Set<HKObjectType>()
        let ids: [HKQuantityTypeIdentifier] = [.stepCount, .activeEnergyBurned, .appleExerciseTime, .distanceWalkingRunning, .restingHeartRate, .heartRateVariabilitySDNN]
        for id in ids { if let t = HKObjectType.quantityType(forIdentifier: id) { read.insert(t) } }
        if let sl = HKObjectType.categoryType(forIdentifier: .sleepAnalysis) { read.insert(sl) }
        // asked for only when a Garmin is being set up: the runs and rides, and how far they went
        if call.getBool("workouts") ?? false {
            read.insert(HKObjectType.workoutType())
            for id in [HKQuantityTypeIdentifier.distanceCycling, .distanceSwimming] { if let t = HKObjectType.quantityType(forIdentifier: id) { read.insert(t) } }
        }
        hs.requestAuthorization(toShare: [], read: read) { ok, _ in call.resolve(["ok": ok]) }
        #else
        call.resolve(["ok": false])
        #endif
    }

    @objc func healthDay(_ call: CAPPluginCall) {
        #if canImport(HealthKit)
        guard HKHealthStore.isHealthDataAvailable() else { call.resolve(["ok": false]); return }
        let cal = Calendar.current
        let start0 = cal.startOfDay(for: Date())
        let from = cal.date(byAdding: .day, value: -30, to: start0) ?? start0
        let box = NSMutableDictionary()
        box["ok"] = true
        let lock = NSLock()
        let group = DispatchGroup()
        func put(_ k: String, _ v: Any) { lock.lock(); box[k] = v; lock.unlock() }
        let window = HKQuery.predicateForSamples(withStart: from, end: nil, options: [])

        // a day's total, for today and as the average of the days before it
        let sums: [(String, HKQuantityTypeIdentifier, HKUnit)] = [
            ("steps", .stepCount, HKUnit.count()),
            ("energy", .activeEnergyBurned, HKUnit.kilocalorie()),
            ("exercise", .appleExerciseTime, HKUnit.minute()),
            ("distance", .distanceWalkingRunning, HKUnit.meterUnit(with: .kilo))
        ]
        for (key, id, unit) in sums {
            guard let t = HKObjectType.quantityType(forIdentifier: id) else { continue }
            group.enter()
            let q = HKStatisticsCollectionQuery(quantityType: t, quantitySamplePredicate: window, options: .cumulativeSum, anchorDate: start0, intervalComponents: DateComponents(day: 1))
            q.initialResultsHandler = { _, res, _ in
                var vals: [Double] = []
                res?.enumerateStatistics(from: from, to: Date()) { st, _ in vals.append(st.sumQuantity()?.doubleValue(for: unit) ?? 0) }
                let todayV = vals.last ?? 0
                let prev = Array(vals.dropLast())
                let avg = prev.isEmpty ? 0 : prev.reduce(0, +) / Double(prev.count)
                put(key, todayV); put(key + "Avg", avg)
                group.leave()
            }
            hs.execute(q)
        }

        // the latest reading, and the thirty day average to set it against
        let spot: [(String, HKQuantityTypeIdentifier, HKUnit)] = [
            ("rhr", .restingHeartRate, HKUnit.count().unitDivided(by: HKUnit.minute())),
            ("hrv", .heartRateVariabilitySDNN, HKUnit.secondUnit(with: .milli))
        ]
        for (key, id, unit) in spot {
            guard let t = HKObjectType.quantityType(forIdentifier: id) else { continue }
            group.enter()
            let latest = HKSampleQuery(sampleType: t, predicate: nil, limit: 1, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)]) { _, r, _ in
                if let m = r?.first as? HKQuantitySample { put(key, m.quantity.doubleValue(for: unit)) }
                group.leave()
            }
            hs.execute(latest)
            group.enter()
            let avgQ = HKStatisticsQuery(quantityType: t, quantitySamplePredicate: window, options: .discreteAverage) { _, st, _ in
                if let v = st?.averageQuantity()?.doubleValue(for: unit) { put(key + "Avg", v) }
                group.leave()
            }
            hs.execute(avgQ)
        }

        // last night: from six the evening before
        if let sl = HKObjectType.categoryType(forIdentifier: .sleepAnalysis) {
            group.enter()
            let since = cal.date(byAdding: .hour, value: -6, to: start0) ?? start0
            let sq = HKSampleQuery(sampleType: sl, predicate: HKQuery.predicateForSamples(withStart: since, end: nil, options: []), limit: HKObjectQueryNoLimit, sortDescriptors: nil) { _, r, _ in
                var deep = 0.0, rem = 0.0, core = 0.0, awake = 0.0, other = 0.0
                for x in (r as? [HKCategorySample]) ?? [] {
                    let m = x.endDate.timeIntervalSince(x.startDate) / 60
                    if #available(iOS 16.0, *) {
                        switch x.value {
                        case HKCategoryValueSleepAnalysis.asleepDeep.rawValue: deep += m
                        case HKCategoryValueSleepAnalysis.asleepREM.rawValue: rem += m
                        case HKCategoryValueSleepAnalysis.asleepCore.rawValue: core += m
                        case HKCategoryValueSleepAnalysis.awake.rawValue: awake += m
                        case HKCategoryValueSleepAnalysis.asleepUnspecified.rawValue: other += m
                        default: break
                        }
                    } else if x.value == HKCategoryValueSleepAnalysis.asleep.rawValue { other += m }
                }
                put("sleep", ["total": deep + rem + core + other, "deep": deep, "rem": rem, "core": core, "awake": awake])
                group.leave()
            }
            hs.execute(sq)
        }

        // how far Garmin's own steps go, which is when it last sent anything
        if let st = HKObjectType.quantityType(forIdentifier: .stepCount) {
            group.enter()
            let sq = HKSourceQuery(sampleType: st, samplePredicate: window) { [weak self] _, found, _ in
                let gs = (found ?? []).filter { LiftWidgetsPlugin.isGarmin($0) }
                guard let self = self, !gs.isEmpty else { group.leave(); return }
                let lq = HKSampleQuery(sampleType: st, predicate: HKQuery.predicateForObjects(from: gs), limit: 1, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)]) { _, r, _ in
                    if let e = r?.first?.endDate { put("garmin", e.timeIntervalSince1970 * 1000) }
                    group.leave()
                }
                self.hs.execute(lq)
            }
            hs.execute(sq)
        }

        group.notify(queue: .main) { call.resolve((box as? [String: Any]) ?? ["ok": false]) }
        #else
        call.resolve(["ok": false])
        #endif
    }

    #if canImport(HealthKit)
    private static func isGarmin(_ s: HKSource) -> Bool { return s.bundleIdentifier.lowercased().hasPrefix("com.garmin") }
    #endif

    // ── Runs and rides a Garmin put into Health: what, when, how long and how far. Read only, and never a route or a heart rate.
    @objc func healthWorkouts(_ call: CAPPluginCall) {
        #if canImport(HealthKit)
        guard HKHealthStore.isHealthDataAvailable() else { call.resolve(["list": []]); return }
        let since = Date(timeIntervalSince1970: (call.getDouble("since") ?? 0) / 1000)
        let kinds: [HKWorkoutActivityType: String] = [.running: "running", .cycling: "cycling", .rowing: "rowing", .elliptical: "elliptical", .swimming: "swimming", .hiking: "hiking", .stairClimbing: "stairs", .stairs: "stairs"]
        let q = HKSampleQuery(sampleType: HKObjectType.workoutType(), predicate: HKQuery.predicateForSamples(withStart: since, end: nil, options: .strictStartDate), limit: 200, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)]) { _, r, _ in
            var out: [[String: Any]] = []
            for w in (r as? [HKWorkout]) ?? [] {
                guard LiftWidgetsPlugin.isGarmin(w.sourceRevision.source), let t = kinds[w.workoutActivityType] else { continue }
                var o: [String: Any] = ["t": t, "s": w.startDate.timeIntervalSince1970 * 1000, "e": w.endDate.timeIntervalSince1970 * 1000, "m": w.duration / 60]
                if let km = w.totalDistance?.doubleValue(for: HKUnit.meterUnit(with: .kilo)), km > 0 { o["km"] = km }
                out.append(o)
            }
            DispatchQueue.main.async { call.resolve(["list": out]) }
        }
        hs.execute(q)
        #else
        call.resolve(["list": []])
        #endif
    }

    // ── Read a routine: a photo, a screenshot or a PDF becomes lines of text, on this phone. Nothing is uploaded.
    private var planCall: CAPPluginCall?

    @objc func readPlan(_ call: CAPPluginCall) {
        planCall = call
        let kind = call.getString("kind") ?? "photo"
        DispatchQueue.main.async {
            guard let vc = self.bridge?.viewController else { call.resolve(["lines": []]); self.planCall = nil; return }
            if kind == "file" {
                let p = UIDocumentPickerViewController(forOpeningContentTypes: [.pdf, .image], asCopy: true)
                p.delegate = self
                vc.present(p, animated: true)
            } else {
                let p = UIImagePickerController()
                p.sourceType = .photoLibrary
                p.delegate = self
                vc.present(p, animated: true)
            }
        }
    }

    /// `cancelled` is for backing out of the picker, which is not the same as a picture with nothing readable in it.
    private func finishPlan(_ lines: [String], cancelled: Bool = false) {
        planCall?.resolve(["lines": lines, "cancelled": cancelled]); planCall = nil
    }

    public func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]) {
        picker.dismiss(animated: true)
        guard let img = info[.originalImage] as? UIImage else { finishPlan([]); return }
        ocr(img) { self.finishPlan($0) }
    }

    public func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
        picker.dismiss(animated: true)
        finishPlan([], cancelled: true)
    }

    public func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard let u = urls.first else { finishPlan([]); return }
        if u.pathExtension.lowercased() == "pdf", let doc = PDFDocument(url: u) {
            var text: [String] = []
            for i in 0..<min(doc.pageCount, 12) { if let s = doc.page(at: i)?.string { text.append(s) } }
            let joined = text.joined(separator: "\n")
            if joined.trimmingCharacters(in: .whitespacesAndNewlines).count > 20 {
                finishPlan(joined.components(separatedBy: .newlines)); return
            }
            // a scanned PDF has no text in it: draw each page and read the picture
            var imgs: [UIImage] = []
            for i in 0..<min(doc.pageCount, 6) {
                guard let pg = doc.page(at: i) else { continue }
                let r = pg.bounds(for: .mediaBox), sc: CGFloat = 2
                let ir = UIGraphicsImageRenderer(size: CGSize(width: r.width * sc, height: r.height * sc))
                imgs.append(ir.image { c in
                    UIColor.white.set(); c.fill(CGRect(origin: .zero, size: ir.format.bounds.size))
                    c.cgContext.translateBy(x: 0, y: r.height * sc); c.cgContext.scaleBy(x: sc, y: -sc)
                    pg.draw(with: .mediaBox, to: c.cgContext)
                })
            }
            readAll(imgs, [])
        } else if let img = UIImage(contentsOfFile: u.path) {
            ocr(img) { self.finishPlan($0) }
        } else { finishPlan([]) }
    }

    public func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) { finishPlan([], cancelled: true) }

    private func readAll(_ imgs: [UIImage], _ acc: [String]) {
        guard let first = imgs.first else { finishPlan(acc); return }
        ocr(first) { self.readAll(Array(imgs.dropFirst()), acc + $0) }
    }

    private static func cgOrientation(_ o: UIImage.Orientation) -> CGImagePropertyOrientation {
        switch o {
        case .up: return .up
        case .upMirrored: return .upMirrored
        case .down: return .down
        case .downMirrored: return .downMirrored
        case .left: return .left
        case .leftMirrored: return .leftMirrored
        case .right: return .right
        case .rightMirrored: return .rightMirrored
        @unknown default: return .up
        }
    }

    /// Apple's text recognition. Words on the same row are joined left to right, so a table row stays one line.
    private func ocr(_ img: UIImage, _ done: @escaping ([String]) -> Void) {
        guard let cg = img.cgImage else { done([]); return }
        let req = VNRecognizeTextRequest { r, _ in
            let obs = (r.results as? [VNRecognizedTextObservation]) ?? []
            let items = obs.compactMap { o -> (CGFloat, CGFloat, CGFloat, String)? in
                guard let s = o.topCandidates(1).first?.string else { return nil }
                return (o.boundingBox.midY, o.boundingBox.minX, o.boundingBox.height, s)
            }.sorted { $0.0 > $1.0 }
            var rows: [[(CGFloat, CGFloat, CGFloat, String)]] = []
            for it in items {
                if var last = rows.last, let f = last.first, abs(f.0 - it.0) < max(f.2, it.2) * 0.6 { last.append(it); rows[rows.count - 1] = last }
                else { rows.append([it]) }
            }
            done(rows.map { $0.sorted { $0.1 < $1.1 }.map { $0.3 }.joined(separator: " ") })
        }
        req.recognitionLevel = .accurate
        req.usesLanguageCorrection = false
        DispatchQueue.global(qos: .userInitiated).async {
            // A photo from the phone is stored upright-less with a rotation flag; without it a portrait shot is read sideways.
            try? VNImageRequestHandler(cgImage: cg, orientation: LiftWidgetsPlugin.cgOrientation(img.imageOrientation), options: [:]).perform([req])
        }
    }
}
