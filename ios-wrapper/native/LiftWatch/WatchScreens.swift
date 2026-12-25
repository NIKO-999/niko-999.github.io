import SwiftUI

/// THE WATCH IS THE APP'S OWN CARD, chosen off three sets of pictures (this, the edge of the screen as a gauge, and one huge figure): the
/// current exercise's card with its glow, the lit set dots, the two boxes, the rest bar, the week's row. Solvas has its hills, leaves and flower.
/// One thing is from the third set: when a rest is over the WHOLE screen is the look's colour, so it can be read across a gym.
/// The colour is earned, as on the phone: the weight, a done set, the main button, a record. Never a name or an hour.
struct Skin {
    let solvas: Bool
    let ac: Color
    var ink: Color { Looks.rgb(solvas ? 0xF5F5F2 : 0xF7F7F8) }
    var dim: Color { Looks.rgb(solvas ? 0xB2B2B6 : 0xA3A3A9) }
    var card: Color { Looks.rgb(0x141416) }
    var box: Color { Looks.rgb(0x222226) }
    var line: Color { Looks.rgb(0x26262A) }
    var off: Color { Looks.rgb(0x6A6A70) }
    /// words on the look's colour
    var on: Color { Looks.rgb(solvas ? 0x0D150C : 0x0C0A08) }
    /// the weight and the quiet buttons: a lighter leaf on Solvas's dark greens
    var lit: Color { solvas ? Looks.rgb(0xA9CC78) : ac }
    var warm: Color { solvas ? Looks.rgb(0xF0A771) : ac }

    enum W { case light, plain, medium, bold }
    func font(_ size: CGFloat, _ w: W = .plain) -> Font {
        if solvas { return .solvas(size, w == .light ? .light : w == .medium ? .medium : .regular) }
        return .system(size: size, weight: w == .plain ? .regular : w == .medium ? .semibold : .bold)
    }
}

/// The drawings were made at 41mm and 46mm; every other size falls on the line between and past them.
struct Fit {
    let size: CGSize
    let u: CGFloat
    /// where the page starts, under the time
    let top: CGFloat
    /// THE TIME IS NOT AT ONE HEIGHT, and nothing in watchOS says where it is, so its middle was read off a picture of each: 40, 44, 41, 42, 45, 46mm and the Ultras.
    /// The safe area is no guide: on the 40mm it keeps twelve points more than the time needs.
    let clock: CGFloat
    static let clocks: [(CGFloat, CGFloat)] = [(197, 16), (224, 19.5), (215, 21), (223, 22), (242, 23.5), (248, 25.5), (251, 28.5), (257, 28.5)]
    init(_ s: CGSize) {
        size = s; u = max(-0.6, min(1.3, (s.height - 215) / 33))
        clock = Fit.clocks.min { abs($0.0 - s.height) < abs($1.0 - s.height) }!.1
        top = clock + 12.5
    }
    func callAsFunction(_ small: CGFloat, _ big: CGFloat) -> CGFloat { small + (big - small) * u }
    /// the screen's own corner
    var corner: CGFloat { size.width * 0.258 }
}

/// A screen drawn edge to edge, with the time left where watchOS puts it.
struct Screen<C: View>: View {
    let sk: Skin
    var title = ""
    var tint: Color? = nil
    @ViewBuilder let content: (Fit) -> C
    var body: some View {
        GeometryReader { g in
            let i = g.safeAreaInsets, f = Fit(CGSize(width: g.size.width + i.leading + i.trailing, height: g.size.height + i.top + i.bottom))
            ZStack(alignment: .topLeading) {
                Color.black
                content(f)
                if !title.isEmpty {
                    Text(title).font(sk.font(14, .medium)).foregroundColor(tint ?? sk.dim).lineLimit(1)
                        .frame(height: 18).offset(x: f(23, 27), y: f.clock - 8.5)
                }
            }.frame(width: f.size.width, height: f.size.height).offset(x: -i.leading, y: -i.top)
        }.background(Color.black.ignoresSafeArea())
    }
}

