import SwiftUI
import UIKit
import WebKit

struct FairWindsWebView: UIViewRepresentable {
    @ObservedObject var model: WebViewModel

    func makeCoordinator() -> Coordinator {
        Coordinator(model: model)
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.allowsInlineMediaPlayback = true
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true
        configuration.preferences.javaScriptCanOpenWindowsAutomatically = true
        configuration.suppressesIncrementalRendering = false

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = context.coordinator
        webView.uiDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = true
        webView.allowsLinkPreview = true
        webView.scrollView.contentInsetAdjustmentBehavior = .automatic
        webView.scrollView.keyboardDismissMode = .interactive
        webView.isOpaque = false
        applyChrome(to: webView)

        let refresh = UIRefreshControl()
        refresh.tintColor = FairWindsTheme.brass
        refresh.addTarget(
            context.coordinator,
            action: #selector(Coordinator.handleRefresh(_:)),
            for: .valueChanged
        )
        webView.scrollView.refreshControl = refresh

        context.coordinator.webView = webView
        context.coordinator.lastReloadToken = model.reloadToken
        webView.load(URLRequest(url: AppConfig.homeURL, cachePolicy: .useProtocolCachePolicy, timeoutInterval: 30))

        #if DEBUG
        if #available(iOS 16.4, *) {
            webView.isInspectable = true
        }
        #endif

        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        context.coordinator.model = model
        applyChrome(to: webView)
        if context.coordinator.lastReloadToken != model.reloadToken {
            context.coordinator.lastReloadToken = model.reloadToken
            context.coordinator.reloadHomeOrCurrent()
        }
    }

    private func applyChrome(to webView: WKWebView) {
        let canvas = FairWindsTheme.canvas
        webView.backgroundColor = canvas
        webView.scrollView.backgroundColor = canvas
        webView.underPageBackgroundColor = canvas
    }

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        var model: WebViewModel
        weak var webView: WKWebView?
        var lastReloadToken = 0

        init(model: WebViewModel) {
            self.model = model
        }

        @objc func handleRefresh(_ sender: UIRefreshControl) {
            reloadHomeOrCurrent()
        }

        func reloadHomeOrCurrent() {
            guard let webView else { return }
            if webView.url != nil {
                webView.reload()
            } else {
                webView.load(URLRequest(url: AppConfig.homeURL, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30))
            }
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            webView.scrollView.refreshControl?.endRefreshing()
            Task { @MainActor in
                self.model.markReachable()
            }
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            finishFailedLoad(webView, error: error)
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            finishFailedLoad(webView, error: error)
        }

        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }

            if let frame = navigationAction.targetFrame, !frame.isMainFrame {
                decisionHandler(.allow)
                return
            }

            switch NavigationPolicy.decision(for: url) {
            case .allowInWebView:
                decisionHandler(.allow)
            case .openInSafari:
                decisionHandler(.cancel)
                presentSafari(url)
            case .openExternally:
                decisionHandler(.cancel)
                UIApplication.shared.open(url)
            case .cancel:
                decisionHandler(.cancel)
            }
        }

        func webView(
            _ webView: WKWebView,
            createWebViewWith configuration: WKWebViewConfiguration,
            for navigationAction: WKNavigationAction,
            windowFeatures: WKWindowFeatures
        ) -> WKWebView? {
            // target=_blank and window.open land here with a nil target frame.
            guard let url = navigationAction.request.url else { return nil }
            switch NavigationPolicy.decision(for: url) {
            case .allowInWebView:
                webView.load(navigationAction.request)
            case .openInSafari:
                presentSafari(url)
            case .openExternally:
                UIApplication.shared.open(url)
            case .cancel:
                break
            }
            return nil
        }

        func webView(
            _ webView: WKWebView,
            runJavaScriptAlertPanelWithMessage message: String,
            initiatedByFrame frame: WKFrameInfo,
            completionHandler: @escaping () -> Void
        ) {
            presentAlert(title: "Fair Winds", message: message, confirmTitle: "OK", cancelTitle: nil) { _ in
                completionHandler()
            }
        }

        func webView(
            _ webView: WKWebView,
            runJavaScriptConfirmPanelWithMessage message: String,
            initiatedByFrame frame: WKFrameInfo,
            completionHandler: @escaping (Bool) -> Void
        ) {
            presentAlert(title: "Fair Winds", message: message, confirmTitle: "OK", cancelTitle: "Cancel", completionHandler: completionHandler)
        }

        func webView(
            _ webView: WKWebView,
            runJavaScriptTextInputPanelWithPrompt prompt: String,
            defaultText: String?,
            initiatedByFrame frame: WKFrameInfo,
            completionHandler: @escaping (String?) -> Void
        ) {
            DispatchQueue.main.async {
                guard let presenter = Self.presenter(from: webView) else {
                    completionHandler(nil)
                    return
                }
                let alert = UIAlertController(title: "Fair Winds", message: prompt, preferredStyle: .alert)
                alert.addTextField { $0.text = defaultText }
                alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(nil) })
                alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in
                    completionHandler(alert.textFields?.first?.text)
                })
                presenter.present(alert, animated: true)
            }
        }

        private func finishFailedLoad(_ webView: WKWebView, error: Error) {
            webView.scrollView.refreshControl?.endRefreshing()
            let nsError = error as NSError
            if nsError.domain == NSURLErrorDomain && nsError.code == NSURLErrorCancelled {
                return
            }
            // WebKitErrorDomain 102: frame load interrupted by policy change (we sent the URL to Safari).
            if nsError.domain == "WebKitErrorDomain" && nsError.code == 102 {
                return
            }
            Task { @MainActor in
                self.model.markUnreachable()
            }
        }

        private func presentSafari(_ url: URL) {
            Task { @MainActor in
                self.model.presentSafari(url)
            }
        }

        private func presentAlert(
            title: String,
            message: String,
            confirmTitle: String,
            cancelTitle: String?,
            completionHandler: @escaping (Bool) -> Void
        ) {
            DispatchQueue.main.async {
                guard let webView = self.webView, let presenter = Self.presenter(from: webView) else {
                    completionHandler(false)
                    return
                }
                let alert = UIAlertController(title: title, message: message, preferredStyle: .alert)
                if let cancelTitle {
                    alert.addAction(UIAlertAction(title: cancelTitle, style: .cancel) { _ in completionHandler(false) })
                }
                alert.addAction(UIAlertAction(title: confirmTitle, style: .default) { _ in completionHandler(true) })
                presenter.present(alert, animated: true)
            }
        }

        private static func presenter(from webView: WKWebView) -> UIViewController? {
            var controller = webView.window?.rootViewController
            while let presented = controller?.presentedViewController {
                controller = presented
            }
            return controller
        }
    }
}
