/* A portable, offline review copy. The portal ZIP never includes this script
   or this storage adapter. No ad placement or network call in the preview. */
import * as fs from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=fileURLToPath(new URL('../build/playgama/',import.meta.url))
const read=f=>fs.readFileSync(join(dir,f),'utf8')
const uri=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync(join(dir,file)).toString('base64')
const text=(s,mime)=>'data:'+mime+';base64,'+Buffer.from(s).toString('base64')
const clips=Object.fromEntries(fs.readdirSync(join(dir,'audio')).map(file=>[file.slice(0,-4),uri('audio/'+file,'audio/mpeg')]))
const css=read('style.css').replace(/vendor\/\w+\.ttf/g,file=>uri(file,'font/ttf'))
function preview(){
  const hooks={}, listen=(key,cb)=>hooks[key]=cb
  const prefix='pivotlings_preview_'
  const bridge=window.bridge={
    async initialize(){},
    setGameLoadingProgress(){},
    EVENT_NAME:{AUDIO_STATE_CHANGED:'audio',PAUSE_STATE_CHANGED:'pause',INTERSTITIAL_STATE_CHANGED:'i',REWARDED_STATE_CHANGED:'r'},
    platform:{language:'tr',isAudioEnabled:true,on:listen,sendMessage(name){if(name==='game_ready')window.previewReady=true}},
    device:{type:matchMedia('(pointer:coarse)').matches?'mobile':'desktop'},
    advertisement:{on:listen,isInterstitialSupported:false,isRewardedSupported:false},
    social:{isShareSupported:false},
    storage:{async get(ids){return ids.map(id=>localStorage.getItem(prefix+id))},
      async set(ids,values){ids.forEach((id,i)=>localStorage.setItem(prefix+id,values[i]))}}
  }
}
const code=read('pivotlings.js').replace("plate.src='islands.webp'","plate.src=artUri")
  .replace("fetch('audio/'+key+'.mp3')","fetch(offlineClips[key])")
  .replace("new Audio('audio/song'+n+'.mp3')","new Audio(offlineClips['song'+n])")
const assets={artUri:uri('islands.webp','image/webp'),offlineClips:clips,offlineStyle:text(css,'text/css'),
  offlinePlanck:text(read('vendor/planck.min.js'),'text/javascript'),offlineGame:text(code,'text/javascript')}
const boot=read('boot.js').replaceAll("'islands.webp'","artUri").replace("'style.css'","offlineStyle")
 .replace("'vendor/planck.min.js'","offlinePlanck").replace("'pivotlings.js'","offlineGame")
const inline='('+preview.toString()+')();\nObject.assign(window,'+JSON.stringify(assets)+');\n'+boot
const page=read('index.html').replace(/<script src="https:.*?<\/script>/,'')
  .replace('<title>Pivotlings</title>','<title>Pivotlings • Çevrimdışı önizleme</title>')
  .replace('<script src="boot.js"></script>',()=>'<script>'+inline+'</script>')
const destination=resolve(process.argv[2]||join(dir,'../Pivotlings-0.8.0.html'))
fs.writeFileSync(destination,page)
console.log(destination,fs.statSync(destination).size)
