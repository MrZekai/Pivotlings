"""Pivotlings original score. Run locally with Python 3, NumPy, SciPy and FFmpeg.
Each cue has a through-composed hook, its own harmony, instrumentation and form.
All the instruments and the short stereo hall are synthesized here. No sample files.
"""
from pathlib import Path
import math, subprocess, sys
from functools import lru_cache
import numpy as np
from scipy import signal

OUT=Path(__file__).resolve().parents[1]/'app/src/main/assets/radio'
OUT.mkdir(exist_ok=True,parents=True)
SR=44100
TAU=math.tau
# Name, bpm, tonic, scale, groove, lead, response, chord roots, hook / reply.
# Digits index the current mode. Upper octaves use A–G. Dashes sustain the previous note.
cues=[
 ('Stampede in Slippers',112,60,'maj','skip','marimba','flute','04153410','2.452.10 1.24--.. 5.42.40. 321.1--- 0.245.46 5.42.1.. 3.2.10.1 2---0...'),
 ('Whisker Gust',130,62,'mix','swing','reed','bell','06340436','4.4.561. 3-210.1. 2.45--.4 60.1-... 4.4.6A.5 31.210.. 3.54.2.1 0--...1.'),
 ('Paper Moon',96,57,'dor','lilt','keys','flute','03561430','0--2.4 5-43-2 1..235 4--1.. 54.2-0 6--5-3 4.213. 0---..'),
 ('Left Sock Waltz',122,65,'maj','waltz','flute','pluck','05231430','2.54-2 1.0.1. 4.6.A- 5--3-1 0.1.24 5.43-. 1.32.1 0--...'),
 ('Clockwork Bees',108,59,'min','funk','pluck','keys','05632046','02.4..2. 6.54-1.. 0..21.3. 4-6.5.4. 2.0..46A B.6.4... 3.1..232 0--.4...'),
 ('Brass Breakfast',138,60,'mix','swing','brass','reed','03643064','0.234.4. 6.56---4 2...123. 4-.1.2.. 6.6A.654 3.214... 6.45.12. 0--.0...'),
 ('Comet Tail',94,62,'dor','drift','bell','keys','03654230','4---.321 0--...12 3.54.10. 1---.2.3 4..6A--- 5.3..210 4-2.31.. 2---0..1'),
 ('The Lost Echo',118,60,'min','lilt','reed','strings','05160453','0.03.4 5--4-2 1.46.A 6..54. 3.3.21 0-23-4 5-413. 0---.4'),
 ('Night Train to Vega',126,64,'dor','rail','keys','marimba','03510643','0.1.20.4 5.2..1.0 0.1.20.5 6-4-..54 3.3.4.10 1-..1.24 5.46.21. 0-4-2...'),
 ('Cloud Carnival',128,60,'maj','samba','steel','flute','04153214','0..42.12 5.4..21. 3..54.32 4-1..2.. 54.6A.6. 2.4.51.. 3.2.4.10 2--..1.4'),
 ('Wrong Way March',116,62,'min','march','brass','pluck','06430450','024.0.4. 6..54..2 3.2.0.1. 4---4.6. 5.42-12. 30.1.0.. 2.4.6.54 0--...1.'),
 ('Twelve Letters Home',124,63,'maj','finale','strings','brass','05231430','0.24.5.4 2.1.0... 43.2.4.6 A-5.4-.. 5.6A.B.A 6.54-2.. 3.1.24.1 0--.0...')]
scales={'maj':[0,2,4,5,7,9,11],'min':[0,2,3,5,7,8,10],
        'dor':[0,2,3,5,7,9,10],'mix':[0,2,4,5,7,9,10]}
def noise(n,lo,hi,rng):
    a=signal.sosfilt(signal.butter(2,[lo,hi],fs=SR,btype='bandpass',output='sos'),rng.normal(size=n))
    return (a/max(.0001,a.std())).astype('f')
