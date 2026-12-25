import SwiftUI
import WatchConnectivity
import UserNotifications
import WatchKit

/// The Watch side of Lift. The phone sends the same small snapshot the widgets use (today's routine, the
/// week, the streak) and the end time of the rest between sets. Nothing is stored here but the last copy.
struct WSnap: Codable {
    var accent: String?
    /// which of the app's looks, by name: the palettes are the widgets' own (Looks.swift)
    var look: String?
    var today: Today?
    var week: Week?
    var streak: Int?
    var fin: Fin?
    struct Today: Codable { var name: String; var sub: String?; var done: Bool; var rest: Bool?; var min: Int?; var ex: Int? }
    /// the last workout of today, once it is on the record. `e` is when it ended, `u` what `vol` is in.
    struct Fin: Codable, Equatable { var id: String; var e: Double; var n: String; var min: Int; var sets: Int; var vol: Int; var u: String; var pr: Int }
    struct Week: Codable { var n: Int; var goal: Int; var days: [Int] }
}

/// The set the phone says you are on: which exercise, which set, and the weight and reps it would log.
struct WAct: Codable, Equatable {
    var n: String?
    var ex: String?
    var id: String?
    var i: Int?
    var of: Int?
    var w: Double?
    var r: Int?
    var u: String?
    var st: Double?
    var bw: Bool?
    var done: Int?
    /// which of the sets are ticked, and this set as it went last time, worded by the phone
    var ok: [Int]?
    var last: String?
    /// a hold: `r` is seconds, not reps
    var h: Int?
    /// the most the phone takes for `r`: 50 reps, 600 seconds
    var mx: Int?

    var no: Int { (i ?? 0) + 1 }
    func weight(_ v: Double) -> String { bw == true && v == 0 ? "BW" : (v == v.rounded() ? String(Int(v)) : String(format: "%.1f", v)) }
    /// "Set 3 · 130 × 6"
    var plan: String { "Set \(no) · \(weight(w ?? 0)) × \(r ?? 0)" + (h == 1 ? "s" : "") }
    /// "Hack squat, set 3", for the notification
    var line: String { ex.map { "\($0), set \((i ?? 0) + 1)" } ?? "" }
}

final class Link: NSObject, ObservableObject, WCSessionDelegate, UNUserNotificationCenterDelegate {
    @Published var act: WAct?
    @Published var snap: WSnap?
    @Published var restEnd: Date?
    @Published var restStart = Date()
    /// a rest has run out and the next set is not begun
    @Published var ready = false
    /// just finished, and not yet put away
    @Published var fin: WSnap.Fin?
    /// the end as the phone sent it, which is how it is told which rest a press is about
    private var restMs: Double = 0
    /// a rest skipped or made longer here. The phone resends everything it knows with each change, so the old end can come once more.
    private var dropped: Double = 0
    private var timer: Timer?
    var next: String { act?.done == 1 ? "" : act?.line ?? "" }

