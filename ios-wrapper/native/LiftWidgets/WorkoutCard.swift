import SwiftUI
import WidgetKit
#if canImport(ActivityKit)
import ActivityKit

/// THE LOCK SCREEN CARD, on request, laid out as in a recording the owner sent: dark glass with a sheen across it, a bar a set,
/// and at the end the logo filling the right side. Ours is made of the app's sand and in its colour, and a workout cut short is
/// the same logo in red, blowing away. The grains are pictures (tools/widget-sand/bake.py) with no colour of their own, because
/// a card on the Lock Screen is drawn once by iOS and cannot run the app's sand. Never larger than the card: iOS then draws nothing.
@available(iOS 16.1, *)
struct WorkoutCard: View {
    let s: LiftRestAttributes.ContentState
    /// the rest is up. iOS draws the card again by itself at that moment, with the app closed
    let stale: Bool

    static let ground = Looks.rgb(0x0C0C0D)
    static let cut = Look(base: Looks.rgb(0x0A0202), glow: Looks.rgb(0xB01A1F), label: Looks.rgb(0xFF8A80), white: Looks.rgb(0xFFE9E6), ring: Looks.rgb(0xE2262B))
    var look: Look { s.k == "cut" ? Self.cut : Looks.named(s.look) }
    var over: Bool { s.k == "fin" || s.k == "cut" }

    var body: some View {
        ZStack(alignment: .topLeading) {
            if over { finish } else { live }
        }
        .padding(.horizontal, 18).padding(.vertical, 16)
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .frame(height: 160)
        .background { CardGlass(look: look, logo: over ? (s.k == "cut" ? "sand-cut" : "sand-done") : nil, rest: s.resting && !stale ? s.start...s.end : nil) }
        .foregroundColor(.white)
    }

    // MARK: training

    var live: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top, spacing: 12) {
                // two lines before it is made smaller: there is no next exercise under it, on request, since everybody trains in their own order
                Text(s.name ?? "Workout").font(.system(size: 21, weight: .semibold)).tracking(-0.4).lineLimit(2).minimumScaleFactor(0.75)
                Spacer(minLength: 0)
                VStack(alignment: .trailing, spacing: 3) {
                    CardClock(s: s, stale: stale).font(.system(size: 23, weight: .semibold)).frame(width: 96, alignment: .trailing)
                    Text(s.resting ? (stale ? "Ready" : "Rest") : "\(s.done ?? 0) of \(s.of ?? 0) sets").font(.system(size: 14, weight: .medium))
                        .foregroundColor(s.resting ? (stale ? look.label : .white.opacity(0.85)) : .white.opacity(0.55)).lineLimit(1)
                }
            }
            Spacer(minLength: 0)
            SetBars(sets: s.sets ?? [], at: s.at, now: s.now ?? "", look: look).frame(height: 50)
        }
    }

    // MARK: the last card

    var recs: Text? {
        guard let p = s.prs, p > 0 else { return nil }
        return Text(p == 1 ? "1 PR" : "\(p) PRs").fontWeight(.semibold).foregroundColor(look.label)
    }

    var finish: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(s.k == "cut" ? "Cut short." : "Finished.").font(.system(size: 22, weight: .bold)).tracking(-0.4)
            // the name and its records on one line, or the records under a long name
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 0) { Text(s.name ?? "").fixedSize(); if recs != nil { Text(" \u{00B7} ").foregroundColor(.white.opacity(0.5)); recs } }
                VStack(alignment: .leading, spacing: 2) { Text(s.name ?? "").lineLimit(1).minimumScaleFactor(0.85); recs }
            }.font(.system(size: 14)).padding(.top, 4)
            Spacer(minLength: 0)
            Text(s.time ?? "").font(.system(size: 22, weight: .semibold)).monospacedDigit().tracking(-0.4)
            Text(s.sum ?? "").font(.system(size: 14)).foregroundColor(.white.opacity(0.6)).lineLimit(1).minimumScaleFactor(0.8).padding(.top, 3)
        }
        // clear of the logo, however long the workout's name is
        .frame(maxWidth: 168, maxHeight: .infinity, alignment: .leading)
    }
}

