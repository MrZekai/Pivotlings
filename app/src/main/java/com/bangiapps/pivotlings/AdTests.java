package com.bangiapps.pivotlings;

import android.os.SystemClock;
import android.view.*;
import android.widget.FrameLayout;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.interstitial.*;
import com.google.android.gms.ads.rewarded.*;
import com.google.android.ump.*;

/** QA-only ad integration. All IDs, including the manifest's app ID, are Google's demo values. */
final class AdTests {
    private static final String DEMO="ca-app-pub-3940256099942544/";
    private final GameActivity host;
    private final FrameLayout slot;
    private final ConsentInformation consent;
    private boolean enabled,started,initialized,album,busy,disposed,rl,il,consentOk;
    private RewardedAd reward;
    private InterstitialAd inter;
    private AdView banner;
    private long lastShow=0;
    private int generation;

    AdTests(GameActivity h, FrameLayout f){
        host=h;slot=f;consent=UserMessagingPlatform.getConsentInformation(h);
    }
    private void event(String key,String value){if(!disposed)host.signal(key,value);}
    private boolean ok(){return enabled&&!disposed&&initialized&&consentOk&&consent.canRequestAds();}
    private AdRequest request(){return new AdRequest.Builder().build();}
    void action(String name){
        if(disposed)return;
        switch(name){
            case "enable":
                if(enabled)return;
                enabled=true;
                final int token=++generation;
                event("ads","consent");
                consent.requestConsentInfoUpdate(host,new ConsentRequestParameters.Builder().build(),
                  ()->{ if(token==generation&&enabled)UserMessagingPlatform.loadAndShowConsentFormIfRequired(host,
                        err->{if(token==generation)consentChanged(err);});},
                  err->{if(token==generation)consentChanged(err);});
                break;
            case "disable":enabled=false;++generation;consentOk=false;hide();reward=null;inter=null;rl=il=false;event("ads","off");break;
            case "privacy":
                if(consent.getPrivacyOptionsRequirementStatus()==ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED)
                    UserMessagingPlatform.showPrivacyOptionsForm(host,this::consentChanged);
                break;
            case "album":album=true;showBanner();break;
            case "hide":hide();break;
            case "load":load();break;
            case "reward":show(true);break;
            case "inter":show(false);break;
        }
    }
    private void consentChanged(FormError error){
        if(disposed)return;
        event("privacy",consent.getPrivacyOptionsRequirementStatus()==ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED?"1":"0");
        consentOk=error==null&&consent.canRequestAds();
        if(!consentOk||!enabled){hide();reward=null;inter=null;event("ads",error==null?"off":"consent_error");return;}
        if(!started){
            started=true;
            MobileAds.initialize(host,status->host.runOnUiThread(()->{
                initialized=true;if(ok()){event("ads","ready");load();showBanner();}
            }));
        }else if(initialized){event("ads","ready");load();showBanner();}
    }
    private void load(){
        if(!ok()||busy)return;
        final int token=generation;
        if(!rl&&reward==null){
            rl=true;
            RewardedAd.load(host,DEMO+"5224354917",request(),new RewardedAdLoadCallback(){
                @Override public void onAdLoaded(RewardedAd a){
                    if(generation!=token)return;rl=false;if(ok()){reward=a;event("rewardReady","1");}
                }
                @Override public void onAdFailedToLoad(LoadAdError e){if(generation==token){rl=false;event("rewardReady","err"+e.getCode());}}
            });
        }
        if(!il&&inter==null){
            il=true;
            InterstitialAd.load(host,DEMO+"1033173712",request(),new InterstitialAdLoadCallback(){
                @Override public void onAdLoaded(InterstitialAd a){
                    if(generation!=token)return;il=false;if(ok()){inter=a;event("interReady","1");}
                }
                @Override public void onAdFailedToLoad(LoadAdError e){if(generation==token){il=false;event("interReady","err"+e.getCode());}}
            });
        }
    }
    private void show(boolean isReward){
        String key=isReward?"rewardResult":"interResult";
        if(!ok()||busy||(isReward?reward==null:inter==null||SystemClock.elapsedRealtime()-lastShow<180000)){
            event(key,"unavailable");load();return;
        }
        busy=true;
        boolean[] earned={false};
        FullScreenContentCallback cb=new FullScreenContentCallback(){
            boolean closed;
            private void finish(boolean success){
                if(closed)return;closed=true;busy=false;
                event(key,success?(isReward?(earned[0]?"earned":"skipped"):"closed"):"failed");
                load();
            }
            @Override public void onAdShowedFullScreenContent(){lastShow=SystemClock.elapsedRealtime();event("adShown",isReward?"reward":"inter");}
            @Override public void onAdDismissedFullScreenContent(){finish(true);}
            @Override public void onAdFailedToShowFullScreenContent(AdError e){finish(false);}
        };
        try {
            if(isReward){
                RewardedAd a=reward;reward=null;event("rewardReady","0");
                a.setFullScreenContentCallback(cb);a.show(host,item->earned[0]=true);
            }else{
                InterstitialAd a=inter;inter=null;event("interReady","0");
                a.setFullScreenContentCallback(cb);a.show(host);
            }
        }catch(RuntimeException e){busy=false;event(key,"failed");}
    }
    private void showBanner(){
        if(!ok()||banner!=null||!album)return;
        float density=host.getResources().getDisplayMetrics().density;
        if(host.getResources().getDisplayMetrics().widthPixels/density<320||host.getResources().getDisplayMetrics().heightPixels/density<525)return;
        final AdView b=new AdView(host);banner=b;
        b.setAdSize(AdSize.BANNER);b.setAdUnitId(DEMO+"6300978111");
        slot.addView(b,new FrameLayout.LayoutParams(-2,-2,Gravity.CENTER));
        b.setAdListener(new AdListener(){
            @Override public void onAdLoaded(){if(b==banner&&album&&ok()){slot.setVisibility(View.VISIBLE);event("banner","loaded");}}
            @Override public void onAdFailedToLoad(LoadAdError e){if(b==banner){slot.setVisibility(View.GONE);event("banner","err"+e.getCode());}}
        });
        b.loadAd(request());
    }
    private void hide(){album=false;slot.setVisibility(View.GONE);if(banner!=null){slot.removeView(banner);banner.destroy();banner=null;}}
    void pause(){if(banner!=null)banner.pause();}
    void resume(){if(banner!=null)banner.resume();}
    void destroy(){disposed=true;generation++;hide();inter=null;reward=null;}
}
