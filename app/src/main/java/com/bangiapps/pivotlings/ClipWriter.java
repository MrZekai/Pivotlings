package com.bangiapps.pivotlings;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.opengl.EGL14;
import android.opengl.EGLConfig;
import android.opengl.EGLContext;
import android.opengl.EGLDisplay;
import android.opengl.EGLExt;
import android.opengl.EGLSurface;
import android.opengl.GLES20;
import android.opengl.GLUtils;
import android.os.SystemClock;
import android.view.Surface;

import java.io.File;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;

/** Off-screen H.264 export. All methods run on the same worker with its own EGL context. */
final class ClipWriter implements AutoCloseable {
    static final int WIDTH=720, HEIGHT=1280, FPS=20, FRAMES=7*FPS;
    private static final long END_US=7_000_000L;
    private MediaCodec encoder;
    private Surface input;
    private MediaMuxer mux;
    private MediaExtractor music;
    private EGLDisplay display=EGL14.EGL_NO_DISPLAY;
    private EGLContext context=EGL14.EGL_NO_CONTEXT;
    private EGLSurface surface=EGL14.EGL_NO_SURFACE;
    private boolean encoding, muxing;
    private int videoTrack=-1, audioTrack=-1, written, program,texture;
    private final MediaCodec.BufferInfo packet=new MediaCodec.BufferInfo(),sound=new MediaCodec.BufferInfo();
    private final ByteBuffer audio=ByteBuffer.allocateDirect(32768);
    // The Bitmap's top row must appear at the top of the encoded picture.
    private final FloatBuffer vertices=ByteBuffer.allocateDirect(64).order(ByteOrder.nativeOrder()).asFloatBuffer();

