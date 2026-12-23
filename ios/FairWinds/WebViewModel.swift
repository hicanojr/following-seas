import Combine
import Foundation
import Network

@MainActor
final class WebViewModel: ObservableObject {
    @Published var showOffline = false
    @Published var safariItem: SafariItem?
    @Published var reloadToken = 0

    /// True after the Fair Winds page has finished loading at least once.
    private(set) var hasLoadedSuccessfully = false

    private let monitor = NWPathMonitor()
    private let monitorQueue = DispatchQueue(label: "com.hicanojr.fairwinds.network")
    private var startedMonitor = false
    private var lastPathSatisfied: Bool?

    func startNetworkMonitor() {
        guard !startedMonitor else { return }
        startedMonitor = true
        monitor.pathUpdateHandler = { [weak self] path in
            Task { @MainActor in
                self?.handlePathUpdate(satisfied: path.status == .satisfied)
            }
        }
        monitor.start(queue: monitorQueue)
    }

    func markReachable() {
        hasLoadedSuccessfully = true
        showOffline = false
    }

    func markUnreachable() {
        // After the page is on screen, a later failure should not cover unsaved work.
        if !hasLoadedSuccessfully {
            showOffline = true
        }
    }

    func retry() {
        showOffline = false
        reloadToken += 1
    }

    func presentSafari(_ url: URL) {
        safariItem = SafariItem(url: url)
    }

    private func handlePathUpdate(satisfied: Bool) {
        let previouslySatisfied = lastPathSatisfied
        lastPathSatisfied = satisfied

        if !satisfied {
            if !hasLoadedSuccessfully {
                showOffline = true
            }
            return
        }

        if hasLoadedSuccessfully {
            showOffline = false
            return
        }

        // Initial load never succeeded. Retry automatically when the network returns.
        if previouslySatisfied == false {
            retry()
        }
    }
}
