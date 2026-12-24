import SwiftUI
import WidgetKit

/// Three widgets, each one question: how much is left today, where the
/// three macros stand, and how much water. Pressing any of them opens the app.

private let emptyLine = "Open Solva Food"

// MARK: Solvas

/// SOLVAS HAS WIDGETS OF ITS OWN, on request, as Solva's do: calories are a wreath of leaves, a macro is a row of little
/// blocks and water is waves that rise with the day's. Paper by day, black by night, in Lexend. The drawings are Solva's
/// own files (ios-wrapper/native/Solvas), copied in by add-widgets.rb.
struct SvWreath: View {
    let day: FuelSnap.Day?
    let dark: Bool
    var body: some View {
        let p = SvPal(dark: dark)
        ZStack {
            SvPicture(scene: SolvasArt.wreath(frac: day?.frac ?? 0, dark: dark), fill: false)
            VStack(spacing: 1) {
                Text(day?.big ?? "\u{2013}").font(.solvas(23)).foregroundColor(p.ink).lineLimit(1).minimumScaleFactor(0.5)
                Text(day?.lab ?? emptyLine).font(.solvas(10)).foregroundColor(p.dim).lineLimit(1).minimumScaleFactor(0.6)
            }
            .frame(width: 74)
        }
        .aspectRatio(1, contentMode: .fit)
    }
}

struct SvMacs: View {
    let day: FuelSnap.Day?
    let dark: Bool
    let wide: Bool
    var body: some View {
        let p = SvPal(dark: dark)
        VStack(alignment: .leading, spacing: 8) {
            ForEach(Array((day?.mac ?? []).enumerated()), id: \.offset) { i, m in
                VStack(alignment: .leading, spacing: 4) {
                    HStack(spacing: 4) {
                        Text(m.n).font(.solvas(11.5)).foregroundColor(p.ink)
                        Spacer(minLength: 4)
                        Text(wide && m.t > 0 ? "\(m.v) / \(m.t) g" : "\(m.v) g").font(.solvas(11.5, .medium)).foregroundColor(p.ink)
                    }
                    .lineLimit(1).minimumScaleFactor(0.8)
                    SvBlocks(frac: m.t > 0 ? Double(m.v) / Double(m.t) : 0, tint: p.macs[min(i, 2)], off: p.off)
                }
            }
            if day == nil { Text(emptyLine).font(.solvas(15)).foregroundColor(p.ink) }
        }
    }
}

struct SvWater: View {
    let day: FuelSnap.Day?
    let dark: Bool
    var body: some View {
        let p = SvPal(dark: dark), w = day?.wa
        VStack(alignment: .leading, spacing: 2) {
            Text("Water").font(.solvas(12.5, .medium)).foregroundColor(p.water)
            Text(w?.v ?? emptyLine).font(.solvas(w == nil ? 16 : 25)).foregroundColor(p.ink).lineLimit(w == nil ? 2 : 1).minimumScaleFactor(0.6)
            if let w = w { Text("of \(w.g)").font(.solvas(12)).foregroundColor(p.dim).lineLimit(1) }
        }
        // clear of the sun, which stands top right
        .padding(.trailing, 34)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .fuelBackground(SvPage(dark: dark, scene: SolvasArt.waves(w: 158, h: 158, dark: dark, frac: w?.frac ?? 0)))
    }
}

// MARK: Today: calories left

struct TodayView: View {
    @Environment(\.widgetFamily) var family
    @Environment(\.colorScheme) var scheme
    var entry: FuelEntry

