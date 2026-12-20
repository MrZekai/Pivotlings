package com.bangiapps.pivotlings;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import java.io.IOException;
import java.util.Locale;

/** One asynchronous streaming decoder. The musical score never occupies the JavaScript heap. */
final class Radio {
    private final GameActivity app;
    private final AudioManager audio;
    private MediaPlayer player;
    private int index;
    private boolean ready, visible, requested, focus;
    private float level;
    private final AudioManager.OnAudioFocusChangeListener listener=state-> {
        focus=state==AudioManager.AUDIOFOCUS_GAIN;
        if(state==AudioManager.AUDIOFOCUS_LOSS)requested=false;
        sync();
    };

    Radio(GameActivity a) {
        app=a;
        audio=(AudioManager)a.getSystemService(Context.AUDIO_SERVICE);
    }

    private void sync(){
        if(player==null||!ready)return;
        try{
            player.setVolume(level,level);
            if(visible&&focus&&requested) {
                if(!player.isPlaying())player.start();
            }else if(player.isPlaying())player.pause();
        }catch(IllegalStateException error){fail();}
    }
    void visible(boolean shown){
        visible=shown;
        if(!shown)play(0,0);
    }
    void release(){
        if(player!=null){player.release();player=null;}
        index=0;ready=false;
    }
    private void fail(){
        int track=index;
        release();play(0,0);
        app.signal("musicError",String.valueOf(track));
    }
    void play(int n,int volume){
        if(!visible||n<1||n>13||volume<1){
            requested=false;sync();
            if(index==13)release();
            if(audio!=null)audio.abandonAudioFocus(listener);
            focus=false;return;
        }
        level=Math.min(100,volume)/100f;
        if(!requested)focus=audio!=null&&audio.requestAudioFocus(listener,AudioManager.STREAM_MUSIC,
                AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        requested=true;
        if(index==n&&player!=null){sync();return;}
        release();index=n;
        try(AssetFileDescriptor fd=app.getAssets().openFd(n==13?"encore.m4a":String.format(Locale.US,"radio/%02d.ogg",n))){
            MediaPlayer next=new MediaPlayer();
            player=next;
            next.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            next.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getLength());
            next.setLooping(n!=13);
            if(n==13)next.setOnCompletionListener(p->{if(player==p)play(0,0);});
            next.setOnPreparedListener(p->{if(p==player){ready=true;sync();app.signal("musicReady",String.valueOf(n));}});
            next.setOnErrorListener((p,what,extra)->{if(p==player)fail();return true;});
            next.prepareAsync();
        }catch(IOException|RuntimeException error){fail();}
    }
    void close(){visible(false);release();}
}
