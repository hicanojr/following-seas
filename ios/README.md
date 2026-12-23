# Fair Winds for iPhone and iPad

Native SwiftUI wrapper around [https://following-seas.vercel.app](https://following-seas.vercel.app). The Next.js app stays the product; this target exists so Fair Winds can be archived in Xcode, uploaded to App Store Connect, and installed from TestFlight.

The Xcode project is ready to open. You do not need XcodeGen.

| Setting | Value |
| --- | --- |
| Display name | Fair Winds |
| Bundle ID | `com.hicanojr.fairwinds` |
| Team | `4WH54Y5LJG` |
| Version | 1.0.0 (1) |
| Deployment | iOS 17.0+, iPhone and iPad |
| Signing | Automatic |

`ITSAppUsesNonExemptEncryption` is `NO` so TestFlight does not stall on export compliance. `UIRequiresFullScreen` is `NO`.

## Open and run

1. On a Mac with Xcode 15 or later, open `ios/FairWinds.xcodeproj`.
2. Select the **Fair Winds** target → **Signing & Capabilities**. Confirm Team is `4WH54Y5LJG` and signing is Automatic. Xcode will create the App ID and provisioning profile if needed.
3. Pick a simulator or a plugged-in iPhone, then press Run.

The WebView loads the live site and keeps cookies in `WKWebsiteDataStore.default()`, so a Supabase session survives app launches. Sign in with the numeric code from the email. A magic link opened from Mail lands in Safari, which does not share the app's PKCE cookie.

## Install on a plugged-in iPhone

1. Connect the iPhone, unlock it, and trust the Mac if asked.
2. In Xcode, choose that iPhone as the run destination.
3. Press Run. The first install may require **Settings → General → VPN & Device Management** to trust the developer.

Command line (from the repo root, with the device already trusted):

```bash
xcodebuild -project ios/FairWinds.xcodeproj \
  -scheme FairWinds \
  -destination 'generic/platform=iOS' \
  -configuration Debug \
  -allowProvisioningUpdates \
  build
```

## Archive and upload to TestFlight

In Xcode:

1. Set the destination to **Any iOS Device (arm64)**.
2. **Product → Archive**.
3. In the Organizer, select the archive → **Distribute App** → **App Store Connect** → **Upload**.
4. In [App Store Connect](https://appstoreconnect.apple.com), open the Fair Winds app (`com.hicanojr.fairwinds`). After processing, add the build to TestFlight and invite testers.

Command line archive and export (replace the export path as needed):

```bash
xcodebuild -project ios/FairWinds.xcodeproj \
  -scheme FairWinds \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath ios/build/FairWinds.xcarchive \
  -allowProvisioningUpdates \
  archive

xcodebuild -exportArchive \
  -archivePath ios/build/FairWinds.xcarchive \
  -exportPath ios/build/export \
  -exportOptionsPlist ios/ExportOptions.plist \
  -allowProvisioningUpdates
```

Then upload the `.ipa` with Transporter, or:

```bash
xcrun altool --upload-app -f ios/build/export/FairWinds.ipa -t ios \
  --apiKey "$APP_STORE_CONNECT_API_KEY" \
  --apiIssuer "$APP_STORE_CONNECT_ISSUER_ID"
```

Do not commit signing certificates, provisioning profiles, `.p12` files, or App Store Connect API keys.

## What the wrapper does

- Loads `https://following-seas.vercel.app` in a `WKWebView`.
- Keeps `following-seas.vercel.app` and Fair Winds' own Supabase host (`otpqtikgbmubgbvdjpjr.supabase.co`) in the WebView.
- Opens other `http`/`https` links, including `target="_blank"` job postings, in `SFSafariViewController`.
- Saves Tracker CSV downloads to a temporary file and opens the iOS share sheet.
- Supports pull-to-refresh and swipe back/forward.
- Draws sailcloth (`#f7f5ef`) or navy (`#08182d`) behind the WebView so launch and overscroll do not flash white.
- Shows an offline screen with **Retry** when the first page load cannot reach the site. After the page has loaded, a brief network drop does not cover the WebView or force a reload.

## App icon

`FairWinds/Assets.xcassets/AppIcon.appiconset/AppIcon.png` is 1024×1024 RGB with no alpha channel. To regenerate the icon and launch mark:

```bash
python3 ios/scripts/generate_assets.py
```
