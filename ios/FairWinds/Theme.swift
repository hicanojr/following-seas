import SwiftUI
import UIKit

enum FairWindsTheme {
    /// Sailcloth cream used by the Fair Winds PWA splash (`#f7f5ef`).
    static let sailcloth = UIColor(red: 247 / 255, green: 245 / 255, blue: 239 / 255, alpha: 1)
    /// Dark navy used for native chrome so launch and overscroll never flash white (`#08182d`).
    static let navy = UIColor(red: 8 / 255, green: 24 / 255, blue: 45 / 255, alpha: 1)
    /// Deep navy from the Fair Winds mark (`#0b2545`).
    static let deepNavy = UIColor(red: 11 / 255, green: 37 / 255, blue: 69 / 255, alpha: 1)
    static let brass = UIColor(red: 176 / 255, green: 141 / 255, blue: 87 / 255, alpha: 1)

    static var canvas: UIColor {
        UIColor { traits in
            traits.userInterfaceStyle == .dark ? navy : sailcloth
        }
    }

    static var canvasColor: Color {
        Color(canvas)
    }
}
