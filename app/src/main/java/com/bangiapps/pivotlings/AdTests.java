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
    private static final long INTER_GAP=90_000L, MAX_AGE=55*60_000L;
    private long lastShow,rewardAt,interAt;
    private boolean foreground;
    private int generation;

    AdTests(GameActivity h, FrameLayout f){
        host=h;slot=f;consent=UserMessagingPlatform.getConsentInformation(h);
    }
    private void event(String key,String value){if(!disposed)host.signal(key,value);}
    private boolean ok(){return enabled&&!disposed&&initialized&&consentOk&&consent.canRequestAds();}
    private AdRequest request(){return new AdRequest.Builder().build();}
    void action(String name,long queuedAt){
        if(disposed||name==null)return;
        if(name.matches("(reward|inter):[1-9][0-9]{0,8}")){
            final String[] args=name.split(":");
            show(args[0].equals("reward"),args[1],queuedAt);
            return;
        }
        switch(name){
            case "enable":
                if(enabled)return;
                enabled=true;
                final int token=++generation;
                event("ads","consent");
                // Restricted test profile. No age or personal identifier is read from the player.
                MobileAds.setRequestConfiguration(MobileAds.getRequestConfiguration().toBuilder()
                        .setAgeRestrictedTreatment(AgeRestrictedTreatment.CHILD)
                        .setPublisherPrivacyPersonalizationState(RequestConfiguration.PublisherPrivacyPersonalizationState.DISABLED)
                        .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G).build());
                consent.requestConsentInfoUpdate(host,new ConsentRequestParameters.Builder()
                        .setTagForUnderAgeOfConsent(true).build(),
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
        }
    }
    private void consentChanged(FormError error){
        if(disposed)return;
        event("privacy",consent.getPrivacyOptionsRequirementStatus()==ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED?"1":"0");
        if(error!=null)event("adError","ump:"+error.getErrorCode());
        consentOk=error==null&&consent.canRequestAds();
        if(!consentOk||!enabled){hide();reward=null;inter=null;event("rewardReady","0");event("interReady","0");event("ads",error==null?"off":"consent_error");return;}
        if(!started){
            started=true;
            MobileAds.initialize(host,status->host.runOnUiThread(()->{
                initialized=true;if(ok()){event("ads","ready");load();showBanner();}
            }));
        }else if(initialized){event("ads","ready");load();showBanner();}
    }
    private void discardExpired(){
        final long now=SystemClock.elapsedRealtime();
        if(reward!=null&&now-rewardAt>=MAX_AGE){reward=null;event("rewardReady","0");}
        if(inter!=null&&now-interAt>=MAX_AGE){inter=null;event("interReady","0");}
    }
    private void load(){
        if(!ok()||busy||!foreground)return;
        discardExpired();
        final int token=generation;
        if(!rl&&reward==null){
            rl=true;
            RewardedAd.load(host,DEMO+"5224354917",request(),new RewardedAdLoadCallback(){
                @Override public void onAdLoaded(RewardedAd a){
                    if(generation!=token)return;rl=false;if(ok()){reward=a;rewardAt=SystemClock.elapsedRealtime();event("rewardReady","1");}
                }
                @Override public void onAdFailedToLoad(LoadAdError e){if(generation==token){rl=false;event("rewardReady","err"+e.getCode());}}
            });
        }
        if(!il&&inter==null){
            il=true;
            InterstitialAd.load(host,DEMO+"1033173712",request(),new InterstitialAdLoadCallback(){
                @Override public void onAdLoaded(InterstitialAd a){
                    if(generation!=token)return;il=false;if(ok()){inter=a;interAt=SystemClock.elapsedRealtime();event("interReady","1");}
                }
                @Override public void onAdFailedToLoad(LoadAdError e){if(generation==token){il=false;event("interReady","err"+e.getCode());}}
            });
        }
    }
    private void show(boolean isReward,String id,long queuedAt){
        final String key=isReward?"rewardResult":"interResult";
        final long now=SystemClock.elapsedRealtime();
        discardExpired();
        final boolean tooSoon=lastShow!=0&&now-lastShow<INTER_GAP;
        if(!ok()||busy||!foreground||host.isFinishing()||host.isDestroyed()||now-queuedAt>1800
                ||(isReward?reward==null:inter==null||tooSoon)){
            event(key,id+":unavailable");load();return;
        }
        busy=true;
        class Presentation extends FullScreenContentCallback {
            private boolean closed,shown,earned;
            void grant(){if(!closed&&shown&&isReward)earned=true;}
            private void finish(boolean success){
                if(closed)return;
                closed=true;busy=false;
                if(shown)lastShow=SystemClock.elapsedRealtime();
                event(key,id+":"+(success&&shown?(isReward?(earned?"earned":"skipped"):"closed"):"failed"));
                load();
            }
            @Override public void onAdShowedFullScreenContent(){
                if(closed||shown)return;
                shown=true;lastShow=SystemClock.elapsedRealtime();
                event("adShown",id+":"+(isReward?"reward":"inter"));
            }
            @Override public void onAdDismissedFullScreenContent(){finish(true);}
            @Override public void onAdFailedToShowFullScreenContent(AdError e){
                event("adError","show:"+e.getCode());finish(false);
            }
        }
        Presentation cb=new Presentation();
        try {
            if(isReward){
                RewardedAd a=reward;reward=null;event("rewardReady","0");
                a.setFullScreenContentCallback(cb);a.show(host,item->cb.grant());
            }else{
                InterstitialAd a=inter;inter=null;event("interReady","0");
                a.setFullScreenContentCallback(cb);a.show(host);
            }
        }catch(RuntimeException e){cb.finish(false);}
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
    void pause(){foreground=false;if(banner!=null)banner.pause();}
    void resume(){foreground=true;if(banner!=null)banner.resume();load();}
    void destroy(){disposed=true;generation++;hide();inter=null;reward=null;}
}
