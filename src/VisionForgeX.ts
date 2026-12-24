import { EVENT_NAME, eventEmitter, nativeModule } from './native';
import type { VfxEvent, VfxFormat, VfxOptions, VfxPassEvent, VfxRevenue, VfxShowCallbacks, VfxShowResult, VfxStatus } from './types';

type Payload = { kind: string; [k: string]: unknown };
type Subscription = { remove(): void };

let showId = 0;

function onNative(f: (p: Payload) => void): Subscription {
  return eventEmitter().addListener(EVENT_NAME, f as (e: unknown) => void) as Subscription;
}

/** One full-screen placement: `VisionForgeX.interstitial('level_complete')`. */
export class VfxFullScreen {
  constructor(readonly placement: string, readonly format: VfxFormat) {}

  /** An ad is loaded and fresh, so `show` will show it (if the pacing allows). */
  isReady(): Promise<boolean> {
    return nativeModule().fullScreenReady(this.placement, this.format);
  }

  /** Loads one if none is waiting (placements that preload do this by themselves). */
  load(): Promise<void> {
    return nativeModule().load(this.placement, this.format);
  }

  /**
   * Shows it if one is ready and the pacing allows. Resolves when the ad has been closed, or at once with the reason nothing
   * was shown; the app carries on either way. Safe to call at every opportunity: the platform's pacing decides.
   */
  async show(callbacks: VfxShowCallbacks = {}): Promise<VfxShowResult> {
    const id = ++showId;
    const sub = onNative((p) => {
      if (p.kind !== 'show' || p.id !== id) return;
      if (p.event === 'shown') callbacks.onShown?.();
      else if (p.event === 'clicked') callbacks.onClicked?.();
      else if (p.event === 'reward') callbacks.onReward?.(String(p.type ?? ''), Number(p.amount ?? 0));
    });
    try {
      const r = await nativeModule().show(this.placement, this.format, id);
      await Promise.resolve(); // let a reward event that raced the answer be delivered
      return { shown: !!r.shown, reason: r.reason ?? undefined };
    } finally {
      sub.remove();
    }
  }
}

/**
 * The VisionForgeX SDK. Start it once, as early as you can (before the first screen):
 *
 *     await VisionForgeX.initialize('vfx_…your app key…');
 *
 * Then show ads by placement name, as set on apps.visionforgex.com. Everything else (what each placement requests, how often,
 * when it may show, floors, consent, experiments) is decided by the platform.
 */