    var body: some View {
        let d = entry.day
        switch family {
        case .accessoryInline:
            Text(d == nil ? emptyLine : "\(d!.big) \(d!.lab)").accessoryBackground()
        case .accessoryCircular:
            // the Lock Screen draws in one tint, so the ring is white over a faint track
            FuelRing(frac: d?.frac ?? 0, big: d?.big ?? "–", lab: d == nil ? "" : (d!.lab.components(separatedBy: " ").last ?? ""), line: 5, tint: .white, bigSize: 15).accessoryBackground()
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                if let d = d {
                    HStack(alignment: .firstTextBaseline, spacing: 4) {
                        Text(d.big).font(.system(size: 20, weight: .heavy, design: .rounded)).monospacedDigit()
                        Text(d.lab).font(.system(size: 11, weight: .semibold)).lineLimit(1)
                    }
                    Text(d.mac.map { "\($0.n.prefix(1)) \($0.v)" }.joined(separator: "  ")).font(.system(size: 11, weight: .semibold, design: .rounded)).monospacedDigit().lineLimit(1)
                } else {
                    Text("Solva Food").font(.system(size: 10, weight: .bold))
                    Text(emptyLine).font(.system(size: 14, weight: .bold))
                }
            }.frame(maxWidth: .infinity, alignment: .leading).accessoryBackground()
        case .systemMedium where entry.skin?.solvas == true:
            let dark = svDark(entry.skin?.mode, scheme)
            HStack(spacing: 16) {
                SvWreath(day: d, dark: dark)
                SvMacs(day: d, dark: dark, wide: true)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .fuelBackground(SvPage(dark: dark))
        case .systemSmall where entry.skin?.solvas == true:
            let dark = svDark(entry.skin?.mode, scheme)
            SvWreath(day: d, dark: dark)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .fuelBackground(SvPage(dark: dark))
        case .systemMedium:
            HStack(spacing: 16) {
                FuelRing(frac: d?.frac ?? 0, big: d?.big ?? "–", lab: d?.lab ?? emptyLine, line: 10, tint: d?.ink ?? .fuelLog, bigSize: 24).frame(width: 116, height: 116)
                VStack(alignment: .leading, spacing: 9) {
                    ForEach(Array((d?.mac ?? []).enumerated()), id: \.offset) { _, m in MacRow(m: m) }
                    if d == nil { Text(emptyLine).font(.system(size: 14, weight: .bold)) }
                }
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .fuelBackground(FuelPage(skin: entry.skin))
        default:
            FuelRing(frac: d?.frac ?? 0, big: d?.big ?? "–", lab: d?.lab ?? emptyLine, tint: d?.ink ?? .fuelLog)
                .padding(4)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .fuelBackground(FuelPage(skin: entry.skin))
        }
    }
}

struct TodayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FuelToday", provider: FuelProvider()) { entry in TodayView(entry: entry) }
            .configurationDisplayName("Calories")
            .description("What is left of today's target.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

// MARK: Macros

struct MacrosView: View {
    @Environment(\.widgetFamily) var family
    @Environment(\.colorScheme) var scheme
    var entry: FuelEntry

    var body: some View {
        let d = entry.day
        switch family {
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 3) {
                if let d = d {
                    ForEach(Array(d.mac.enumerated()), id: \.offset) { _, m in
                        HStack(spacing: 6) {
                            Text(String(m.n.prefix(1))).font(.system(size: 10, weight: .bold)).frame(width: 10, alignment: .leading)
                            Gauge(value: m.t > 0 ? min(1, Double(m.v) / Double(m.t)) : 0) { EmptyView() }
                                .gaugeStyle(.accessoryLinearCapacity)
                            Text("\(m.v)").font(.system(size: 10, weight: .bold, design: .rounded)).monospacedDigit()
                        }
                    }
                } else {
                    Text(emptyLine).font(.system(size: 14, weight: .bold))
                }
            }.frame(maxWidth: .infinity, alignment: .leading).accessoryBackground()
        case .systemSmall where entry.skin?.solvas == true, .systemMedium where entry.skin?.solvas == true:
            let dark = svDark(entry.skin?.mode, scheme)
            VStack(alignment: .leading, spacing: 7) {
                HStack {
                    Text("Macros").font(.solvas(12.5, .medium)).foregroundColor(SvPal(dark: dark).label)
                    Spacer()
                    if let d = d, family != .systemSmall { Text("\(d.big) \(d.lab)").font(.solvas(11.5)).foregroundColor(SvPal(dark: dark).dim) }
                }
                SvMacs(day: d, dark: dark, wide: family != .systemSmall)
                Spacer(minLength: 0)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .fuelBackground(SvPage(dark: dark))
        default:
            VStack(alignment: .leading, spacing: family == .systemSmall ? 8 : 10) {
                HStack {
                    Text("MACROS").font(.system(size: 11, weight: .bold)).foregroundColor(entry.skin?.l == nil ? (d?.ink ?? .fuelLog) : entry.skin!.label)
                    Spacer()
                    if let d = d, family != .systemSmall { Text("\(d.big) \(d.lab)").font(.system(size: 11, weight: .semibold)).foregroundColor(.white.opacity(0.6)) }
                }
                if let d = d {
                    ForEach(Array(d.mac.enumerated()), id: \.offset) { _, m in MacRow(m: m, compact: family == .systemSmall) }
                } else {
                    Spacer(minLength: 0)
                    Text(emptyLine).font(.system(size: 16, weight: .bold))
                }
                Spacer(minLength: 0)
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .fuelBackground(FuelPage(skin: entry.skin))
        }
    }
}

struct MacrosWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FuelMacros", provider: FuelProvider()) { entry in MacrosView(entry: entry) }
            .configurationDisplayName("Macros")
            .description("Protein, carbs and fat against today's aims.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

// MARK: Water

struct WaterView: View {
    @Environment(\.widgetFamily) var family
    @Environment(\.colorScheme) var scheme
    var entry: FuelEntry

    var body: some View {
        let w = entry.day?.wa
        switch family {
        case .accessoryCircular:
            Gauge(value: w?.frac ?? 0) {
                Image(systemName: "drop.fill")
            } currentValueLabel: {
                Text(w?.v.components(separatedBy: " ").first ?? "–").font(.system(size: 13, weight: .heavy, design: .rounded)).minimumScaleFactor(0.6)
            }
            .gaugeStyle(.accessoryCircular)
            .accessoryBackground()
        case .systemSmall where entry.skin?.solvas == true:
            SvWater(day: entry.day, dark: svDark(entry.skin?.mode, scheme))
        default:
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 5) {
                    Image(systemName: "drop.fill").font(.system(size: 12, weight: .bold)).foregroundColor((entry.skin?.water ?? .fuelWater))
                    Text("WATER").font(.system(size: 11, weight: .bold)).foregroundColor((entry.skin?.water ?? .fuelWater))
                }
                Spacer(minLength: 0)
                Text(w?.v ?? emptyLine).font(.system(size: w == nil ? 16 : 30, weight: .heavy, design: .rounded)).minimumScaleFactor(0.6).lineLimit(1)
                if let w = w { Text("of \(w.g)").font(.system(size: 12, weight: .semibold)).foregroundColor(.white.opacity(0.6)) }
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color.fuelTrack)
                        Capsule().fill((entry.skin?.water ?? .fuelWater)).frame(width: max(0, g.size.width * CGFloat(min(1, w?.frac ?? 0))))
                    }
                }.frame(height: 6)
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .fuelBackground(FuelPage(skin: entry.skin))
        }
    }
}

struct WaterWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FuelWater", provider: FuelProvider()) { entry in WaterView(entry: entry) }
            .configurationDisplayName("Water")
            .description("Today's water against your goal.")
            .supportedFamilies([.systemSmall, .accessoryCircular])
    }
}

@main
struct FuelWidgetBundle: WidgetBundle {
    var body: some Widget {
        TodayWidget()
        MacrosWidget()
        WaterWidget()
    }
}