/// A card whose foot follows the screen's corner, so the card and the case are one curve.
struct Foot: InsettableShape {
    var top: CGFloat = 24
    var left: CGFloat
    var right: CGFloat
    var inset: CGFloat = 0
    func inset(by a: CGFloat) -> Foot { var s = self; s.inset += a; return s }
    func path(in r0: CGRect) -> Path {
        let r = r0.insetBy(dx: inset, dy: inset), t = max(0, top - inset), a = max(0, left - inset), b = max(0, right - inset)
        var p = Path()
        p.move(to: CGPoint(x: r.minX + t, y: r.minY))
        p.addArc(tangent1End: CGPoint(x: r.maxX, y: r.minY), tangent2End: CGPoint(x: r.maxX, y: r.maxY), radius: t)
        p.addArc(tangent1End: CGPoint(x: r.maxX, y: r.maxY), tangent2End: CGPoint(x: r.minX, y: r.maxY), radius: b)
        p.addArc(tangent1End: CGPoint(x: r.minX, y: r.maxY), tangent2End: CGPoint(x: r.minX, y: r.minY), radius: a)
        p.addArc(tangent1End: CGPoint(x: r.minX, y: r.minY), tangent2End: CGPoint(x: r.maxX, y: r.minY), radius: t)
        p.closeSubpath()
        return p
    }
}

extension View {
    func cardFace<S: InsettableShape>(_ s: S, _ sk: Skin, live: Bool = false) -> some View {
        background {
            s.fill(sk.card)
            if live { s.strokeBorder(sk.ac.opacity(0.6), lineWidth: 1).shadow(color: sk.ac.opacity(0.7), radius: 5) } else { s.strokeBorder(sk.line, lineWidth: 1) }
        }
    }
    /// Placed as the drawing has it: from the top left, at a size.
    func at(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ a: Alignment = .topLeading) -> some View {
        frame(width: max(0, w), height: max(0, h), alignment: a).offset(x: x, y: y)
    }
}

/// The main button, and the quiet ones.
struct Pill: ButtonStyle {
    let fill: Color; let ink: Color; let font: Font
    func makeBody(configuration c: Configuration) -> some View {
        c.label.font(font).foregroundColor(ink).lineLimit(1).minimumScaleFactor(0.7).padding(.horizontal, 8)
            .frame(maxWidth: .infinity, maxHeight: .infinity).background(Capsule().fill(fill)).contentShape(Capsule())
            .scaleEffect(c.isPressed ? 0.97 : 1).opacity(c.isPressed ? 0.8 : 1)
    }
}
extension Skin {
    var main: Pill { Pill(fill: ac, ink: on, font: font(17, .medium)) }
    func quiet(_ fill: Color) -> Pill { Pill(fill: fill, ink: solvas ? lit : ink, font: font(16, .medium)) }
}

/// The app's leaf as a shape, for a dot, a tick or today's outline.
struct Leaf: Shape {
    func path(in r: CGRect) -> Path {
        let k = min(r.width, r.height) / 44
        func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: r.minX + x * k, y: r.minY + y * k) }
        var q = Path()
        q.move(to: p(5, 35)); q.addCurve(to: p(36, 4), control1: p(2, 16), control2: p(14, 4)); q.addCurve(to: p(5, 35), control1: p(38, 26), control2: p(24, 39)); q.closeSubpath()
        return q
    }
}

/// The sets of the exercise, lit as they are done. More than six are said in figures: the title above has them.
struct Dots: View {
    let sk: Skin; let act: WAct
    var body: some View {
        let ok = act.ok ?? (0..<max(0, act.of ?? 0)).map { $0 < (act.i ?? 0) ? 1 : 0 }
        if ok.count <= 6 {
            HStack(spacing: sk.solvas ? 3 : ok.count > 4 ? 3 : 5) {
                ForEach(Array(ok.enumerated()), id: \.offset) { _, o in
                    if sk.solvas { Leaf().fill(o == 1 ? sk.ac : sk.off).frame(width: 11, height: 11) } else { Circle().fill(o == 1 ? sk.ac : sk.off).frame(width: 8, height: 8) }
                }
            }.fixedSize().accessibilityHidden(true)
        }
    }
}

