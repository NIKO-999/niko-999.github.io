import SwiftUI
import WidgetKit

// FIVE HOME SCREEN WIDGETS, picked by number off a sheet of twenty-two drawings: the streak, the week's goal and today's
// workout in the small size, the muscles of the week and the friends in the medium one. The three small ones took the place of
// the small sizes there were, so whoever has one on their Home Screen is given the new drawing without doing anything.
// All of them stand on NightGlow, in the colour the app is in.

/// The two dates a widget has to work out for itself, since it is drawn on days the app was never opened.
enum Day {
    static func key(_ d: Date) -> String {
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX"); f.calendar = Calendar(identifier: .gregorian)
        return f.string(from: d)
    }
    static func monday(_ d: Date) -> String {
        let c = Calendar(identifier: .gregorian), back = (c.component(.weekday, from: d) + 5) % 7
        return key(c.date(byAdding: .day, value: -back, to: d) ?? d)
    }
    static func midnight(after d: Date) -> Date {
        let c = Calendar(identifier: .gregorian)
        return c.date(byAdding: .day, value: 1, to: c.startOfDay(for: d)) ?? d.addingTimeInterval(86400)
    }
    static func color(_ hex: String?) -> Color {
        guard let h = hex, h.hasPrefix("#"), let v = UInt32(h.dropFirst(), radix: 16) else { return Looks.rgb(0xE1D4C2) }
        return Looks.rgb(v)
    }
}

extension LiftSnap {
    /// Days in a row, until the day after a workout was missed. The app says which day that is.
    func run(on d: Date) -> Int {
        guard let n = run else { return 0 }
        if let to = runTo, Day.key(d) > to { return 0 }
        return n
    }
    /// The week, which starts again on Monday whether the app has been opened or not.
    func week(on d: Date) -> Week? {
        guard let w = week, let day = self.d else { return week }
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX")
        if let from = f.date(from: day), Day.monday(from) != Day.monday(d) { return Week(n: 0, goal: w.goal, days: [], fz: 0) }
        return w
    }
}

// MARK: Light

/// The flame at the top right of Home: two tongues and a wide foot, lit from inside.
struct Flame: Shape {
    func path(in r: CGRect) -> Path {
        let k = min(r.width / 18, r.height / 21.5), ox = r.midX - 9 * k, oy = r.midY - 10.75 * k
        func q(_ x: Double, _ y: Double) -> CGPoint { CGPoint(x: ox + CGFloat(x - 3) * k, y: oy + CGFloat(y - 1) * k) }
        var p = Path()
        p.move(to: q(13.6, 1.6))
        p.addCurve(to: q(17.6, 8.9), control1: q(14.1, 5.3), control2: q(15.9, 6.9))
        p.addCurve(to: q(20.5, 15.2), control1: q(19.3, 10.9), control2: q(20.5, 12.8))
        p.addCurve(to: q(12.1, 22.1), control1: q(20.5, 19.2), control2: q(16.9, 22.1))
        p.addCurve(to: q(3.5, 14.9), control1: q(7.1, 22.1), control2: q(3.5, 19.1))
        p.addCurve(to: q(6.8, 7.6), control1: q(3.5, 12), control2: q(5, 9.8))
        p.addCurve(to: q(8.8, 11), control1: q(7.1, 9.2), control2: q(7.7, 10.3))
        p.addCurve(to: q(13.6, 1.6), control1: q(8.4, 7.4), control2: q(9.9, 3.9))
        p.closeSubpath()
        return p
    }
}

struct LitFlame: View {
    var on: Bool
    var look: Look
    var h: CGFloat = 60
    var body: some View {
        Flame()
            .fill(RadialGradient(stops: [.init(color: .white, location: 0), .init(color: look.white, location: 0.3), .init(color: look.label, location: 0.68), .init(color: look.ring, location: 1)],
                                 center: UnitPoint(x: 0.5, y: 0.82), startRadius: 0, endRadius: h * 0.85))
            .frame(width: h * 18 / 21.5, height: h)
            .shadow(color: look.ring.opacity(on ? 0.9 : 0), radius: 11)
            .opacity(on ? 1 : 0.3)
    }
}

