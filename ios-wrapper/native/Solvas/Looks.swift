import SwiftUI

/// THE WIDGETS WEAR WHAT THE APP WEARS, on request: the app colour picked in Appearance, or Solvas when that theme is on.
/// They were always the icon's violet, which was right while there was one icon. The icon changes with the colour now, so a violet
/// widget beside a gold icon is two apps. A look this build does not know draws the ember, the icon it ships with.
/// `ring` is the colour at full strength, for anything drawn rather than read. Shared by the widgets and the Watch.
struct Look { let base: Color; let glow: Color; let label: Color; let white: Color; let ring: Color }

enum Looks {
    static func rgb(_ h: UInt32) -> Color {
        Color(red: Double((h >> 16) & 255) / 255, green: Double((h >> 8) & 255) / 255, blue: Double(h & 255) / 255)
    }
    static let all: [String: Look] = [
        "violet": Look(base: rgb(0x08040D), glow: rgb(0x8F47DD), label: rgb(0xC9A2F7), white: rgb(0xFBF6FF), ring: rgb(0xA35AED)),
        "gold": Look(base: rgb(0x080502), glow: rgb(0x93683C), label: rgb(0xE6C89B), white: rgb(0xFFF9EF), ring: rgb(0xD3A566)),
        "graphite": Look(base: rgb(0x040405), glow: rgb(0x71747E), label: rgb(0xC9CCD4), white: rgb(0xF7F8FA), ring: rgb(0xB3B7C1)),
        "ember": Look(base: rgb(0x0A0302), glow: rgb(0xC43A1A), label: rgb(0xFFB08F), white: rgb(0xFFF6F1), ring: rgb(0xFF6B35)),
        "green": Look(base: rgb(0x020602), glow: rgb(0x1F8A3F), label: rgb(0x9BE5AB), white: rgb(0xF3FFF6), ring: rgb(0x4FD06B)),
        "teal": Look(base: rgb(0x010607), glow: rgb(0x178781), label: rgb(0x93E0D8), white: rgb(0xF2FFFD), ring: rgb(0x36C5B8)),
        "pink": Look(base: rgb(0x0A0207), glow: rgb(0xC93A7C), label: rgb(0xFFB5D5), white: rgb(0xFFF4F9), ring: rgb(0xFF7EB6)),
        "chocolate": Look(base: rgb(0x060403), glow: rgb(0x7A4A38), label: rgb(0xD9B5A6), white: rgb(0xFCF6F3), ring: rgb(0x985C46)),
        "solvas": Look(base: rgb(0x000000), glow: rgb(0x3F6A2C), label: rgb(0xA9CC78), white: rgb(0xF5F5F2), ring: rgb(0x7BA649))
    ]
    static func named(_ k: String?) -> Look { all[k ?? ""] ?? all["ember"]! }
}