/// The rest counting down; the workout counting up when there is none, or when it is over.
@available(iOS 16.1, *)
struct CardClock: View {
    let s: LiftRestAttributes.ContentState
    let stale: Bool
    var body: some View {
        Group {
            if s.resting && !stale { Text(timerInterval: s.start...s.end, countsDown: true) }
            else { Text(s.began ?? s.start, style: .timer) }
        }
        .monospacedDigit().multilineTextAlignment(.trailing).lineLimit(1).minimumScaleFactor(0.6)
    }
}

/// A BAR A SET: the app's colour at its fullest for one that is done ("brighter saturation", on request, where it was a paler tint going dark at the foot), and a record is the brightest, wide, lit from the top and glowing, on request.
/// The set you are on is the long dark one. Many sets make the bars thinner, never the words.
struct SetBars: View {
    let sets: [Int]
    let at: Int?
    let now: String
    let look: Look
    var h: CGFloat = 50

    var body: some View {
        GeometryReader { g in
            let n = sets.count, recs = sets.filter { $0 == 2 }.count, gap: CGFloat = n > 7 ? 4 : 6, pr: CGFloat = n > 7 ? 32 : 42
            let open = at != nil
            // what is left once the long one, the records and the gaps have theirs
            let room = g.size.width - (open ? 152 : 0) - CGFloat(recs) * pr - CGFloat(max(0, n - 1)) * gap
            let thin = max(1, n - recs - (open ? 1 : 0)), bar = max(3, min(open ? 12 : 200, room / CGFloat(thin)))
            HStack(spacing: gap) {
                ForEach(Array(sets.enumerated()), id: \.offset) { i, k in
                    if i == at { current(i, n) }
                    else if k == 2 { record.frame(width: pr) }
                    else { RoundedRectangle(cornerRadius: min(bar / 2, 14), style: .continuous).fill(k == 1 ? AnyShapeStyle(done) : AnyShapeStyle(Color.white.opacity(0.09))).frame(width: bar) }
                }
            }
        }
        .frame(height: h)
    }

    var done: LinearGradient { LinearGradient(colors: [look.ring.vivid(1.18, 1.12).mixed(look.label, 0.12), look.ring.vivid(1.22, 0.98)], startPoint: .top, endPoint: .bottom) }

    var record: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 13, style: .continuous).fill(look.ring.vivid(1.15, 1.1)).blur(radius: 9).opacity(0.95)
            RoundedRectangle(cornerRadius: 13, style: .continuous)
                .fill(LinearGradient(stops: [.init(color: look.white, location: 0), .init(color: look.label, location: 0.34), .init(color: look.ring.vivid(1.15, 1.1), location: 1)], startPoint: UnitPoint(x: 0.75, y: -0.1), endPoint: UnitPoint(x: 0.35, y: 1)))
                .overlay(RoundedRectangle(cornerRadius: 13, style: .continuous).strokeBorder(LinearGradient(colors: [.white, .white.opacity(0)], startPoint: .top, endPoint: .center), lineWidth: 0.8))
            VStack(spacing: 1) {
                Image(systemName: "star.fill").font(.system(size: 13))
                if h > 40 { Text("PR").font(.system(size: 13, weight: .heavy)) }
            }.foregroundColor(look.base)
        }
    }

    func current(_ i: Int, _ n: Int) -> some View {
        HStack(spacing: 8) {
            Text(now).font(.system(size: 17, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.65).layoutPriority(1)
            Spacer(minLength: 0)
            Text("Set \(i + 1) of \(n)").font(.system(size: 14, weight: .medium)).foregroundColor(.white.opacity(0.68)).lineLimit(1).minimumScaleFactor(0.7)
        }
        .padding(.horizontal, 14)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Color(white: 0.17)))
    }
}

