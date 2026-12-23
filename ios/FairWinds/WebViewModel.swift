import Combine
import Foundation
import Network

@MainActor
final class WebViewModel: ObservableObject {
    @Published var showOffline = false
    @Published var safariItem: SafariItem?
    @Published var reloadToken = 0

    private let monitor = NWPathMonitor()
    private let monitorQueue = DispatchQueue(label: "com.hicanojr.fairwinds.network")
    private var startedMonitor = false

    func startNetworkMonitor() {
        guard !startedMonitor else { return }
        startedMonitor = true
        monitor.pathUpdateHandler = { [weak self] path in
            Task { @MainActor in
                guard let self else { return }
                if path.status != .satisfied {
                    self.showOffline = true
                }
            }
        }
        monitor.start(queue: monitorQueue)
    }

    func markReachable() {
        showOffline = false
    }

    func markUnreachable() {
        showOffline = true
    }

    func retry() {
        showOffline = false
        reloadToken += 1
    }

    func presentSafari(_ url: URL) {
        safariItem = SafariItem(url: url)
    }
}
