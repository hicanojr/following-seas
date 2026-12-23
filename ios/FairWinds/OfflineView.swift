import SwiftUI

struct OfflineView: View {
    let retry: () -> Void

    var body: some View {
        ZStack {
            Color(FairWindsTheme.navy).ignoresSafeArea()

            VStack(spacing: 20) {
                Image("LaunchLogo")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 88, height: 88)
                    .accessibilityHidden(true)

                Text("Can't reach Fair Winds")
                    .font(.title2.weight(.semibold))
                    .foregroundStyle(Color(FairWindsTheme.sailcloth))
                    .multilineTextAlignment(.center)

                Text("Check your connection, then try again. Your session stays on this iPhone.")
                    .font(.body)
                    .foregroundStyle(Color(FairWindsTheme.sailcloth).opacity(0.78))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 28)

                Button(action: retry) {
                    Text("Retry")
                        .font(.headline)
                        .frame(maxWidth: 220)
                        .padding(.vertical, 12)
                }
                .buttonStyle(.borderedProminent)
                .tint(Color(FairWindsTheme.brass))
                .padding(.top, 8)
            }
            .padding()
        }
        .accessibilityElement(children: .contain)
    }
}
