# Changelog

## 1.3.1 (24 Dec 2026)
On the native SDKs **1.7.0** (Android 1.7.0 from JitPack; iOS pod `VisionForgeX` 1.7.0, the podspec now needs `>= 1.7.0`, so
the app's Podfile line moves to `:tag => '1.7.0'`). VisionForgeX can now ask Prebid bidders for rewarded, rewarded
interstitial and app open ads too (a video win plays in Google's own full-screen ad). Nothing to change in the app's code;
nothing changes until VisionForgeX switches Prebid on for the app.

## 1.3.0 (24 Dec 2026)
On the native SDKs **1.6.0** (Android 1.6.0 from JitPack; iOS 1.6.0: the podspec needs `VisionForgeX >= 1.6.0`, so the app's
Podfile line moves to `:tag => '1.6.0'`). Adds **lifetime value**: `setTrafficSource(source, campaign?)` tells VisionForgeX
where an install came from; the native SDKs send the app's install time too. Nothing changes until VisionForgeX switches
lifetime value on for the app.

## 1.2.0 (24 Dec 2026)
On the native SDKs **1.5.0** (Android 1.5.0 from JitPack; iOS 1.5.0: the podspec needs `VisionForgeX >= 1.5.0`, so the app's
Podfile line moves to `:tag => '1.5.0'`). Adds **rewarded ad verification**: `setRewardUser(userId, customData?)` names the
player for Google's server-side verification; VisionForgeX passes each verified reward on to the game's server, signed.
Nothing changes until VisionForgeX switches it on for the app.

## 1.1.0 (23 Dec 2026)
On the native SDKs **1.4.0** (Android 1.4.0 from JitPack; iOS 1.4.1: the podspec needs `VisionForgeX >= 1.4.1`, so the app's
Podfile line moves to `:tag => '1.4.1'`). Adds **the ad-free pass**: `isAdFree()`, `adFreeUntil()`, `grantAdFree(hours)`,
`clearAdFree()`, `hasPassOffer()`, `showPassOffer()` and `onPass()` (`VfxPassEvent`: a purchase request with its product
and hours, or the pass changing). The method names and the `vfx` event's `pass` payload are added on all three sides.

## 1.0.1 (19 Nov 2026)
On the native SDKs **1.3.0** (Android `vfx-ads-nextgen`/`vfx-ads` 1.3.0 from JitPack; iOS pod `VisionForgeX` 1.3.0, the
podspec now needs `>= 1.3.0`, so the app's Podfile line moves to `:tag => '1.3.0'`). What it adds: when VisionForgeX
switches it on for the app, each impression's revenue goes to AppsFlyer (6.15+) or Adjust if the app has it, with no
JavaScript to write. The TypeScript API is unchanged; an app that has neither tool behaves exactly as with 1.0.0.

## 1.0.0 (15 Nov 2026)
Installs from GitHub too (`npm install github:VisionForgeX/visionforgex-react-native#1.0.0`): `prepare` builds it.
On the native SDKs 1.2.0. **Android runs on Google's GMA Next-Gen SDK by default** (Google's preferred Android SDK; the app's
compileSdk must be 35 or higher); `visionforgexEngine=gma` in the app's `android/gradle.properties` keeps Google Mobile Ads
25.x (retired by Google on 30 Jun 2028). The app's code is the same either way. iOS: Google Mobile Ads 13 (Xcode 16).
Android: the module reads dependencies built with a newer Kotlin than React Native 0.74 brings (`-Xskip-metadata-version-check`); found by the first CI run.
First version. A thin bridge over the VisionForgeX SDKs: Android 1.0.2 (JitPack) and iOS 1.0.0 (CocoaPods). Every decision is made by the platform.
- `VisionForgeX.initialize`, `interstitial`, `rewarded`, `rewardedInterstitial`, `appOpen` with `show()` returning why nothing was shown, `setKeyValue`, consent (`isPrivacyOptionsRequired`, `showPrivacyOptions`), `onEvent` and `onRevenue` subscriptions, `VfxBanner` component.
- Not in 1.0.0: native ads, the debug panel.
- The TypeScript layer is tested (7 tests against a mock). The Kotlin and Swift modules were written without an Android or iOS build: the first CI run is their first compile.
