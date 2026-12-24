import SwiftUI
import WidgetKit

/// What the app hands the widgets: counts and names, nothing else.
struct LiftSnap: Codable {
    var d: String?
    var accent: String?
    var look: String?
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

/// THE WIDGETS WEAR WHAT THE APP WEARS, on request: the app colour picked in Appearance, or Solvas when that theme is on.
/// They were always the icon's violet, which was right while there was one icon. The icon changes with the colour now, so a violet
/// widget beside a gold icon is two apps. A look this build does not know draws the violet.
struct Look { let base: Color; let glow: Color; let label: Color; let white: Color }
enum Night {
    static func rgb(_ h: UInt32) -> Color {
        Color(red: Double((h >> 16) & 255) / 255, green: Double((h >> 8) & 255) / 255, blue: Double(h & 255) / 255)
    }
    static let looks: [String: Look] = [
        "violet": Look(base: rgb(0x08040D), glow: rgb(0x8F47DD), label: rgb(0xC9A2F7), white: rgb(0xFBF6FF)),
        "gold": Look(base: rgb(0x080502), glow: rgb(0x93683C), label: rgb(0xE6C89B), white: rgb(0xFFF9EF)),
        "graphite": Look(base: rgb(0x040405), glow: rgb(0x71747E), label: rgb(0xC9CCD4), white: rgb(0xF7F8FA)),
        "ember": Look(base: rgb(0x0A0302), glow: rgb(0xC43A1A), label: rgb(0xFFB08F), white: rgb(0xFFF6F1)),
        "green": Look(base: rgb(0x020602), glow: rgb(0x1F8A3F), label: rgb(0x9BE5AB), white: rgb(0xF3FFF6)),
        "teal": Look(base: rgb(0x010607), glow: rgb(0x178781), label: rgb(0x93E0D8), white: rgb(0xF2FFFD)),
        "pink": Look(base: rgb(0x0A0207), glow: rgb(0xC93A7C), label: rgb(0xFFB5D5), white: rgb(0xFFF4F9)),
        "solvas": Look(base: rgb(0x040604), glow: rgb(0x3F6A2C), label: rgb(0xB5D58A), white: rgb(0xF5F5F2))
    ]
    static var now: Look { looks[LiftSnap.load()?.look ?? ""] ?? looks["violet"]! }
    static var base: Color { now.base }
    static var glow: Color { now.glow }
    static var label: Color { now.label }
    static var white: Color { now.white }
}

/// Nearly black, with the look's colour coming up from the foot.
struct NightGlow: View {
    var body: some View {
        GeometryReader { g in
            ZStack {
                Night.base
                Ellipse().fill(Night.glow).opacity(0.85)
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
    func liftBackground() -> some View {
        if #available(iOS 17.0, *) {
            return AnyView(self.containerBackground(for: .widget) { NightGlow() })
        }
        return AnyView(self.padding().background(NightGlow()))
    }
}
