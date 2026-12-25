import SwiftUI
import WidgetKit

/// What the app hands the widgets: today's figures, already worded and in the
/// units you chose, and the same for tomorrow with nothing eaten yet. No food
/// names: a widget can sit on the Lock Screen.
struct FuelSnap: Codable {
    var v: Int?
    var d: String
    var u: String?
    var today: Day
    var next: Next?
    /// The page the app is on, from its icon or its Solvas look. Absent in a snapshot written before this, and with no
    /// colour chosen, which draw the plain black they always did.
    var skin: Skin?

    /// base, the glow up from the foot, headings, and the water's own colour. `sv` is the Solvas look, which has pictures
    /// rather than a glow, and `mode` (light, dark or auto) says which of its two faces.
    struct Skin: Codable {
        var b: String?
        var g: String?
        var l: String?
        var w: String?
        var sv: Bool?
        var mode: String?
        var solvas: Bool { sv == true }
        var label: Color { Color(hex: l) }
        var water: Color { w == nil ? .fuelWater : Color(hex: w) }
    }

    struct Next: Codable { var d: String; var day: Day }
    struct Mac: Codable { var n: String; var v: Int; var t: Int; var c: String }
    struct Water: Codable { var v: String; var g: String; var frac: Double }
    struct Day: Codable {
        var big: String
        var lab: String
        var frac: Double
        var eaten: String?
        var goal: String?
        var mac: [Mac]
        var wa: Water
        /// The ring's colour: the app's own, whichever icon's colour or look it wears.
        /// Absent with no colour chosen, and in any snapshot written before this, which reads as the cream.
        var tint: String?
        var ink: Color { Color(hex: tint) }
    }

    static var groupId: String {
        var id = Bundle.main.bundleIdentifier ?? ""
        if id.hasSuffix(".widgets") { id = String(id.dropLast(".widgets".count)) }
        return "group." + id
    }

    static func load() -> FuelSnap? {
        guard let s = UserDefaults(suiteName: groupId)?.string(forKey: "fuel.snapshot"),
              let data = s.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(FuelSnap.self, from: data)
    }

    static func key(_ date: Date) -> String {
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX")
        return f.string(from: date)
    }

    /// The day this widget should draw at `date`. A snapshot written yesterday must
    /// not say what is left of yesterday, so past midnight it shows tomorrow's
    /// empty day, and past that nothing at all until the app is opened again.
    func day(at date: Date) -> Day? {
        let k = FuelSnap.key(date)
        if k == d { return today }
        if let n = next, n.d == k { return n.day }
        return nil
    }
}

struct FuelEntry: TimelineEntry {
    let date: Date
    let day: FuelSnap.Day?
    /// kept beside the day, so a widget nobody has fed since yesterday still wears the app's colour
    var skin: FuelSnap.Skin? = nil
}

struct FuelProvider: TimelineProvider {
    func placeholder(in context: Context) -> FuelEntry { FuelEntry(date: Date(), day: FuelProvider.sample) }
    func getSnapshot(in context: Context, completion: @escaping (FuelEntry) -> Void) {
        let now = Date()
        // the widget gallery shows a filled-in example rather than an empty ring
        let snap = FuelSnap.load()
        let day = snap?.day(at: now) ?? (context.isPreview ? FuelProvider.sample : nil)
        completion(FuelEntry(date: now, day: day, skin: snap?.skin))
    }
    /// Now, and the stroke of midnight, so the widget turns over to an empty day by itself.
    func getTimeline(in context: Context, completion: @escaping (Timeline<FuelEntry>) -> Void) {
        let now = Date(), snap = FuelSnap.load()
        var entries = [FuelEntry(date: now, day: snap?.day(at: now), skin: snap?.skin)]
        let cal = Calendar.current
        if let mid = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: now)) {
            entries.append(FuelEntry(date: mid, day: snap?.day(at: mid), skin: snap?.skin))
        }
        let later = now.addingTimeInterval(3600)
        completion(Timeline(entries: entries, policy: .after(later)))
    }

    static let sample = FuelSnap.Day(
        big: "1,240", lab: "kcal left", frac: 0.52, eaten: "1,360", goal: "2,600",
        mac: [.init(n: "Protein", v: 118, t: 180, c: "#ff6b35"), .init(n: "Carbs", v: 140, t: 290, c: "#ffb08f"), .init(n: "Fat", v: 41, t: 72, c: "#ffd8c7")],
        wa: .init(v: "1.5 L", g: "3 L", frac: 0.5), tint: "#ff6b35")
}