/// The app's three waves behind a rest.
struct Waves: View {
    var tones: [UInt32] = [0x35602C, 0x264A21, 0x173215]
    var body: some View {
        Canvas { c, s in
            let kx = s.width / 390, ky = s.height / 170
            func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * kx, y: y * ky) }
            let ws: [[CGFloat]] = [[34, 70, 4, 130, 6, 195, 28, 330, 56, 22], [54, 80, 26, 150, 32, 215, 46, 340, 64, 44], [74, 90, 50, 160, 58, 240, 68, 350, 80, 64]]
            for (i, w) in ws.enumerated() {
                var q = Path()
                q.move(to: p(0, w[0]))
                q.addCurve(to: p(w[5], w[6]), control1: p(w[1], w[2]), control2: p(w[3], w[4]))
                // the second curve leaves as the first arrived
                q.addCurve(to: p(390, w[9]), control1: p(w[5] * 2 - w[3], w[6] * 2 - w[4]), control2: p(w[7], w[8]))
                q.addLine(to: p(390, 171)); q.addLine(to: p(0, 171)); q.closeSubpath()
                c.fill(q, with: .color(Looks.rgb(tones[i])))
            }
        }.accessibilityHidden(true)
    }
}

/// What is next, over a rest.
struct NextCard: View {
    let sk: Skin; let act: WAct?
    var live = false
    var body: some View {
        HStack(spacing: 6) {
            VStack(alignment: .leading, spacing: 0) {
                Text(act?.ex ?? "Rest").font(sk.font(15, .medium)).foregroundColor(sk.ink).lineLimit(1).minimumScaleFactor(0.75)
                if let a = act { Text(a.plan).font(sk.font(13)).foregroundColor(sk.dim).lineLimit(1).minimumScaleFactor(0.8) }
            }
            Spacer(minLength: 0)
            if let a = act { Dots(sk: sk, act: a) }
        }
        .padding(.horizontal, 13).frame(maxHeight: .infinity)
        .cardFace(RoundedRectangle(cornerRadius: 20, style: .continuous), sk, live: live)
        .accessibilityElement(children: .combine)
    }
}

struct TodayScreen: View {
    let sk: Skin; let snap: WSnap?; let start: () -> Void
    var body: some View {
        Screen(sk: sk, title: sk.solvas ? "" : "Today") { f in
            let W = f.size.width, H = f.size.height, e = f(5, 6), top = sk.solvas ? max(f(72, 80), f.top) : f.top, b = f(7, 8), bh = f(42, 46)
            if sk.solvas {
                let h = Double(f(112, 126))
                SvPicture(scene: SolvasArt.terraces(w: Double(W), h: h, dark: true, top: Double(f(50, 56)), sun: (Double(f(96, 112)), Double(f(38, 43)), Double(f(11, 13))), seed: 9, ph: 1, hill: 14))
                    .mask(LinearGradient(stops: [.init(color: .black, location: 0.58), .init(color: .clear, location: 1)], startPoint: .top, endPoint: .bottom))
                    .at(0, 0, W, CGFloat(h))
                SvPicture(scene: SolvasArt.frond(dark: true), fill: false).scaleEffect(x: -1).at(-10, f(-8, -6), f(108, 118), f(65, 71))
            }
            VStack(alignment: .leading, spacing: 0) {
                if let t = snap?.today {
                    let nm = t.rest == true ? "Rest day" : t.name, big = sk.solvas ? f(25, 29) : f(30, 34)
                    // a short name is big; a long one is two lines, and gives up the line under it
                    ViewThatFits(in: .horizontal) {
                        Text(nm).font(sk.font(big, .bold)).lineLimit(1).fixedSize()
                        Text(nm).font(sk.font(big * 0.78, .bold)).lineLimit(1).fixedSize()
                        Text(nm).font(sk.font(sk.solvas ? f(17, 20) : f(20, 23), .bold)).lineLimit(2).minimumScaleFactor(0.8).fixedSize(horizontal: false, vertical: true)
                    }.foregroundColor(sk.ink)
                    if t.rest != true {
                        if let s = t.sub, !s.isEmpty, nm.count < 16 { Text(s).font(sk.font(14)).foregroundColor(sk.dim).lineLimit(1).padding(.top, 2) }
                        if let m = t.min, let n = t.ex, n > 0, !t.done {
                            Text("~\(m) min · \(n) exercise\(n == 1 ? "" : "s")").font(sk.font(13)).foregroundColor(sk.ink).lineLimit(1).minimumScaleFactor(0.8).padding(.top, sk.solvas ? 5 : f(9, 13))
                        }
                    }
                } else { Text("Open Solva on your iPhone").font(sk.font(16, .medium)).foregroundColor(sk.ink) }
                Spacer(minLength: 0)
            }
            .padding(.horizontal, f(14, 17)).padding(.top, sk.solvas ? f(6, 9) : f(12, 15)).padding(.bottom, bh + b)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .cardFace(Foot(left: f.corner - e, right: f.corner - e), sk)
            .at(e, top, W - e * 2, H - top - e)
            if let t = snap?.today, t.rest != true {
                Group {
                    if t.done {
                        HStack(spacing: 7) { Mark(sk: sk, size: 24); Text("Done").font(sk.font(17, .medium)).foregroundColor(sk.ink) }.frame(maxWidth: .infinity, maxHeight: .infinity)
                    } else { Button("Start", action: start).buttonStyle(sk.main) }
                }.at(e + b, H - e - b - bh, W - (e + b) * 2, bh)
            }
        }
    }
}

