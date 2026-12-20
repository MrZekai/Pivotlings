package com.bangiapps.pivotlings;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import java.io.*;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.atomic.AtomicBoolean;

/** Shares the game's own artwork only. No screen capture, microphone, account, or gallery read. */
final class FlightShare {
    private final GameActivity app;
    static final int SAVE=71;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final AtomicBoolean queued=new AtomicBoolean(false);
    private volatile boolean disposed,visible;
    private volatile int active;
    private int next;
    private File temporary,pendingSave;
    private ClipWriter clip;
    private boolean saving;
    private String caption;
    FlightShare(GameActivity activity){app=activity;}
    void visible(boolean yes){
        visible=yes;
        int id=active;
        if(!yes&&id>0){cancel(id);app.signal("shareEnd",id+":cancel");}
    }
    void close(){
        disposed=true;active=0;
        submit(this::discard);
        worker.shutdown();
    }
    private void submit(Runnable r){
        try{worker.execute(r);}catch(RejectedExecutionException ignored){}
    }
    private boolean ok(int id){return !disposed&&visible&&active==id&&id>0;}
    private void discard(){
        if(clip!=null){try{clip.close();}catch(RuntimeException ignored){}clip=null;}
        if(temporary!=null){temporary.delete();temporary=null;}
    }
    void cancel(int id){
        if(active!=id||id<1)return;
        active=0;
        submit(this::discard);
    }
    private void failed(int id){
        discard();
        if(ok(id)){active=0;app.signal("shareEnd",id+":failed");}
    }
    void begin(int id,boolean movie,boolean audio,boolean save,String text){
        if(disposed||id<1)return;
        if(!visible||active!=0){app.signal("shareEnd",id+":failed");return;}
        active=id;
        submit(()->{
            if(!ok(id))return;
            try{
                discard();
                File dir=new File(app.getCacheDir(),"flights");
                if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException();
                File[] old=dir.listFiles();
                if(old!=null)for(File f:old){
                    if(f.isFile()&&f.getName().startsWith("Pivotlings-")&&System.currentTimeMillis()-f.lastModified()>86400000L)f.delete();
                }
                temporary=File.createTempFile("Pivotlings-",movie?".mp4":".jpg",dir);
                saving=save;next=0;
                caption=text==null?"Pivotlings":text.substring(0,Math.min(text.length(),450));
                if(movie){clip=new ClipWriter();clip.open(app.getAssets(),temporary,audio);}
                if(ok(id))app.signal("shareNext",id+":0");
            }catch(Exception|OutOfMemoryError e){failed(id);}
        });
    }
    void frame(int id,int index,String encoded){
        if(!ok(id)||encoded==null||encoded.length()>2500000||!queued.compareAndSet(false,true))return;
        submit(()->{
            boolean more=false;
            try{
                if(!ok(id))return;
                if(temporary==null||index!=next)throw new IOException("Out of order");
                byte[] bytes=Base64.decode(encoded,Base64.NO_WRAP);
                BitmapFactory.Options opts=new BitmapFactory.Options();opts.inJustDecodeBounds=true;
                BitmapFactory.decodeByteArray(bytes,0,bytes.length,opts);
                boolean movie=clip!=null;
                if(!"image/jpeg".equals(opts.outMimeType)||opts.outWidth!=(movie?ClipWriter.WIDTH:1080)
                        ||opts.outHeight!=(movie?ClipWriter.HEIGHT:1920))throw new IOException("Frame dimensions");
                if(movie){
                    opts.inJustDecodeBounds=false;opts.inPreferredConfig=Bitmap.Config.ARGB_8888;
                    Bitmap frame=BitmapFactory.decodeByteArray(bytes,0,bytes.length,opts);
                    if(frame==null)throw new IOException("Decode");
                    try{clip.frame(frame,index);}finally{frame.recycle();}
                    more=++next<ClipWriter.FRAMES;
                    if(!more){clip.finish();clip.close();clip=null;}
                }else{
                    try(FileOutputStream stream=new FileOutputStream(temporary)){stream.write(bytes);}
                }
                if(!more){
                    File file=temporary;temporary=null;
                    boolean save=saving;String text=caption;
                    app.runOnUiThread(()->send(id,file,movie,save,text));
                }
            }catch(Exception|OutOfMemoryError e){more=false;failed(id);}
            finally{queued.set(false);}
            if(more&&ok(id))app.signal("shareNext",id+":"+next);
        });
    }
    private void send(int id,File file,boolean movie,boolean save,String text){
        if(!ok(id)||app.isFinishing()||app.isDestroyed()){file.delete();return;}
        active=0;
        String type=movie?"video/mp4":"image/jpeg";
        try{
            if(save){
                pendingSave=file;
                Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(type).putExtra(Intent.EXTRA_TITLE,file.getName());
                app.startActivityForResult(intent,SAVE);
            }else{
                Uri uri=FileProvider.getUriForFile(app,app.getPackageName()+".flights",file);
                Intent send=new Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM,uri)
                        .putExtra(Intent.EXTRA_TEXT,text).putExtra(Intent.EXTRA_TITLE,"Pivotlings")
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                send.setClipData(ClipData.newUri(app.getContentResolver(),"Pivotlings",uri));
                app.startActivity(Intent.createChooser(send,null));
            }
            app.signal("shareEnd",id+(save?":picker":":chooser"));
        }catch(RuntimeException e){pendingSave=null;file.delete();app.signal("shareEnd",id+":failed");}
    }
    void saveResult(int result, Intent data){
        File file=pendingSave;pendingSave=null;
        Uri uri=data==null?null:data.getData();
        if(result!=Activity.RESULT_OK||uri==null||file==null){
            if(file!=null)file.delete();
            app.signal("shareSaved","cancel");return;
        }
        submit(()->{
            try{
                try(FileInputStream in=new FileInputStream(file);OutputStream out=app.getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new IOException();
                    byte[] buffer=new byte[65536];int read;
                    while((read=in.read(buffer))>0)out.write(buffer,0,read);
                }
                app.signal("shareSaved","ok");
            }catch(Exception e){app.signal("shareSaved","failed");}
            finally{file.delete();}
        });
    }
}
