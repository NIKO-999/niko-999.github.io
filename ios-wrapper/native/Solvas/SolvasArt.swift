import Foundation

/// THE SOLVAS PICTURES, for the widgets and the Watch of both apps. One copy, copied into every target by the two
/// add-widgets.rb scripts, so Solva and Solva Food cannot drift apart.
/// These are the app's own drawings (terraces, frond, petals and the leaf in lift/index.html) said again in Swift, with the
/// same seeds and the same night colours. This file is only numbers: no SwiftUI, so it compiles anywhere and can be
/// drawn and compared away from a phone (SOLVAS_DUMP).
struct SvPoint { var x: Double; var y: Double }

enum SvStep {
    case move(SvPoint)
    case line(SvPoint)
    case quad(SvPoint, SvPoint)
    case cubic(SvPoint, SvPoint, SvPoint)
    case close
}

struct SvShape {
    var steps: [SvStep] = []
    /// a circle, for the sun and the moon: its centre and radius
    var circle: (SvPoint, Double)? = nil
    var fill: UInt32? = nil
    var stroke: UInt32? = nil
    var width: Double = 0
    var opacity: Double = 1

    func mapped(_ f: (SvPoint) -> SvPoint) -> SvShape {
        var s = self
        s.steps = steps.map { q in
            switch q {
            case .move(let a): return .move(f(a))
            case .line(let a): return .line(f(a))
            case .quad(let a, let b): return .quad(f(a), f(b))
            case .cubic(let a, let b, let c): return .cubic(f(a), f(b), f(c))
            case .close: return .close
            }
        }
        return s
    }
}

/// A picture and the box it was drawn in.
struct SvScene { var w: Double; var h: Double; var shapes: [SvShape] }

enum SolvasArt {
    /// day colour to night colour, the app's own map (lift/index.html NIGHT), for the colours used here
    static let night: [UInt32: UInt32] = [
        0xc9d6a0: 0x1d3a22, 0xb3c983: 0x214226, 0x9bb966: 0x254a29, 0x86aa4f: 0x234626, 0x739b40: 0x1f3f22,
        0x628b37: 0x1b381e, 0x517a30: 0x172f19, 0x42692b: 0x122714, 0x345726: 0x0d1e0f, 0xf4f3cf: 0x7fae6a,
        0xe9a56c: 0xf3efd8, 0xd6ddb9: 0x16261a
    ]
    static let greens: [UInt32] = [0xc9d6a0, 0xb3c983, 0x9bb966, 0x86aa4f, 0x739b40, 0x628b37, 0x517a30, 0x42692b, 0x345726]

    static func tone(_ c: UInt32, _ dark: Bool) -> UInt32 { dark ? (night[c] ?? c) : c }

    /// Rice terraces under a low far hill, with the sun or the moon. `hill` is how high the far hill stands: low, so it
    /// never runs behind the words.
    static func terraces(w: Double, h: Double, dark: Bool, n: Int = 6, top: Double, sun: (Double, Double, Double), seed: Int, ph: Double = 0, hill k: Double = 20) -> SvScene {
        var sd = seed
        func rnd() -> Double { sd = (sd * 16807) % 2147483647; return Double(sd) / 2147483647 }
        func c(_ v: UInt32) -> UInt32 { tone(v, dark) }
        var out: [SvShape] = []
        out.append(SvShape(circle: (SvPoint(x: sun.0, y: sun.1), sun.2), fill: c(0xe9a56c)))
        // the far hill
        let c1 = SvPoint(x: w * 0.32, y: top - k), m = SvPoint(x: w * 0.46, y: top - k * 0.4)
        out.append(SvShape(steps: [
            .move(SvPoint(x: -10, y: top - 4)),
            .cubic(SvPoint(x: w * 0.2, y: top - k * 0.9), c1, m),
            .cubic(SvPoint(x: m.x * 2 - c1.x, y: m.y * 2 - c1.y), SvPoint(x: w * 0.8, y: top - k * 0.8), SvPoint(x: w + 10, y: top - k * 0.3)),
            .line(SvPoint(x: w + 10, y: h)), .line(SvPoint(x: -10, y: h)), .close
        ], fill: c(0xd6ddb9)))
        for i in 0..<n {
            let t = Double(i) / Double(n - 1)
            let y = top + (h - top) * pow(t, 1.25) * 0.93
            let a = 10 + t * 26
            let p = Double(i) * 0.95 + ph
            let lean: Double = i % 2 == 1 ? 14 : -22
            func edge(_ x: Double) -> Double {
                let u = x / w
                let wave = sin(u * 3.6 + p) * a
                let ripple = sin(u * 8 + p * 1.7) * a * 0.22
                return y + wave + ripple - (u - 0.5) * lean * t
            }
            var line: [SvStep] = []
            var x = -10.0
            while x <= w + 10 {
                let q = SvPoint(x: x, y: edge(x))
                line.append(line.isEmpty ? .move(q) : .line(q))
                x += 10
            }
            out.append(SvShape(steps: line + [.line(SvPoint(x: w + 10, y: h + 10)), .line(SvPoint(x: -10, y: h + 10)), .close], fill: c(greens[i])))
            out.append(SvShape(steps: line, stroke: c(0xf4f3cf), width: 1 + t * 1.6, opacity: 0.55 - 0.25 * t))
            if i > 2 {
                var gx = 4.0
                while gx < w {
                    let yy = edge(gx)
                    let l = 4 + t * 13 * (0.6 + rnd() * 0.7), b = (rnd() - 0.5) * 5
                    out.append(SvShape(steps: [.move(SvPoint(x: gx, y: yy + l + 3)), .quad(SvPoint(x: gx + b / 2, y: yy + l + 3 - l / 2), SvPoint(x: gx + b, y: yy + 3))],
                                       stroke: c(greens[max(0, i - 2)]), width: 1 + t, opacity: 0.75))
                    gx += 5 + t * 5
                }
            }
        }
        return SvScene(w: w, h: h, shapes: out)
    }

