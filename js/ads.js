// Google AdMob の広告（アプリのときだけ動く。Web 版では何もしない）
// 本番の ID がまだ空の種類は、本番ビルドでも出さない。
const UNITS = {
  android: {
    // Google 公式のテスト用広告ユニット
    test: { banner: 'ca-app-pub-3940256099942544/9214589741', interstitial: 'ca-app-pub-3940256099942544/1033173712', rewarded: 'ca-app-pub-3940256099942544/5224354917' },
    production: { banner: 'ca-app-pub-6411535997477460/1028455560', interstitial: 'ca-app-pub-6411535997477460/4692368406', rewarded: 'ca-app-pub-6411535997477460/4500796715' },
  },
};
const RETRY_MS = 20000; // 読み込みに失敗したら、少し待って再挑戦する
const cap = globalThis.Capacitor, AdMob = cap?.isNativePlatform?.() ? cap.Plugins?.AdMob : null;
const testing = globalThis.AD_MODE !== 'production', ids = UNITS.android[testing ? 'test' : 'production'];

let ready = false, showing = false, privacy = false, onChange = () => {};
const waiters = {}, slots = {
  inter: { id: ids.interstitial, load: o => AdMob.prepareInterstitial(o), show: () => AdMob.showInterstitial() },
  reward: { id: ids.rewarded, load: o => AdMob.prepareRewardVideoAd(o), show: () => AdMob.showRewardVideoAd() },
};

function prepare(kind) {
  const s = slots[kind]; if (!ready || !s.id || s.loaded || s.pending) return;
  s.pending = true;
  s.load({ adId: s.id, isTesting: testing }).then(() => { s.loaded = true; }, () => { setTimeout(() => prepare(kind), RETRY_MS); }).finally(() => { s.pending = false; });
}
function finish(kind, result) {
  const w = waiters[kind]; if (!w) return; waiters[kind] = null;
  showing = false; prepare(kind); onChange(); w(result); setTimeout(drawBanner); // 次の画面が決まってからバナーを出す（一瞬だけ出るのを防ぐ）
}
// 全画面で1本出し、閉じられたら resolve する。読み込めていなければ、待たせずにすぐ false を返す
function open(kind) {
  const s = slots[kind]; if (!AdMob || !ready || showing || !s.loaded) return Promise.resolve(false);
  showing = true; s.loaded = false; drawBanner(); onChange();
  return new Promise(resolve => { waiters[kind] = resolve; s.show().catch(() => finish(kind, false)); });
}

// ---- バナー：画面の下中央。高さのぶんだけ、CSS の --banner-h で下をあける ----
let wanted = false, made = false, visible = false, height = 0;
const space = () => document.documentElement.style.setProperty('--banner-h', (visible ? height : 0) + 'px');
function drawBanner() {
  if (!AdMob || !ready || !ids.banner) return; const on = wanted && !showing; if (on === visible) return; visible = on; space();
  if (!on) { if (made) AdMob.hideBanner().catch(() => {}); return; }
  if (made) { AdMob.resumeBanner().catch(() => {}); return; }
  made = true; AdMob.showBanner({ adId: ids.banner, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: testing }).catch(() => { made = visible = false; space(); });
}

export const ads = {
  get available() { return !!AdMob; },
  get showing() { return showing; },
  get canReward() { return !!AdMob && ready && !showing && !!slots.reward.loaded; },
  get privacyNeeded() { return privacy; },
  banner(on) { wanted = on; drawBanner(); },
  interstitial: () => open('inter'),
  rewarded: () => open('reward'), // 最後まで見たときだけ true
  privacyOptions: () => AdMob?.showPrivacyOptionsForm().catch(() => {}),
  // changed: 広告が出た時と閉じた時に呼ばれる（音を止める・戻すため）
  async init(changed) {
    if (!AdMob) return; onChange = changed;
    let earned = false;
    const l = (name, fn) => AdMob.addListener(name, fn);
    l('bannerAdSizeChanged', i => { height = i?.height || 0; space(); }); l('bannerAdFailedToLoad', () => { height = 0; space(); });
    l('interstitialAdDismissed', () => finish('inter', true)); l('interstitialAdFailedToShow', () => finish('inter', false));
    l('onRewardedVideoAdShowed', () => { earned = false; }); l('onRewardedVideoAdReward', () => { earned = true; });
    l('onRewardedVideoAdDismissed', () => finish('reward', earned)); l('onRewardedVideoAdFailedToShow', () => finish('reward', false));
    try { await AdMob.initialize({ initializeForTesting: testing }); } catch { return; }
    // 欧州などで必要な同意確認。確認そのものが失敗した時は、同意のいらない地域とみなして続ける
    try {
      let c = await AdMob.requestConsentInfo(); if (c.status === 'REQUIRED' && c.isConsentFormAvailable) c = await AdMob.showConsentForm();
      ready = c.canRequestAds !== false; privacy = c.privacyOptionsRequirementStatus === 'REQUIRED';
    } catch { ready = true; }
    prepare('inter'); prepare('reward'); drawBanner(); onChange();
  },
};