/// An open ring of light: thin, a bloom under it, white at the tip where the next one goes.
struct LitRing: View {
    var p: Double
    var from: Color
    var to: Color
    var line: CGFloat
    var tip = false
    var glow = 0.85
    private var arc: some Shape { Circle().trim(from: 0, to: CGFloat(min(1, max(0, p)))).rotation(.degrees(-90)) }
    private var paint: LinearGradient { LinearGradient(colors: [from, to, to], startPoint: .topTrailing, endPoint: .bottomLeading) }
    var body: some View {
        ZStack {
            Circle().stroke(Color.white.opacity(0.13), lineWidth: line * 0.8)
            if p > 0 {
                arc.stroke(paint, style: StrokeStyle(lineWidth: line * 2.2, lineCap: .round)).blur(radius: 6).opacity(glow)
                arc.stroke(paint, style: StrokeStyle(lineWidth: line, lineCap: .round))
                if tip {
                    GeometryReader { g in
                        let r = min(g.size.width, g.size.height) / 2, a = min(1, p) * 2 * Double.pi - Double.pi / 2
                        ZStack {
                            Circle().fill(from).frame(width: 17, height: 17).blur(radius: 5)
                            Circle().fill(.white).frame(width: 7, height: 7)
                        }
                        .position(x: g.size.width / 2 + r * CGFloat(cos(a)), y: g.size.height / 2 + r * CGFloat(sin(a)))
                    }
                }
            }
        }
    }
}

/// A hair-thin track and a white line where it has got to, as in the app.
struct LitBar: View {
    var p: Double
    var look: Look
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(Color.white.opacity(0.16))
                if p > 0 { Capsule().fill(.white).frame(width: max(3, g.size.width * CGFloat(min(1, p)))).shadow(color: look.ring, radius: 4).shadow(color: look.ring.opacity(0.7), radius: 2) }
            }
        }
        .frame(height: 3)
    }
}

// MARK: Small

struct RunSmall: View {
    var run: Int
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 7) {
                LitFlame(on: run > 0, look: Night.now, h: 58)
                Text("\(run)").font(.system(size: 60, weight: .bold)).monospacedDigit().tracking(-2).lineLimit(1).minimumScaleFactor(0.4)
            }
            .padding(.top, 6)
            Spacer(minLength: 0)
            Text(run == 0 ? "Train to start a streak" : (run == 1 ? "day in a row" : "days in a row")).font(.system(size: 14, weight: .medium)).foregroundColor(.white.opacity(0.85)).lineLimit(1).minimumScaleFactor(0.7)
        }
        .foregroundColor(.white)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .accessibilityElement(children: .combine)
    }
}

struct GoalSmall: View {
    var n: Int
    var goal: Int
    var fz: Int
    var body: some View {
        let look = Night.now, p = goal > 0 ? min(1, Double(n + fz) / Double(goal)) : (n > 0 ? 1 : 0)
        VStack(spacing: 9) {
            ZStack {
                LitRing(p: p, from: look.label, to: look.ring, line: 3.6, tip: p > 0 && p < 1)
                HStack(alignment: .firstTextBaseline, spacing: 3) {
                    Text("\(n)").font(.system(size: 38, weight: .bold)).foregroundColor(.white)
                    if goal > 0 { Text("/ \(goal)").font(.system(size: 18, weight: .semibold)).foregroundColor(.white.opacity(0.66)) }
                }
                .monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
            }
            .aspectRatio(1, contentMode: .fit)
            .padding(3)
            Text(fz > 0 ? "\(fz) frozen this week" : "workouts this week").font(.system(size: 12.5, weight: .medium)).foregroundColor(.white.opacity(0.85)).lineLimit(1).minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(goal > 0 ? "\(n) of \(goal) workouts this week" : "\(n) workouts this week")
    }
}

/// Today's workout and the way into it. Looked at on a later day it is that day's: the app says what comes next, and which days are rest.
struct StartSmall: View {
    @Environment(\.widgetRenderingMode) var mode
    var snap: LiftSnap?
    var date: Date

    private enum What { case start, carry, done, rest, open }
    private var now: (What, String, Int) {
        guard let s = snap, let t = s.today else { return (.open, "Open Solva", 0) }
        if Day.key(date) == s.d {
            if t.on == true { return (.carry, (t.act ?? "").isEmpty ? t.name : t.act!, 0) }
            if t.done { return (.done, (t.did ?? "").isEmpty ? t.name : t.did!, 0) }
            if t.off == true { return (.rest, "Rest day", 0) }
            if t.name.isEmpty { return (.open, "Your workout", 0) }
            return (t.go == true ? .start : .open, t.name, t.min ?? 0)
        }
        guard let n = s.next, !n.name.isEmpty else { return (.open, "Your workout", 0) }
        if (n.rd ?? []).contains(Day.key(date)) { return (.rest, "Rest day", 0) }
        return (n.go == true ? .start : .open, n.name, n.min ?? 0)
    }

