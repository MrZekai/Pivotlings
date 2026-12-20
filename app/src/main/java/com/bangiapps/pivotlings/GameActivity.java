package com.bangiapps.pivotlings;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.json.JSONObject;

/** Single-origin local game. No remote page can access the Android bridge. */
public final class GameActivity extends ComponentActivity {
    private static final String ORIGIN="https://appassets.androidplatform.net/";
    private static final int EXPORT=42;
    private LinearLayout shell;
    private FrameLayout banner;
    private WebView web;
    private AdTests ads;
    private Radio radio;
    private FlightShare flights;
    public static final class FlightFiles extends androidx.core.content.FileProvider {}
    private String pending;
    private boolean destroyed;
    private SharedPreferences prefs;
    private final Handler ui=new Handler(Looper.getMainLooper());

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        prefs=getSharedPreferences("pilot",MODE_PRIVATE);
        shell=new LinearLayout(this);
        shell.setOrientation(LinearLayout.VERTICAL);
        shell.setBackgroundColor(Color.rgb(133,223,236));
        web=new WebView(this);
        web.setBackgroundColor(Color.rgb(133,223,236));
        shell.addView(web,new LinearLayout.LayoutParams(-1,0,1));
        banner=new FrameLayout(this);
        banner.setVisibility(View.GONE);
        shell.addView(banner,new LinearLayout.LayoutParams(-1,-2));
        setContentView(shell);
        shell.setOnApplyWindowInsetsListener((v,i)->{
            int l=0,r=0,t=0,b=0;
            if(Build.VERSION.SDK_INT>=28 && i.getDisplayCutout()!=null){
                DisplayCutout c=i.getDisplayCutout();
                l=c.getSafeInsetLeft();r=c.getSafeInsetRight();t=c.getSafeInsetTop();b=c.getSafeInsetBottom();
            }
            if(Build.VERSION.SDK_INT>=29)b=Math.max(b,i.getMandatorySystemGestureInsets().bottom);
            v.setPadding(l,t,r,b);return i;
        });
        immersive();
        WebSettings options=web.getSettings();
        options.setJavaScriptEnabled(true);
        options.setDomStorageEnabled(true);
        options.setAllowFileAccess(false);
        options.setAllowContentAccess(false);
        options.setAllowFileAccessFromFileURLs(false);
        options.setAllowUniversalAccessFromFileURLs(false);
        options.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        options.setMediaPlaybackRequiresUserGesture(false);
        options.setSupportMultipleWindows(false);
        options.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        ads=new AdTests(this,banner);
        radio=new Radio(this);flights=new FlightShare(this);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest rq){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest rq){
                String u=rq.getUrl().toString();
                if(u.startsWith(ORIGIN)&&rq.getMethod().equals("GET")){
                    String f=u.substring(ORIGIN.length());
                    if(f.matches("[a-zA-Z0-9._/-]+")&&!f.contains("..")){
                        String mime=f.endsWith(".html")?"text/html":f.endsWith(".css")?"text/css":f.endsWith(".js")?"application/javascript":f.endsWith(".ttf")?"font/ttf":f.endsWith(".webp")?"image/webp":f.endsWith(".ogg")?"audio/ogg":"text/plain";
                        try { return new WebResourceResponse(mime,mime.startsWith("text")||mime.endsWith("javascript")?"UTF-8":null,getAssets().open(f)); }
                        catch(IOException ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail){
                prefs.edit().putString("lastError","renderer_restart").apply();
                shell.removeView(view);view.destroy();web=null;recreate();return true;
            }
        });
        web.addJavascriptInterface(new Bridge(),"Device");
        getOnBackPressedDispatcher().addCallback(this,new OnBackPressedCallback(true){
            @Override public void handleOnBackPressed(){back();}
        });
        web.loadUrl(ORIGIN+"index.html");
    }
    void immersive(){
        if(Build.VERSION.SDK_INT>=30){
            WindowInsetsController c=getWindow().getInsetsController();
            if(c!=null){ c.hide(WindowInsets.Type.systemBars());c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    void signal(String key,String data){
        ui.post(()->{if(!destroyed&&web!=null)web.evaluateJavascript("window.pivotNative&&window.pivotNative("+JSONObject.quote(key)+","+JSONObject.quote(data)+")",null);});
    }
    void back(){signal("back","");}
    @Override public void onWindowFocusChanged(boolean focused){super.onWindowFocusChanged(focused);if(focused)immersive();}
    @Override protected void onPause(){
        if(flights!=null)flights.visible(false);
        if(radio!=null)radio.visible(false);
        if(web!=null){web.evaluateJavascript("window.pivotNative&&window.pivotNative('background','')",null);web.onPause();}
        if(ads!=null)ads.pause();super.onPause();
    }
    @Override protected void onResume(){
        super.onResume();if(flights!=null)flights.visible(true);if(radio!=null)radio.visible(true);if(web!=null){web.onResume();signal("foreground","");}
        if(ads!=null)ads.resume();immersive();
    }
    @Override protected void onDestroy(){
        destroyed=true;if(flights!=null)flights.close();if(radio!=null)radio.close();ui.removeCallbacksAndMessages(null);if(ads!=null)ads.destroy();
        if(web!=null){shell.removeView(web);web.removeJavascriptInterface("Device");web.destroy();web=null;}
        super.onDestroy();
    }
    @Override public void onConfigurationChanged(Configuration c){
        super.onConfigurationChanged(c);immersive();signal("rotate",String.valueOf(c.orientation));
    }
    final class Bridge {
        @JavascriptInterface public void beginShare(int id,boolean video,boolean music,boolean save,String caption){
            flights.begin(id,video,music,save,caption);
        }
        @JavascriptInterface public void shareFrame(int id,int index,String jpg){flights.frame(id,index,jpg);}
        @JavascriptInterface public void cancelShare(int id){flights.cancel(id);}
        @JavascriptInterface public void track(int index,int volume){ui.post(()->{if(!destroyed&&radio!=null)radio.play(index,volume);});}
        @JavascriptInterface public String info(){
            try {
                JSONObject o=new JSONObject().put("model",Build.MANUFACTURER+" "+Build.MODEL)
                    .put("android",Build.VERSION.RELEASE).put("api",Build.VERSION.SDK_INT)
                    .put("screen",getResources().getDisplayMetrics().widthPixels+"x"+getResources().getDisplayMetrics().heightPixels)
                    .put("error",prefs.getString("lastError",""));
                if(Build.VERSION.SDK_INT>=26&&WebView.getCurrentWebViewPackage()!=null)o.put("webview",WebView.getCurrentWebViewPackage().versionName);
                prefs.edit().remove("lastError").apply();return o.toString();
            }catch(Exception e){return "{}";}
        }
        @JavascriptInterface public void showAd(String cmd){
            long queuedAt=SystemClock.elapsedRealtime();
            ui.post(()->{
                if(destroyed)return;
                try{ads.action(cmd,queuedAt);}
                catch(RuntimeException e){signal("adError","bridge");signal("ads","error");}
            });
        }
        @JavascriptInterface public void exit(){ui.post(()->moveTaskToBack(true));}
        @JavascriptInterface public void save(String value){if(value.length()<300000)prefs.edit().putString("checkpoint",value).apply();}
        @JavascriptInterface public String load(){return prefs.getString("checkpoint","");}
        @JavascriptInterface public void buzz(int ms){
            if(ms<1||ms>60)return;
            try{
                Vibrator v=(Vibrator)getSystemService(VIBRATOR_SERVICE);
                if(v!=null&&v.hasVibrator()){
                    if(Build.VERSION.SDK_INT>=26)v.vibrate(VibrationEffect.createOneShot(ms,VibrationEffect.DEFAULT_AMPLITUDE));else v.vibrate(ms);
                }
            }catch(Exception ignored){}
        }
        @JavascriptInterface public void copy(String data){
            if(data.length()>180000)return;
            ui.post(()->{
                try{
                    ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Pivotlings TestLab",data));
                    signal("copied","ok");
                }catch(Exception e){signal("copied","error");}
            });
        }
        @JavascriptInterface public void exportLog(String data){
            if(data.length()>3300000){signal("export","large");return;}
            ui.post(()->{
                if(pending!=null)return;
                pending=data;
                Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"Pivotlings-Lab-"+System.currentTimeMillis()+".json");
                try{startActivityForResult(i,EXPORT);}catch(Exception e){pending=null;signal("export","failed");}
            });
        }
    }
    @Override protected void onActivityResult(int request,int result,Intent i){
        super.onActivityResult(request,result,i);
        if(request==FlightShare.SAVE){flights.saveResult(result,i);return;}
        if(request!=EXPORT)return;
        final String report=pending;pending=null;
        if(result!=RESULT_OK||i==null||i.getData()==null||report==null){signal("export","cancel");return;}
        Uri dest=i.getData();
        new Thread(()->{
            try(OutputStream stream=getContentResolver().openOutputStream(dest,"wt")){
                if(stream==null)throw new IOException();
                stream.write(report.getBytes(StandardCharsets.UTF_8));stream.flush();
            }catch(Exception e){signal("export","failed");return;}
            signal("export","ok");
        },"lab-export").start();
    }
}
