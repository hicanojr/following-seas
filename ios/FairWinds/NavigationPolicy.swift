import Foundation

enum NavigationDecision: Equatable {
    case allowInWebView
    case openInSafari
    case openExternally
    case cancel
}

enum NavigationPolicy {
    /// Hosts that must stay inside the Fair Winds WebView, including this project's Supabase Auth.
    static func staysInApp(_ url: URL) -> Bool {
        guard let scheme = url.scheme?.lowercased() else { return false }
        if scheme == "about" || scheme == "blob" || scheme == "data" {
            return true
        }
        guard scheme == "http" || scheme == "https", let host = url.host?.lowercased() else {
            return false
        }
        if host == AppConfig.appHost || host.hasSuffix(".\(AppConfig.appHost)") {
            return true
        }
        if host == AppConfig.supabaseHost {
            return true
        }
        return false
    }

    static func decision(for url: URL) -> NavigationDecision {
        guard let scheme = url.scheme?.lowercased(), !scheme.isEmpty else {
            return .cancel
        }

        switch scheme {
        case "about", "blob", "data":
            return .allowInWebView
        case "mailto", "tel", "sms", "facetime", "facetime-audio":
            return .openExternally
        case "http", "https":
            return staysInApp(url) ? .allowInWebView : .openInSafari
        default:
            return .openExternally
        }
    }
}