    override init() {
        super.init()
        #if WATCH_DEMO
        demo(); return
        #else
        UNUserNotificationCenter.current().delegate = self
        if let s = UserDefaults.standard.string(forKey: "snap") { apply(snapJSON: s) }
        if WCSession.isSupported() { WCSession.default.delegate = self; WCSession.default.activate() }
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in }
        #endif
    }

    #if WATCH_DEMO
    /// One screen, filled in, for the pictures the check takes (.github/workflows/watch-check.yml). Never in the app.
    private func demo() {
        let e = ProcessInfo.processInfo.environment, s = e["DEMO"] ?? "today", now = Date().timeIntervalSince1970 * 1000, long = e["LONG"] != nil
        let fin = s == "done" ? "{\"id\":\"x\(now)\",\"e\":\(now),\"n\":\"Legs A\",\"min\":52,\"sets\":21,\"vol\":9840,\"u\":\"kg\",\"pr\":1}" : "null"
        apply(snapJSON: "{\"look\":\"\(e["LOOK"] ?? "gold")\",\"today\":{\"name\":\"\(long ? "Hamstrings & glutes" : "Legs A")\",\"sub\":\"Quads, calves, abs\",\"done\":false,\"min\":55,\"ex\":7},\"week\":{\"n\":2,\"goal\":5,\"days\":[1,1,0,0,0,0,0]},\"streak\":7,\"fin\":\(fin)}")
        if s == "today" || s == "week" || s == "done" { self.fin = snap?.fin; return }
        act = WAct(n: "Legs A", ex: long ? "Linear hack calf raises" : "Hack squat", id: "a", i: 2, of: long ? 5 : 3, w: long ? 142.5 : 130, r: long ? 12 : 6, u: "kg", st: 2.5, done: s == "all" ? 1 : nil, ok: long ? [1, 1, 0, 0, 0] : [1, 1, 0], last: long ? "137.5 × 12" : "127.5 × 8", mx: 50)
        if s == "rest" { restStart = Date().addingTimeInterval(-30); restEnd = Date().addingTimeInterval(90) }
        ready = s == "ready"
    }
    #endif

    func apply(snapJSON: String) {
        if let d = snapJSON.data(using: .utf8), let s = try? JSONDecoder().decode(WSnap.self, from: d) { snap = s }
    }

    func send(_ m: [String: Any]) {
        guard WCSession.isSupported() else { return }
        let s = WCSession.default
        if s.isReachable { s.sendMessage(m, replyHandler: nil, errorHandler: { _ in s.transferUserInfo(m) }) } else { s.transferUserInfo(m) }
    }

    func apply(_ ctx: [String: Any]) {
        DispatchQueue.main.async {
            if ctx.keys.contains("act") {
                if let j = ctx["act"] as? String, let d = j.data(using: .utf8), let a = try? JSONDecoder().decode(WAct.self, from: d) {
                    if a.id != self.act?.id || a.i != self.act?.i { self.ready = false }
                    self.act = a
                } else { self.act = nil; self.ready = false }
            }
            if let s = ctx["snap"] as? String { self.apply(snapJSON: s); UserDefaults.standard.set(s, forKey: "snap"); self.finished() }
            if let s = ctx["restStart"] as? Double { self.restStart = Date(timeIntervalSince1970: s / 1000) }
            if let ms = ctx["restEnd"] as? Double, ms != self.dropped { self.rest(until: ms) }
        }
    }

    /// Main thread only. An end already gone, or 0, is no rest.
    private func rest(until ms: Double) {
        let e = Date(timeIntervalSince1970: ms / 1000)
        if e > Date() {
            restMs = ms; restEnd = e; ready = false; schedule(e)
            timer?.invalidate()
            let t = Timer(fire: e, interval: 0, repeats: false) { [weak self] _ in self?.restOver(e) }
            RunLoop.main.add(t, forMode: .common); timer = t
        } else if let cur = restEnd, abs(cur.timeIntervalSinceNow) <= 2 {
            // the phone says "over" as its own count reaches nought. That is this rest ending by itself, so the tap still comes.
        } else { clearRest() }
    }

    /// THE REST ENDS HERE, not when the phone next says something: the count stood at 0:00 until it did. The tap is played here too, because
    /// a notification is not shown over the app it belongs to. Woken long after the end, the notification has already said it.
    private func restOver(_ e: Date) {
        timer = nil; restEnd = nil; ready = true
        if Date().timeIntervalSince(e) < 2 { cancel(); WKInterfaceDevice.current().play(.notification) }
    }

    private func clearRest() { timer?.invalidate(); timer = nil; restEnd = nil; cancel() }

    func skipRest() {
        send(["t": "skip", "end": restMs]); dropped = restMs; clearRest()
        WKInterfaceDevice.current().play(.click)
    }

    func log(_ w: Double, _ r: Int) {
        guard let a = act else { return }
        send(["t": "set", "id": a.id ?? "", "i": a.i ?? 0, "w": w, "r": r])
        WKInterfaceDevice.current().play(.success)
    }

    func finish() { send(["t": "fin"]); WKInterfaceDevice.current().play(.click) }

    /// A workout that has just ended is shown once: not one from this morning, and not one already put away.
    private func finished() {
        guard let f = snap?.fin, Date().timeIntervalSince1970 - f.e / 1000 < 1200, UserDefaults.standard.string(forKey: "fin") != f.id else { fin = nil; return }
        if fin == nil { WKInterfaceDevice.current().play(.success) }
        fin = f
    }
    func closeFin() { if let f = fin { UserDefaults.standard.set(f.id, forKey: "fin") }; fin = nil }

    /// Shown at once; the phone answers with the end it settled on.
    func moreRest() {
        let was = restMs
        send(["t": "more", "end": was]); dropped = was; restStart = min(Date(), restStart.addingTimeInterval(15)); rest(until: was + 15000)
        WKInterfaceDevice.current().play(.click)
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void) { done([]) }

    /// A tap on the wrist when the rest is up and the app is not on screen.
    private func schedule(_ end: Date) {
        cancel()
        let c = UNMutableNotificationContent(); c.title = "Rest is over"; c.body = next.isEmpty ? "Next set" : next; c.sound = .default
        let t = UNTimeIntervalNotificationTrigger(timeInterval: max(1, end.timeIntervalSinceNow), repeats: false)
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "lift.rest", content: c, trigger: t))
    }
    private func cancel() { UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["lift.rest"]) }

    func session(_ session: WCSession, activationDidCompleteWith state: WCSessionActivationState, error: Error?) {
        if !session.receivedApplicationContext.isEmpty { apply(session.receivedApplicationContext) }
    }
    func session(_ session: WCSession, didReceiveApplicationContext ctx: [String: Any]) { apply(ctx) }
}

