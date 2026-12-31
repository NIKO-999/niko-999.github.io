import SwiftUI
import CoreText

/// The colours of the Solvas page: cream paper by day, black by night.
struct SvPal {
    let dark: Bool
    var page: Color { Looks.rgb(dark ? 0x000000 : 0xF8F3E7) }
    var ink: Color { Looks.rgb(dark ? 0xF5F5F2 : 0x2B3A22) }
    var dim: Color { Looks.rgb(dark ? 0xB2B2B6 : 0x5F654C) }
    var label: Color { Looks.rgb(dark ? 0xA9CC78 : 0x3F6A2C) }
    var water: Color { Looks.rgb(dark ? 0x8CC6D8 : 0x2F7185) }
    var green: Color { Looks.rgb(dark ? 0x7BA649 : 0x5F8C3A) }
    var off: Color { let o = SolvasArt.off(dark); return Looks.rgb(o.0).opacity(o.1) }
    /// protein, carbs and fat, in the look's own clay, leaf and straw
    var macs: [Color] { (dark ? [0xF0A771, 0x7BA649, 0xD8B36A] : [0xC7733E, 0x5F8C3A, 0xB98A3A]).map { Looks.rgb($0) } }
}

enum SvFace: String { case light = "Lexend-Light", regular = "Lexend-Regular", medium = "Lexend-Medium" }

extension Font {
    /// Lexend, the look's own face, at the size drawn: a widget has no room to grow into.
    static func solvas(_ size: CGFloat, _ face: SvFace = .regular) -> Font { Font.custom(face.rawValue, fixedSize: size) }
}

/// The widgets name the font files in their Info.plist. The Watch's is written by Xcode and has no place for them, so it asks here, once, as it opens.
func svRegisterFonts() {
    for f in [SvFace.light, .regular, .medium] {
        if let u = Bundle.main.url(forResource: f.rawValue, withExtension: "ttf") { CTFontManagerRegisterFontsForURL(u as CFURL, .process, nil) }
    }
}

/// Light, dark, or whatever the phone is on, as the app's own setting has it.
func svDark(_ mode: String?, _ scheme: ColorScheme) -> Bool {
    switch mode {
    case "light": return false
    case "dark": return true
    default: return scheme == .dark
    }
}

/// One of the pictures, filling the box it is given. A box of another shape keeps the foot of the picture and loses the sky.
struct SvPicture: View {
    let scene: SvScene
    var fill = true

    var body: some View {
        Canvas { ctx, size in
            let sx = Double(size.width) / scene.w, sy = Double(size.height) / scene.h
            let k = fill ? max(sx, sy) : min(sx, sy)
            let ox = (Double(size.width) - scene.w * k) / 2
            let oy = fill ? Double(size.height) - scene.h * k : (Double(size.height) - scene.h * k) / 2
            func pt(_ q: SvPoint) -> CGPoint { CGPoint(x: ox + q.x * k, y: oy + q.y * k) }
            for s in scene.shapes {
                var p = Path()
                if let c = s.circle {
                    let o = pt(c.0), r = c.1 * k
                    p.addEllipse(in: CGRect(x: Double(o.x) - r, y: Double(o.y) - r, width: r * 2, height: r * 2))
                }
                for q in s.steps {
                    switch q {
                    case .move(let a): p.move(to: pt(a))
                    case .line(let a): p.addLine(to: pt(a))
                    case .quad(let c, let a): p.addQuadCurve(to: pt(a), control: pt(c))
                    case .cubic(let c, let d, let a): p.addCurve(to: pt(a), control1: pt(c), control2: pt(d))
                    case .close: p.closeSubpath()
                    }
                }
                if let f = s.fill { ctx.fill(p, with: .color(Looks.rgb(f).opacity(s.opacity))) }
                if let l = s.stroke { ctx.stroke(p, with: .color(Looks.rgb(l).opacity(s.opacity)), style: StrokeStyle(lineWidth: CGFloat(s.width * k), lineCap: .round, lineJoin: .round)) }
            }
        }
        .accessibilityHidden(true)
    }
}

/// The page behind a Solvas widget, with a picture on it or without.
struct SvPage: View {
    let dark: Bool
    var scene: SvScene? = nil
    var frond = false

    var body: some View {
        ZStack(alignment: .topTrailing) {
            SvPal(dark: dark).page
            if let s = scene { SvPicture(scene: s) }
            if frond { SvPicture(scene: SolvasArt.frond(dark: dark), fill: false).frame(width: 150, height: 90) }
        }
        .clipped()
    }
}

/// A streak freeze: six points of light round a white one, the same as the app's own (`FZ_ICE` in lift/index.html).
struct FreezeMark: View {
    var color: Color
    var core: Color = .white
    var size: CGFloat = 14

    var body: some View {
        ZStack {
            Circle().fill(color.opacity(0.3)).frame(width: size * 0.46, height: size * 0.46)
            ForEach(0..<6, id: \.self) { i in
                Circle().fill(color).frame(width: size * 0.16, height: size * 0.16)
                    .offset(y: -size * 0.36)
                    .rotationEffect(.degrees(Double(i) * 60))
            }
            Circle().fill(core).frame(width: size * 0.25, height: size * 0.25)
        }
        .frame(width: size, height: size)
    }
}

/// The week as seven leaves: green for a day trained, faint for the rest, six points of light on a frozen one.
struct SvWeek: View {
    let days: [Int]
    let dark: Bool
    var size: CGFloat = 34
    var letters = true

    var body: some View {
        let p = SvPal(dark: dark)
        HStack(spacing: 0) {
            ForEach(0..<7, id: \.self) { i in
                let st = i < days.count ? days[i] : 0
                VStack(spacing: 1) {
                    ZStack {
                        SvPicture(scene: SolvasArt.leafScene(on: st == 1, i: i, dark: dark), fill: false)
                        if st == 3 { FreezeMark(color: p.water, core: dark ? .white : p.water, size: size * 0.42) }
                    }
                    .frame(width: size, height: size)
                    if letters { Text(String(Array("MTWTFSS")[i])).font(.solvas(10, .medium)).foregroundColor(p.dim) }
                }
                if i < 6 { Spacer(minLength: 0) }
            }
        }
    }
}

/// A flower with a petal for each workout in the goal.
struct SvFlower: View {
    let n: Int
    let on: Int
    let dark: Bool
    var body: some View { SvPicture(scene: SolvasArt.flower(n: n, on: on, dark: dark), fill: false) }
}

/// A bar as fourteen little blocks.
struct SvBlocks: View {
    let frac: Double
    let tint: Color
    let off: Color
    var body: some View {
        let on = frac > 0 ? max(1, Int((min(1, frac) * 14).rounded())) : 0
        HStack(spacing: 1.5) {
            ForEach(0..<14, id: \.self) { i in RoundedRectangle(cornerRadius: 2).fill(i < on ? tint : off) }
        }
        .frame(height: 8)
    }
}
