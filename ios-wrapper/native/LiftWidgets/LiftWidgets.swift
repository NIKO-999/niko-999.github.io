import SwiftUI
import WidgetKit
#if canImport(ActivityKit)
import ActivityKit
#endif

// MARK: Today

struct TodayView: View {
    @Environment(\.widgetFamily) var family
    var entry: LiftEntry

    var body: some View {
        let snap = entry.snap
        let accent = Color(hex: snap?.accent)
        let t = snap?.isToday == true ? snap?.today : nil
        switch family {
        case .accessoryInline:
            Text(t == nil ? "Open Lift" : (t!.rest == true ? "Rest day" : (t!.done ? "Trained today" : t!.name)))
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text(t?.done == true ? "TRAINED" : "TODAY").font(.system(size: 10, weight: .bold))
                Text(t == nil ? "Open Lift" : (t!.rest == true ? "Rest day" : t!.name)).font(.system(size: 14, weight: .bold)).lineLimit(2)
            }.frame(maxWidth: .infinity, alignment: .leading)
        default:
            VStack(alignment: .leading, spacing: 6) {
                Text(t?.done == true ? "TRAINED" : "TODAY").font(.system(size: 11, weight: .bold)).foregroundColor(accent)
                Text(t == nil ? "Open Lift" : (t!.rest == true ? "Rest day" : t!.name)).font(.system(size: family == .systemSmall ? 20 : 26, weight: .heavy)).lineLimit(2).minimumScaleFactor(0.7)
                if let sub = t?.sub, !sub.isEmpty, t?.rest != true {
                    Text(sub).font(.system(size: 12)).foregroundColor(.white.opacity(0.6)).lineLimit(2)
                }
                Spacer(minLength: 0)
                if let w = snap?.week, family != .systemSmall { WeekDays(days: w.days, accent: accent) }
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .liftBackground()
        }
    }
}

struct TodayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LiftToday", provider: LiftProvider()) { entry in TodayView(entry: entry) }
            .configurationDisplayName("Today")
            .description("Today's workout and whether you have trained.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryInline])
    }
}

// MARK: Week

struct WeekView: View {
    @Environment(\.widgetFamily) var family
    var entry: LiftEntry