    var body: some View {
        let (what, name, min) = now, flat = mode != .fullColor
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 5) {
                Text(what == .done ? "Trained" : (what == .carry ? "Training now" : "Today")).font(.system(size: 13, weight: .semibold)).foregroundColor(Night.label)
                if what == .done { Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundColor(Night.label) }
            }
            // one line where it can be, a little smaller if need be, so it is clear of the button
            ViewThatFits(in: .horizontal) {
                Text(name).font(.system(size: 22, weight: .bold)).tracking(-0.5).lineLimit(1)
                Text(name).font(.system(size: 18, weight: .bold)).tracking(-0.4).lineLimit(1)
                Text(name).font(.system(size: 20, weight: .bold)).tracking(-0.5).lineLimit(2).minimumScaleFactor(0.7)
            }
            .padding(.top, 1)
            if min > 0 { Text("About \(min) min").font(.system(size: 12.5, weight: .medium)).foregroundColor(.white.opacity(0.78)).lineLimit(1).padding(.top, 2) }
            Spacer(minLength: 4)
            if what == .start || what == .carry {
                // when iOS draws the Home Screen in one colour, dark letters on a white button would both turn that colour
                Text(what == .start ? "Start" : "Carry on").font(.system(size: 17, weight: .semibold)).foregroundColor(flat ? .white : Color(white: 0.07))
                    .frame(maxWidth: .infinity).frame(height: 42)
                    .background(Capsule().fill(Color.white.opacity(flat ? 0.25 : 0.96)))
            }
        }
        .foregroundColor(.white)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .widgetURL(what == .start || what == .carry ? URL(string: "solvaworkout://start") : nil)
    }
}

// MARK: Muscles

struct MusclesView: View {
    var tg: LiftSnap.Targets?
    var date: Date
    var body: some View {
        // on Monday every line starts again
        let old = tg != nil && tg!.m != Day.monday(date), l = tg?.l ?? []
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline) {
                Text("Weekly set targets").font(.system(size: 13, weight: .semibold)).foregroundColor(Night.label)
                Spacer()
                if let t = tg, t.of > 0 { Text("\(old ? "0" : t.d) of \(t.of)").font(.system(size: 14, weight: .bold)).monospacedDigit() }
            }
            if l.isEmpty {
                Spacer(minLength: 4)
                Text("Pick your muscles in Solva").font(.system(size: 20, weight: .bold)).tracking(-0.4)
                Spacer(minLength: 4)
            } else {
                HStack(alignment: .top, spacing: 22) {
                    ForEach(0..<(l.count > 1 ? 2 : 1), id: \.self) { c in
                        VStack(spacing: 0) {
                            ForEach(Array(stride(from: c, to: l.count, by: 2)), id: \.self) { i in
                                if i > 1 { Spacer(minLength: 4) }
                                VStack(spacing: 6) {
                                    HStack(alignment: .firstTextBaseline, spacing: 4) {
                                        Text(l[i].n).font(.system(size: 13, weight: .semibold))
                                        Spacer(minLength: 0)
                                        Text(old ? "0 /" + (l[i].s.split(separator: "/").last.map(String.init) ?? "") : l[i].s).font(.system(size: 12, weight: .semibold)).monospacedDigit().foregroundColor(.white.opacity(0.75))
                                    }
                                    .lineLimit(1).minimumScaleFactor(0.75)
                                    LitBar(p: old ? 0 : l[i].p, look: Night.now)
                                }
                            }
                            // an odd one out keeps its place at the top
                            if c == 1 && l.count % 2 == 1 { Spacer(minLength: 4); Color.clear.frame(height: 25) }
                        }
                    }
                }
                .padding(.top, 13)
                .frame(maxHeight: l.count > 4 ? CGFloat.infinity : (l.count > 2 ? 87 : 39))
                if l.count <= 4 { Spacer(minLength: 0) }
            }
        }
        .foregroundColor(.white)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

struct MusclesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LiftMuscles", provider: LiftProvider()) { e in MusclesView(tg: e.snap?.tg, date: e.date).liftBackground() }
            .configurationDisplayName("Muscles")
            .description("The sets you have done for each muscle this week.")
            .supportedFamilies([.systemMedium])
    }
}

// MARK: Friends

/// THE BOARD, KEPT RIGHT WITH THE APP SHUT. The snapshot is what the app last saw. The widget asks the server for one small thing, who is
/// training and when each record last changed (/v1/live, one request for everybody), and fetches a friend's record only when it has.
enum FriendsBoard {
    typealias Row = LiftSnap.Friends.Row
    private struct Kept: Codable { var sig: String; var at: Double; var m: String; var l: [Row] }
    private struct Live: Codable { var lv: Double?; var lx: Double?; var ra: Double? }
    private struct Rec: Codable {
        struct S: Codable { struct T: Codable { var m: String? }; var wk: Double?; var goal: Double?; var tr: T? }
        var s: S?
    }
    private static let key = "lift.friends"