    /// Water, as three waves that stand as high as the day's water has got.
    static func waves(w: Double, h: Double, dark: Bool, frac: Double) -> SvScene {
        let cs: [UInt32] = dark ? [0x0d2430, 0x123646, 0x1b4a5e] : [0xcfe3e6, 0xa7cdd6, 0x7fb4c4]
        let top = 128 - 44 * max(0, min(1, frac))
        var out = [SvShape(circle: (SvPoint(x: 122, y: 40), 15), fill: tone(0xe9a56c, dark))]
        for i in 0..<3 {
            let y = top + Double(i) * 16
            out.append(SvShape(steps: [
                .move(SvPoint(x: 0, y: y)),
                .cubic(SvPoint(x: w * 0.19, y: y - 10), SvPoint(x: w * 0.38, y: y + 10), SvPoint(x: w * 0.57, y: y)),
                .cubic(SvPoint(x: w * 0.76, y: y - 10), SvPoint(x: w * 0.89, y: y - 8), SvPoint(x: w, y: y + 2)),
                .line(SvPoint(x: w, y: h + 1)), .line(SvPoint(x: 0, y: h + 1)), .close
            ], fill: cs[i]))
        }
        return SvScene(w: w, h: h, shapes: out)
    }

    /// A palm frond coming in from the top right corner.
    static func frond(dark: Bool) -> SvScene {
        let len = 118.0, n = 22
        func at(_ t: Double) -> SvPoint { SvPoint(x: t * len, y: -sin(t * 2.1) * len * 0.16) }
        var out: [SvShape] = []
        for i in 0..<n {
            let t = 0.1 + 0.86 * Double(i / 2) / Double(n / 2 - 1), p = at(t)
            let side: Double = i % 2 == 1 ? 1 : -1
            let ll = len * 0.3 * sin(Double.pi * (0.2 + t * 0.72))
            let ang = (side * (58 - 26 * t) - 10 + t * 14) * Double.pi / 180
            let e = SvPoint(x: p.x + cos(ang) * ll, y: p.y + sin(ang) * ll)
            let nx = -sin(ang) * ll * 0.12, ny = cos(ang) * ll * 0.12
            let mx = (p.x + e.x) / 2, my = (p.y + e.y) / 2
            out.append(SvShape(steps: [.move(p), .quad(SvPoint(x: mx + nx, y: my + ny), e), .quad(SvPoint(x: mx - nx, y: my - ny), p), .close], fill: i % 4 < 2 ? 0x6c9440 : 0x7ba045))
        }
        var rib: [SvStep] = [.move(SvPoint(x: 0, y: 0))]
        for i in 1...20 { rib.append(.line(at(Double(i) * 0.05))) }
        out.append(SvShape(steps: rib, stroke: 0x6c9440, width: 2.2))
        let r = 166 * Double.pi / 180
        return SvScene(w: 150, h: 90, shapes: out.map { $0.mapped { q in SvPoint(x: 156 + q.x * cos(r) - q.y * sin(r), y: 24 + q.x * sin(r) + q.y * cos(r)) } })
    }

    /// The app's leaf, in a box 44 wide.
    static let leaf: [SvStep] = [
        .move(SvPoint(x: 5, y: 35)),
        .cubic(SvPoint(x: 2, y: 16), SvPoint(x: 14, y: 4), SvPoint(x: 36, y: 4)),
        .cubic(SvPoint(x: 38, y: 26), SvPoint(x: 24, y: 39), SvPoint(x: 5, y: 35)),
        .close
    ]

    private static func turn(_ s: SvShape, _ deg: Double, _ cx: Double, _ cy: Double) -> SvShape {
        let r = deg * Double.pi / 180
        return s.mapped { q in SvPoint(x: cx + (q.x - cx) * cos(r) - (q.y - cy) * sin(r), y: cy + (q.x - cx) * sin(r) + (q.y - cy) * cos(r)) }
    }

