/* Edit short cues from our existing stereo masters with FFmpeg. No tone generators,
   third-party samples or microphones. All effects are files in the release. */
import {existsSync, mkdirSync, statSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = join(root, 'build/playgama/audio')
mkdirSync(output, {recursive:true})
const master = n => join(root,'app/src/main/assets/radio',String(n).padStart(2,'0')+'.ogg')
function mix(file,track,opts){
  const dst=join(output,file+'.mp3'), src=master(track)
  if(existsSync(dst)&&statSync(dst).mtimeMs>Math.max(statSync(src).mtimeMs,statSync(fileURLToPath(import.meta.url)).mtimeMs))return
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y','-i',src,
    '-map_metadata','-1','-vn',...opts,'-codec:a','libmp3lame',dst],{stdio:'inherit'})
}
for(let n=1;n<=12;n++)mix('song'+n,n,['-ar','44100','-ac','2','-b:a','112k'])
// A small sample kit. Short attack slices, pitch edits, shaped tails, no generated waveform.
const kit={
  tap:[3,0.055,.128,1.52,980], bump:[6,0.013,.185,.73,100], drop:[8,.008,.23,1.4,650],
  bell:[7,.01,.51,1.20,420], merge:[2,.055,.34,1.28,340], safe:[12,1.83,.58,1.44,320],
  alarm:[5,.16,.245,.91,230], fall:[9,.075,.59,.63,190], stamp:[4,.045,.244,.72,88],
  rustle:[11,1.84,.215,1.37,3820], roll:[6,2.4,.51,.73,210], win:[10,.03,.87,1.11,210],
  hey:[1,.315,.29,1.44,535], oh:[5,.155,.38,.76,290], purr:[8,1.41,.4,.76,110],
  laugh:[11,.46,.39,1.51,440], whistle:[7,1.43,.34,1.66,1650], gasp:[9,.05,.22,1.52,2120],
  sneeze:[12,1.04,.42,1.28,1130], bruh:[6,.525,.38,.64,190], yes:[2,1.088,.32,1.6,470]
}
for(const [id,[track,start,len,rate,cut]] of Object.entries(kit)){
  const tail=Math.min(.18,len*.73)
  const filter=['atrim=start='+start+':duration='+(len*rate),'asetpts=PTS-STARTPTS',
    'asetrate='+Math.round(44100*rate),'aresample=44100','highpass=f='+cut,
    'dynaudnorm=f=40:g=3:p=0.85:m=20:b=1','afade=t=in:d=0.005','afade=t=out:st='+(len-tail)+':d='+tail]
  mix(id,track,['-af',filter.join(','),'-ac','1','-b:a','96k'])
}
console.log('12 music tracks and '+Object.keys(kit).length+' mastered clips')