export const VisionForgeX = {
  /** This package's version. */
  version: '1.3.0',

  /** Starts the SDK; resolves when it is ready or has found out why it is not. Calling it again does nothing new. */
  initialize(appKey: string, options: VfxOptions = {}): Promise<VfxStatus> {
    eventEmitter(); // listen from the start
    return nativeModule().initialize(appKey, { ...options });
  },

  /** True once the SDK has settings that allow ads and consent allows requests. */
  isReady: (): Promise<boolean> => nativeModule().isReady(),

  interstitial: (placement: string) => new VfxFullScreen(placement, 'interstitial'),
  rewarded: (placement: string) => new VfxFullScreen(placement, 'rewarded'),
  rewardedInterstitial: (placement: string) => new VfxFullScreen(placement, 'rewarded_interstitial'),
  /** Shown by itself on return to the app when the platform turns that on; or call show(). */
  appOpen: (placement: string) => new VfxFullScreen(placement, 'app_open'),

  /** Loads every placement that preloads (only needed with `autoPreload: false`). */
  preloadAll: (): Promise<void> => nativeModule().preloadAll(),

  /**
   * A key-value of the app's own added to every request (e.g. "level" → "12"), for targeting and reports in Ad Manager.
   * Keys: lowercase letters, digits and _, at most 20; "vfx_" is ours. Null removes it.
   */
  setKeyValue: (key: string, value: string | null): Promise<void> => nativeModule().setKeyValue(key, value),

  /**
   * Rewarded ad verification: the app's own ID for the player (and, optionally, its own data, up to 256 characters),
   * which Google sends back with every verified reward so the game's server knows whom to reward. Used only when
   * VisionForgeX has rewarded ad verification on for the app; call it at sign-in, and with null at sign-out. Never an
   * email address or anything personal: an ID of your own.
   */
  setRewardUser: (userId: string | null, customData?: string | null): Promise<void> =>
    nativeModule().setRewardUser(userId, customData ?? null),

  /**
   * Lifetime value: where this install came from, when the app knows it (e.g. 'meta' and the campaign's name, from its
   * AppsFlyer or Adjust attribution). Kept on the device; sent only when VisionForgeX has lifetime value on for the app.
   * On Android, without it, Google Play's install referrer is used when the app has Google's Install Referrer library.
   * Null removes it.
   */
  setTrafficSource: (source: string | null, campaign?: string | null): Promise<void> =>
    nativeModule().setTrafficSource(source, campaign ?? null),

  /** Whether the app must offer a "Privacy options" button (users in the EEA, UK, Switzerland, some US states). */
  isPrivacyOptionsRequired: (): Promise<boolean> => nativeModule().isPrivacyOptionsRequired(),

  /** Opens Google's privacy options form. Resolves with an error message, or null. */
  showPrivacyOptions: (): Promise<string | null> => nativeModule().showPrivacyOptions(),

  /** Mutes video ads (the app's own sound setting). */
  setMuted: (muted: boolean): Promise<void> => nativeModule().setMuted(muted),

  /** Google's ad inspector, for checking a live build. */
  openAdInspector: (): Promise<void> => nativeModule().openAdInspector(),

  /** Where the settings came from: "platform", "cache", "testing", or "none". */
  settingsSource: (): Promise<string> => nativeModule().settingsSource(),

  /** Sends the events waiting now (they are sent by themselves too). */
  flush: (): Promise<void> => nativeModule().flush(),

  // ---- the ad-free pass (native SDKs 1.4.0): VisionForgeX decides the offer; the app sells it and grants it ----

  /** True while the user has an ad-free pass: the formats VisionForgeX chose stop (rewarded never). */
  isAdFree: (): Promise<boolean> => nativeModule().isAdFree(),
  /** When the pass ends (ms since 1970); 0 when there is none. */
  adFreeUntil: (): Promise<number> => nativeModule().adFreeUntil(),
  /** Starts the pass, or makes it longer, once the app's purchase of it succeeded: its hours, 0 = for good. */
  grantAdFree: (hours: number): Promise<void> => nativeModule().grantAdFree(Math.max(0, Math.floor(hours))),
  /** Ends the pass now (a refunded purchase, for example). */
  clearAdFree: (): Promise<void> => nativeModule().clearAdFree(),
  /** True when VisionForgeX offers a pass in this app now and the user has none. */
  hasPassOffer: (): Promise<boolean> => nativeModule().hasPassOffer(),
  /** Shows the offer now, from the app's own "Remove ads" button. False when there is nothing to offer. */
  showPassOffer: (): Promise<boolean> => nativeModule().showPassOffer(),
  /** The pass's news: a purchase request, or the pass changing. Returns a subscription: call `.remove()` to stop. */
  onPass(f: (e: VfxPassEvent) => void): Subscription {
    return onNative((p) => {
      if (p.kind === 'pass') f({ kind: p.event === 'purchase' ? 'purchase' : 'changed', productId: String(p.productId ?? ''), hours: Number(p.hours ?? 0), active: p.active === true, untilMs: Number(p.untilMs ?? 0) });
    });
  },

  /** Every ad event as it happens. Returns a subscription: call `.remove()` to stop. */
  onEvent(f: (e: VfxEvent) => void): Subscription {
    return onNative((p) => {
      if (p.kind === 'event') f({ type: String(p.type), placement: String(p.placement), format: (p.format as VfxEvent['format']) ?? '', details: (p.details as Record<string, unknown>) ?? {}, time: Number(p.time ?? 0) });
    });
  },

  /** What each impression earned, for the app's own analytics. Returns a subscription: call `.remove()` to stop. */
  onRevenue(f: (r: VfxRevenue) => void): Subscription {
    return onNative((p) => {
      if (p.kind === 'revenue') {
        f({ placement: String(p.placement), format: (p.format as VfxRevenue['format']) ?? '', valueMicros: Number(p.valueMicros ?? 0), currency: String(p.currency ?? ''), precision: String(p.precision ?? ''), source: p.source == null ? undefined : String(p.source) });
      }
    });
  },
};