    void open(AssetManager assets, File destination, boolean withMusic) throws IOException {
        MediaFormat fmt=MediaFormat.createVideoFormat("video/avc",WIDTH,HEIGHT);
        fmt.setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
        fmt.setInteger(MediaFormat.KEY_BIT_RATE,4_800_000);
        fmt.setInteger(MediaFormat.KEY_FRAME_RATE,FPS);
        fmt.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL,1);
        encoder=MediaCodec.createEncoderByType("video/avc");
        encoder.configure(fmt,null,null,MediaCodec.CONFIGURE_FLAG_ENCODE);
        input=encoder.createInputSurface();
        encoder.start();
        encoding=true;
        mux=new MediaMuxer(destination.getAbsolutePath(),MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
        if(withMusic){
            music=new MediaExtractor();
            try(AssetFileDescriptor fd=assets.openFd("encore.m4a")){
                music.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getLength());
            }
            music.selectTrack(0);
            audioTrack=mux.addTrack(music.getTrackFormat(0));
        }
        initGraphics();
    }

    private static void check(boolean ok){
        if(!ok)throw new IllegalStateException("Video surface unavailable");
    }
    private static int shader(int type,String source){
        int shader=GLES20.glCreateShader(type);
        GLES20.glShaderSource(shader,source);
        GLES20.glCompileShader(shader);
        int[] status=new int[1];
        GLES20.glGetShaderiv(shader,GLES20.GL_COMPILE_STATUS,status,0);
        check(status[0]==1);
        return shader;
    }
    private void initGraphics(){
        display=EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY);
        int[] version=new int[2],count=new int[1];
        check(display!=EGL14.EGL_NO_DISPLAY && EGL14.eglInitialize(display,version,0,version,1));
        int[] attrs={EGL14.EGL_RED_SIZE,8,EGL14.EGL_GREEN_SIZE,8,EGL14.EGL_BLUE_SIZE,8,
                EGL14.EGL_RENDERABLE_TYPE,EGL14.EGL_OPENGL_ES2_BIT,EGL14.EGL_SURFACE_TYPE,
                EGL14.EGL_WINDOW_BIT,0x3142,1,EGL14.EGL_NONE}; // EGL_RECORDABLE_ANDROID
        EGLConfig[] config=new EGLConfig[1];
        check(EGL14.eglChooseConfig(display,attrs,0,config,0,1,count,0) && count[0]>0);
        context=EGL14.eglCreateContext(display,config[0],EGL14.EGL_NO_CONTEXT,
                new int[]{EGL14.EGL_CONTEXT_CLIENT_VERSION,2,EGL14.EGL_NONE},0);
        surface=EGL14.eglCreateWindowSurface(display,config[0],input,new int[]{EGL14.EGL_NONE},0);
        check(context!=EGL14.EGL_NO_CONTEXT && surface!=EGL14.EGL_NO_SURFACE &&
                EGL14.eglMakeCurrent(display,surface,surface,context));
        int vs=shader(GLES20.GL_VERTEX_SHADER,"attribute vec4 a; varying vec2 uv; void main(){gl_Position=vec4(a.xy,0.,1.);uv=a.zw;}");
        int fs=shader(GLES20.GL_FRAGMENT_SHADER,"precision mediump float; varying vec2 uv; uniform sampler2D tex;void main(){gl_FragColor=texture2D(tex,uv);}");
        program=GLES20.glCreateProgram();
        GLES20.glAttachShader(program,vs);GLES20.glAttachShader(program,fs);
        GLES20.glBindAttribLocation(program,0,"a");
        GLES20.glLinkProgram(program);
        GLES20.glGetProgramiv(program,GLES20.GL_LINK_STATUS,count,0);
        check(count[0]==1);
        GLES20.glDeleteShader(vs);GLES20.glDeleteShader(fs);
        GLES20.glUseProgram(program);
        vertices.put(new float[]{-1,-1,0,1, 1,-1,1,1, -1,1,0,0, 1,1,1,0}).position(0);
        GLES20.glEnableVertexAttribArray(0);
        GLES20.glVertexAttribPointer(0,4,GLES20.GL_FLOAT,false,0,vertices);
        int[] names=new int[1];GLES20.glGenTextures(1,names,0);texture=names[0];
        GLES20.glBindTexture(GLES20.GL_TEXTURE_2D,texture);
        for(int k:new int[]{GLES20.GL_TEXTURE_MIN_FILTER,GLES20.GL_TEXTURE_MAG_FILTER})
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D,k,GLES20.GL_LINEAR);
        for(int k:new int[]{GLES20.GL_TEXTURE_WRAP_S,GLES20.GL_TEXTURE_WRAP_T})
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D,k,GLES20.GL_CLAMP_TO_EDGE);
        GLES20.glViewport(0,0,WIDTH,HEIGHT);
        check(GLES20.glGetError()==GLES20.GL_NO_ERROR);
    }
    void frame(Bitmap pixels,int i){
        drain(false);
        if(i==0)GLUtils.texImage2D(GLES20.GL_TEXTURE_2D,0,pixels,0);
        else GLUtils.texSubImage2D(GLES20.GL_TEXTURE_2D,0,0,0,pixels);
        GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP,0,4);
        check(GLES20.glGetError()==GLES20.GL_NO_ERROR);
        check(EGLExt.eglPresentationTimeANDROID(display,surface,1_000_000_000L*i/FPS));
        check(EGL14.eglSwapBuffers(display,surface));
    }
    private void audioUntil(long limit){
        if(music==null)return;
        while(music.getSampleTrackIndex()>=0 && music.getSampleTime()<limit){
            long time=music.getSampleTime();
            if(time>=0){
                audio.clear();
                int len=music.readSampleData(audio,0);
                if(len<0)break;
                sound.set(0,len,time,MediaCodec.BUFFER_FLAG_KEY_FRAME);
                mux.writeSampleData(audioTrack,audio,sound);
            }
            if(!music.advance())break;
        }
    }
    private void drain(boolean end){
        long until=SystemClock.elapsedRealtime()+6000;
        while(true){
            if(SystemClock.elapsedRealtime()>until)throw new IllegalStateException("Codec timeout");
            int index=encoder.dequeueOutputBuffer(packet,end?10000:0);
            if(index==MediaCodec.INFO_TRY_AGAIN_LATER){
                if(!end)return;
            }else if(index==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){
                check(!muxing);
                videoTrack=mux.addTrack(encoder.getOutputFormat());
                mux.start();muxing=true;
            }else if(index>=0){
                boolean eos=(packet.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0;
                try{
                    if(packet.size>0 && (packet.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0){
                        check(muxing);
                        packet.presentationTimeUs=1_000_000L*written/FPS;
                        audioUntil(packet.presentationTimeUs);
                        mux.writeSampleData(videoTrack,encoder.getOutputBuffer(index),packet);
                        written++;
                    }
                }finally{encoder.releaseOutputBuffer(index,false);}
                if(eos)return;
            }
        }
    }
    void finish(){
        encoder.signalEndOfInputStream();
        drain(true);check(written==FRAMES);
        audioUntil(END_US);
        mux.stop();muxing=false;
    }
    @Override public void close(){
        if(display!=EGL14.EGL_NO_DISPLAY){
            EGL14.eglMakeCurrent(display,EGL14.EGL_NO_SURFACE,EGL14.EGL_NO_SURFACE,EGL14.EGL_NO_CONTEXT);
            if(surface!=EGL14.EGL_NO_SURFACE)EGL14.eglDestroySurface(display,surface);
            if(context!=EGL14.EGL_NO_CONTEXT)EGL14.eglDestroyContext(display,context);
            EGL14.eglReleaseThread();EGL14.eglTerminate(display);
        }
        if(input!=null)input.release();
        if(encoder!=null){
            try{if(encoding)encoder.stop();}catch(RuntimeException ignored){}
            encoder.release();
        }
        if(music!=null)music.release();
        if(mux!=null){
            try{if(muxing)mux.stop();}catch(RuntimeException ignored){}
            try{mux.release();}catch(RuntimeException ignored){}
        }
    }
}