    private static func sig(_ f: LiftSnap.Friends) -> String { f.m + f.l.map { "|\($0.c)\($0.w)/\($0.g)\($0.ra ?? 0)" }.joined() }
    private static func kept(_ f: LiftSnap.Friends) -> Kept? {
        guard let s = UserDefaults(suiteName: LiftSnap.groupId)?.data(forKey: key), let k = try? JSONDecoder().decode(Kept.self, from: s), k.sig == sig(f) else { return nil }
        return k
    }
    private static func get<T: Decodable>(_ u: String, _ t: T.Type) async -> T? {
        guard u.hasPrefix("https://"), let url = URL(string: u) else { return nil }
        guard let (d, r) = try? await URLSession.shared.data(for: URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 8)), (r as? HTTPURLResponse)?.statusCode == 200 else { return nil }
        return try? JSONDecoder().decode(t, from: d)
    }

    /// In the board's order: a goal hit first and then the most days, or else whoever is nearest their own. Another week's days are none.
    static func order(_ l: [Row], m: String, on d: Date) -> [Row] {
        let old = m != Day.monday(d)
        let a = l.map { r -> Row in var q = r; if old { q.w = 0 }; return q }
        func before(_ x: (Int, Row), _ y: (Int, Row)) -> Bool {
            let p = x.1.part, q = y.1.part
            if p >= 1 && q >= 1 { return x.1.w != y.1.w ? x.1.w > y.1.w : x.0 < y.0 }
            if p != q { return p > q }
            return x.1.w != y.1.w ? x.1.w > y.1.w : x.0 < y.0
        }
        let s = a.enumerated().map { ($0.offset, $0.element) }.sorted(by: before).map { $0.1 }
        if s.count > 4, let me = s.first(where: { $0.me == true }), !s.prefix(4).contains(where: { $0.me == true }) { return Array(s.prefix(3)) + [me] }
        return Array(s.prefix(4))
    }

    static func now(_ s: LiftSnap?, on d: Date) -> [Row]? {
        guard let f = s?.fr else { return nil }
        if let k = kept(f) { return order(k.l, m: k.m, on: d) }
        return order(f.l, m: f.m, on: d)
    }

    static func ask(_ s: LiftSnap?) async {
        guard let f = s?.fr else { return }
        let had = kept(f), codes = f.l.map { $0.c }.filter { !$0.isEmpty }, t = Date(), mon = Day.monday(t)
        // the app hands over a new snapshot often while it is being used: once in five minutes is enough
        if codes.isEmpty || (had != nil && t.timeIntervalSince1970 - had!.at < 300) { return }
        guard let live = await get(f.u + "/v1/live?c=" + codes.joined(separator: ","), [String: Live?].self) else { return }
        var l = had?.l ?? f.l
        let turned = (had?.m ?? f.m) != mon
        for i in l.indices {
            if turned { l[i].w = 0 }
            guard !l[i].c.isEmpty, let q = live[l[i].c], let v = q else { continue }
            l[i].lv = v.lv; l[i].lx = v.lx
            if let ra = v.ra, ra > 0, turned || ra != l[i].ra, let r = await get(f.u + "/v1/lift/" + l[i].c, Rec.self), let z = r.s {
                l[i].w = z.tr?.m == nil || z.tr?.m == mon ? Int(z.wk ?? 0) : 0; l[i].g = max(1, Int(z.goal ?? 1)); l[i].ra = ra
            }
        }
        if let d = try? JSONEncoder().encode(Kept(sig: sig(f), at: t.timeIntervalSince1970, m: mon, l: l)) { UserDefaults(suiteName: LiftSnap.groupId)?.set(d, forKey: key) }
    }

    /// for the gallery, where somebody with no friends on Solva yet is shown what it would look like
    static let show: [Row] = [Row(n: "You", c: "", h: "#ff6b35", w: 4, g: 4, me: true), Row(n: "Ella", c: "a", h: "#36c5b8", w: 3, g: 4, lv: 1, lx: 9e15), Row(n: "Marcus", c: "b", h: "#b88cff", w: 3, g: 5), Row(n: "Tom", c: "c", h: "#ffd166", w: 2, g: 5)]
}

