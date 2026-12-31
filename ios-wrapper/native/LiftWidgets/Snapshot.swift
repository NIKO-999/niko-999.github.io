import SwiftUI
import WidgetKit

/// What the app hands the widgets: counts and names, nothing else.
struct LiftSnap: Codable {
    var d: String?
    var accent: String?
    var look: String?
    /// light, dark or auto: only Solvas has a day and a night, every other look is a night one
    var mode: String?
    var unit: String?
    var today: Today?
    var week: Week?
    var streak: Int?
    var badge: Badge?
    /// the days in a row and the last day they still stand, what comes after today, the week's muscles and the friends (HomeWidgets.swift). All optional: a snapshot written by an older page has none
    var run: Int?
    var runTo: String?
    var next: Next?
    var tg: Targets?
    var fr: Friends?

    struct Today: Codable {
        var name: String; var sub: String?; var done: Bool; var rest: Bool?
        /// how long it takes, what was trained, whether Start may start it, a workout under way and its name, and a day taken off
        var min: Int?; var did: String?; var go: Bool?; var on: Bool?; var act: String?; var off: Bool?
    }
    struct Next: Codable { var name: String; var min: Int?; var go: Bool?; var rd: [String]? }
    struct Targets: Codable {
        struct Row: Codable { var n: String; var s: String; var p: Double }
        var m: String; var d: String; var of: Int; var l: [Row]
    }
    struct Friends: Codable {
        struct Row: Codable {
            var n: String; var c: String; var h: String; var w: Int; var g: Int
            var lv: Double? = nil; var lx: Double? = nil; var ra: Double? = nil; var me: Bool? = nil
            var part: Double { min(1, Double(w) / Double(max(1, g))) }
            /// as the app has it: a workout begun in the last eight hours whose end has not come
            func training(_ d: Date) -> Bool {
                let t = d.timeIntervalSince1970 * 1000
                guard me != true, let a = lv, a > 0 else { return false }
                if let b = lx, b > 0 { return t < b }
                return t - a < 3 * 3600e3
            }
        }
        var m: String; var u: String; var l: [Row]
    }
    struct Week: Codable { var n: Int; var goal: Int; var days: [Int]; var fz: Int? }
    struct Badge: Codable { var name: String; var d: String? }

    static var groupId: String {
        var id = Bundle.main.bundleIdentifier ?? ""
        if id.hasSuffix(".widgets") { id = String(id.dropLast(".widgets".count)) }
        return "group." + id
    }

    static func load() -> LiftSnap? {
        guard let s = UserDefaults(suiteName: groupId)?.string(forKey: "lift.snapshot"),
              let data = s.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(LiftSnap.self, from: data)
    }
}

/// The rest the app is in right now, if it is in one: when it ends and what is next.
struct LiftRest: Codable {
    var end: Double
    var next: String
    var accent: String
    var endDate: Date { Date(timeIntervalSince1970: end / 1000) }
    static func load() -> LiftRest? {
        guard let s = UserDefaults(suiteName: LiftSnap.groupId)?.string(forKey: "lift.rest"),
              let data = s.data(using: .utf8), let r = try? JSONDecoder().decode(LiftRest.self, from: data) else { return nil }
        return r
    }
}

struct LiftEntry: TimelineEntry {
    let date: Date
    let snap: LiftSnap?
}

struct LiftProvider: TimelineProvider {
    func placeholder(in context: Context) -> LiftEntry { LiftEntry(date: Date(), snap: nil) }
    func getSnapshot(in context: Context, completion: @escaping (LiftEntry) -> Void) {
        completion(LiftEntry(date: Date(), snap: LiftSnap.load()))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<LiftEntry>) -> Void) {
        let now = Date()
        let next = Calendar.current.date(byAdding: .minute, value: 30, to: now) ?? now.addingTimeInterval(1800)
        let s = LiftSnap.load()
        // a new day is drawn at midnight, not whenever iOS next asks
        completion(Timeline(entries: [LiftEntry(date: now, snap: s), LiftEntry(date: Day.midnight(after: now), snap: s)], policy: .after(next)))
    }
}

/// A ring of how much of the week's goal is done.
struct WeekRing: View {
    var n: Int
    var goal: Int
    var accent: Color
    var line: CGFloat = 9
    var fz: Int = 0

    var body: some View {
        let frac = goal > 0 ? min(1, Double(n + fz) / Double(goal)) : (n > 0 ? 1 : 0)
        ZStack {
            Circle().stroke(Color.white.opacity(0.12), lineWidth: line)
            Circle().trim(from: 0, to: CGFloat(max(0.001, frac)))
                .stroke(accent, style: StrokeStyle(lineWidth: line, lineCap: .round))
                .rotationEffect(.degrees(-90))
            VStack(spacing: 0) {
                Text(goal > 0 ? "\(n)/\(goal)" : "\(n)").font(.system(size: 22, weight: .heavy, design: .rounded)).minimumScaleFactor(0.6)
                Text("this week").font(.system(size: 9, weight: .semibold)).foregroundColor(.white.opacity(0.6))
            }.foregroundColor(.white)
        }
    }
}

/// The look the app is in now. The palettes are in Looks.swift, shared with the Watch.
enum Night {
    static var now: Look { Looks.named(LiftSnap.load()?.look) }
    static var base: Color { now.base }
    static var glow: Color { now.glow }
    static var label: Color { now.label }
    static var white: Color { now.white }
}

/// Nearly black, with the look's colour coming up from the foot. The Lock Screen's card stands on it too, in red when a workout is cut short.
struct NightGlow: View {
    var look: Look = Night.now
    var body: some View {
        GeometryReader { g in
            ZStack {
                look.base
                Ellipse().fill(look.glow).opacity(0.85)
                    .frame(width: g.size.width * 1.4, height: g.size.height * 0.88)
                    .blur(radius: 34)
                    .position(x: g.size.width / 2, y: g.size.height * 1.02)
            }
        }
        .clipped()
    }
}

/// The week as seven discs: white is a day you trained, a snowflake a frozen one, an outline a rest day.
struct WeekDays: View {
    var days: [Int]
    var body: some View {
        HStack(spacing: 0) {
            ForEach(0..<7, id: \.self) { i in
                let st = i < days.count ? days[i] : 0
                VStack(spacing: 6) {
                    ZStack {
                        Circle().fill(st == 1 ? Night.white : Color.white.opacity(0.14))
                        if st == 2 { Circle().strokeBorder(Color.white.opacity(0.45), lineWidth: 1.5) }
                        if st == 3 { Image(systemName: "snowflake").font(.system(size: 14, weight: .bold)).foregroundColor(Night.white) }
                    }
                    .frame(width: 32, height: 32)
                    Text(String(Array("MTWTFSS")[i])).font(.system(size: 10, weight: .bold)).foregroundColor(.white.opacity(0.85))
                }
                if i < 6 { Spacer(minLength: 0) }
            }
        }
    }
}

extension View {
    /// The Solvas page: paper by day, black by night, with the widget's own picture on it.
    func solvasBackground(_ page: SvPage) -> some View {
        if #available(iOS 17.0, *) {
            return AnyView(self.containerBackground(for: .widget) { page })
        }
        return AnyView(self.padding().background(page))
    }
    func liftBackground() -> some View {
        if #available(iOS 17.0, *) {
            return AnyView(self.containerBackground(for: .widget) { NightGlow() })
        }
        return AnyView(self.padding().background(NightGlow()))
    }
}
