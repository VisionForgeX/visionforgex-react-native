# VisionForgeX for React Native

Ads for React Native apps monetized with [VisionForgeX](https://apps.visionforgex.com): Google Ad Manager demand (Google Ad
Exchange) through your VisionForgeX account. A thin package over the native VisionForgeX SDKs; **every decision**
(pacing, floors, refresh, preloading, consent, experiments) is made on the platform and changes without an app update.

Needs a React Native app with native modules (not Expo Go; Expo works with a development build).

## Add it

```sh
npm install github:VisionForgeX/visionforgex-react-native#1.1.0
```

(Once the package is on npm this becomes `npm install @visionforgex/react-native-sdk`.)

**iOS**: until the native SDK is on CocoaPods' catalogue, add this line inside your app's target in `ios/Podfile`, then
`cd ios && pod install`:

```ruby
pod 'VisionForgeX', :git => 'https://github.com/VisionForgeX/visionforgex-ios-sdk.git', :tag => '1.7.1'
```

**Android**: in `android/app/src/main/AndroidManifest.xml`, inside `<application>`, the App ID shown on your app's page
on VisionForgeX (minSdk 24):

```xml
<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-…~…"/>
```

**iOS**: in `ios/<YourApp>/Info.plist` (iOS 13 or later):

```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-…~…</string>
```

plus Google's SKAdNetwork identifiers (list on Google's site). Then `cd ios && pod install`.

**Google's SDK on Android**: the package runs on Google's GMA Next-Gen SDK, which needs `compileSdkVersion = 35` or higher
in `android/build.gradle` (React Native 0.76 and later have it). To stay on Google Mobile Ads 25.x instead (Google retires it
on 30 Jun 2028), add `visionforgexEngine=gma` to `android/gradle.properties`.

**Older React Native (0.74 and earlier) on Android**: Google's ads library is built with a newer Kotlin than those versions
use. In `android/build.gradle` of your app add
`allprojects { tasks.withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompile).configureEach { kotlinOptions.freeCompilerArgs += ["-Xskip-metadata-version-check"] } }`
(or use a newer React Native).

## Start it and show ads

```tsx
import { VisionForgeX, VfxBanner } from '@visionforgex/react-native-sdk';

// once, as early as you can (App.tsx)
await VisionForgeX.initialize('vfx_…your app key…');

// at a natural pause: call at every one; the platform decides whether an ad shows now
const r = await VisionForgeX.interstitial('level_complete').show();   // r.shown, r.reason

// rewarded
await VisionForgeX.rewarded('extra_life').show({ onReward: (type, amount) => giveReward() });

// a banner
<VfxBanner placement="home_banner" style={{ height: 60 }} />
```

The key and the placement names are on your app's page on VisionForgeX. App open ads show by themselves on return to
the app when the platform turns that on.

## Test before you have an account

```ts
await VisionForgeX.initialize('demo', { googleDemoAds: true });
```

Placements: `banner`, `collapsible_banner`, `interstitial`, `rewarded`, `rewarded_interstitial`, `app_open`.

## Ad revenue in AppsFlyer or Adjust

When VisionForgeX switches it on for your app, each impression's revenue is sent to the attribution tool the app already
runs, with no JavaScript to write: **AppsFlyer** 6.15 or newer (`react-native-appsflyer`) or **Adjust**
(`react-native-adjust`). Add and start that tool as its own guide says; VisionForgeX finds it in the app and never starts
or sets it up. Not in the app: nothing is sent. Demo ads are never sent. Don't also send `onRevenue` to the same tool from
your own code, or each impression counts twice. Needs the native SDKs 1.3.0, which this package uses from 1.0.1.

## The ad-free pass (1.1.0)

When VisionForgeX switches it on for the app, users are offered a break from ads: watch a short video, or buy "remove
ads". The offer, its timing and words come from VisionForgeX. Buying needs the app's own billing (for example
`react-native-iap`):

```ts
const sub = VisionForgeX.onPass(async (e) => {
  if (e.kind === 'purchase') {
    // sell e.productId with your billing library; when the purchase succeeds:
    await VisionForgeX.grantAdFree(e.hours); // 0 = for good
  } else {
    setAdFree(e.active);
  }
});
```

`VisionForgeX.showPassOffer()` opens the offer from a "Remove ads" button of your own; `isAdFree()` and `clearAdFree()`
do what they say. Rewarded ads are never removed. Needs the native SDKs 1.4.0.

## Rewarded ad verification (1.2.0)

For games where a reward is worth something: Google confirms each rewarded ad watched to the end, and VisionForgeX passes
the reward on to your game's server, signed, so a player cannot fake one. Name the player once they are known:

```ts
await VisionForgeX.setRewardUser('player-42');            // or ('player-42', 'level=7') with data of your own
await VisionForgeX.setRewardUser(null);                   // on sign-out
```

Keep rewarding in `onReward` at once, as before. Nothing changes until it is switched on for the app on
apps.visionforgex.com, where its page shows the address to give Ad Manager and how your server checks the signature.
Needs the native SDKs 1.5.0.

## Lifetime value (1.3.0)

VisionForgeX shows what a new user is worth from ads, day by day after install, by country, app version and traffic
source. To know each install's source, pass what your attribution tool found:

```ts
await VisionForgeX.setTrafficSource('meta', 'summer_sale');   // e.g. from AppsFlyer's or Adjust's attribution
```

On Android the SDK otherwise reads Google Play's install referrer, when the app has Google's Install Referrer library.
It starts once lifetime value is switched on for the app on apps.visionforgex.com. Needs the native SDKs 1.6.0.

## Status

1.3.1 (on the native SDKs 1.7: Android 1.7.0, iOS 1.7.1) lets VisionForgeX ask Prebid bidders for rewarded, rewarded interstitial and app open ads too; nothing to change in your code. 1.0.1 (on the native SDKs 1.3.0) is released on GitHub (19 Nov 2026); 1.0.0 was 15 Nov 2026. Its TypeScript layer is tested; the Android and iOS modules are built by this repository's CI on every push.