    var body: some View {
        let accent = Color(hex: entry.snap?.accent)
        let w = entry.snap?.week
        let n = w?.n ?? 0, goal = w?.goal ?? 0, fz = w?.fz ?? 0
        switch family {
        case .accessoryCircular:
            WeekRing(n: n, goal: goal, accent: .white, line: 5, fz: fz)
        case .accessoryRectangular:
            // the lock screen goal: the flame in an open loop, 5 / 6 beside it, and a word for any frozen day
            HStack(spacing: 8) {
                ZStack {
                    Circle().stroke(Color.white.opacity(0.25), lineWidth: 3)
                    Circle().trim(from: 0, to: CGFloat(max(0.001, goal > 0 ? min(1, Double(n + fz) / Double(goal)) : 0)))
                        .stroke(Color.white, style: StrokeStyle(lineWidth: 3, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                    Image(systemName: "flame.fill").font(.system(size: 13))
                }.frame(width: 34, height: 34)
                VStack(alignment: .leading, spacing: 1) {
                    Text(goal > 0 ? "\(n) / \(goal)" : "\(n)").font(.system(size: 17, weight: .heavy, design: .rounded))
                    Text(fz > 0 ? "workouts \u{00B7} \(fz) frozen" : "workouts this week").font(.system(size: 10, weight: .semibold)).lineLimit(1)
                }
            }.frame(maxWidth: .infinity, alignment: .leading)
        case .systemMedium:
            HStack(spacing: 16) {
                WeekRing(n: n, goal: goal, accent: accent, line: 10, fz: fz).frame(width: 110, height: 110)
                VStack(alignment: .leading, spacing: 8) {
                    Text("THIS WEEK").font(.system(size: 11, weight: .bold)).foregroundColor(accent)
                    WeekDays(days: w?.days ?? [], accent: accent)
                }
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .liftBackground()
        default:
            WeekRing(n: n, goal: goal, accent: accent, fz: fz)
                .padding(4)
                .foregroundColor(.white)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .liftBackground()
        }
    }
}

struct WeekWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LiftWeek", provider: LiftProvider()) { entry in WeekView(entry: entry) }
            .configurationDisplayName("Week")
            .description("The weekly goal ring and the days you trained.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular])
    }
}

// MARK: Streak and badge

struct StreakView: View {
    @Environment(\.widgetFamily) var family
    var entry: LiftEntry

    var body: some View {
        let accent = Color(hex: entry.snap?.accent)
        let streak = entry.snap?.streak ?? 0
        let badge = entry.snap?.badge
        switch family {
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text("\(streak) \(streak == 1 ? "week" : "weeks") on goal").font(.system(size: 14, weight: .bold))
                if let b = badge { Text(b.name).font(.system(size: 11)).lineLimit(1) }
            }.frame(maxWidth: .infinity, alignment: .leading)
        default:
            VStack(alignment: .leading, spacing: 6) {
                Text("STREAK").font(.system(size: 11, weight: .bold)).foregroundColor(accent)
                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    Text("\(streak)").font(.system(size: 44, weight: .heavy, design: .rounded))
                    Text(streak == 1 ? "week on goal" : "weeks on goal").font(.system(size: 12, weight: .semibold)).foregroundColor(.white.opacity(0.6))
                }
                Spacer(minLength: 0)
                if let b = badge {
                    Text("LATEST BADGE").font(.system(size: 9, weight: .bold)).foregroundColor(.white.opacity(0.5))
                    Text(b.name).font(.system(size: 15, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7)
                }
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .liftBackground()
        }
    }
}

struct StreakWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LiftStreak", provider: LiftProvider()) { entry in StreakView(entry: entry) }
            .configurationDisplayName("Streak")
            .description("Weeks in a row on goal and the latest badge you won.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

// MARK: Rest, on the Home Screen

struct RestEntry: TimelineEntry {
    let date: Date
    let rest: LiftRest?
}

/// A timer that counts on its own: the entry for the moment the rest ends is queued with the first, so the widget flips to "Ready" by itself, and a few minutes later back to idle.
struct RestProvider: TimelineProvider {
    func placeholder(in context: Context) -> RestEntry { RestEntry(date: Date(), rest: nil) }
    func getSnapshot(in context: Context, completion: @escaping (RestEntry) -> Void) { completion(RestEntry(date: Date(), rest: LiftRest.load())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<RestEntry>) -> Void) {
        let now = Date(), r = LiftRest.load()
        var entries = [RestEntry(date: now, rest: r)]
        if let r = r {
            if r.endDate > now { entries.append(RestEntry(date: r.endDate, rest: r)) }
            entries.append(RestEntry(date: max(r.endDate, now).addingTimeInterval(600), rest: nil))
        }
        completion(Timeline(entries: entries, policy: .after(now.addingTimeInterval(3600))))
    }
}

struct RestView: View {
    @Environment(\.widgetFamily) var family
    var entry: RestEntry

    var body: some View {
        let r = entry.rest
        let accent = Color(hex: r?.accent)
        let live = r != nil && r!.endDate > entry.date
        let over = r != nil && !live
        let label = live ? "REST" : (over ? "READY" : "REST")
        switch family {
        case .accessoryCircular:
            VStack(spacing: 0) {
                Text(label).font(.system(size: 9, weight: .bold))
                if live, let r = r { Text(timerInterval: entry.date...r.endDate, countsDown: true).font(.system(size: 15, weight: .heavy, design: .rounded)).monospacedDigit().minimumScaleFactor(0.6) }
                else { Image(systemName: over ? "checkmark" : "timer").font(.system(size: 15, weight: .bold)) }
            }
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text(label).font(.system(size: 10, weight: .bold))
                if live, let r = r { Text(timerInterval: entry.date...r.endDate, countsDown: true).font(.system(size: 22, weight: .heavy, design: .rounded)).monospacedDigit() }
                else { Text(over ? "Next set" : "Starts between sets").font(.system(size: 14, weight: .bold)) }
                if let n = r?.next, !n.isEmpty { Text(n).font(.system(size: 11)).lineLimit(1) }
            }.frame(maxWidth: .infinity, alignment: .leading)
        default:
            VStack(alignment: .leading, spacing: 4) {
                Text(label).font(.system(size: 11, weight: .bold)).foregroundColor(accent)
                Spacer(minLength: 0)
                if live, let r = r {
                    Text(timerInterval: entry.date...r.endDate, countsDown: true)
                        .font(.system(size: family == .systemSmall ? 44 : 56, weight: .heavy, design: .rounded)).monospacedDigit().minimumScaleFactor(0.6).lineLimit(1)
                } else if over {
                    Text("Go").font(.system(size: family == .systemSmall ? 44 : 56, weight: .heavy, design: .rounded)).foregroundColor(accent)
                } else {
                    Text("Rest timer").font(.system(size: family == .systemSmall ? 20 : 26, weight: .heavy))
                    Text("Counts down here between sets").font(.system(size: 12)).foregroundColor(.white.opacity(0.6)).lineLimit(2)
                }
                Spacer(minLength: 0)
                if let n = r?.next, !n.isEmpty { Text(n).font(.system(size: 12)).foregroundColor(.white.opacity(0.65)).lineLimit(2) }
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .liftBackground()
        }
    }
}

struct RestWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LiftRest", provider: RestProvider()) { entry in RestView(entry: entry) }
            .configurationDisplayName("Rest timer")
            .description("Counts down the rest between sets, on the Home Screen or Lock Screen.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryCircular])
    }
}

// MARK: Rest, as a Live Activity

#if canImport(ActivityKit)
@available(iOS 16.1, *)
struct RestLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: LiftRestAttributes.self) { context in
            let accent = Color(hex: context.attributes.accent)
            let st = context.state
            let span = st.start...max(st.start.addingTimeInterval(1), st.end)
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .center, spacing: 12) {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(context.isStale ? "READY" : "REST").font(.system(size: 11, weight: .bold)).foregroundColor(accent)
                        if !st.next.isEmpty { Text("Next: \(st.next)").font(.system(size: 14, weight: .semibold)).foregroundColor(.white.opacity(0.85)).lineLimit(2) }
                    }
                    Spacer()
                    if context.isStale {
                        Text(st.end, style: .timer).font(.system(size: 30, weight: .heavy, design: .rounded)).monospacedDigit().foregroundColor(.white)
                            .multilineTextAlignment(.trailing).frame(maxWidth: 110, alignment: .trailing)
                    } else {
                        Text(timerInterval: Date()...max(Date(), st.end), countsDown: true)
                            .font(.system(size: 34, weight: .heavy, design: .rounded)).monospacedDigit().foregroundColor(.white)
                            .multilineTextAlignment(.trailing).frame(maxWidth: 110, alignment: .trailing)
                    }
                }
                if !context.isStale {
                    ProgressView(timerInterval: span, countsDown: true) { EmptyView() } currentValueLabel: { EmptyView() }
                        .progressViewStyle(.linear).tint(accent)
                }
            }
            .padding(16)
            .activityBackgroundTint(Color(red: 0.05, green: 0.05, blue: 0.06))
        } dynamicIsland: { context in
            let accent = Color(hex: context.attributes.accent)
            let st = context.state
            let span = st.start...max(st.start.addingTimeInterval(1), st.end)
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Text(context.isStale ? "READY" : "REST").font(.system(size: 12, weight: .bold)).foregroundColor(accent)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    if context.isStale { Text(st.end, style: .timer).monospacedDigit().foregroundColor(accent).frame(maxWidth: 80) }
                    else { Text(timerInterval: Date()...max(Date(), st.end), countsDown: true).monospacedDigit().frame(maxWidth: 80) }
                }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(alignment: .leading, spacing: 6) {
                        if !st.next.isEmpty { Text("Next: \(st.next)").font(.system(size: 13)).lineLimit(1) }
                        if !context.isStale { ProgressView(timerInterval: span, countsDown: true) { EmptyView() } currentValueLabel: { EmptyView() }.progressViewStyle(.linear).tint(accent) }
                    }
                }
            } compactLeading: {
                Text("REST").font(.system(size: 10, weight: .bold)).foregroundColor(accent)
            } compactTrailing: {
                if context.isStale { Text(st.end, style: .timer).monospacedDigit().foregroundColor(accent).frame(maxWidth: 44) }
                else { Text(timerInterval: Date()...max(Date(), st.end), countsDown: true).monospacedDigit().frame(maxWidth: 44) }
            } minimal: {
                Image(systemName: "timer").foregroundColor(accent)
            }
        }
    }
}
#endif

@main
struct LiftWidgetBundle: WidgetBundle {
    var body: some Widget {
        TodayWidget()
        WeekWidget()
        StreakWidget()
        RestWidget()
        if #available(iOS 16.1, *) { RestLiveActivity() }
    }
}