extension Color {
    init(hex: String?) {
        var s = (hex ?? "#e1d4c2").trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("#") { s.removeFirst() }
        if s.count == 3 { s = s.map { "\($0)\($0)" }.joined() }
        var v: UInt64 = 0; Scanner(string: s).scanHexInt64(&v)
        self.init(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255)
    }
}

struct RootView: View {
    @StateObject var link = Link()
    var body: some View {
        // the look's own colour at full strength: the page's accent is darkened for its light face, and this screen is always black
        let accent = link.snap?.look == nil ? Color(hex: link.snap?.accent) : Looks.named(link.snap?.look).ring
        let sk = Skin(solvas: link.snap?.look == "solvas", ac: accent)
        Group {
            if let e = link.restEnd, e > Date() {
                RestScreen(sk: sk, act: link.act, start: link.restStart, end: e, more: link.moreRest, skip: link.skipRest)
            } else if let a = link.act, link.ready, a.done != 1 {
                ReadyScreen(sk: sk, act: a, go: { link.ready = false })
            } else if let a = link.act {
                if a.done == 1 { AllDoneScreen(sk: sk, act: a, finish: link.finish) } else { SetScreen(sk: sk, act: a, log: link.log) }
            } else if let f = link.fin {
                FinishedScreen(sk: sk, fin: f, close: link.closeFin)
            } else {
                #if WATCH_DEMO
                if ProcessInfo.processInfo.environment["DEMO"] == "week" { WeekScreen(sk: sk, snap: link.snap) } else { TodayScreen(sk: sk, snap: link.snap, start: {}) }
                #else
                TabView {
                    TodayScreen(sk: sk, snap: link.snap, start: { link.send(["t": "start"]); WKInterfaceDevice.current().play(.click) })
                    WeekScreen(sk: sk, snap: link.snap)
                }.tabViewStyle(.page(indexDisplayMode: .never)).ignoresSafeArea()
                #endif
            }
        }
        .animation(.easeOut(duration: 0.25), value: link.ready)
    }
}

@main
struct LiftWatchApp: App {
    init() { svRegisterFonts() }
    var body: some Scene { WindowGroup { RootView() } }
}
