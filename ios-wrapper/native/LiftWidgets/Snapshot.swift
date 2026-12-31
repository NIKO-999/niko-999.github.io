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

    struct Today: Codable { var name: String; var sub: String?; var done: Bool; var rest: Bool? }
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

    /// The day on the snapshot is the day it was written; a widget drawn on a later day
    /// must not say today's workout is done.
    var isToday: Bool {
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX")
        return d == f.string(from: Date())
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
        completion(Timeline(entries: [LiftEntry(date: now, snap: LiftSnap.load())], policy: .after(next)))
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