@lru_cache(maxsize=720)
def sample(inst,key,length):
    f=440*2**((key-69)/12.)
    rng=np.random.default_rng(key*5017+len(inst)*31+length)
    dur=length/100.
    tail={'bell':1.4,'keys':.81,'marimba':.52,'steel':.6,'pluck':.42,'strings':.49,'bass':.18}.get(inst,.2)
    t=np.arange(int((dur+tail)*SR),dtype='f')/SR
    a=t*f*TAU
    release=np.exp(-6*np.maximum(t-dur,0)/tail)
    curve=lambda x:(1-np.exp(-t/x))
    sn=np.sin
    if inst in ('marimba','bell','steel','keys','pluck'):
        parts={
          'marimba':[(1,1,4.2),(4.02,.37,16),(9.05,.14,29),(2,.19,11)],
          'bell':[(1,1,1.42),(2.009,.28,2.4),(3.943,.25,3.8),(6.51,.19,5.5),(7.512,.086,9)],
          'steel':[(1,1,2.8),(2.01,.57,5),(3.03,.22,6),(4.96,.14,10),(1.004,.27,4)],
          'keys':[(1,1,1.65),(1.002,.39,1.9),(2.001,.25,3.1),(3,.24,7),(4.01,.065,9)],
          'pluck':[(1,.89,2.9),(2.001,.56,6),(3.006,.32,9),(5,.21,13),(6.01,.14,17),(7.04,.09,21)]
        }[inst]
        y=sum(k*sn(a*h+.35*sn(a)*np.exp(-22*t))*np.exp(-d*t) for h,k,d in parts if f*h<16000)
        if inst in ('pluck','marimba','steel'): y+=noise(len(t),780,4200,rng)*.21*np.exp(-130*t)
        y*=curve(.002)*release
    elif inst=='bass':
        b=a+.23*(1-np.exp(-74*t))
        y=(sn(b)+.48*sn(2*b)*np.exp(-2.2*t)+.21*sn(3*b)+.13*sn(5*b)*np.exp(-18*t))*curve(.003)*np.exp(-1.7*t)*release
    else:
        rise={'brass':.021,'reed':.015,'flute':.024,'strings':.055,'pad':.135}[inst]
        wob=sn(TAU*5.25*t)*.46*curve(.23)
        b=a+wob+.51*np.exp(-54*t)
        if inst=='reed': y=sn(b)+.44*sn(3*b)+.24*sn(5*b)+.082*sn(7*b)+.1*sn(2*b)
        elif inst=='brass': y=sn(b)+(.65*sn(b*2)+.4*sn(b*3)+.26*sn(b*4)+.14*sn(b*5))*(.36+.7*np.exp(-8*t))
        elif inst=='flute': y=sn(b)+.16*sn(b*2)+.065*sn(3*b)+.07*noise(len(t),1400,6000,rng)
        else:
            y=sum(sn(b*h*detune)/h**1.25 for h in range(1,8 if inst=='strings' else 4) for detune in (.996,1.001,1.004))
        y*=curve(rise)*(.76+.28*np.exp(-7*t))*(1+.04*sn(TAU*5.25*t))*release
    return (y*(.95/np.abs(y).max())).astype('f')

@lru_cache(maxsize=25)
def drum(name):
    t=np.arange(int(.56*SR),dtype='f')/SR
    rng=np.random.default_rng(59+len(name))
    s=lambda hz:np.sin(TAU*hz*t)
    if name=='kick': y=np.sin(TAU*57*t+8*(1-np.exp(-39*t)))*np.exp(-12*t)+.14*noise(len(t),660,2680,rng)*np.exp(-129*t)
    elif name=='brush': y=noise(len(t),1100,6900,rng)*np.exp(-21*t)+.52*s(201)*np.exp(-30*t)
    elif name=='rim': y=(s(409)+s(1199)*.54+s(1680)*.59+.42*noise(len(t),1250,5600,rng))*np.exp(-68*t)
    elif name=='clave': y=(s(846)+s(1430)*.35)*np.exp(-47*t)
    elif name=='tom': y=np.sin(186*TAU*t+3.1*(1-np.exp(-31*t)))*np.exp(-16*t)
    else: y=noise(len(t),6400,15200,rng)*np.exp(-t*(23 if name=='open' else 74))
    y*=(1-np.exp(-1580*t))
    return (y/np.max(np.abs(y))).astype('f')

