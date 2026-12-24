import SwiftUI
import WidgetKit

/// Three widgets, each one question: how much is left today, where the
/// three macros stand, and how much water. Pressing any of them opens the app.

private let emptyLine = "Open Solva Food"

// MARK: Today: calories left

struct TodayView: View {
    @Environment(\.widgetFamily) var family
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
            .fuelBackground()
        default:
            FuelRing(frac: d?.frac ?? 0, big: d?.big ?? "–", lab: d?.lab ?? emptyLine, tint: d?.ink ?? .fuelLog)
                .padding(4)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .fuelBackground()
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
        default:
            VStack(alignment: .leading, spacing: family == .systemSmall ? 8 : 10) {
                HStack {
                    Text("MACROS").font(.system(size: 11, weight: .bold)).foregroundColor(d?.ink ?? .fuelLog)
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
            .fuelBackground()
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
        default:
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 5) {
                    Image(systemName: "drop.fill").font(.system(size: 12, weight: .bold)).foregroundColor(.fuelWater)
                    Text("WATER").font(.system(size: 11, weight: .bold)).foregroundColor(.fuelWater)
                }
                Spacer(minLength: 0)
                Text(w?.v ?? emptyLine).font(.system(size: w == nil ? 16 : 30, weight: .heavy, design: .rounded)).minimumScaleFactor(0.6).lineLimit(1)
                if let w = w { Text("of \(w.g)").font(.system(size: 12, weight: .semibold)).foregroundColor(.white.opacity(0.6)) }
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color.fuelTrack)
                        Capsule().fill(Color.fuelWater).frame(width: max(0, g.size.width * CGFloat(min(1, w?.frac ?? 0))))
                    }
                }.frame(height: 6)
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .fuelBackground()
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
