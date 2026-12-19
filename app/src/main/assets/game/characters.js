/* Sculpted sprites are painted once. Faces blink, watch the drop and react to danger. */
const skins=[
 ['#ffb598','#ff686e','#fc496b','#d62f57','#992d55','#ffdfb4'],
 ['#fff68e','#ffd24a','#ffac30','#ef722b','#ad4b30','#fff5cd'],
 ['#adfffa','#4ee5eb','#18bfe1','#158cbe','#146687','#d8ffff'],
 ['#eac3ff','#c495ff','#a776f4','#8460d6','#563991','#f9dcff'],
 ['#ecff94','#b4f462','#6eda68','#36bb7c','#20846c','#eeffbf'],
 ['#ffdee8','#ffa4cd','#ff71b6','#dc5798','#a33882','#fff0e8'],
 ['#c5eaff','#83adff','#5987f1','#4652cd','#303d93','#daedff'],
 ['#ffe2a3','#ff9958','#ff744e','#e3543b','#ab363b','#fff1ad'],
 ['#fffef7','#fff2c6','#ffc6ad','#c98ad7','#7f569e','#fffdea']]
const skinsCache=[]
function coat(k){
 const [light,main,mid,shadow,outline,pale]=skins[k]
 if(k===1||k===6){
  for(const a of [-1,1]){
   at(0,0,a,0,1)
   path('M39 -80Q75 -128 82 -100Q90 -82 86 -40Z',main,outline,6)
   path('M57 -84Q75 -106 76 -88L78 -60Z',k===1?'#ff8b67':'#e984b9');end()
  }
 }
 if(k===3||k===7){
   for(const a of [-1,1]){
    dot(66*a,-72,32,shadow,outline,5.8);dot(66*a,-76,27,main)
    dot(67*a,-74,17,k===3?'#fbadcf':'#f77c64')
    e(61*a,-91,9,4,'#ffffffaa',null,1,a*.35)
   }
 }
 if(k===2||k===5){
  for(const a of [-1,1]){
   at(a*39,-82,1,a*(k===2?.32:.94))
   e(0,-17,20,36,main,outline,5.8)
   e(0,-18,11,24,k===2?'#b4fff3':'#ffc5eb')
   e(-7,-41,6,3,'#ffffffc0',null,1,-.62);end()
  }
 }
 if(k===4){
  for(const a of [-1,1])dot(a*52,-77,28,main,outline,5.5)
 }
 if(k===8){
  at(0,-91)
  path('M-51 8L-61 -46L-23 -22L0 -61L22 -22L63 -45L46 8Z','#ffd249','#9a4e40',6)
  for(const a of [-1,1])dot(a*60,-44,7,'#fff37a','#9a4e40',4)
  dot(0,-60,8,'#fff37a','#9a4e40',4);dot(0,-22,9,'#fe6a7a');end()
 }
 dot(0,0,98,orb(-24,-52,152,light,main,mid,shadow),outline,5.5)
 path('M-95 11C-66 96 65 96 95 4C92 54 54 96 0 96C-59 96 -92 51 -95 11',shadow)
 path('M-65 61Q0 109 66 60Q9 115 -65 61',light)
 path('M-87 -35Q-57 -109 27 -89Q-57 -97 -87 -35','#fffbea99')
 if(k===0){
   at(3,-94,1,.09)
   path('M0 5C-3 -18 13 -46 51 -38C48 -8 34 3 0 5','#9bea6e','#267655',5)
   path('M-1 6C-13 -21 -34 -27 -50 -17Q-39 14 -1 6','#62d675','#267655',5)
   path('M2 3Q9 -12 32 -25M-3 4L-29 -10',null,'#3bb16e',4)
   e(31,-31,10,3,'#e8ffaf',null,1,-.29);end()
 }
 if(k===1||k===6){
  for(let i=-1;i<2;i++){
   at(i*24,-78+Math.abs(i)*2,1,i*.2)
   e(0,0,7,i===0?18:13,k===1?'#f5922c':'#5881ea');end()
  }
  for(const a of [-1,1])for(let i=0;i<2;i++)line(a*74,9+i*11,a*88,7+i*14,shadow,5)
 }
 if(k===2||k===3||k===6)e(0,50,53,28,'#ffffff24')
 if(k===3||k===5||k===7){
   star(54,-59,19,k===7?'#fff5b4':'#ffe05c','#a96858',3,.26)
   dot(51,-65,3.8,white)
 }
 if(k===4){
  for(const a of [-1,1]){dot(a*74,-21,6,'#6aca70');dot(a*63,-37,4,'#6aca70')}
 }
 e(-47,-63,21,10,'#fffefabd',null,1,-.55)
 e(-48,-65,14,6,'#fffff6ea',null,1,-.55)
 dot(-71,-44,6,'#fffae4cd');e(74,-33,5,11,'#ffffff7c',null,1,-.37)
}
function sprite(k){
 if(!skinsCache[k])skinsCache[k]=makeLayer(224,286,1.56,()=>{at(112,172);coat(k);end()})
 return skinsCache[k]
}
function face(k,exp,t,id,look){
 let blink=((t+id*1.317)%4.51)<.125
 const happy=exp==='joy',scared=exp==='panic',startled=exp==='drop',smile=k%3===0
 const eye='#32273f'
 for(const i of [-1,1]){
  e(56*i,21,16,8.5,k===0?'#ff9b9e':'#ff8294b8',null,1,i*.08)
  if(k===0||k===3){line(49*i,19,51*i,23,'#ffe2becc',2.4);line(56*i,18,58*i,22,'#ffe2becc',2.4)}
  at(36*i+look,-3+Math.sin(t*2.7+id)*1.3)
  if(happy||blink||(!scared&&!startled&&k===1&&i===1)){
   path(blink&&!happy?'M-10 4Q0 10 10 4':'M-12 5Q-1 -13 12 5',null,eye,6.8)
  }else if(!scared&&!startled&&k===3){
   path('M-13 3Q0 -13 13 3',null,eye,7.3)
  }else{
   if(scared||startled)e(0,0,15,20,'#fffef7',eye,3)
   const f=scared?.76:1
   e(0,0,10.8*f,15*f,eye)
   dot(-3.3,-5,4.2*f,white);dot(3,5,1.9*f,'#d7e8ff')
   if(scared){at(0,0,i,0,1);path('M-10 -29Q3 -29 14 -22',null,eye,5.5);end()}
  }
  end()
 }
 at(look*.6,0)
 if(scared){
   e(0,25,11,14,eye);e(0,32,6,4,'#f6798a')
   path('M68 -59Q40 -25 65 -21Q90 -22 68 -59Z','#adffff','#3986b2',3)
   dot(62,-31,3,'white')
 }else if(startled){e(0,22,10,12,eye);e(0,28,6,3,'#ff8992')}
 else if(happy||smile||k===2){
   path('M-15 12Q0 16 15 12C15 39 -15 39 -15 12',eye,eye,4)
   path('M-10 24Q0 18 10 24Q0 36 -10 24','#ff8a93')
 }else if(k===1||k===5){
   path('M-16 17Q-12 29 0 18Q11 29 16 17',null,eye,5.3)
   path('M-5 11Q0 8 5 11L0 16Z',eye,eye,3.3)
 }else path('M-12 14Q0 28 12 14',null,eye,6.5)
 end()
}
function creature(k,x,y,r,exp='',id=1,rot=0,squash=0,look=0){
 at(x,y,r/100,rot)
 g.scale(1+squash,1-squash)
 g.drawImage(sprite(k),-112,-172,224,286)
 face(k,exp,clock,id,look)
 end()
}