/// The round tick, or the leaf.
struct Mark: View {
    let sk: Skin; let size: CGFloat
    var body: some View {
        ZStack {
            Circle().fill(sk.ac)
            if sk.solvas { Leaf().fill(.white).frame(width: size * 0.58, height: size * 0.58) } else { Image(systemName: "checkmark").font(.system(size: size * 0.44, weight: .bold)).foregroundColor(sk.on) }
        }.frame(width: size, height: size).accessibilityHidden(true)
    }
}

struct WeekScreen: View {
    let sk: Skin; let snap: WSnap?
    /// Monday first, as the phone's row is
    private var now: Int { (Calendar.current.component(.weekday, from: Date()) + 5) % 7 }
    var body: some View {
        let n = snap?.week?.n ?? 0, goal = snap?.week?.goal ?? 0, days = snap?.week?.days ?? []
        Screen(sk: sk, title: "This week") { f in
            let W = f.size.width, H = f.size.height, e = f(5, 6), top = f.top, g = f(60, 70)
            VStack(spacing: 0) {
                HStack(spacing: f(11, 14)) {
                    if sk.solvas { SvFlower(n: max(goal, 1), on: n, dark: true).frame(width: g + 4, height: g + 4) } else {
                        ZStack {
                            Circle().stroke(sk.off, lineWidth: 7)
                            Circle().trim(from: 0, to: min(1, CGFloat(n) / CGFloat(max(goal, 1)))).stroke(Looks.rgb(0xD6D6DA), style: StrokeStyle(lineWidth: 7, lineCap: .round)).rotationEffect(.degrees(-90))
                            Image(systemName: "flame.fill").font(.system(size: g * 0.32)).foregroundColor(sk.ink)
                        }.padding(4).frame(width: g, height: g)
                    }
                    VStack(alignment: .leading, spacing: 0) {
                        (Text("\(n)").foregroundColor(sk.ink) + Text(goal > 0 ? "/\(goal)" : "").foregroundColor(sk.dim)).font(sk.font(f(33, 38), .bold)).lineLimit(1).minimumScaleFactor(0.7)
                        Text(n == 1 && goal == 0 ? "workout" : "workouts").font(sk.font(13)).foregroundColor(sk.dim)
                    }
                }
                HStack(spacing: 0) {
                    ForEach(0..<7, id: \.self) { i in
                        let d = i < days.count ? days[i] : 0
                        VStack(spacing: 4) {
                            day(d, i).frame(width: 16, height: 16)
                            Text(String(Array("MTWTFSS")[i])).font(sk.font(12, .medium)).foregroundColor(d == 1 || i == now ? sk.ink : sk.dim)
                        }.frame(maxWidth: .infinity)
                    }
                }.padding(.top, f(14, 18)).padding(.horizontal, f(6, 9))
                if let s = snap?.streak, s > 0 {
                    HStack(spacing: 6) {
                        Image(systemName: sk.solvas ? "leaf.fill" : "flame.fill").font(.system(size: 13)).foregroundColor(sk.ac)
                        Text("\(s)-week streak").font(sk.font(14, .medium)).foregroundColor(sk.ink)
                    }.padding(.top, f(12, 17))
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .cardFace(Foot(left: f.corner - e, right: f.corner - e), sk)
            .at(e, top, W - e * 2, H - top - e)
        }.accessibilityElement(children: .ignore)
            .accessibilityLabel("\(n) of \(goal) workouts this week" + ((snap?.streak ?? 0) > 0 ? ", \(snap?.streak ?? 0)-week streak" : ""))
    }
    @ViewBuilder private func day(_ d: Int, _ i: Int) -> some View {
        if d == 3 { Image(systemName: "snowflake").font(.system(size: 13, weight: .bold)).foregroundColor(sk.ink) }
        else if sk.solvas {
            if d == 1 { Leaf().fill(sk.ac) } else if i == now { Leaf().stroke(sk.warm, lineWidth: 1.5).padding(1) } else { Leaf().fill(sk.off) }
        } else if d == 1 { Circle().fill(sk.ac).padding(1) } else { Circle().strokeBorder(i == now ? Looks.rgb(0xC9C9CE) : sk.off, lineWidth: 2).padding(1) }
    }
}

struct SetScreen: View {
    let sk: Skin; let act: WAct; let log: (Double, Int) -> Void
    enum Box: Hashable { case w, r }
    @FocusState private var on: Box?
    @State private var w: Double = 0
    @State private var r: Int = 8
    /// THE CROWN COUNTS STEPS FROM WHAT THE PHONE SUGGESTED, not the weight itself: a crown that turns in steps of 2.5 rounds a 34 kg dumbbell to 35 at the first touch.
    @State private var cw: Double = 0
    @State private var cr: Double = 0

    private var hold: Bool { act.h == 1 }
    private var step: Double { act.st ?? 2.5 }
    private var rs: Int { hold ? 5 : 1 }
    private var w0: Double { act.w ?? 0 }
    private var r0: Int { act.r ?? 8 }
    private var low: Double { -(w0 / step).rounded(.up) }
    private var rlow: Double { -Double(max(0, (r0 - 1) / rs)) }
    private var rtop: Double { max(rlow + 1, Double((act.mx ?? 50) - r0) / Double(rs)) }
    private func reset() { w = w0; r = r0; cw = 0; cr = 0 }

    var body: some View {
        Screen(sk: sk, title: "Set \(act.no) of \(act.of ?? act.no)") { f in
            let W = f.size.width, H = f.size.height, top = f.top + 1, foot = f(56, 63), p = f(7, 8), gap = f(5, 6), bw = W - 16 - p * 2 - gap, bh = max(58, f(58, 72))
            ZStack(alignment: .topLeading) {
                // a long name takes the whole line, and the dots go down beside last time's figures
                ViewThatFits(in: .horizontal) {
                    VStack(alignment: .leading, spacing: 1) {
                        HStack(spacing: 6) { name(f).fixedSize(); Spacer(minLength: 0); Dots(sk: sk, act: act) }
                        last
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        Text(act.ex ?? "").font(sk.font(15, .medium)).foregroundColor(sk.ink).lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth: .infinity, alignment: .leading)
                        ViewThatFits(in: .horizontal) {
                            HStack(spacing: 6) { last.fixedSize(); Spacer(minLength: 0); Dots(sk: sk, act: act) }
                            HStack(spacing: 6) { Text(act.last ?? "").font(sk.font(13)).foregroundColor(sk.dim).lineLimit(1).fixedSize(); Spacer(minLength: 0); Dots(sk: sk, act: act) }
                            // half a figure is worse than no dots, and the title says which set it is
                            last
                        }
                    }
                }.padding(.horizontal, f(13, 15)).padding(.top, f(8, 11))
                HStack(spacing: gap) {
                    box(act.weight(w), act.u ?? "kg", .w, f).frame(width: bw * 0.62)
                        .digitalCrownRotation($cw, from: low, through: 400, by: 1, sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
                        .accessibilityAdjustableAction { d in cw = max(low, cw + (d == .increment ? 1 : -1)) }
                    box("\(r)", hold ? "sec" : "reps", .r, f)
                        .digitalCrownRotation($cr, from: rlow, through: rtop, by: 1, sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
                        .accessibilityAdjustableAction { d in cr = min(rtop, max(rlow, cr + (d == .increment ? 1 : -1))) }
                }.frame(width: bw + gap, height: bh).offset(x: p, y: H - top - foot - p - bh)
            }
            .frame(width: W - 16, height: H - top - foot, alignment: .topLeading)
            .cardFace(RoundedRectangle(cornerRadius: 26, style: .continuous), sk, live: true)
            .offset(x: 8, y: top)
            Button { log(w, r) } label: {
                HStack(spacing: 7) {
                    if sk.solvas { Leaf().fill(sk.on).frame(width: 16, height: 16) } else { Image(systemName: "checkmark").font(.system(size: 15, weight: .bold)) }
                    Text("Done")
                }
            }.buttonStyle(sk.main).at(f(11, 14), H - f(50, 56), W - f(22, 28), f(42, 46))
        }
        .onChange(of: cw) { v in w = max(0, w0 + v.rounded() * step) }
        .onChange(of: cr) { v in r = min(act.mx ?? 999, max(1, r0 + Int(v.rounded()) * rs)) }
        .onChange(of: act) { [act] a in if a.id != act.id || a.i != act.i || a.w != act.w || a.r != act.r { w = a.w ?? 0; r = a.r ?? 8; cw = 0; cr = 0; on = .w } }
        .onAppear { reset(); on = .w }
    }

    private func name(_ f: Fit) -> some View { Text(act.ex ?? "").font(sk.font(f(16, 18), .medium)).foregroundColor(sk.ink).lineLimit(1) }
    @ViewBuilder private var last: some View {
        if let l = act.last, !l.isEmpty { Text("Last \(l)" + (hold ? "s" : "")).font(sk.font(13)).foregroundColor(sk.dim).lineLimit(1).minimumScaleFactor(0.8) }
    }

    private func box(_ v: String, _ unit: String, _ b: Box, _ f: Fit) -> some View {
        let s = on == b
        return VStack(spacing: 0) {
            Text(v).font(sk.font(f(30, 34), .bold)).monospacedDigit().foregroundColor(s ? sk.lit : sk.ink).lineLimit(1).minimumScaleFactor(0.6)
            Text(unit).font(sk.font(13)).foregroundColor(sk.dim)
        }
        .padding(.horizontal, 4).frame(maxWidth: .infinity, maxHeight: .infinity)
        .background {
            RoundedRectangle(cornerRadius: 14, style: .continuous).fill(sk.box)
            if s { RoundedRectangle(cornerRadius: 14, style: .continuous).fill(sk.ac.opacity(0.14)); RoundedRectangle(cornerRadius: 14, style: .continuous).strokeBorder(sk.ac, lineWidth: 1.5) }
        }
        .contentShape(Rectangle())
        .focusable(true).focused($on, equals: b)
        .onTapGesture { on = b }
        .accessibilityElement(children: .ignore).accessibilityLabel(b == .w ? "Weight" : hold ? "Seconds" : "Reps").accessibilityValue("\(v) \(unit)")
    }
}

struct RestScreen: View {
    let sk: Skin; let act: WAct?; let start: Date; let end: Date; let more: () -> Void; let skip: () -> Void
    var body: some View {
        Screen(sk: sk, title: "Rest") { f in
            let W = f.size.width, H = f.size.height, wt = f(64, 72), bw = (W - f(22, 28) - 8) / 2
            if sk.solvas { Waves().at(0, wt, W, H - wt) }
            NextCard(sk: sk, act: act).at(6, f.top, W - 12, 46)
            Text(timerInterval: min(Date(), end)...end, countsDown: true).font(sk.font(f(52, 62), sk.solvas ? .light : .bold)).monospacedDigit()
                .foregroundColor(sk.ink).multilineTextAlignment(.center).lineLimit(1).minimumScaleFactor(0.6).at(8, f.top + 46, W - 16, f(148, 174) - f.top - 46, .center)
            TimelineView(.periodic(from: Date(), by: 1)) { t in
                let k = min(1, max(0, t.date.timeIntervalSince(start) / max(1, end.timeIntervalSince(start))))
                ZStack(alignment: .leading) {
                    Capsule().fill(sk.solvas ? Color.white.opacity(0.4) : sk.off)
                    Capsule().fill(sk.solvas ? Looks.rgb(0xF3EFD8) : sk.ac).frame(width: max(4, (W - 40) * CGFloat(k)))
                }
            }.at(20, f(148, 174), W - 40, 4).accessibilityHidden(true)
            HStack(spacing: 8) {
                Button("+15s", action: more).buttonStyle(sk.quiet(sk.solvas ? .black : sk.box)).frame(width: bw).accessibilityLabel("15 seconds more rest")
                Button("Skip", action: skip).buttonStyle(sk.quiet(sk.solvas ? .black : sk.box)).frame(width: bw).accessibilityLabel("Skip the rest")
            }.at(f(11, 14), H - f(50, 56), W - f(22, 28), f(42, 46))
        }
    }
}

/// THE WHOLE SCREEN IS THE GO: the one place the colour is an area.
struct ReadyScreen: View {
    let sk: Skin; let act: WAct; let go: () -> Void
    var body: some View {
        Screen(sk: sk, title: "Rest over", tint: sk.ink) { f in
            let W = f.size.width, H = f.size.height, top = f.top
            // black under the time, which watchOS writes in white
            if sk.solvas { Waves(tones: [0x2F5A2A, 0x4F7D32, 0x7BA649]).at(0, top - 12, W, H - top + 12) } else { sk.ac.at(0, top, W, H - top) }
            NextCard(sk: sk, act: act).at(6, top + f(10, 12), W - 12, 46)
            Text("Ready").font(sk.font(f(43, 50), sk.solvas ? .plain : .bold)).foregroundColor(sk.on).lineLimit(1).minimumScaleFactor(0.7).at(8, top + f(56, 58), W - 16, H - f(50, 56) - top - f(56, 58), .center)
            Button("Start set \(act.no)", action: go).buttonStyle(Pill(fill: .black, ink: sk.lit, font: sk.font(17, .medium))).at(f(11, 14), H - f(50, 56), W - f(22, 28), f(42, 46))
        }
    }
}

/// Every set is ticked and the phone is still counting.
struct AllDoneScreen: View {
    let sk: Skin; let act: WAct; let finish: () -> Void
    var body: some View {
        Screen(sk: sk) { f in
            let W = f.size.width, H = f.size.height
            VStack(spacing: f(8, 10)) {
                Mark(sk: sk, size: f(46, 54))
                Text("All sets done").font(sk.font(f(18, 20), .medium)).foregroundColor(sk.ink)
                Text(act.n ?? "").font(sk.font(14)).foregroundColor(sk.dim).lineLimit(1)
            }.at(10, f(30, 34), W - 20, H - f(88, 98), .center)
            Button("Finish", action: finish).buttonStyle(sk.main).at(f(11, 14), H - f(50, 56), W - f(22, 28), f(42, 46))
        }
    }
}

struct FinishedScreen: View {
    let sk: Skin; let fin: WSnap.Fin; let close: () -> Void
    var body: some View {
        Screen(sk: sk, title: "Finished") { f in
            let W = f.size.width, H = f.size.height, e = f(5, 6), g = f(5, 6), th = min(f(67, 78), (H - f.top - 42 - f(10, 12)) / 2), tw = (W - e * 2 - g) / 2, y = H - e - th * 2 - g, c = f.corner - e
            HStack(spacing: 10) {
                Mark(sk: sk, size: 34)
                Text(fin.n).font(sk.font(f(23, 26), .bold)).foregroundColor(sk.ink).lineLimit(1).minimumScaleFactor(0.55)
            }.at(f(12, 14), f.top, W - f(24, 28), y - f.top, .leading)
            tile("\(fin.min)", "min", 18, 18).at(e, y, tw, th)
            tile("\(fin.sets)", fin.sets == 1 ? "set" : "sets", 18, 18).at(e + tw + g, y, tw, th)
            tile(fin.vol.formatted(), fin.u, c, 18).at(e, y + th + g, tw, th)
            tile("\(fin.pr)", fin.pr == 1 ? "record" : "records", 18, c, rec: fin.pr > 0).at(e + tw + g, y + th + g, tw, th)
        }
        // four tiles and no room for a button: anywhere puts it away
        .contentShape(Rectangle()).onTapGesture(perform: close)
        .accessibilityElement(children: .combine).accessibilityAddTraits(.isButton).accessibilityHint("Closes")
    }
    private func tile(_ v: String, _ u: String, _ l: CGFloat, _ r: CGFloat, rec: Bool = false) -> some View {
        let s = Foot(top: 18, left: l, right: r)
        return VStack(spacing: 0) {
            HStack(spacing: 5) {
                if rec { if sk.solvas { SvFlower(n: 5, on: 5, dark: true).frame(width: 20, height: 20) } else { Image(systemName: "trophy.fill").font(.system(size: 15)) } }
                Text(v).font(sk.font(23, .medium)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
            }.foregroundColor(rec ? sk.warm : sk.ink)
            Text(u).font(sk.font(13)).foregroundColor(rec ? sk.warm : sk.dim)
        }
        .padding(.horizontal, 6).frame(maxWidth: .infinity, maxHeight: .infinity)
        .background { s.fill(sk.card); if rec { s.fill(sk.warm.opacity(0.13)) }; s.strokeBorder(rec ? sk.warm.opacity(0.45) : sk.line, lineWidth: 1) }
    }
}