/// The glass: near black, a sheen across it, sand so faint it is only felt, and on the last card the logo.
struct CardGlass: View {
    let look: Look
    let logo: String?
    var rest: ClosedRange<Date>? = nil
    var body: some View {
        ZStack(alignment: .trailing) {
            LinearGradient(stops: [.init(color: Color(white: 0.043), location: 0), .init(color: Color(white: 0.07), location: 0.4), .init(color: Color(white: 0.138), location: 0.64),
                                   .init(color: Color(white: 0.07), location: 0.85), .init(color: Color(white: 0.045), location: 1)], startPoint: UnitPoint(x: 0, y: 0.32), endPoint: UnitPoint(x: 1, y: 0.68))
            if let r = rest { RestLight(range: r, look: look) }
            if logo != nil {
                RadialGradient(colors: [look.ring.opacity(0.34), look.ring.opacity(0)], center: .center, startRadius: 0, endRadius: 120).frame(width: 260, height: 160)
            }
            sand("sand-bed", 360).foregroundColor(.white).opacity(0.5)
            if let l = logo {
                LinearGradient(colors: [look.label, look.ring, look.ring], startPoint: .topTrailing, endPoint: .bottomLeading).frame(width: 236, height: 160).mask(sand(l + "-a", 236))
                look.white.frame(width: 236, height: 160).mask(sand(l + "-b", 236))
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .trailing)
        .clipped()
    }
    func sand(_ n: String, _ w: CGFloat) -> some View {
        Image(uiImage: UIImage(named: n) ?? UIImage()).renderingMode(.template).resizable().frame(width: w, height: 160)
    }
}

/// HOME'S OWN LIGHT WHILE YOU REST, on request ("a slight glow like we have on the top of the home screen ... which kind of moves around"):
/// it hangs from the top in the app's colour, and as the rest runs a deep one draws back to the left while a paler one comes in from the right.
/// iOS runs no animation of an app's on the Lock Screen. What it does keep moving by itself, with the phone locked, is a bar counting down,
/// so each light is one of those, tall and blurred until nothing of a bar is left. It goes out when the rest is up.
struct RestLight: View {
    let range: ClosedRange<Date>
    let look: Look
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .top) {
                Ellipse().fill(look.ring).frame(width: g.size.width + 80, height: 120).blur(radius: 26).opacity(0.2).offset(y: -62)
                bar(down: true, look.ring.vivid(1.1, 1), g.size.width + 60).opacity(0.52)
                // a paler shade of the same, never the palest: thin over black that is a brown
                bar(down: false, look.ring.vivid(1.05, 1.1).mixed(look.label, 0.4), g.size.width + 60).scaleEffect(x: -1).opacity(0.42)
            }
            .frame(width: g.size.width, height: g.size.height, alignment: .top)
        }
        .mask(LinearGradient(stops: [.init(color: .black, location: 0), .init(color: .black.opacity(0.7), location: 0.28), .init(color: .black.opacity(0.25), location: 0.58), .init(color: .clear, location: 0.88)], startPoint: .top, endPoint: .bottom))
    }
    /// the empty part of the bar is grey: tinted over, it is nearly nothing
    func bar(down: Bool, _ c: Color, _ w: CGFloat) -> some View {
        ProgressView(timerInterval: range, countsDown: down) { EmptyView() } currentValueLabel: { EmptyView() }
            .progressViewStyle(.linear).tint(.white).frame(width: w, height: 4).scaleEffect(x: 1, y: 24).colorMultiply(c).blur(radius: 24)
    }
}

/// Our mark, small and in one colour, for the Dynamic Island. The same shape as the icon (tools/make-icons.js).
struct SolvaMark: Shape {
    func path(in r: CGRect) -> Path {
        let k = min(r.width / 256, r.height / 160)
        func pt(_ x: Double, _ y: Double) -> CGPoint { CGPoint(x: r.midX + x * k, y: r.midY + (y - 2) * k) }
        var p = Path()
        var bar = Path(); bar.move(to: pt(-92, 6)); bar.addCurve(to: pt(92, 6), control1: pt(-56, -26), control2: pt(56, -26))
        p.addPath(bar.strokedPath(StrokeStyle(lineWidth: 19 * k, lineCap: .round)))
        for (cx, cy, h, w, a) in [(59.0, -6.0, 150.0, 42.0, 20.0), (99, 18, 100, 36, 31), (80, 8, 60, 24, 25)] {
            let t = a * Double.pi / 180, s = sin(t) * (h - w) / 2, c = cos(t) * (h - w) / 2
            for m in [-1.0, 1.0] {
                var l = Path(); l.move(to: pt(m * (cx + s), cy - c)); l.addLine(to: pt(m * (cx - s), cy + c))
                p.addPath(l.strokedPath(StrokeStyle(lineWidth: w * k, lineCap: .round)))
            }
        }
        return p
    }
}

