import Foundation

enum AppConfig {
    static let homeURL = URL(string: "https://following-seas.vercel.app")!
    static let appHost = "following-seas.vercel.app"
    /// Fair Winds' own Supabase project. Other `*.supabase.co` tenants stay out of the WebView.
    static let supabaseHost = "otpqtikgbmubgbvdjpjr.supabase.co"
}
