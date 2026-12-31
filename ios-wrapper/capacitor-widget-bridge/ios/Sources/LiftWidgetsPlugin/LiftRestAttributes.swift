import Foundation
#if canImport(ActivityKit)
import ActivityKit

/// The workout you are in, as a Live Activity: the exercise, its sets as bars, the rest, and at the end how it went.
/// (It was the rest alone, and keeps that name so a card already up from an older version can still be read and put away.)
/// This file is compiled into the app (through the plugin) and into the widget extension, so both sides agree on it.
/// Everything is worded by the page. iOS allows four kilobytes.
@available(iOS 16.1, *)
public struct LiftRestAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        /// the rest: when it is up and when it began. Not resting, both are when the workout began
        public var end: Date
        public var next: String
        public var start: Date
        /// when the workout began, for its own clock
        public var began: Date?
        /// set, fin or cut
        public var k: String?
        /// which app colour, as Looks.swift names them
        public var look: String?
        /// the exercise, or the workout's name on the last card
        public var name: String?
        /// a line a set: 0 still to do, 1 done, 2 a record
        public var sets: [Int]?
        /// how tall each of them stands, out of a hundred
        public var hs: [Int]?
        /// which of them is next, and what it is: "85 kg × 6"
        public var at: Int?
        public var now: String?
        /// the last card: how long, "19 sets · 7,940 kg", and how many records
        public var time: String?
        public var sum: String?
        public var prs: Int?
        /// ticked and planned, over the whole workout
        public var done: Int?
        public var of: Int?
        public init(end: Date, next: String, start: Date) { self.end = end; self.next = next; self.start = start }
        public var resting: Bool { end > start && k == "set" }
    }
    public var title: String
    public var accent: String
    public init(title: String, accent: String) { self.title = title; self.accent = accent }
}
#endif
