import SwiftUI

struct ContentView: View {
    @StateObject private var model = WebViewModel()

    var body: some View {
        ZStack {
            FairWindsTheme.canvasColor
                .ignoresSafeArea()

            FairWindsWebView(model: model)
                .ignoresSafeArea()

            if model.showOffline {
                OfflineView(retry: model.retry)
                    .transition(.opacity)
            }
        }
        .background(FairWindsTheme.canvasColor)
        .sheet(item: $model.safariItem) { item in
            SafariView(url: item.url)
                .ignoresSafeArea()
        }
        .onAppear {
            model.startNetworkMonitor()
        }
    }
}
