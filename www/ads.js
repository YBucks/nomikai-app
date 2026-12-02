/* 広告の窓口。ブラウザではダミー、アプリ(Capacitor)ではAdMobを使う。
   本番公開前に、下の USE_TEST_ADS を false にして REAL_IDS を自分のIDに置き換えること。 */
(function(){
  var USE_TEST_ADS = true;

  // Google公式のテスト用ID(誰が使っても安全。収益は発生しない)
  var TEST_IDS = {
    ios:     { banner: 'ca-app-pub-3940256099942544/2934735716', rewarded: 'ca-app-pub-3940256099942544/1712485313' },
    android: { banner: 'ca-app-pub-3940256099942544/6300978111', rewarded: 'ca-app-pub-3940256099942544/5224354917' }
  };
  // AdMobで作成した自分の広告ユニットID(アプリID ca-app-pub-xxx~yyy は ios/Info.plist と AndroidManifest 側に入れる)
  var REAL_IDS = {
    ios:     { banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY', rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY' },
    android: { banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY', rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY' }
  };

  var cap = window.Capacitor;
  var isNative = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  var platform = isNative ? cap.getPlatform() : 'web';
  var AdMob = isNative && cap.Plugins ? cap.Plugins.AdMob : null;
  var ids = (USE_TEST_ADS ? TEST_IDS : REAL_IDS)[platform] || TEST_IDS.ios;

  var ready = false, bannerShown = false, rewardedFlag = false;

  function init(){
    if(!AdMob) return Promise.resolve(false);
    if(ready) return Promise.resolve(true);
    var p = Promise.resolve();
    // iOSのトラッキング許可ダイアログ(App Store審査で必要になることが多い)
    if(platform === 'ios' && AdMob.requestTrackingAuthorization){
      p = AdMob.requestTrackingAuthorization().catch(function(){});
    }
    return p.then(function(){
      return AdMob.initialize({ initializeForTesting: USE_TEST_ADS });
    }).then(function(){
      AdMob.addListener('onRewardedVideoAdReward', function(){ rewardedFlag = true; });
      ready = true;
      return true;
    }).catch(function(e){ console.warn('AdMob init failed', e); return false; });
  }

  function showBanner(){
    if(!AdMob) return Promise.resolve();
    return init().then(function(ok){
      if(!ok || bannerShown) return;
      return AdMob.showBanner({
        adId: ids.banner,
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 0,
        isTesting: USE_TEST_ADS
      }).then(function(){ bannerShown = true; }).catch(function(e){ console.warn('banner failed', e); });
    });
  }

  function hideBanner(){
    if(!AdMob || !bannerShown) return Promise.resolve();
    return AdMob.removeBanner().then(function(){ bannerShown = false; }).catch(function(){ bannerShown = false; });
  }

  // 広告を最後まで見て報酬イベントが来たときだけ true を返す。途中で閉じたら false。
  function showRewarded(){
    if(!AdMob) return Promise.resolve(false);
    return init().then(function(ok){
      if(!ok) throw new Error('AdMob not ready');
      rewardedFlag = false;
      return AdMob.prepareRewardVideoAd({ adId: ids.rewarded, isTesting: USE_TEST_ADS });
    }).then(function(){
      return AdMob.showRewardVideoAd();
    }).then(function(result){
      return rewardedFlag || !!(result && (result.amount !== undefined || result.type !== undefined));
    });
  }

  window.AdService = {
    isNative: isNative,
    platform: platform,
    init: init,
    showBanner: showBanner,
    hideBanner: hideBanner,
    showRewarded: showRewarded
  };
})();
