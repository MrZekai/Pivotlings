"""Compose and encode the seven-second sharing cue using only the game's synthesizer."""
import math,subprocess
import numpy as np
from score import SR,sample,drum,OUT

mix=np.zeros((7*SR,2),dtype='f')
def mix_in(at,x,level,pan=0.0):
    offset=round(at*SR)
    data=mix[offset:offset+len(x)]
    for ch,weight in enumerate((1-pan,1+pan)):
        data[:,ch]+=level*math.sqrt(weight*.5)*x[:len(data)]
def tone(at,kind,key,length,gain,pan=0):
    mix_in(at,sample(kind,key,length),gain,pan)

# The last two seconds land on the flight's final score.
for i,key in enumerate([50,57,59,54,55,50,52,57,55,57,50,57]):
    t=i*.5
    tone(t,'bass',key-12,27,.37)
    if i<10:
        mix_in(t,drum('kick'),.29)
        mix_in(t+.28,drum('brush' if i%2 else 'clave'),.145,.26)
        mix_in(t+.40,drum('hat'),.045,-.29)
        tone(t+.22,'pluck',key+12,12,.13,-.3)
for i,k in enumerate([74,78,81,83,81,78,76,74,71,74,78,81,83,85,81,76,79,83,85,88,86,81,78,86]):
    t=i*.25+(.027 if i%2 else 0)
    tone(t,'marimba',k,17,.31,.13)
    if i%4 in (0,2):tone(t+.028,'flute',k-12,27,.149,-.35)
for n,k in enumerate([74,78,81,86,90,93]):
    tone(5.04+n*.079,'bell',k,30,.16,-.48+n*.19)
for k in (50,57,62,66,69,74):
    tone(6,'keys',k,51,.15)
tone(6,'pluck',86,52,.25)
mix_in(6,drum('kick'),.31)
mix=np.tanh(mix*.148/np.sqrt(np.mean(mix*mix)))
mix[-15300:]*=np.linspace(1,0,15300)[:,None]
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','aac','-b:a','160k',
 '-metadata','title=Encore Postcard','-movflags','+faststart',str(OUT.parent/'encore.m4a')],input=(mix*.89).astype('<f4').tobytes(),check=True)