    /// A frangipani with a petal for each workout in the goal, lit as they are done. The unlit petals are a tint
    /// rather than a colour, so they stay fainter when iOS draws the Home Screen in one colour.
    static func flower(n: Int, on: Int, dark: Bool) -> SvScene {
        let outer = SvShape(steps: [
            .move(SvPoint(x: 26, y: 25)),
            .cubic(SvPoint(x: 17, y: 20), SvPoint(x: 16, y: 7), SvPoint(x: 24, y: 2.5)),
            .cubic(SvPoint(x: 34, y: 3), SvPoint(x: 36, y: 15), SvPoint(x: 26, y: 25)), .close])
        let heart = SvShape(steps: [
            .move(SvPoint(x: 26, y: 25)),
            .cubic(SvPoint(x: 22, y: 21), SvPoint(x: 21.5, y: 15), SvPoint(x: 24, y: 11)),
            .cubic(SvPoint(x: 29, y: 13), SvPoint(x: 30, y: 20), SvPoint(x: 26, y: 25)), .close], fill: 0xfbe3ae)
        var out: [SvShape] = []
        for i in 0..<max(1, n) {
            let a = Double(i) * 360 / Double(max(1, n))
            var p = outer
            if i < on { p.fill = 0xf0a771 } else { p.fill = off(dark).0; p.opacity = off(dark).1 }
            out.append(turn(p, a, 26, 26))
            if i < on { out.append(turn(heart, a, 26, 26)) }
        }
        return SvScene(w: 52, h: 52, shapes: out)
    }

    /// What is not done yet: a tint of the page, in both faces.
    static func off(_ dark: Bool) -> (UInt32, Double) { dark ? (0xffffff, 0.225) : (0x5d4e15, 0.2) }
    /// The two greens a done leaf is drawn in, one in three the deeper.
    static func green(_ i: Int, _ dark: Bool) -> UInt32 { i % 3 == 0 ? (dark ? 0x4f7d32 : 0x3f6a2c) : (dark ? 0x7ba649 : 0x5f8c3a) }

    /// One leaf in its own box.
    static func leafScene(on: Bool, i: Int, dark: Bool) -> SvScene {
        var s = SvShape(steps: leaf)
        if on { s.fill = green(i, dark) } else { s.fill = off(dark).0; s.opacity = off(dark).1 }
        return SvScene(w: 44, h: 44, shapes: [s])
    }

    /// Calories as a wreath: twenty leaves, lit as far round as the day has got. Anything eaten lights one.
    static func wreath(frac: Double, dark: Bool) -> SvScene {
        let c = 62.0, n = 20, f = max(0, min(1, frac)), on = f > 0 ? max(1, Int((f * Double(n)).rounded())) : 0
        var out: [SvShape] = []
        var ring: [SvStep] = []
        for i in 0...60 {
            let a = Double(i) * 6 * Double.pi / 180, q = SvPoint(x: c + 50 * sin(a), y: c - 50 * cos(a))
            ring.append(i == 0 ? .move(q) : .line(q))
        }
        out.append(SvShape(steps: ring, stroke: off(dark).0, width: 1.4, opacity: off(dark).1 * 0.6))
        for i in 0..<n {
            var s = SvShape(steps: leaf)
            if i < on { s.fill = green(i, dark) } else { s.fill = off(dark).0; s.opacity = off(dark).1 }
            let r = (i % 2 == 1 ? 28.0 : -14.0) * Double.pi / 180, a = Double(i) * 360 / Double(n) * Double.pi / 180
            out.append(s.mapped { q in
                let x = (q.x - 20) * 0.42, y = (q.y - 20) * 0.42
                let u = x * cos(r) - y * sin(r), v = x * sin(r) + y * cos(r) - 50
                return SvPoint(x: c + u * cos(a) - v * sin(a), y: c + u * sin(a) + v * cos(a))
            })
        }
        return SvScene(w: c * 2, h: c * 2, shapes: out)
    }

    // the scenes, each drawn once for the widget it sits behind
    static func today(_ dark: Bool) -> SvScene { terraces(w: 158, h: 158, dark: dark, top: 112, sun: (122, 96, 17), seed: 9) }
    static func todayWide(_ dark: Bool) -> SvScene { terraces(w: 338, h: 158, dark: dark, n: 7, top: 108, sun: (270, 78, 22), seed: 9, hill: 22) }
    static func streak(_ dark: Bool) -> SvScene { terraces(w: 158, h: 158, dark: dark, n: 5, top: 122, sun: (34, 110, 13), seed: 21, ph: 1.4, hill: 16) }
    static func streakWide(_ dark: Bool) -> SvScene { terraces(w: 338, h: 158, dark: dark, n: 6, top: 122, sun: (150, 108, 15), seed: 21, ph: 1.4, hill: 16) }
    static func rest(_ dark: Bool) -> SvScene { terraces(w: 158, h: 158, dark: dark, top: 112, sun: (124, 58, 19), seed: 5, ph: 2.2) }
    static func restWide(_ dark: Bool) -> SvScene { terraces(w: 338, h: 158, dark: dark, top: 112, sun: (276, 62, 24), seed: 5, ph: 2.2) }
    /// the lock screen timer is a low strip, so its hills are too, and its sun is level with the words, clear of the bar
    static func strip(_ dark: Bool) -> SvScene { terraces(w: 360, h: 92, dark: dark, n: 5, top: 74, sun: (190, 20, 12), seed: 5, ph: 2.2, hill: 12) }
}