def render(idx):
    name,bpm,tonic,mode,groove,lead,answer,bass,hook=cues[idx]
    rng=np.random.default_rng(idx*217+461)
    motif=hook.split()
    meter=len(motif[0])
    assert len(motif)==8 and all(len(m)==meter for m in motif),(idx,motif)
    beat=60/bpm
    # Core, answer, bridge, reprise, instrumental coda. 6/8 and fast numbers get an extra variation.
    form=[0,1,2,3,4] if meter==8 and bpm<125 else [0,1,2,3,5,4]
    seconds=beat*meter*.5*8*len(form)
    total=round(seconds*SR)
    mix=np.zeros((total+SR*6,2),dtype='f')
    def send(snd,sec,gain,pan):
        start=max(0,round(sec*SR))
        buf=mix[start:start+len(snd)]
        level=gain*rng.uniform(.945,1.025)
        buf[:,0]+=level*math.sqrt(.5-.5*pan)*snd[:len(buf)]
        buf[:,1]+=level*math.sqrt(.5+.5*pan)*snd[:len(buf)]
    tones=scales[mode]
    swing={'skip':.065,'swing':.152,'lilt':.033,'funk':.056,'samba':.028,'rail':.044}.get(groove,.01)
    def note(i,position,d,sec,gain,pan=0,octaves=0):
        k=tonic+tones[d%7]+12*(d//7+octaves)
        send(sample(i,k,max(5,round(sec*beat*100))),position*beat+rng.uniform(-.003,.004),gain,pan)
    def hit(i,pos,gain,pan=0):
        send(drum(i),pos*beat+rng.uniform(-.003,.003),gain,pan)
    for section,part in enumerate(form):
      for bar in range(8):
        time=(section*8+bar)*meter*.5
        end=bar==7
        root=int(bass[bar])
        if part==2:root=[5,3,0,4,1,5,3,4][bar]
        if part==4 and end:root=0
        # Upright bass, short offbeat chords and an occasional suspended string bed.
        for j in range(meter//2):
            pos=time+j
            if j==0 or (meter==8 and j==2):
                d=root if not j else root+4
                note('bass',pos,d,.71 if part!=2 else 1.32,.56 if j==0 else .44,0,-2)
            elif groove in ('rail','swing','march','samba','funk') and part!=2:
                note('bass',pos,root+([2,4,5,4][j]),.42,.34,0,-2)
            if (j or meter==8) and part!=2:
                when=pos+(.5+swing if meter==8 else 0)
                for k,degree in enumerate((root,root+2,root+4)):
                    note('keys' if idx in (2,4,6,7,8,11) else 'pluck',when+.012*k,degree,
                         (.56 if part!=1 else .82) if idx in (2,6,7) else .34,.127 if idx not in (2,6,7) else .077,-.48+.12*k,-1 if degree>5 else 0)
            if j==0 and part in (1,2,4):
                for k,d in enumerate([root,root+2,root+4]):
                    note('pad',pos,d,meter*.48,.093,(-.61,.62,.22)[k],-1)
            if idx in (2,6,7):
                if idx==2 and j==0: hit('tom',pos,.185)
                if idx==7 and j==2: hit('rim',pos,.12,.25)
                if idx==6 and j%2==0: hit('open',pos,.096,-.28)
                if j==1 or j==2:note('bell',pos+.51,root+4+j%2*3,.34,.058,.61,1)
                if j==0 and idx==6:note('strings',pos,root+2,3.8,.14,.53)
            elif idx==9:
                if j in (0,2):hit('kick',pos,.38)
                hit('rim',pos+[.5,.75,.25,.5][j],.13,-.32)
                if j in (1,3):hit('tom',pos+.25,.225,.36)
            elif idx==4:
                if j in (0,2):hit('kick',pos,.42)
                if j in (1,3):hit('brush',pos,.245,.21)
                if j==1:hit('kick',pos+.6,.3)
                note('bass',pos+.75,root+(4 if j%2 else 7),.16,.19,0,-2)
            elif idx in (1,5):
                if j==0:hit('kick',pos,.24)
                if j in (1,3):hit('rim' if idx==1 else 'brush',pos+.01,.19,.33)
                if j==3:hit('tom',pos+.68,.21,-.35)
            elif idx==10:
                hit('kick' if j in (0,2) else 'brush',pos,.34)
                if j%2:hit('brush',pos+.475,.14,-.28);hit('brush',pos+.60,.12,.28)
            elif part!=2 or j==0:
                if j==0 or (j==2 and meter==8 and groove!='drift'): hit('kick',pos,.36)
                elif j%2==1:hit('brush' if groove!='march' else 'rim',pos,.25,.13)
            if part!=2 and idx not in (2,6,7,10):
                hit('hat',pos,.079,.52)
                hit('open' if j==3 and bar%2 else 'hat',pos+.5+swing,.126,-.35)
                if groove in ('funk','rail','samba'):hit('hat',pos+.75,.061,.41)
            if end and j==meter//2-1:
                hit('tom',pos+.24,.17,-.2);hit('tom',pos+.5,.25,.3)
        if groove in ('samba','skip','swing') and part!=2:
            for j in (0,1.5,2.5):
                if j<meter*.5:hit('clave',time+j,.09,.43)
        # Diatonic melody, second-voice replies, then an inverted bridge and a two-part ending.
        phrase=motif[bar if part not in (2,5) else (bar+4)%8]
        for j,v in enumerate(phrase):
            pos=time+j*.5+swing*(j%2)
            if v in '.-':
                if part in (1,3,5) and v=='.' and (bar+j)%2==0:
                    note(answer,pos,root+[2,4,7][j%3],.29,.155,.38)
                continue
            d='0123456ABCDEFG'.index(v)
            duration=1
            while j+duration<len(phrase) and phrase[j+duration]=='-':duration+=1
            length=duration*.46-(.07 if j%2 else .01)
            if part==2:d=6-d+root//2
            if part==5:d+=2
            if part==4 and end:d=0 if j>1 else 4
            inst=answer if (part==1 or part==2 and bar%2 or part==4 and bar in [2,3]) else lead
            note(inst,pos,d,length,.33 if j%2 else .39,-.06,1 if inst in ('flute','bell') and d<8 else 0)
            if idx==7 and j%2==0:
                note('keys',pos+.75,d,.4,.158,.68,1)
            if idx in (5,11) and j in [0,4]:
                note('brass',pos+.035,d-2,.35,.175,.42)
            if part in (3,4) and j%2==0:
                note('steel' if idx==9 else 'keys',pos+.019,d+2,.36,.15,.37)
            if part==2 and j%2==0:
                note('bell',pos+.5,root+[0,2,4,2][j//2],.54,.133,-.46,1)
    mix[:len(mix)-total]+=mix[total:]
    mix=mix[:total].copy()
    # Diffuse short room with circular wrap so the musical downbeat loops cleanly.
    mono=mix.mean(axis=1)
    length=int(.64*SR)
    for side in range(2):
        impulse=noise(length,200,6000,rng)*np.exp(-np.arange(length)*8/SR)
        impulse[:915]=0
        impulse*=.145/np.linalg.norm(impulse)
        wet=signal.oaconvolve(mono,impulse.astype('f'))
        mix[:,side]+=wet[:total]
        mix[:len(wet)-total,side]+=wet[total:]
    rms=np.sqrt(np.mean(mix**2))
    mix=(.918*np.tanh(mix*(.156/rms))).astype('<f4')
    file=OUT/f'{idx+1:02}.ogg'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',
        '-c:a','libvorbis','-q:a','7.25','-metadata','title='+name,'-metadata','album=Pivotlings - Sky Radio',str(file)],
        input=mix.tobytes(),check=True)
    print(file.name,name,round(seconds,2),file.stat().st_size,flush=True)
    sample.cache_clear()
if __name__=='__main__':
    for i in ([int(v)-1 for v in sys.argv[1:]] or range(len(cues))):render(i)