extension Color {
    init(hex: String?) {
        var s = (hex ?? "#e1d4c2").trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("#") { s.removeFirst() }
        var v: UInt64 = 0
        Scanner(string: s).scanHexInt64(&v)
        if s.count != 6 { v = 0xE1D4C2 }
        self.init(red: Double((v >> 16) & 0xFF) / 255, green: Double((v >> 8) & 0xFF) / 255, blue: Double(v & 0xFF) / 255)
    }
    /// Lift's cream: the colour of the ring and of anything that says "on the record"
    static let fuelLog = Color(hex: "#e1d4c2")
    static let fuelWater = Color(hex: "#5aa9e6")
    static let fuelTrack = Color.white.opacity(0.12)
}

/// The app's own black, with the icon's colour coming up from the foot as it does on Solva's widgets. No colour
/// chosen is the plain black alone.
struct FuelPage: View {
    let skin: FuelSnap.Skin?
    var body: some View {
        GeometryReader { g in
            ZStack {
                if let k = skin, let glow = k.g {
                    Color(hex: k.b)
                    Ellipse().fill(Color(hex: glow)).opacity(0.85)
                        .frame(width: g.size.width * 1.4, height: g.size.height * 0.88)
                        .blur(radius: 34)
                        .position(x: g.size.width / 2, y: g.size.height * 1.02)
                } else {
                    Color(red: 0.05, green: 0.05, blue: 0.06)
                }
            }
        }
        .clipped()
    }
}

extension View {
    /// Any page behind a Home Screen widget: the glow, or a Solvas picture.
    func fuelBackground<P: View>(_ page: P) -> some View {
        if #available(iOS 17.0, *) {
            return AnyView(self.containerBackground(for: .widget) { page })
        }
        return AnyView(self.padding().background(page))
    }
}

extension View {
    /// iOS 17 draws "Please adopt containerBackground API" in place of any widget that
    /// does not name a background, the Lock Screen ones included. There the system
    /// supplies the material, so the background named is nothing.
    func accessoryBackground() -> some View {
        if #available(iOS 17.0, *) {
            return AnyView(self.containerBackground(for: .widget) { Color.clear })
        }
        return AnyView(self)
    }
}

/// The calories ring: the app's own, the cream arc over a dark track.
struct FuelRing: View {
    var frac: Double
    var big: String
    var lab: String
    var line: CGFloat = 9
    var tint: Color = .fuelLog
    var bigSize: CGFloat = 22

    var body: some View {
        ZStack {
            Circle().stroke(Color.fuelTrack, lineWidth: line)
            if frac > 0 {
                Circle().trim(from: 0, to: CGFloat(min(1, frac)))
                    .stroke(tint, style: StrokeStyle(lineWidth: line, lineCap: .round))
                    .rotationEffect(.degrees(-90))
            }
            VStack(spacing: 0) {
                Text(big).font(.system(size: bigSize, weight: .heavy, design: .rounded)).minimumScaleFactor(0.5).lineLimit(1)
                Text(lab).font(.system(size: 9, weight: .semibold)).foregroundColor(.white.opacity(0.6)).lineLimit(1).minimumScaleFactor(0.7)
            }
            .padding(.horizontal, line + 4)
            .foregroundColor(.white)
        }
    }
}

/// One macro: its dot and name, grams against the aim, and a bar.
struct MacRow: View {
    var m: FuelSnap.Mac
    var compact = false

    var body: some View {
        let c = Color(hex: m.c)
        let frac = m.t > 0 ? min(1, Double(m.v) / Double(m.t)) : 0
        VStack(alignment: .leading, spacing: compact ? 2 : 4) {
            HStack(spacing: 5) {
                Circle().fill(c).frame(width: 6, height: 6)
                Text(m.n).font(.system(size: compact ? 10 : 11, weight: .semibold)).foregroundColor(.white.opacity(0.7))
                Spacer(minLength: 4)
                Text(m.t > 0 ? "\(m.v) / \(m.t) g" : "\(m.v) g").font(.system(size: compact ? 10 : 11, weight: .bold, design: .rounded)).monospacedDigit().foregroundColor(.white)
            }
            GeometryReader { g in
                ZStack(alignment: .leading) {
                    Capsule().fill(Color.fuelTrack)
                    Capsule().fill(c).frame(width: max(0, g.size.width * CGFloat(frac)))
                }
            }.frame(height: compact ? 4 : 5)
        }
    }
}