struct FriendsEntry: TimelineEntry {
    let date: Date
    let rows: [FriendsBoard.Row]?
}

struct FriendsProvider: TimelineProvider {
    func placeholder(in context: Context) -> FriendsEntry { FriendsEntry(date: Date(), rows: FriendsBoard.show) }
    func getSnapshot(in context: Context, completion: @escaping (FriendsEntry) -> Void) {
        let r = FriendsBoard.now(LiftSnap.load(), on: Date())
        completion(FriendsEntry(date: Date(), rows: context.isPreview && (r?.count ?? 0) < 2 ? FriendsBoard.show : r))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<FriendsEntry>) -> Void) {
        Task {
            let s = LiftSnap.load()
            await FriendsBoard.ask(s)
            let t = Date(), l = FriendsBoard.now(s, on: t)
            // Training now goes out by itself when their workout would have ended, and the days when the week turns
            var at = [t, Day.midnight(after: t)]
            for r in l ?? [] { if let x = r.lx, r.training(t) { let e = Date(timeIntervalSince1970: x / 1000); if e < t.addingTimeInterval(86400) { at.append(e) } } }
            completion(Timeline(entries: at.sorted().map { FriendsEntry(date: $0, rows: FriendsBoard.now(s, on: $0)) }, policy: .after(t.addingTimeInterval(1800))))
        }
    }
}

struct FriendsView: View {
    var rows: [FriendsBoard.Row]?
    var date: Date
    var body: some View {
        let l = rows ?? []
        Group {
            if l.count < 2 {
                VStack(alignment: .leading, spacing: 3) {
                    Text("Friends").font(.system(size: 13, weight: .semibold)).foregroundColor(Night.label)
                    Text("See who is training").font(.system(size: 24, weight: .bold)).tracking(-0.5)
                    Text(rows == nil ? "Turn on Friends in Solva" : "Add a friend in Solva").font(.system(size: 13, weight: .medium)).foregroundColor(.white.opacity(0.85))
                    Spacer(minLength: 0)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            } else {
                HStack(spacing: 18) {
                    ZStack {
                        ForEach(Array(l.enumerated()), id: \.offset) { i, r in
                            LitRing(p: r.part, from: Day.color(r.h), to: Day.color(r.h), line: 5, glow: 0.55).padding(CGFloat(3 + 13 * i))
                        }
                    }
                    .aspectRatio(1, contentMode: .fit)
                    VStack(spacing: 0) {
                        ForEach(Array(l.enumerated()), id: \.offset) { i, r in
                            if i > 0 { Spacer(minLength: 0) }
                            let c = Day.color(r.h)
                            let who = Text(r.n).font(.system(size: 15.5, weight: .semibold)).tracking(-0.2)
                            let now = Text("Training now").font(.system(size: 11, weight: .semibold)).foregroundColor(c)
                            let days = Text("\(r.w) \(r.w == 1 ? "day" : "days")").font(.system(size: 13, weight: .medium)).monospacedDigit().foregroundColor(.white.opacity(0.8))
                            HStack(alignment: .center, spacing: 0) {
                                Circle().fill(c).frame(width: 7, height: 7).shadow(color: c, radius: 4).padding(.trailing, 9)
                                // A NAME IS NEVER CUT TO MAKE ROOM. Where all three do not fit, Training now stands where the days were: their ring still says those
                                if r.training(date) {
                                    ViewThatFits(in: .horizontal) {
                                        HStack(spacing: 0) { who.fixedSize(); now.fixedSize().padding(.leading, 6); Spacer(minLength: 8); days.fixedSize() }
                                        HStack(spacing: 0) { who.fixedSize(); Spacer(minLength: 8); now.fixedSize() }
                                        HStack(spacing: 0) { who; Spacer(minLength: 8); now.fixedSize() }
                                    }
                                } else { who; Spacer(minLength: 8); days.fixedSize() }
                            }
                            .lineLimit(1)
                            .accessibilityElement(children: .ignore)
                            .accessibilityLabel("\(r.n), \(r.w) \(r.w == 1 ? "day" : "days") this week" + (r.training(date) ? ", training now" : ""))
                        }
                    }
                    .padding(.vertical, l.count > 3 ? 7 : 20)
                }
            }
        }
        .foregroundColor(.white)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .widgetURL(URL(string: "solvaworkout://friends"))
    }
}

struct FriendsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LiftFriends", provider: FriendsProvider()) { e in FriendsView(rows: e.rows, date: e.date).liftBackground() }
            .configurationDisplayName("Friends")
            .description("Who is ahead this week, and who is training now.")
            .supportedFamilies([.systemMedium])
    }
}