extension Color {
    /// this colour with some of another in it
    func mixed(_ o: Color, _ t: Double) -> Color {
        var a = (CGFloat(0), CGFloat(0), CGFloat(0), CGFloat(0)), b = a
        UIColor(self).getRed(&a.0, green: &a.1, blue: &a.2, alpha: &a.3); UIColor(o).getRed(&b.0, green: &b.1, blue: &b.2, alpha: &b.3)
        let m = { (x: CGFloat, y: CGFloat) in Double(x) + (Double(y) - Double(x)) * t }
        return Color(red: m(a.0, b.0), green: m(a.1, b.1), blue: m(a.2, b.2))
    }
    /// the same hue, fuller and brighter
    func vivid(_ s: CGFloat, _ v: CGFloat) -> Color {
        var h = CGFloat(0), a = CGFloat(0), b = CGFloat(0), o = CGFloat(0); UIColor(self).getHue(&h, saturation: &a, brightness: &b, alpha: &o)
        return Color(UIColor(hue: h, saturation: min(1, a * s), brightness: min(1, b * v), alpha: 1))
    }
}

@available(iOS 16.1, *)
struct WorkoutLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: LiftRestAttributes.self) { context in
            WorkoutCard(s: context.state, stale: context.isStale)
                .activityBackgroundTint(WorkoutCard.ground)
                .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { context in
            let s = context.state, card = WorkoutCard(s: s, stale: context.isStale), look = card.look
            return DynamicIsland {
                // beside the camera there is only room for something short, so the mark and the clock are there and the name has a line of its own
                DynamicIslandExpandedRegion(.leading) { SolvaMark().fill(look.ring).frame(width: 46, height: 29).padding(.leading, 8).padding(.top, 4) }
                DynamicIslandExpandedRegion(.trailing) {
                    VStack(alignment: .trailing, spacing: 1) {
                        if card.over { Text(s.time ?? "").font(.system(size: 19, weight: .semibold)).monospacedDigit() }
                        else {
                            CardClock(s: s, stale: context.isStale).font(.system(size: 19, weight: .semibold)).frame(width: 78, alignment: .trailing)
                            if s.resting { Text(context.isStale ? "Ready" : "Rest").font(.system(size: 13, weight: .medium)).foregroundColor(look.label) }
                        }
                    }.padding(.trailing, 8).padding(.top, 2)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(alignment: .leading, spacing: 9) {
                        Text(card.over ? (s.k == "cut" ? "Cut short." : "Finished.") : (s.name ?? "Workout")).font(.system(size: 18, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.75)
                        if card.over { Text(s.sum ?? "").font(.system(size: 14)).foregroundColor(.white.opacity(0.6)) }
                        else { SetBars(sets: s.sets ?? [], at: s.at, now: s.now ?? "", look: look, h: 38) }
                    }
                    // in from the sides and up from the foot, or the island's round corners cut the first bar
                    .frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 10).padding(.bottom, 8)
                }
            } compactLeading: {
                SolvaMark().fill(look.ring).frame(width: 26, height: 17)
            } compactTrailing: {
                if card.over { Text(s.time ?? "").monospacedDigit().foregroundColor(look.label) }
                else { CardClock(s: s, stale: context.isStale).foregroundColor(s.resting ? look.label : .white).frame(width: 46, alignment: .trailing) }
            } minimal: {
                SolvaMark().fill(look.ring).frame(width: 22, height: 14)
            }
        }
    }
}
#endif
