/**
 * Auto Rush — Google AdMob Bridge (Capacitor)
 * ---------------------------------------------------------
 * IMPORTANT BEFORE PUBLISHING TO GOOGLE PLAY:
 * 1. Create an AdMob account at https://admob.google.com
 * 2. Create 3 Ad Units in AdMob for Android:
 *      - Banner (optional)
 *      - Interstitial
 *      - Rewarded
 * 3. Replace the TEST IDs below with your real Ad Unit IDs.
 * 4. Also replace the AdMob App ID inside:
 *      android/app/src/main/AndroidManifest.xml
 * 5. Set USE_TEST_ADS = false ONLY right before building your
 *    final Play Store production .aab release.
 */
(function (global) {
  'use strict';

  const AD_CONFIG = {
    USE_TEST_ADS: true,

    // Official Google AdMob Android TEST Ad Unit IDs (safe for testing)
    TEST_IDS: {
      banner: 'ca-app-pub-3940256099942544/6300978111',
      interstitial: 'ca-app-pub-3940256099942544/1033173712',
      rewarded: 'ca-app-pub-3940256099942544/5224354917'
    },

    // TODO: Replace with your real AdMob Android Ad Unit IDs before launch
    PROD_IDS: {
      banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
      interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
      rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX'
    },

    // Show an interstitial ad only once every N game-over screens
    INTERSTITIAL_EVERY_N_GAMES: 3
  };

  function getUnitId(type) {
    return AD_CONFIG.USE_TEST_ADS ? AD_CONFIG.TEST_IDS[type] : AD_CONFIG.PROD_IDS[type];
  }

  function getAdMobPlugin() {
    try {
      const cap = global.Capacitor;
      if (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.AdMob) {
        return cap.Plugins.AdMob;
      }
    } catch (_) {}
    return null;
  }

  let initialized = false;
  let rewardedReady = false;
  let gamesSinceInterstitial = 0;

  async function init() {
    if (initialized) return;
    const AdMob = getAdMobPlugin();
    if (!AdMob) {
      initialized = true;
      return;
    }
    try {
      await AdMob.initialize({
        initializeForTesting: AD_CONFIG.USE_TEST_ADS
      });
      // Request GDPR / privacy consent form if applicable (safe no-op otherwise)
      if (AdMob.requestConsentInfo && AdMob.showConsentForm) {
        try {
          const info = await AdMob.requestConsentInfo();
          if (info && info.isConsentFormAvailable && info.status === 'REQUIRED') {
            await AdMob.showConsentForm();
          }
        } catch (_) {}
      }
      initialized = true;
      preloadInterstitial();
      preloadRewarded();
    } catch (err) {
      console.warn('[AutoRushAds] Init skipped:', err);
    }
  }

  async function preloadInterstitial() {
    const AdMob = getAdMobPlugin();
    if (!AdMob) return;
    try {
      await AdMob.prepareInterstitial({
        adId: getUnitId('interstitial'),
        isTesting: AD_CONFIG.USE_TEST_ADS
      });
    } catch (_) {}
  }

  async function preloadRewarded() {
    const AdMob = getAdMobPlugin();
    if (!AdMob) return false;
    try {
      await AdMob.prepareRewardVideoAd({
        adId: getUnitId('rewarded'),
        isTesting: AD_CONFIG.USE_TEST_ADS
      });
      rewardedReady = true;
      return true;
    } catch (_) {
      rewardedReady = false;
      return false;
    }
  }

  async function showBanner() {
    const AdMob = getAdMobPlugin();
    if (!AdMob) return;
    try {
      await AdMob.showBanner({
        adId: getUnitId('banner'),
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 0,
        isTesting: AD_CONFIG.USE_TEST_ADS
      });
    } catch (_) {}
  }

  async function hideBanner() {
    const AdMob = getAdMobPlugin();
    if (!AdMob) return;
    try {
      await AdMob.hideBanner();
    } catch (_) {}
  }

  async function maybeShowInterstitial() {
    gamesSinceInterstitial += 1;
    if (gamesSinceInterstitial < AD_CONFIG.INTERSTITIAL_EVERY_N_GAMES) {
      return false;
    }
    const AdMob = getAdMobPlugin();
    if (!AdMob) {
      gamesSinceInterstitial = 0;
      return false;
    }
    try {
      await AdMob.showInterstitial();
      gamesSinceInterstitial = 0;
      preloadInterstitial();
      return true;
    } catch (_) {
      preloadInterstitial();
      return false;
    }
  }

  /**
   * Shows a Rewarded Video Ad.
   * On native Android (Capacitor + AdMob): plays the real/test AdMob video ad
   * and resolves to { rewarded: true } ONLY when the user earns the reward.
   * On web preview: simulates a brief 1.8s ad modal callback so you can test the flow.
   */
  async function showRewarded(onDemoTick) {
    const AdMob = getAdMobPlugin();
    if (AdMob) {
      try {
        if (!rewardedReady) {
          const ok = await preloadRewarded();
          if (!ok) return { rewarded: false, native: true };
        }
        rewardedReady = false;
        const rewardItem = await AdMob.showRewardVideoAd();
        preloadRewarded();
        const earned = Boolean(rewardItem && (rewardItem.amount > 0 || rewardItem.type));
        return { rewarded: earned, native: true };
      } catch (err) {
        console.warn('[AutoRushAds] Rewarded failed:', err);
        preloadRewarded();
        return { rewarded: false, native: true };
      }
    }

    // Web preview fallback (simulated 1.8s demo reward)
    return new Promise((resolve) => {
      let left = 2;
      if (onDemoTick) onDemoTick(left);
      const timer = setInterval(() => {
        left -= 1;
        if (left <= 0) {
          clearInterval(timer);
          resolve({ rewarded: true, native: false });
        } else if (onDemoTick) {
          onDemoTick(left);
        }
      }, 900);
    });
  }

  global.AutoRushAds = {
    config: AD_CONFIG,
    init,
    showBanner,
    hideBanner,
    maybeShowInterstitial,
    showRewarded
  };
})(window);
