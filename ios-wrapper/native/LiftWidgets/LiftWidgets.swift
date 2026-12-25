import SwiftUI
import WidgetKit
#if canImport(ActivityKit)
import ActivityKit
#endif

/// One figure in the middle with a word under it: the week and the streak are the same drawing.
struct NightFigure: View {
    var figure: String
    var word: String
    var body: some View {
        VStack(spacing: 0) {
            Text(figure).font(.system(size: 76, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.5)
            Text(word).font(.system(size: 13, weight: .medium)).foregroundColor(.white.opacity(0.9)).multilineTextAlignment(.center).lineLimit(2)
        }
        .foregroundColor(.white)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

// MARK: Solvas

/// SOLVAS HAS WIDGETS OF ITS OWN, on request, not the other looks' in green: the terraces, the flower, the frond and the
/// leaves the app draws, on paper by day and on black by night. The Lock Screen's small ones are left alone, because iOS
/// draws those in one colour of its own.
private func sv(_ snap: LiftSnap?) -> Bool { snap?.look == "solvas" }

struct SvHead: View {
    let label: String
    let title: String
    var sub: String? = nil
    let p: SvPal
    var lines = 1
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label).font(.solvas(12.5, .medium)).foregroundColor(p.label).lineLimit(1)
            Text(title).font(.solvas(25)).foregroundColor(p.ink).lineLimit(lines).minimumScaleFactor(0.6)
            if let s = sub, !s.isEmpty { Text(s).font(.solvas(12)).foregroundColor(p.dim).lineLimit(1).minimumScaleFactor(0.8) }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct SvToday: View {
    let t: LiftSnap.Today?
    let wide: Bool
    let dark: Bool
    var body: some View {
        let name = t == nil ? "Open Solva" : (t!.rest == true ? "Rest day" : t!.name)
        SvHead(label: t?.done == true ? "Trained" : "Today", title: name, sub: t?.rest == true ? nil : t?.sub, p: SvPal(dark: dark), lines: wide ? 1 : 2)
            // the words stop above the hills, however long the workout's name is
            .padding(.bottom, 42)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .solvasBackground(SvPage(dark: dark, scene: wide ? SolvasArt.todayWide(dark) : SolvasArt.today(dark)))
    }
}

struct SvWeekWidget: View {
    let w: LiftSnap.Week?
    let wide: Bool
    let dark: Bool
    var body: some View {
        let p = SvPal(dark: dark), n = w?.n ?? 0, goal = w?.goal ?? 0, fz = w?.fz ?? 0
        let ice = fz > 0 ? " \u{00B7} \(fz) frozen" : ""
        if wide {
            VStack(alignment: .leading, spacing: 0) {
                SvHead(label: "This week" + ice, title: goal > 0 ? "\(n) of \(goal) workouts" : (n == 1 ? "1 workout" : "\(n) workouts"), p: p).padding(.trailing, 104)
                Spacer(minLength: 0)
                SvWeek(days: w?.days ?? [], dark: dark)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .solvasBackground(SvPage(dark: dark, frond: true))
        } else {
            VStack(spacing: 2) {
                SvFlower(n: goal > 0 ? goal : max(n, 5), on: n, dark: dark).frame(maxWidth: .infinity, maxHeight: .infinity)
                Text(goal > 0 ? "\(n) of \(goal)" : "\(n)").font(.solvas(19)).foregroundColor(p.ink).lineLimit(1)
                Text("this week" + ice).font(.solvas(12)).foregroundColor(p.dim).lineLimit(1).minimumScaleFactor(0.8)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .solvasBackground(SvPage(dark: dark))
        }
    }
}

struct SvStreak: View {
    let streak: Int
    let badge: LiftSnap.Badge?
    let wide: Bool
    let dark: Bool
    var body: some View {
        let p = SvPal(dark: dark)
        HStack(alignment: .top, spacing: 14) {
            VStack(spacing: 0) {
                Text("\(streak)").font(.solvas(58, .light)).foregroundColor(p.ink).lineLimit(1).minimumScaleFactor(0.5)
                Text("week streak").font(.solvas(12)).foregroundColor(p.dim).lineLimit(1)
            }
            .frame(maxWidth: .infinity)
            if wide, let b = badge { SvHead(label: "Latest badge", title: b.name, p: p, lines: 2).padding(.top, 4) }
        }
        .padding(.bottom, 34)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .solvasBackground(SvPage(dark: dark, scene: wide ? SolvasArt.streakWide(dark) : SolvasArt.streak(dark)))
    }
}

struct SvRest: View {
    let entry: RestEntry
    let wide: Bool
    let dark: Bool
    var body: some View {
        let p = SvPal(dark: dark), r = entry.rest
        let live = r != nil && r!.endDate > entry.date
        VStack(alignment: .leading, spacing: 2) {
            Text(r != nil && !live ? "Ready" : "Rest").font(.solvas(12.5, .medium)).foregroundColor(p.label)
            if live, let r = r {
                Text(timerInterval: entry.date...r.endDate, countsDown: true).font(.solvas(wide ? 52 : 42, .light)).foregroundColor(p.ink).lineLimit(1).minimumScaleFactor(0.6)
            } else if r != nil {
                Text("Go").font(.solvas(wide ? 52 : 42, .light)).foregroundColor(p.ink)
            } else {
                Text("Rest timer").font(.solvas(wide ? 25 : 21)).foregroundColor(p.ink).lineLimit(1).minimumScaleFactor(0.7)
                Text(wide ? "Counts down here between sets" : "Between sets").font(.solvas(12)).foregroundColor(p.dim).lineLimit(1)
            }
        }
        // clear of the sun, and above the hills
        .padding(.trailing, wide ? 80 : 36).padding(.bottom, 40)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .solvasBackground(SvPage(dark: dark, scene: wide ? SolvasArt.restWide(dark) : SolvasArt.rest(dark)))
    }
}

// MARK: Today

struct TodayView: View {
    @Environment(\.widgetFamily) var family
    @Environment(\.colorScheme) var scheme
    var entry: LiftEntry

    var body: some View {
        let snap = entry.snap
        let t = snap?.isToday == true ? snap?.today : nil
        switch family {
        case .accessoryInline:
            Text(t == nil ? "Open Solva" : (t!.rest == true ? "Rest day" : (t!.done ? "Trained today" : t!.name)))
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text(t?.done == true ? "TRAINED" : "TODAY").font(.system(size: 10, weight: .bold))
                Text(t == nil ? "Open Solva" : (t!.rest == true ? "Rest day" : t!.name)).font(.system(size: 14, weight: .bold)).lineLimit(2)
            }.frame(maxWidth: .infinity, alignment: .leading)
        case .systemSmall where sv(snap), .systemMedium where sv(snap):
            SvToday(t: t, wide: family == .systemMedium, dark: svDark(snap?.mode, scheme))
        default:
            VStack(alignment: .leading, spacing: 0) {
                Text(t?.done == true ? "Trained" : "Today").font(.system(size: 13, weight: .bold)).foregroundColor(Night.label)
                Text(t == nil ? "Open Solva" : (t!.rest == true ? "Rest day" : t!.name)).font(.system(size: family == .systemSmall ? 28 : 30, weight: .heavy)).lineLimit(family == .systemSmall ? 3 : 1).minimumScaleFactor(0.6).padding(.top, 2)
                Spacer(minLength: 0)
                if let w = snap?.week, family != .systemSmall { WeekDays(days: w.days) }
                else if let sub = t?.sub, !sub.isEmpty, t?.rest != true { Text(sub).font(.system(size: 13, weight: .medium)).foregroundColor(.white.opacity(0.9)).lineLimit(2) }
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
    @Environment(\.colorScheme) var scheme
    var entry: LiftEntry

    var body: some View {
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
        case .systemSmall where sv(entry.snap), .systemMedium where sv(entry.snap):
            SvWeekWidget(w: w, wide: family == .systemMedium, dark: svDark(entry.snap?.mode, scheme))
        case .systemMedium:
            VStack(alignment: .leading, spacing: 0) {
                HStack(alignment: .firstTextBaseline) {
                    Text("This week").font(.system(size: 13, weight: .bold)).foregroundColor(Night.label)
                    Spacer()
                    if fz > 0 { Text("\(fz) frozen").font(.system(size: 13, weight: .medium)).foregroundColor(.white.opacity(0.85)) }
                    Text(goal > 0 ? "\(n) of \(goal)" : "\(n)").font(.system(size: 17, weight: .heavy))
                }
                Spacer(minLength: 0)
                WeekDays(days: w?.days ?? [])
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .liftBackground()
        default:
            NightFigure(figure: "\(n)", word: (goal > 0 ? "of \(goal) this week" : "this week") + (fz > 0 ? "\n\(fz) frozen" : ""))
                .liftBackground()
        }
    }
}

struct WeekWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LiftWeek", provider: LiftProvider()) { entry in WeekView(entry: entry) }
            .configurationDisplayName("Week")
            .description("Your weekly goal and the days you trained.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular])
    }
}

// MARK: Streak and badge

struct StreakView: View {
    @Environment(\.widgetFamily) var family
    @Environment(\.colorScheme) var scheme
    var entry: LiftEntry

    var body: some View {
        let streak = entry.snap?.streak ?? 0
        let badge = entry.snap?.badge
        switch family {
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text("\(streak) \(streak == 1 ? "week" : "weeks") on goal").font(.system(size: 14, weight: .bold))
                if let b = badge { Text(b.name).font(.system(size: 11)).lineLimit(1) }
            }.frame(maxWidth: .infinity, alignment: .leading)
        case .systemSmall where sv(entry.snap), .systemMedium where sv(entry.snap):
            SvStreak(streak: streak, badge: badge, wide: family == .systemMedium, dark: svDark(entry.snap?.mode, scheme))
        default:
            HStack(spacing: 14) {
                NightFigure(figure: "\(streak)", word: "week streak")
                if family != .systemSmall, let b = badge {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Latest badge").font(.system(size: 13, weight: .bold)).foregroundColor(Night.label)
                        Text(b.name).font(.system(size: 20, weight: .heavy)).foregroundColor(.white).lineLimit(3).minimumScaleFactor(0.7)
                    }.frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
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
    @Environment(\.colorScheme) var scheme
    var entry: RestEntry

    var body: some View {
        let snap = LiftSnap.load()
        let r = entry.rest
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
        case .systemSmall where sv(snap), .systemMedium where sv(snap):
            SvRest(entry: entry, wide: family == .systemMedium, dark: svDark(snap?.mode, scheme))
        default:
            VStack(alignment: .leading, spacing: 4) {
                Text(over ? "Ready" : "Rest").font(.system(size: 13, weight: .bold)).foregroundColor(Night.label)
                Spacer(minLength: 0)
                if live, let r = r {
                    Text(timerInterval: entry.date...r.endDate, countsDown: true)
                        .font(.system(size: family == .systemSmall ? 48 : 60, weight: .heavy)).monospacedDigit().minimumScaleFactor(0.6).lineLimit(1)
                } else if over {
                    Text("Go").font(.system(size: family == .systemSmall ? 48 : 60, weight: .heavy))
                } else {
                    Text("Rest timer").font(.system(size: family == .systemSmall ? 22 : 28, weight: .heavy)).lineLimit(2).minimumScaleFactor(0.7)
                    Text("Counts down here between sets").font(.system(size: 13, weight: .medium)).foregroundColor(.white.opacity(0.9)).lineLimit(2)
                }
                if let n = r?.next, !n.isEmpty { Text(n).font(.system(size: 13, weight: .medium)).foregroundColor(.white.opacity(0.9)).lineLimit(2) }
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
/// The timer on the Lock Screen: a night glow in the app's colour, or in Solvas a strip of terraces.
@available(iOS 16.1, *)
struct RestCard: View {
    @Environment(\.colorScheme) var scheme
    let end: Date
    let start: Date
    let stale: Bool

    /// What shows for a moment before the card is drawn. With Solvas on Auto the phone decides, so it is left clear.
    static var ground: Color {
        let s = LiftSnap.load()
        guard s?.look == "solvas" else { return Night.base }
        switch s?.mode {
        case "light": return SvPal(dark: false).page
        case "dark": return SvPal(dark: true).page
        default: return .clear
        }
    }

    var body: some View {
        let snap = LiftSnap.load(), on = snap?.look == "solvas", dark = svDark(snap?.mode, scheme), p = SvPal(dark: dark)
        let accent = on ? p.label : Night.label, ink = on ? p.ink : Color.white
        let span = start...max(start.addingTimeInterval(1), end)
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .center, spacing: 12) {
                Text(stale ? "Ready" : "Rest timer").font(on ? .solvas(14, .medium) : .system(size: 13, weight: .bold)).foregroundColor(accent)
                Spacer()
                if stale {
                    Text(end, style: .timer).font(on ? .solvas(32, .light) : .system(size: 30, weight: .heavy, design: .rounded)).monospacedDigit().foregroundColor(ink)
                        .multilineTextAlignment(.trailing).frame(maxWidth: 110, alignment: .trailing)
                } else {
                    Text(timerInterval: Date()...max(Date(), end), countsDown: true)
                        .font(on ? .solvas(36, .light) : .system(size: 34, weight: .heavy, design: .rounded)).monospacedDigit().foregroundColor(ink)
                        .multilineTextAlignment(.trailing).frame(maxWidth: 110, alignment: .trailing)
                }
            }
            if !stale {
                ProgressView(timerInterval: span, countsDown: true) { EmptyView() } currentValueLabel: { EmptyView() }
                    .progressViewStyle(.linear).tint(on ? p.green : accent)
            }
        }
        // the bar stays above the hills
        .padding(16).padding(.bottom, on ? 26 : 0)
        .background { if on { SvPage(dark: dark, scene: SolvasArt.strip(dark)) } else { NightGlow() } }
    }
}

@available(iOS 16.1, *)
struct RestLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: LiftRestAttributes.self) { context in
            RestCard(end: context.state.end, start: context.state.start, stale: context.isStale)
                .activityBackgroundTint(RestCard.ground)
        } dynamicIsland: { context in
            let accent = Night.label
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
